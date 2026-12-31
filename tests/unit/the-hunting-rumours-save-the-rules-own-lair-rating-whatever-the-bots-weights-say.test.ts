// The hunting rumours save the rule's own lair rating, whatever the bots' weights say (a maintainer's answer of
// 3 December). When a hero hears the rumours of a lair, the order saves on the lair, for his realm, the odds band he
// was told and his rating against a lair at that moment (`_rumourOdds`). The bots read that rating back to see whether
// the rumour still holds for him: it lapses if he has weakened since, or has grown enough to ask again (botRumourFor,
// and botLairPlan's check of the odds told). Were the rating the bots' own (botLairRating, their weights), a tuned
// weights file, or the one a seat plays, would change a saved field of every realm's, a human's too. So the order
// saves a rating worked out by the rule's own numbers, and the bots' read-back compares the hero's rating now by the
// same rule. No weight rates a hero against a lair. Here every weight in play is changed (a seat's weights, as a realm
// planning reads them) but those of two kinds, a lair's and the bots' reach, which hold how long a rumour lasts and the
// re-ask rise: the rating saved is still the rule's; a rumour saved with the rule's rating still holds for the same
// hero (or one 2 points stronger), and lapses once he has weakened by a point or grown by the bots' re-ask rise (3), both in botRumourFor and in botLairPlan, where a hunter whose rumour holds searches the lair and one whose
// rumour has lapsed asks again. And the rule's rating called directly, on a hero lacking his skills or his things.
//
// Level 1 (unit): the order and the two read-backs called directly, on the engine's modules (the order on the turn's
// board, lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts; the read-backs on small synthetic worlds),
// the weights in play set by the seat module. Not lower: a static test can't call the order or the bots, and
// the question is what they save and answer. Not higher: no game needs to be played to see one saved field.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { lair, type Feature } from '../lib/explore-and-search-order-cases.ts';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  type Character,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
// (the engine's own modules, fresh with it: the seat module the bots read through is the one the turn uses)
const theSeats =
  await import('../../src/engine/bots/the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts');
const theOrders = await import('../../src/engine/orders/explore-and-search-orders-maps-lairs-rites-and-rumours.ts');
const theMapHelpers = await import('../../src/engine/world/map-helpers.ts');
const theStrategy = await import('../../src/engine/bots/strategy.ts');
const theMissions = await import('../../src/engine/bots/missions.ts');
const theIntel = await import('../../src/engine/bots/intel.ts');
const theRatingRule =
  await import('../../src/engine/rules-on-plain-values/a-heros-rating-against-a-lair-the-hunting-rumours-save-beside-the-odds-he-was-told.ts');
/** Each called as its caller hands it plain values (a staged world, not a whole save's types). */
type Fn = (...a: unknown[]) => unknown;
const resolveHuntingRumoursOrder = theOrders.resolveHuntingRumoursOrder as Fn;
const provOf = theMapHelpers.provOf as Fn;
const botRumourFor = theStrategy.botRumourFor as Fn;
const botLairPlan = theMissions.botLairPlan as Fn;
/** The lairs of a province as realm `input` knows them, with the odds it was told (as its view carries them). */
const botKnownFeatures = theIntel.botKnownFeatures as Fn;

/** The rule's rating of a hero against a lair, by the numbers the rule holds (as the weights held them before):
 *  his most hit points, 6 a level of Melee, 3 of Tactical, 2 of Archery, 4 of Elemental, Necromancy and Psychic, and 1
 *  an item he carries. Written out here, so a rule that moves shows. */
function theRulesRating(c: { maxHp: number; skills?: Record<string, number>; items?: readonly unknown[] }): number {
  const sk = c.skills ?? {};
  const level = (name: string) => sk[name] ?? 0;
  return (
    c.maxHp +
    level('melee') * 6 +
    level('tactical') * 3 +
    level('archery') * 2 +
    (level('elemental') + level('necromancy') + level('psychic')) * 4 +
    (c.items ?? []).length
  );
}

