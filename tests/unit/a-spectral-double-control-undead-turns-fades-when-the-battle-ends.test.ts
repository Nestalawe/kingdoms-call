// A spectral double Control Undead turns fades when the battle ends. Phantasmal Armies and Phantom Host give a host
// spectral doubles; a battle adds a fighting copy of each at its start and removes it at its end. Control Undead, cast
// before the battle, may take an undead company's double. Before the fix, a battle between heroes put the turned copy in
// the caster's own host in the world too, where nothing took it off: he kept a company that was never there, and, saved,
// it stopped the next turn (the save's check doesn't know the copy's mark, `_phantomOf`).
// Each case stages realm 0's king attacking realm 1's king on a free plain, one of them leading a skeletal company with
// a spectral double, the other casting Control Undead. The three kinds of battle: between heroes, fought on copies of
// the two (as a march, a Defend ride-out or a pursuit fights it) or on the attacker himself (as a host raised in a
// province does); against a province's guards whose commander casts (realm 1's king made their guard); and against guards
// the attacker casts at (they bring no double into a battle, so he turns the true company, and keeps it). Each with the
// caster's side winning and losing. Asked after the battle: which spectral doubles any host or the province's guards
// hold.
// Nothing rests on luck: from the caster's choice of his spell (pickBattleSpell, stood in by vi.spyOn, which calls the
// real one) the next two dice are fed: the cast roll succeeds and the draw takes the last undead company, which is the
// double's copy. The side meant to win leads forty Elite companies against two Green ones or fewer. Every other die is a
// fixed stream's.
// Level 1 (unit): the battles called directly, no turn played. Not lower: the turned copy is put in the hosts, and taken
// off, inside a battle's stages. Not higher: a whole turn adds dice before the battle, and a cast that succeeds at most
// 95 times in 100 would pass by luck.
import '../lib/the-whole-engine.ts';
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { KC_MAGIC_SCHOOLS } from '../../src/content/kingdoms-call-data.ts';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { createTurnContext } from '../../src/engine/turn/context.ts';
import { combatVsChar } from '../../src/engine/battle/battles-between-heroes.ts';
import { combatVsNPC } from '../../src/engine/battle/battles-against-province-defenders.ts';
import * as spellChoice from '../../src/engine/magic/pre-battle-spell-choice.ts';
import type { ArmyInABattle } from '../../src/engine/army-tables.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';

// The GM's log echoes each line on the console: quiet while the battles write lines.
const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});
afterEach(() => {
  vi.restoreAllMocks();
});

interface Character {
  id: number | string;
  player: number | null;
  isKing?: boolean;
  alive: boolean;
  location: number;
  armies: ArmyInABattle[];
  skills?: Record<string, number>;
  [key: string]: unknown;
}
interface Province {
  id: number;
  terrain: string;
  owner: number | null;
  characters: (number | string)[];
  neutralDefenders?: ArmyInABattle[];
  [key: string]: unknown;
}
interface World {
  relations: Record<string, string>;
  characters: (Character | null)[];
  world: { provinces: Province[] };
}

// A world of two bot realms, made by the engine from a fixed seed, kept as JSON: each battle stages a fresh copy.
kcRng.seed(1);
const THE_WORLD = JSON.stringify(
  generateNewGame(
    generateBotSetups([], 2, 0).map((b) => ({ ...b, gamePlayerId: 'gp' + String(b.id), name: b.kingdomName })),
    { cols: 10, rows: 6 },
    999,
    { seaPct: 10 },
  ),
);

const THE_TRUE_COMPANY = 'the Bone Watch';
const ITS_DOUBLE = 'the Bone Watch (spectral double)';

/** `n` companies of Men-at-Arms of the quality given. */
const companies = (n: number, quality: string): ArmyInABattle[] =>
  Array.from({ length: n }, (_, i) => ({
    type: 'Men-at-Arms',
    quality,
    race: 'Human',
    unitName: `the ${quality} Company ${String(i + 1)}`,
  }));

type TheBattle =
  'between heroes, on copies of both' | 'between heroes, the attacker himself' | "against a province's guards";

/** One battle: `theCaster` casts Control Undead at the other side, whose skeletal company has a spectral double. What
 *  he turned, who won, and every place that holds the double's copy or the true company once the battle is over. */
