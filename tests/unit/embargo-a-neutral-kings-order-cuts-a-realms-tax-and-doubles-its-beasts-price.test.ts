// Embargo (R-391, R-392): a Neutral realm's king names a realm his crown has met, not his own, for 10g.
// For 3 turns (this turn's Early Winter and the next two) that realm collects 20% less of its province tax income,
// rounded down, and its Creature and Monster companies cost ×2 to recruit; their wages don't change (R-392). A new
// Embargo on the same realm starts the 3 turns again and is paid again; two on one realm don't stack (one cut, one
// doubling: the latest end counts, R-391). The king's order for its phase, once a turn (R-256). The turn refuses, each
// with a line and no gold paid: a king of another creed, a hero who isn't the king, no realm or his own, a realm his
// crown hasn't met, and a treasury that can't pay. Early Winter's cut itself, and its line, are the Early Winter cases'
// (tests/lib/early-winter-cases.ts).
// Level 1 (unit): the resolver called directly on a world the engine makes from a fixed seed
// (tests/lib/a-battle-called-directly.ts); the rule on plain values; the price the Recruit Armies order charges.
// Not lower: the rule is the resolver's writing of the two realms' records and the treasury, which a static test can't
// run. Not higher: a whole turn adds nothing they read.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { aWorld, theTurnsContext, type World } from '../lib/a-battle-called-directly.ts';
import { thePriceTheRecruitOrderChargesForACompany } from '../../src/engine/discoveries.ts';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import {
  theInputAComputerRealmPlansFrom,
  theInputsOfTheComputerRealms,
} from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { runBotMovement } from '../../src/engine/bots/movement.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { theEmbargoABotsKingLays } from '../../src/engine/bots/missions.ts';

const SEED = 1;
// the resolver and the rule, or null before they are written (so each case fails on its own)
const theResolver =
  await import('../../src/engine/orders/alignment/embargo-a-neutral-kings-order-against-a-realm-his-crown-has-met.ts').catch(
    () => null,
  );
const theRule =
  await import('../../src/engine/rules-on-plain-values/an-embargo-its-turns-its-cut-of-the-tax-and-the-price-of-a-beast.ts').catch(
    () => null,
  );

type Facts = ({ kind: string } & Record<string, unknown>)[];
interface ARealmStaged {
  name: string;
  gold: number;
  alignment?: string;
  _encountered?: number[];
  _embargoedUntil?: number;
}

/** Realm 0 (of the creed given; Neutral by default), its treasury at 100, its crown having met realm 1 unless
 *  `unmet`; its king and a hero who isn't the king. */
function aRealm(opts: { creed?: string; unmet?: boolean } = {}) {
  const G: World = aWorld(SEED);
  G.players.forEach((realm, i) => {
    realm.alignment = i === 0 ? (opts.creed ?? 'Neutral') : 'Good';
    Object.assign(realm, { discoveries: [], gold: 100, _encountered: [] });
  });
  const realm = G.players[0] as unknown as ARealmStaged;
  if (!opts.unmet) realm._encountered = [1];
  const king = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  if (!king || !hero) throw new Error('the world has no king and hero of realm 0');
  return { G, realm, foe: G.players[1] as unknown as ARealmStaged, king, hero, tc: theTurnsContext(G, 1) };
}

/** The king (or the hero given) lays an Embargo on the realm the target names: the lines' facts. */
function give(r: ReturnType<typeof aRealm>, target: string, giver = r.king): Facts {
  if (!theResolver) throw new Error('Embargo has no resolver');
  const before = r.tc.turnLog.length;
  theResolver.resolveEmbargoOrder(r.tc as never, giver as never, target, r.G.players[0] as never);
  return r.tc.turnLog.slice(before).map((l) => l['fact'] as { kind: string } & Record<string, unknown>);
}

