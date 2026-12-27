// The computer realms' orders through the player portal's door, level 1: the bots' planned turn staged by
// hand on a board of three realms (the plan's output, as the bots write it: a hero's phases with a Search's marks and
// an empty phase, his plan with the bots' marks, a king on the engine's auto plan, the declarations and the Reckoning
// call; a dead hero and a hero with one phase written), then the door called as the turn calls it, after the bots' plan. Its payload, field by field; it parses
// strictly as the portal's payload plus the bots' extension; the merged orders and plans equal the plan; no plan sent
// for the auto plan; a conceded computer realm sends nothing and makes no realm hold; what the merge sets aside is
// logged for the GM; a player's orders don't keep the bots' marks, nor the engine's own. Why level 1: each case is one call on a staged
// world; a whole game reaches only some of them, by luck of the dice. Planted faults: in the PR.
import { describe, expect, test } from 'vitest';
import { strictIssues } from '../lib/strict-schema.ts';
import { realmHero, rowsOf, stageCase, type SetUpCase } from '../lib/set-up-and-order-merge-cases.ts';
import {
  board,
  botWorld,
  loadTheEngineOnItsModules,
  quietEngineLog,
  type Board,
  type Character,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import {
  OrdersARealmSubmitsSchema,
  TheOrdersAComputerRealmSubmitsSchema,
} from '../../src/schemas/orders-a-realm-submits.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
// (the engine's own modules, fresh with it)
const theDoor = await import('../../src/engine/bots/the-computer-realms-orders-through-the-player-portals-door.ts');
const theSetUp =
  await import('../../src/engine/turn/set-up-the-turns-start-repairs-and-the-merge-of-the-realms-orders.ts');
type Fn = (...a: unknown[]) => unknown;
type Raw = Record<string, unknown>;
const setUp = theSetUp.turnStartRepairsAndAFreshSlateOfOrdersForEveryHero as Fn;
const merge = theSetUp.mergeTheRealmsSubmittedOrdersDeclarationsMessagesAndEncounterPlans as Fn;
const mergeOneRealm = theSetUp.mergeOneRealmsSubmittedOrdersDeclarationsMessagesAndEncounterPlans as Fn;
const door = theDoor.everyComputerRealmsOrdersThroughThePlayerPortalsDoor as Fn;
const payloadOf = theDoor.aComputerRealmsPlannedTurnAsThePortalsPayload as Fn;

const NOTHING: SetUpCase = { name: 'nothing staged', stage: () => ({}), check: () => ({ got: {}, want: {} }) };
const tc = (b: Board) => b.tc as unknown as Raw;
/** `o` without the fields `keys`. */
const without = (o: Raw, keys: string[]) => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)));
const ordersOf = (b: Board, c: Character) => (b.G.turnOrders as Record<string, unknown>)[String(c.id)];
/** Each living hero of realm `pi` but `but`, by id, with five empty phases sent as Defend (the heroes the bots left
 *  idle). */
const theIdleHeroesOf = (b: Board, pi: number, ...but: Character[]) =>
  Object.fromEntries(
    b.G.characters
      .filter((c) => c.alive && c.player === pi && !but.includes(c))
      .map((c) => [String(c.id), Array.from({ length: 5 }, () => THE_EMPTY_PHASE)]),
  );

/** A Search the bots planned: its province, the hit points to keep, the rumour's bands, and a mark the form drops. */
const SEARCH = {
  action: 'Search Lair',
  target: 'the Barrow',
  extra: '',
  desc: 'Search the Barrow',
  prov: 7,
  _botMinHp: 30,
  _botIfRumour: 2,
  _botIfRumourLow: 1,
  _botIfRumourLowHp: 40,
  _aMarkTheFormDoesNotHold: 'slayer',
};
const MARCH = { action: 'Move', target: '7', extra: '', desc: 'March to the Barrow' };
const THE_EMPTY_PHASE = { action: 'defend', target: '', extra: '', desc: 'Defend' };
/** A thief's plan as the bots write it: their stance first, a battlecry, then the steal-and-flee tactics. */
const A_THIEFS_PLAN = {
  duelStance: 'refuse',
  _botStance: true,
  notes: 'Grab and run',
  tactics: ['ST', 'FL', 'FL', 'FL', 'FL', 'FL'],
  _botTactics: true,
};
const THE_AUTO_PLAN = { tactics: ['CS:Elemental', 'CS:Psychic'], notes: '', _auto: true };

