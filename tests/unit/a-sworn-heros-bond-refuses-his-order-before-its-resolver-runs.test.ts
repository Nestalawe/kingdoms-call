// A sworn hero's bond refuses his order before its resolver runs (B-09b, item 6): each of the five vows a hero of a
// Good realm may swear (Swear a Vow) has a bond, a check of the orders he may no longer give, in one table keyed by the
// vow (THE_BONDS_OF_THE_VOWS, src/engine/rules/alignment-abilities/the-bonds-of-the-vows-the-orders-a-sworn-hero-may-not-
// give.ts), which processOrder asks before it hands the order on. A bond that is no refusal of an order acts where its
// rule acts (the Quest's, the Banner's, the Champion's). Here a bond is staged in the table for the test's length
// (refusing a Practice): his Practice is refused in plain words and its resolver never runs, the same order from a
// hero with no vow or another vow runs, and an order the bond doesn't name runs. The Vow of Mercy's own bond (item 10):
// he may lead no companies, so his Recruit Armies to his own column and his Pick Up Army are refused, and his Recruit
// Armies into the garrison or for a comrade runs. The Vow of the Lore's (item 11): no skill but his magic and Sage rises,
// so his Practice of any other is refused. A hero's alignment is pinned (KD-691).
// Level 1 (unit): processOrder called on the middle of a bot world on the engine's own modules, the resolvers stood in
// by recorders (vi.spyOn on their modules). A whole turn couldn't stage a bond no vow has.
import { afterEach, expect, test, vi } from 'vitest';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  type Board,
  type Character,
  type Order,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { plainRealms } from '../lib/recruit-hire-and-realm-works-order-cases.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
const { processOrder: theProcessOrder } =
  await import('../../src/engine/orders/order-dispatch-the-checks-before-a-hero-order-and-the-switch.ts');
const thePracticeOrder =
  await import('../../src/engine/orders/research-and-practice-orders-discoveries-skill-drills-and-rest.ts');
const theRecruitOrder =
  await import('../../src/engine/orders/recruit-and-hire-orders-companies-mercenaries-and-heroes.ts');
const theArmyOrders =
  await import('../../src/engine/orders/army-orders-hand-over-garrison-disband-and-pick-up-companies-and-release-a-hero.ts');
/** processOrder, as the phase loop calls it (the board's context is the turn's, typed by the tests' own lib). */
const processOrder = theProcessOrder as (...a: unknown[]) => unknown;
const { THE_BONDS_OF_THE_VOWS } =
  await import('../../src/engine/rules/alignment-abilities/the-bonds-of-the-vows-the-orders-a-sworn-hero-may-not-give.ts');

/** The bonds as the rules give them, put back after a test that stages one. */
const THE_BONDS_AS_GIVEN = { ...THE_BONDS_OF_THE_VOWS };
afterEach(() => {
  vi.restoreAllMocks();
  Object.assign(THE_BONDS_OF_THE_VOWS, THE_BONDS_AS_GIVEN);
});

/** A board with plain realms, realm 0 Good. */
const fresh = () => {
  const b = board(engine, world, 0);
  plainRealms(b);
  must(b.G.players[0], 'realm 0')['alignment'] = 'Good';
  return b;
};
/** A hero of realm 0 in the middle who swore `vow` (none: no vow). */
const swornTo = (b: Board, vow: string | null) => {
  const h = hero(b, { player: 0, at: b.X, skills: { melee: 2, tactical: 2, march: 1 } });
  if (vow !== null) h['vow'] = vow;
  return h;
};
const practice: Order = { action: 'practice', target: 'melee', extra: '', desc: '' };
const research: Order = { action: 'research', target: '', extra: '', desc: '' };
const recruit = (target: string, extra = ''): Order => ({ action: 'recruit', target, extra, desc: '' });
const pickUp: Order = { action: 'pickup_army', target: 'all', extra: '', desc: '' };
/** Plays `c`'s order `o` in phase 0, the resolvers recorded: which ran, and his lines. */
function play(b: Board, c: Character, o: Order) {
  const ran: string[] = [];
  vi.spyOn(thePracticeOrder, 'resolvePracticeSkillOrder').mockImplementation(() => {
    ran.push('practice');
  });
  vi.spyOn(thePracticeOrder, 'resolveResearchOrder').mockImplementation(() => {
    ran.push('research');
  });
  vi.spyOn(theRecruitOrder, 'resolveRecruitArmiesOrder').mockImplementation(() => {
    ran.push('recruit');
  });
  vi.spyOn(theArmyOrders, 'resolvePickUpArmyOrder').mockImplementation(() => {
    ran.push('pickup_army');
  });
  b.tc._currentPhase = 0;
  const before = b.lines().length;
  processOrder(b.tc, c, o, 0);
  const lines = b
    .lines()
    .slice(before)
    .filter((l) => l.charId === c.id)
    .map((l) => l.text);
  return { ran, lines };
}
/** A bond staged on the Vow of the Banner (whose own bond refuses no order): it forbids a Practice. */
const aBondThatForbidsAPractice = () => {
  Reflect.set(THE_BONDS_OF_THE_VOWS, 'banner', (o: { theOrdersKind: string }) => o.theOrdersKind === 'practice');
};

