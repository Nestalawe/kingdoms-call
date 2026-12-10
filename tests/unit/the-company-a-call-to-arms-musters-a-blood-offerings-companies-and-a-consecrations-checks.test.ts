// The orders' rules, on plain values (plan P1-11e22 moved these out of their resolvers, so the order form's notes can
// later ask the turn's own): the companies a Blood Offering may take (no borrowed company, Wild Hunt beast or
// skeleton) and the ones it gives and raises (the marks read, each once, none both, the longer side cut; with a side
// empty, the first it may take given and the second raised; fewer than two, none); why a hero may not consecrate a
// province (B-09d: his realm's, not the capital (R-282), not holy already, beside the capital while held or beside holy
// ground (R-281, R-283), his White as it counts 2 or more, the price in the treasury; no limit), each fact asked only
// once the checks before it pass; the turns a Wild Hunt serves beyond this one (its row's and The Long Hunt), engine
// side; and the hexes' symmetry, so the chain test reads the same from a province's neighbours (the turn's) or theirs.
//
// Level 1 (unit): the functions of src/engine/rules-on-plain-values/the-company-a-call-to-arms-musters-a-blood-
// offerings-companies-and-a-consecrations-checks.ts (its name keeps the Call to Arms company, a rule gone in B-09b) on
// made-up companies and facts, and the engine-side function beside its resolver. A lower level can't run a
// function. A fault planted in a shared function moves every caller at once, so these cases pin its answers; the
// resolvers' own cases (tests/lib/recruit-hire-and-realm-works-order-cases.ts, tests/lib/explore-and-search-order-
// cases.ts) check the engine's calls in whole turns.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import {
  aBloodOfferingMayTakeTheCompany,
  theCompaniesABloodOfferingGivesAndRaises,
  whyAHeroMayNotConsecrateAProvince,
  type TheFactsAConsecrationsChecksRead,
} from '../../src/engine/rules-on-plain-values/the-company-a-call-to-arms-musters-a-blood-offerings-companies-and-a-consecrations-checks.ts';
import {
  unitAsItsRealmSeesIt,
  type AUnitAsItsRealmSeesIt,
} from '../../src/engine/rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { theTurnsAWildHuntServesBeyondThisOne } from '../../src/engine/items/tiers-and-hoards.ts';
import { WILD_HUNT_TURNS } from '../../src/engine/items/tiers-and-hoards.ts';
import { getNeighborsP } from '../../src/engine/world/map-helpers.ts';

/** A company as its realm sees it, of the type given. */
const company = (type: string, seen: Partial<AUnitAsItsRealmSeesIt> = {}): AUnitAsItsRealmSeesIt => ({ type, ...seen });
const asItIs = (a: AUnitAsItsRealmSeesIt) => a;

describe('the companies a Blood Offering may take', () => {
  test('a company of his own; not one borrowed for a while, a Wild Hunt beast or a skeleton', () => {
    expect(aBloodOfferingMayTakeTheCompany(company('Spearmen'))).toBe(true);
    expect(aBloodOfferingMayTakeTheCompany(company('Spearmen', { phantom: true }))).toBe(true);
    expect(aBloodOfferingMayTakeTheCompany(company('Ents', { temporary: true }))).toBe(false);
    expect(aBloodOfferingMayTakeTheCompany(company('Wolves', { wildHunt: true }))).toBe(false);
    expect(aBloodOfferingMayTakeTheCompany(company('Skeletons', { skeletal: true }))).toBe(false);
  });
  test("the engine's companies, as their realm sees them", () => {
    const takes = (a: Parameters<typeof unitAsItsRealmSeesIt>[0]) =>
      aBloodOfferingMayTakeTheCompany(unitAsItsRealmSeesIt(a));
    expect(takes({ type: 'Spearmen', _wildHuntUntilTurn: null })).toBe(true);
    expect(takes({ type: 'Wolves', _wildHuntUntilTurn: 0 })).toBe(false);
    expect(takes({ type: 'Ents', _temporary: true })).toBe(false);
    expect(takes({ type: 'Skeletons', _isSkeletal: true })).toBe(false);
  });
});

