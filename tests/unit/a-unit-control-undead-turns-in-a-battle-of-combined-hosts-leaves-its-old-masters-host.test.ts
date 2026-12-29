// A unit Control Undead turns in a battle of combined hosts leaves its old master's host. Most battles between
// heroes are fought on copies of the heroes, each holding the pooled companies of every hero on its side (a Defend
// ride-out, a march's battle, a pursuit, a host raised in a province); the companies stay the heroes' own. Before the
// fix, a battle spell of Control Undead took the company it turned off the enemy's copy and gave it to the caster's copy
// and the caster himself, but left it with the hero who had held it: one company in two hosts, and, when both sides cast
// it, both heroes holding both companies. A later spell that disbanded the company took it off one list only, and the
// next turn's save check refused the game. This stages realm 0's king and realm 1's king facing each other on a free
// plain, fought on copies of each (as a Defend ride-out makes them), with a skeletal company in one host or both, and
// asks, after the battle, how many of the world's heroes hold each skeletal company. The caster's own
// record is found by his id: a case swaps his place in the world's list with another hero's, who gained the company
// before.
// A company that rallied from the province's garrison and is turned loses the mark that would send it back to its post:
// it stays the caster's.
// The dice that decide are fed in order from the moment the first spell is chosen (pickBattleSpell, stood in by
// vi.spyOn, which calls the real one): the cast roll 0 succeeds and the draw 0 takes the first undead; every other die
// is a seeded stream's.
// Level 1 (unit): combatVsChar called directly on a world the engine makes from a fixed seed. Not lower: the turn of a
// company happens inside the battle, on the world's heroes. Not higher: a whole turn adds dice before the battle, and a
// cast that succeeds at most 95 times in 100 would pass by luck.
import '../lib/the-whole-engine.ts';
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { KC_MAGIC_SCHOOLS } from '../../src/content/kingdoms-call-data.ts';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { createTurnContext } from '../../src/engine/turn/context.ts';
import { combatVsChar } from '../../src/engine/battle/battles-between-heroes.ts';
import * as spellChoice from '../../src/engine/magic/pre-battle-spell-choice.ts';
import type { ArmyInABattle } from '../../src/engine/army-tables.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';

