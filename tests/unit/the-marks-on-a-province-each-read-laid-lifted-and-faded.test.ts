// The three marks a realm's alignment leaves on a province (consecrated ground, Terror, Enslave), each read (a read
// writes nothing: a realm with no consecrated list, an older save's frozen one too, is left without one), laid,
// lifted and faded as the turn does it, and each with its own wipe: consecration wiped at capture, Terror felt but not
// spent by a battle there (a change of hands wipes it), Enslave faded with the turns (no conquest lays it: an older
// save's fades). The marks' module (src/engine/world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts)
// holds every read and write; these cases call the callers the turn calls (spreadTerror,
// weakenTheDefendersByTheTerrorThere, breakConsecrationOnCapture) and the reads.
// Level 1 (unit): each case stages a province and a realm and calls one function; a static test can't run one, and no
// matrix game reaches a realm lifting its own Terror. Pinned elsewhere, and not repeated: Consecrate's lay
// (`recruit-hire-and-realm-works-orders-called-directly`), its fade as the season closes (`after-the-phases-called-directly`),
// its spend at a Divine return (`new-turn-war-academy-to-the-final-reconcile-called-directly`), Enslave's read and fade
// (`lib/early-winter-cases.ts`), Terror's three stacks (`terror-three-stacks`).
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { createTurnContext, type TurnContext } from '../../src/engine/turn/context.ts';
import { spreadTerror, weakenTheDefendersByTheTerrorThere } from '../../src/engine/battle/evil-terror.ts';
import { breakConsecrationOnCapture } from '../../src/engine/realms/relations-and-captures.ts';
import {
  consecratedIds,
  isConsecrated,
  layConsecratedGround,
  liftConsecratedGround,
  provinceConsecrated,
} from '../../src/engine/world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';

type Obj = Record<string, unknown>;

// The GM's log echoes each line on the console: quiet while the test writes lines.
const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

/** A turn's context on a staged state, with what emit reads. */
function aTurn(G: Obj): TurnContext {
  const tc = createTurnContext(G, [], 3) as unknown as TurnContext;
  Object.assign(tc, {
    _logCtx: { charId: null, phase: null },
    _currentPhase: null,
    _afterPhases: false,
    _tel: { pre: {}, orders: {}, factsInTheTurnsOrder: [] },
    SEASONS: ['Spring', 'Summer', 'Autumn', 'Late Autumn', 'Winter'],
    _intrusionAcc: new Map(),
  });
  return tc;
}
/** A 3 by 3 map of plains, each province its own realm's or no one's. */
function aMap(owners: (number | null)[]): Obj[] {
  return owners.map((owner, id) => ({
    id,
    name: `Field ${String(id)}`,
    row: Math.floor(id / 3),
    col: id % 3,
    terrain: 'plain',
    owner,
    tax: 3,
    characters: [],
  }));
}

describe('consecrated ground', () => {
  test('read: a realm with no list reads none and is left without one, frozen too; a province is consecrated by its owner only', () => {
    const realm: Obj = { name: 'Esterhold', alignment: 'Divine' };
    expect(isConsecrated(realm, 4)).toBe(false);
    expect(consecratedIds(realm)).toEqual([]);
    expect('consecratedProvIds' in realm).toBe(false);
    // an older save's realm, frozen as a report reads it: each read leaves it as it is
    const frozen = Object.freeze({ name: 'Varn', alignment: 'Divine' });
    expect([consecratedIds(frozen), isConsecrated(frozen, 4)]).toEqual([[], false]);
    expect(provinceConsecrated({ players: [frozen] }, { id: 4, owner: 0 })).toBe(false);
    expect(liftConsecratedGround(frozen, 4)).toBe(false);
    // the first consecration begins the list; a later one joins it
    const laying: Obj = { name: 'Corvel', alignment: 'Divine' };
    layConsecratedGround(laying, 4);
    layConsecratedGround(laying, 6);
    expect(laying['consecratedProvIds']).toEqual([4, 6]);
    const holding = { consecratedProvIds: [4] };
    expect(consecratedIds(holding)).toBe(holding.consecratedProvIds);
    expect(consecratedIds(null)).toEqual([]);
    const players = [{ consecratedProvIds: [4] }, { consecratedProvIds: [] }];
    expect(provinceConsecrated({ players }, { id: 4, owner: 0 })).toBe(true);
    expect(provinceConsecrated({ players }, { id: 4, owner: 1 })).toBe(false);
    expect(provinceConsecrated({ players }, { id: 4, owner: null })).toBe(false);
  });
  test("wiped at capture: the province leaves its old realm's list, the others stay in order, one line to that realm", () => {
    const realm = { name: 'Esterhold', alignment: 'Divine', consecratedProvIds: [2, 5, 7] };
    const tc = aTurn({ turn: 4, players: [realm, { name: 'Varn', alignment: 'Evil' }], characters: [] });
    breakConsecrationOnCapture(tc, { id: 5, name: 'Wendmeadow' }, 0, 1, null, 2);
    expect(realm.consecratedProvIds).toEqual([2, 7]);
    expect(tc.turnLog).toHaveLength(1);
    // a province not on the list: nothing lifted, nothing told
    breakConsecrationOnCapture(tc, { id: 9, name: 'Thornfield' }, 0, 1, null, 2);
    expect(realm.consecratedProvIds).toEqual([2, 7]);
    expect(tc.turnLog).toHaveLength(1);
  });
});

