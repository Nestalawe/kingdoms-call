// The Wild Hunt at a usable ritual site (R-376 to R-379, R-214, R-239). A hero of a Pagan realm
// binds two beasts at a woken ritual site sacred to his realm or to an allied Pagan realm (R-376), only while at least
// one woken site is sacred to his realm (R-377), in a province a realm holds with no company there of a realm neither
// his own nor allied (R-378; an ally's garrison or host doesn't stop it). The
// beasts come from the site's own province if it is wild, or from a wild province next to it, the one the order names
// (R-379), never from blighted land (R-550). Each refusal leaves the treasury, the host and the province's rite as they were. The beasts lose nothing to
// a Druid shortfall (R-214), and their commander's mastery still counts from their own need (R-239).
// Staged on a world the engine makes from a fixed seed (tests/lib/a-battle-called-directly.ts): Hollowmere (realm 0,
// Pagan) holds the Grey Ring, a plains province of folk with a ritual site; one land neighbour, Elder Howe, is wild
// (Great Bears), another, Cragmaw, wild too (Cave Trolls), the rest not; realm 1 (Stonecrag, Pagan; or Brackmoor, Good)
// as each case needs. Huntsman Odo stands in the Grey Ring. No dice but the beasts' names.
// Level 1 (unit): the resolver called directly, the rules on plain values, and the Druid check on plain companies. Not
// lower: the rite writes the host, the treasury and the province. Not higher: a whole turn adds nothing the rite reads.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { aWorld, companies, own, place, theTurnsContext } from '../lib/a-battle-called-directly.ts';
import { getNeighborsP } from '../../src/engine/world/map-helpers.ts';
import { druIdPenaltyMult } from '../../src/engine/world/tables.ts';
import { wildHuntPrice } from '../../src/engine/items/tiers-and-hoards.ts';
import {
  druidLevelALeaderNeeds,
  druidMasteryGainOver,
} from '../../src/engine/rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { layBlight } from '../../src/engine/world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { theWordsOfTheExploreAndSearchOrdersLine } from '../../src/views/prose/the-words-of-the-explore-and-search-orders-lines.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { buildTurnReport } from '../../src/views/turn-report.ts';
import { resolvePerformRiteOrder } from '../../src/engine/orders/alignment/perform-rite-a-pagan-heros-rite-of-the-wild-hunt-or-blood-offering.ts';

// the rules on plain values the rite and the order form ask
const theRules =
  await import('../../src/engine/rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts');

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

/** Hollowmere (realm 0, Pagan), 30g; realm 1 of the creed given; Huntsman Odo in the Grey Ring, Hollowmere's, its site
 *  woken for the realm `sacredTo` names (none: not woken); Elder Howe (Great Bears) and Cragmaw (Cave Trolls) beside
 *  it, held by nobody; every other province without a ritual site and its other neighbours tame. */
const hollowmere = (o: { sacredTo?: number; theOther?: string } = { sacredTo: 0 }) => {
  const G = aWorld(SEED);
  const [realm, other] = G.players;
  const odo = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  const greyRing = G.world.provinces.find(
    (p) =>
      p.owner === 0 &&
      getNeighborsP(p, G.world.cols, G.world.rows, G.world.provinces).filter((q) => q.terrain !== 'sea' && !q.owner)
        .length >= 2,
  );
  if (!realm || !other || !odo || !greyRing) throw new Error('could not stage: no Grey Ring with two free neighbours');
  realm.alignment = 'Pagan';
  other.alignment = o.theOther ?? 'Good';
  Object.assign(realm, { name: 'Hollowmere', gold: 30, discoveries: [] });
  Object.assign(odo, { name: 'Huntsman Odo', armies: [], skills: {} });
  for (const p of G.world.provinces) {
    const q: { id?: unknown; features?: { ritualSite?: boolean }[] } = p;
    q.features = (q.features ?? []).filter((f) => !f.ritualSite);
  }
  own(G, greyRing, 0);
  const theNeighbours = getNeighborsP(greyRing, G.world.cols, G.world.rows, G.world.provinces);
  for (const q of theNeighbours) q['armyTypes'] = [];
  const [elderHowe, cragmaw] = theNeighbours.filter((q) => q.terrain !== 'sea' && !q.owner);
  if (!elderHowe || !cragmaw) throw new Error('could not stage: no two free neighbours');
  Object.assign(greyRing, {
    name: 'the Grey Ring',
    terrain: 'plain',
    armyTypes: [],
    features: [aRitualSite('Circle of the Old Gods', o.sacredTo)],
  });
  Object.assign(elderHowe, { name: 'Elder Howe', armyTypes: ['Great Bears'] });
  Object.assign(cragmaw, { name: 'Cragmaw', armyTypes: ['Cave Trolls'] });
  place(G, odo, greyRing);
  return { G, realm, other, odo, greyRing, elderHowe, cragmaw, tc: theTurnsContext(G, 1) };
};
type Hollowmere = ReturnType<typeof hollowmere>;

