// Trade Pact on another realm's land (B-09l item 3; R-395, R-396, R-397): the same order, on a humanoid province another
// realm holds, any realm, allies too, at war, at peace or allied (R-395), with none of that realm's companies standing
// in it (no garrison, no host of its heroes; a lone hero of it stops nothing). It costs 3g for each point of its tax; the
// realm that held it gets half, rounded down (R-396), and both realms read a line; the province is captured as a march
// takes it (setProvinceOwner). No war starts and no alliance breaks (R-395). Never a realm's home province (R-397).
// Refused with a line, the world and both treasuries as they were: a garrison there, a host of the holder's there, a
// home province, his own realm's province, a treasury short of the price. The review of B-09l: the seller reads the
// pact's line alone (no capture's line), the pact meets the two realms (R-046), and a province where a battle is
// unresolved is refused.
// Level 1 (unit): the resolver called directly on a world the engine makes from a fixed seed
// (tests/lib/a-battle-called-directly.ts). Not lower: the order writes the world and two treasuries. No dice. Every
// realm's alignment is staged (KD-691).
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { aWorld, place, theTurnsContext } from '../lib/a-battle-called-directly.ts';
import { resolveTradePactOrder } from '../../src/engine/orders/alignment/trade-pact-a-neutral-heros-order-to-buy-the-province-he-stands-in.ts';
import { homeProvinceIdFor } from '../../src/engine/grand-design.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

type Facts = ({ kind: string } & Record<string, unknown>)[];

/** Brackmoor (realm 0, Neutral), 30g, and Envoy Hale, its hero; Hollowmere (realm 1, Good), 10g, and Wyncote, one of
 *  its provinces that is not its home, taken from unheld land (Human, tax 5, no garrison, no hero there); Brackmoor's own province. */
const brackmoor = () => {
  const G = aWorld(SEED);
  G.players.forEach((realm, i) => {
    realm.alignment = i === 0 ? 'Neutral' : 'Good';
  });
  const [realm, hollowmere] = G.players;
  const hale = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  const wyncote = G.world.provinces.find((p) => p.owner === null && p.terrain !== 'sea');
  const hollowmeresHome = G.world.provinces.find((p) => p.id === homeProvinceIdFor(G as never, 1));
  const brackmoorsOwn = G.world.provinces.find((p) => p.owner === 0 && p.terrain !== 'sea');
  const hollowmeresHero = G.characters.find((c) => c.alive && c.player === 1 && !c.isKing);
  if (!realm || !hollowmere || !hale || !wyncote || !hollowmeresHome || !brackmoorsOwn || !hollowmeresHero)
    throw new Error('the world lacks two realms, their heroes, an unheld province to give realm 1, or one of realm 0');
  Object.assign(realm, { name: 'Brackmoor', gold: 30 });
  Object.assign(hollowmere, { name: 'Hollowmere', gold: 10 });
  Object.assign(hale, { name: 'Envoy Hale', armies: [] });
  Object.assign(hollowmeresHero, { name: 'Ser Aldo', armies: [] });
  // Wyncote was unheld land: Hollowmere took it, and its chieftain and companies are gone
  for (const c of G.characters) if (c['_isNeutralGuard'] === true && c.location === wyncote.id) c.alive = false;
  Object.assign(wyncote, {
    name: 'Wyncote',
    owner: 1,
    race: 'Human',
    tax: 5,
    garrisonArmies: [],
    neutralDefenders: [],
    npcArmies: 0,
  });
  hollowmere.provinces.push(wyncote.id);
  Object.assign(hollowmeresHome, { race: 'Human', garrisonArmies: [] });
  Object.assign(brackmoorsOwn, { race: 'Human' });
  for (const c of G.characters)
    if (c.alive && c.player === 1 && c.location === wyncote.id) place(G, c, hollowmeresHome);
  place(G, hale, wyncote);
  return {
    G,
    realm,
    hollowmere,
    hale,
    wyncote,
    hollowmeresHome,
    brackmoorsOwn,
    hollowmeresHero,
    tc: theTurnsContext(G, 1),
  };
};
type Brackmoor = ReturnType<typeof brackmoor>;
const pact = (r: Brackmoor, where: Brackmoor['wyncote']) => {
  place(r.G, r.hale, where);
  const before = r.tc.turnLog.length;
  resolveTradePactOrder(r.tc as never, r.hale as never, '', where as never, r.realm as never);
  return r.tc.turnLog.slice(before) as ({ fact: Facts[number]; audience?: unknown } & Record<string, unknown>)[];
};
const theRelation = (r: Brackmoor) => JSON.stringify(r.G.relations);

