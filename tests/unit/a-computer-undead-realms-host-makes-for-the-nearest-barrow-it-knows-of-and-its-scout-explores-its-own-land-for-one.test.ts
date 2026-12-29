// R-563 (the owner's words of 30 December 2026): a computer Undead realm's host makes for the nearest barrow its map
// shows, before richer land, and only one it can win; its scout looks for unfound barrows in its own land first. A realm
// of another creed goes for the richest land as before.
// Why: no computer realm's march read a barrow at all, so an Undead realm reached one only by chance.
// Level 1 (unit): the march (runBotMovement) called on the middle of a bot world. Not lower: which land a host steps
// into shows only in the plan the pass writes.
import { describe, expect, test } from 'vitest';
import { botScoutTarget } from '../../src/engine/bots/specialists.ts';
import {
  aCompany,
  aRealmOf,
  inWords,
  theOrders,
  theStep,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

const aBarrow = (discovered: boolean) => ({ features: [{ name: 'Old Barrow', barrow: true, discovered }] });

/** The king's host at the edge of his land, with rich land beside him and, on another side, a poor barrow. */
function theKingsFirstStep(alignment: string, theBarrow: Record<string, unknown>) {
  const s = aRealmOf(alignment);
  const { b } = s;
  b.G.world.provinces.forEach((p) => {
    Object.assign(p, { features: [], battleGraves: [] });
  });
  const from = s.ring(0);
  const outside = b.nbrs(from).filter((p) => b.ring2.includes(p));
  const poor = b.must(outside[0], 'land beyond the realm');
  const rich = b.must(outside[1], 'other land beyond the realm');
  outside.forEach((p) => Object.assign(p, { tax: 3 }));
  Object.assign(rich, { tax: 9 });
  Object.assign(poor, { tax: 2, ...theBarrow });
  if ('garrisonArmies' in theBarrow) {
    // a foe holds it, and a spy has told the realm of its garrison
    b.own(poor, 1);
    s.atWar();
    Object.assign(b.must(b.G.players[0], 'realm 0'), { _spiedProvincesThisTurn: [poor.id] });
  }
  const king = b.hero({ player: 0, at: from, king: true, troops: 5, skills: { tactical: 3 } });
  const theFirst = inWords(theOrders(s)(king)).find((o) => o.startsWith('move'));
  return { theFirst, toTheBarrow: theStep(s, from, poor), toTheRichLand: theStep(s, from, rich) };
}

describe("an Undead realm's host makes for the barrow it knows of", () => {
  test('before richer land', () => {
    const { theFirst, toTheBarrow } = theKingsFirstStep('Undead', aBarrow(true));
    expect(theFirst).toBe(toTheBarrow);
  });
  test('never one its map does not show', () => {
    const { theFirst, toTheRichLand } = theKingsFirstStep('Undead', { ...aBarrow(false), exploredBy: { 0: 0 } });
    expect(theFirst).toBe(toTheRichLand);
  });
  test('never one too strong for it', () => {
    const { theFirst, toTheBarrow } = theKingsFirstStep('Undead', {
      ...aBarrow(true),
      garrisonArmies: Array.from({ length: 12 }, () => aCompany('Knights', 'Human', { quality: 'Elite' })),
    });
    expect(theFirst).not.toBe(toTheBarrow);
  });
  test('and another creed goes for the richest land', () => {
    const { theFirst, toTheRichLand } = theKingsFirstStep('Good', aBarrow(true));
    expect(theFirst).toBe(toTheRichLand);
  });
});

test("an Undead realm's scout explores its own land before nearer land nobody holds", () => {
  const theTargetOf = (alignment: string) => {
    const s = aRealmOf(alignment);
    const from = s.ring(0);
    const own = s.b.must(
      s.b.ring1.find((p) => p !== from && !s.b.nbrs(from).includes(p)),
      'land of its own two steps off',
    );
    const unclaimed = s.b.must(
      s.b.nbrs(from).find((p) => s.b.ring2.includes(p)),
      'land nobody holds beside it',
    );
    Object.assign(own, { exploredBy: { 0: 40 } });
    Object.assign(unclaimed, { exploredBy: { 0: 10 } });
    const scout = s.b.hero({ player: 0, at: from, skills: { explorer: 2 } });
    s.b.hero({ player: 0, at: s.b.X, king: true });
    let to: number | undefined;
    theOrders(s, [
      (input) => {
        const he = s.b.must(
          input.heroes().find((c) => c.id === scout.id),
          'the scout',
        );
        to = botScoutTarget(input, he, 3)?.X.id;
      },
    ]);
    return { to, own: own.id, unclaimed: unclaimed.id };
  };
  const undead = theTargetOf('Undead');
  expect(undead.to).toBe(undead.own);
  const good = theTargetOf('Good');
  expect(good.to).toBe(good.unclaimed);
});