/** Odo's rite of the Wild Hunt, the order naming `target`: its lines' kinds, the beasts he leads, and the gold
 *  Hollowmere spent. */
const hunt = (r: Hollowmere, target: string) => {
  const before = r.tc.turnLog.length;
  const gold = Number(r.realm['gold']);
  resolvePerformRiteOrder(r.tc as never, r.odo as never, 1, target, '', r.greyRing as never, r.realm as never);
  return {
    kinds: (r.tc.turnLog.slice(before) as unknown as ALine[]).map((l) => l.fact.kind),
    beasts: (r.odo.armies ?? []).map((a) => `${a.type} ${a.quality}`),
    spent: gold - Number(r.realm['gold']),
    riteSpent: r.greyRing['_riteTurn'] === r.G.turn,
  };
};

describe('the Wild Hunt at a woken ritual site sacred to Hollowmere (R-376, R-379)', () => {
  test('naming Elder Howe: 2 Veteran Great Bears, for the price of one', () => {
    const r = hollowmere();
    expect(hunt(r, `Wild Hunt:${String(r.elderHowe.id)}`)).toEqual({
      kinds: ['a hero performs the Rite of the Wild Hunt'],
      beasts: ['Great Bears Veteran', 'Great Bears Veteran'],
      spent: wildHuntPrice('Great Bears'),
      riteSpent: true,
    });
  });
  test('naming Cragmaw: 2 Cave Trolls', () => {
    const r = hollowmere();
    expect(hunt(r, `Wild Hunt:${String(r.cragmaw.id)}`).beasts).toEqual(['Cave Trolls Veteran', 'Cave Trolls Veteran']);
  });
  test("naming none, at a site whose own province is wild: its own province's beasts", () => {
    const r = hollowmere();
    r.greyRing['armyTypes'] = ['Unicorn Herd'];
    expect(hunt(r, 'Wild Hunt').beasts).toEqual(['Unicorn Herd Veteran', 'Unicorn Herd Veteran']);
  });
  test('at a site sacred to an allied Pagan realm, while one is sacred to Hollowmere elsewhere', () => {
    const r = hollowmere({ sacredTo: 1, theOther: 'Pagan' });
    r.G.relations = { ...r.G.relations, '0-1': 'allied' };
    Object.assign(r.cragmaw, { features: [aRitualSite('Blood Altar', 0)] });
    expect(hunt(r, `Wild Hunt:${String(r.elderHowe.id)}`).kinds).toEqual(['a hero performs the Rite of the Wild Hunt']);
  });
  test('in a province Stonecrag holds, with no company there: allowed (R-378)', () => {
    const r = hollowmere({ sacredTo: 0, theOther: 'Pagan' });
    own(r.G, r.greyRing, 1);
    Object.assign(r.greyRing, { features: [aRitualSite('Circle of the Old Gods', 0)] });
    // (the host he gains in a province of a realm he is not at war with is told after, as for any host gained there)
    expect(hunt(r, `Wild Hunt:${String(r.elderHowe.id)}`).kinds[0]).toBe('a hero performs the Rite of the Wild Hunt');
  });
  test('Brackmoor, allied with Hollowmere, holds the Grey Ring with its garrison: allowed (R-378, as answered after the PR)', () => {
    const r = hollowmere();
    r.G.relations = { ...r.G.relations, '0-1': 'allied' };
    own(r.G, r.greyRing, 1);
    Object.assign(r.greyRing, {
      features: [aRitualSite('Circle of the Old Gods', 0)],
      garrisonArmies: companies('Spearmen', 1, 'Average'),
    });
    expect(hunt(r, `Wild Hunt:${String(r.elderHowe.id)}`).kinds[0]).toBe('a hero performs the Rite of the Wild Hunt');
  });
  test('Sir Holt of allied Brackmoor leads his host in the Grey Ring: allowed', () => {
    const r = hollowmere();
    r.G.relations = { ...r.G.relations, '0-1': 'allied' };
    const holt = r.G.characters.find((c) => c.alive && c.player === 1);
    if (!holt) throw new Error('could not stage: no hero of realm 1');
    holt.armies = companies('Spearmen', 1, 'Average');
    place(r.G, holt, r.greyRing);
    expect(hunt(r, `Wild Hunt:${String(r.elderHowe.id)}`).kinds).toEqual(['a hero performs the Rite of the Wild Hunt']);
  });
});

