// Bind the Bones (B-09g item 5; R-327, R-256): an Undead realm's king's order, once a turn. Each skeletal company in the
// king's province (his own host, his realm's garrison there, the hosts of his realm's other heroes there) rises one
// quality tier, up to Crack, for 2g a company. When the treasury can't pay for all, the strongest rise first (the
// highest tier, then the stronger kind, then the king's host, the garrison, the other heroes' hosts), until the gold
// runs out. A Crack or Elite company, a living one and one in another province are passed over and cost nothing. No
// company that can rise, or no gold for one: refused, nothing paid, and the king's order not spent. A second one in a
// turn is refused (R-256); so are a king of another creed and a hero who isn't the king.
// Level 1 (unit): the shared rule on plain values, and the resolver called directly on a world the engine makes from a
// fixed seed (tests/lib/a-battle-called-directly.ts). Not lower: the rule is the resolver's writing of the companies,
// the treasury and the realm's record, which a static test can't run. Not higher: a whole turn adds nothing it reads.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { aWorld, companies, place, theTurnsContext, type Company } from '../lib/a-battle-called-directly.ts';

const SEED = 1;
// the resolver and the shared rule, or null before they are written (so each case fails on its own)
const theResolver =
  await import('../../src/engine/orders/alignment/bind-the-bones-an-undead-kings-order-to-raise-the-skeletal-companies-with-him-a-tier.ts').catch(
    () => null,
  );
const theRule =
  await import('../../src/engine/rules-on-plain-values/bind-the-bones-the-skeletal-companies-with-the-king-that-rise-strongest-first.ts').catch(
    () => null,
  );

type Facts = ({ kind: string } & Record<string, unknown>)[];

const skeletal = (type: string, quality: string, unitName: string): Company => ({
  type,
  quality,
  unitName,
  race: 'Undead',
  _isSkeletal: true,
});

/** Grimholt (realm 0, Undead unless another creed is given) with 10g; King Morth in Barrowmere, a province of his
 *  realm, leading the companies given; Captain Vesk, a hero of his realm, in another province. */
function grimholt(opts: { creed?: string; gold?: number; host?: Company[] } = {}) {
  const G = aWorld(SEED);
  G.players.forEach((realm, i) => {
    realm.alignment = i === 0 ? (opts.creed ?? 'Undead') : 'Neutral';
    Object.assign(realm, { discoveries: [], gold: 100 });
  });
  const realm = G.players[0];
  if (!realm) throw new Error('no realm 0');
  Object.assign(realm, { name: 'Grimholt', gold: opts.gold ?? 10 });
  const king = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  const barrowmere = G.world.provinces.find((p) => p.owner === 0);
  const elsewhere = G.world.provinces.find((p) => p.terrain !== 'sea' && p.id !== barrowmere?.id);
  if (!king || !hero || !barrowmere || !elsewhere) throw new Error('the world has no king, hero and two provinces');
  Object.assign(king, { name: 'King Morth', armies: opts.host ?? [] });
  Object.assign(hero, { name: 'Captain Vesk', armies: [] });
  Object.assign(barrowmere, { name: 'Barrowmere', garrisonArmies: [] });
  place(G, king, barrowmere);
  place(G, hero, elsewhere);
  return { G, realm, king, hero, barrowmere, elsewhere, tc: theTurnsContext(G, 1) };
}
type Grimholt = ReturnType<typeof grimholt>;

/** The king (or the hero given) gives Bind the Bones: the lines' facts. */
function bind(r: Grimholt, giver = r.king): Facts {
  if (!theResolver) throw new Error('Bind the Bones has no resolver');
  const before = r.tc.turnLog.length;
  theResolver.resolveBindTheBonesOrder(
    r.tc as never,
    giver as never,
    r.G.world.provinces.find((p) => p.id === giver.location) as never,
    r.G.players[0] as never,
  );
  return r.tc.turnLog.slice(before).map((l) => l['fact'] as { kind: string } & Record<string, unknown>);
}
const qualities = (cs: readonly Company[] | undefined) => (cs ?? []).map((a) => `${a.unitName} ${a.quality}`);
const givenThisTurn = (r: Grimholt) =>
  (r.realm['_theTurnEachKingsOrderWasLastGiven'] as Record<string, number> | undefined)?.['bind_bones'] === r.G.turn;

