// Breach and Swamp sinks a hull below its chance and not at it (plan P1-19's second slice, row P1-19i), and Flak
// Screen takes 30% of a flyer's strength: the two abilities that act on the enemy before the battle, each drawing its
// own dice.
// - Breach and Swamp: in both battles (combatVsChar, between two heroes' hosts; combatVsNPC, against a province's
//   defenders) a Whale Cohort facing an enemy hull at sea sinks it when its first die falls just under 25%, the chance
//   the blurb gives, and not when it falls at 25%. Its second die picks the hull among those afloat. It draws no die
//   when no hull is afloat (a second cohort, once the one hull is sunk), and a unit without the ability draws none. The
//   battle's other dice come from a seeded stream; the dice of Breach and Swamp are fed in order (kcRng.use), from the
//   moment both sides' Flak Screens have run (applyFlakScreen, stood in by vi.spyOn, which calls the real one) to the
//   terrain's notes (terrainNoteList), and counted: in both battles at one moment (R-163), after both sides' volleys.
//   Every side's cohorts roll (R-163): the guards' sink the attacker's hulls too, as the defender's do between two
//   hosts. Each sinking's fact holds the hull's type, and the side whose hull sinks (the attacker's cohort sinks the
//   defender's hull, the defender's cohort the attacker's; against the defenders the kind says it): the losses tally
//   counts the hull there. Against the defenders, the hull sunk takes no part in the battle: a lone hull sunk leaves
//   the province swept into, with no one left to stand (plan P1-10b24: no matrix game sinks a defender's last hull);
//   the attacker's hull sunk leaves his host, graved once, and is counted among his losses. Between two hosts (plan P1-10b25: no
//   matrix game sinks a hull there), the hull sunk leaves the host before the battle: it is graved once, where it sank,
//   not again among the battle's dead; and its grave is its own realm's, so the sunk galley of an Elven realm that
//   holds the Homeward Song flees home (its die under the Song's 40%; Homeward Flight is set aside, R-431) rather than
//   leave a grave.
// - Flak Screen: a Gyrocopter harries one enemy flyer (here a winged rider), which loses 30% of its base strength (at least 1), as both
//   books write it; no two gyrocopters harry the same flyer, nor one harried already this battle, and one die is drawn
//   for each gyrocopter while a flyer is left (applyFlakScreen called directly; since P1-12d31 it is handed the side's
//   record, not its label).
// Why: the balance matrix never shows Breach and Swamp's chance (planted at 20%, no game of 60 changes; at 100%, 5), and
// no race or beast test checks either number (Flak Screen planted at −25%, every script green): the matrix sees Flak
// Screen only as hashes that changed. The battles and applyFlakScreen keep their names and signatures, so this passes
// on the code before the registry took them, as after.
// Level 1 (unit): the engine's modules called directly (plan P1-14a), on a world the engine makes from a fixed seed, with
// the two hosts staged on a sea province and the dice that decide fed in order; no turn is played. Not lower: the
// chance and the loss are values the code compares, which a syntax tree can't evaluate; not higher: a whole turn adds
// nothing but more dice before the battle.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';
import { KC_SEASONS } from '../../src/content/kingdoms-call-data.ts';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups, isBotRow } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { createTurnContext } from '../../src/engine/turn/context.ts';
import { combatVsChar } from '../../src/engine/battle/battles-between-heroes.ts';
import { combatVsNPC } from '../../src/engine/battle/battles-against-province-defenders.ts';
import * as strength from '../../src/engine/battle/strength.ts';
import * as reportLines from '../../src/engine/battle/battle-report-lines-and-force-markers.ts';
import { unitBaseStrength } from '../../src/engine/rules-on-plain-values/unit-types-and-base-strength.ts';
import type { ArmyInABattle } from '../../src/engine/army-tables.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import type { ElvenEscape } from '../../src/engine/turn/context.ts';
import { addTheFieldsResolveTurnAdds } from '../lib/the-fields-resolve-turn-adds-to-the-turns-context.ts';

/** Breach and Swamp's chance, and the share of a flyer's base strength Flak Screen takes, as the books write them. */
const BREACH_AND_SWAMPS_CHANCE = 0.25;
const FLAK_SCREENS_SHARE = 0.3;

