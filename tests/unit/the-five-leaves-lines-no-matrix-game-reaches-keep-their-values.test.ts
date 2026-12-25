// The lines of the five files freed of the ts-nocheck line (src/engine/heroes/fame-and-consecration.ts,
// items/tiers-and-hoards.ts, turn/intrusion-warnings.ts, realms/relations-and-captures.ts and
// battle/blood-harvest-and-iron-throne.ts), changed by statements that keep every value, that no game of the balance
// matrix reaches. The matrix proves the others (both sets, every realm's report identical); these are proved here, each
// on the value the files with their ts-nocheck line gave:
// - a value the code guards, missing: no list (of items, realms, heroes, provinces, armies, rises, types or relations),
//   a gap in a list, no realm, no hero, no name, no skills, no tax, no race, no plan, no province;
// - an empty value a `||` turned into its fallback, which `??` would keep: an empty lore, relation, race or
//   type;
// - a key no table holds: a monster's category with no label or use, a unit type of no price (or of a price of 0), a
//   lair's power of no tier, an item of no name the lore table knows;
// - a phase the warnings hold no name or force for (a sighting staged with none), the phase a capture takes from the
//   hero's order or the stage (after the phases its record says 99; a phase handed wins; before the first, none), a
//   column's units left out or of no name, and the rises of the Iron Throne;
// - the altars cast down by a Good or a Neutral column, whose troops can't rise: the line says they take no pride
//   in it.
// - the capture's rise itself: each unit of an Undead column rises, of any other creed but Evil none, with no die drawn
//   (an Evil column's one company by lot: its own test).
// Level 1 (unit): each is a plain function on staged values, called directly on the engine's modules; a
// static check can't run them, and no game reaches these lines. The staged values carry only the fields each reads, so
// their type is given by assertion (`as never`), as the views' unit cases give a staged world's. The dice are fixed
// with kcRng.use where a line draws them.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { ARMY_COST_MASTER } from '../../src/engine/army-tables.ts';
import { ARMY_UNIT_NAMES } from '../../src/content/kingdoms-call-data.ts';
import { createTurnContext, type TurnContext } from '../../src/engine/turn/context.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import type { TheBandOfAnArmysSize } from '../../src/content/the-sight-rules-numbers-an-armys-size-band-spotting-an-enemy-in-an-owned-province-and-a-spys-success.ts';
import { theTurnsLinesInWords } from '../../src/views/prose/the-words-of-each-line.ts';
import {
  MITHRIL_ARMOUR,
  claimWandererName,
  demoteGuardToWanderer,
  detRoll,
  nearestConsecratedProv,
  normaliseOwnedNames,
  normaliseStrandedGuards,
  ownedConsecratedProvs,
  relOfReport,
  spotEnemyInOwnedProvince,
} from '../../src/engine/heroes/fame-and-consecration.ts';
import { provinceConsecrated } from '../../src/engine/world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { itemNameList } from '../../src/views/prose/the-words-of-a-unit-a-list-of-items-a-hit-point-rise-and-a-mastery-order.ts';
import {
  ITEM_LORE_BY_NAME,
  guardianCanUseItem,
  itemLore,
  lairItemTier,
  preferFreshEffects,
  wildHuntPrice,
} from '../../src/engine/items/tiers-and-hoards.ts';
import { monsterCatLabel } from '../../src/engine/rules-on-plain-values/a-guardians-kind-and-the-label-a-player-reads-it-by.ts';
import {
  flushIntrusionNotifications,
  generateIntrusionNotifications,
} from '../../src/engine/turn/intrusion-warnings.ts';
import {
  breakConsecrationOnCapture,
  realmHasMet,
  relationBetween,
  setProvinceOwner,
} from '../../src/engine/realms/relations-and-captures.ts';
import { bloodHarvest, ironThroneRaise } from '../../src/engine/battle/blood-harvest-and-iron-throne.ts';
import { theStatisticsOfTheTurn } from '../../src/views/the-statistics-of-the-turn.ts';

type Obj = Record<string, unknown>;

// The GM's log echoes each line on the console: quiet while the test writes lines.
const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

