// Proclaim Crusade and End Crusade (B-09d item 8; R-285, R-286, R-287): a Divine realm's king names a realm his realm
// is at war with. The crusade's price is 10% of the gold the realm collected at its last Early Winter, rounded up, paid
// when it is proclaimed and at each Early Winter after; a proclaim the treasury can't pay is refused. Each is the king's
// order for its phase, each kind once a turn (R-256). End Crusade ends one at once. At Early Winter a crusade ends by
// itself, with a line and no price, when the two realms are no longer at war or the foe has no realm left, and one the
// treasury can't pay ends, with a line. The turn refuses, each with a line: a king of another creed, a hero who isn't
// the king, a realm not named or his own, a realm not at war with his, one he crusades against already, a treasury
// that can't pay, and an End Crusade naming a realm he doesn't crusade against.
// Level 1 (unit): each resolver, and Early Winter's reckoning of the crusades, called directly on a world the engine
// makes from a fixed seed (tests/lib/a-battle-called-directly.ts). Not lower: the rule is the resolvers' writing of the
// realm's record and treasury, which a static test can't run. Not higher: a whole turn adds nothing they read.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { aWorld, theTurnsContext, type World } from '../lib/a-battle-called-directly.ts';

const SEED = 1;
// the resolvers and Early Winter's reckoning, or null before they are written (so each case fails on its own)
const theResolvers =
  await import('../../src/engine/orders/alignment/proclaim-crusade-and-end-crusade-a-divine-kings-orders-against-a-realm-at-war.ts').catch(
    () => null,
  );
const theReckoning = await import('../../src/engine/turn/early-winter-a-divine-realms-crusades-paid-or-ended.ts').catch(
  () => null,
);

type Facts = ({ kind: string } & Record<string, unknown>)[];
interface ARealmStaged {
  name: string;
  gold: number;
  alignment?: string;
  crusades?: { against: number; since: number }[];
  _goldCollectedAtTheLastEarlyWinter?: number;
  _eliminated?: boolean;
}

/** Realm 0 (of the creed given; Divine by default), its treasury at 100 and 47 collected at its last Early Winter (a
 *  crusade's price: 5), at war with realm 1 unless `atPeace`; its king and a hero who isn't the king. */
function aRealm(opts: { creed?: string; atPeace?: boolean } = {}) {
  const G: World = aWorld(SEED);
  G.players.forEach((realm, i) => {
    realm.alignment = i === 0 ? (opts.creed ?? 'Divine') : 'Neutral';
    Object.assign(realm, { discoveries: [], gold: 100 });
  });
  G.relations = opts.atPeace ? {} : { '0-1': 'enemy' };
  const realm = G.players[0] as unknown as ARealmStaged;
  realm._goldCollectedAtTheLastEarlyWinter = 47;
  const king = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  if (!king || !hero) throw new Error('the world has no king and hero of realm 0');
  return { G, realm, foe: G.players[1] as unknown as ARealmStaged, king, hero, tc: theTurnsContext(G, 1) };
}

/** The king (or the hero given) gives the order named against the realm the target names: the lines' facts. */
function give(r: ReturnType<typeof aRealm>, order: 'proclaim' | 'end', target: string, giver = r.king): Facts {
  if (!theResolvers) throw new Error('Proclaim Crusade and End Crusade have no resolvers');
  const before = r.tc.turnLog.length;
  const resolve = order === 'proclaim' ? theResolvers.resolveProclaimCrusadeOrder : theResolvers.resolveEndCrusadeOrder;
  resolve(r.tc as never, giver as never, target, r.G.players[0] as never);
  return r.tc.turnLog.slice(before).map((l) => l['fact'] as { kind: string } & Record<string, unknown>);
}

