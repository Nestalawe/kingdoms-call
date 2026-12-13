// Grow the Wild (B-09i item 11; R-363, R-364): a Druidic realm's hero's order, any hero's, the king's too. For 5g, a
// hero whose Druid counts 3 or more (R-356: a trained Druid 2 counts 3 in a Druidic realm) turns the plains or desert
// province of his realm he stands in into forest or jungle, as the order names, for good. Only the ground changes. A
// province under a Flood is grown beneath the water, and the turn's end gives back the new ground; a parted sea is
// sea beneath, and is refused. Home of the Wild then holds there.
// Level 1 (unit): the resolver called directly on a world the engine makes from a fixed seed
// (tests/lib/a-battle-called-directly.ts), and Home of the Wild's factor on the grown province. Not lower: the order
// writes the world and the treasury. No dice.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { aWorld, own, place, theTurnsContext } from '../lib/a-battle-called-directly.ts';
import { A_REALMS_ALIGNMENT_STRENGTHENS_A_SIDES_WHOLE_FORCE } from '../../src/engine/rules/alignment-abilities/the-other-battle-factors-of-a-realms-alignment.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
// the resolver, or null before it is written (so each case fails on its own)
const theResolver =
  await import('../../src/engine/orders/alignment/grow-the-wild-a-druidic-heros-order-to-turn-plains-or-desert-into-forest-or-jungle.ts').catch(
    () => null,
  );

type Facts = ({ kind: string } & Record<string, unknown>)[];

/** Thornwood (realm 0, Druidic unless another creed is given), 20g; Warden Fenn, trained Druid 2, in Fernholm
 *  (plains, Thornwood's); Greywood (forest, Thornwood's); Saltflat (desert, Thornwood's); Brackmoor's plains. */
const thornwood = (creed = 'Druidic') => {
  const G = aWorld(SEED);
  G.players.forEach((realm, i) => {
    realm.alignment = i === 0 ? creed : 'Good';
  });
  const realm = G.players[0];
  const fenn = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  const home = G.world.provinces.find((p) => p.owner === 0);
  const unheld = G.world.provinces.filter((p) => p.owner === null && p.terrain !== 'sea').slice(0, 2);
  for (const p of unheld) own(G, p, 0);
  const land = [home, ...unheld];
  const brackmoors = G.world.provinces.find((p) => p.owner === 1 && p.terrain !== 'sea');
  const [fernholm, greywood, saltflat] = land;
  if (!realm || !fenn || !fernholm || !greywood || !saltflat || !brackmoors)
    throw new Error('the world has no realm 0, hero, three provinces of realm 0 and one of realm 1');
  Object.assign(realm, { name: 'Thornwood', gold: 20 });
  Object.assign(fenn, { name: 'Warden Fenn', skills: { ...fenn.skills, druid: 2 } });
  Object.assign(fernholm, { name: 'Fernholm', terrain: 'plain' });
  Object.assign(greywood, { name: 'Greywood', terrain: 'forest' });
  Object.assign(saltflat, { name: 'Saltflat', terrain: 'desert' });
  Object.assign(brackmoors, { terrain: 'plain' });
  place(G, fenn, fernholm);
  return { G, realm, fenn, fernholm, greywood, saltflat, brackmoors, tc: theTurnsContext(G, 1) };
};
type Thornwood = ReturnType<typeof thornwood>;
const grow = (r: Thornwood, ground: string, where = r.fernholm): Facts => {
  if (!theResolver) throw new Error('Grow the Wild has no resolver');
  place(r.G, r.fenn, where);
  const before = r.tc.turnLog.length;
  theResolver.resolveGrowTheWildOrder(r.tc as never, r.fenn as never, ground, where as never, r.realm as never);
  return r.tc.turnLog.slice(before).map((l) => l['fact'] as { kind: string } & Record<string, unknown>);
};