/** A turn's context on a staged state, with what emit and the warnings read. */
function aTurn(G: Obj, more: Obj = {}): TurnContext {
  const tc = createTurnContext(G, [], 3) as unknown as TurnContext;
  Object.assign(tc, {
    _logCtx: { charId: null, phase: null },
    _currentPhase: null,
    _afterPhases: false,
    _tel: { pre: {}, orders: {}, factsInTheTurnsOrder: [] },
    SEASONS: ['Spring', 'Summer', 'Autumn', 'Late Autumn', 'Winter'],
    _intrusionAcc: new Map(),
    ...more,
  });
  return tc;
}
/** Runs `fn` with the dice fixed at `value`. */
function withDice<T>(value: number, fn: () => T): T {
  const was = kcRng.use(() => value);
  try {
    return fn();
  } finally {
    kcRng.use(was);
  }
}
/** The first turn whose spotting roll (viewer 0, the lurker 5, province 0) falls in [lo, hi) per cent: worked out, not
 *  drawn. */
function aTurnWhoseRollFallsIn(lo: number, hi: number): number {
  for (let t = 1; t < 10_000; t++) {
    const pct = detRoll(t, 0, 5, 0) * 100;
    if (pct >= lo && pct < hi) return t;
  }
  throw new Error(`no turn rolls in [${String(lo)}, ${String(hi)})`);
}

