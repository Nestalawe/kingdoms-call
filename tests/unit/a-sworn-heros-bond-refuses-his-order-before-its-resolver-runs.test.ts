// A sworn hero's bond refuses his order before its resolver runs (B-09b, item 6): each of the five vows a hero of a
// Good realm may swear (Swear a Vow) has a bond, a check of the orders he may no longer give, in one table keyed by the
// vow (THE_BONDS_OF_THE_VOWS, src/engine/rules/alignment-abilities/the-bonds-of-the-vows-the-orders-a-sworn-hero-may-not-
// give.ts), which processOrder asks before it hands the order on. Items 7 to 11 fill each vow's bond; until then none
// refuses anything. Here a bond is staged in the table for the test's length (the Vow of the Lore's, refusing a
// Practice): his Practice is refused in plain words and its resolver never runs, the same order from a hero with no
// vow or another vow runs, and an order the bond doesn't name runs. A hero's alignment is pinned (KD-691).
// Level 1 (unit): processOrder called on the middle of a bot world on the engine's own modules, the Practice's
// resolver stood in by a recorder (vi.spyOn on its module). A whole turn couldn't stage a bond no vow has yet.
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
/** processOrder, as the phase loop calls it (the board's context is the turn's, typed by the tests' own lib). */
const processOrder = theProcessOrder as (...a: unknown[]) => unknown;
const { THE_BONDS_OF_THE_VOWS } =
  await import('../../src/engine/rules/alignment-abilities/the-bonds-of-the-vows-the-orders-a-sworn-hero-may-not-give.ts');

afterEach(() => {
  vi.restoreAllMocks();
  Reflect.set(THE_BONDS_OF_THE_VOWS, 'lore', null);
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
/** Plays `c`'s order `o` in phase 0, the Practice's and Research's resolvers recorded: which ran, and his lines. */
function play(b: Board, c: Character, o: Order) {
  const ran: string[] = [];
  vi.spyOn(thePracticeOrder, 'resolvePracticeSkillOrder').mockImplementation(() => {
    ran.push('practice');
  });
  vi.spyOn(thePracticeOrder, 'resolveResearchOrder').mockImplementation(() => {
    ran.push('research');
  });
  b.tc._currentPhase = 0;
  processOrder(b.tc, c, o, 0);
  return {
    ran,
    lines: b
      .lines()
      .filter((l) => l.charId === c.id)
      .map((l) => l.text),
  };
}
/** The Vow of the Lore's bond staged: it forbids a Practice. */
const aBondThatForbidsAPractice = () => {
  Reflect.set(THE_BONDS_OF_THE_VOWS, 'lore', (o: { theOrdersKind: string }) => o.theOrdersKind === 'practice');
};

test('no vow has a bond yet: items 7 to 11 fill each', () => {
  expect(Object.entries(THE_BONDS_OF_THE_VOWS)).toEqual([
    ['quest', null],
    ['banner', null],
    ['champion', null],
    ['mercy', null],
    ['lore', null],
  ]);
});

test("a hero sworn to a vow whose bond forbids his order is refused in plain words, and its resolver doesn't run", () => {
  const b = fresh();
  aBondThatForbidsAPractice();
  const h = swornTo(b, 'lore');
  expect(play(b, h, practice)).toEqual({
    ran: [],
    lines: [`${h.name} is bound by the Vow of the Lore: its bond forbids this order. The order comes to nothing.`],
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
  expect(play(b, swornTo(b, 'lore'), research).ran).toEqual(['research']);
});

test('with no bond staged, a sworn hero gives any order', () => {
  const b = fresh();
  expect(play(b, swornTo(b, 'lore'), practice).ran).toEqual(['practice']);
});