/** Three realms, each its king, every one a computer realm; the turn set up and the players' merge run (no player
 *  sent orders), then the bots' plan staged: realm 1's king searches, one of its heroes has one phase written and
 *  another is dead, realm 0's king keeps the engine's auto plan, realm 2 has conceded. */
const staged = () => {
  const b = board(engine, world, 0);
  stageCase(b, NOTHING);
  const kings = [realmHero(b, 0), realmHero(b, 1), realmHero(b, 2)] as const;
  const short = realmHero(b, 1);
  const dead = realmHero(b, 1);
  tc(b)['freshPlayers'] = (JSON.parse(rowsOf(b, {})) as Raw[]).map((r) => ({ ...r, user_id: null, orders: null }));
  tc(b)['expectedTurnToRun'] = b.G.turn;
  setUp(b.tc);
  merge(b.tc);
  tc(b)['_botPlayerIdx'] = new Set([0, 1, 2]);
  const [k0, k1, k2] = kings;
  const turnOrders = b.G.turnOrders as Record<string, unknown>;
  turnOrders[String(k1.id)] = [{ ...MARCH }, { ...SEARCH }, null, { ...MARCH }, { ...MARCH }];
  turnOrders[String(short.id)] = [{ ...MARCH }];
  dead.alive = false;
  turnOrders[String(dead.id)] = [{ ...MARCH }, null, null, null, null];
  k1['encounterPlan'] = structuredClone(A_THIEFS_PLAN);
  k0['encounterPlan'] = structuredClone(THE_AUTO_PLAN);
  turnOrders[String(k0.id)] = [null, null, null, null, null];
  (b.G.players[2] as Raw)['conceded'] = true;
  turnOrders[String(k2.id)] = [{ ...MARCH }, null, null, null, null];
  (tc(b)['diploDeclarations'] as Raw)[1] = { 0: 'enemy' };
  (tc(b)['reckoningCalls'] as Set<number>).add(1);
  return { b, k0, k1, k2, short, dead };
};

describe("a computer realm's planned turn as the portal's payload", () => {
  test('field by field: the five phases (an empty one the Defend it becomes), the plan, the declarations, the Reckoning call and the turn', () => {
    const { b, k0, k1, short, dead } = staged();
    const payload = payloadOf(b.tc, 1);
    const theSearchAsSent = without(SEARCH, ['_aMarkTheFormDoesNotHold']);
    expect(payload).toEqual({
      orders: {
        ...theIdleHeroesOf(b, 1, k1, short),
        [String(k1.id)]: [MARCH, theSearchAsSent, THE_EMPTY_PHASE, MARCH, MARCH],
        // a hero with fewer phases written still sends five
        [String(short.id)]: [MARCH, ...Array.from({ length: 4 }, () => THE_EMPTY_PHASE)],
      },
      encounterPlans: { [String(k1.id)]: A_THIEFS_PLAN },
      forTurn: b.G.turn,
      diplomacy: { 0: 'enemy' },
      callReckoning: true,
    });
    // no dead hero's orders
    expect(Object.keys((payload as { orders: Raw }).orders)).not.toContain(String(dead.id));
    // its plan's fields in the order the bots wrote them
    expect(Object.keys((payload as { encounterPlans: Raw }).encounterPlans[String(k1.id)] as Raw)).toEqual(
      Object.keys(A_THIEFS_PLAN),
    );
    // a king on the engine's auto plan: his phases sent, no plan; a realm that declared nothing sends no declarations
    expect(Object.keys(theIdleHeroesOf(b, 0))).toContain(String(k0.id));
    expect(payloadOf(b.tc, 0)).toEqual({
      orders: theIdleHeroesOf(b, 0),
      encounterPlans: {},
      forTurn: b.G.turn,
    });
  });
  test("it parses strictly as the portal's payload plus the bots' extension, and the portal's alone refuses only the extension", () => {
    const { b } = staged();
    const payload = payloadOf(b.tc, 1);
    expect(strictIssues(TheOrdersAComputerRealmSubmitsSchema, payload)).toEqual([]);
    const issues = strictIssues(OrdersARealmSubmitsSchema, payload);
    expect(issues.length).toBeGreaterThan(0);
    for (const line of issues) expect(line).toMatch(/_bot|encounterPlans\.\d+\.(notes|duelStance|tactics)/);
  });
});

