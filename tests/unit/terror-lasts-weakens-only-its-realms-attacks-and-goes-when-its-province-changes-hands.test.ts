// Terror in stacks (B-09f item 2; R-307 to R-310): every battle an Evil realm's host wins, at any margin, lays a stack
// of its Terror on the battle's province and each one beside it (at most three); each stack weakens a province's
// defenders by a tenth, but only against that Evil realm or its allies, and no battle spends it; it lasts until the
// province changes hands. The first Evil realm to lay Terror on a province owns it; a second realm's stacks only add to
// the count. The Terror's lines name the realm whose Terror it is, and a lifted Terror leaves no share behind
// either.
// One staged field in a world of three realms the engine makes from a fixed seed: realm 0 Evil (Grimholt), realm 1
// Neutral (Esterhold) holding the field and defending it with its king, realm 2 Pagan (Brackmoor). Each battle is
// combatVsChar called directly on a fixed stream of dice (kcRng.use), so its outcome is the same every run; what it
// reads is the Terror's line, the defenders' strength and the marks left on the provinces.
// Level 1 (unit): the battles called directly, no turn played. Not lower: the Terror is read and laid inside the
// battle's stages (h0-to-h2, h8-to-h10), which read the realms, their relations and the province. Not higher: a turn
// adds nothing these rules read. The hero slain in a duel is the scenario test's
// (`an-evil-heros-slaying-of-a-hero-in-a-challenge-lays-terror-where-he-falls`).
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { KC_SEASONS } from '../../src/content/kingdoms-call-data.ts';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups, isBotRow } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { createTurnContext } from '../../src/engine/turn/context.ts';
import { combatVsChar } from '../../src/engine/battle/battles-between-heroes.ts';
import { getNeighborsP } from '../../src/engine/world/map-helpers.ts';
import { setProvinceOwner } from '../../src/engine/realms/relations-and-captures.ts';
import {
  layATerrorStackOnAProvince,
  liftTheTerrorFromAProvinceItsRealmHolds,
} from '../../src/engine/world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { theWordsOf } from '../../src/views/prose/the-words-of-each-line.ts';
import type { ArmyInABattle } from '../../src/engine/army-tables.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import type { Province as AProvinceOfTheSave } from '../../src/schemas/saved-game-state.ts';
import { addTheFieldsResolveTurnAdds } from '../lib/the-fields-resolve-turn-adds-to-the-turns-context.ts';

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
  items?: unknown[];
  alignment?: string;
  encounterPlan?: { tactics: string[]; duelStance: string };
  [key: string]: unknown;
}
interface Province {
  id: number;
  name: string;
  terrain: string;
  owner: number | null;
  characters: (number | string)[];
  _terrorStacks?: number;
  _terrorTurn?: number;
  _terrorisedBy?: number;
  _terrorPct?: number;
  [key: string]: unknown;
}
interface World {
  turn: number;
  relations: Record<string, string>;
  players: { alignment?: string; name?: string }[];
  characters: Character[];
  world: { cols: number; rows: number; provinces: Province[] };
}

// A world of three bot realms, made by the engine from a fixed seed, kept as JSON: each battle stages a fresh copy.
kcRng.seed(1);
const THE_WORLD = JSON.stringify(
  generateNewGame(
    generateBotSetups([], 3, 0).map((b) => ({ ...b, gamePlayerId: 'gp' + String(b.id), name: b.kingdomName })),
    { cols: 10, rows: 6 },
    999,
    { seaPct: 10 },
  ),
);
const THE_REALMS = ['Grimholt', 'Esterhold', 'Brackmoor'];
// Esterhold Druidic: a Neutral realm's Open ranks (B-09k item 4) would change its men's strength on the plain
const THE_CREEDS = ['Evil', 'Druidic', 'Pagan'];

const men = (n: number, who: string): ArmyInABattle[] =>
  Array.from({ length: n }, (_, k) => ({
    type: 'Men-at-Arms',
    quality: 'Average',
    race: 'Human',
    unitName: `Men-at-Arms of ${who} ${String(k)}`,
  }));

