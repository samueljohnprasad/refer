// The Wardrobe (stories 2 & 3): Happi turning live on stage, the Bamboo chip, the Items | Den | Colour
// switcher, and the shared preview→sheet→confirm→mutate flow reused by Items, Coats and Den options. The
// stage and each segment's content are their own files under ui/wardrobe/; this file owns the state and
// handlers and composes them.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSharedValue } from 'react-native-reanimated';
import { router } from 'expo-router';
import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { useHappiGuideMotion } from '@/src/components/ui/happy-scene/useHappiGuideMotion';
import { GEAR_SLOTS, type GearSlot } from '@/src/components/ui/happy-scene/gearArt';
import { useWardrobeTurn } from '@/src/components/ui/happy-scene/useWardrobeTurn';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { posthog } from '@/src/config/posthog';
import { accentById, ACCENTS } from '../data/accentCatalog';
import { REGION_NAME, itemById, priceOf, sellPrice, type CatalogItem } from '../data/catalog';
import { CLASSIC, coatById, coatLockLabel, coatUnlocked, type Coat } from '../data/coatCatalog';
import { denKey, denSellPrice, type DenOption } from '../data/denCatalog';
import { LOOKS, type Look } from '../data/lookCatalog';
import { setDenTheme, setPet, useRoomPrefs } from '../data/roomPrefs';
import type { DenSlot, ItemId, SavedLook } from '../data/source';
import { STAGE_GROW } from '../data/stageGrow';
import { useCompanionSnapshot } from '../data/useCompanionSnapshot';
import { useWardrobeActions } from '../data/useWardrobeActions';
import { DEFAULT_DEN } from './denPalettes';
import { LedgerSheet } from './LedgerSheet';
import { BuySellSheets, type BuySellTarget } from './wardrobe/BuySellSheets';
import { isGearSlot, segmentOf, type Tab } from './wardrobe/segments';
import { ColourSegment } from './wardrobe/segments/ColourSegment';
import { DenSegment } from './wardrobe/segments/DenSegment';
import { ItemsSegment } from './wardrobe/segments/ItemsSegment';
import { LooksSegment } from './wardrobe/segments/LooksSegment';
import { PetSegment } from './wardrobe/segments/PetSegment';
import { Toast } from './wardrobe/Tile';
import { ActionCard, WardrobeTabBar, WardrobeTopBar } from './wardrobe/WardrobeChrome';
import { WardrobeStage } from './wardrobe/WardrobeStage';

type Pending =
  | { kind: 'item'; item: CatalogItem; mode: 'buy' | 'sell' }
  | { kind: 'coat'; coat: Coat; mode: 'buy' }
  | { kind: 'den'; slot: DenSlot; option: DenOption; mode: 'buy' };