test("the Quest's, the Banner's and the Champion's bonds refuse no order (they act where their rules act); Mercy's and the Lore's do", () => {
  expect(Object.entries(THE_BONDS_OF_THE_VOWS).map(([vow, bond]) => [vow, bond !== null])).toEqual([
    ['quest', false],
    ['banner', false],
    ['champion', false],
    ['mercy', true],
    ['lore', true],
  ]);
});

test("a hero sworn to a vow whose bond forbids his order is refused in plain words, and its resolver doesn't run", () => {
  const b = fresh();
  aBondThatForbidsAPractice();
  const h = swornTo(b, 'banner');
  expect(play(b, h, practice)).toEqual({
    ran: [],
    lines: [`${h.name} is bound by the Vow of the Banner: its bond forbids this order. The order comes to nothing.`],
  });
});

test('the same order from a hero of no vow, or of a vow whose bond allows it, runs', () => {
  const b = fresh();
  aBondThatForbidsAPractice();
  expect(play(b, swornTo(b, null), practice).ran).toEqual(['practice']);
  expect(play(b, swornTo(b, 'quest'), practice).ran).toEqual(['practice']);
});

test("an order the bond doesn't forbid runs", () => {
  const b = fresh();
  aBondThatForbidsAPractice();
  expect(play(b, swornTo(b, 'banner'), research).ran).toEqual(['research']);
});

test('with no bond staged, a hero sworn to the Banner gives any order', () => {
  const b = fresh();
  expect(play(b, swornTo(b, 'banner'), practice).ran).toEqual(['practice']);
});

test("the Vow of Mercy's bond: he may lead no companies, so his Recruit Armies to himself and his Pick Up Army are refused (item 10)", () => {
  const b = fresh();
  const h = swornTo(b, 'mercy');
  const refused = [`${h.name} is bound by the Vow of Mercy: its bond forbids this order. The order comes to nothing.`];
  expect(play(b, h, recruit('Shieldwall Levies|1'))).toEqual({ ran: [], lines: refused });
  expect(play(b, h, recruit('Shieldwall Levies|1,to:self'))).toEqual({ ran: [], lines: refused });
  expect(play(b, h, recruit('Shieldwall Levies|1', 'to:self'))).toEqual({ ran: [], lines: refused });
  expect(play(b, h, pickUp)).toEqual({ ran: [], lines: refused });
});

test('a hero sworn to the Vow of Mercy may still recruit into the garrison or for a comrade; no other vow forbids a recruit', () => {
  const b = fresh();
  const h = swornTo(b, 'mercy');
  expect(play(b, h, recruit('Shieldwall Levies|1,to:garrison')).ran).toEqual(['recruit']);
  expect(play(b, h, recruit('Shieldwall Levies|1', 'to:garrison')).ran).toEqual(['recruit']);
  expect(play(b, h, recruit('Shieldwall Levies|1,to:7')).ran).toEqual(['recruit']);
  for (const vow of ['quest', 'banner', 'champion', null]) {
    const other = swornTo(b, vow);
    expect(play(b, other, recruit('Shieldwall Levies|1')).ran, String(vow)).toEqual(['recruit']);
    expect(play(b, other, pickUp).ran, String(vow)).toEqual(['pickup_army']);
  }
});

test("the Vow of the Lore's bond: no skill but his magic and Sage rises, so his Practice of any other is refused (item 11)", () => {
  const b = fresh();
  const h = swornTo(b, 'lore');
  const refused = [
    `${h.name} is bound by the Vow of the Lore: its bond forbids this order. The order comes to nothing.`,
  ];
  for (const skill of ['melee', 'tactical', 'March', 'spy'])
    expect(play(b, h, { ...practice, target: skill }), skill).toEqual({ ran: [], lines: refused });
  for (const skill of ['white', 'psychic', 'illusory', 'elemental', 'necromancy', 'sage', 'Sage'])
    expect(play(b, h, { ...practice, target: skill }).ran, skill).toEqual(['practice']);
  expect(play(b, h, research).ran).toEqual(['research']);
  for (const vow of ['quest', 'banner', 'champion', 'mercy', null])
    expect(play(b, swornTo(b, vow), practice).ran, String(vow)).toEqual(['practice']);
});
