// Trade Pact on unclaimed land (R-398): a Neutral realm's hero's order, any hero's, the king's too. He buys
// the province no realm holds that he stands in, if its people are humanoid (Human, Elven, Dwarven or Orcish), for 2g
// for each point of its tax, paid at once. No battle is fought. Its chieftain (the neutral guard) becomes a wandering
// hero there; his companies become mercenary bands there (a skeletal company never does, R-215); leaderless defenders
// the same. Refused with a line, the world and the treasury as they were: a realm of another creed, a province a realm
// holds, the sea, a province of creatures or monsters, a treasury short of the price. No limit but gold (R-398): a
// second pact the same turn is made as the first.
// Level 1 (unit): the resolver called directly on a world the engine makes from a fixed seed
// (tests/lib/a-battle-called-directly.ts). Not lower: the order writes the world, the bands and the treasury. No dice.
// Every realm's alignment is staged (KD-691).
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { aWorld, place, theTurnsContext } from '../lib/a-battle-called-directly.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
// the resolver, or null before it is written (so each case fails on its own)
const theResolver =
  await import('../../src/engine/orders/alignment/trade-pact-a-neutral-heros-order-to-buy-the-province-he-stands-in.ts').catch(
    () => null,
  );

type Facts = ({ kind: string } & Record<string, unknown>)[];

/** Brackmoor (realm 0, Neutral unless another creed is given; the others Good), 30g; Envoy Hale, its hero; Ashvale
 *  (no realm's, Human, tax 4, held by the chieftain Old Roff and three companies, one of them skeletal); Fenmark (no
 *  realm's, Dwarven, tax 3, two leaderless companies); Hollowmere's province (realm 1's, Human). */
const brackmoor = (creed = 'Neutral') => {
  const G = aWorld(SEED);
  G.players.forEach((realm, i) => {
    realm.alignment = i === 0 ? creed : 'Good';
  });
  const realm = G.players[0];
  const hale = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  // two provinces of a people, each made with its chieftain (R-521: the wild's land has none)
  const chieftainOf = (id: number | undefined) =>
    G.characters.find((c) => c.alive && c['_isNeutralGuard'] === true && c.location === id);
  const [ashvale, fenmark] = G.world.provinces.filter(
    (p) => p.owner === null && p.terrain !== 'sea' && chieftainOf(p.id),
  );
  const roff = chieftainOf(ashvale?.id);
  const hollowmeres = G.world.provinces.find((p) => p.owner === 1 && p.terrain !== 'sea');
  const sea = G.world.provinces.find((p) => p.terrain === 'sea');
  if (!realm || !hale || !ashvale || !fenmark || !roff || !hollowmeres || !sea)
    throw new Error('the world lacks a realm 0, its hero, two guarded unheld provinces, one of realm 1, or a sea');
  Object.assign(realm, { name: 'Brackmoor', gold: 30 });
  Object.assign(hale, { name: 'Envoy Hale', armies: [] });
  Object.assign(ashvale, { name: 'Ashvale', race: 'Human', tax: 4 });
  const roffsCompanies = [
    { type: 'Spearmen', quality: 'Veteran', unitName: 'Roff’s Spears' },
    { type: 'Archers', quality: 'Green', unitName: 'Roff’s Bows' },
    { type: 'Skeletons', quality: 'Green', unitName: 'Roff’s Bones', _isSkeletal: true },
  ];
  Object.assign(roff, { name: 'Old Roff', armies: roffsCompanies });
  Object.assign(ashvale, { neutralDefenders: [...roffsCompanies], npcArmies: 3 });
  // Fenmark's chieftain fell: two companies hold it with no one at their head
  for (const c of G.characters) if (c['_isNeutralGuard'] === true && c.location === fenmark.id) c.alive = false;
  Object.assign(fenmark, {
    name: 'Fenmark',
    race: 'Dwarven',
    tax: 3,
    neutralDefenders: [
      { type: 'Axemen', quality: 'Veteran', unitName: 'Fen Axes' },
      { type: 'Crossbowmen', quality: 'Green', unitName: 'Fen Bolts' },
    ],
    npcArmies: 2,
    _leaderlessDefenders: true,
  });
  Object.assign(hollowmeres, { race: 'Human', tax: 4 });
  // no band stands in Ashvale or Fenmark before the pact (a new world starts with some: R-498)
  G.mercenaries = (G.mercenaries ?? []).filter((m) => m.location !== ashvale.id && m.location !== fenmark.id);
  place(G, hale, ashvale);
  return { G, realm, hale, ashvale, fenmark, roff, hollowmeres, sea, tc: theTurnsContext(G, 1) };
};
type Brackmoor = ReturnType<typeof brackmoor>;
const pact = (r: Brackmoor, where: Brackmoor['ashvale']): Facts => {
  if (!theResolver) throw new Error('Trade Pact has no resolver');
  place(r.G, r.hale, where);
  const before = r.tc.turnLog.length;
  theResolver.resolveTradePactOrder(r.tc as never, r.hale as never, '', where as never, r.realm as never);
  return r.tc.turnLog.slice(before).map((l) => l['fact'] as { kind: string } & Record<string, unknown>);
};
const theBandsAt = (r: Brackmoor, where: Brackmoor['ashvale']) =>
  (r.G.mercenaries ?? []).filter((m) => m.location === where.id).map((m) => [m.unitName, m.type, m.quality]);

