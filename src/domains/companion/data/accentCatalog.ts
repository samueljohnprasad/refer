// Free Heart colours (AC6), ported verbatim from .agents/happi-closet.js's `ACCENTS`.
export interface Accent {
  id: string;
  name: string;
  hex: string;
}

export const ACCENTS: readonly Accent[] = [
  { id: 'lavender', name: 'Lavender', hex: '#D3CDEB' },
  { id: 'peach', name: 'Peach', hex: '#F6C9A8' },
  { id: 'mint', name: 'Mint', hex: '#BFE3CF' },
  { id: 'sky', name: 'Sky', hex: '#BFD9F2' },
  { id: 'butter', name: 'Butter', hex: '#F3E3A6' },
];

export const accentById = (id: string): Accent | undefined => ACCENTS.find((a) => a.id === id);