/** The largest number below x (x positive): the die just under the chance. */
function theNumberJustUnder(x: number): number {
  const bits = new BigInt64Array(new Float64Array([x]).buffer);
  bits[0] = (bits[0] ?? 0n) - 1n;
  return new Float64Array(bits.buffer)[0] ?? Number.NaN;
}
const JUST_UNDER = theNumberJustUnder(BREACH_AND_SWAMPS_CHANCE);

// The GM's log echoes each line on the console: quiet while the battles write lines.
const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

interface Character {
  id: number | string;
  player: number | null;
  isKing?: boolean;
  alive: boolean;
  location: number;
  armies: ArmyInABattle[];
  [key: string]: unknown;
}
interface Province {
  id: number;
  terrain: string;
  owner: number | null;
  characters: (number | string)[];
  neutralDefenders?: ArmyInABattle[];
  battleGraves?: ArmyInABattle[];
  [key: string]: unknown;
}
interface World {
  relations: Record<string, string>;
  players: { race: string; discoveries?: { id: string }[] }[];
  characters: Character[];
  world: { provinces: Province[] };
}

// A world of two bot realms, made by the engine from a fixed seed, kept as JSON: each battle stages a fresh copy.
kcRng.seed(1);
const THE_WORLD = JSON.stringify(
  generateNewGame(
    generateBotSetups([], 2, 0).map((b) => ({
      ...b,
      gamePlayerId: 'gp' + String(b.id),
      name: b.kingdomName,
    })),
    { cols: 10, rows: 6 },
    999,
    { seaPct: 30 },
  ),
);

let companies = 0;
const aCompany = (type: string): ArmyInABattle => ({
  type,
  quality: 'Average',
  race: 'Primal',
  unitName: `${type} #${String(++companies)}`,
});
/** A company of an Elven realm's host: an Elven one, but for a Whale Cohort (Primal). */
const anElvenRealmsCompany = (type: string): ArmyInABattle =>
  type === 'Whale Cohort' ? aCompany(type) : { ...aCompany(type), race: 'Elven' };

/** What a staged battle at sea shows of Breach and Swamp: the kinds of its lines, the units the sinking lines name, and
 *  the dice drawn between Flak Screen and the battle's next step (the dice given, then the seeded stream's). */
interface WhatTheBattleShows {
  readonly kinds: readonly string[];
  readonly sunk: readonly string[];
  readonly drawn: number;
  /** Each sinking line's side whose hull sinks (between two hosts its fact holds it; against the defenders its kind
   *  says it) and the hull's type, as its fact holds it (plan P1-12d35: the losses tally counts them). */
  readonly sinkings: readonly { readonly theSideWhoseShipSinks: string; readonly targetUnitType: string }[];
  /** The names of the companies graved in the sea province, and of those that fled home, with their realm. */
  readonly graved: readonly string[];
  readonly fledHome: readonly { readonly realm: number; readonly unitName: string }[];
  /** The names of the attacker's companies once the battle is done, and (against the defenders) the losses the battle
   *  hands back for him. */
  readonly theAttackersCompaniesAfter: readonly string[];
  readonly atkLost?: number;
}

/** A battle at sea between `attackers` and `defenders`: two kings' hosts (combatVsChar), or a king's host against the
 *  sea province's defenders (combatVsNPC). Once Flak Screen has run for the side whose Breach and Swamp comes next, the
 *  next dice are `dice`, in order; every other die is the seeded stream's. */