describe('resolveEmbargoOrder', () => {
  test('on a realm met: 10g paid; it lasts through this turn’s Early Winter and the next two; both realms are told', () => {
    const r = aRealm();
    const facts = give(r, '1');
    expect([r.realm.gold, r.foe._embargoedUntil]).toEqual([90, r.G.turn + 2]);
    expect(facts).toEqual([
      {
        kind: 'a Neutral king lays an embargo',
        heroName: r.king.name,
        realmName: r.foe.name,
        cost: 10,
        until: r.G.turn + 2,
      },
      { kind: 'a realm is put under an embargo', byRealmName: r.realm.name, until: r.G.turn + 2 },
    ]);
  });
  test('a new Embargo on a realm already under one starts the 3 turns again, and is paid again (R-391)', () => {
    const r = aRealm();
    r.foe._embargoedUntil = r.G.turn;
    give(r, '1');
    expect([r.realm.gold, r.foe._embargoedUntil]).toEqual([90, r.G.turn + 2]);
  });
  test('one that would end sooner than the Embargo already laid keeps the later end (R-391: the latest end counts)', () => {
    const r = aRealm();
    r.foe._embargoedUntil = r.G.turn + 5;
    give(r, '1');
    expect([r.realm.gold, r.foe._embargoedUntil]).toEqual([90, r.G.turn + 5]);
  });
  test('refused, with no gold paid: a realm his crown has not met', () => {
    const r = aRealm({ unmet: true });
    expect(give(r, '1')).toEqual([
      { kind: 'an embargo names only a realm the crown has met', heroName: r.king.name, realmName: r.foe.name },
    ]);
    expect([r.realm.gold, r.foe._embargoedUntil]).toEqual([100, undefined]);
  });
  test('refused: no realm, or his own (each a king’s order of its own turn: a refused one counts, R-256)', () => {
    const theRealms = [aRealm(), aRealm(), aRealm()];
    const theKinds = ['', '0', '99'].flatMap((target, i) => {
      const r = theRealms[i];
      return r ? give(r, target).map((f) => f.kind) : [];
    });
    expect(theKinds).toEqual([
      'an embargo must name another realm',
      'an embargo must name another realm',
      'an embargo must name another realm',
    ]);
    expect(theRealms.map((r) => r.realm.gold)).toEqual([100, 100, 100]);
  });
  test('refused: a treasury that cannot pay 10g', () => {
    const r = aRealm();
    r.realm.gold = 9;
    expect(give(r, '1')).toEqual([{ kind: 'the treasury cannot pay for an embargo', heroName: r.king.name, cost: 10 }]);
    expect([r.realm.gold, r.foe._embargoedUntil]).toEqual([9, undefined]);
  });
  test('refused: a hero who is not the king, and a king of another creed', () => {
    const r = aRealm();
    expect(give(r, '1', r.hero).map((f) => f.kind)).toEqual(['only the king lays an embargo']);
    const s = aRealm({ creed: 'Good' });
    expect(give(s, '1').map((f) => f.kind)).toEqual(['only a Neutral crown lays an embargo']);
    expect([r.realm.gold, s.realm.gold]).toEqual([100, 100]);
  });
  test('once a turn (R-256): a second Embargo the same turn is refused', () => {
    const r = aRealm();
    give(r, '1');
    expect(give(r, '1').map((f) => f.kind)).toEqual([
      "the king has already given a king's order of this kind this turn",
    ]);
    expect(r.realm.gold).toBe(90);
  });
});

describe('the rule', () => {
  test('a realm is under an Embargo up to the turn it ends in, and not after', () => {
    if (!theRule) throw new Error('Embargo has no rule');
    const under = theRule.isARealmUnderAnEmbargo;
    expect([under({ _embargoedUntil: 7 }, 7), under({ _embargoedUntil: 7 }, 8), under({}, 1)]).toEqual([
      true,
      false,
      false,
    ]);
  });
  test('it cuts a fifth of the province income, rounded down', () => {
    if (!theRule) throw new Error('Embargo has no rule');
    expect([14, 15, 4, 0].map((g) => theRule.theTaxAnEmbargoCuts(g))).toEqual([2, 3, 0, 0]);
  });
});

describe('the price the Recruit Armies order charges', () => {
  const aRealmOf = (until?: number) => ({ alignment: 'Good', discoveries: [], _embargoedUntil: until });
  const aHero = { skills: {} };
  test('under an Embargo a Creature and a Monster cost double; a humanoid company costs as before', () => {
    const before = ['Great Bears', 'Cave Trolls', 'Men-at-Arms'].map((t) =>
      thePriceTheRecruitOrderChargesForACompany(aRealmOf(), aHero, t, 5),
    );
    const under = ['Great Bears', 'Cave Trolls', 'Men-at-Arms'].map((t) =>
      thePriceTheRecruitOrderChargesForACompany(aRealmOf(5), aHero, t, 5),
    );
    expect(under).toEqual([(before[0] ?? 0) * 2, (before[1] ?? 0) * 2, before[2]]);
  });
  test('the turn after it ends, the price is as before', () => {
    expect(thePriceTheRecruitOrderChargesForACompany(aRealmOf(4), aHero, 'Great Bears', 5)).toBe(
      thePriceTheRecruitOrderChargesForACompany(aRealmOf(), aHero, 'Great Bears', 5),
    );
  });
});