describe('the rule on plain values: the companies that rise, strongest first, while the gold lasts', () => {
  const a = (type: string, quality: string, isItSkeletal = true) => ({ type, quality, isItSkeletal });
  const rise = (cs: ReturnType<typeof a>[], gold: number) => {
    if (!theRule) throw new Error('Bind the Bones has no rule');
    const theAnswer = theRule.theCompaniesBindTheBonesRaises(cs, gold);
    return {
      rising: theAnswer.theRising.map((x) => cs.indexOf(x)),
      price: theAnswer.thePrice,
      may: theAnswer.thoseThatMayRise,
    };
  };
  test('every skeletal company below Crack, 2g each; a Crack, an Elite and a living one are passed over', () => {
    const cs = [
      a('Shieldwall Levies', 'Average'),
      a('Shieldwall Levies', 'Crack'),
      a('Shieldwall Levies', 'Elite'),
      a('Footmen', 'Green', false),
      a('Shieldwall Levies', 'Green'),
    ];
    expect(rise(cs, 50)).toEqual({ rising: [0, 4], price: 4, may: 2 });
  });
  test('the gold for one: the highest tier first, then the stronger kind, then the first named', () => {
    expect(rise([a('Shieldwall Levies', 'Average'), a('Shieldwall Levies', 'Veteran')], 3)).toEqual({
      rising: [1],
      price: 2,
      may: 2,
    });
    expect(rise([a('Shieldwall Levies', 'Average'), a('Free Lances', 'Average')], 2)).toEqual({
      rising: [1],
      price: 2,
      may: 2,
    });
    expect(rise([a('Shieldwall Levies', 'Average'), a('Shieldwall Levies', 'Average')], 2)).toEqual({
      rising: [0],
      price: 2,
      may: 2,
    });
  });
  test('no gold for one, or none that may rise: none', () => {
    expect(rise([a('Shieldwall Levies', 'Average')], 1)).toEqual({ rising: [], price: 0, may: 1 });
    expect(rise([a('Shieldwall Levies', 'Crack')], 50)).toEqual({ rising: [], price: 0, may: 0 });
  });
});

