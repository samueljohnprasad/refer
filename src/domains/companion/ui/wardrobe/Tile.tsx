// Wardrobe tiles and the toast ("Found on the ..."). An Item tile draws only the Item's own art, fitted to its
// square (BitePal-style; the stage above shows it on Happi); a Coat tile still draws all of her, since a Coat
// recolours her. CoatTile and DenTile (story 3) are the same tile shape applied to
// the Colour and Den catalogs, so Items/Coats/Den options share one preview→sheet→confirm→mutate flow.
import React, { useCallback, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import Svg, { Circle, Defs, G, Mask, Rect } from 'react-native-svg';
import { HappiStatic } from '@/src/components/ui/happy-scene/HappiRig';
import { HappiStill } from '@/src/components/ui/happy-scene/HappiStill';
import { GEAR_ART, GEAR_CROP, type GearSlot } from '@/src/components/ui/happy-scene/gearArt';
import type { HappiColour } from '@/src/components/ui/happy-scene/happiColour';
import { REGION_NAME, type CatalogItem } from '../../data/catalog';
import { coatLockLabel, type Coat } from '../../data/coatCatalog';
import type { DenOption } from '../../data/denCatalog';
import type { DenSlot } from '../../data/source';
import { LIFT_SHADOW } from '@/src/components/ui/happy-home/homeColors';
import { BambooIcon } from '../BambooChip';
import { denCtx } from '../denPalettes';
import { LEFT, RIGHT, RUGS, type Art } from '../DenSlots';

const COAT_CROP = '22 -18 216 262'; // full body, not one gear Slot (a Coat recolours all of Happi)

/** a tile's Happi at the turntable's stage, so an Item reads the same in both; a Grown Happi keeps the flat tile. */
function TileHappi({ yaw, grow, gear, colour }: { yaw: number; grow: number; gear?: Partial<Record<GearSlot, string>>; colour?: HappiColour }): React.JSX.Element {
  return grow < 1 ? <HappiStill yaw={yaw} grow={grow} gear={gear} colour={colour} /> : <HappiStatic yaw={yaw} gear={gear} colour={colour} />;
}

/** a Coat tile shows the whole of her, so its crop only follows the figure's shrink toward the floor */
const coatCrop = (grow: number): string => {
  const [x, y, w, h] = COAT_CROP.split(' ').map(Number);
  const s = 1 - 0.22 * (1 - grow);
  return [130 + (x - 130) * s, 244 + (y - 244) * s, w * s, h * s].map((n) => n.toFixed(1)).join(' ');
};

/** BitePal's tile: a soft grey square, the art filling it, a ring when worn and a dashed accent ring while trying on */
function TileShell({ selected, trying, label, disabled, onPress, children, badge, chip, corner }: {
  selected: boolean; trying: boolean; label: string; disabled?: boolean; onPress: () => void;
  children: React.ReactNode; badge?: string; chip?: React.ReactNode; corner?: React.ReactNode;
}): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={label}
      className="w-[31.5%] active:opacity-80"
    >
      {/* the square lives on an inner View: aspect-ratio on the Pressable itself resolves to zero height */}
      <View
        className={`aspect-square overflow-hidden rounded-[20px] bg-happy-surface-2 ${selected ? 'border-[2.5px] border-happy-label' : trying ? 'border-[2.5px] border-dashed border-happy-accent' : ''}`}
        style={{ borderCurve: 'continuous' }}
      >
        <View className="absolute inset-2">{children}</View>
        {badge && (
          <View className="absolute right-1.5 top-1.5 rounded-pill px-1.5 py-0.5" style={{ backgroundColor: '#e8553e' }}>
            <Text className="text-[11px] font-nunito-extrabold text-white">{badge}</Text>
          </View>
        )}
        {chip && <View className="absolute bottom-1.5 left-1.5">{chip}</View>}
        {corner && <View className="absolute bottom-1.5 right-1.5">{corner}</View>}
      </View>
    </Pressable>
  );
}

/** the white capsule in a tile's corner: a price with the Bamboo stalk, or a short status word */
function Chip({ price, text, symbol }: { price?: number | null; text?: string; symbol?: 'map.fill' | 'checkmark' }): React.JSX.Element {
  return (
    <View className="h-6 flex-row items-center gap-1 rounded-pill bg-happy-bg pl-1.5 pr-2" style={{ borderCurve: 'continuous' }}>
      {price != null ? <BambooIcon size={12} /> : symbol ? <SymbolView name={symbol} size={10} tintColor="#4b4b4b" weight="bold" /> : null}
      <Text numberOfLines={1} className="max-w-20 text-t-cap font-nunito-extrabold text-happy-label-2" style={{ fontVariant: ['tabular-nums'] }}>
        {price != null ? price : text}
      </Text>
    </View>
  );
}