describe('the bots', () => {
  /** A bot world (realm 0 at war with realm 1, allied with realm 2, all met), realm 0 Neutral: what its king lays. */
  function theKingsEmbargo(opts: {
    gold: number;
    underOneUntil?: number;
    rivalsCreed?: string;
    staged?: (b: ReturnType<typeof aBotBoard>) => void;
  }) {
    const b = aBotBoard(SEED);
    Object.assign(b.must(b.G.players[0], 'realm 0'), { alignment: 'Neutral' });
    opts.staged?.(b);
    Object.assign(b.must(b.G.players[1], 'realm 1'), {
      alignment: opts.rivalsCreed ?? 'Good',
      _embargoedUntil: opts.underOneUntil,
    });
    const G = b.state();
    const input = theInputAComputerRealmPlansFrom(G, 0);
    return theEmbargoABotsKingLays(input, { isKing: true }, opts.gold)?.target ?? null;
  }
  test('a Neutral king who can pay lays it on the realm at war with his; not an ally, nor with too little gold', () => {
    expect([theKingsEmbargo({ gold: 10 }), theKingsEmbargo({ gold: 9 })]).toEqual(['1', null]);
  });
  test('not on a realm an Embargo already holds at this turn’s Early Winter', () => {
    const b = aBotBoard(SEED);
    expect(theKingsEmbargo({ gold: 50, underOneUntil: b.G.turn + 1 })).toBe(null);
  });
  /** The realm holds the middle province alone; a hero of realm `of` stands `off` provinces from it, leading `troops`
   *  companies, with a hero of realm 0 in sight of him. */
  const withAHostNear = (of: number, off: 2 | 3, troops: number) =>
    theKingsEmbargo({
      gold: 50,
      staged: (b) => {
        b.G.world.provinces.forEach((p) => {
          if (p.owner === 0) b.own(p, null);
        });
        b.own(b.X, 0);
        const two = b.must(b.ring2[0], 'a province two off');
        const within = new Set([b.X, ...b.ring1, ...b.ring2]);
        const three = b.must(
          b.ring2.flatMap((p) => b.nbrs(p)).find((p) => !within.has(p)),
          'a province three off',
        );
        const at = off === 2 ? two : three;
        b.hero({ player: of, at, troops });
        b.hero({ player: 0, at });
      },
    });
  test('not until its land is safe: no host of a realm at war with it within two provinces of any (B-50l)', () => {
    expect(withAHostNear(1, 2, 3), 'a host two provinces off').toBe(null);
    expect(withAHostNear(1, 3, 3), 'a host three off').toBe('1');
    expect(withAHostNear(1, 2, 0), 'a lone hero two off').toBe('1');
    expect(withAHostNear(2, 2, 3), "an ally's host two off").toBe('1');
  });
  /** The orders of the realm's own creed its king gives as his turn is planned: he stands in the middle province, the
   *  only land his realm holds, with the gold given; `aHostNear`: a rival's host stands two provinces from it. */
  function theKingsSignatureOrders(opts: { gold: number; aHostNear?: boolean }) {
    const b = aBotBoard(SEED);
    b.G.world.provinces.forEach((p) => {
      if (p.owner === 0) b.own(p, null);
      p['race'] = null; // no people: no Trade Pact, and no companies to raise
    });
    b.own(b.X, 0);
    b.own(b.must(b.ring1[0], 'a rival land beside it'), 1);
    Object.assign(b.must(b.G.players[0], 'realm 0'), {
      alignment: 'Neutral',
      homeProvinceId: b.X.id,
      gold: opts.gold,
    });
    b.must(b.ring1[0], 'a rival land beside it')['visitedBy'] = [0];
    const king = b.hero({ player: 0, at: b.X, king: true });
    if (opts.aHostNear) {
      const at = b.must(b.ring2[0], 'a province two off');
      b.hero({ player: 1, at, troops: 3 });
      b.hero({ player: 0, at });
    }
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    G.turnOrders = {};
    kcRng.seed(SEED);
    runBotMovement(theInputsOfTheComputerRealms(G, new Set([0])), {});
    const theKings: readonly ({ action?: string } | null | undefined)[] = G.turnOrders[String(king.id)] ?? [];
    return theKings.map((o) => String(o?.action)).filter((action) => action === 'broker' || action === 'embargo');
  }
  test('its king buys word by the Broker and lays an Embargo in one turn, a phase each, while his land is safe and he can pay for both', () => {
    expect({
      rich: theKingsSignatureOrders({ gold: 40 }),
      aRivalsHostTwoOff: theKingsSignatureOrders({ gold: 40, aHostNear: true }),
      poor: theKingsSignatureOrders({ gold: 5 }),
    }).toEqual({ rich: ['broker', 'embargo'], aRivalsHostTwoOff: ['broker'], poor: ['broker'] });
  });
});