describe('resolveBindTheBonesOrder', () => {
  test('King Morth in Barrowmere with 2 Average and 1 Crack skeletal companies and a living one: the 2 rise, 4g; a line says so', () => {
    const r = grimholt({
      host: [
        skeletal('Shieldwall Levies', 'Average', 'Bone Levy 1'),
        skeletal('Shieldwall Levies', 'Crack', 'Bone Levy 2'),
        ...companies('Footmen', 1, 'Average'),
        skeletal('Shieldwall Levies', 'Average', 'Bone Levy 3'),
      ],
    });
    const facts = bind(r);
    expect(qualities(r.king.armies)).toEqual([
      'Bone Levy 1 Veteran',
      'Bone Levy 2 Crack',
      'Footmen 1 Average',
      'Bone Levy 3 Veteran',
    ]);
    expect([r.realm['gold'], givenThisTurn(r)]).toEqual([6, true]);
    expect(facts).toEqual([
      {
        kind: 'the king binds the bones',
        realm: 0,
        heroName: 'King Morth',
        provinceName: 'Barrowmere',
        theRisen: [
          { unitName: 'Bone Levy 1', quality: 'Veteran' },
          { unitName: 'Bone Levy 3', quality: 'Veteran' },
        ],
        cost: 4,
      },
    ]);
  });
  test("the garrison and another hero's host in his province rise too; a host elsewhere doesn't", () => {
    const r = grimholt({ host: [skeletal('Shieldwall Levies', 'Green', 'Bone Levy 1')] });
    r.barrowmere.garrisonArmies = [skeletal('Shieldwall Levies', 'Green', 'Bone Levy 2')];
    r.hero.armies = [skeletal('Shieldwall Levies', 'Green', 'Bone Levy 3')];
    const theOther = r.G.characters.find((c) => c.alive && c.player === 0 && !c.isKing && c.id !== r.hero.id);
    const away = [skeletal('Shieldwall Levies', 'Green', 'Bone Levy 4')];
    if (theOther) Object.assign(theOther, { armies: away });
    place(r.G, r.hero, r.barrowmere);
    if (theOther) place(r.G, theOther, r.elsewhere);
    bind(r);
    expect([
      ...qualities(r.king.armies),
      ...qualities(r.barrowmere.garrisonArmies),
      ...qualities(r.hero.armies),
    ]).toEqual(['Bone Levy 1 Average', 'Bone Levy 2 Average', 'Bone Levy 3 Average']);
    expect(qualities(away)).toEqual(['Bone Levy 4 Green']);
    expect(r.realm['gold']).toBe(4);
  });
  test('the gold for one of two: the Veteran rises to Crack first, 2g; the Average stays', () => {
    const r = grimholt({
      gold: 3,
      host: [
        skeletal('Shieldwall Levies', 'Average', 'Bone Levy 1'),
        skeletal('Shieldwall Levies', 'Veteran', 'Bone Levy 2'),
      ],
    });
    bind(r);
    expect(qualities(r.king.armies)).toEqual(['Bone Levy 1 Average', 'Bone Levy 2 Crack']);
    expect(r.realm['gold']).toBe(1);
  });
  test('refused, nothing paid and the order not spent: none that may rise, and no gold for one', () => {
    const r = grimholt({
      host: [skeletal('Shieldwall Levies', 'Crack', 'Bone Levy 1'), ...companies('Footmen', 1, 'Green')],
    });
    expect(bind(r)).toEqual([{ kind: 'no skeletal company with the king can rise', heroName: 'King Morth' }]);
    expect([r.realm['gold'], givenThisTurn(r), qualities(r.king.armies)]).toEqual([
      10,
      false,
      ['Bone Levy 1 Crack', 'Footmen 1 Green'],
    ]);
    const s = grimholt({ gold: 1, host: [skeletal('Shieldwall Levies', 'Average', 'Bone Levy 1')] });
    expect(bind(s)).toEqual([{ kind: 'the treasury cannot pay to bind the bones', heroName: 'King Morth', cost: 2 }]);
    expect([s.realm['gold'], givenThisTurn(s), qualities(s.king.armies)]).toEqual([1, false, ['Bone Levy 1 Average']]);
  });
  test('once a turn (R-256): a second Bind the Bones the same turn is refused', () => {
    const r = grimholt({ host: [skeletal('Shieldwall Levies', 'Green', 'Bone Levy 1')] });
    bind(r);
    expect(bind(r).map((f) => f.kind)).toEqual(["the king has already given a king's order of this kind this turn"]);
    expect([r.realm['gold'], qualities(r.king.armies)]).toEqual([8, ['Bone Levy 1 Average']]);
  });
  test('refused: a hero who is not the king, and a king of another creed', () => {
    const r = grimholt({ host: [skeletal('Shieldwall Levies', 'Green', 'Bone Levy 1')] });
    r.hero.armies = [skeletal('Shieldwall Levies', 'Green', 'Bone Levy 2')];
    expect(bind(r, r.hero)).toEqual([{ kind: 'only the king binds the bones', heroName: 'Captain Vesk' }]);
    const s = grimholt({ creed: 'Evil', host: [skeletal('Shieldwall Levies', 'Green', 'Bone Levy 1')] });
    expect(bind(s)).toEqual([{ kind: 'only an Undead crown binds the bones', heroName: 'King Morth' }]);
    expect([r.realm['gold'], s.realm['gold'], qualities(s.king.armies)]).toEqual([10, 10, ['Bone Levy 1 Green']]);
  });
});
