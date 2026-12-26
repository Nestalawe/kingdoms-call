// The Rite of Awakening (R-366 to R-370). Perform Rite is one order with its rites to choose, and R-008's
// one rite a province a turn covers them all (R-366). A hero of a Pagan realm, in a province his realm holds, wakes its
// ritual site for 5g, once his realm has found it (R-532); the site is then sacred to his realm, and it is woken once (R-368). Each
// woken site pays 3g every turn, with the taxes, to the realm it is sacred to, whoever holds its province (R-369), and
// every realm that knows the site sees whether it is woken and to whom it is sacred (R-370), "an unknown realm" until it
// has met that realm (R-046). The rules on plain values
// count a realm's own woken sites (wherever they are), the sites it may use (its own and an allied Pagan realm's) and
// the ritual-site provinces it holds.
// Level 1 (unit): the resolver called directly on a world the engine makes from a fixed seed
// (tests/lib/a-battle-called-directly.ts), the rules on plain values, and the realm's view and report. Not lower: the
// rite writes the site and the treasury. Early Winter's gold and line are its case in tests/lib/early-winter-cases.ts.
// No dice.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { aWorld, own, place, theTurnsContext } from '../lib/a-battle-called-directly.ts';
import { resolvePerformRiteOrder } from '../../src/engine/orders/alignment/perform-rite-a-pagan-heros-rite-of-the-wild-hunt-or-blood-offering.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { buildTurnReport } from '../../src/views/turn-report.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
// the rules on plain values, or null before they are written (so each case fails on its own)
const theRules =
  await import('../../src/engine/rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts').catch(
    () => null,
  );

type Facts = ({ kind: string } & Record<string, unknown>)[];
/** A ritual site as world creation places one: no guardian, found by no realm yet. */
const aRitualSite = (name: string) => ({
  name,
  ritualSite: true,
  monster: null,
  discovered: false,
  discoveredBy: [] as number[],
  cleared: false,
  treasure: 0,
});

/** Hollowmere (realm 0, Pagan), 20g; Seer Wenna in the Grey Ring (Hollowmere's, not explored, a ritual site it has
 *  found unless `theGreyRingsSiteIsUnfound`); Elder Howe (no
 *  realm's, a ritual site Hollowmere has found); Fernholm (Brackmoor's, realm 1, Good, no site). */
const hollowmere = (theGreyRingsSiteIsUnfound = false) => {
  const G = aWorld(SEED);
  G.players.forEach((realm, i) => {
    realm.alignment = i === 0 ? 'Pagan' : 'Good';
  });
  const [realm, brackmoor] = G.players;
  const wenna = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  const greyRing = G.world.provinces.find((p) => p.owner === 0);
  const elderHowe = G.world.provinces.find((p) => p.owner === null && p.terrain !== 'sea');
  const fernholm = G.world.provinces.find((p) => p.owner === 1 && p.terrain !== 'sea');
  if (!realm || !brackmoor || !wenna || !greyRing || !elderHowe || !fernholm)
    throw new Error('the world has no two realms, hero of realm 0, province of each realm and unheld land');
  Object.assign(realm, { name: 'Hollowmere', gold: 20 });
  Object.assign(brackmoor, { name: 'Brackmoor' });
  Object.assign(wenna, { name: 'Seer Wenna' });
  own(G, greyRing, 0);
  own(G, elderHowe, null);
  own(G, fernholm, 1);
  Object.assign(greyRing, {
    name: 'the Grey Ring',
    exploredBy: {},
    features: [
      theGreyRingsSiteIsUnfound
        ? aRitualSite('Circle of the Old Gods')
        : { ...aRitualSite('Circle of the Old Gods'), discovered: true, discoveredBy: [0] },
    ],
  });
  Object.assign(elderHowe, { name: 'Elder Howe', features: [{ ...aRitualSite('Blood Altar'), discoveredBy: [0] }] });
  Object.assign(fernholm, { name: 'Fernholm' });
  place(G, wenna, greyRing);
  return { G, realm, wenna, greyRing, elderHowe, fernholm, tc: theTurnsContext(G, 1) };
};
type Hollowmere = ReturnType<typeof hollowmere>;
const theSiteOf = (p: Hollowmere['greyRing']) => (p['features'] as Record<string, unknown>[] | undefined)?.[0];
const rite = (r: Hollowmere, which: string, where = r.greyRing): Facts => {
  place(r.G, r.wenna, where);
  const before = r.tc.turnLog.length;
  resolvePerformRiteOrder(r.tc as never, r.wenna as never, 1, which, '', where as never, r.realm as never);
  return r.tc.turnLog.slice(before).map((l) => l['fact'] as { kind: string } & Record<string, unknown>);
};