describe('the door, after the bots’ plan', () => {
  test('the merged orders and plans equal the plan; the auto plan stays; the declarations and the Reckoning call come back through the merge', () => {
    const { b, k0, k1 } = staged();
    const theAutoPlanHeld = k0['encounterPlan'];
    const linesBefore = b.lines().length;
    door(b.tc);
    const theSearchAsSent = without(SEARCH, ['_aMarkTheFormDoesNotHold']);
    expect(ordersOf(b, k1)).toEqual([MARCH, theSearchAsSent, THE_EMPTY_PHASE, MARCH, MARCH]);
    expect(JSON.stringify(k1['encounterPlan'])).toBe(JSON.stringify(A_THIEFS_PLAN));
    expect(k0['encounterPlan']).toBe(theAutoPlanHeld);
    expect(ordersOf(b, k0)).toEqual(Array.from({ length: 5 }, () => THE_EMPTY_PHASE));
    expect(JSON.parse(JSON.stringify(tc(b)['diploDeclarations']))).toEqual({ 1: { 0: 'enemy' } });
    expect([...(tc(b)['reckoningCalls'] as Set<number>)]).toEqual([1]);
    expect(b.lines().length).toBe(linesBefore);
  });
  test('a conceded computer realm sends nothing, and no realm is made to hold by the door', () => {
    const { b, k2 } = staged();
    door(b.tc);
    expect(ordersOf(b, k2)).toEqual([MARCH, null, null, null, null]);
    expect((tc(b)['diploDeclarations'] as Raw)[2]).toBeUndefined();
  });
  test("what the merge sets aside from a computer realm's orders is logged for the GM", () => {
    const { b, k1 } = staged();
    k1['encounterPlan'] = { ...A_THIEFS_PLAN, duelStance: 'dance' };
    door(b.tc);
    const words = b.lines().map((l) => l.text);
    expect(words.filter((w) => w.includes('Set aside from') && w.includes('parts of encounter plans'))).toHaveLength(1);
    expect(JSON.stringify(k1['encounterPlan'])).toBe(JSON.stringify(without(A_THIEFS_PLAN, ['duelStance'])));
  });
  test("a computer realm's plan mark of the wrong kind is set aside and logged for the GM; the rest of the plan kept", () => {
    const { b, k1 } = staged();
    k1['encounterPlan'] = { ...A_THIEFS_PLAN, _botStance: 'yes' };
    door(b.tc);
    const words = b.lines().map((l) => l.text);
    expect(words.filter((w) => w.includes('Set aside from') && w.includes('parts of encounter plans'))).toHaveLength(1);
    expect(JSON.stringify(k1['encounterPlan'])).toBe(JSON.stringify(without(A_THIEFS_PLAN, ['_botStance'])));
  });
});

test("a player's orders and plans don't keep the bots' marks", () => {
  const { b, k1 } = staged();
  tc(b)['_botPlayerIdx'] = new Set([0, 2]);
  const payload = { orders: { [String(k1.id)]: [SEARCH, MARCH] }, encounterPlans: { [String(k1.id)]: A_THIEFS_PLAN } };
  mergeOneRealm(b.tc, 1, JSON.stringify({ ...payload, forTurn: b.G.turn }));
  const theSearchAPlayerKeeps = without(SEARCH, ['_botMinHp', '_botIfRumour', '_botIfRumourLow', '_botIfRumourLowHp']);
  expect(ordersOf(b, k1)).toEqual([theSearchAPlayerKeeps, MARCH]);
  expect(JSON.stringify(k1['encounterPlan'])).toBe(
    JSON.stringify({ tactics: A_THIEFS_PLAN.tactics, notes: 'Grab and run', duelStance: 'refuse' }),
  );
});

test("a player's orders don't keep the engine's own marks: a unified march, a pinned hero, a cast that didn't work", () => {
  // without the fix, each was kept, and skipped or softened that hero's own order
  const { b, k1 } = staged();
  tc(b)['_botPlayerIdx'] = new Set([0, 2]);
  const marked = { ...MARCH, _unifiedWith: 4, _pinned: true, _castNotWorked: true };
  const payload = { orders: { [String(k1.id)]: [marked, MARCH] }, encounterPlans: {} };
  mergeOneRealm(b.tc, 1, JSON.stringify({ ...payload, forTurn: b.G.turn }));
  expect(ordersOf(b, k1)).toEqual([MARCH, MARCH]);
});