function aBattle(theBattle: TheBattle, theCaster: 'the attacker' | 'the defender', theCasterWins: boolean) {
  const G = JSON.parse(THE_WORLD) as World;
  const tc = createTurnContext(G, [], 3);
  tc._currentPhase = 1;
  tc._logCtx.phase = 1;
  G.relations['0-1'] = 'enemy';
  const [atk, def] = [0, 1].map((p) => G.characters.find((c) => c?.alive && c.player === p && c.isKing));
  const field = G.world.provinces.find((p) => p.terrain === 'plain' && p.owner === null);
  if (!atk || !def || !field) throw new Error('the world has no king in realm 0 or 1, or no free plain');
  Object.assign(field, { characters: [], features: [], garrisonArmies: [], neutralDefenders: [], npcArmies: 0 });
  const [caster, enemy] = theCaster === 'the attacker' ? [atk, def] : [def, atk];
  for (const king of [atk, def]) {
    const from = G.world.provinces[king.location];
    if (from) from.characters = from.characters.filter((id) => id !== king.id);
    king.location = field.id;
    field.characters.push(king.id);
    king.skills = {
      ...king.skills,
      ...Object.fromEntries(KC_MAGIC_SCHOOLS.map((school) => [school, 0])),
      necromancy: king === caster ? 5 : 0,
    };
    king['items'] = [];
    king['encounterPlan'] = {
      tactics: [king === caster ? 'CA:Control Undead' : 'ME', 'ME', 'ME', 'ME', 'ME'],
      duelStance: 'refuse',
    };
  }
  atk['_attackedFrom'] = atk.location;
  caster.armies = theCasterWins ? companies(40, 'Elite') : companies(1, 'Green');
  enemy.armies = [
    {
      type: 'Men-at-Arms',
      quality: 'Green',
      race: 'Undead',
      unitName: THE_TRUE_COMPANY,
      _isSkeletal: true,
      _phTag: 'ph1',
    },
    ...(theCasterWins ? [] : companies(40, 'Elite')),
  ];
  enemy['_phantoms'] = [
    { type: 'Men-at-Arms', quality: 'Green', race: 'Undead', unitName: THE_TRUE_COMPANY, _phantomOf: 'ph1' },
  ];

  const stream = kcRngStream(7);
  const dice = [0, 0.999]; // the cast roll, then the draw among the enemy's undead: the last, the double's copy if any
  const fed: { count: number | null } = { count: null };
  const realPick = spellChoice.pickBattleSpell;
  vi.spyOn(spellChoice, 'pickBattleSpell').mockImplementation((...args) => {
    if (args[2].id === caster.id) fed.count ??= 0;
    return realPick(...args);
  });
  const was = kcRng.use(() =>
    fed.count !== null && fed.count < dice.length ? (dice[fed.count++] ?? stream()) : stream(),
  );
  let fought: { won: boolean; narrative: NarrativeLine[] };
  try {
    if (theBattle === "against a province's guards") {
      Object.assign(def, { player: null, isKing: false, _isNeutralGuard: true });
      field.neutralDefenders = [...def.armies];
      fought = combatVsNPC(...([tc, atk, field, def] as unknown as Parameters<typeof combatVsNPC>));
    } else {
      const hisHost = theBattle === 'between heroes, the attacker himself' ? atk : { ...atk, armies: [...atk.armies] };
      const theirs = { ...def, armies: [...def.armies] };
      fought = combatVsChar(...([tc, hisHost, theirs, field] as unknown as Parameters<typeof combatVsChar>));
    }
  } finally {
    kcRng.use(was);
  }
  const whoHolds = (isIt: (a: ArmyInABattle) => boolean) => [
    ...G.characters.flatMap((c) =>
      (c?.armies ?? []).filter(isIt).map(() => (c === caster ? 'the caster' : c === enemy ? 'his enemy' : 'another')),
    ),
    ...G.world.provinces.flatMap((p) => (p.neutralDefenders ?? []).filter(isIt).map(() => "the province's guards")),
  ];
  return {
    turned: fought.narrative.flatMap((l) =>
      typeof l === 'object' &&
      (l.kind === "control undead turns an enemy undead unit to the caster's side" ||
        l.kind === "control undead turns a defending undead unit to the attacker's side")
        ? [l.turnedUnitName]
        : [],
    ),
    theCasterWon: fought.won === (theCaster === 'the attacker'),
    whoHoldsADouble: whoHolds((a) => !!a._phantom || a._phantomOf !== undefined),
    whoHoldsTheTrueCompanyStanding: whoHolds((a) => a.unitName === THE_TRUE_COMPANY && !a._died),
  };
}

describe('a spectral double Control Undead turns fades when the battle ends', () => {
  test.each([
    ['between heroes, on copies of both', 'the attacker', true],
    ['between heroes, on copies of both', 'the attacker', false],
    ['between heroes, on copies of both', 'the defender', true],
    ['between heroes, on copies of both', 'the defender', false],
    ['between heroes, the attacker himself', 'the attacker', true],
    ['between heroes, the attacker himself', 'the attacker', false],
    ['between heroes, the attacker himself', 'the defender', true],
    ['between heroes, the attacker himself', 'the defender', false],
    ["against a province's guards", 'the defender', true],
    ["against a province's guards", 'the defender', false],
  ] as const)('a battle %s: %s casts, and his side wins: %s', (theBattle, theCaster, theCasterWins) => {
    const shown = aBattle(theBattle, theCaster, theCasterWins);
    // the staging: the double's copy changed sides, and the battle went as meant
    expect({ turned: shown.turned, theCasterWon: shown.theCasterWon }).toEqual({
      turned: [ITS_DOUBLE],
      theCasterWon: theCasterWins,
    });
    expect(shown.whoHoldsADouble).toEqual([]);
  });

  // The guards' commander has a double, and brings none into the battle: the attacker turns the true company.
  test("an attacker who casts at a province's guards meets no double: he turns the true company, and no double is left", () => {
    const shown = aBattle("against a province's guards", 'the attacker', true);
    expect({ turned: shown.turned, theCasterWon: shown.theCasterWon }).toEqual({
      turned: [THE_TRUE_COMPANY],
      theCasterWon: true,
    });
    expect(shown.whoHoldsADouble).toEqual([]);
    expect(shown.whoHoldsTheTrueCompanyStanding).not.toContain("the province's guards");
  });
});