/** The staged world: the three realms named and of their creeds, realm 1 at war with 0 and 2, realms 0 and 2 allied
 *  or at war as asked; the field a free plain now held by realm 1, its king standing there. */
function aWorld(o: { theEvilAndThePaganAllied?: boolean } = {}) {
  const G = JSON.parse(THE_WORLD) as World;
  const tc = addTheFieldsResolveTurnAdds(createTurnContext(G, [], 3), { KC_SEASONS, isBotRow });
  tc._currentPhase = 1;
  tc._logCtx.phase = 1;
  G.relations = { '0-1': 'enemy', '1-2': 'enemy', '0-2': o.theEvilAndThePaganAllied ? 'allied' : 'enemy' };
  G.players.forEach((realm, i) => {
    realm.alignment = THE_CREEDS[i] ?? '';
    realm.name = THE_REALMS[i] ?? '';
  });
  const field = G.world.provinces.find((p) => p.terrain === 'plain' && p.owner === null);
  if (!field) throw new Error('the world has no free plain');
  Object.assign(field, { characters: [], features: [], garrisonArmies: [], npcArmies: 0, owner: 1 });
  return { G, tc, field };
}
type AWorld = ReturnType<typeof aWorld>;

/** A battle on the field: the king of realm `theAttacker` with `attackers` companies against realm 1's king with
 *  `defenders`, on the fixed stream `stream`. The battle's lines. */
function aBattle(w: AWorld, theAttacker: 0 | 2, attackers: number, defenders: number, stream = 7): NarrativeLine[] {
  const { G, tc, field } = w;
  const atk = G.characters.find((c) => c.alive && c.player === theAttacker && c.isKing);
  const def = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
  if (!atk || !def) throw new Error('the world has no king in the attacking or the defending realm');
  for (const c of [atk, def]) {
    const from = G.world.provinces[c.location];
    if (from) from.characters = from.characters.filter((id) => id !== c.id);
    c.location = field.id;
    if (!field.characters.includes(c.id)) field.characters.push(c.id);
    c.items = [];
    c.alignment = 'Neutral';
    c.encounterPlan = { tactics: ['ME', 'ME', 'ME', 'ME', 'ME'], duelStance: 'refuse' };
    c['hp'] = c['maxHp'] = 999;
  }
  atk['_attackedFrom'] = atk.location;
  atk.armies = men(attackers, THE_REALMS[theAttacker] ?? '');
  def.armies = men(defenders, 'Esterhold');
  const was = kcRng.use(kcRngStream(stream));
  try {
    return (
      combatVsChar(...([tc, atk, def, field] as unknown as Parameters<typeof combatVsChar>)) as {
        narrative: NarrativeLine[];
      }
    ).narrative;
  } finally {
    kcRng.use(was);
  }
}

/** Grimholt's Terror laid on the field: two stacks, at a tenth each. */
function grimholtsTerrorOn(w: AWorld) {
  Object.assign(w.field, { _terrorStacks: 2, _terrorTurn: w.G.turn, _terrorisedBy: 0, _terrorPct: 0.1 });
}
const theTerrorFelt = (lines: readonly NarrativeLine[]) =>
  lines.filter((l) => l.kind === 'terror lingers in a province and its defenders fight demoralised');
const theTerrorLaid = (lines: readonly NarrativeLine[]) =>
  lines.filter((l) => l.kind === 'terror radiates from a province after an evil victory');
const theMargin = (lines: readonly NarrativeLine[]) =>
  lines.flatMap((l) => (l.kind === "the battle's outcome and its margin" ? [l] : []))[0];
const theTerrorLeftOn = (p: Province) => ({
  stacks: p._terrorStacks,
  by: p._terrorisedBy,
});

