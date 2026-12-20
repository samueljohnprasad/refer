// The 21 Wander caption pairs (one per Find, across every Region), ported verbatim from .agents/happi-closet.js's
// WANDER (:157-179): past step 70 each Adventure revisits one Find's place, reusing that place's own mirror line.
import type { ItemId } from './source';

export const WANDER: Readonly<Record<string, readonly [string, string]>> = {
  frogHat: ['The old trail sign still has a hook for a froggy hat.', 'The path begins right where you stand.'],
  backpack: ['The big bags stay stacked where a small pack once sat.', 'Pack only what helps today and leave the rest.'],
  medal: ['The bank is quiet where the dull old medal once lay.', 'This medal was never won, only found along the way.'],
  lei: ['Petals fall in new order past the peg where the lei hung.', 'You can look at a thought without following it.'],
  wings: ['The costume rope sways with a gap where the wings hung.', 'A thought is a costume, not who you are.'],
  crown: ['The cairn stands quiet, and the horizon still glows green.', 'Nobody was crowned, and the crown was simply found.'],
  beanie: ['The stove still glows below the rack where the beanie hung.', 'Speak to yourself as you would to a friend in the cold.'],
  xmasScarf: ['Yarn waits on the bench where the scarf was found.', 'Gentle things done again and again can soothe you.'],
  sweater: ['Salt air drifts past the spot where the sweater waited.', 'You do not have to earn warmth, only accept it.'],
  starShades: ['Waves roll in past the rock where the star shades sat.', 'A small, silly thing can brighten the walk.'],
  guitar: ['The lifeguard hut still has a spot for a ukulele.', 'Play is part of feeling well, not a break from it.'],
  shell: ['The beach is quiet where the shell once hummed.', 'Even something as big as the sea can be gentle.'],
  bandana: ['The oasis post stands where the bandana once marked the way.', 'Small signs can point you to somewhere kind.'],
  witch: ['The brass telescope still points up where the hat hung.', 'At night, looking up is enough to do.'],
  cape: ['Dune wind brushes the cairn where the star cape rested.', 'Nothing was raced for here, and the cape was simply found.'],
  rainboots: ['Fresh mud waits by the mushroom door where the boots stood.', 'Muddy boots mean someone went out and came back.'],
  sproutHat: ['A new sprout grows from the old stump where the hat sat.', 'A small thing can grow while you carry it.'],
  pearls: ['A spider web glitters where the dew pearls once hung.', 'The pearls formed quietly, and no one had to win them.'],
  headphones: ['The desk by the pier is tidy where headphones once rested.', 'A little help can make the noise softer.'],
  jetpack: ['The pier sign still reads "For the curious."', 'Being curious is reason enough to go somewhere.'],
  heartShades: ['The top lamp still glows above the dotted routes.', 'Every trip you took is still yours to walk again.'],
} as unknown as Readonly<Record<ItemId, readonly [string, string]>>;
