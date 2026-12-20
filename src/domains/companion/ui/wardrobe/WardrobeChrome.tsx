// The Wardrobe's chrome around the stage and grid, after BitePal: a glass back button and Bamboo chip floating on
// the scene, the icon tab row heading the sheet, and a floating action card for the piece being tried on.
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LIFT_SHADOW } from '@/src/components/ui/happy-home/homeColors';
import { BambooChip, BambooIcon } from '../BambooChip';
import { TABS, type Tab } from './segments';

const GLASS = isLiquidGlassAvailable();
const INK = '#142414';

/** a round glass button: Liquid Glass on iOS 26, a light blur before it */
export function GlassButton({ symbol, label, onPress, size = 40 }: {
  symbol: 'chevron.left' | 'chevron.right'; label: string; onPress: () => void; size?: number;
}): React.JSX.Element {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6} className="active:opacity-70">
      <View className="items-center justify-center overflow-hidden rounded-full" style={{ width: size, height: size }}>
        {GLASS
          ? <GlassView glassEffectStyle="regular" isInteractive style={StyleSheet.absoluteFill} />
          : <BlurView intensity={40} tint="light" style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255,255,255,0.45)' }]} />}
        <SymbolView name={symbol} size={size * 0.42} tintColor={INK} weight="semibold" />
      </View>
    </Pressable>
  );
}

export function WardrobeTopBar({ bamboo, onBack, onBamboo }: { bamboo: number; onBack: () => void; onBamboo: () => void }): React.JSX.Element {
  const { top } = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" className="absolute inset-x-0 top-0 flex-row items-center gap-3 px-4" style={{ paddingTop: top + 4 }}>
      <GlassButton symbol="chevron.left" label="Back to Home" onPress={onBack} />
      <Text accessibilityRole="header" className="flex-1 text-t-h font-nunito-extrabold" style={{ color: INK }}>Wardrobe</Text>
      <BambooChip bamboo={bamboo} onPress={onBamboo} />
    </View>
  );
}

export function WardrobeTabBar({ tab, onTab }: { tab: Tab; onTab: (t: Tab) => void }): React.JSX.Element {
  return (
    <View accessibilityRole="tablist" className="flex-row border-b border-happy-sep px-2">
      {TABS.map((t) => {
        const on = tab === t.key;
        return (
          <Pressable
            key={t.key}
            onPress={() => onTab(t.key)}
            accessibilityRole="tab"
            accessibilityLabel={t.label}
            accessibilityState={{ selected: on }}
            className="h-12 flex-1 items-center justify-center"
          >
            <SymbolView name={t.symbol} size={21} tintColor={on ? INK : '#a3a3a3'} weight={on ? 'bold' : 'medium'} />
            <View className={`absolute bottom-0 h-[3px] w-6 rounded-pill ${on ? 'bg-happy-label' : ''}`} />
          </Pressable>
        );
      })}
    </View>
  );
}

export interface ActionCardProps {
  caption: string;
  name: string;
  /** the main capsule: Buy (filled, with Bamboo) or Sell (quiet) */
  action?: { kind: 'buy' | 'sell'; amount: number; onPress: () => void };
  /** shown instead of an action, e.g. why it can't be sold */
  note?: string;
  onDismiss: () => void;
}

export function ActionCard({ caption, name, action, note, onDismiss }: ActionCardProps): React.JSX.Element {
  const { bottom } = useSafeAreaInsets();
  const buy = action?.kind === 'buy';
  return (
    <View
      className="absolute inset-x-4 flex-row items-center gap-3 rounded-[24px] bg-happy-bg py-3 pl-4 pr-2.5"
      style={{ bottom: bottom + 8, ...LIFT_SHADOW, borderCurve: 'continuous' }}
    >
      <View className="min-w-0 flex-1">
        <Text className="text-t-cap font-nunito-bold uppercase tracking-wide text-happy-label-3">{caption}</Text>
        <Text numberOfLines={1} className="text-t-body font-nunito-extrabold text-happy-label">{name}</Text>
        {note && <Text numberOfLines={1} className="text-t-cap font-nunito-semibold text-happy-label-3">{note}</Text>}
      </View>
      {action && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${buy ? 'Buy' : 'Sell'} for ${action.amount} Bamboo`}
          onPress={action.onPress}
          className={`h-11 flex-row items-center gap-1.5 rounded-pill px-4 ${buy ? 'bg-happy-label' : 'bg-happy-surface-2'} active:opacity-80`}
        >
          <Text className={`text-t-sub font-nunito-extrabold ${buy ? 'text-happy-bg' : 'text-happy-label'}`}>{buy ? 'Buy' : 'Sell'}</Text>
          <BambooIcon size={15} />
          <Text className={`text-t-sub font-nunito-extrabold ${buy ? 'text-happy-bg' : 'text-happy-label'}`} style={{ fontVariant: ['tabular-nums'] }}>{action.amount}</Text>
        </Pressable>
      )}
      <Pressable accessibilityRole="button" accessibilityLabel="Dismiss" onPress={onDismiss} hitSlop={6} className="h-9 w-9 items-center justify-center rounded-full bg-happy-surface-2">
        <SymbolView name="xmark" size={13} tintColor="#767676" weight="bold" />
      </Pressable>
    </View>
  );
}
