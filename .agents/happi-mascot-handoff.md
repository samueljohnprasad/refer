# Happi Mascot: 2D Turnaround Rig & State Machine Handoff

Handoff document for agents continuing Happi mascot, Rive animation, and test playground work.

---

## 1. Executive Summary

We developed an official Duolingo/BitePal-style 2D vector turnaround rig for **Happi** (Happy's panda mascot) in Rive RML (`happi/scene.rml`), compiled it into a production `.riv` binary (`assets/rive/happi.riv`), and built an interactive testing laboratory in the app reachable via Settings.

- **Mascot Design**: Clean vector panda following `assets/images/panda/MOTION.md` and anti-slop guidelines (no blush, no eyebrows, high-contrast dark patches, white rings, layered ears and tail).
- **Turnaround Views**: Pure 2D layered turnaround (`Front`, `Side Profile`, `Back`) controlled via numeric input `view` (0, 1, 2) and trigger `turn`.
- **State Machine**: Multi-layer state machine (`Happi Rig`) running concurrent `Motion Layer` (behaviors) and `View Layer` (angle transitions) without state collision.
- **In-App Playground**: Native test screen in Settings → Developer → Test Components → **Happi Mascot Lab**.

---

## 2. Key Files & Artifacts

| File Path | Role / Description | Status |
|---|---|---|
| [happi/scene.rml](file:///Users/samuelprasad/Desktop/happy/journals/happi/scene.rml) | Primary Rive RML source code. Contains all artboard vectors, Front/Side/Back node hierarchies, animations (`Idle-Breathe`, `Wave`, `Dance`, `View-Front`, `View-Side`, `View-Back`), and State Machine (`Happi Rig`). | Validated (0 errors) |
| [happi/build/happi.riv](file:///Users/samuelprasad/Desktop/happy/journals/happi/build/happi.riv) | Compiled local Rive binary (36.3 KB). | Published & verified |
| [assets/rive/happi.riv](file:///Users/samuelprasad/Desktop/happy/journals/assets/rive/happi.riv) | App runtime asset bundled into React Native app. | Up to date |
| [src/components/dev/HappiPlayground.tsx](file:///Users/samuelprasad/Desktop/happy/journals/src/components/dev/HappiPlayground.tsx) | Interactive test screen with mascot canvas, angle selector, motion triggers, and state machine monitor (<300 lines). | Active |
| [app/dev/happi-playground.tsx](file:///Users/samuelprasad/Desktop/happy/journals/app/dev/happi-playground.tsx) | Standalone Expo Router route (`/dev/happi-playground`). | Active |
| [app/tabs/screens/(settings)/happi-playground.tsx](file:///Users/samuelprasad/Desktop/happy/journals/app/tabs/screens/(settings)/happi-playground.tsx) | Settings stack route wrapper. | Active |
| [app/tabs/screens/(settings)/_layout.tsx](file:///Users/samuelprasad/Desktop/happy/journals/app/tabs/screens/(settings)/_layout.tsx) | Stack screen registration with slide animation. | Active |
| [src/screens/SettingsScreen/components/SettingsTestComponentsSection.tsx](file:///Users/samuelprasad/Desktop/happy/journals/src/screens/SettingsScreen/components/SettingsTestComponentsSection.tsx) | Settings item entry under Developer "Test Components" row. | Active |

---

## 3. Rive Architecture & State Machine Specification

### Artboard Details
- **Dimensions**: `260 x 260`
- **Default State Machine**: `Happi Rig` (`id="0:7"`)

### State Machine Inputs
| Input Name | Type | Allowed Values | Effect |
|---|---|---|---|
| `view` | Number | `0` = Front, `1` = Side, `2` = Back | Sets view angle directly. Transitions via 60ms crossfade/scale interpolation. |
| `turn` | Trigger | Fire event | Increments view angle cyclically: `Front (0) → Side (1) → Back (2) → Front (0)`. |
| `dance` | Trigger | Fire event | Plays Duolingo-style celebration dance (head bounce, tongue laugh, arch eyes, body tilt, jump). |
| `wave` | Trigger | Fire event | Friendly paw wave animation with ear lag. |

### Concurrent State Machine Layers
1. **`Motion Layer` (`id="0:8"`):**
   - Controls behavior loops: `Idle-Breathe` (default loop) ↔ `Wave` (once) ↔ `Dance` (once).
   - Only affects front torso, arm, and facial expression channels; does not fight view switcher.
2. **`View Layer` (`id="0:9"`):**
   - Controls active angle: `View-Front` ↔ `View-Side` ↔ `View-Back`.
   - Modulates group opacities and subtle depth scaling.
3. **Hitbox Tap Listener (`ClickToDance`):**
   - Transparent bounds over Happi (`x=0, y=0, w=260, h=260`) triggers celebration on direct tap.

### Design Standards Enforced
- **Cheek Blush**: Completely removed from all views and animations per `MOTION.md` ("no eyebrows, no blush").
- **Facial Features**: Expressive closed cat smile (`mouthSmile`), snout apex with nose (`noseSide`), and cheering tongue cavity (`MouthOpen`).
- **Tail**: Charcoal tail positioned cleanly against white lower hip in back view.

---

## 4. How to Build & Verify Rive Assets

When making future edits to `happi/scene.rml`:

```bash
# 1. Lint RML source syntax and IDs
python3 .agents/skills/rive-animator/scripts/rml_lint.py happi/scene.rml

# 2. Compile to local binary
rive happi --publish=local

# 3. Verify project integrity
rive happi --verify

# 4. Copy published binary to app assets
cp happi/build/happi.riv assets/rive/happi.riv
```

---

## 5. React Native Usage Pattern

To mount Happi anywhere in the app with Rive:

```tsx
import React, { useRef } from "react";
import Rive, { type RiveRef } from "rive-react-native";

export function HappiMascot() {
  const riveRef = useRef<RiveRef>(null);

  return (
    <Rive
      ref={riveRef}
      source={require("@/assets/rive/happi.riv")}
      stateMachineName="Happi Rig"
      autoplay
      style={{ width: 260, height: 260 }}
    />
  );
}

// Control API:
riveRef.current?.setInputState("Happi Rig", "view", 1); // 0=Front, 1=Side, 2=Back
riveRef.current?.fireState("Happi Rig", "turn");         // Next view
riveRef.current?.fireState("Happi Rig", "dance");        // Celebrate
riveRef.current?.fireState("Happi Rig", "wave");         // Wave
```

---

## 6. How to Test in App

1. Run iOS dev build: `npm run ios`.
2. Open **Settings** tab.
3. Scroll down to **Developer** → **Test Components**.
4. Tap **Happi Mascot Lab**.
5. Test:
   - Tap pill buttons (`Front`, `Side`, `Back`) to switch view angles.
   - Tap `Turn 90°` to test cycling trigger.
   - Tap `Celebrate Dance 🎉` or `Wave Paw 👋` to test motion layer.
   - Tap directly on the mascot canvas to test tap hitbox.

---

## 7. Suggested Skills for Next Agent

- `panda-mascot-design`: For extending Happi art direction and emotional states.
- `rive-animator` / `rive`: For authoring additional Rive state machine behaviors or transitions.
- `impeccable`: For polishing UI integration where Happi appears in onboarding, celebration, or exercises.
- `clean-code`: For keeping all files modular and strictly under 300 lines.

---

## 8. Git / Working Tree Status

> [!IMPORTANT]
> In accordance with repository safety rules, **no commits or pushes have been executed**. All changes remain in the local working tree ready for review or explicit user instruction.
