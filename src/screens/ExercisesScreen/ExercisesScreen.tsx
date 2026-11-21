import { useTranslation } from "react-i18next";
import { useCallback, useEffect, useMemo, useState, Suspense, type ReactElement } from "react";
import { ScrollView, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getExerciseConfig, getExercisesGrouped } from "@/src/data/exerciseRegistry";
import type { ExerciseConfig } from "@/src/types/exerciseFlow";
import { useRecentExercises, trackRecentExercise } from "@/src/hooks/useRecentExercises";
import { useExerciseRecommendation } from "@/src/hooks/insights/useExerciseRecommendation";
import { useCompletedExercisesCount, type HistoryLogItem } from "./hooks/useCBTHistory";
import { useCircularRevealNavigate } from "@/src/hooks/useCircularRevealNavigate";
import { HelpRowWithSheet } from "@/src/domains/home/ui/containers/HelpRowWithSheet";
import { useFreemiumGate } from "@/src/hooks/useFreemiumGate";
import { ExercisesTabHeader } from "./components/ExercisesTabHeader";
import { EmptyDiscoverState } from "./components/ExercisesTabEmptyStates";
import { ExerciseTimeline } from "./components/ExerciseTimeline";
import { JumpBackInShelf } from "./components/ExerciseDiscoverySection";
import { ExerciseLibrary } from "./components/ExerciseLibrary";
import { TimelineSkeleton } from "@/src/components/ui/Timeline/TimelineSkeleton";
import { getCategoryBadgeTheme, buildExerciseRoute } from "./exerciseScreenUtils";
import { useRecentPracticeCompletion } from "./hooks/useRecentPracticeCompletion";
import { useWeekShowedUp } from "@/src/domains/exercises/ui/containers/useWeekShowedUp";
import { LessonsChatPicker } from "@/src/domains/exercises/ui/presentation/views/LessonsChatPicker";
import { WeekPresenceStrip } from "@/src/domains/exercises/ui/presentation/components/WeekPresenceStrip";
import InsightsScreen from "@/src/screens/InsightsScreen/InsightsScreen";

type TabKey = "discover" | "log" | "practice";
const TAB_KEYS = ["discover", "log", "practice"] as const;

function isTabKey(value: unknown): value is TabKey {
  return typeof value === "string" && TAB_KEYS.includes(value as TabKey);
}

