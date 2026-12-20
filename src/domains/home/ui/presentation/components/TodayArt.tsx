// The small filled icons Today's built-in rows draw: home.html's sun / bubble / leaf SVGs (ART, 32-unit boxes), plus SF Symbols for book and map.
import React from 'react';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { SvgXml } from 'react-native-svg';

const wrap = (p: string): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${p}</svg>`;
const ART: Record<string, string> = {
  sun: wrap('<circle cx="16" cy="16" r="11" fill="#f5b942"/><circle cx="12" cy="14" r="1.7" fill="#8a5a00"/><circle cx="20" cy="14" r="1.7" fill="#8a5a00"/><path d="M11 19q5 4.5 10 0" stroke="#8a5a00" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  bubble: wrap('<circle cx="17" cy="14" r="10" fill="#9cc8ec"/><circle cx="8" cy="25" r="3" fill="#9cc8ec"/><circle cx="4.5" cy="29" r="1.6" fill="#9cc8ec"/><ellipse cx="13.5" cy="10.5" rx="3" ry="2" fill="#fff" opacity=".6"/>'),
  leaf: wrap('<path d="M6 26C6 13 14 6 27 5c0 13-7 21-19 21Z" fill="#8fbf7a"/><path d="M8 24C13 18 17 14 22 10" stroke="#5f7f58" stroke-width="2" stroke-linecap="round"/>'),
};

const SYMBOL: Record<string, [SymbolViewProps['name'], string]> = {
  book: ['book.closed.fill', '#c98a4b'],
  map: ['map.fill', '#6fa35b'],
};

export function TodayArt({ art, size = 26 }: { art: string; size?: number }): React.JSX.Element | null {
  const xml = ART[art];
  if (xml) return <SvgXml xml={xml} width={size} height={size} accessible={false} />;
  const symbol = SYMBOL[art];
  return symbol ? <SymbolView name={symbol[0]} size={size * 0.85} tintColor={symbol[1]} weight="semibold" /> : null;
}