describe("Terror weakens the defenders only against its realm and that realm's allies, and no battle spends it", () => {
  test("a Pagan realm's host attacking ground under Grimholt's Terror is not helped by it, and the Terror stays", () => {
    const w = aWorld();
    grimholtsTerrorOn(w);
    const lines = aBattle(w, 2, 3, 3);
    expect(theTerrorFelt(lines)).toEqual([]);
    expect(theTerrorLeftOn(w.field)).toEqual({ stacks: 2, by: 0 });
  });
  test('Grimholt finds its Terror there in a second battle as in the first: no battle spends it (R-309)', () => {
    const w = aWorld();
    grimholtsTerrorOn(w);
    const first = theTerrorFelt(aBattle(w, 0, 3, 3)).length;
    w.field.owner = 1; // (the field stays Esterhold's: this case reads the Terror, not a capture)
    const second = theTerrorFelt(aBattle(w, 0, 3, 3, 8)).length;
    expect([first, second]).toEqual([1, 1]);
    expect(w.field._terrorStacks).toBeGreaterThanOrEqual(2);
  });
  test("a host of Grimholt's ally finds Grimholt's Terror too", () => {
    const w = aWorld({ theEvilAndThePaganAllied: true });
    grimholtsTerrorOn(w);
    expect(theTerrorFelt(aBattle(w, 2, 3, 3)).length).toBe(1);
  });
});

describe('every battle an Evil realm wins lays its Terror, at any margin', () => {
  test("a win short of decisive lays a stack on the field and each province beside it that isn't the victor's own", () => {
    const w = aWorld();
    const lines = aBattle(w, 0, 5, 3, 8);
    const margin = theMargin(lines);
    // the staging: Grimholt wins by a clear margin, short of decisive (the fixed stream's outcome)
    expect([margin?.winnerName, margin?.severity]).toEqual([
      w.G.characters.find((c) => c.player === 0 && c.isKing)?.['name'],
      'clear',
    ]);
    expect(theTerrorLaid(lines)).toHaveLength(1);
    const around = getNeighborsP(
      w.field as unknown as AProvinceOfTheSave,
      w.G.world.cols,
      w.G.world.rows,
      w.G.world.provinces as unknown as AProvinceOfTheSave[],
    ) as unknown as Province[];
    for (const p of [w.field, ...around].filter((q) => q.owner !== 0))
      expect(theTerrorLeftOn(p), p.name).toEqual({ stacks: 1, by: 0 });
    for (const p of around.filter((q) => q.owner === 0)) expect(p._terrorStacks, p.name).toBeUndefined();
  });
  test('its line names the realm whose Terror it is', () => {
    const w = aWorld();
    const [laid] = theTerrorLaid(aBattle(w, 0, 5, 3, 8));
    expect(laid && 'realm' in laid ? [laid.realm, laid.realmName] : []).toEqual([0, 'Grimholt']);
    expect(laid ? theWordsOf(laid) : '').toContain("Grimholt's Terror");
  });
});

describe('the marks: whose Terror it is, and when it goes', () => {
  test("the first realm to lay Terror owns it; a second realm's stack only adds to the count (R-310)", () => {
    const prov: Partial<Province> = {};
    layATerrorStackOnAProvince(prov, 4, 0, 0.1);
    layATerrorStackOnAProvince(prov, 5, 2, 0.25);
    expect(prov).toMatchObject({ _terrorStacks: 2, _terrorisedBy: 0, _terrorPct: 0.1 });
  });
  test('a change of hands wipes every stack (R-307)', () => {
    const w = aWorld();
    grimholtsTerrorOn(w);
    setProvinceOwner(w.tc as never, w.field, 2, null, 1);
    expect(theTerrorLeftOn(w.field)).toEqual({ stacks: undefined, by: undefined });
    expect(w.field._terrorPct).toBeUndefined();
  });
  test('a Terror lifted where its own realm holds the province leaves no share a stack behind', () => {
    const prov: Partial<Province> = { _terrorStacks: 1, _terrorTurn: 3, _terrorisedBy: 0, _terrorPct: 0.1 };
    liftTheTerrorFromAProvinceItsRealmHolds(prov);
    expect(prov).toEqual({});
  });
});
