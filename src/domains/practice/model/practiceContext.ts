import type { PracticeContext } from "@/src/types/exerciseFlow";

interface PracticeLaunchParams {
  practiceSessionId?: string;
  pathId?: string;
  pathVersion?: number | string;
  practiceSource?: string;
  practiceId?: string;
}

/** Starter-path launch params -> the context saved on the exercise entry; undefined for any other launch. */
export function toPracticeContext(
  params: PracticeLaunchParams,
): PracticeContext | undefined {
  const { practiceSessionId, pathId, pathVersion, practiceSource, practiceId } = params;
  const version = Number(pathVersion);
  if (!practiceSessionId || !pathId || !practiceSource || !Number.isFinite(version)) {
    return undefined;
  }
  return {
    sessionId: practiceSessionId,
    pathId,
    pathVersion: version,
    source: practiceSource,
    id: practiceId,
  };
}
