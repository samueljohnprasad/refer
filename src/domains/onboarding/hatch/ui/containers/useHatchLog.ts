// ponytail: screens.md event log. console in dev, PostHog in release (disabled in dev by config/posthog).
// Free text the user typed (panda name, own name, note) never leaves the device, so those keys are dropped.
import { useCallback, useRef } from 'react';
import { usePostHog } from 'posthog-react-native';
import type { HatchEvent } from '../../domain/hatch';
import type { HatchFlow } from './HatchFlowContext';

const FREE_TEXT = new Set(['name', 'note', 'user']);

export function useHatchLog(): HatchFlow['log'] {
  const posthog = usePostHog();
  const t0 = useRef(Date.now());

  return useCallback(
    (event: HatchEvent, data: Record<string, unknown> = {}): void => {
      const safe = Object.fromEntries(Object.entries(data).filter(([k]) => !FREE_TEXT.has(k)));
      const props = { ...safe, flow: 'hatch', ms_since_launch: Date.now() - t0.current };
      if (__DEV__) console.log(`[hatch] ${event}`, props);
      posthog?.capture(event, props as Record<string, string | number | boolean>);
    },
    [posthog],
  );
}