describe('the Rite of Awakening (R-366, R-367, R-368)', () => {
  test('Seer Wenna wakes the Grey Ring for 5g: its site is sacred to Hollowmere, and the province has had its rite', () => {
    const r = hollowmere();
    const told = rite(r, 'Awakening');
    expect([
      told.map((f) => [f.kind, f['siteName'], f['price']]),
      theSiteOf(r.greyRing)?.['sacredTo'],
      r.realm['gold'],
      r.greyRing['_riteTurn'] === r.G.turn,
      theSiteOf(r.greyRing)?.['discoveredBy'],
    ]).toEqual([[['a hero wakes a ritual site', 'Circle of the Old Gods', 5]], 0, 15, true, [0]]);
  });
  test('a site his realm holds but has not found cannot be woken: he is told he finds no site, and nothing changes (R-532)', () => {
    const r = hollowmere(true);
    const told = rite(r, 'Awakening');
    expect([
      told.map((f) => f.kind),
      theSiteOf(r.greyRing)?.['sacredTo'],
      r.realm['gold'],
      theSiteOf(r.greyRing)?.['discoveredBy'],
    ]).toEqual([['a hero finds no ritual site for a rite'], undefined, 20, []]);
  });
  test('refused, the site and the treasury as they were: Elder Howe (no realm holds it), Fernholm (no site), a woken site, a second rite this turn, and 4g', () => {
    const refused = (set: (r: Hollowmere) => void, where: (r: Hollowmere) => Hollowmere['greyRing']) => {
      const r = hollowmere();
      set(r);
      const gold = r.realm['gold'];
      const place = where(r);
      const before = theSiteOf(place)?.['sacredTo'];
      return [
        ...rite(r, 'Awakening', place).map((f) => f.kind),
        theSiteOf(place)?.['sacredTo'] === before && r.realm['gold'] === gold,
      ];
    };
    const none = () => undefined;
    expect([
      refused(none, (r) => r.elderHowe),
      refused(none, (r) => r.fernholm),
      refused(
        (r) => Object.assign(theSiteOf(r.greyRing) ?? {}, { sacredTo: 1 }),
        (r) => r.greyRing,
      ),
      refused(
        (r) => Object.assign(r.greyRing, { _riteTurn: r.G.turn }),
        (r) => r.greyRing,
      ),
      refused(
        (r) => Object.assign(r.realm, { gold: 4 }),
        (r) => r.greyRing,
      ),
    ]).toEqual([
      ['a hero cannot wake a ritual site his realm does not hold', true],
      ['a hero finds no ritual site for a rite', true],
      ['the ritual site is already woken', true],
      ['the ritual site has already answered a rite this turn', true],
      ['a hero cannot afford the Rite of Awakening', true],
    ]);
  });
  test('a rite of Awakening spends the province’s one rite: a Blood Offering after it in the Grey Ring is refused (R-008)', () => {
    const r = hollowmere();
    rite(r, 'Awakening');
    expect(rite(r, 'Blood Offering').map((f) => f.kind)).toEqual([
      'the ritual site has already answered a rite this turn',
    ]);
  });
});

