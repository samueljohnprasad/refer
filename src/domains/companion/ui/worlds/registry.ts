// The one list of which Region has its own world (story 7.10 Design Notes, extended 7.11): WorldScene and
// WorldThumb both read it, so a Region never silently falls back in one place but not the other. A Region not
// listed here falls back to the Bamboo Trail's world until its own task lands (Tasks 7-10: Aurora Fjord, Starlight
// Dunes, Mushroom Glen, Cloud Harbor). The Bamboo Trail itself always has a world (story 7.11): WorldScene's
// fallback needs it to.
import type { Region } from '../../data/catalog';
import bambooWorld from './bamboo';
import coastWorld from './coast';
import type { WorldDef } from './kit';
import sakuraWorld from './sakura';

export const BUILT_WORLDS: { bamboo: WorldDef } & Partial<Record<Region, WorldDef>> = {
  bamboo: bambooWorld, sakura: sakuraWorld, coastal: coastWorld,
};