describe('the order: a Neutral hero buys the unclaimed humanoid province he stands in, at 2g a point of tax', () => {
  test('Envoy Hale buys Ashvale (tax 4) for 8g: it is Brackmoor’s, Old Roff wanders there, his living companies are bands there', () => {
    const r = brackmoor();
    const facts = pact(r, r.ashvale);
    expect({
      facts: facts.map((f) => [f.kind, f['provinceName'], f['cost'], f['guardName']]),
      gold: r.realm['gold'],
      owner: r.ashvale.owner,
      itsList: r.realm.provinces.includes(r.ashvale.id),
      roff: [r.roff.alive, r.roff.player, r.roff['_isNeutralGuard'], r.roff.name, r.roff.location, r.roff.armies],
      bands: theBandsAt(r, r.ashvale),
      defenders: [r.ashvale.neutralDefenders, r.ashvale['npcArmies']],
    }).toEqual({
      facts: [['a hero makes a trade pact', 'Ashvale', 8, 'Old Roff']],
      gold: 22,
      owner: 0,
      itsList: true,
      roff: [true, null, false, 'Old Roff (wandering)', r.ashvale.id, []],
      bands: [
        ['Roff’s Spears', 'Spearmen', 'Veteran'],
        ['Roff’s Bows', 'Archers', 'Green'],
      ],
      defenders: [[], 0],
    });
  });
  test('and the same turn buys Fenmark (tax 3, Dwarven) for 6g: its two leaderless companies are bands there (R-398)', () => {
    const r = brackmoor();
    pact(r, r.ashvale);
    const facts = pact(r, r.fenmark);
    expect({
      facts: facts.map((f) => [f.kind, f['cost'], f['guardName']]),
      gold: r.realm['gold'],
      owner: r.fenmark.owner,
      bands: theBandsAt(r, r.fenmark),
      leaderless: r.fenmark['_leaderlessDefenders'],
    }).toEqual({
      facts: [['a hero makes a trade pact', 6, null]],
      gold: 16,
      owner: 0,
      bands: [
        ['Fen Axes', 'Axemen', 'Veteran'],
        ['Fen Bolts', 'Crossbowmen', 'Green'],
      ],
      leaderless: undefined,
    });
  });
  test('the king may make one too', () => {
    const r = brackmoor();
    const king = r.G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
    if (!king || !theResolver) throw new Error('no king, or no resolver');
    place(r.G, king, r.ashvale);
    theResolver.resolveTradePactOrder(r.tc as never, king as never, '', r.ashvale as never, r.realm as never);
    expect([r.ashvale.owner, r.realm['gold']]).toEqual([0, 22]);
  });
});

describe('refused with a line, the world and the treasury as they were', () => {
  test.for([
    ['a realm of another creed', 'only a Neutral realm makes a trade pact', (r: Brackmoor) => r, 'Good'],
    [
      'Hollowmere’s home province (R-397: held land is item 3’s)',
      'a trade pact buys no realm’s home province',
      (r: Brackmoor) => ({ ...r, ashvale: r.hollowmeres }),
      'Neutral',
    ],
    ['the sea', 'a trade pact buys only humanoid land', (r: Brackmoor) => ({ ...r, ashvale: r.sea }), 'Neutral'],
    [
      'a province of creatures',
      'a trade pact buys only humanoid land',
      (r: Brackmoor) => {
        r.ashvale['race'] = 'Primal:Wolves';
        return r;
      },
      'Neutral',
    ],
    [
      'a treasury of 7g for 8g',
      'the treasury cannot pay for a trade pact',
      (r: Brackmoor) => {
        r.realm['gold'] = 7;
        return r;
      },
      'Neutral',
    ],
  ] as const)('%s', ([, kind, set, creed]) => {
    const r = set(brackmoor(creed));
    const goldBefore = r.realm['gold'];
    const ownerBefore = r.ashvale.owner;
    const facts = pact(r, r.ashvale);
    expect({
      kinds: facts.map((f) => f.kind),
      gold: r.realm['gold'],
      owner: r.ashvale.owner,
      bands: theBandsAt(r, r.ashvale),
      roff: r.roff['_isNeutralGuard'],
    }).toEqual({ kinds: [kind], gold: goldBefore, owner: ownerBefore, bands: [], roff: true });
  });
});
