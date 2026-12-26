// Spread Dread (R-311): a hero of an Evil realm lays one stack of his realm's Terror on the province he
// stands in, and never in a province his realm holds. Captain Mord of Grimholt (Evil) stands in Fernwick, a province of
// Esterhold's; Grimholt's line names the realm whose Terror it is. Where Terror already grips Fernwick, the order adds
// no stack: every stack there starts its three turns again, whoever's Terror it is (R-534). Refused: in a province of
// Grimholt's own, and for a hero of a realm of another creed.
// Level 1 (unit): processOrder, called as the phase loop calls it, on the middle of a bot world made on the engine's
// modules (tests/lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts), so the order's row, its resolver
// and who may give it are reached as a turn reaches them; nothing else of the turn runs. Not lower: the order is the
// dispatch's, its row's and the resolver's together. No dice.
import { describe, expect, test } from 'vitest';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  type Board,
  type Character,
  type Line,
  type Province,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { plainRealms } from '../lib/recruit-hire-and-realm-works-order-cases.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
const { processOrder } =
  await import('../../src/engine/orders/order-dispatch-the-checks-before-a-hero-order-and-the-switch.ts');

/** Grimholt (realm 0, Evil), Esterhold (realm 1, Neutral) holding Fernwick (the middle), and Captain Mord of Grimholt
 *  standing in it. */
const stage = (theCreedOfGrimholt = 'Evil') => {
  const b = board(engine, world, 0);
  plainRealms(b);
  const [grimholt, esterhold] = [must(b.G.players[0], 'realm 0'), must(b.G.players[1], 'realm 1')];
  Object.assign(grimholt, { name: 'Grimholt', alignment: theCreedOfGrimholt });
  Object.assign(esterhold, { name: 'Esterhold', alignment: 'Neutral' });
  b.own(b.X, 1);
  b.X.name = 'Fernwick';
  const mord = hero(b, { player: 0, at: b.X });
  mord.name = 'Captain Mord';
  return { b, mord, fernwick: b.X };
};
const spreadDread = (b: Board, c: Character) => {
  b.tc._currentPhase = 0;
  processOrder(b.tc as never, c as never, { action: 'spread_dread', target: '', extra: '', desc: '' }, 0);
};
const terrorOn = (p: Province) => ({ stacks: p['_terrorStacks'], by: p['_terrorisedBy'] });
const toldTo = (b: Board, c: Character) =>
  b
    .lines()
    .filter((l: Line) => l.charId === c.id)
    .map((l) => l.text);

describe("Spread Dread lays a stack of the hero's realm's Terror where he stands (R-311)", () => {
  test("a hero of Grimholt in Fernwick, a province of Esterhold's: one stack of Grimholt's Terror, and Grimholt is told", () => {
    const { b, mord, fernwick } = stage();
    spreadDread(b, mord);
    expect(terrorOn(fernwick)).toEqual({ stacks: 1, by: 0 });
    expect(toldTo(b, mord)).toEqual([
      "💀 Spread Dread — Captain Mord spreads dread through Fernwick: a stack of Grimholt's Terror falls on it, and its defenders fight demoralised against Grimholt and its allies, for three turns or until the province changes hands.",
    ]);
  });
  test('in a province no realm holds, as in any other the realm does not hold', () => {
    const { b, mord, fernwick } = stage();
    b.own(fernwick, null);
    spreadDread(b, mord);
    expect(terrorOn(fernwick)).toEqual({ stacks: 1, by: 0 });
  });
  test('where Terror already grips the province: no stack is added, and every stack starts its three turns again (R-534)', () => {
    const { b, mord, fernwick } = stage();
    b.G.turn = 7;
    Object.assign(fernwick, {
      _terrorStacks: 2,
      _terrorTurn: 6,
      _terrorLaidOnTurns: [5, 6],
      _terrorisedBy: 2,
      _terrorPct: 0.1,
    });
    spreadDread(b, mord);
    // the count, the realm whose Terror it is and its share a stack stay; each stack is as one laid this turn
    expect(terrorOn(fernwick)).toEqual({ stacks: 2, by: 2 });
    expect([fernwick['_terrorLaidOnTurns'], fernwick['_terrorTurn'], fernwick['_terrorPct']]).toEqual([[7, 7], 7, 0.1]);
    expect(toldTo(b, mord)).toEqual([
      '💀 Spread Dread — Captain Mord spreads dread anew through Fernwick: no stack is added, and the 2 stacks of Terror there last three turns from this turn.',
    ]);
  });
  test('a second Spread Dread there in the same turn changes nothing more: one stack stays one', () => {
    const { b, mord, fernwick } = stage();
    b.G.turn = 7;
    spreadDread(b, mord);
    spreadDread(b, mord);
    expect(terrorOn(fernwick)).toEqual({ stacks: 1, by: 0 });
    expect(fernwick['_terrorLaidOnTurns']).toEqual([7]);
    expect(toldTo(b, mord)[1]).toBe(
      '💀 Spread Dread — Captain Mord spreads dread anew through Fernwick: no stack is added, and the 1 stack of Terror there lasts three turns from this turn.',
    );
  });
  test("in a province of Grimholt's own: refused (R-311)", () => {
    const { b, mord, fernwick } = stage();
    b.own(fernwick, 0);
    spreadDread(b, mord);
    expect(terrorOn(fernwick)).toEqual({ stacks: undefined, by: undefined });
    expect(toldTo(b, mord)).toEqual([
      "Captain Mord: Fernwick is your own realm's ground — dread is spread only in a province your realm doesn't hold.",
    ]);
  });
  test('a hero of a realm of another creed: refused', () => {
    const { b, mord, fernwick } = stage('Pagan');
    spreadDread(b, mord);
    expect(terrorOn(fernwick)).toEqual({ stacks: undefined, by: undefined });
    expect(toldTo(b, mord)).toEqual(['Captain Mord: only the heroes of an Evil realm spread dread.']);
  });
});