describe('resolveProclaimCrusadeOrder', () => {
  test('against a realm at war: 10% of the 47 collected, rounded up, 5g paid; the crusade kept; a line says so', () => {
    const r = aRealm();
    const facts = give(r, 'proclaim', '1');
    expect([r.realm.gold, r.realm.crusades]).toEqual([95, [{ against: 1, since: r.G.turn }]]);
    expect(facts).toEqual([
      { kind: 'a Divine king proclaims a crusade', heroName: r.king.name, foeName: r.foe.name, cost: 5 },
    ]);
  });
  test('refused, with no gold paid: a realm not at war with his', () => {
    const r = aRealm({ atPeace: true });
    expect(give(r, 'proclaim', '1')).toEqual([
      { kind: 'a crusade is proclaimed only against a realm at war', heroName: r.king.name, foeName: r.foe.name },
    ]);
    expect([r.realm.gold, r.realm.crusades ?? []]).toEqual([100, []]);
  });
  test('refused: a treasury that cannot pay the price', () => {
    const r = aRealm();
    r.realm.gold = 4;
    expect(give(r, 'proclaim', '1')).toEqual([
      { kind: 'the treasury cannot pay for a crusade', heroName: r.king.name, cost: 5 },
    ]);
    expect(r.realm.crusades ?? []).toEqual([]);
  });
  test('refused: a realm he crusades against already (a later turn), or no realm, or his own', () => {
    const r = aRealm();
    r.realm.crusades = [{ against: 1, since: r.G.turn - 1 }];
    expect(give(r, 'proclaim', '1')).toEqual([
      { kind: 'the realm already crusades against the foe', heroName: r.king.name, foeName: r.foe.name },
    ]);
    const s = aRealm();
    expect(give(s, 'proclaim', '7')).toEqual([{ kind: 'a crusade must name another realm', heroName: s.king.name }]);
    const t = aRealm();
    expect(give(t, 'proclaim', '0')).toEqual([{ kind: 'a crusade must name another realm', heroName: t.king.name }]);
    expect([r.realm.gold, s.realm.gold, t.realm.gold]).toEqual([100, 100, 100]);
  });
  test('refused: a hero who is not the king, and a king of another creed', () => {
    const r = aRealm();
    expect(give(r, 'proclaim', '1', r.hero)).toEqual([
      { kind: 'only the king proclaims a crusade', heroName: r.hero.name },
    ]);
    const s = aRealm({ creed: 'Good' });
    expect(give(s, 'proclaim', '1')).toEqual([
      { kind: 'only a Divine crown proclaims a crusade', heroName: s.king.name },
    ]);
  });
  test('once a turn (R-256): a second Proclaim Crusade the same turn is refused', () => {
    const r = aRealm();
    give(r, 'proclaim', '1');
    expect(give(r, 'proclaim', '1').map((f) => f.kind)).toEqual([
      "the king has already given a king's order of this kind this turn",
    ]);
    expect(r.realm.gold).toBe(95);
  });
});

describe('resolveEndCrusadeOrder', () => {
  test('ends the crusade against the realm named, at once, with a line', () => {
    const r = aRealm();
    r.realm.crusades = [{ against: 1, since: r.G.turn - 2 }];
    expect(give(r, 'end', '1')).toEqual([
      { kind: 'a Divine king ends a crusade', heroName: r.king.name, foeName: r.foe.name },
    ]);
    expect(r.realm.crusades).toEqual([]);
  });
  test('refused: a realm he holds no crusade against', () => {
    const r = aRealm();
    expect(give(r, 'end', '1')).toEqual([
      { kind: 'the realm holds no crusade against the realm named', heroName: r.king.name },
    ]);
  });
});

describe('theCrusadesARealmPaysForAtEarlyWinter', () => {
  /** Early Winter's reckoning of realm 0's crusades, the realm having collected `collected`: the lines' facts. */
  const reckon = (r: ReturnType<typeof aRealm>, collected: number): Facts => {
    if (!theReckoning) throw new Error('Early Winter has no reckoning of the crusades');
    const before = r.tc.turnLog.length;
    theReckoning.theCrusadesARealmPaysForAtEarlyWinter(r.tc as never, r.G.players[0] as never, collected);
    return r.tc.turnLog.slice(before).map((l) => l['fact'] as { kind: string } & Record<string, unknown>);
  };
  test('a crusade of an earlier turn pays 10% of this collection, rounded up; it is kept as the last collection', () => {
    const r = aRealm();
    r.realm.crusades = [{ against: 1, since: r.G.turn - 1 }];
    expect(reckon(r, 31)).toEqual([
      { kind: 'a realm pays for its crusade', realmName: r.realm.name, foeName: r.foe.name, cost: 4 },
    ]);
    expect([r.realm.gold, r.realm._goldCollectedAtTheLastEarlyWinter, r.realm.crusades]).toEqual([
      96,
      31,
      [{ against: 1, since: r.G.turn - 1 }],
    ]);
  });
  test('one proclaimed this turn pays nothing more: its price was paid when proclaimed', () => {
    const r = aRealm();
    r.realm.crusades = [{ against: 1, since: r.G.turn }];
    expect(reckon(r, 31)).toEqual([]);
    expect(r.realm.gold).toBe(100);
  });
  test('the realms at war no more: it ends, with a line, and no price', () => {
    const r = aRealm({ atPeace: true });
    r.realm.crusades = [{ against: 1, since: r.G.turn - 1 }];
    expect(reckon(r, 31)).toEqual([
      { kind: 'a crusade ends with its war', realmName: r.realm.name, foeName: r.foe.name },
    ]);
    expect([r.realm.gold, r.realm.crusades]).toEqual([100, []]);
  });
  test('the foe has no realm left: it ends, with a line, and no price', () => {
    const r = aRealm();
    r.foe._eliminated = true;
    r.realm.crusades = [{ against: 1, since: r.G.turn - 1 }];
    expect(reckon(r, 31)).toEqual([
      { kind: 'a crusade ends with its war', realmName: r.realm.name, foeName: r.foe.name },
    ]);
    expect([r.realm.gold, r.realm.crusades]).toEqual([100, []]);
  });
  test('a treasury that cannot pay: it ends, with a line', () => {
    const r = aRealm();
    r.realm.gold = 3;
    r.realm.crusades = [{ against: 1, since: r.G.turn - 1 }];
    expect(reckon(r, 31)).toEqual([
      { kind: 'a crusade ends unpaid', realmName: r.realm.name, foeName: r.foe.name, cost: 4 },
    ]);
    expect([r.realm.gold, r.realm.crusades]).toEqual([3, []]);
  });
});
