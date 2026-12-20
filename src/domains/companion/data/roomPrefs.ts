// Device-local Den theme and Pet (the v12 dens and micropets): free to pick, kept on this device only, nothing to sync.
// Clearing storage leaves the Cozy Den and no pet. One in-memory copy backs every reader, so the Wardrobe, the Home hero
// and the trail all switch together the moment a pick is made.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { PET_KINDS, type PetKind } from '@/src/components/ui/happy-scene/happiPets';

export const DEN_THEMES = ['room', 'tatami', 'engawa', 'hearth', 'loft'] as const;
export type DenTheme = (typeof DEN_THEMES)[number];

export interface RoomPrefs {
  den: DenTheme;
  /** '' is Solo: no pet */
  pet: PetKind | '';
}

const KEY = '@happy/room_prefs_v1';
const DEFAULTS: RoomPrefs = { den: 'room', pet: '' };

let prefs: RoomPrefs = DEFAULTS;
let touched = false; // a pick made before storage was read wins over what storage holds
const listeners = new Set<() => void>();
const emit = (): void => listeners.forEach((fn) => fn());

const sanitise = (raw: Partial<RoomPrefs>): RoomPrefs => ({
  den: DEN_THEMES.includes(raw.den as DenTheme) ? (raw.den as DenTheme) : DEFAULTS.den,
  pet: raw.pet && PET_KINDS.includes(raw.pet) ? raw.pet : DEFAULTS.pet,
});

AsyncStorage.getItem(KEY)
  .then((raw) => {
    if (!raw || touched) return;
    prefs = sanitise(JSON.parse(raw));
    emit();
  })
  .catch(() => { /* ponytail: defaults stand when storage cannot be read */ });

function update(change: Partial<RoomPrefs>): void {
  touched = true;
  prefs = { ...prefs, ...change };
  emit();
  AsyncStorage.setItem(KEY, JSON.stringify(prefs)).catch(() => { /* a failed write only costs the pick on the next launch */ });
}

export const setDenTheme = (den: DenTheme): void => update({ den });
export const setPet = (pet: PetKind | ''): void => update({ pet });

const subscribe = (fn: () => void): (() => void) => {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
};

export const useRoomPrefs = (): RoomPrefs => useSyncExternalStore(subscribe, () => prefs);
