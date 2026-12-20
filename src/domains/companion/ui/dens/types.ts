// The v12 painterly Dens (happi-360.html's DEN_WORLDS): each is a function of the scene's DenCtx that returns its parallax
// planes, drawn in the prototype's own 560x340 coordinates. DenScene places them inside translate(-85 120), the same
// mapping worlds/kit.tsx uses for the trails (it lands the prototype's bottom-centre on the 390x460 box's), and runs each
// plane through the shared parallax sway. The Cozy Den (cozy.tsx) returns the same shape but takes the player's Den slots.
import type React from 'react';
import type { SymbolViewProps } from 'expo-symbols';
import type { DenCtx } from '../denPalettes';
import type { DenTheme } from '../../data/roomPrefs';

export type ThemedDen = Exclude<DenTheme, 'room'>;

export interface DenArt {
  /** gradients for this scene, ids from `x.ref(name)` so two mounted scenes never share one */
  defs: React.ReactNode;
  /** 0.12x: the wall and whatever shows through it */
  sky: React.ReactNode;
  /** 0.34x: framing, transom, windows, shelves */
  far: React.ReactNode;
  /** 0.65x: only the Engawa has a middle plane */
  mid?: React.ReactNode;
  /** 1x: the floor */
  ground: React.ReactNode;
  /** 0.88x: lamps, cushions and tables standing on the floor */
  furniture?: React.ReactNode;
}

/** `lights` is the Den's Fairy Lights piece: in a themed Den it hangs the room's own lantern */
export type DenDef = (x: DenCtx, lights: boolean) => DenArt;

export interface DenInfo {
  id: DenTheme;
  label: string;
  /** the Wardrobe tile's icon */
  symbol: SymbolViewProps['name'];
}

export const DEN_INFO: readonly DenInfo[] = [
  { id: 'room', label: 'Cozy Den', symbol: 'house.fill' },
  { id: 'tatami', label: 'Tatami Kotatsu', symbol: 'cup.and.saucer.fill' },
  { id: 'engawa', label: 'Engawa Zen', symbol: 'wind' },
  { id: 'hearth', label: 'Study Hearth', symbol: 'flame.fill' },
  { id: 'loft', label: 'Attic Loft', symbol: 'guitars.fill' },
];