describe('Terror', () => {
  const aWorldOfTerror = () => {
    const provinces = aMap([0, 1, 1, 1, 1, 1, 1, 1, 1]);
    const G = { turn: 6, players: [{ name: 'Varn', alignment: 'Evil' }, { name: 'Esterhold' }], characters: [] };
    const tc = aTurn({ ...G, world: { cols: 3, rows: 3, provinces } });
    return { tc, provinces };
  };
  test("laid: the battle's province and each beside it take a stack, this turn's, by the victor, at a tenth a stack", () => {
    const { tc, provinces } = aWorldOfTerror();
    const field = provinces[4] ?? {};
    spreadTerror(tc, field as never, 0, null);
    const marked = provinces.filter((p) => p['_terrorStacks'] === 1);
    expect(marked.length).toBeGreaterThan(1);
    expect(marked).toContain(field);
    for (const p of marked) expect(p).toMatchObject({ _terrorTurn: 6, _terrorisedBy: 0, _terrorPct: 0.1 });
  });
  /** The Terror's toll in a battle its realm (realm 0) attacks in. */
  const consumeTerror = (prov: never, defenders: Obj[], narrative: never[]) =>
    weakenTheDefendersByTheTerrorThere(aWorldOfTerror().tc, prov, defenders as never, 0, narrative);
  test('felt at the next battle there: the defenders fight at 1 less its share, and the Terror stays (B-09f)', () => {
    const prov: Obj = {
      name: 'Wendmeadow',
      owner: 1,
      _terrorStacks: 2,
      _terrorTurn: 5,
      _terrorisedBy: 0,
      _terrorPct: 0.1,
    };
    const defenders: Obj[] = [{ type: 'Shieldwall Levies', quality: 'Average' }];
    expect(consumeTerror(prov as never, defenders, [])).toBe(true);
    expect(defenders[0]?.['_terrorMult']).toBe(0.8);
    expect(prov['_terrorStacks']).toBe(2);
  });
  test('lifted where its own realm now holds the province: no defender shaken, every field of it gone', () => {
    const prov: Obj = {
      name: 'Wendmeadow',
      owner: 0,
      _terrorStacks: 2,
      _terrorTurn: 5,
      _terrorisedBy: 0,
      _terrorPct: 0.1,
    };
    const defenders: Obj[] = [{ type: 'Shieldwall Levies', quality: 'Average' }];
    expect(consumeTerror(prov as never, defenders, [])).toBe(false);
    expect(defenders[0]).not.toHaveProperty('_terrorMult');
    expect(prov).toEqual({ name: 'Wendmeadow', owner: 0 });
  });
  test('no Terror, or a stack with no turn: nothing spent', () => {
    const prov: Obj = { name: 'Wendmeadow', owner: 1, _terrorStacks: 2 };
    expect(consumeTerror(prov as never, [], [])).toBe(false);
    expect(prov['_terrorStacks']).toBe(2);
  });
});
