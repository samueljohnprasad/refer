import React, { useState, useRef, useEffect } from "react";
import { createLogger } from "@/src/lib/logger";
import { courseExerciseCategoryEngineRegistry } from "@/src/components/exercise/courseExerciseCategoryEngineRegistry";
import { resolveCourseExerciseConfig } from "@/src/components/exercise/courseExerciseCategoryConfig";
import type { Exercise } from "@/src/types/journeyV5";

const logger = createLogger("node-engine-router");
import { useAppDispatch, useAppSelector } from "@/src/store/hooks";
import { clearV1SessionDraft } from "@/src/domains/journey/learning/sessionDraftStore";
import { setVisible } from "@/src/store/slices/happyAssistantSlice";
import {
  checkV1LearningAnswer,
  clearV1LearningSession,
  completeV1LearningItem,
  recordV1LearningInteraction,
  resetV1LearningAnswer,
  skipV1LearningItem,
} from "@/src/domains/journey/learning/v1LearningSessionSlice";
import { V1CheckStatusEnum } from "@/src/types/journeyLearning";
import {
  buildResolvedResponse,
  buildRetryResponse,
  buildSkippedResponse,
  completesOnPrimaryInteraction,
  getCanContinueAfterExplanation,
  getDisplayPrimaryLabel,
  getFeedbackText,
  getPrimaryLabel,
  readWorkedExplanation,
} from "@/src/components/node/NodeEngineRouter.helpers";
import {
  LoadingPracticeScreen,
} from "@/src/components/node/NodeEngineRouterPanels";
import { NodeExerciseScreen } from "@/src/components/node/NodeExerciseScreen";
import { NodeExerciseDataError } from "@/src/components/node/NodeExerciseDataError";
import { useV1NodeSessionDraft } from "@/src/components/node/useV1NodeSessionDraft";
import { useV1NodeInteraction } from "@/src/components/node/useV1NodeInteraction";
import { resolveCourseExerciseCategory } from "@/src/domains/journey/learning/courseExerciseCategoryResolver";
import { getCoursePrimaryTransition } from "@/src/domains/journey/learning/courseExercisePrimaryTransition";
import { isCourseExerciseCategory } from "@/src/types/courseExercises";
import {
  isMicrolearningCategory,
  validateMicrolearningContent,
} from "@/src/components/exercise/microlearning/microlearningContentValidation";
import { shouldCompleteOnPrimaryPress } from "@/src/components/exercise/microlearning/microlearningResponse";
import { trackMicrolearningEvent } from "@/src/components/exercise/microlearning/microlearningAnalytics";
import { CourseExerciseCategoryEnum } from "@/src/types/courseExercises";
import { getExerciseProgress } from "@/src/components/node/courseExerciseProgress";
interface NodeEngineRouterProps {
  nodeId: string;
  exercises: Exercise[];
  initialSavedResponses?: Record<string, unknown>;
  onNodeComplete: (responses: Record<string, unknown>) => void | Promise<void>;
  onClose?: () => void;
}
const EMPTY_RESPONSES: Record<string, unknown> = {};
export function NodeEngineRouter({
  nodeId,
  exercises,
  initialSavedResponses = EMPTY_RESPONSES,
  onNodeComplete,
  onClose,
}: NodeEngineRouterProps) {
  const dispatch = useAppDispatch();
  const trackedViewRef = useRef<string | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);
  const session = useAppSelector(
    (state) => state.v1LearningSessions.byNodeId[nodeId],
  );
  const currentIndex = session?.currentIndex ?? 0;
  const responses = session?.responses ?? initialSavedResponses;
  const currentResponse = session?.currentResponse ?? null;
  const ready = session?.ready === true;
  const checkStatus = session?.checkStatus ?? V1CheckStatusEnum.Idle;
  const attemptCount = session?.attemptCount ?? 0;
  const currentExercise = exercises[currentIndex];
  const category = currentExercise
    ? resolveCourseExerciseCategory(currentExercise)
    : null;
  const categoryConfig = category
    ? courseExerciseCategoryEngineRegistry[category]
    : null;
  const Engine = categoryConfig?.engine;
  const isMicrolearningExercise = isMicrolearningCategory(category);
  const contentIssues = isMicrolearningExercise
    ? validateMicrolearningContent(category, currentExercise?.content)
    : [];
  const lastExercise = currentIndex === exercises.length - 1;
  const canContinueAfterExplanation = getCanContinueAfterExplanation({
    attemptCount,
    checkStatus,
  });
  const feedbackText = getFeedbackText(
    currentExercise,
    checkStatus,
    currentResponse,
  );
  const explanationText = canContinueAfterExplanation
    ? readWorkedExplanation(currentExercise)
    : null;
  const showingFeedback = checkStatus !== V1CheckStatusEnum.Idle;
  const isCheckpoint = category === CourseExerciseCategoryEnum.CourseCheckpoint;
  const isParadox = category === CourseExerciseCategoryEnum.ParadoxCard;
  // ponytail: always allow skip action unless feedback is actively displayed
  const showingSkipAction = !showingFeedback;
  useV1NodeSessionDraft({
    dispatch,
    exerciseCount: exercises.length,
    exerciseIds: exercises.map((exercise) => exercise.id),
    initialSavedResponses,
    nodeId,
    session,
  });

  // ponytail: ensure floating assistant mascot is hidden during exercises
  useEffect(() => {
    dispatch(setVisible(false));
    return () => {
      dispatch(setVisible(true));
    };
  }, [dispatch]);


  const trackedStartRef = useRef<string | null>(null);
  const trackedFeedbackRef = useRef<string | null>(null);

  useEffect(() => {
    if (contentIssues.length > 0 && currentExercise) {
      logger.error("Validation failed for exercise", {
        exerciseId: currentExercise.id,
        category,
        issues: contentIssues,
        content: currentExercise.content,
      });
    }
  }, [contentIssues, currentExercise, category]);

  useEffect(() => {
    if (isMicrolearningExercise && currentExercise && trackedViewRef.current !== currentExercise.id) {
      trackedViewRef.current = currentExercise.id;
      
      // If we haven't started this exercise yet, fire start
      if (trackedStartRef.current !== currentExercise.id) {
        trackedStartRef.current = currentExercise.id;
        trackMicrolearningEvent({
          eventName: "exercise_start",
          category: category as string,
          exerciseId: currentExercise.id,
          conceptId: currentExercise.concept ?? null,
          stageIndex: currentIndex,
          correctness: null,
          attemptCount: attemptCount,
          elapsedSeconds: 0,
          accessibilityFlags: {}
        });
      }

      trackMicrolearningEvent({
        eventName: "stage_view",
        category: category as string,
        exerciseId: currentExercise.id,
        conceptId: currentExercise.concept ?? null,
        stageIndex: currentIndex,
        correctness: null,
        attemptCount: attemptCount,
        elapsedSeconds: 0,
        accessibilityFlags: {}
      });
    }
  }, [currentIndex, isMicrolearningExercise, currentExercise, category, attemptCount]);

  useEffect(() => {
    if (isMicrolearningExercise && currentExercise && showingFeedback) {
      const feedbackKey = `${currentExercise.id}-${checkStatus}`;
      if (trackedFeedbackRef.current !== feedbackKey) {
        trackedFeedbackRef.current = feedbackKey;
        trackMicrolearningEvent({
          eventName: "feedback_shown",
          category: category as string,
          exerciseId: currentExercise.id,
          conceptId: currentExercise.concept ?? null,
          stageIndex: currentIndex,
          correctness: checkStatus === V1CheckStatusEnum.Success ? true : (checkStatus === V1CheckStatusEnum.Error ? false : null), // V1CheckStatusEnum.Success = 2, Error = 3
          attemptCount: attemptCount,
          elapsedSeconds: 0,
          accessibilityFlags: {}
        });
      }
    }
  }, [showingFeedback, checkStatus, isMicrolearningExercise, currentExercise, category, attemptCount, currentIndex]);

  const handleInteraction = useV1NodeInteraction(dispatch, nodeId);

  const handlePrimaryPress = async () => {
    const activeResponse = currentResponse ?? (currentExercise ? (responses[currentExercise.id] as Record<string, unknown> | null) : null) ?? {};
    if (!currentExercise || isCompleting) {
      return;
    }

    const completesOnPress = shouldCompleteOnPrimaryPress({
      response: activeResponse,
      expectedFormat: category || currentExercise.type,
      isMicrolearning: isMicrolearningExercise,
      legacyCompletesDirectly: completesOnPrimaryInteraction(currentExercise),
    });
    if (isMicrolearningExercise) {
      const courseTransition = getCoursePrimaryTransition(
        currentExercise,
        activeResponse,
      );
      if (courseTransition?.kind === "response") {
        dispatch(
          recordV1LearningInteraction({
            nodeId,
            response: courseTransition.response,
            ready: courseTransition.ready,
          }),
        );
        return;
      }
      if (completesOnPress) {
        await completeCurrentExercise(
          buildResolvedResponse(currentExercise, activeResponse, attemptCount),
        );
      }
      return;
    }

    if (checkStatus === V1CheckStatusEnum.Idle) {
      const courseTransition = getCoursePrimaryTransition(
        currentExercise,
        currentResponse,
      );
      if (courseTransition?.kind === "response") {
        dispatch(
          recordV1LearningInteraction({
            nodeId,
            response: courseTransition.response,
            ready: courseTransition.ready,
          }),
        );
        return;
      }
      if (courseTransition?.kind === "check") {
        dispatch(checkV1LearningAnswer({ nodeId }));
        return;
      }

      if (completesOnPress) {
        await completeCurrentExercise(
          buildResolvedResponse(currentExercise, currentResponse, attemptCount),
        );
        return;
      }

      dispatch(checkV1LearningAnswer({ nodeId }));
      return;
    }

    if (checkStatus === V1CheckStatusEnum.Error) {
      if (canContinueAfterExplanation) {
        await completeCurrentExercise(
          buildResolvedResponse(currentExercise, currentResponse, attemptCount),
        );
        return;
      }

      const retryResponse = buildRetryResponse(
        currentExercise,
        currentResponse,
      );
      dispatch(resetV1LearningAnswer({ nodeId }));
      if (retryResponse) {
        dispatch(
          recordV1LearningInteraction({
            nodeId,
            response: retryResponse,
            ready: false,
          }),
        );
      }
      return;
    }

    await completeCurrentExercise(
      buildResolvedResponse(currentExercise, currentResponse, attemptCount),
    );
  };

  const completeCurrentExercise = async (
    resolvedResponse: Record<string, unknown>,
  ) => {
    if (!currentExercise) {
      return;
    }

    if (isMicrolearningExercise) {
      const feedbackValue =
        typeof resolvedResponse.feedbackValue === "string"
          ? resolvedResponse.feedbackValue
          : null;
      trackMicrolearningEvent({
        eventName: "stage_complete",
        category: category as string,
        exerciseId: currentExercise.id,
        conceptId: currentExercise.concept ?? null,
        stageIndex: currentIndex,
        correctness: null,
        attemptCount: attemptCount,
        elapsedSeconds: 0,
        accessibilityFlags: {},
        feedbackValue,
      });
    }


    const nextResponses = {
      ...responses,
      [currentExercise.id]: resolvedResponse,
    };

    if (lastExercise) {
      await finishNode(nextResponses);
      return;
    }

    dispatch(
      completeV1LearningItem({
        nodeId,
        exerciseId: currentExercise.id,
        response: resolvedResponse,
      }),
    );
  };

  const finishNode = async (nextResponses: Record<string, unknown>) => {
    if (isMicrolearningExercise && currentExercise) {
      trackMicrolearningEvent({
        eventName: "exercise_complete",
        category: category as string,
        exerciseId: currentExercise.id,
        conceptId: currentExercise.concept ?? null,
        stageIndex: currentIndex,
        correctness: null,
        attemptCount: attemptCount,
        elapsedSeconds: 0,
        accessibilityFlags: {}
      });
    }
    setIsCompleting(true);
    try {
      await clearV1SessionDraft(nodeId);
      await onNodeComplete(nextResponses);
      // ponytail: InteractionManager removed in modern RN; setTimeout yields execution cleanly
      setTimeout(() => {
        dispatch(clearV1LearningSession({ nodeId }));
      }, 0);
    } finally {
      setIsCompleting(false);
    }
  };

  const skipForNow = async () => {
    if (!currentExercise) {
      await finishNode(responses);
      return;
    }

    if (isMicrolearningExercise) {
      trackMicrolearningEvent({
        eventName: "exercise_skipped",
        category: category as string,
        exerciseId: currentExercise.id,
        conceptId: currentExercise.concept ?? null,
        stageIndex: currentIndex,
        correctness: null,
        attemptCount: attemptCount,
        elapsedSeconds: 0,
        accessibilityFlags: {}
      });
    }




    const nextResponses = {
      ...responses,
      [currentExercise.id]: buildSkippedResponse(currentExercise),
    };

    if (lastExercise) {
      await finishNode(nextResponses);
      return;
    }

    dispatch(
      skipV1LearningItem({
        nodeId,
        exerciseId: currentExercise.id,
        response: nextResponses[currentExercise.id] as Record<string, unknown>,
      }),
    );
  };

  if (!session?.hydrated) {
    return <LoadingPracticeScreen onClose={onClose} />;
  }

  if (!currentExercise || !Engine || !categoryConfig) {
    return <NodeExerciseDataError invalidContent={false} onClose={onClose} onSkip={skipForNow} />;
  }

  if (contentIssues.length > 0) {
    return <NodeExerciseDataError invalidContent onClose={onClose} onSkip={skipForNow} />;
  }

  const checkpointResponse = (currentResponse ?? responses[currentExercise.id]) as Record<string, unknown> | null;
  const isCheckpointActive = isCheckpoint && checkpointResponse?.phase && checkpointResponse?.phase !== "intro";
  const checkpointItemsCount = Array.isArray(currentExercise.content?.items) ? currentExercise.content.items.length : 1;
  const checkpointCurrentItemIndex = typeof checkpointResponse?.itemIndex === "number" ? checkpointResponse.itemIndex : 0;
  
  const exerciseProgress = getExerciseProgress(exercises, currentIndex);
  const displayProgress = isCheckpointActive
    ? (checkpointCurrentItemIndex + 1) / checkpointItemsCount
    : exerciseProgress.progress;

  const displayTrailingLabel = isCheckpointActive
    ? `${checkpointCurrentItemIndex + 1} of ${checkpointItemsCount}`
    : exerciseProgress.trailingLabel;

  return (
    <NodeExerciseScreen
      Engine={Engine}
      exercise={currentExercise}
      savedResponse={currentResponse ?? responses[currentExercise.id]}
      isCourseExercise={category !== null && isCourseExerciseCategory(category)}
      progress={displayProgress}
      trailingLabel={displayTrailingLabel}
      onClose={onClose}
      config={categoryConfig ? resolveCourseExerciseConfig(categoryConfig as any) : null}
      primaryLabel={getDisplayPrimaryLabel(
        currentExercise,
        checkStatus === V1CheckStatusEnum.Idle
          ? (currentResponse ?? (responses[currentExercise.id] as Record<string, unknown> | null))
          : null,
        ready,
        getPrimaryLabel({
          canContinueAfterExplanation,
          checkStatus,
          exercise: currentExercise,
          lastExercise,
        }),
      )}
      primaryLoading={isCompleting}
      onPrimaryPress={handlePrimaryPress}
      ready={ready}
      locked={showingFeedback || isCompleting}
      hideFooter={
        (currentExercise.content?.hideFooterUntilReady === true && !ready) ||
        (categoryConfig?.presentation?.hideFooter?.(currentExercise, (currentResponse ?? responses[currentExercise.id]) as Record<string, unknown> | null, ready) ?? false)
      }
      showingFeedback={showingFeedback}
      showingSkipAction={showingSkipAction}
      canContinueAfterExplanation={canContinueAfterExplanation}
      checkStatus={checkStatus}
      explanationText={explanationText}
      feedbackText={feedbackText}
      onInteraction={handleInteraction}
      onSkip={skipForNow}
    />
  );
}