/** Runs `run` with realm 0 planning on a seat with one added to every weight but those of a lair and of the bots' reach,
 *  which hold how long a rumour lasts and the rise after which he asks again. */
function withTheWeightsChanged<T>(run: () => T): T {
  const theNewest = theSeats.THE_NEWEST_WEIGHTS_OF_THE_BOTS;
  const { lair: aLairs, strategyReach, ...theRest } = theNewest.weights;
  const changed = Object.fromEntries(
    Object.entries(theRest).map(([kind, names]) => [
      kind,
      Object.fromEntries(Object.entries(names).map(([name, n]) => [name, n + 1])),
    ]),
  );
  const realm0sSeat = theSeats.theSeatsOfTheBotRealmsFromWhatTheLeagueHands({
    0: { weights: { ...changed, lair: aLairs, strategyReach }, overlays: theNewest.overlays },
  });
  return theSeats.whileTheseSeatsArePlayed(realm0sSeat, () => theSeats.whileThisRealmsSeatPlays(0, run));
}

describe('the hunting rumours save the rule’s rating beside the odds told', () => {
  test('with the bots’ weights changed, the rating saved is the rule’s', () => {
    const b = board(engine, world, 0);
    const theLair: Feature = { ...lair('Drowned Mill', 'Weak'), discoveredBy: [0] };
    b.X['features'] = [theLair];
    must(b.G.players[0], 'realm 0')['gold'] = 9;
    const skills = { melee: 3, tactical: 2, archery: 1, elemental: 1, necromancy: 1, spy: 0, march: 1 };
    const c: Character = hero(b, { player: 0, at: b.X, skills });
    b.tc._currentPhase = 0;
    b.tc._logCtx = { charId: c.id, phase: 0 };
    withTheWeightsChanged(() => {
      resolveHuntingRumoursOrder(b.tc, c, '0', provOf(b.tc, c), must(b.G.players[0], 'realm 0'));
    });
    const theOddsSaved = theLair['_rumourOdds'] as
      Record<string, { charId: number; turn: number; rating: number } | undefined> | undefined;
    const theSaved = must(must(theOddsSaved, 'the odds saved')['0'], "realm 0's odds");
    expect({ charId: theSaved.charId, turn: theSaved.turn, rating: theSaved.rating }).toEqual({
      charId: c.id,
      turn: b.G.turn,
      rating: theRulesRating({ maxHp: c.maxHp, skills, items: [] }),
    });
  });
});

describe('the rule’s rating of a hero, called directly', () => {
  test('his most hit points, each skill level by the rule, one an item; a hero lacking his skills or his things', () => {
    const rate = theRatingRule.aHerosRatingAgainstALairAsTheHuntingRumoursSaveIt as Fn;
    const aHero = { maxHp: 20, skills: { melee: 1, tactical: 1, archery: 1, elemental: 1, necromancy: 1, psychic: 1 } };
    expect([
      rate({ maxHp: 20 }),
      rate({ maxHp: 20, skills: { melee: 2 } }),
      rate({ maxHp: 20, skills: { tactical: 2 } }),
      rate({ maxHp: 20, skills: { archery: 2 } }),
      rate({ maxHp: 20, skills: { elemental: 1, necromancy: 1, psychic: 1 } }),
      rate({ ...aHero, items: [{}, {}] }),
      rate({ maxHp: 20, skills: { melee: 'two', spy: 9 } }),
    ]).toEqual([20, 32, 26, 24, 32, 20 + 6 + 3 + 2 + 12 + 2, 20]);
  });
});

