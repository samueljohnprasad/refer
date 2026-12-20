// The Wardrobe's tabs, BitePal-style: one icon row under the stage covering Looks, each gear Slot, the Den and
// Colour. A "segment" (what the stage shows, and what a switch discards) is derived from the tab.
import type { SymbolViewProps } from 'expo-symbols';
import { GEAR_SLOTS, type GearSlot } from '@/src/components/ui/happy-scene/gearArt';

export type Segment = 'items' | 'den' | 'pet' | 'colour';
export type Tab = GearSlot | 'looks' | 'den' | 'pet' | 'colour';

export const TABS: { key: Tab; label: string; symbol: SymbolViewProps['name'] }[] = [
  { key: 'looks', label: 'Looks', symbol: 'sparkles' },
  { key: 'hat', label: 'Hat', symbol: 'hat.widebrim.fill' },
  { key: 'glasses', label: 'Face', symbol: 'eyeglasses' },
  { key: 'neck', label: 'Neck', symbol: 'medal.fill' },
  { key: 'outfit', label: 'Outfit', symbol: 'tshirt.fill' },
  { key: 'back', label: 'Back', symbol: 'backpack.fill' },
  { key: 'shoes', label: 'Shoes', symbol: 'shoe.fill' },
  { key: 'den', label: 'Den', symbol: 'sofa.fill' },
  { key: 'pet', label: 'Pet', symbol: 'pawprint.fill' },
  { key: 'colour', label: 'Colour', symbol: 'paintpalette.fill' },
];

export const isGearSlot = (t: Tab): t is GearSlot => (GEAR_SLOTS as readonly string[]).includes(t);
export const segmentOf = (t: Tab): Segment => (t === 'den' || t === 'pet' || t === 'colour' ? t : 'items');