const WORN_CHIP = <Chip text="On" symbol="checkmark" />;

/** fitted viewBoxes by Item id: measured once, so a remounted tile doesn't flash its slot crop again */
const FIT = new Map<string, string>();

/**
 * One Item's art alone, fitted to its square. The art lives in the body's 0-260 space, so its bounds are read from
 * the drawn group (react-native-svg's synchronous getBBox) and turned into a padded square viewBox; until then the
 * art stays hidden so the slot crop never flashes. A Find shows as a faded one-colour silhouette (AC5).
 */
function GearThumb({ slot, id, silhouette }: { slot: GearSlot; id: string; silhouette: boolean }): React.JSX.Element {
  const ref = useRef<G<unknown>>(null);
  const [box, setBox] = useState(() => FIT.get(id));
  const measure = useCallback((tries = 0) => {
    const b = ref.current?.getBBox?.();
    if (!b || b.width <= 0) {
      if (tries < 5) requestAnimationFrame(() => measure(tries + 1));
      return;
    }
    const side = Math.max(b.width, b.height) * 1.3;
    const fit = [b.x + b.width / 2 - side / 2, b.y + b.height / 2 - side / 2, side, side].map((n) => n.toFixed(1)).join(' ');
    FIT.set(id, fit);
    setBox(fit);
  }, [id]);
  const art = GEAR_ART[slot][id];
  const maskId = `tile-silhouette-${id}`;
  return (
    <Svg viewBox={box ?? GEAR_CROP[slot]} width="100%" height="100%" style={{ opacity: box ? 1 : 0 }} onLayout={box ? undefined : () => requestAnimationFrame(() => measure())}>
      {silhouette ? (
        <>
          {/* an alpha mask flattens the art to one colour, then that colour is faded (wardrobe.html's `brightness(0);opacity:.13`) */}
          <Defs><Mask id={maskId} maskType="alpha"><G>{art}</G></Mask></Defs>
          <G ref={ref} opacity={0}>{art}</G>
          <Rect x={-1000} y={-1000} width={3000} height={3000} fill="#000000" opacity={0.13} mask={`url(#${maskId})`} />
        </>
      ) : <G ref={ref}>{art}</G>}
    </Svg>
  );
}

export interface TileProps {
  item: CatalogItem;
  owned: boolean;
  worn: boolean;
  tryingOn: boolean;
  picked: boolean;
  effectivePrice: number | null;
  onPress: () => void;
}

export function Tile({ item, owned, worn, tryingOn, picked, effectivePrice, onPress }: TileProps): React.JSX.Element {
  const findLabel = item.find ? `Found on the ${REGION_NAME[item.find]}` : undefined;
  const status = worn ? 'Wearing' : owned ? 'Owned' : tryingOn ? 'Trying on' : findLabel;
  const silhouette = !!item.find && !owned;
  const chip = worn ? WORN_CHIP : owned ? undefined : silhouette ? <Chip text="Find" symbol="map.fill" /> : <Chip price={effectivePrice} />;
  return (
    <TileShell
      selected={worn} trying={tryingOn} disabled={silhouette} onPress={onPress} chip={chip}
      badge={picked && !owned ? '−20%' : undefined}
      label={`${item.name}, ${status ?? `${effectivePrice} Bamboo`}`}
    >
      <GearThumb slot={item.slot} id={item.id} silhouette={silhouette} />
    </TileShell>
  );
}

export interface CoatTileProps {
  coat: Coat;
  owned: boolean;
  worn: boolean;
  tryingOn: boolean;
  unlocked: boolean;
  /** her stage on the turntable (0 cub .. 1 grown) */
  grow?: number;
  onPress: () => void;
}

