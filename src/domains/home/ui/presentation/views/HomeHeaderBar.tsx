// Home's header over the hero, after iOS's own apps: the balance leads on the left, Happi's places (Quests, Wardrobe)
// share one glass capsule, and one profile button on the right opens a native menu with Account and Settings. Three
// groups instead of five loose glyphs, so the eye has fewer things to weigh (Hick) in the places people expect (Jakob).
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { Button, Host, Image, Menu } from '@expo/ui/swift-ui';

const GLASS = isLiquidGlassAvailable();
const INK = '#142414';

/** Liquid Glass on iOS 26, a blur before it */
export function HeaderGlass({ night, className, children }: { night: boolean; className: string; children: React.ReactNode }): React.JSX.Element {
  return (
    <View className={`overflow-hidden rounded-full ${className}`}>
      {GLASS
        ? <GlassView glassEffectStyle="regular" style={StyleSheet.absoluteFill} />
        : <BlurView intensity={40} tint={night ? 'dark' : 'light'} style={[StyleSheet.absoluteFill, { backgroundColor: night ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.55)' }]} />}
      {children}
    </View>
  );
}

export const headerInk = (night: boolean): string => (night ? '#ffffff' : INK);

export interface HomeHeaderBarProps {
  night: boolean;
  onAccount: () => void;
  onSettings: () => void;
  /** the balance chip on the left */
  leading?: React.ReactNode;
  /** Happi's places, drawn together in one glass capsule */
  children?: React.ReactNode;
}

export function HomeHeaderBar({ night, onAccount, onSettings, leading, children }: HomeHeaderBarProps): React.JSX.Element {
  const { top } = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" className="absolute left-4 right-4 z-10 h-11 flex-row items-center gap-2" style={{ top: top + 8 }}>
      <View className="flex-1 flex-row">{leading}</View>
      {children ? <HeaderGlass night={night} className="h-11 flex-row items-center px-1">{children}</HeaderGlass> : null}
      <HeaderGlass night={night} className="h-11 w-11 items-center justify-center">
        <Host matchContents>
          <Menu label={<Image systemName="person.crop.circle" size={21} color={headerInk(night)} />}>
            <Button systemImage="person.crop.circle" label="Account" onPress={onAccount} />
            <Button systemImage="gearshape" label="Settings" onPress={onSettings} />
          </Menu>
        </Host>
      </HeaderGlass>
    </View>
  );
}
