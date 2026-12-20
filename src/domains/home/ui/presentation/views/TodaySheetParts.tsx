// The pieces the Today sheets share, after BitePal's grouped lists: a white card on the sheet's grey with its small grey label
// inside and hairlines inset past the icon tile, a row (round art tile, bold title, grey sub-line, trailing control),
// the lede and the fine print.
import React from 'react';
import { Pressable, Text, View } from 'react-native';

export const Lede = ({ children }: { children: React.ReactNode }): React.JSX.Element => (
  <Text className="mb-1 mt-2 text-t-body font-nunito-medium text-happy-label-2">{children}</Text>
);
export const Fine = ({ children }: { children: React.ReactNode }): React.JSX.Element => (
  <Text className="mx-1 mt-3 text-t-foot font-nunito-medium text-happy-label-3">{children}</Text>
);

/** px-4 (16) + tile (40) + gap (12): hairlines start at the text, as in iOS grouped lists */
const INSET = 68;

/** `inset`: where the hairlines start; text-only rows pass 16 */
export function Card({ label, inset = INSET, children }: { label?: string; inset?: number; children: React.ReactNode }): React.JSX.Element {
  const rows = React.Children.toArray(children);
  return (
    <View className="mt-4 overflow-hidden rounded-[22px] bg-happy-surface">
      {label ? <Text accessibilityRole="header" className="px-4 pt-3 text-t-foot font-nunito-bold text-happy-label-3">{label}</Text> : null}
      {rows.map((row, i) => (
        <React.Fragment key={i}>
          {i > 0 ? <View className="h-px bg-happy-sep" style={{ marginLeft: inset }} /> : null}
          {row}
        </React.Fragment>
      ))}
    </View>
  );
}

export const Tile = ({ children }: { children: React.ReactNode }): React.JSX.Element => (
  <View className="h-10 w-10 items-center justify-center rounded-full bg-happy-surface-2">{children}</View>
);

export interface SheetRowProps { icon: React.ReactNode; title: string; sub?: string; trailing?: React.ReactNode; onPress: () => void }
export function SheetRow({ icon, title, sub, trailing, onPress }: SheetRowProps): React.JSX.Element {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" className="min-h-16 flex-row items-center gap-3 px-4 py-2.5 active:opacity-60">
      <Tile>{icon}</Tile>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="text-t-sub font-nunito-bold text-happy-label">{title}</Text>
        {sub ? <Text numberOfLines={1} className="text-t-foot font-nunito-semibold text-happy-label-3">{sub}</Text> : null}
      </View>
      {trailing}
    </Pressable>
  );
}
