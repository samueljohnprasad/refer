import React, { createContext, useContext, useState, useEffect } from "react";
import { Session, User } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Linking from "expo-linking";
import { useToast } from "heroui-native";
import { supabase } from "../network/auth/supabase";
import {
  AuthFlowCancelledError,
  AuthIdentityConflictError,
  createSessionFromUrl,
  isIdentityConflictError,
  linkGoogleIdentity,
  signInWithGoogleOAuth,
} from "../network/auth/google-auth";
import {
  linkAppleIdentity,
  linkAppleIdentityOAuth,
  signInWithApple,
  signInWithAppleOAuth,
} from "../network/auth/apple-auth";
import { router } from "expo-router";
import {
  Platform,
} from "react-native";
import {
  registerPushToken,
  unregisterPushToken,
} from "../utils/pushTokenRegistration";
import { migrateGuestProgress } from "../lib/migrations/migrateGuestProgress";
import { store, resetStore } from "../store/store";
import { usePostHog } from "posthog-react-native";
import AuthNetworkErrorScreen from "./AuthNetworkErrorScreen";
import {
  createIdentityLinkOperationId,
  isRetryableIdentityLinkError,
  IdentityLinkResultV1,
} from "../network/auth/identity-link-result";

export type AuthProviderId = "apple" | "google";

export interface AccountConflict {
  provider: AuthProviderId;
  anonymousUserId: string;
  message: string;
}

export type ClaimProfileResult = IdentityLinkResultV1;

export type MoveToExistingAccountResult =
  | { status: "signed_in"; session: Session; user: User }
  | { status: "cancelled" }
  | { status: "failed"; error: unknown };