// The GM's log echoes each line on the console: quiet while the battle writes lines.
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
  items?: unknown[];
  encounterPlan?: { tactics: string[]; duelStance: string };
  [key: string]: unknown;
}
interface Province {
  id: number;
  terrain: string;
  owner: number | null;
  characters: (number | string)[];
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

/** A company of Men-at-Arms of the name given, skeletal if so. */
const aCompany = (unitName: string, isSkeletal = false): ArmyInABattle => ({
  type: 'Men-at-Arms',
  quality: 'Average',
  race: isSkeletal ? 'Undead' : 'Human',
  unitName,
  ...(isSkeletal ? { _isSkeletal: true } : {}),
});

/** Realm 0's king (the Grey Riders, and the Barrow Guard if `bothHoldUndead`) against realm 1's king (the Bone Watch,
 *  skeletal, and the Mill Watch), each a Necromancer of 5 who casts Control Undead or nothing, fought on copies of the
 *  two (as a Defend ride-out pools them). What the battle's Control Undead lines turned, and, for each skeletal company,
 *  the world's heroes who hold it after the battle, a hero named once each time he holds it. */
function aBattleOfCopies(
  theCasters: 'realm 0 only' | 'both realms',
  bothHoldUndead: boolean,
  theCasterIsAtAnotherPlace = false,
  theBoneWatchRalliedFromTheGarrison = false,
) {
  const G = JSON.parse(THE_WORLD) as World;
  const tc = createTurnContext(G, [], 3);
  tc._currentPhase = 1;
  tc._logCtx.phase = 1;
  G.relations['0-1'] = 'enemy';
  const [atk, def] = [0, 1].map((p) => G.characters.find((c) => c?.alive && c.player === p && c.isKing));
  const field = G.world.provinces.find((p) => p.terrain === 'plain' && p.owner === null);
  if (!atk || !def || !field) throw new Error('the world has no king in realm 0 or 1, or no free plain');
  Object.assign(field, { characters: [], features: [], garrisonArmies: [], npcArmies: 0 });
  const theUndead = [aCompany('the Bone Watch', true), ...(bothHoldUndead ? [aCompany('the Barrow Guard', true)] : [])];
  if (theBoneWatchRalliedFromTheGarrison) Object.assign(theUndead[0] ?? {}, { _garrisonOf: field.id });
  atk.armies = [...theUndead.slice(1), aCompany('the Grey Riders')];
  def.armies = [theUndead[0] ?? aCompany('none'), aCompany('the Mill Watch')];
  for (const [king, casts] of [
    [atk, true],
    [def, theCasters === 'both realms'],
  ] as const) {
    const from = G.world.provinces[king.location];
    if (from) from.characters = from.characters.filter((id) => id !== king.id);
    king.location = field.id;
    field.characters.push(king.id);
    king.skills = {
      ...king.skills,
      ...Object.fromEntries(KC_MAGIC_SCHOOLS.map((school) => [school, 0])),
      necromancy: casts ? 5 : 0,
    };
    king.items = [];
    king.encounterPlan = {
      tactics: [casts ? 'CA:Control Undead' : 'ME', 'ME', 'ME', 'ME', 'ME'],
      duelStance: 'refuse',
    };
  }
  atk['_attackedFrom'] = atk.location;
  if (theCasterIsAtAnotherPlace) {
    // realm 0's king at another hero's place in the world's list, and that hero at his: his id is no longer his place
    const other = G.characters.find((c) => c?.alive && c !== atk && c !== def);
    if (!other) throw new Error('the world has no third hero');
    const [hisPlace, othersPlace] = [G.characters.indexOf(atk), G.characters.indexOf(other)];
    G.characters[hisPlace] = other;
    G.characters[othersPlace] = atk;
  }
  const combinedAtk = { ...atk, armies: [...atk.armies] };
  const combinedDef = { ...def, armies: [...def.armies] };

  const stream = kcRngStream(7);
  const dice = [0, 0, 0, 0];
  const fed: { count: number | null } = { count: null };
  const realPick = spellChoice.pickBattleSpell;
  vi.spyOn(spellChoice, 'pickBattleSpell').mockImplementation((...args) => {
    fed.count ??= 0;
    return realPick(...args);
  });
  const was = kcRng.use(() =>
    fed.count !== null && fed.count < dice.length ? (dice[fed.count++] ?? stream()) : stream(),
  );
  let narrative: NarrativeLine[];
  try {
    narrative = (
      combatVsChar(...([tc, combinedAtk, combinedDef, field] as unknown as Parameters<typeof combatVsChar>)) as {
        narrative: NarrativeLine[];
      }
    ).narrative;
  } finally {
    kcRng.use(was);
  }
  if (fed.count === null) throw new Error('the spell choice was never stood in');
  const theKingsNames = new Map([
    [atk, "realm 0's king"],
    [def, "realm 1's king"],
  ]);
  return {
    turned: narrative.flatMap((l) =>
      typeof l === 'object' && l.kind === "control undead turns an enemy undead unit to the caster's side"
        ? [l.turnedUnitName]
        : [],
    ),
    whoHoldsEach: Object.fromEntries(
      theUndead.map((u) => [
        u.unitName,
        G.characters.flatMap((c) =>
          (c?.armies ?? []).filter((a) => a === u).map(() => theKingsNames.get(c ?? atk) ?? `hero ${String(c?.id)}`),
        ),
      ]),
    ),
    markedOfAGarrison: theUndead.filter((u) => '_garrisonOf' in u).map((u) => u.unitName),
  };
}

describe('Control Undead in a battle fought on copies of the heroes', () => {
  test('cast by one side: the company it turns is held by the caster alone', () => {
    const shown = aBattleOfCopies('realm 0 only', false);
    expect(shown.turned).toEqual(['the Bone Watch']);
    expect(shown.whoHoldsEach).toEqual({ 'the Bone Watch': ["realm 0's king"] });
  });

  test('cast by both sides: each company turned is held by one hero, once', () => {
    const shown = aBattleOfCopies('both realms', true);
    expect(shown.turned).toEqual(['the Bone Watch', 'the Barrow Guard']);
    expect(shown.whoHoldsEach).toEqual({
      'the Bone Watch': ["realm 0's king"],
      'the Barrow Guard': ["realm 1's king"],
    });
  });

  // A company that rallied from the province's garrison to the defender remembers its home, where it goes back after the
  // battle; turned, it is the caster's, and has no home to go back to.
  test("a company that rallied from the garrison, turned, is the caster's own: no longer the garrison's", () => {
    const shown = aBattleOfCopies('realm 0 only', false, false, true);
    expect({ turned: shown.turned, who: shown.whoHoldsEach, marked: shown.markedOfAGarrison }).toEqual({
      turned: ['the Bone Watch'],
      who: { 'the Bone Watch': ["realm 0's king"] },
      marked: [],
    });
  });

  test("the caster's own record is found by his id, not his place in the world's list", () => {
    const shown = aBattleOfCopies('realm 0 only', false, true);
    expect(shown.turned).toEqual(['the Bone Watch']);
    expect(shown.whoHoldsEach).toEqual({ 'the Bone Watch': ["realm 0's king"] });
  });
});