describe('the bots read the rating back by the same rule', () => {
  const aHunter = (fields: Record<string, unknown> = {}) => ({
    id: 1,
    player: 0,
    alive: true,
    location: 0,
    maxHp: 20,
    hp: 20,
    skills: { melee: 6 },
    items: [],
    armies: [],
    ...fields,
  });
  const told = (c: ReturnType<typeof aHunter>, band = 101) => ({
    0: { charId: 1, turn: 3, band, rating: theRulesRating(c) },
  });
  const aDen = (c: ReturnType<typeof aHunter>, more: Record<string, unknown> = {}) => ({
    name: 'Den',
    tier: 'Weak',
    monster: { name: 'Marsh Rat', hp: 10, power: 'Weak' },
    discovered: true,
    discoveredBy: [0],
    cleared: false,
    _rumourOdds: told(c),
    ...more,
  });
  const aWorld = (c: unknown, den: unknown) => ({
    turn: 3,
    world: {
      cols: 2,
      rows: 1,
      provinces: [{ id: 0, row: 0, col: 0, owner: 0, terrain: 'plains', name: 'Ashford', features: [den] }],
    },
    players: [{ gold: 50 }],
    characters: [c],
    turnOrders: {},
  });
  const theRumourFor = (heard: ReturnType<typeof aHunter>, now: ReturnType<typeof aHunter>) => {
    const den = aDen(heard);
    return withTheWeightsChanged(
      () =>
        (() => {
          const input = theInputAComputerRealmPlansFrom(aWorld(now, den) as unknown as GameState, 0);
          // the den as realm 0's view lists it, with the odds its report told it
          const [asItKnowsIt] = botKnownFeatures(input, { id: 0 }) as readonly unknown[];
          return botRumourFor(input, 0, now, asItKnowsIt);
        })() as {
          band: number;
        } | null,
    );
  };

  test('botRumourFor: the rumour holds for the same hero, and lapses once he weakens a point or grows by the re-ask rise', () => {
    const heard = aHunter();
    expect({
      theSame: theRumourFor(heard, aHunter())?.band ?? null,
      weakenedAPoint: theRumourFor(heard, aHunter({ maxHp: 19 }))?.band ?? null,
      grownByTwo: theRumourFor(heard, aHunter({ maxHp: 22 }))?.band ?? null,
      grownByTheReaskRise: theRumourFor(heard, aHunter({ maxHp: 23 }))?.band ?? null,
    }).toEqual({ theSame: 101, weakenedAPoint: null, grownByTwo: 101, grownByTheReaskRise: null });
  });

  test('botLairPlan: a hunter told the odds this turn searches the lair; once he weakens a point or grows by the re-ask rise, he asks again', () => {
    const heard = aHunter({ _botLairKills: { Weak: 2 } });
    const thePlanOf = (now: ReturnType<typeof aHunter>) => {
      // a Moderate den: the Weak grade is his own with no rumour (R-588), so the talk he asks is of the grade above
      const den = aDen(heard, { tier: 'Moderate', monster: { name: 'Marsh Troll', hp: 10, power: 'Moderate' } });
      const theOrders = withTheWeightsChanged(() =>
        botLairPlan(theInputAComputerRealmPlansFrom(aWorld(now, den) as unknown as GameState, 0), now, [], {
          budget: 10,
          upkeep: 0,
        }),
      );
      const theActions = JSON.stringify(theOrders);
      return theActions.includes('hunt_rumours')
        ? 'asks again'
        : theActions.includes('"action":"search"')
          ? 'searches'
          : 'neither';
    };
    expect({
      theSame: thePlanOf(aHunter({ _botLairKills: { Weak: 2 } })),
      weakenedAPoint: thePlanOf(aHunter({ _botLairKills: { Weak: 2 }, maxHp: 19 })),
      grownByTwo: thePlanOf(aHunter({ _botLairKills: { Weak: 2 }, maxHp: 22 })),
      grownByTheReaskRise: thePlanOf(aHunter({ _botLairKills: { Weak: 2 }, maxHp: 23 })),
    }).toEqual({
      theSame: 'searches',
      weakenedAPoint: 'asks again',
      grownByTwo: 'searches',
      grownByTheReaskRise: 'asks again',
    });
  });
});