describe('the companies a Blood Offering gives and raises', () => {
  const five = ['A', 'B', 'C', 'D', 'E'].map((t) => company(t));
  const gives = (army: readonly (AUnitAsItsRealmSeesIt | null | undefined)[], extra: string) =>
    theCompaniesABloodOfferingGivesAndRaises(army, extra, (a: AUnitAsItsRealmSeesIt | null | undefined) =>
      a == null ? company('a gap') : asItIs(a),
    );
  test('the ones the marks name, in the order named', () => {
    expect(gives(five, 'S:3,0|E:4,1')).toEqual({ given: [3, 0], raised: [4, 1] });
    expect(gives(five, '  S:0|E:1  ')).toEqual({ given: [0], raised: [1] });
  });
  test('each once; none both given and raised (given first)', () => {
    expect(gives(five, 'S:0,0,2|E:2,1,1,3')).toEqual({ given: [0, 2], raised: [1, 3] });
  });
  test('the longer side cut to the shorter: one raised for each given', () => {
    expect(gives(five, 'S:0,1,2|E:3')).toEqual({ given: [0], raised: [3] });
    expect(gives(five, 'S:0|E:1,2,3')).toEqual({ given: [0], raised: [1] });
  });
  test('a mark of a company it may not take, or of none, or an empty one, is passed over', () => {
    const army = [company('A'), company('B', { skeletal: true }), company('C'), company('D', { wildHunt: true })];
    expect(gives(army, 'S:1,0,9|E:,3,2,')).toEqual({ given: [0], raised: [2] });
  });
  test('with a side named empty, or no marks, the first company it may take is given and the second raised', () => {
    const army = [company('A', { temporary: true }), company('B'), company('C', { skeletal: true }), company('D')];
    expect(gives(army, 'S:1|E:')).toEqual({ given: [1], raised: [3] });
    expect(gives(army, 'S:|E:3')).toEqual({ given: [1], raised: [3] });
    expect(gives(army, 'S:0|E:2')).toEqual({ given: [1], raised: [3] });
    expect(gives(army, '')).toEqual({ given: [1], raised: [3] });
    expect(gives(army, 'the old form')).toEqual({ given: [1], raised: [3] });
  });
  test('a gap in the column is never taken', () => {
    expect(gives([undefined, company('B'), undefined, company('D')], 'S:0|E:2')).toEqual({ given: [1], raised: [3] });
    expect(gives([undefined, company('B'), undefined, company('D')], 'S:1|E:3')).toEqual({ given: [1], raised: [3] });
    expect(gives([null, company('B'), null, company('D')], 'S:0|E:2')).toEqual({ given: [1], raised: [3] });
  });
  test('fewer than two companies it may take: no offering', () => {
    expect(gives([company('A'), company('B', { temporary: true })], '')).toBeNull();
    expect(gives([company('A'), company('B', { temporary: true })], 'S:0|E:1')).toBeNull();
    expect(gives([company('A')], 'S:0|E:0')).toBeNull();
    expect(gives([], '')).toBeNull();
  });
});

/** The facts of a consecration that passes every check, with any given; a fact a check before it refuses is never
 *  asked (it throws if it is). His realm's capital is 0; he stands in 20, beside 19, 21 and 30, and the realm holds 40
 *  and 30 consecrated; his White counts 2 and the treasury holds 5. */
function consecration(
  given: Partial<TheFactsAConsecrationsChecksRead<number[]>> = {},
): TheFactsAConsecrationsChecksRead<number[]> {
  return {
    theProvinceId: 20,
    itIsHisRealms: true,
    theCapital: () => 0,
    theConsecrated: () => [40, 30],
    theProvincesBesideIt: () => [19, 21, 30],
    hisWhiteAsItCounts: () => 2,
    theTreasury: () => 5,
    ...given,
  };
}
const neverAsked = () => {
  throw new Error('a fact asked after a check refused');
};