describe('refused, nothing changed (R-376 to R-379)', () => {
  const refused = (r: Hollowmere, target?: string) => {
    const h = hunt(r, target ?? `Wild Hunt:${String(r.elderHowe.id)}`);
    return [...h.kinds, h.beasts.length === 0 && h.spent === 0 && !h.riteSpent];
  };
  test('an unwoken site, while one is sacred to Hollowmere elsewhere', () => {
    const r = hollowmere({});
    Object.assign(r.cragmaw, { features: [aRitualSite('Blood Altar', 0)] });
    expect(refused(r)).toEqual(['a hero cannot perform a rite at a ritual site not woken', true]);
  });
  test('Hollowmere with no woken site of its own, at an ally’s', () => {
    const r = hollowmere({ sacredTo: 1, theOther: 'Pagan' });
    r.G.relations = { ...r.G.relations, '0-1': 'allied' };
    expect(refused(r)).toEqual(['the rites are not open to a realm with no woken ritual site', true]);
  });
  test('a site sacred to Stonecrag, not an ally, while one is sacred to Hollowmere elsewhere', () => {
    const r = hollowmere({ sacredTo: 1, theOther: 'Pagan' });
    Object.assign(r.cragmaw, { features: [aRitualSite('Blood Altar', 0)] });
    expect(refused(r)).toEqual(['a hero cannot perform a rite at a ritual site sacred to a realm not his ally', true]);
  });
  test('a province no realm holds', () => {
    const r = hollowmere();
    own(r.G, r.greyRing, null);
    Object.assign(r.greyRing, { features: [aRitualSite('Circle of the Old Gods', 0)] });
    expect(refused(r)).toEqual(['a hero cannot perform a rite in a province no realm holds', true]);
  });
  test("Brackmoor's garrison in the province it holds", () => {
    const r = hollowmere();
    own(r.G, r.greyRing, 1);
    Object.assign(r.greyRing, {
      features: [aRitualSite('Circle of the Old Gods', 0)],
      garrisonArmies: companies('Spearmen', 1, 'Average'),
    });
    expect(refused(r)).toEqual(['a company of a realm not his ally stands at the ritual site', true]);
  });
  test("Sir Holt's host in Hollowmere's Grey Ring, Brackmoor not its ally", () => {
    const r = hollowmere();
    const holt = r.G.characters.find((c) => c.alive && c.player === 1);
    if (!holt) throw new Error('could not stage: no hero of realm 1');
    holt.armies = companies('Spearmen', 1, 'Average');
    place(r.G, holt, r.greyRing);
    expect(refused(r)).toEqual(['a company of a realm not his ally stands at the ritual site', true]);
  });
  test('naming a wild province not next to the site: nothing wild answers', () => {
    const r = hollowmere();
    const far = r.G.world.provinces.find(
      (p) =>
        p.terrain !== 'sea' &&
        p.id !== r.greyRing.id &&
        !getNeighborsP(r.greyRing, r.G.world.cols, r.G.world.rows, r.G.world.provinces).some((q) => q.id === p.id),
    );
    if (!far) throw new Error('could not stage: no far province');
    far['armyTypes'] = ['Great Bears'];
    expect(refused(r, `Wild Hunt:${String(far.id)}`)).toEqual(['nothing wild answers the Wild Hunt', true]);
  });
  test('naming Elder Howe, blighted: no beast, the line naming it; Cragmaw beside it still answers (R-550)', () => {
    const r = hollowmere();
    layBlight(r.G.world as never, r.elderHowe.id);
    expect(refused(r)).toEqual(['no beast answers the Wild Hunt from blighted land', true]);
    expect(theWordsOfTheExploreAndSearchOrdersLine((r.tc.turnLog.at(-1) as unknown as ALine).fact as never)).toBe(
      'Huntsman Odo calls the Wild Hunt at the Circle of the Old Gods, but no beast answers from Elder Howe — the land there is blighted, and blighted land raises no beasts.',
    );
    expect(hunt(r, 'Wild Hunt').beasts).toEqual(['Cave Trolls Veteran', 'Cave Trolls Veteran']);
  });
  test('naming none, with only blighted wild land in reach: refused for the blight (R-550)', () => {
    const r = hollowmere();
    layBlight(r.G.world as never, r.elderHowe.id);
    layBlight(r.G.world as never, r.cragmaw.id);
    expect(refused(r, 'Wild Hunt')).toEqual(['no beast answers the Wild Hunt from blighted land', true]);
  });
});

