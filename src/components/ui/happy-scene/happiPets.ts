// The five Following Micropets of happi-360.html (MICROPETS / Happi.micropet): who they are, for the Wardrobe's picker.
// The art and the follow motion are in HappiPet.tsx.
export const PET_KINDS = ['cloud', 'bee', 'sprout', 'star', 'shroom'] as const;
export type PetKind = (typeof PET_KINDS)[number];

export const PET_INFO: Readonly<Record<PetKind, { label: string }>> = {
  cloud: { label: 'Nimbus Cloud' },
  bee: { label: 'Honeybee' },
  sprout: { label: 'Moss Sprout' },
  star: { label: 'Lumi Star' },
  shroom: { label: 'Spotted Shroom' },
};

/** the two that walk the ground instead of hovering */
export const isGroundPet = (kind: PetKind): boolean => {
  'worklet';
  return kind === 'sprout' || kind === 'shroom';
};