describe('a Neutral hero buys another realm’s humanoid province none of its companies hold, at 3g a point of tax', () => {
  test('Envoy Hale buys Wyncote (tax 5) for 15g: Hollowmere gets 7g (half, rounded down), and both realms read a line', () => {
    const r = brackmoor();
    // the two realms have not met: the pact meets them (R-046: its line names no unmet realm)
    Object.assign(r.realm, { _encountered: [] });
    Object.assign(r.hollowmere, { _encountered: [] });
    const relationsBefore = theRelation(r);
    const lines = pact(r, r.wyncote);
    const thePact = lines.find((l) => l.fact.kind === 'a hero makes a trade pact');
    expect({
      fact: thePact ? [thePact.fact['cost'], thePact.fact['seller'], thePact.fact['sellersShare']] : null,
      told: lines.some(
        (l) =>
          l.fact.kind === 'a realm is told a province has been captured from it' &&
          l.fact['provinceName'] === 'Wyncote',
      ),
      gold: [r.realm['gold'], r.hollowmere['gold']],
      owner: r.wyncote.owner,
      lists: [r.realm.provinces.includes(r.wyncote.id), r.hollowmere.provinces.includes(r.wyncote.id)],
      relations: theRelation(r) === relationsBefore,
      met: [r.realm['_encountered'], r.hollowmere['_encountered']],
    }).toEqual({
      fact: [15, 1, 7],
      // the seller reads the pact's line alone, not also a capture's (B-09l review)
      told: false,
      gold: [15, 17],
      owner: 0,
      lists: [true, false],
      relations: true,
      met: [[1], [0]],
    });
  });
  test('an ally’s province too (R-395): the alliance stands', () => {
    const r = brackmoor();
    r.G.relations = { ...r.G.relations, '0-1': 'allied' };
    pact(r, r.wyncote);
    expect([r.wyncote.owner, r.G.relations['0-1']]).toEqual([0, 'allied']);
  });
  test('a lone hero of Hollowmere’s standing there stops nothing', () => {
    const r = brackmoor();
    place(r.G, r.hollowmeresHero, r.wyncote);
    pact(r, r.wyncote);
    expect(r.wyncote.owner).toBe(0);
  });
});

describe('refused with a line, the world and both treasuries as they were', () => {
  test.for([
    [
      'a Hollowmere garrison there',
      'a trade pact buys no land its holder’s companies stand in',
      (r: Brackmoor) => {
        r.wyncote.garrisonArmies = [{ type: 'Spearmen', quality: 'Green', unitName: 'Wyncote Watch' }];
        return r.wyncote;
      },
    ],
    [
      'a Hollowmere host there',
      'a trade pact buys no land its holder’s companies stand in',
      (r: Brackmoor) => {
        r.hollowmeresHero.armies = [{ type: 'Spearmen', quality: 'Green', unitName: 'Aldo’s Spears' }];
        place(r.G, r.hollowmeresHero, r.wyncote);
        return r.wyncote;
      },
    ],
    [
      'Hollowmere’s home province (R-397)',
      'a trade pact buys no realm’s home province',
      (r: Brackmoor) => r.hollowmeresHome,
    ],
    [
      'a battle there unresolved (B-09l review)',
      'a trade pact buys no land where a battle is unresolved',
      (r: Brackmoor) => {
        r.wyncote['_battleUnresolved'] = true;
        return r.wyncote;
      },
    ],
    ['his own realm’s province', 'a trade pact buys no land of his own realm', (r: Brackmoor) => r.brackmoorsOwn],
    [
      'a treasury of 14g for 15g',
      'the treasury cannot pay for a trade pact',
      (r: Brackmoor) => {
        r.realm['gold'] = 14;
        return r.wyncote;
      },
    ],
  ] as const)('%s', ([, kind, where]) => {
    const r = brackmoor();
    const theProvince = where(r);
    const before = [r.realm['gold'], r.hollowmere['gold'], theProvince.owner];
    const lines = pact(r, theProvince);
    expect({
      kinds: lines.map((l) => l.fact.kind),
      after: [r.realm['gold'], r.hollowmere['gold'], theProvince.owner],
    }).toEqual({ kinds: [kind], after: before });
  });
});