function aBattleAtSea(
  battle: 'between two hosts' | 'against the defenders',
  attackers: readonly string[],
  defenders: readonly string[],
  dice: readonly number[],
  /** Between two hosts, the side whose realm is Elven (its companies too). */
  elven?: 'the attacker' | 'the defender',
  /** Against the defenders: the attacker comes on by a Lightning Advance this turn. */
  lightningAdvance?: boolean,
): WhatTheBattleShows {
  const G = JSON.parse(THE_WORLD) as World;
  const tc = addTheFieldsResolveTurnAdds(createTurnContext(G, [], 3), { KC_SEASONS, isBotRow });
  tc._currentPhase = 1;
  tc._logCtx.phase = 1;
  G.relations['0-1'] = 'enemy';
  const [atk, def] = [0, 1].map((p) => G.characters.find((c) => c.alive && c.player === p && c.isKing));
  const sea = G.world.provinces.find((p) => p.terrain === 'sea' && p.characters.length === 0);
  if (!atk || !def || !sea) throw new Error('the world has no king in realm 0 or 1, or no empty sea');
  const moveToTheSea = (c: Character) => {
    const from = G.world.provinces[c.location];
    if (from) from.characters = from.characters.filter((id) => id !== c.id);
    c.location = sea.id;
    sea.characters.push(c.id);
  };
  atk['_attackedFrom'] = atk.location;
  if (lightningAdvance) atk['_lightningAdvanceTurn'] = (G as unknown as { turn: number }).turn;
  moveToTheSea(atk);
  for (const [realm, side] of [
    [0, 'the attacker'],
    [1, 'the defender'],
  ] as const) {
    const theRealm = G.players[realm];
    if (theRealm && elven === side) {
      theRealm.race = 'Elven';
      theRealm.discoveries = [{ id: 're10' }]; // the Homeward Song
    }
  }
  atk.armies = attackers.map((type) => (elven === 'the attacker' ? anElvenRealmsCompany : aCompany)(type));

  // Flak Screen runs once for each side in both battles (the attacker's, then the defender's), and Breach and Swamp
  // after both (R-163: between two hosts after both sides' volleys; against the defenders after the defenders' volley
  // and their units' strikes too).
  const theFlakScreensBefore = 2;
  const stream = kcRngStream(7);
  let flakScreens = 0;
  /** The dice fed since Flak Screen ran (none before), and how many were drawn by the battle's next step. */
  const count: { fed: number | null; drawn: number | null } = { fed: null, drawn: null };
  const realFlakScreen = strength.applyFlakScreen;
  vi.spyOn(strength, 'applyFlakScreen').mockImplementation((...args) => {
    realFlakScreen(...args);
    if (++flakScreens === theFlakScreensBefore) count.fed = 0;
  });
  // The battle's next step after Breach and Swamp, in both battles: the terrain's notes.
  const realTerrainNotes = reportLines.terrainNoteList;
  vi.spyOn(reportLines, 'terrainNoteList').mockImplementation((...args) => {
    if (count.fed !== null && count.drawn === null) count.drawn = count.fed;
    return realTerrainNotes(...args);
  });
  const was = kcRng.use(() => {
    if (count.fed === null || count.drawn !== null) return stream();
    return dice[count.fed++] ?? stream();
  });
  let narrative: NarrativeLine[];
  let atkLost: number | undefined;
  try {
    if (battle === 'between two hosts') {
      moveToTheSea(def);
      def.armies = defenders.map((type) => (elven === 'the defender' ? anElvenRealmsCompany : aCompany)(type));
      narrative = (
        combatVsChar(...([tc, atk, def, sea] as unknown as Parameters<typeof combatVsChar>)) as {
          narrative: NarrativeLine[];
        }
      ).narrative;
    } else {
      sea.owner = null;
      sea.neutralDefenders = defenders.map(aCompany);
      const fought = combatVsNPC(...([tc, atk, sea, null] as unknown as Parameters<typeof combatVsNPC>)) as {
        narrative: NarrativeLine[];
        atkLost: number;
      };
      narrative = fought.narrative;
      atkLost = fought.atkLost;
    }
  } finally {
    kcRng.use(was);
  }
  const lines = narrative.flatMap((l) => (typeof l === 'object' && 'kind' in l ? [l] : []));
  const SINKS = new Set([
    "a side's whale cohort sinks an enemy ship",
    'a whale cohort sinks a defending ship before a shot is fired',
    "a guards' whale cohort sinks an attacking ship before the lines join",
  ]);
  return {
    kinds: lines.map((l) => l.kind),
    sunk: lines.flatMap((l) => (SINKS.has(l.kind) && 'targetUnitName' in l ? [String(l.targetUnitName)] : [])),
    drawn: count.drawn ?? Number.NaN,
    sinkings: lines.flatMap((l) => {
      if (l.kind === "a side's whale cohort sinks an enemy ship")
        return [{ theSideWhoseShipSinks: l.theSideWhoseShipSinks, targetUnitType: l.targetUnitType }];
      if (l.kind === 'a whale cohort sinks a defending ship before a shot is fired')
        return [{ theSideWhoseShipSinks: 'defender', targetUnitType: l.targetUnitType }];
      if (l.kind === "a guards' whale cohort sinks an attacking ship before the lines join")
        return [{ theSideWhoseShipSinks: 'attacker', targetUnitType: l.targetUnitType }];
      return [];
    }),
    graved: (sea.battleGraves ?? []).map((g) => g.unitName),
    fledHome: (tc['_elvenEscapeQueue'] as ElvenEscape[]).map((e) => ({
      realm: e.player,
      unitName: String(e.unit.unitName),
    })),
    theAttackersCompaniesAfter: atk.armies.map((a) => a.unitName),
    ...(atkLost === undefined ? {} : { atkLost }),
  };
}