describe('why a hero may not consecrate a province (B-09d)', () => {
  test('he may: the list the realm holds (the same list, for the turn to add to) and the price', () => {
    const list = [40, 30];
    const answer = whyAHeroMayNotConsecrateAProvince(consecration({ theConsecrated: () => list }));
    expect(answer).toEqual({ refused: null, theConsecrated: [40, 30], thePrice: 5 });
    expect(answer.refused === null && answer.theConsecrated).toBe(list);
  });
  test('a province not of his realm, before any other fact is asked', () => {
    expect(
      whyAHeroMayNotConsecrateAProvince({
        theProvinceId: 20,
        itIsHisRealms: false,
        theCapital: neverAsked,
        theConsecrated: neverAsked,
        theProvincesBesideIt: neverAsked,
        hisWhiteAsItCounts: neverAsked,
        theTreasury: neverAsked,
      }),
    ).toEqual({ refused: 'it is not a province of his realm' });
  });
  test('the capital itself (R-282), before the list is asked', () => {
    expect(
      whyAHeroMayNotConsecrateAProvince(
        consecration({
          theProvinceId: 0,
          theConsecrated: neverAsked,
          theProvincesBesideIt: neverAsked,
          hisWhiteAsItCounts: neverAsked,
          theTreasury: neverAsked,
        }),
      ),
    ).toEqual({ refused: 'it is the capital' });
  });
  test('ground holy already, before its neighbours are asked', () => {
    expect(
      whyAHeroMayNotConsecrateAProvince(
        consecration({
          theConsecrated: () => [40, 20],
          theProvincesBesideIt: neverAsked,
          hisWhiteAsItCounts: neverAsked,
          theTreasury: neverAsked,
        }),
      ),
    ).toEqual({ refused: 'it is consecrated already' });
  });
  test('beside neither the capital nor holy ground: refused, before his White is asked', () => {
    expect(
      whyAHeroMayNotConsecrateAProvince(
        consecration({ theConsecrated: () => [40], hisWhiteAsItCounts: neverAsked, theTreasury: neverAsked }),
      ),
    ).toEqual({ refused: 'it borders neither the capital nor holy ground' });
  });
  test('beside the capital, with no holy ground at all: he may (the chain starts there, R-283)', () => {
    expect(
      whyAHeroMayNotConsecrateAProvince(consecration({ theProvincesBesideIt: () => [19, 0], theConsecrated: () => [] }))
        .refused,
    ).toBe(null);
  });
  test('the capital lost (none to grow from): only beside holy ground (R-283)', () => {
    const lost = (beside: number[], holy: number[]) =>
      whyAHeroMayNotConsecrateAProvince(
        consecration({ theCapital: () => null, theProvincesBesideIt: () => beside, theConsecrated: () => holy }),
      ).refused;
    expect([lost([19, 0], []), lost([19, 0], [19])]).toEqual(['it borders neither the capital nor holy ground', null]);
  });
  test('holy ground far from the capital, an old consecration, still grows (R-281)', () => {
    expect(
      whyAHeroMayNotConsecrateAProvince(consecration({ theProvincesBesideIt: () => [77], theConsecrated: () => [77] }))
        .refused,
    ).toBe(null);
  });
  test('his White as it counts below 2: refused, with the least, before the treasury is asked', () => {
    const withWhite = (white: number) =>
      whyAHeroMayNotConsecrateAProvince(consecration({ hisWhiteAsItCounts: () => white, theTreasury: neverAsked }));
    expect([withWhite(0), withWhite(1)]).toEqual([
      { refused: 'his White Magic is too low', theLeast: 2 },
      { refused: 'his White Magic is too low', theLeast: 2 },
    ]);
    expect(whyAHeroMayNotConsecrateAProvince(consecration({ hisWhiteAsItCounts: () => 9 })).refused).toBe(null);
  });
  test('a treasury below the price: refused, with the price; the price exactly, allowed', () => {
    expect(whyAHeroMayNotConsecrateAProvince(consecration({ theTreasury: () => 4 }))).toEqual({
      refused: 'the treasury cannot pay',
      thePrice: 5,
    });
    expect(whyAHeroMayNotConsecrateAProvince(consecration({ theTreasury: () => 5 })).refused).toBe(null);
  });
  test('no limit: a realm of twelve holy provinces may hold a thirteenth', () => {
    const twelve = [30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41];
    expect(whyAHeroMayNotConsecrateAProvince(consecration({ theConsecrated: () => twelve })).refused).toBe(null);
  });
});

describe("a Wild Hunt's term (engine side: the discoveries' registry)", () => {
  test("the Wild Hunt's beasts serve its row's turns beyond this one, and The Long Hunt's more", () => {
    expect(WILD_HUNT_TURNS).toBe(1);
    expect(theTurnsAWildHuntServesBeyondThisOne(undefined)).toBe(1);
    expect(theTurnsAWildHuntServesBeyondThisOne({ discoveries: [] })).toBe(1);
    expect(theTurnsAWildHuntServesBeyondThisOne({ discoveries: [{ id: 'ap08' }] })).toBe(2);
    expect(theTurnsAWildHuntServesBeyondThisOne({ discoveries: [{ id: 'ad05' }] })).toBe(1);
  });
});

describe("the hexes' symmetry: the chain test reads the same from either side", () => {
  test('on every map from 3 by 3 to 24 by 24, a province is beside each of its neighbours', () => {
    let pairs = 0;
    for (let cols = 3; cols <= 24; cols++)
      for (let rows = 3; rows <= 24; rows++) {
        const provinces = Array.from({ length: cols * rows }, (_, id) => ({
          id,
          row: Math.floor(id / cols),
          col: id % cols,
        }));
        const beside = provinces.map((p) => new Set(getNeighborsP(p, cols, rows, provinces).map((x) => x.id)));
        for (const p of provinces)
          for (const q of beside[p.id] ?? []) {
            pairs++;
            expect(beside[q]?.has(p.id), `${String(cols)}×${String(rows)}: ${String(p.id)} and ${String(q)}`).toBe(
              true,
            );
          }
      }
    expect(pairs).toBeGreaterThan(100_000);
  });
});