export default function ExercisesScreen(): ReactElement {
  const { t } = useTranslation("exercises");
  const [activeTab, setActiveTab] = useState<TabKey>("discover");
  const params = useLocalSearchParams<{ tab?: string }>();
  const recommendation = useExerciseRecommendation();
  const exerciseGroups = useMemo(() => getExercisesGrouped(), []);
  const insets = useSafeAreaInsets();
  const { data: completedCount = 0 } = useCompletedExercisesCount();
  const { hasPro, requirePro } = useFreemiumGate();
  const { recentIds } = useRecentExercises();
  const { completion } = useRecentPracticeCompletion();
  const { data: showedUp } = useWeekShowedUp();
  const tabPillStyle = useMemo(() => ({ transform: [{ scale: 1 }] }), []);

  useEffect(() => {
    if (isTabKey(params.tab)) setActiveTab(params.tab);
  }, [params.tab]);

  const allExercises = useMemo(() => exerciseGroups.flatMap((group) => group.exercises), [exerciseGroups]);
  const defaultJumpBackInIds = useMemo(() => ["mindful_breathing_1min", "thought_reframing"], []);
  const jumpBackInItems = useMemo(() => {
    const acknowledgedId = completion?.source_id;
    const ids = Array.from(new Set([acknowledgedId, ...recentIds, ...defaultJumpBackInIds]))
      .filter((id): id is string => Boolean(id))
      .slice(0, 2);
    return ids.map((id) => allExercises.find((exercise) => exercise.type === id)).filter(Boolean) as ExerciseConfig<any>[];
  }, [allExercises, completion?.source_id, defaultJumpBackInIds, recentIds]);
  const jumpBackInTypes = useMemo(() => new Set(jumpBackInItems.map((item) => item.type)), [jumpBackInItems]);

  const handleExercisePress = useCallback(async (exercise: ExerciseConfig<any>) => {
    if (exercise.isProOnly && !hasPro) {
      await requirePro("exercise");
      return;
    }
    trackRecentExercise(exercise.type);
  }, [hasPro, requirePro]);

  const handleTabPress = useCallback((tab: TabKey) => {
    setActiveTab(tab);
    router.setParams({ tab });
  }, []);

  const navigateWithReveal = useCircularRevealNavigate();
  const handleLogPress = useCallback((item: HistoryLogItem, event?: any) => {
    const color = item.exerciseType
      ? getCategoryBadgeTheme(getExerciseConfig(item.exerciseType)?.category ?? "").bg
      : "#E8FBF0";
    let route: string | null = null;

    if (item.type === "unified" && item.exerciseType) {
      route = buildExerciseRoute(item.exerciseType, { entryId: item.id, readOnly: item.status === "completed" });
    } else if (item.type === "catcher") {
      route = `/tabs/screens/thought-checker?id=${item.id}`;
    } else if (item.type === "reframing") {
      route = buildExerciseRoute("thought_reframing", { entryId: item.id, readOnly: item.status === "completed" });
    } else if (item.type === "gratitude") {
      route = `/tabs/screens/gratitude-reframe?id=${item.id}`;
    }

    if (!route) return;
    if (event) navigateWithReveal(event, route as any, color);
    else router.push(route as never);
  }, [navigateWithReveal]);

  return (
    <>
      <Stack.Screen
        options={{
          headerTransparent: false,
          headerShown: true,
          headerShadowVisible: false,
          header: () => (
            <ExercisesTabHeader
              activeTab={activeTab}
              completedCount={completedCount}
              tabPillStyle={tabPillStyle}
              onTabChange={handleTabPress}
            />
          ),
        }}
      />
      {activeTab === "discover" ? (
        <Animated.View entering={FadeIn.duration(180)} className="flex-1">
          <ScrollView
            className="flex-1 bg-white"
            contentInsetAdjustmentBehavior="automatic"
            scrollEventThrottle={16}
            contentContainerStyle={{ paddingTop: 16, paddingBottom: insets.bottom + 120, paddingHorizontal: 16 }}
            showsVerticalScrollIndicator={false}
          >
            {recommendation && getExerciseConfig(recommendation.exerciseType) ? null : null}
            {exerciseGroups.length === 0 ? <EmptyDiscoverState /> : (
              <>
                <LessonsChatPicker exercises={allExercises} recentIds={recentIds} onStart={handleExercisePress} />
                <JumpBackInShelf
                  items={jumpBackInItems}
                  onPress={handleExercisePress}
                  title={completion ? t("runtime.practiceAgain") : undefined}
                />
                <ExerciseLibrary groups={exerciseGroups} excludedExerciseTypes={jumpBackInTypes} onPress={handleExercisePress} />
                <HelpRowWithSheet />
              </>
            )}
          </ScrollView>
        </Animated.View>
      ) : activeTab === "log" ? (
        <Animated.View entering={FadeIn.duration(180)} className="flex-1 bg-white">
          <Suspense fallback={<TimelineSkeleton />}>
            <ExerciseTimeline
              onPressItem={handleLogPress}
              header={<WeekPresenceStrip showedUp={showedUp ?? new Set()} totalEntries={completedCount} />}
            />
          </Suspense>
        </Animated.View>
      ) : (
        <Animated.View entering={FadeIn.duration(180)} className="flex-1 bg-white">
          <InsightsScreen embed onChooseExercise={() => handleTabPress("discover")} />
        </Animated.View>
      )}
    </>
  );
}
