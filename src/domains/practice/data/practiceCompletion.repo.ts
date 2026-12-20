import { supabase } from "@/src/network/auth/supabase";

const COMPLETION_KINDS = [
  "checkin",
  "journal",
  "catch",
  "practice",
  "calm",
  "habit",
  "lesson",
] as const;
type CompletionKind = (typeof COMPLETION_KINDS)[number];

export interface PracticeCompletionV1 {
  practice_session_id: string;
  user_id: string;
  path_id: string | null;
  path_version: number | null;
  practice_ref: { source: string; id: string };
  source_kind: string;
  source_id: string;
  completion_kind: CompletionKind;
  completed_at: string;
  evidence_key: string;
  schema_version: 1;
}

export async function getLatestPracticeCompletion(
  userId: string,
): Promise<PracticeCompletionV1 | null> {
  const { data, error } = await supabase
    .from("practice_completions" as any)
    .select("*")
    .eq("user_id", userId)
    .not("path_id", "is", null)
    .order("completed_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  const row: unknown = data;
  if (!isPracticeCompletion(row)) return null;
  // Trigger-written rows carry the activity row id in source_id; readers want the practice id.
  return { ...row, source_id: row.practice_ref.id };
}

function isPracticeCompletion(value: unknown): value is PracticeCompletionV1 {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<PracticeCompletionV1>;
  return (
    typeof row.practice_session_id === "string" &&
    typeof row.user_id === "string" &&
    typeof row.completed_at === "string" &&
    typeof row.source_id === "string" &&
    typeof row.source_kind === "string" &&
    typeof row.practice_ref?.id === "string" &&
    COMPLETION_KINDS.includes(row.completion_kind as CompletionKind)
  );
}