/** AC7-AC9: a Coat tile recolours Happi in the preview itself, so the tile shows the Coat's own heart tint too. */
export function CoatTile({ coat, owned, worn, tryingOn, unlocked, grow = 1, onPress }: CoatTileProps): React.JSX.Element {
  const locked = !unlocked;
  const status = worn ? 'Wearing' : owned ? 'Owned' : tryingOn ? 'Trying on' : locked ? coatLockLabel(coat) : undefined;
  const colour = { coat: { patch: coat.patch, fur: coat.fur }, heart: coat.heart };
  const maskId = `coat-silhouette-${coat.id}`;
  const chip = worn ? WORN_CHIP : owned ? undefined : locked ? <Chip text={coatLockLabel(coat)} /> : <Chip price={coat.price} />;
  return (
    <TileShell
      selected={worn} trying={tryingOn} disabled={locked} onPress={onPress} chip={chip}
      label={`${coat.name} coat, ${status ?? `${coat.price} Bamboo`}`}
    >
      <Svg viewBox={grow < 1 ? coatCrop(grow) : COAT_CROP} width="100%" height="100%">
        {locked ? (
          <>
            {/* AC8: a silhouette with no padlock/unlock/countdown wording, same alpha-mask technique as a Find */}
            <Defs>
              <Mask id={maskId} maskType="alpha">
                <TileHappi yaw={24} grow={grow} />
              </Mask>
            </Defs>
            <Rect x={-1000} y={-1000} width={3000} height={3000} fill="#000000" opacity={0.13} mask={`url(#${maskId})`} />
          </>
        ) : (
          <TileHappi yaw={24} grow={grow} colour={colour} />
        )}
      </Svg>
    </TileShell>
  );
}

const DEN_PREVIEW: Partial<Record<DenSlot, Record<string, Art>>> = { left: LEFT, right: RIGHT, rug: RUGS };
const DEN_PREVIEW_PLACEMENT: Record<string, string> = {
  left: 'translate(44 82) scale(0.6)', right: 'translate(48 82) scale(0.55)', rug: 'translate(48 66) scale(0.29) translate(-280 -284)',
};

/** one Den option's art, scaled into a 100x100 tile; the wall swatch is the wallpaper colour, lights a bulb glyph. */
function DenArt({ slot, optionId }: { slot: DenSlot; optionId: string }): React.JSX.Element | null {
  const x = denCtx('day', slot === 'wall' ? optionId || 'sage' : 'cream', 0);
  if (slot === 'wall') return <Rect x={0} y={0} width={100} height={100} fill={x.w.top} />;
  if (slot === 'lights') {
    return optionId === 'fairy'
      ? <Circle cx={50} cy={50} r={14} fill="#FFE899" stroke="#D4A359" strokeWidth={2} />
      : <Circle cx={50} cy={50} r={14} fill="none" stroke="#B9AFA3" strokeWidth={2} strokeDasharray="3 3" />;
  }
  const art = DEN_PREVIEW[slot] ?? {}; // slot is 'left' | 'right' | 'rug' here; 'wall'/'lights' already returned above
  const render = art[optionId] ?? Object.values(art)[0];
  return render ? <G transform={DEN_PREVIEW_PLACEMENT[slot]}>{render(x)}</G> : null;
}

export interface DenTileProps {
  slot: DenSlot;
  option: DenOption;
  owned: boolean;
  inUse: boolean;
  tryingOn: boolean;
  /** a Sell action renders only when given (owned, non-starter, not in use — AC11/AC12) */
  sellAmount?: number;
  onPress: () => void;
  onSell?: () => void;
}

export function DenTile({ slot, option, owned, inUse, tryingOn, sellAmount, onPress, onSell }: DenTileProps): React.JSX.Element {
  const status = inUse ? 'In the Den' : owned ? 'Owned' : tryingOn ? 'Trying on' : undefined;
  const chip = inUse ? WORN_CHIP : owned ? undefined : <Chip price={option.price} />;
  const sell = sellAmount ? (
    <Pressable onPress={onSell} hitSlop={4} accessibilityRole="button" accessibilityLabel={`Sell ${option.name} for ${sellAmount} Bamboo`}>
      <Chip text={`Sell ${sellAmount}`} />
    </Pressable>
  ) : undefined;
  return (
    <TileShell
      selected={inUse} trying={tryingOn} onPress={onPress} chip={chip} corner={sell}
      label={`${option.name}, ${status ?? `${option.price} Bamboo`}`}
    >
      <View className="flex-1 overflow-hidden rounded-[14px]">
        <Svg viewBox="0 0 100 100" width="100%" height="100%"><DenArt slot={slot} optionId={option.id} /></Svg>
      </View>
    </TileShell>
  );
}

export function Toast({ text }: { text: string }): React.JSX.Element {
  return (
    <View pointerEvents="none" className="absolute bottom-32 self-center rounded-pill bg-happy-label px-4 py-2.5" style={LIFT_SHADOW} accessibilityLiveRegion="polite">
      <Text className="text-t-sub font-nunito-bold text-happy-bg">{text}</Text>
    </View>
  );
}