describe.for(['between two hosts', 'against the defenders'] as const)('Breach and Swamp, in a battle %s', (battle) => {
  test('a first die just under 25% sinks the one hull: two dice, the chance and the hull', () => {
    expect(JUST_UNDER).toBeLessThan(BREACH_AND_SWAMPS_CHANCE);
    const shown = aBattleAtSea(battle, ['Whale Cohort'], ['Orcish Longships'], [JUST_UNDER, 0]);
    expect(shown.sunk).toEqual([expect.stringMatching(/^Orcish Longships #/)]);
    expect(shown.drawn).toBe(2);
  });

  test('a first die at 25% does not: one die, and no hull is sunk', () => {
    const shown = aBattleAtSea(battle, ['Whale Cohort'], ['Orcish Longships'], [BREACH_AND_SWAMPS_CHANCE, 0]);
    expect(shown.sunk).toEqual([]);
    expect(shown.drawn).toBe(1);
  });

  test('the second die picks the hull among those afloat: 0.75 of two sinks the second', () => {
    const shown = aBattleAtSea(battle, ['Whale Cohort'], ['Orcish Longships', 'Dwarf Ironclads'], [JUST_UNDER, 0.75]);
    expect(shown.sunk).toEqual([expect.stringMatching(/^Dwarf Ironclads #/)]);
    expect(shown.drawn).toBe(2);
  });

  test('a second cohort, with no hull left afloat, draws no die', () => {
    const shown = aBattleAtSea(battle, ['Whale Cohort', 'Whale Cohort'], ['Orcish Longships'], [JUST_UNDER, 0, 0, 0]);
    expect(shown.sunk).toHaveLength(1);
    expect(shown.drawn).toBe(2);
  });

  test("the sinking's fact holds the hull's type and the side whose hull sinks: the defender's", () => {
    const shown = aBattleAtSea(battle, ['Whale Cohort'], ['Orcish Longships'], [JUST_UNDER, 0]);
    expect(shown.sinkings).toEqual([{ theSideWhoseShipSinks: 'defender', targetUnitType: 'Orcish Longships' }]);
  });

  test('a unit without the ability draws no die and sinks nothing', () => {
    const shown = aBattleAtSea(battle, ['Great Turtles'], ['Orcish Longships'], [0, 0]);
    expect(shown.sunk).toEqual([]);
    expect(shown.drawn).toBe(0);
  });
});

describe.for(['between two hosts', 'against the defenders'] as const)(
  "Breach and Swamp, the defender's cohort in a battle %s (R-163)",
  (battle) => {
    test("it sinks the attacker's hull: the fact names the attacker's side and the hull's type", () => {
      const shown = aBattleAtSea(battle, ['Dwarf Ironclads'], ['Whale Cohort'], [JUST_UNDER, 0]);
      expect(shown.sunk).toEqual([expect.stringMatching(/^Dwarf Ironclads #/)]);
      expect(shown.sinkings).toEqual([{ theSideWhoseShipSinks: 'attacker', targetUnitType: 'Dwarf Ironclads' }]);
      expect(shown.drawn).toBe(2);
    });

    test('a first die at 25% does not: one die, and no hull is sunk', () => {
      const shown = aBattleAtSea(battle, ['Dwarf Ironclads'], ['Whale Cohort'], [BREACH_AND_SWAMPS_CHANCE, 0]);
      expect(shown.sunk).toEqual([]);
      expect(shown.drawn).toBe(1);
    });

    // (a cohort swims under its own power, so it is a hull too: each die 0 picks the first afloat, the ship)
    test("each side's cohort rolls, the attacker's first: each sinks the other side's ship", () => {
      const shown = aBattleAtSea(
        battle,
        ['Orcish Longships', 'Whale Cohort'],
        ['Dwarf Ironclads', 'Whale Cohort'],
        [JUST_UNDER, 0, JUST_UNDER, 0],
      );
      expect(shown.sinkings).toEqual([
        { theSideWhoseShipSinks: 'defender', targetUnitType: 'Dwarf Ironclads' },
        { theSideWhoseShipSinks: 'attacker', targetUnitType: 'Orcish Longships' },
      ]);
      expect(shown.drawn).toBe(4);
    });
  },
);

describe.for(['between two hosts', 'against the defenders'] as const)(
  "Breach and Swamp in a battle %s: every cohort rolls after both sides' volleys (R-163)",
  (battle) => {
    test("each side's bowmen loose their volley, then each side's cohort sinks the other side's ship", () => {
      // every die from both Flak Screens on is 0: each volley's target, then each cohort's chance and its hull
      const shown = aBattleAtSea(
        battle,
        ['Galleon Fleet', 'Yeoman Longbows', 'Whale Cohort'],
        ['Dwarf Ironclads', 'Yeoman Longbows', 'Whale Cohort'],
        Array.from({ length: 40 }, () => 0),
      );
      const volleys = shown.kinds.flatMap((kind, i) => (kind.includes('archery volley begins') ? [i] : []));
      const sinkings = shown.kinds.flatMap((kind, i) => (kind.includes('whale cohort sinks') ? [i] : []));
      expect(volleys).toHaveLength(2);
      expect(shown.sinkings).toEqual([
        { theSideWhoseShipSinks: 'defender', targetUnitType: 'Dwarf Ironclads' },
        { theSideWhoseShipSinks: 'attacker', targetUnitType: 'Galleon Fleet' },
      ]);
      const lastShot = Math.max(
        ...shown.kinds.flatMap((kind, i) =>
          kind.includes('volley') || kind.includes('fires at its target') ? [i] : [],
        ),
      );
      expect(Math.min(...sinkings)).toBeGreaterThan(lastShot);
    });
  },
);

describe('Breach and Swamp against the defenders, under a Lightning Advance (R-163)', () => {
  test("the guards' cohort still rolls: it sinks the attacker's hull, as a defending hero's does", () => {
    const shown = aBattleAtSea(
      'against the defenders',
      ['Dwarf Ironclads'],
      ['Whale Cohort'],
      [JUST_UNDER, 0],
      undefined,
      true,
    );
    expect(shown.kinds).toContain("the attacker's lightning advance catches the defenders unready");
    expect(shown.sinkings).toEqual([{ theSideWhoseShipSinks: 'attacker', targetUnitType: 'Dwarf Ironclads' }]);
    expect(shown.drawn).toBe(2);
  });
});

describe("Breach and Swamp against the defenders: the attacker's hull the guards' cohort sinks leaves his host (R-163)", () => {
  test('it is graved once, where it sank, is no longer his, and is counted among his losses', () => {
    const shown = aBattleAtSea(
      'against the defenders',
      ['Dwarf Ironclads', 'Dwarf Ironclads'],
      ['Whale Cohort'],
      [JUST_UNDER, 0],
    );
    const [sunk] = shown.sunk;
    if (sunk === undefined) throw new Error('no hull sunk');
    expect(shown.graved.filter((name) => name === sunk)).toEqual([sunk]);
    expect(shown.theAttackersCompaniesAfter).not.toContain(sunk);
    expect(shown.atkLost).toBeGreaterThanOrEqual(1);
  });
});

describe('Breach and Swamp against the defenders: the hull sunk takes no part in the battle', () => {
  test('a lone hull sunk before the lines join leaves no defender: the province is swept into, with no one to stand', () => {
    const shown = aBattleAtSea('against the defenders', ['Whale Cohort'], ['Orcish Longships'], [JUST_UNDER, 0]);
    expect(shown.sunk).toEqual([expect.stringMatching(/^Orcish Longships #/)]);
    expect(shown.kinds).toContain('every defending unit was lost before the lines closed');
  });
});

describe('Breach and Swamp between two hosts: the hull sunk leaves the host before the battle (plan P1-10b25)', () => {
  test.each([
    ['the defender', ['Whale Cohort'], ['Elven Galleys', 'Elven Galleys']],
    ['the attacker', ['Elven Galleys', 'Elven Galleys'], ['Whale Cohort']],
  ] as const)("%s's hull sunk is graved once, where it sank, not again among the battle's dead", (_, atk, def) => {
    const shown = aBattleAtSea('between two hosts', atk, def, [JUST_UNDER, 0]);
    const [sunk] = shown.sunk;
    if (sunk === undefined) throw new Error('no hull sunk');
    expect(shown.graved.filter((name) => name === sunk)).toEqual([sunk]);
  });

  test.each([
    ['the defender', ['Whale Cohort'], ['Elven Galleys'], 1],
    ['the attacker', ['Elven Galleys'], ['Whale Cohort'], 0],
  ] as const)(
    "%s's realm is Elven and holds the Homeward Song: its sunk galley flees home, its realm's, and leaves no grave",
    (side, atk, def, realm) => {
      // the cohort's die under its chance, the hull's, then the Homeward Song's under its 40%
      const shown = aBattleAtSea('between two hosts', atk, def, [JUST_UNDER, 0, 0], side);
      const [sunk] = shown.sunk;
      if (sunk === undefined) throw new Error('no hull sunk');
      expect(shown.fledHome).toEqual([{ realm, unitName: sunk }]);
      expect(shown.graved).not.toContain(sunk);
    },
  );
});

/** Flak Screen by `gyros` Gyrocopters against `flyers` (each a type, and whether a gyrocopter has harried it this battle
 *  already), with the dice given: what each flyer lost, the lines' kinds, and the dice drawn. */
function aFlakScreen(gyros: number, flyers: readonly (readonly [type: string, harried: boolean])[], dice: number[]) {
  const mine = Array.from({ length: gyros }, () => aCompany('Gnomish Gyrocopters'));
  const theirs = flyers.map(([type, harried]) => ({ ...aCompany(type), ...(harried ? { _flakTargeted: true } : {}) }));
  let drawn = 0;
  const narr: NarrativeLine[] = [];
  const was = kcRng.use(() => dice[drawn++] ?? Number.NaN);
  try {
    strength.applyFlakScreen(mine, theirs, { heroName: 'Aldric', leaderless: false }, narr);
  } finally {
    kcRng.use(was);
  }
  return {
    lost: theirs.map((f) => f._tempStrReduction ?? 0),
    kinds: narr.flatMap((l) => (typeof l === 'object' && 'kind' in l ? [l.kind] : [])),
    drawn,
  };
}

describe('Flak Screen', () => {
  test('a Gyrocopter takes 30% of an Eagle Riders company’s base strength (12 at Average: 4)', () => {
    const base = unitBaseStrength({ type: 'Eagle Riders', quality: 'Average' });
    expect(base).toBe(12);
    expect(Math.round(base * FLAK_SCREENS_SHARE)).toBe(4);
    expect(aFlakScreen(1, [['Eagle Riders', false]], [0])).toEqual({
      lost: [4],
      kinds: [
        "a side's gyrocopters climb to meet the enemy's flyers",
        'the gyrocopters harry a flying unit off its line',
      ],
      drawn: 1,
    });
  });

  test('two Gyrocopters harry two flyers, each picked by its die among those left; the third is spared', () => {
    // 0.5 of three picks the second; then 0 of the two left picks the first.
    expect(
      aFlakScreen(
        2,
        [
          ['Eagle Riders', false],
          ['Wyvern Riders', false],
          ['Noble Griffons', false],
        ],
        [0.5, 0],
      ),
    ).toEqual({
      lost: [4, 4, 0],
      kinds: [
        "a side's gyrocopters climb to meet the enemy's flyers",
        'the gyrocopters harry a flying unit off its line',
        'the gyrocopters harry a flying unit off its line',
      ],
      drawn: 2,
    });
  });

  test('no two Gyrocopters harry the same flyer: with one flyer, two gyrocopters draw one die', () => {
    expect(aFlakScreen(2, [['Eagle Riders', false]], [0, 0])).toMatchObject({ lost: [4], drawn: 1 });
  });

  test('a flyer harried already this battle is not picked again, and no die is drawn for it', () => {
    expect(aFlakScreen(1, [['Eagle Riders', true]], [0])).toEqual({ lost: [0], kinds: [], drawn: 0 });
  });

  test('a unit that is no Gyrocopter draws no die', () => {
    let drawn = 0;
    const was = kcRng.use(() => (drawn++, 0));
    try {
      strength.applyFlakScreen(
        [aCompany('Mountain Guns')],
        [aCompany('Eagle Riders')],
        { heroName: 'Aldric', leaderless: false },
        [],
      );
    } finally {
      kcRng.use(was);
    }
    expect(drawn).toBe(0);
  });
});