describe('the order: a Druidic hero grows the plains or desert of his realm he stands in, for 5g', () => {
  test('Warden Fenn (trained Druid 2, counts 3) grows Fernholm into forest for 5g, and Saltflat into jungle', () => {
    const r = thornwood();
    const first = grow(r, 'forest');
    const second = grow(r, 'jungle', r.saltflat);
    expect([
      first.map((f) => [f.kind, f['ground'], f['cost']]),
      second.map((f) => [f.kind, f['ground']]),
      r.fernholm.terrain,
      r.saltflat.terrain,
      r.realm['gold'],
    ]).toEqual([
      [['a hero grows the wild', 'forest', 5]],
      [['a hero grows the wild', 'jungle']],
      'forest',
      'jungle',
      10,
    ]);
  });
  test('refused, the ground and the treasury as they were: Greywood (forest already), Brackmoor’s land, at Druid 1 (counts 2), with 4g, a ground that is neither forest nor jungle, and a realm of another creed', () => {
    const refusals = (set: (r: Thornwood) => void, ground: string, where: (r: Thornwood) => Thornwood['fernholm']) => {
      const r = thornwood();
      set(r);
      const gold = r.realm['gold'];
      const place = where(r);
      const terrain = place.terrain;
      return [...grow(r, ground, place).map((f) => f.kind), place.terrain === terrain, r.realm['gold'] === gold];
    };
    const none = () => undefined;
    expect([
      refusals(none, 'jungle', (r) => r.greywood),
      refusals(none, 'forest', (r) => r.brackmoors),
      refusals(
        (r) => Object.assign(r.fenn, { skills: { ...r.fenn.skills, druid: 1 } }),
        'forest',
        (r) => r.fernholm,
      ),
      refusals(
        (r) => Object.assign(r.realm, { gold: 4 }),
        'forest',
        (r) => r.fernholm,
      ),
      refusals(none, 'mountain', (r) => r.fernholm),
      (() => {
        const r = thornwood('Good');
        return grow(r, 'forest').map((f) => f.kind);
      })(),
    ]).toEqual([
      ['only plains or desert grow wild', true, true],
      ['only land of the realm grows wild', true, true],
      ['a hero lacks the Druid to grow the wild', true, true],
      ['the treasury cannot pay to grow the wild', true, true],
      ['the wild grows forest or jungle', true, true],
      ['only a Druidic realm grows the wild'],
    ]);
  });
  test('under a Flood, Fernholm is grown beneath the water: the turn’s end gives back forest; a parted sea is sea beneath, and refused', () => {
    const flooded = thornwood();
    Object.assign(flooded.fernholm, { terrain: 'sea', _flood: { orig: 'plain', turn: 1 } });
    const parted = thornwood();
    Object.assign(parted.fernholm, { terrain: 'plain', _partSea: { orig: 'sea', turn: 1, blockFleetsFromPhase: 2 } });
    expect([
      grow(flooded, 'forest').map((f) => f.kind),
      flooded.fernholm.terrain,
      flooded.fernholm['_flood'],
      grow(parted, 'forest').map((f) => f.kind),
      parted.fernholm.terrain,
    ]).toEqual([
      ['a hero grows the wild'],
      'sea',
      { orig: 'forest', turn: 1 },
      ['only plains or desert grow wild'],
      'plain',
    ]);
  });
  test('flooded, then parted: the dry ground is the turn’s alone, and the land beneath grows, which the turn’s end gives back', () => {
    const r = thornwood();
    Object.assign(r.fernholm, { terrain: 'plain', _partSea: { orig: 'plain', turn: 1, blockFleetsFromPhase: 2 } });
    expect([grow(r, 'jungle').map((f) => f.kind), r.fernholm.terrain, r.fernholm['_partSea']]).toEqual([
      ['a hero grows the wild'],
      'plain',
      { orig: 'jungle', turn: 1, blockFleetsFromPhase: 2 },
    ]);
  });
  test('Home of the Wild then holds in Fernholm: every company of a Druidic side fights ×1.5 there', () => {
    const r = thornwood();
    const factor = A_REALMS_ALIGNMENT_STRENGTHENS_A_SIDES_WHOLE_FORCE['home-of-the-wild'];
    const before = factor({ theProvince: r.fernholm } as never);
    grow(r, 'forest');
    expect([before, factor({ theProvince: r.fernholm } as never)]).toEqual([null, 1.5]);
  });
});
