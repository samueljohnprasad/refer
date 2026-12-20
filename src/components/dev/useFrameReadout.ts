// Counts UI-thread frames for the 58 fps gate (story 8, criterion 11): a JS timer would miss worklet drops.
// Publishes to JS once per second, so the readout itself costs the JS thread one setState a second.
import { useCallback, useState } from "react";
import { runOnJS, useFrameCallback, useSharedValue } from "react-native-reanimated";

const WINDOW_MS = 1000;

export interface FrameReadout {
  /** last second's rate and the average since the last reset */
  text: string;
  reset: () => void;
}

export function useFrameReadout(): FrameReadout {
  const [text, setText] = useState("-- fps");
  const frames = useSharedValue(0);
  const elapsed = useSharedValue(0);
  const windowFrames = useSharedValue(0);
  const windowElapsed = useSharedValue(0);

  useFrameCallback(({ timeSincePreviousFrame }) => {
    if (timeSincePreviousFrame == null) return;
    frames.value += 1;
    elapsed.value += timeSincePreviousFrame;
    windowFrames.value += 1;
    windowElapsed.value += timeSincePreviousFrame;
    if (windowElapsed.value < WINDOW_MS) return;
    const now = (windowFrames.value * 1000) / windowElapsed.value;
    const average = (frames.value * 1000) / elapsed.value;
    windowFrames.value = 0;
    windowElapsed.value = 0;
    runOnJS(setText)(`${now.toFixed(0)} fps now · ${average.toFixed(1)} avg over ${(elapsed.value / 1000).toFixed(0)} s`);
  });

  const reset = useCallback(() => {
    setText("-- fps");
    frames.value = 0;
    elapsed.value = 0;
    windowFrames.value = 0;
    windowElapsed.value = 0;
  }, [frames, elapsed, windowFrames, windowElapsed]);

  return { text, reset };
}