const isAnonymousSignInDisabledError = (error: unknown): boolean => {
  const maybeError = error as {
    code?: string;
    message?: string;
    name?: string;
  };
  const haystack = [
    maybeError?.code,
    maybeError?.message,
    maybeError?.name,
    error instanceof Error ? error.message : "",
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return (
    haystack.includes("anonymous sign-ins are disabled") ||
    haystack.includes("anonymous signups are disabled")
  );
};

const AUTH_STARTUP_TIMEOUT_MS = 10000;

const withTimeout = async <T,>(
  promise: Promise<T>,
  timeoutMs: number,
  label: string,
): Promise<T> => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(`${label} timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
};

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isAnonymous: boolean;
  isSigningOut: boolean;
  accountConflict: AccountConflict | null;
  ensureAnonymousSession: () => Promise<Session | null>;
  claimProfile: (provider: AuthProviderId) => Promise<ClaimProfileResult>;
  moveToExistingAccount: (
    provider: AuthProviderId,
  ) => Promise<MoveToExistingAccountResult>;
  clearAccountConflict: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  isAnonymous: false,
  isSigningOut: false,
  accountConflict: null,
  ensureAnonymousSession: async () => null,
  claimProfile: async () => ({
    status: "failed",
    operationId: "auth-provider-missing",
    anonymousUserId: "",
    effectiveUserId: "",
    retryable: false,
    error: new Error("AuthProvider missing"),
  }),
  moveToExistingAccount: async () => ({
    status: "failed",
    error: new Error("AuthProvider missing"),
  }),
  clearAccountConflict: () => {},
  signOut: async () => {},
});

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<boolean>(false);
  const [retrying, setRetrying] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [accountConflict, setAccountConflict] =
    useState<AccountConflict | null>(null);
  const { toast } = useToast();
  const posthog = usePostHog();

  const identifyAuthenticatedUser = (nextUser: User): void => {
    if (nextUser.is_anonymous) return;

    const personProperties: Record<string, string> = {};
    if (nextUser.email) personProperties.email = nextUser.email;

    const fullName = nextUser.user_metadata?.full_name;
    if (typeof fullName === "string") personProperties.name = fullName;

    posthog?.identify(nextUser.id, { $set: personProperties });
  };

  const ensureProfileForUser = async (nextUser: User): Promise<void> => {
    const { error: profileError } = await supabase
      .from("profiles")
      .upsert(
        { id: nextUser.id },
        { onConflict: "id", ignoreDuplicates: true },
      );

    if (profileError) {
      console.warn("[Auth] Failed to ensure profile row:", profileError);
    }
  };

  const ensureProfileForUserInBackground = (nextUser: User): void => {
    ensureProfileForUser(nextUser).catch((profileError) => {
      console.warn("[Auth] Failed to ensure profile row:", profileError);
    });
  };

  const ensureAnonymousSessionInternal = async (): Promise<Session | null> => {
    const {
      data: { session: currentSession },
      error: currentSessionError,
    } = await withTimeout(
      supabase.auth.getSession(),
      AUTH_STARTUP_TIMEOUT_MS,
      "Supabase getSession",
    );

    if (currentSessionError) throw currentSessionError;

    if (currentSession) {
      ensureProfileForUserInBackground(currentSession.user);
      return currentSession;
    }

    const { data, error: anonymousError } = await withTimeout(
      supabase.auth.signInAnonymously(),
      AUTH_STARTUP_TIMEOUT_MS,
      "Supabase anonymous sign-in",
    );

    if (anonymousError) {
      if (isAnonymousSignInDisabledError(anonymousError)) {
        console.warn(
          "[Auth] Anonymous sign-ins are disabled in Supabase. Enable Anonymous sign-ins in the hosted Supabase dashboard to use anonymous purchase/profile claiming.",
        );
        return null;
      }

      throw anonymousError;
    }
    if (data.session?.user) {
      ensureProfileForUserInBackground(data.session.user);
    }

    return data.session;
  };

  const initializeAuth = async () => {
    try {
      setError(false);
      setRetrying(true);

      const nextSession = await ensureAnonymousSessionInternal();
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setLoading(false);
      setRetrying(false);
    } catch (err) {
      console.error("Auth initialization error:", err);
      // ponytail: fail open to onboarding instead of blocking on the error screen
      setSession(null);
      setUser(null);
      setError(false);
      setLoading(false);
      setRetrying(false);
    }
  };

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION") {
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) identifyAuthenticatedUser(session.user);
        setError(false);
        return;
      }

      setSession(session);
      setUser(session?.user ?? null);

      // Identify once the app learns that an anonymous session has become an account.
      // The Supabase UUID is a stable, non-PII distinct ID; PII remains person data.
      if (
        session?.user &&
        (event === "SIGNED_IN" || event === "USER_UPDATED")
      ) {
        identifyAuthenticatedUser(session.user);
      }

      // Show success toast when user signs in (navigation handled by signin screen)
      if (event === "SIGNED_IN" && session?.user) {
        ensureProfileForUserInBackground(session.user);

        if (!session.user.is_anonymous) {
          setTimeout(() => {
            // Register push token for remote notifications.
            registerPushToken(session.user.id).catch(console.error);
            // Legacy local guest migration is intentionally skipped for anonymous users.
            migrateGuestProgress(session.user.id).catch(console.error);

            toast.show({
              placement: "bottom",
              variant: "success",
              label: "Signed in successfully!",
            });
          }, 0);
        }
      }

      if (event === "SIGNED_OUT") {
        posthog?.reset();
        setSession(null);
        setUser(null);
        store.dispatch(resetStore());
        AsyncStorage.clear().catch(console.error);
      }
    });

    // Initialize auth after setting up the listener
    initializeAuth();

    // Handle OAuth redirect when user returns to app
    const handleDeepLink = async (url: string) => {
      if (url && url.includes("access_token")) {
        try {
          await createSessionFromUrl(url);
        } catch (error) {}
      }
    };

    // Listen for URL changes (when user returns from OAuth)
    const urlSubscription = Linking.addEventListener("url", ({ url }) => {
      handleDeepLink(url);
    });

    // Check if app was opened with a URL
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink(url);
      }
    });

    return () => {
      subscription.unsubscribe();
      urlSubscription?.remove();
    };
  }, []);

  const handleRetry = () => {
    initializeAuth();
  };

  const signOut = async (): Promise<void> => {
    try {
      setIsSigningOut(true);
      const response = await supabase.auth.signOut();
      if (response.error) throw response.error;
      // Invalidate push token before clearing session
      if (user?.id) {
        await unregisterPushToken(user.id).catch(console.error);
      }
      store.dispatch(resetStore());
      await AsyncStorage.clear();

      const anonymousSession = await ensureAnonymousSessionInternal();
      setSession(anonymousSession);
      setUser(anonymousSession?.user ?? null);

      router.replace("/tabs/screens/onboard-container");
    } catch (error) {
      posthog?.reset();
      setSession(null);
      setUser(null);
      store.dispatch(resetStore());
      await AsyncStorage.clear();
      router.replace("/");
    } finally {
      setIsSigningOut(false);
    }
  };

  const ensureAnonymousSession = async (): Promise<Session | null> => {
    const anonymousSession = await ensureAnonymousSessionInternal();
    setSession(anonymousSession);
    setUser(anonymousSession?.user ?? null);
    return anonymousSession;
  };

  const claimProfile = async (
    provider: AuthProviderId,
  ): Promise<ClaimProfileResult> => {
    const operationId = createIdentityLinkOperationId();
    let anonymousUserId = "";
    let effectiveUserId = "";

    try {
      const currentSession = await ensureAnonymousSessionInternal();
      if (!currentSession?.user) {
        return {
          status: "failed",
          operationId,
          anonymousUserId,
          effectiveUserId,
          retryable: false,
          error: new Error("No anonymous session available."),
        };
      }

      anonymousUserId = currentSession.user.id;

      if (!currentSession.user.is_anonymous) {
        return {
          status: "linked",
          operationId,
          anonymousUserId: currentSession.user.id,
          effectiveUserId: currentSession.user.id,
          retryable: false,
          session: currentSession,
          user: currentSession.user,
        };
      }

      const linkedSession =
        provider === "google"
          ? await linkGoogleIdentity()
          : Platform.OS === "ios"
            ? await linkAppleIdentity()
            : await linkAppleIdentityOAuth();

      const nextSession =
        linkedSession ?? (await supabase.auth.getSession()).data.session;

      if (!nextSession?.user) {
        return {
          status: "failed",
          operationId,
          anonymousUserId,
          effectiveUserId,
          retryable: false,
          error: new Error("No session returned after linking identity."),
        };
      }

      effectiveUserId = nextSession.user.id;
      if (effectiveUserId !== anonymousUserId) {
        return {
          status: "failed",
          operationId,
          anonymousUserId,
          effectiveUserId,
          retryable: false,
          error: new Error("Identity link changed the active user."),
        };
      }

      await ensureProfileForUser(nextSession.user);
      setSession(nextSession);
      setUser(nextSession.user);
      setAccountConflict(null);

      return {
        status: "linked",
        operationId,
        anonymousUserId,
        effectiveUserId,
        retryable: false,
        session: nextSession,
        user: nextSession.user,
      };
    } catch (err) {
      if (err instanceof AuthFlowCancelledError) {
        return {
          status: "cancelled",
          operationId,
          anonymousUserId,
          effectiveUserId,
          retryable: false,
        };
      }

      if (
        err instanceof AuthIdentityConflictError ||
        isIdentityConflictError(err)
      ) {
        const conflict: AccountConflict = {
          provider,
          anonymousUserId: anonymousUserId ?? "",
          message:
            err instanceof Error
              ? err.message
              : "This login is already linked to another Happy account.",
        };
        setAccountConflict(conflict);
        return {
          status: "recovery_required",
          operationId,
          anonymousUserId,
          effectiveUserId,
          retryable: false,
          conflict,
        };
      }

      return {
        status: isRetryableIdentityLinkError(err) ? "retryable_failure" : "failed",
        operationId,
        anonymousUserId,
        effectiveUserId,
        retryable: isRetryableIdentityLinkError(err),
        error: err,
      } as ClaimProfileResult;
    }
  };

  const moveToExistingAccount = async (
    provider: AuthProviderId,
  ): Promise<MoveToExistingAccountResult> => {
    try {
      const nextSession =
        provider === "google"
          ? await signInWithGoogleOAuth()
          : Platform.OS === "ios"
            ? await signInWithApple()
            : await signInWithAppleOAuth();

      const resolvedSession =
        nextSession ?? (await supabase.auth.getSession()).data.session;

      if (!resolvedSession?.user) {
        return {
          status: "failed",
          error: new Error("No session returned after signing in."),
        };
      }

      await ensureProfileForUser(resolvedSession.user);
      setSession(resolvedSession);
      setUser(resolvedSession.user);
      setAccountConflict(null);

      return {
        status: "signed_in",
        session: resolvedSession,
        user: resolvedSession.user,
      };
    } catch (err) {
      if (err instanceof AuthFlowCancelledError) {
        return { status: "cancelled" };
      }

      return { status: "failed", error: err };
    }
  };

  const clearAccountConflict = (): void => {
    setAccountConflict(null);
  };

  const value: AuthContextType = {
    user,
    session,
    loading,
    isAnonymous: Boolean(user?.is_anonymous),
    isSigningOut,
    accountConflict,
    ensureAnonymousSession,
    claimProfile,
    moveToExistingAccount,
    clearAccountConflict,
    signOut,
  };

  // Show error screen if initialization failed
  if (error && !loading) {
    return (
      <AuthNetworkErrorScreen
        onRetry={handleRetry}
        onContinueOffline={() => {
          // ponytail: allow offline/guest mode when Supabase is unreachable
          setError(false);
          setLoading(false);
        }}
        retrying={retrying}
      />
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
