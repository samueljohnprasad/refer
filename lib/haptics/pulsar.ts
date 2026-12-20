import * as Device from "expo-device";
import * as RealPulsar from "react-native-pulsar";

// The iOS Simulator has no Taptic Engine, so Pulsar falls back to its AudioSimulator, which throws a native
// NSException (SIGABRT, uncatchable from JS) when its audio engine isn't running. Every Pulsar call goes through here.
const noop: unknown = new Proxy(() => undefined, { get: () => noop });
const stub = { Presets: noop, Settings: noop } as typeof RealPulsar;

export const { Presets, Settings } = Device.isDevice ? RealPulsar : stub;