export function WardrobeScreen(): React.JSX.Element {
  const { height: screenHeight } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const { snapshot } = useCompanionSnapshot();
  const actions = useWardrobeActions();
  const motion = useHappiGuideMotion({ pose: ActingPose.Content, grow: STAGE_GROW[snapshot?.stage ?? 'cub'] });
  const turn = useWardrobeTurn(22);
  const denCamera = useSharedValue(0);
  const { den: theme, pet } = useRoomPrefs();

  const [tab, setTabRaw] = useState<Tab>('hat');
  const segment = segmentOf(tab);
  const [dslot, setDslot] = useState<DenSlot>('wall');
  const [preview, setPreview] = useState<Partial<Record<GearSlot, ItemId>>>({});
  const [activeLook, setActiveLook] = useState<Look | SavedLook | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [denSell, setDenSell] = useState<{ slot: DenSlot; option: DenOption } | null>(null);
  const [sheet, setSheet] = useState<'buy' | 'sell' | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [ledgerOpen, setLedgerOpen] = useState(false);

  useEffect(() => { posthog?.capture('companion_wardrobe_open'); }, []);
  // ponytail: AC14's "...and no practice" needs a cross-domain check Companion code may not make (AD-C1: no
  // other-domain imports). This fires on leaving the Wardrobe, scoped to this visit, without that check —
  // upgrade by composing it in Home (which already sees both domains) if the event needs to be exact.
  useEffect(() => () => { posthog?.capture('companion_wardrobe_only_session'); }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(id);
  }, [toast]);

  // switching segments discards whatever was mid-flight, same as .agents/wardrobe.html's setSeg
  const setTab = useCallback((t: Tab) => {
    if (segmentOf(t) !== segmentOf(tab)) { setPending(null); setSheet(null); setActiveLook(null); setPreview({}); }
    setTabRaw(t);
  }, [tab]);

  const owned = snapshot?.owned ?? [];
  const equipped = useMemo(() => snapshot?.closet.equipped ?? {}, [snapshot]);
  const bamboo = snapshot?.bamboo ?? 0;
  const picks = snapshot?.dailyPicks ?? [];
  // the server sells at half of what was paid (a pick bought at a discount sells for less); the list price stands in until the first sync
  const itemSell = useCallback((item: CatalogItem): number => snapshot?.sellsFor?.[item.id] ?? sellPrice(item), [snapshot]);
  const stage = snapshot?.stage ?? 'cub';
  const coat = snapshot?.closet.coat ?? CLASSIC.id;
  const heart = snapshot?.closet.heart ?? ACCENTS[0].id;
  const coatsOwned = snapshot?.closet.coatsOwned ?? [CLASSIC.id];
  const denOwned = snapshot?.closet.denOwned ?? [];
  const savedLooks = useMemo(() => snapshot?.closet.looks ?? [], [snapshot]);
  const allLooks = useMemo(() => [...LOOKS, ...savedLooks], [savedLooks]);
  const den = useMemo(() => ({ ...DEFAULT_DEN, ...snapshot?.closet.den }), [snapshot]);
  const isOwned = useCallback((id: ItemId) => owned.includes(id), [owned]);

  const coatPreviewId = pending?.kind === 'coat' ? pending.coat.id : null;
  const denPreviewId = pending?.kind === 'den' && pending.slot === dslot ? pending.option.id : null;
  const gearForStage = useMemo(() => ({ ...equipped, ...preview }), [equipped, preview]);
  const trying = Object.keys(preview).length > 0;
  const stageHeight = Math.max(400, screenHeight * 0.5); // AC2: stage fills >= 45% of screen height
  const barHeight = top + 52; // the floating top bar over the scene
  const stageColour = useMemo(() => {
    if (segment !== 'colour') return undefined;
    const activeCoat = coatPreviewId ? coatById(coatPreviewId) : coatById(coat);
    if (!activeCoat) return undefined;
    const heartHex = activeCoat.id === CLASSIC.id ? (accentById(heart)?.hex ?? ACCENTS[0].hex) : activeCoat.heart;
    return { coat: { patch: activeCoat.patch, fur: activeCoat.fur }, heart: heartHex };
  }, [segment, coat, coatPreviewId, heart]);

  const onTileTap = useCallback((item: CatalogItem) => {
    if (activeLook) { setActiveLook(null); setPreview({}); }
    if (item.find && !isOwned(item.id)) { setToast(`Found on the ${REGION_NAME[item.find]}`); return; }
    if (isOwned(item.id)) {
      const wasWorn = equipped[item.slot] === item.id;
      setPreview((p) => { if (!(item.slot in p)) return p; const next = { ...p }; delete next[item.slot]; return next; });
      void actions.equip(item.id, item.slot);
      if (!wasWorn) turn.faceForSlot(item.slot); // equipping (not unequipping) an Item turns her for it (faceFor)
      setPending({ kind: 'item', item, mode: 'sell' });
      return;
    }
    setPreview((p) => ({ ...p, [item.slot]: item.id }));
    turn.faceForSlot(item.slot);
    setPending({ kind: 'item', item, mode: 'buy' });
  }, [activeLook, isOwned, equipped, actions, turn]);

  const onLookTap = useCallback((look: Look | SavedLook) => {
    const next: Partial<Record<GearSlot, ItemId>> = {};
    for (const s of GEAR_SLOTS) {
      const id = look.set[s];
      if (id && (isOwned(id) || !itemById(id)?.find)) next[s] = id; // AC1: unowned Find-only pieces aren't previewable
    }
    setPreview(next);
    setActiveLook(look);
    setPending(null);
  }, [isOwned]);
  const onWearLook = useCallback(async () => {
    if (!activeLook) return;
    await actions.wearLook(activeLook.id); // AC2: a Look merges onto `equipped`, it doesn't replace it
    setPreview({});
    setActiveLook(null);
  }, [activeLook, actions]);
  const onShuffle = useCallback(() => { setActiveLook(null); setPreview({}); setPending(null); void actions.shuffle(); }, [actions]);
  const onClear = useCallback(() => { setActiveLook(null); setPreview({}); setPending(null); void actions.clear(); }, [actions]);
  const onSaveLook = useCallback(async () => {
    const outcome = await actions.saveLook(equipped);
    setToast(outcome === 'ok' ? 'Look saved' : outcome === 'capped' ? 'My Looks is full' : 'That did not go through. Try again.');
  }, [actions, equipped]);

  const onHeartTap = useCallback((id: string) => void actions.pickHeart(id), [actions]); // AC6: free; resets Coat to Classic
  const onCoatTap = useCallback((c: Coat) => {
    if (!coatUnlocked(c, stage)) { setToast(coatLockLabel(c)); return; } // AC8: no padlock wording, just the plain label
    if (coatsOwned.includes(c.id)) { void actions.wearCoat(c.id); setPending(null); return; } // AC9: immediate, free
    setPending({ kind: 'coat', coat: c, mode: 'buy' });
  }, [stage, coatsOwned, actions]);

  const onDenTap = useCallback((s: DenSlot, option: DenOption) => {
    if (denOwned.includes(denKey(s, option.id))) {
      if (den[s] !== option.id) void actions.useDen(s, option.id); // AC10: immediate switch, no confirm
      setPending(null);
      return;
    }
    setPending({ kind: 'den', slot: s, option, mode: 'buy' });
  }, [denOwned, den, actions]);
  const onDenSellTap = useCallback((s: DenSlot, option: DenOption) => { setDenSell({ slot: s, option }); setSheet('sell'); }, []);

  const target: BuySellTarget | null = useMemo(() => {
    if (sheet === 'sell' && denSell) return { name: denSell.option.name, price: 0, sellAmount: denSellPrice(denSell.slot, denSell.option.id) };
    if (!pending) return null;
    if (pending.kind === 'item') return { name: pending.item.name, price: priceOf(pending.item, false, picks) ?? 0, sellAmount: itemSell(pending.item) };
    if (pending.kind === 'coat') return { name: `${pending.coat.name} coat`, price: pending.coat.price, sellAmount: 0 };
    return { name: pending.option.name, price: pending.option.price, sellAmount: 0 };
  }, [sheet, denSell, pending, picks, itemSell]);

  const confirmBuy = useCallback(async () => {
    if (!pending || confirming) return;
    setConfirming(true); // disables the confirm button synchronously, before the request settles (AC7/AC10)
    // "first purchase ever" (R15): the gifted Beanie and any Find Items are never bought, so they don't count
    const wasFirstBuy = pending.kind === 'item' && !owned.some((id) => { const it = itemById(id); return it && !it.gift && !it.find; });
    const outcome = await (
      pending.kind === 'item' ? actions.buy(pending.item.id)
        : pending.kind === 'coat' ? actions.buyCoat(pending.coat.id)
          : actions.buyDen(pending.slot, pending.option.id)
    );
    setConfirming(false);
    setSheet(null);
    if (outcome === 'ok') {
      if (wasFirstBuy) posthog?.capture('companion_first_buy');
      if (pending.kind === 'item') setPreview((p) => { const next = { ...p }; delete next[pending.item.slot]; return next; });
      setPending(null);
    } else if (outcome !== 'poor') {
      setToast('That did not go through. Try again.');
    }
  }, [pending, confirming, owned, actions]);

  const confirmSell = useCallback(async () => {
    if (confirming) return;
    setConfirming(true);
    if (denSell) {
      const amount = denSellPrice(denSell.slot, denSell.option.id);
      const outcome = await actions.sellDen(denSell.slot, denSell.option.id);
      setConfirming(false); setSheet(null); setDenSell(null);
      if (outcome === 'ok') setToast(`Sold for ${amount}`);
      return;
    }
    if (pending?.kind === 'item') {
      const amount = itemSell(pending.item);
      const outcome = await actions.sell(pending.item.id);
      setConfirming(false); setSheet(null); setPending(null);
      if (outcome === 'ok') setToast(`Sold for ${amount}`);
    }
  }, [confirming, denSell, pending, actions, itemSell]);

  const pendingName = pending?.kind === 'item' ? pending.item.name : pending?.kind === 'coat' ? `${pending.coat.name} coat` : pending?.option.name ?? '';
  const wornPending = pending?.kind === 'item' && equipped[pending.item.slot] === pending.item.id;
  const pendingAction = !pending ? undefined
    : pending.kind !== 'item' ? { kind: 'buy' as const, amount: pending.kind === 'coat' ? pending.coat.price : pending.option.price, onPress: () => setSheet('buy') }
      : pending.mode === 'buy' ? { kind: 'buy' as const, amount: priceOf(pending.item, false, picks) ?? 0, onPress: () => setSheet('buy') }
        : !wornPending && itemSell(pending.item) > 0 ? { kind: 'sell' as const, amount: itemSell(pending.item), onPress: () => setSheet('sell') } : undefined;

  return (
    <View className="flex-1 bg-happy-bg">
      <WardrobeStage
        segment={segment} stageHeight={stageHeight} motion={motion} turn={turn} gearForStage={gearForStage}
        trying={trying} reducedMotion={reducedMotion} den={den} theme={theme} pet={pet} denCamera={denCamera} colour={stageColour} topInset={barHeight}
      />
      <WardrobeTopBar bamboo={bamboo} onBack={() => router.back()} onBamboo={() => setLedgerOpen(true)} />

      <View className="-mt-7 flex-1 rounded-t-[28px] bg-happy-bg" style={{ borderCurve: 'continuous' }}>
        <View className="items-center pb-1 pt-2"><View className="h-1 w-9 rounded-pill bg-happy-sep" /></View>
        <WardrobeTabBar tab={tab} onTab={setTab} />
        {isGearSlot(tab) ? (
          <ItemsSegment slot={tab} isOwned={isOwned} equipped={equipped} preview={preview} picks={picks} onTileTap={onTileTap} />
        ) : tab === 'looks' ? (
          <LooksSegment
            isOwned={isOwned} equipped={equipped} preview={preview} picks={picks} onTileTap={onTileTap}
            allLooks={allLooks} activeLook={activeLook} onLookTap={onLookTap} onWearLook={onWearLook}
            onShuffle={onShuffle} onClear={onClear} onSaveLook={onSaveLook} savedCount={savedLooks.length}
          />
        ) : tab === 'pet' ? (
          <PetSegment pet={pet} onPick={setPet} />
        ) : tab === 'colour' ? (
          <ColourSegment heart={heart} coat={coat} coatsOwned={coatsOwned} stage={stage} coatPreview={coatPreviewId} onHeartTap={onHeartTap} onCoatTap={onCoatTap} />
        ) : (
          <DenSegment
            theme={theme} onTheme={setDenTheme} dslot={dslot} onDslotChange={(s) => { setDslot(s); setPending(null); setSheet(null); }}
            den={den} denOwned={denOwned} previewId={denPreviewId} onOptionTap={onDenTap} onSellTap={onDenSellTap}
          />
        )}
      </View>

      {pending && (
        <ActionCard
          caption={pending.kind === 'item' && pending.mode === 'sell' ? (wornPending ? 'Wearing' : 'Owned') : 'Trying on'}
          name={pendingName}
          action={pendingAction}
          note={wornPending ? 'Take it off to sell it back' : undefined}
          onDismiss={() => { setPending(null); setSheet(null); }}
        />
      )}

      {toast && <Toast text={toast} />}

      <BuySellSheets
        sheet={sheet} target={target} bamboo={bamboo} confirming={confirming}
        onClose={() => { setSheet(null); setDenSell(null); }} onConfirmBuy={confirmBuy} onConfirmSell={confirmSell}
      />

      <LedgerSheet visible={ledgerOpen} bamboo={bamboo} onClose={() => setLedgerOpen(false)} />
    </View>
  );
}