test("Hollowmere's order form lists no blighted province to bind from (R-550)", () => {
  const theListed = (blight: boolean) => {
    const r = hollowmere();
    if (blight) layBlight(r.G.world as never, r.elderHowe.id);
    const theForms = buildTurnReport(playerView(r.G as never, 0)) as {
      provinceOrderData?: Record<string, { wildHuntSources?: { name: string }[] }>;
    };
    return (theForms.provinceOrderData?.[String(r.greyRing.id)]?.wildHuntSources ?? []).map((s) => s.name).sort();
  };
  expect([theListed(false), theListed(true)]).toEqual([['Cragmaw', 'Elder Howe'], ['Cragmaw']]);
});

describe('the rules on plain values', () => {
  test('the rites are open while one woken site is sacred to the realm, held or not (R-377)', () => {
    const provinces = [
      { owner: 1, features: [{ ritualSite: true, sacredTo: 0 }] },
      { owner: 0, features: [{ ritualSite: true }] },
    ];
    expect([0, 1, 2].map((r) => theRules.theRitesAreOpenToARealm(provinces, r))).toEqual([true, false, false]);
  });
  test('the order names its province, or none', () => {
    expect(
      ['Wild Hunt:12', 'Wild Hunt', 'wild hunt', 'Blood Offering'].map(theRules.theProvinceAWildHuntOrderNames),
    ).toEqual([12, null, null, null]);
  });
  test('the wild provinces the hunt may bind from: the site’s own first, then its wild neighbours (R-379)', () => {
    const site = { id: 1, armyTypes: ['Great Bears'] };
    const beside = [
      { id: 2, armyTypes: ['Spearmen'] },
      { id: 3, armyTypes: ['Cave Trolls', 'Great Bears'] },
    ];
    expect(theRules.theWildProvincesAWildHuntMayBindFrom(site, beside)).toEqual([
      { id: 1, theBeast: 'Great Bears' },
      { id: 3, theBeast: 'Cave Trolls' },
    ]);
  });
  test('blighted land gives no beast: neither the site’s own province nor one beside it (R-550)', () => {
    const site = { id: 1, armyTypes: ['Great Bears'], blighted: true };
    const beside = [
      { id: 2, armyTypes: ['Cave Trolls'], blighted: true },
      { id: 3, armyTypes: ['Great Bears'] },
    ];
    expect(theRules.theWildProvincesAWildHuntMayBindFrom(site, beside)).toEqual([{ id: 3, theBeast: 'Great Bears' }]);
  });
});

describe("the bound beasts and their commander's Druid (R-214, R-239)", () => {
  const theManticores = { type: 'Manticore Pride', race: 'Wild' };
  const odo = (druid: number) => ({ race: 'Human', skills: { druid }, player: 0 });
  test('Huntsman Odo, Druid 0: a bound Manticore Pride fights at full strength; an unbound one short', () => {
    expect([
      druIdPenaltyMult(odo(0), { ...theManticores, _wildHuntUntilTurn: 3 }, 'Pagan', false, []),
      druIdPenaltyMult(odo(0), theManticores, 'Pagan', false, []) < 1,
    ]).toEqual([1, true]);
  });
  test('the mastery counts from the beast’s own need, not from 0', () => {
    const theNeed = druidLevelALeaderNeeds('Manticore Pride', false);
    expect(theNeed).toBeGreaterThan(0);
    expect(druidMasteryGainOver(theNeed + 2, theNeed, 'Pagan')).toBeLessThan(
      druidMasteryGainOver(theNeed + 2, 0, 'Pagan'),
    );
  });
});
