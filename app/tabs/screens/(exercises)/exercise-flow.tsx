import React from "react";
import { useLocalSearchParams } from "expo-router";
import { ExerciseType } from "@/src/types/exerciseFlow";
import { ExerciseFlowScreen } from "@/src/screens/ExerciseFlowScreen/ExerciseFlowScreen";
import { BehavioralActivationContainer } from "@/src/domains/behavioralActivation/ui/containers/BehavioralActivationContainer";
import { ThoughtReframingContainer } from "@/src/domains/thoughtReframing/ui/containers/ThoughtReframingContainer";

export default function ExerciseFlowRoute() {
  const params = useLocalSearchParams<{
    type: string;
    entryId?: string;
    readOnly?: string;
    textOnly?: string;
    practiceSessionId?: string;
    pathId?: string;
    pathVersion?: string;
    practiceSource?: string;
    practiceId?: string;
  }>();

  // a fresh Thought Reframing or Behavioral Activation is the prototype's own flow; a saved entry (history, resume) stays on the generic runner
  const fresh = !params.entryId && params.readOnly !== "true";
  if (params.type === "thought_reframing" && fresh) return <ThoughtReframingContainer />;
  if (params.type === "behavioral_activation" && fresh) return <BehavioralActivationContainer />;

  return (
    <ExerciseFlowScreen
        exerciseType={params.type as ExerciseType}
        entryId={params.entryId}
        readOnly={params.readOnly === "true"}
        textOnly={params.textOnly === "true"}
        practiceSessionId={params.practiceSessionId}
        pathId={params.pathId}
        pathVersion={params.pathVersion ? Number(params.pathVersion) : undefined}
        practiceSource={params.practiceSource}
        practiceId={params.practiceId ?? params.type}
      />
  );
}