describe("the five leaves' lines no matrix game reaches keep their values", () => {
  test('names: no list of items', () => {
    expect(itemNameList(null)).toBe('');
    expect(itemNameList(undefined)).toBe('');
  });

  test('the consecrated provinces a realm owns: no list of realms, a province not on the map, one held by another', () => {
    expect(ownedConsecratedProvs({ world: { provinces: [] } } as never, 0)).toEqual([]);
    const provinces = [
      { id: 0, owner: 0, tax: 2, row: 0, col: 0 },
      { id: 1, owner: 1, tax: 2, row: 0, col: 1 },
    ];
    const state = { players: [{ consecratedProvIds: [9, 1, 0] }], world: { cols: 8, rows: 8, provinces } };
    expect(ownedConsecratedProvs(state as never, 0)).toEqual([provinces[0]]);
  });

  test('the nearest consecrated province: a tie at the same distance goes to the richer, a province of no tax as 0', () => {
    const at = (id: number, col: number, tax: unknown) => ({ id, owner: 0, tax, row: 2, col });
    const state = (provinces: Obj[]) => ({
      players: [{ consecratedProvIds: provinces.map((p) => p['id']) }],
      world: { cols: 20, rows: 20, provinces: [at(0, 4, 0), ...provinces] },
    });
    // both one step from province 0: the first of no tax, the second of 3 (the richer wins the tie)
    expect(nearestConsecratedProv(state([at(1, 3, undefined), at(2, 5, 3)]) as never, 0, 0)?.id).toBe(2);
    // the first of no tax, the second of 0: no richer, the first stays
    expect(nearestConsecratedProv(state([at(1, 3, undefined), at(2, 5, 0)]) as never, 0, 0)?.id).toBe(1);
    // the first of tax 2, the second of no tax: the first stays
    expect(nearestConsecratedProv(state([at(1, 3, 2), at(2, 5, undefined)]) as never, 0, 0)?.id).toBe(1);
  });

  test('a guard demoted, a wanderer claimed: a hero of no name', () => {
    const guard: Obj = { _isNeutralGuard: true };
    demoteGuardToWanderer(guard as never);
    expect(guard).toEqual({ _isNeutralGuard: false, name: ' (wandering)' });
    const nulled: Obj = { name: null };
    demoteGuardToWanderer(nulled as never);
    expect(nulled['name']).toBe(' (wandering)');
    const nameless: Obj = {};
    claimWandererName(nameless);
    expect(nameless).toEqual({ name: '' });
    const nulledToo: Obj = { name: null };
    claimWandererName(nulledToo);
    expect(nulledToo).toEqual({ name: '' });
    expect(() => {
      demoteGuardToWanderer(null);
      claimWandererName(undefined);
    }).not.toThrow();
  });

  test("the names' safety net: no list, a gap, a hero of no realm or no name, a wanderer who serves a crown", () => {
    expect(normaliseOwnedNames({})).toBe(0);
    const heroes: Obj[] = [
      { name: 'Ash (wandering)' }, // no realm at all (undefined): skipped
      { player: null, name: 'Birch (wandering)' },
      { player: 0 }, // no name
      { player: 1, name: 'Cedar (Wandering) ' },
    ];
    expect(normaliseOwnedNames({ characters: [null, ...heroes] } as never)).toBe(1);
    expect(heroes.map((h) => h['name'])).toEqual(['Ash (wandering)', 'Birch (wandering)', undefined, 'Cedar']);
  });

  test("the stranded guards' safety net: no list, a gap, a hero of no realm, no world, no province, no armies list", () => {
    expect(normaliseStrandedGuards({})).toBe(0);
    const guard = (more: Obj): Obj => ({ name: 'Gorse', alive: true, _isNeutralGuard: true, location: 3, ...more });
    const unit = { type: 'Shieldwall Levies' };
    // a hero whose realm is undefined (not null) is no guard of the wild: skipped
    const notNull = guard({ armies: [] });
    expect(normaliseStrandedGuards({ characters: [null, notNull] } as never)).toBe(0);
    expect(notNull['_isNeutralGuard']).toBe(true);
    // leading troops, with no world, no list of provinces or no province: not demoted
    for (const world of [undefined, null, {}, { provinces: null }, { provinces: [] }]) {
      const g = guard({ player: null, armies: [unit] });
      expect(normaliseStrandedGuards({ characters: [g], world } as never)).toBe(0);
      expect(g['name']).toBe('Gorse');
    }
    // no armies list: leads no troops, demoted
    const bare = guard({ player: null });
    expect(normaliseStrandedGuards({ characters: [bare], world: {} } as never)).toBe(1);
    expect(bare['name']).toBe('Gorse (wandering)');
  });

  test("a province's consecration, as the map shows it: no province, no state, no list of realms, no owner there", () => {
    const prov = { id: 4, owner: 0 };
    expect(provinceConsecrated({ players: [{ consecratedProvIds: [4] }] }, null)).toBe(false);
    expect(provinceConsecrated({ players: [{ consecratedProvIds: [4] }] }, undefined)).toBe(false);
    expect(provinceConsecrated(null, prov)).toBe(false);
    expect(provinceConsecrated(undefined, prov)).toBe(false);
    expect(provinceConsecrated({}, prov)).toBe(false);
    expect(provinceConsecrated({ players: [] }, prov)).toBe(false);
    expect(provinceConsecrated({ players: [{ consecratedProvIds: [4] }] }, prov)).toBe(true);
  });

  test('the relation between two realms: no relations, a pair with none, an empty one', () => {
    expect(relOfReport({}, 0, 1)).toBe('neutral');
    expect(relOfReport({ relations: { '0-1': '' } }, 1, 0)).toBe('neutral');
    expect(relOfReport({ relations: { '0-1': 'allied' } }, 1, 0)).toBe('allied');
    const tc = (relations: Obj) => ({ G: { relations } }) as never;
    expect(relationBetween(tc({}), 0, 2)).toBe('neutral');
    expect(relationBetween(tc({ '0-2': '' }), 2, 0)).toBe('neutral');
    expect(relationBetween(tc({ '0-2': 'enemy' }), 2, 0)).toBe('enemy');
  });

  test('a realm has met another: no list of realms, no realm, no record', () => {
    expect(realmHasMet({ G: {} }, 0, 1)).toBe(false);
    expect(realmHasMet({ G: { players: [] } }, 0, 1)).toBe(false);
    expect(realmHasMet({ G: { players: [null] } }, 0, 1)).toBe(false);
    expect(realmHasMet({ G: { players: [{}] } }, 0, 1)).toBe(false);
    expect(realmHasMet({ G: { players: [{ _encountered: [1] }] } }, 0, 1)).toBe(true);
  });

  describe('a lurker spotted in your land', () => {
    const world = { cols: 8, rows: 8, provinces: [{ id: 0, row: 0, col: 0, terrain: 'plain', tax: 2 }] };
    const spot = (gs: Obj, prov: Obj, lurker: Obj, turn: number) =>
      spotEnemyInOwnedProvince(
        { players: [{}], characters: [], turn: 1, world, ...gs },
        0,
        { id: 0, row: 0, col: 0, terrain: 'plain', tax: 2, characters: [], ...prov },
        { id: 5, ...lurker },
        turn,
      );
    test('a lurker of no skills has no Spy (95%, not 75%), with no list of realms or of heroes', () => {
      const t = aTurnWhoseRollFallsIn(75, 95);
      expect(spot({}, {}, {}, t)).toBe(true);
      expect(spot({}, {}, { skills: {} }, t)).toBe(true);
      expect(spot({}, {}, { skills: { spy: 1 } }, t)).toBe(false);
      expect(spot({ players: undefined }, { characters: undefined }, {}, t)).toBe(true);
      expect(spot({}, {}, {}, aTurnWhoseRollFallsIn(95, 100))).toBe(false);
    });
    test('a watcher of no skills adds no Spy (80%, not 90%)', () => {
      const t = aTurnWhoseRollFallsIn(80, 90);
      const watcher = { id: 1, player: 0, alive: true, isKing: false, location: 0 };
      const gs = { characters: [{ id: 0, player: 1, alive: true, isKing: false, location: 3 }, watcher] };
      expect(spot(gs, { characters: [1] }, { skills: { spy: 1 } }, t)).toBe(false);
      expect(
        spot(
          { characters: [gs.characters[0], { ...watcher, skills: { spy: 1 } }] },
          { characters: [1] },
          { skills: { spy: 1 } },
          t,
        ),
      ).toBe(true);
    });
  });

  test("a guardian's category: one with no label, one with no use of its hoard", () => {
    expect(monsterCatLabel({ cat: 'mystery' })).toBe('');
    expect(guardianCanUseItem({ cat: 'mystery' }, { name: 'Ring of Testing', slot: 'ring' })).toBe(false);
  });

  test('the Wild Hunt: a type of no price, or of a price of 0, costs the fallback', () => {
    expect(wildHuntPrice('No Such Beast')).toBe(6);
    ARMY_COST_MASTER['Test Free Beast'] = 0;
    try {
      expect(wildHuntPrice('Test Free Beast')).toBe(6);
    } finally {
      Reflect.deleteProperty(ARMY_COST_MASTER, 'Test Free Beast');
    }
  });

  test("an item's lore: none of its own (or empty), by its name, Mithril's, its words, nothing", () => {
    const [known, lore] = Object.entries(ITEM_LORE_BY_NAME)[0] ?? ['', ''];
    expect(lore).toBeTruthy();
    expect(itemLore({ name: known })).toBe(lore);
    expect(itemLore({ name: known, lore: '' })).toBe(lore);
    expect(itemLore({ name: 'No Such Item', effect: { stat: 'mithrilArmour' } })).toBe(MITHRIL_ARMOUR.lore);
    expect(itemLore({ name: 'No Such Item', lore: '', effect: null, desc: 'Plain words' })).toBe('Plain words');
    expect(itemLore({ name: 'No Such Item', effect: { stat: 'melee' } })).toBe('');
    expect(itemLore({ name: 'No Such Item', desc: '' })).toBe('');
  });

  test('the fresh effects: no set, an empty set, no pool, an empty pool', () => {
    const pool = [{ name: 'A', effect: { stat: 'melee', bonus: 1 } }];
    const taken = new Set([JSON.stringify({ stat: 'melee', bonus: 1 })]);
    expect(preferFreshEffects(pool, null)).toBe(pool);
    expect(preferFreshEffects(pool, new Set())).toBe(pool);
    expect(preferFreshEffects(null, taken)).toBe(null);
    expect(preferFreshEffects(undefined, taken)).toBe(undefined);
    const empty: Obj[] = [];
    expect(preferFreshEffects(empty as never, taken)).toBe(empty);
    expect(preferFreshEffects(pool, taken)).toBe(pool); // every effect spent: the pool untouched
  });

  test("a lair's power of no tier holds a Weak item", () => {
    expect(lairItemTier('Mythic')).toBe(1);
  });

  describe('the intrusion warnings', () => {
    test('a realm with no list of provinces, a hero with no armies list, no heroes at all', () => {
      const G = {
        turn: 4,
        relations: {},
        players: [{ name: 'Esterhold' }, { name: 'Varn', provinces: [] }],
        characters: [
          { id: 0, name: 'Wren', player: 0, alive: true, location: 2, armies: [] },
          { id: 1, name: 'Thorn', player: 1, alive: true, location: 2 },
        ],
        world: { provinces: [null, null, { id: 2, name: 'Wendmeadow' }] },
      };
      const tc = aTurn(G);
      generateIntrusionNotifications(tc, 1);
      expect([...tc._intrusionAcc.values()]).toEqual([
        {
          targetPi: 0,
          branch: 'known',
          actingName: 'Varn',
          acName: 'Thorn',
          provName: 'Wendmeadow',
          provId: 2,
          phases: [1],
          forceByPhase: { 1: 'none' },
        },
        {
          targetPi: 1,
          branch: 'known',
          actingName: 'Esterhold',
          acName: 'Wren',
          provName: 'Wendmeadow',
          provId: 2,
          phases: [1],
          forceByPhase: { 1: 'none' },
        },
      ]);
      const none = aTurn({ ...G, characters: undefined });
      generateIntrusionNotifications(none, 1);
      expect(none._intrusionAcc.size).toBe(0);
    });

    test('a lurker of no armies list in your land, with none of yours there and no war: seen', () => {
      const G = {
        turn: 4,
        relations: {},
        players: [{ name: 'Esterhold', provinces: [2] }, { name: 'Varn' }],
        characters: [{ id: 1, name: 'Thorn', player: 1, alive: true, location: 2 }],
        world: { provinces: [null, null, { id: 2, name: 'Wendmeadow' }] },
      };
      const tc = aTurn(G);
      generateIntrusionNotifications(tc, 0);
      expect([...tc._intrusionAcc.values()].map((r) => [r.targetPi, r.branch, r.forceByPhase])).toEqual([
        [0, 'own', { 0: 'none' }],
      ]);
    });

    test('a sighting with no phase, a phase of no name, a phase with no force recorded: the line leaves out what it does not know', () => {
      const sighting = (branch: string, phases: number[], forceByPhase: Record<number, TheBandOfAnArmysSize>) => ({
        targetPi: 0,
        branch,
        actingName: 'Varn',
        acName: 'Thorn',
        provName: 'Wendmeadow',
        provId: 2,
        phases,
        forceByPhase,
      });
      const tc = aTurn({ turn: 4, characters: [] });
      tc._intrusionAcc.set('a', sighting('own', [], {}));
      tc._intrusionAcc.set('b', sighting('known', [7], {}));
      tc._intrusionAcc.set('c', sighting('own', [3, 1], { 1: 'aModestBand' }));
      flushIntrusionNotifications(tc);
      // the lines in words, as the views write them and the GM's log stores them: what
      // the line doesn't know (no phase, a phase of no name, no force) left out
      expect(theTurnsLinesInWords(tc.turnLog).gmLog.map((l) => l.text)).toEqual([
        '[Intelligence] Thorn of Varn was spotted in your province of Wendmeadow.',
        '[Intelligence] A hero of Varn (Thorn) shared Wendmeadow with your forces.',
        '[Intelligence] Thorn of Varn was spotted in your province of Wendmeadow during Summer, Late Autumn. Their strength shifted.',
      ]);
    });
  });

  describe('a province taken', () => {
    const G = () => ({
      turn: 3,
      relations: {},
      players: [
        { name: 'Esterhold', alignment: 'Good', consecratedProvIds: [0] },
        { name: 'Varn', alignment: 'Undead', consecratedProvIds: [] },
      ],
      world: { provinces: [{ id: 0, name: 'Wendmeadow', owner: 0, terrain: 'plain' }] },
      characters: [],
    });
    test("the phase from the hero's order, then the stage's; no tax; a taker not there; a hero of no armies list", () => {
      const g = G();
      const tc = aTurn(g, { _logCtx: { charId: null, phase: 2 }, _currentPhase: 4 });
      const prov = g.world.provinces[0];
      setProvinceOwner(tc, prov, 5, { id: 9, name: 'Thorn' });
      expect(theStatisticsOfTheTurn(tc._tel).captures).toEqual([
        { ph: 2, prov: 0, terrain: 'plain', tax: 0, from: 0, to: 5, charId: 9 },
      ]);
      // the lines in words, as the views write them and the GM's log stores them
      expect(theTurnsLinesInWords(tc.turnLog).gmLog.map((l) => [l.phase, l.text])).toEqual([
        [2, expect.stringContaining('The consecration of Wendmeadow is broken')],
        [2, '🏴 Wendmeadow has been captured from you by Thorn (an enemy realm), leading no units.'],
      ]);
      const g2 = G();
      const tc2 = aTurn(g2, { _currentPhase: 4 });
      setProvinceOwner(tc2, g2.world.provinces[0], 1, null);
      expect(theStatisticsOfTheTurn(tc2._tel).captures).toEqual([
        { ph: 4, prov: 0, terrain: 'plain', tax: 0, from: 0, to: 1, charId: null },
      ]);
      // the consecration broken, Varn's desecration of it (an Undead realm: R-349) and the capture
      expect(tc2.turnLog.map((l) => l.phase)).toEqual([4, 4, 4]);
    });

    // A maintainer's answer: once the phases are over, the record for the statistics takes the end of the turn's 99.
    // The lines setProvinceOwner itself writes are of the bare form, which names the phase handed or none, never 99;
    // the capture that does happen after the phases, a fallen commander's host claiming unowned water, writes none of
    // them, and its own line says 99 (unit/the-units-and-heroes-lines-no-matrix-game-reaches-keep-their-values).
    test('after the phases the record says 99; a phase handed still wins; before the first phase it names none', () => {
      const theRecordsPhase = (more: Obj, handed?: number) => {
        const g = G();
        const tc = aTurn(g, more);
        setProvinceOwner(tc, g.world.provinces[0], 1, null, handed);
        return theStatisticsOfTheTurn(tc._tel).captures.map((c) => c.ph);
      };
      expect(theRecordsPhase({ _afterPhases: true })).toEqual([99]);
      expect(theRecordsPhase({ _afterPhases: true }, 4)).toEqual([4]);
      expect(theRecordsPhase({})).toEqual([null]);
    });

    test('the altars cast down: no armies list, a gap and a unit left out of the column, a unit of no name', () => {
      const bare = aTurn(G());
      breakConsecrationOnCapture(bare, { id: 0, name: 'Wendmeadow' }, 0, 1, { id: 9, name: 'Thorn' }, 2);
      expect(bare.turnLog).toHaveLength(2); // the consecration broken, and Varn's desecration of it (R-349)
      const column = [
        null,
        { type: 'Shieldwall Levies', quality: 'Green', unitName: 'the Old Guard', _died: true },
        { type: 'Shieldwall Levies', quality: 'Green', unitName: '' },
      ];
      const tc = aTurn(G());
      withDice(0, () => {
        breakConsecrationOnCapture(
          tc,
          { id: 0, name: 'Wendmeadow' },
          0,
          1,
          { id: 9, name: 'Thorn', armies: column },
          2,
        );
      });
      expect(column[1]).toMatchObject({ quality: 'Green' });
      expect(column[2]).toMatchObject({ quality: 'Average', unitName: '' });
      const pool: readonly string[] = ARMY_UNIT_NAMES['Shieldwall Levies'];
      const text = theTurnsLinesInWords(tc.turnLog).gmLog[2]?.text ?? ''; // after the desecration's line

      const named = /Flushed with the deed, (.+) \(now Average\) gains an experience level\./.exec(text)?.[1] ?? '';
      expect(pool.some((name) => named.startsWith(name))).toBe(true);
    });

    test("the altars cast down by a Good or Neutral column: its troops can't rise, so they take no pride in it", () => {
      for (const alignment of ['Good', 'Neutral']) {
        const g = G();
        const tc = aTurn({
          ...g,
          players: [...g.players.slice(0, 1), { name: 'Varn', alignment, consecratedProvIds: [] }],
        });
        const column = [{ type: 'Shieldwall Levies', quality: 'Green', unitName: 'the Old Guard' }];
        breakConsecrationOnCapture(
          tc,
          { id: 0, name: 'Wendmeadow' },
          0,
          1,
          { id: 9, name: 'Thorn', armies: column },
          2,
        );
        expect([column[0]?.quality, theTurnsLinesInWords(tc.turnLog).gmLog[1]?.text]).toEqual([
          'Green',
          "✨ Thorn's column casts down the altars of Wendmeadow — the ground is holy no longer. The troops take no pride in the sacrilege.",
        ]);
      }
    });

    // the pin of the capture's rise: an Undead column's one company drawn by lot rises (Desecrate, R-349), and any
    // other creed's but Evil's draw none. An Evil column's one company drawn by lot:
    // unit/an-evil-column-casting-down-the-altars-raises-one-company-drawn-by-lot.
    test('the altars cast down: one unit of an Undead column drawn by lot rises, of others none', () => {
      const theRise = (alignment: string, die: number) => {
        const g = G();
        const tc = aTurn({
          ...g,
          players: [...g.players.slice(0, 1), { name: 'Varn', alignment, consecratedProvIds: [] }],
        });
        const column = [
          { type: 'Shieldwall Levies', quality: 'Green', unitName: 'the Old Guard' },
          { type: 'Shieldwall Levies', quality: 'Elite', unitName: 'the Iron Few' },
          { type: 'Shieldwall Levies', quality: 'Green', unitName: 'the Bone Wall', _isSkeletal: true },
          { type: 'Shieldwall Levies', quality: 'Average', unitName: 'the Grey Spears' },
        ];
        let draws = 0;
        const was = kcRng.use(() => {
          draws++;
          return die;
        });
        try {
          breakConsecrationOnCapture(
            tc,
            { id: 0, name: 'Wendmeadow' },
            0,
            1,
            { id: 9, name: 'Thorn', armies: column },
            2,
          );
        } finally {
          kcRng.use(was);
        }
        return { qualities: column.map((u) => u.quality), draws };
      };
      // one die: the lot of the two that can rise (never the Elite nor the skeletal) draws the second
      expect(theRise('Undead', 0.99)).toEqual({ qualities: ['Green', 'Elite', 'Green', 'Veteran'], draws: 1 });
      for (const alignment of ['Divine', 'Good', 'Druidic', 'Neutral', 'Pagan'])
        expect(theRise(alignment, 0), alignment).toEqual({
          qualities: ['Green', 'Elite', 'Green', 'Average'],
          draws: 0,
        });
    });
  });

  describe('a victory: the blood harvest and the Iron Throne', () => {
    const world = () => ({
      turn: 2,
      players: [{ name: 'Varn', alignment: 'Evil', gold: 0, discoveries: [{ id: 'gd' }] }],
      characters: [],
    });
    test('no winner, a winner of no realm or no id: nothing', () => {
      const G: Obj = world();
      const narrative: NarrativeLine[] = [];
      for (const winner of [null, undefined, {}, { player: null, id: 1 }]) {
        bloodHarvest({ G } as never, winner, 3, narrative, []);
        ironThroneRaise({ G } as never, winner, [{ type: 'Shieldwall Levies' }] as never, narrative, {
          areSaid: false,
        });
      }
      withDice(0, () => {
        ironThroneRaise({ G } as never, { player: 0 }, [{ type: 'Shieldwall Levies' }] as never, narrative, {
          areSaid: false,
        });
      });
      expect(narrative).toEqual([]);
      expect(G['_pendingRises']).toBeUndefined();
    });
    test("the Iron Throne's rises: no list of rises yet, a unit of no name", () => {
      const G: Obj = world();
      const narrative: NarrativeLine[] = [];
      const dead = [
        { type: 'Shieldwall Levies', quality: 'Veteran', unitName: 'the Old Guard' },
        { type: 'Shieldwall Levies', quality: 'Green', unitName: '' },
        null,
        { type: 'Shieldwall Levies', quality: 'Green', unitName: 'Bones', _isSkeletal: true },
      ];
      withDice(0, () => {
        ironThroneRaise({ G } as never, { player: 0, id: 4 }, dead, narrative, { areSaid: false });
      });
      const rises = G['_pendingRises'] as { charId: number; unit: Obj }[];
      expect(rises.map((r) => [r.charId, r.unit['quality'], r.unit['race'], r.unit['_isSkeletal']])).toEqual([
        [4, 'Veteran', 'Undead', true],
        [4, 'Green', 'Undead', true],
      ]);
      expect(rises[0]?.unit['unitName']).toBe('the Old Guard (Skeletal)');
      expect(rises[1]?.unit['unitName']).toMatch(/^\S.* \(Skeletal\)$/);
      expect(narrative).toEqual([
        { kind: "the iron throne of skulls raises the enemy's fallen as skeletons", raisedCount: 2 },
      ]);
    });
  });
});
