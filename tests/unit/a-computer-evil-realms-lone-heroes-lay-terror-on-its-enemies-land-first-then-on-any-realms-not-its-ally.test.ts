// B-50r (E1, R-426, the maintainer's answer of 17 December 2026): every hero of a computer Evil realm who leads no
// companies and has no other job goes to lay Terror: on the nearest land of a realm at war with his that has none, else
// on that of any realm not its ally, within four provinces, and on to the next while he has phases left. No two heroes
// choose the same province, and none lays it on an ally's land.
// Why: in 48 seeded games the Evil realms gave Spread Dread 126 times in 709 turns, only where a hero happened to stand.
// Level 1 (unit): the lone heroes' pass called on the middle of a bot world (tests/lib/a-computer-realm-of-a-creed-…), the
// plans the march would leave them written by the test. Not lower: his walk, his orders and the other heroes' claims show
// only in the plans the pass writes together.
import { describe, expect, test } from 'vitest';
import { BOT_HEX_DIRS } from '../../src/engine/bots/intel.ts';
import {
  aRealmOf,
  inWords,
  theOrders,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

const DREAD = 'spread_dread';

/** An Evil realm whose king stays home with a host, the relations given, and its heroes alone at its edge; the land beyond
 *  it realm 1's, but for what the test gives realm 2 of the nearest. */
const aStage = (
  relations: Record<string, string>,
  theHeroesAlone = 1,
  whatRealm2Holds: 'nothing' | 'the land beside him' | 'all' = 'nothing',
  theFiller = { action: 'practice', target: 'melee' },
) => {
  const s = aRealmOf('Evil');
  const { b, ring } = s;
  b.ring2.forEach((p) => {
    const isRealm2s = whatRealm2Holds === 'all' || (whatRealm2Holds !== 'nothing' && b.nbrs(ring(0)).includes(p));
    b.own(p, isRealm2s ? 2 : 1);
  });
  const near = [b.X, ...b.ring1, ...b.ring2];
  const beyond = b.ring2.flatMap(b.nbrs).filter((p) => !near.includes(p));
  beyond.forEach((p) => {
    b.own(p, 1);
    // a hero of his realm has been there: a realm sends nobody to land it has never seen
    Object.assign(p, { terrain: 'plain', exploredBy: { 0: 100 }, visitedBy: [0] });
  });
  b.G.relations = relations;
  Object.assign(b.must(b.G.players[0], 'realm 0'), { _encountered: [1, 2] });
  b.hero({ player: 0, at: b.X, king: true, troops: 4 });
  const heroes = Array.from({ length: theHeroesAlone }, () => b.hero({ player: 0, at: ring(0) }));
  // the march found them nothing to do: each practises where he stands, or as the test says
  const practice = Array.from({ length: 5 }, () => ({ ...theFiller, desc: '' }));
  const orders = theOrders(s, ['heroes alone'], Object.fromEntries(heroes.map((c) => [c.id, practice])));
  /** The provinces he lays Terror in, walking his plan from where he stands. */
  const whereHeLaysIt = (c: (typeof heroes)[number]) => {
    let at = ring(0);
    const laid: (typeof at)[] = [];
    for (const o of orders(c)) {
      if (o?.action === DREAD) laid.push(at);
      const dir = /^dir:(\w+)$/.exec(o?.target ?? '')?.[1];
      if (o?.action === 'move') at = b.must(b.nbrs(at)[BOT_HEX_DIRS.findIndex((d) => d === dir)], 'a step');
    }
    return laid;
  };
  return { b, heroes, orders, whereHeLaysIt };
};

describe("a computer Evil realm's hero alone", () => {
  test("walks to an enemy's land and lays Terror there, and on the next while he has phases", () => {
    const s = aStage({ '0-1': 'enemy' });
    const laid = s.heroes.flatMap(s.whereHeLaysIt);
    expect(laid.length).toBeGreaterThanOrEqual(2);
    expect(new Set(laid).size).toBe(laid.length);
    expect(laid.every((p) => p.owner === 1)).toBe(true);
  });
  test("goes to an enemy's land before the nearer land of a realm at peace", () => {
    const s = aStage({ '0-1': 'enemy' }, 1, 'the land beside him');
    expect(s.heroes.flatMap(s.whereHeLaysIt)[0]?.owner).toBe(1);
  });
  test("crosses the land of a realm at peace to an enemy's beyond it, and leaves a Bless at home for it", () => {
    const s = aStage({ '0-1': 'enemy' }, 1, 'all', { action: 'cast_spell', target: 'Bless Province' });
    const laid = s.heroes.flatMap(s.whereHeLaysIt);
    expect(laid[0]?.owner).toBe(1);
    expect(laid.length).toBeGreaterThanOrEqual(2);
  });
  test('lays it on a realm at peace where none is at war, and never on an ally', () => {
    const atPeace = aStage({});
    expect(atPeace.heroes.flatMap(atPeace.whereHeLaysIt).length).toBeGreaterThanOrEqual(2);
    const allied = aStage({ '0-1': 'allied' });
    expect(allied.heroes.flatMap((c) => inWords(allied.orders(c)))).not.toContain(DREAD);
  });
  test('each of them goes, and no two to one province', () => {
    const s = aStage({ '0-1': 'enemy' }, 3);
    const each = s.heroes.map(s.whereHeLaysIt);
    expect(each.every((laid) => laid.length > 0)).toBe(true);
    const all = each.flat();
    expect(new Set(all).size).toBe(all.length);
  });
});