describe("the rules on plain values: a realm's woken sites, the sites it may use and the ritual-site provinces it holds", () => {
  // Hollowmere (0) holds the Grey Ring (woken, its own) and Cragmaw (unwoken); Elder Howe (woken by Hollowmere) is held
  // by Brackmoor (1); Stonecrag (2), Pagan, woke the Barrow Hill, held by nobody
  const site = (sacredTo?: number) => ({ ritualSite: true, ...(sacredTo === undefined ? {} : { sacredTo }) });
  const provinces = [
    { owner: 0, features: [site(0)] }, // the Grey Ring
    { owner: 0, features: [site()] }, // Cragmaw
    { owner: 1, features: [site(0)] }, // Elder Howe
    { owner: null, features: [site(2)] }, // the Barrow Hill
    { owner: 1, features: [] }, // Fernholm
    null,
  ];
  test("Hollowmere's own woken sites are two, wherever they are; it holds two ritual-site provinces, one of them its own woken site", () => {
    if (!theRules) throw new Error('the rules on plain values are not written');
    expect([
      theRules.theWokenRitualSitesSacredToARealm(provinces, 0),
      theRules.theRitualSiteProvincesARealmHolds(provinces, 0),
      theRules.theHeldRitualSitesSacredToARealm(provinces, 0),
      theRules.theWokenRitualSitesSacredToARealm(provinces, 1),
      theRules.theRitualSiteProvincesARealmHolds(provinces, 1),
    ]).toEqual([2, 2, 1, 0, 1]);
  });
  test('it may use its own two, and Stonecrag’s too while they are allies', () => {
    if (!theRules) throw new Error('the rules on plain values are not written');
    expect([
      theRules.theRitualSitesARealmMayUse(provinces, 0, () => false),
      theRules.theRitualSitesARealmMayUse(provinces, 0, (other) => other === 2),
    ]).toEqual([2, 3]);
  });
  test('its woken sites pay it 3g each, every turn: 6g (R-369)', () => {
    if (!theRules) throw new Error('the rules on plain values are not written');
    expect(theRules.theGoldARealmsWokenRitualSitesPayIt(provinces, 0)).toEqual({ theSites: 2, theGold: 6 });
  });
});

describe('who sees it (R-370), and the report', () => {
  test("Brackmoor, which found Elder Howe's site, sees it woken and sacred to Hollowmere; it doesn't see the Grey Ring's, which it never found", () => {
    const r = hollowmere();
    Object.assign(theSiteOf(r.elderHowe) ?? {}, { sacredTo: 0, discoveredBy: [0, 1] });
    Object.assign(theSiteOf(r.greyRing) ?? {}, { sacredTo: 0 });
    Object.assign(r.G.players[1] ?? {}, { _encountered: [0] }); // they have met (R-046)
    const view = playerView(r.G as unknown as GameState, 1);
    const seen = (id: number) =>
      view.provinces[id]?.features.map((f) => [f.name, f.sacredTo, f.sacredToRealmName]) ?? [];
    expect([seen(r.elderHowe.id), seen(r.greyRing.id)]).toEqual([[['Blood Altar', 0, 'Hollowmere']], []]);
  });
  test('until Brackmoor meets Hollowmere, it reads "an unknown realm", on its map of land it remembers too (R-046)', () => {
    const theNames = (met: boolean) => {
      const r = hollowmere();
      Object.assign(theSiteOf(r.elderHowe) ?? {}, { sacredTo: 0, discoveredBy: [1] });
      const theMemory = { features: [{ name: 'Blood Altar', ritualSite: true, sacredToRealmName: 'Hollowmere' }] };
      Object.assign(r.G.players[1] ?? {}, {
        _encountered: met ? [0] : [],
        _provMemory: { [r.elderHowe.id]: theMemory },
      });
      const itSees = playerView(r.G as unknown as GameState, 1).provinces[r.elderHowe.id];
      return [itSees?.features[0]?.sacredToRealmName, itSees?.remembered?.features[0]?.sacredToRealmName];
    };
    expect(theNames(false)).toEqual(['an unknown realm', 'an unknown realm']);
    expect(theNames(true)).toEqual(['Hollowmere', 'Hollowmere']);
  });
  test("Hollowmere's report counts next turn's 3g a woken site in its tax income, a line of its own", () => {
    const income = (woken: boolean) => {
      const r = hollowmere();
      if (woken) {
        Object.assign(theSiteOf(r.greyRing) ?? {}, { sacredTo: 0 });
        Object.assign(theSiteOf(r.elderHowe) ?? {}, { sacredTo: 0 });
      }
      const k: unknown = buildTurnReport(playerView(r.G as unknown as GameState, 0)).kingdom;
      return k as { taxIncome: number; ritualSitesG?: number };
    };
    const [withThem, without] = [income(true), income(false)];
    expect([withThem.ritualSitesG, withThem.taxIncome - without.taxIncome]).toEqual([6, 6]);
  });
});
