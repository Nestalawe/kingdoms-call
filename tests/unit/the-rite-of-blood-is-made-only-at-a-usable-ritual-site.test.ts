// The Rite of Blood (the Blood Offering in the code; the Rite of Blood in what players read) at a usable ritual site
// (R-376 to R-378): a hero of a Pagan realm makes it only while his realm's rites are open, at a woken site sacred to
// his realm or an ally, in a province a realm holds. Another realm's company there doesn't stop it (that is the Wild
// Hunt's check alone). Each refusal leaves the host and the province's rite as they were; the line players read names
// it the Rite of Blood.
// Staged on a world the engine makes from a fixed seed (tests/lib/a-battle-called-directly.ts): Hollowmere (realm 0,
// Pagan) holds the Grey Ring with a ritual site; Seer Wenna stands there with four companies of Spearmen, marks the two
// first to give and the two last to raise. No dice.
// Level 1 (unit): the resolver called directly and the line's words. Not lower: the rite writes the host and the
// province. Not higher: a whole turn adds nothing the rite reads.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { aWorld, companies, own, place, theTurnsContext } from '../lib/a-battle-called-directly.ts';
import { resolvePerformRiteOrder } from '../../src/engine/orders/alignment/perform-rite-a-pagan-heros-rite-of-the-wild-hunt-or-blood-offering.ts';
import { theWordsOfTheExploreAndSearchOrdersLine } from '../../src/views/prose/the-words-of-the-explore-and-search-orders-lines.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface ALine {
  readonly fact: { kind: string } & Record<string, unknown>;
}
/** A ritual site as world creation places one, woken for the realm `sacredTo` names (none: not woken). */
const aRitualSite = (name: string, sacredTo?: number) => ({
  name,
  ritualSite: true,
  monster: null,
  discovered: true,
  discoveredBy: [0, 1],
  cleared: false,
  treasure: 0,
  ...(sacredTo === undefined ? {} : { sacredTo }),
});

/** Hollowmere (realm 0, Pagan); realm 1 of the creed given; Seer Wenna in the Grey Ring, Hollowmere's, with four
 *  Average Spearmen, its site woken for the realm `sacredTo` names (none: not woken); no other ritual site. */
const hollowmere = (o: { sacredTo?: number; theOther?: string } = { sacredTo: 0 }) => {
  const G = aWorld(SEED);
  const [realm, other] = G.players;
  const wenna = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  const greyRing = G.world.provinces.find((p) => p.owner === 0);
  const elsewhere = G.world.provinces.find((p) => p.owner !== 0 && p.terrain !== 'sea');
  if (!realm || !other || !wenna || !greyRing || !elsewhere) throw new Error('could not stage Hollowmere');
  realm.alignment = 'Pagan';
  other.alignment = o.theOther ?? 'Good';
  Object.assign(realm, { name: 'Hollowmere', discoveries: [] });
  for (const p of G.world.provinces) {
    const q: { id?: unknown; features?: { ritualSite?: boolean }[] } = p;
    q.features = (q.features ?? []).filter((f) => !f.ritualSite);
  }
  own(G, greyRing, 0);
  Object.assign(greyRing, { name: 'the Grey Ring', features: [aRitualSite('Circle of the Old Gods', o.sacredTo)] });
  Object.assign(wenna, { name: 'Seer Wenna', armies: companies('Spearmen', 4, 'Average'), skills: {} });
  place(G, wenna, greyRing);
  return { G, realm, other, wenna, greyRing, elsewhere, tc: theTurnsContext(G, 1) };
};
type Hollowmere = ReturnType<typeof hollowmere>;

/** Wenna's Rite of Blood (two given, two raised): its lines' kinds, her host's qualities, and whether the province's
 *  rite is spent. */
const offer = (r: Hollowmere) => {
  const before = r.tc.turnLog.length;
  resolvePerformRiteOrder(
    r.tc as never,
    r.wenna as never,
    1,
    'Blood Offering',
    'S:0,1|E:2,3',
    r.greyRing as never,
    r.realm as never,
  );
  const lines = r.tc.turnLog.slice(before) as unknown as ALine[];
  return {
    kinds: lines.map((l) => l.fact.kind),
    host: (r.wenna.armies ?? []).map((a) => a.quality),
    riteSpent: r.greyRing['_riteTurn'] === r.G.turn,
    lines,
  };
};
const NOTHING_CHANGED = ['Average', 'Average', 'Average', 'Average'];

describe('the Rite of Blood at a woken ritual site sacred to Hollowmere (R-376)', () => {
  test('two given, two raised two tiers, the province’s rite spent', () => {
    const r = hollowmere();
    expect(offer(r)).toMatchObject({
      kinds: ['a hero makes a Blood Offering'],
      host: ['Crack', 'Crack'], // Average, two tiers up
      riteSpent: true,
    });
  });
  test('its line names it the Rite of Blood', () => {
    const r = hollowmere();
    const [line] = offer(r).lines;
    if (!line) throw new Error('no line');
    const words = theWordsOfTheExploreAndSearchOrdersLine(line.fact as never);
    expect([words.includes('the Rite of Blood'), words.includes('Blood Offering')]).toEqual([true, false]);
  });
  test("with Brackmoor's host in the Grey Ring: allowed (only the Wild Hunt is stopped)", () => {
    const r = hollowmere();
    const holt = r.G.characters.find((c) => c.alive && c.player === 1);
    if (!holt) throw new Error('could not stage: no hero of realm 1');
    holt.armies = companies('Spearmen', 1, 'Average');
    place(r.G, holt, r.greyRing);
    expect(offer(r).kinds).toEqual(['a hero makes a Blood Offering']);
  });
});

describe('refused, nothing changed (R-376 to R-378)', () => {
  const refused = (r: Hollowmere) => {
    const o = offer(r);
    return [...o.kinds, o.host.join() === NOTHING_CHANGED.join() && !o.riteSpent];
  };
  test('an unwoken site, while one is sacred to Hollowmere elsewhere', () => {
    const r = hollowmere({});
    Object.assign(r.elsewhere, { features: [aRitualSite('Blood Altar', 0)] });
    expect(refused(r)).toEqual(['a hero cannot perform a rite at a ritual site not woken', true]);
  });
  test('Hollowmere with no woken site of its own, at an ally’s', () => {
    const r = hollowmere({ sacredTo: 1, theOther: 'Pagan' });
    r.G.relations = { ...r.G.relations, '0-1': 'allied' };
    expect(refused(r)).toEqual(['the rites are not open to a realm with no woken ritual site', true]);
  });
  test('a site sacred to Stonecrag, not an ally', () => {
    const r = hollowmere({ sacredTo: 1, theOther: 'Pagan' });
    Object.assign(r.elsewhere, { features: [aRitualSite('Blood Altar', 0)] });
    expect(refused(r)).toEqual(['a hero cannot perform a rite at a ritual site sacred to a realm not his ally', true]);
  });
  test('a province no realm holds', () => {
    const r = hollowmere();
    own(r.G, r.greyRing, null);
    Object.assign(r.greyRing, { features: [aRitualSite('Circle of the Old Gods', 0)] });
    expect(refused(r)).toEqual(['a hero cannot perform a rite in a province no realm holds', true]);
  });
});
