// The order form's forecasts imported and called as they are, with no vm: the forecasts' file reads no
// page field and no currentReport, but the report and the orders the form holds handed to it. On a staged report (a map
// of eight provinces, two heroes of one realm) and orders written as the page's snapshot holds them, each forecast's
// answer is pinned: where a hero will stand (a Move by province and by direction, his pace, a neutral border and a war
// the form declares, an answer that follows the orders, not the last one kept), what he will lead (a hand-over, a Recruit
// mustered to a comrade by its boxes), what a garrison will hold (a leave, as the phase begins and in it), what he will
// carry (a Send Item), the column the Move note counts; then the page's snapshot of its fields (a stand-in document).
// Level 1: functions on plain values; a page would test the same functions through the DOM.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line): each forecast of
// src/ui/player/the-order-forms-forecast-where-a-hero-stands-what-he-carries-and-leads.ts on the report and the orders
// handed in, its answer pinned, each red on a fault planted in the line it reads: an Undead realm's war without
// warning, a comrade's hand-over from another province left out of the Move note, a leave to the garrison of companies
// recruited the phase before, beasts mustered to a comrade by his beast command's room, and an earlier Blood
// Offering's company read as the offering began; a target field that isn't words, the province's name, Naval 8's
// hulls, a Recruit's boxes trimmed, a same-phase hand-over by name, an earlier Skeletal Armies' graves and a Blood
// Offering's company by name; the beasts an earlier Rite of the Wild Hunt binds, at its row's grade; a hand-over and a
// Pick Up out on open water (R-171); and theOrdersTheFormHolds (the page's side) reading each field, a Recruit's boxes
// and the form's declarations, a field the form doesn't show absent; an Evil realm's war declared on its ally, not in
// force this turn (R-305).
import { afterEach, describe, expect, test } from 'vitest';
import {
  theColumnAHeroMarchesWithInAPhase,
  theFirstStepOfAMarchTowardAFarProvince,
  whatAGarrisonHoldsAsAPhaseBegins,
  whatAHeroCarriesAsAPhaseBegins,
  whatAHeroLeadsAsAPhaseBegins,
  whereAHeroStandsAfterTheOrdersBefore,
  whereTheCompaniesAHerosRecruitRaisesMusterOnTheseOrders,
  whyAMarchIsExpectedToBeTurnedBack,
  poSeaAnalysis,
} from '../../src/ui/player/the-order-forms-forecast-where-a-hero-stands-what-he-carries-and-leads.ts';
import { theOrdersTheFormHolds } from '../../src/ui/player/the-orders-the-form-holds-handed-to-its-forecasts.ts';
import { THE_ALIGNMENT_ORDERS } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';

type AnOrder = Record<string, unknown>;
/** The orders as the page's snapshot holds them: by hero, his order of each phase. */
const ordersOf = (byHero: Record<string, AnOrder[]>, declarations: unknown = null) => ({ byHero, declarations });

/** A map four provinces wide and two high (id = row × 4 + column), all plains of the realm 0, but province 2 of the
 *  realm 1 where `neutralAt2`; two heroes of the realm in province 1, the first leading two companies and carrying a
 *  sword. A fresh report each call (the forecast keeps its answers for one report). */
function aReport({ neutralAt2 = false, alignment = 'Good' } = {}) {
  const provinces = Array.from({ length: 8 }, (_, id) => ({
    id,
    row: Math.floor(id / 4),
    col: id % 4,
    name: `Province ${String(id)}`,
    terrain: 'plains',
    owner: neutralAt2 && id === 2 ? 1 : 0,
  }));
  return {
    playerIndex: 0,
    kingdom: { alignment },
    diplomacy: { known: [{ index: 1, relation: 'neutral' }] },
    worldMeta: { cols: 4, rows: 2, provinces },
    ownedProvinces: provinces.filter((p) => p.owner === 0).map((p) => ({ id: p.id })),
    provinceOrderData: { 1: { garrisonArmies: [{ type: 'Militia', quality: 'Average', unitName: 'Town Watch' }] } },
    characters: [
      {
        id: 1,
        name: 'Aldo',
        locationId: 1,
        locationName: 'Province 1',
        effectiveSpeed: 2,
        effectiveSeaSpeed: 0,
        skills: {},
        items: [{ id: 'i1', name: 'Sword' }],
        armies: [
          { type: 'Spearmen', quality: 'Average', unitName: 'First Spears' },
          { type: 'Archers', quality: 'Average', unitName: 'Bowmen' },
        ],
      },
      {
        id: 2,
        name: 'Brin',
        locationId: 1,
        locationName: 'Province 1',
        effectiveSpeed: 2,
        effectiveSeaSpeed: 0,
        skills: {},
        items: [],
        armies: [],
      },
    ],
  };
}
const where = (report: unknown, orders: unknown, heroId: number, upTo: number): unknown => {
  const at: unknown = whereAHeroStandsAfterTheOrdersBefore(
    ...([report, orders, heroId, upTo] as unknown as Parameters<typeof whereAHeroStandsAfterTheOrdersBefore>),
  );
  return typeof at === 'object' && at !== null && 'id' in at ? at.id : at;
};
const names = (companies: unknown): unknown[] =>
  (Array.isArray(companies) ? companies : []).map((a: unknown) =>
    typeof a === 'object' && a !== null && 'unitName' in a ? a.unitName : a,
  );

describe('where a hero will stand, on the orders handed in', () => {
  test('a Move by province or by direction takes him next door; no order, or before the phase, leaves him', () => {
    expect(where(aReport(), ordersOf({ 1: [{ action: 'Move', target: 'prov:2' }] }), 1, 1)).toBe(2);
    expect(where(aReport(), ordersOf({ 1: [{ action: 'Move', target: 'dir:E' }] }), 1, 1)).toBe(2);
    expect(where(aReport(), ordersOf({ 1: [{ action: 'Move', target: 'prov:2' }] }), 1, 0)).toBe(1);
    expect(where(aReport(), ordersOf({}), 1, 1)).toBe(1);
    // the form shows no action field: no march
    expect(where(aReport(), ordersOf({ 1: [{ target: 'prov:2' }] }), 1, 1)).toBe(1);
  });
  test('his pace is spent a step at a time: two Moves at a pace of 1 take him one step', () => {
    const report = aReport();
    const aldo = report.characters[0];
    if (aldo) aldo.effectiveSpeed = 1;
    const twoMoves = ordersOf({
      1: [
        { action: 'Move', target: 'prov:2' },
        { action: 'Move', target: 'prov:3' },
      ],
    });
    expect(where(report, twoMoves, 1, 2)).toBe(2);
    expect(where(aReport(), twoMoves, 1, 2)).toBe(3);
  });
  // His pace follows the companies he leads (theMovePoolsOfAColumn), where the report says what he adds to it.
  const addsNothing = { toALandCompany: 0, toAShip: 0, toHisLandPool: 0, toHisSeaPool: 0 };
  const paced = (more: Record<string, unknown> = { whatHeAddsToAPace: addsNothing }) => {
    const report = aReport();
    const foot = (type: string) => ({ type, quality: 'Average', unitName: type, moveRate: 1, moveKind: 'land' });
    const [aldo, ...others] = report.characters;
    return {
      ...report,
      characters: [{ ...aldo, effectiveSpeed: 1, armies: [foot('Spearmen')], ...more }, ...others],
    };
  };
  const twoSteps = [2, 3].map((id) => ({ action: 'Move', target: `prov:${String(id)}` }));
  test('a hero who leaves his slow companies rides at his own pace; a report that does not say what he adds keeps his', () => {
    const orders = ordersOf({ 1: [{ action: 'Leave/Transfer Army', target: 'all' }, ...twoSteps] });
    expect(where(paced(), orders, 1, 3)).toBe(3);
    expect(where(paced({}), orders, 1, 3)).toBe(2);
    // (the pace the report gives is not that of the companies it shows: it stands)
    expect(where(paced({ whatHeAddsToAPace: addsNothing, effectiveSeaSpeed: 1 }), orders, 1, 3)).toBe(2);
    // a company whose pace the report doesn't give leaves his pace as it stood
    const raised = ordersOf({ 1: [{ action: 'Recruit Armies', target: 'Archers' }, ...twoSteps] });
    expect(where(paced(), raised, 1, 3)).toBe(2);
  });
  test('why the turn is expected to turn a march back, and where he then stays: each check of it', () => {
    const why = (report: unknown, orders: unknown, ph: number, toId: number): unknown =>
      whyAMarchIsExpectedToBeTurnedBack(
        ...([report, orders, 1, ph, toId] as unknown as Parameters<typeof whyAMarchIsExpectedToBeTurnedBack>),
      );
    const none = ordersOf({});
    expect(why(aReport(), none, 0, 2)).toBeNull();
    expect(why(aReport(), none, 0, 1)).toBeNull();
    expect(why(null, none, 0, 2)).toBeNull();
    const oneStep = ordersOf({ 1: [{ action: 'Move', target: 'prov:2' }] });
    expect(why(paced(), oneStep, 1, 3)).toEqual({
      why: 'his pace is spent',
      staysIn: 'Province 2',
      pace: { on: 'land', most: 1 },
    });
    expect(why(aReport({ neutralAt2: true }), none, 0, 2)).toMatchObject({
      why: "a neutral realm's border",
      staysIn: 'Province 1',
    });
    const withASeaAt2 = (armies: string[]) => {
      const report = aReport();
      return {
        ...report,
        worldMeta: {
          ...report.worldMeta,
          provinces: report.worldMeta.provinces.map((p) => (p.id === 2 ? { ...p, terrain: 'sea' } : p)),
        },
        characters: report.characters.map((c) => ({
          ...c,
          effectiveSeaSpeed: 3,
          armies: armies.map((type) => ({ type, quality: 'Average', unitName: type })),
        })),
      };
    };
    expect(why(withASeaAt2(['Spearmen']), none, 0, 2)).toMatchObject({ why: 'too little lift to put to sea' });
    expect(why(withASeaAt2(['Galleon Fleet']), none, 0, 0)).toMatchObject({ why: 'ships cannot cross land' });
    // (a fleet alone may enter no land but from the sea next door)
    const inland = withASeaAt2(['Galleon Fleet']);
    inland.worldMeta.provinces.forEach((p) => {
      if (p.id === 2) p.terrain = 'plains';
    });
    expect(why(inland, none, 0, 3)).toEqual({ why: 'no route reaches it', staysIn: 'Province 1' });
  });
  test('a Night Attack marches him next door as a Move does, and no further', () => {
    const strikes = (target: string) => ordersOf({ 1: [{ action: 'Night Attack', target }] });
    expect(where(aReport(), strikes('prov:2'), 1, 1)).toBe(2);
    expect(where(aReport(), strikes('prov:3'), 1, 1)).toBe(1);
  });
  test("a neutral realm's border turns his column back, unless his Evil realm declares war on the form", () => {
    const march = { 1: [{ action: 'Move', target: 'prov:2' }] };
    expect(where(aReport({ neutralAt2: true, alignment: 'Evil' }), ordersOf(march), 1, 1)).toBe(1);
    expect(where(aReport({ neutralAt2: true, alignment: 'Evil' }), ordersOf(march, { 1: 'enemy' }), 1, 1)).toBe(2);
    expect(where(aReport({ neutralAt2: true, alignment: 'Good' }), ordersOf(march, { 1: 'enemy' }), 1, 1)).toBe(1);
  });
  test("an Undead realm's war declared on the form lets his column through the border at once, as an Evil realm's does", () => {
    // war without warning: the turn lets an Evil or an Undead realm's declaration stand from the first phase
    const march = { 1: [{ action: 'Move', target: 'prov:2' }] };
    expect(where(aReport({ neutralAt2: true, alignment: 'Undead' }), ordersOf(march), 1, 1)).toBe(1);
    expect(where(aReport({ neutralAt2: true, alignment: 'Undead' }), ordersOf(march, { 1: 'enemy' }), 1, 1)).toBe(2);
  });
  test("an Evil realm's war declared on the form on its ally isn't in force this turn: a neutral host on the ally's ground stands aside as before (R-305)", () => {
    // the ally (realm 1) holds province 2, where a host of realm 2 (neutral) stands; on an ally's ground a neutral host
    // stands aside (R-250). The declaration on the ally only breaks the alliance at the turn's end, so the column passes.
    const anAllysReport = () => {
      const report = aReport({ neutralAt2: true, alignment: 'Evil' });
      const p2 = report.worldMeta.provinces[2];
      return {
        ...report,
        diplomacy: {
          known: [
            { index: 1, name: 'Fernwick', relation: 'allied' },
            { index: 2, name: 'Brackmoor', relation: 'neutral' },
          ],
        },
        worldMeta: {
          ...report.worldMeta,
          provinces: report.worldMeta.provinces.map((p) =>
            p === p2 ? { ...p, characters: [{ ownerName: 'Brackmoor', armyBand: 'a small host' }] } : p,
          ),
        },
      };
    };
    const march = { 1: [{ action: 'Move', target: 'prov:2' }] };
    expect(where(anAllysReport(), ordersOf(march), 1, 1)).toBe(2);
    expect(where(anAllysReport(), ordersOf(march, { 1: 'enemy' }), 1, 1)).toBe(2);
  });
  test('on one report, an answer follows the war the form declares, not the one kept before', () => {
    const report = aReport({ neutralAt2: true, alignment: 'Evil' });
    const march = { 1: [{ action: 'Move', target: 'prov:2' }] };
    expect(where(report, ordersOf(march), 1, 1)).toBe(1);
    expect(where(report, ordersOf(march, { 1: 'enemy' }), 1, 1)).toBe(2);
  });
  test("a Move whose target field holds a value that isn't words throws the TypeError the march's reading of it threw", () => {
    // (the form's fields hold words; a number there is not read as words)
    expect(() => where(aReport(), ordersOf({ 1: [{ action: 'Move', target: 2 }] }), 1, 1)).toThrow(TypeError);
  });
  test("where he will stand is the province's id and name, a province of no name read as Unknown", () => {
    // (the name, as `prov.name || 'Unknown'` reads it)
    const march = ordersOf({ 1: [{ action: 'Move', target: 'prov:2' }] });
    const place = (report: unknown): unknown =>
      whereAHeroStandsAfterTheOrdersBefore(
        ...([report, march, 1, 1] as unknown as Parameters<typeof whereAHeroStandsAfterTheOrdersBefore>),
      );
    expect(place(aReport())).toEqual({ id: 2, name: 'Province 2' });
    const nameless = aReport();
    const two = nameless.worldMeta.provinces[2];
    if (two) two.name = '';
    expect(place(nameless)).toEqual({ id: 2, name: 'Unknown' });
  });
  test('the Move notice counts a hull double from Naval 8, not below, nor with no Naval given', () => {
    // (`(navalRaw || 0) >= 8`)
    expect([8, 7, null, undefined].map((naval) => poSeaAnalysis([], naval).navalL8)).toEqual([
      true,
      false,
      false,
      false,
    ]);
  });
  test('on one report, an answer follows the orders handed in, not the one kept before', () => {
    const report = aReport();
    expect(where(report, ordersOf({ 1: [{ action: 'Move', target: 'prov:2' }] }), 1, 1)).toBe(2);
    expect(where(report, ordersOf({}), 1, 1)).toBe(1);
    expect(where(report, ordersOf({ 1: [{ action: 'Move', target: 'prov:0' }] }), 1, 1)).toBe(0);
  });
});

describe('the first step of a march toward a far province, round defenders with no commander (R-521)', () => {
  /** A map six provinces wide and two high (id = row × 6 + column), all plains no realm holds; the hero Aldo of
   *  realm 0 in province 0 with his two companies. The provinces of `defended` hold defenders with no commander that
   *  the realm knows of. */
  function aReportOfOpenGround(defended: readonly number[]) {
    const report = aReport();
    const provinces = Array.from({ length: 12 }, (_, id) => ({
      id,
      row: Math.floor(id / 6),
      col: id % 6,
      name: `Province ${String(id)}`,
      terrain: 'plains',
      owner: null,
      ...(defended.includes(id) ? { defendersWithNoCommander: true } : {}),
    }));
    const [aldo] = report.characters;
    return {
      ...report,
      worldMeta: { cols: 6, rows: 2, provinces },
      ownedProvinces: [],
      provinceOrderData: {},
      characters: aldo ? [{ ...aldo, locationId: 0, locationName: 'Province 0' }] : [],
    };
  }
  const theStep = (defended: readonly number[]) =>
    theFirstStepOfAMarchTowardAFarProvince(
      ...([aReportOfOpenGround(defended), ordersOf({}), 1, 1, 3] as unknown as Parameters<
        typeof theFirstStepOfAMarchTowardAFarProvince
      >),
    )?.id;
  test('of two routes as short, the march takes the one that passes no defenders the realm knows of', () => {
    // from province 0 to province 3, three steps either along the top row or by the bottom row
    const open = theStep([]);
    expect(open).toBeDefined();
    const round = theStep([Number(open)]);
    expect(round).toBeDefined();
    expect(round).not.toBe(open);
    // the other way round too: with the second route's first step defended, the first is taken
    expect(theStep([Number(round)])).toBe(open);
  });
  test('the shortest route always wins: with defenders on every route as short, the march takes its first', () => {
    const open = theStep([]);
    expect(theStep([1, 2, 4, 5, 6, 7, 8, 9, 10, 11])).toBe(open);
  });
});

describe('what a hero will lead and carry, and a garrison hold, on the orders handed in', () => {
  test('a hand-over moves the company named to the comrade named in its extra', () => {
    const orders = ordersOf({ 1: [{ action: 'Leave/Transfer Army', target: 'First Spears', extra: '2' }] });
    expect(names(whatAHeroLeadsAsAPhaseBegins(aReport(), orders, 1, 1))).toEqual(['Bowmen']);
    expect(names(whatAHeroLeadsAsAPhaseBegins(aReport(), orders, 2, 1))).toEqual(['First Spears']);
    expect(names(whatAHeroLeadsAsAPhaseBegins(aReport(), orders, 1, 0))).toEqual(['First Spears', 'Bowmen']);
  });
  test("a Recruit mustered to a comrade by its boxes joins the comrade's column, not the recruiter's", () => {
    const orders = ordersOf({
      1: [
        {
          action: 'Recruit Armies',
          target: 'Spearmen,to:2',
          recruit: { musterTo: 'to:2', ticked: ['Spearmen'] },
        },
      ],
    });
    const types = (companies: unknown) =>
      (Array.isArray(companies) ? companies : []).map((a: unknown) =>
        typeof a === 'object' && a !== null && 'type' in a ? a.type : a,
      );
    expect(types(whatAHeroLeadsAsAPhaseBegins(aReport(), orders, 1, 1))).toEqual(['Spearmen', 'Archers']);
    expect(types(whatAHeroLeadsAsAPhaseBegins(aReport(), orders, 2, 1))).toEqual(['Spearmen']);
  });
  test("a Recruit's boxes are read as words, trimmed; a box of no words (or a falsy value) raises nothing", () => {
    // (a box's value, as `String(v || '').trim()` reads it)
    const orders = ordersOf({
      1: [{ action: 'Recruit Armies', target: 'Spearmen', recruit: { musterTo: null, ticked: [' Spearmen ', '', 0] } }],
    });
    const types = (companies: unknown) =>
      (Array.isArray(companies) ? companies : []).map((a: unknown) =>
        typeof a === 'object' && a !== null && 'type' in a ? a.type : a,
      );
    expect(types(whatAHeroLeadsAsAPhaseBegins(aReport(), orders, 1, 1))).toEqual(['Spearmen', 'Archers', 'Spearmen']);
  });
  test('a mercenary band ticked joins as the report shows it, a band out of view as a hired band', () => {
    const report = {
      ...aReport(),
      mercIntel: [{ id: 7, type: 'Swordsmen', quality: 'Veteran', unitName: 'Free Blades' }],
    };
    const orders = ordersOf({
      1: [
        {
          action: 'Recruit Armies',
          target: 'merc:7,merc:8',
          recruit: { musterTo: 'to:self', ticked: ['merc:7', 'merc:8'] },
        },
      ],
    });
    expect(names(whatAHeroLeadsAsAPhaseBegins(report, orders, 1, 1))).toEqual([
      'First Spears',
      'Bowmen',
      'Free Blades',
      'a hired band',
    ]);
  });
  test('a leave to the garrison: the garrison holds it once the phase is over, and in it but for the leaver', () => {
    const orders = ordersOf({ 1: [{ action: 'Leave/Transfer Army', target: 'Bowmen', extra: '-1' }] });
    expect(names(whatAGarrisonHoldsAsAPhaseBegins(aReport(), orders, 1, 1, false, undefined))).toEqual([
      'Town Watch',
      'Bowmen',
    ]);
    expect(names(whatAGarrisonHoldsAsAPhaseBegins(aReport(), orders, 1, 0, false, undefined))).toEqual(['Town Watch']);
    expect(names(whatAGarrisonHoldsAsAPhaseBegins(aReport(), orders, 1, 0, true, 2))).toEqual(['Town Watch', 'Bowmen']);
    expect(names(whatAGarrisonHoldsAsAPhaseBegins(aReport(), orders, 1, 0, true, 1))).toEqual(['Town Watch']);
  });
  test('a Send Item hands the item to the comrade beside him', () => {
    const orders = ordersOf({ 1: [{ action: 'Send Item', target: '0', extra: '2' }] });
    const carried = (heroId: number) => names(whatAHeroCarriesAsAPhaseBegins(aReport(), orders, heroId, 1));
    const itemNames = (heroId: number): unknown[] => {
      const items: unknown = whatAHeroCarriesAsAPhaseBegins(aReport(), orders, heroId, 1);
      return (Array.isArray(items) ? items : []).map((it: unknown) =>
        typeof it === 'object' && it !== null && 'name' in it ? it.name : it,
      );
    };
    expect(carried(1)).toEqual([]);
    expect(itemNames(2)).toEqual(['Sword']);
  });
  test("the column the Move note counts holds a comrade's hand-over of the same phase", () => {
    const orders = ordersOf({
      1: [{ action: 'Move', target: 'prov:2' }],
      2: [{ action: 'Leave/Transfer Army', target: 'all', extra: '1' }],
    });
    const report = aReport();
    report.characters[1]?.armies.push({ type: 'Spearmen', quality: 'Average', unitName: 'Second Spears' });
    const column: unknown = theColumnAHeroMarchesWithInAPhase(report, orders, 1, 0);
    const armies = typeof column === 'object' && column !== null && 'armies' in column ? column.armies : null;
    expect(names(armies)).toEqual(['First Spears', 'Bowmen', 'Second Spears']);
  });
  test("the column the Move note counts holds the companies a comrade's hand-over of the same phase names, and no other", () => {
    // (the companies taken from his column by name, one each)
    const orders = ordersOf({
      1: [{ action: 'Move', target: 'prov:2' }],
      2: [{ action: 'Leave/Transfer Army', target: 'Second Spears', extra: '1' }],
    });
    const report = aReport();
    report.characters[1]?.armies.push(
      { type: 'Spearmen', quality: 'Average', unitName: 'Second Spears' },
      { type: 'Archers', quality: 'Average', unitName: 'Long Bows' },
    );
    const column: unknown = theColumnAHeroMarchesWithInAPhase(report, orders, 1, 0);
    const armies = typeof column === 'object' && column !== null && 'armies' in column ? column.armies : null;
    expect(names(armies)).toEqual(['First Spears', 'Bowmen', 'Second Spears']);
  });
  test('the column the Move note counts holds the graves an earlier Skeletal Armies raises, by his Necromancy', () => {
    // (his level as the turn counts it, effSkillP: Necromancy 3 raises two)
    const report = aReport();
    const aldo = report.characters[0];
    if (!aldo) throw new Error('the staged report has no first hero');
    aldo.skills = { necromancy: 3 };
    const orders = ordersOf({
      1: [
        { action: 'Cast Spell', target: 'Skeletal Armies' },
        { action: 'Move', target: 'prov:2' },
      ],
    });
    const column: unknown = theColumnAHeroMarchesWithInAPhase(report, orders, 1, 1);
    const armies = typeof column === 'object' && column !== null && 'armies' in column ? column.armies : null;
    const grave = 'a grave you expect to raise this turn';
    expect(names(armies)).toEqual(['First Spears', 'Bowmen', grave, grave]);
  });
  test("the column the Move note counts holds the beasts an earlier Rite of the Wild Hunt binds: its row's number, at its row's grade", () => {
    // (the beasts and their grade read from the rite's row, as the field's words and the turn read them)
    const report = aReport();
    const staged = {
      ...report,
      provinceOrderData: {
        1: {
          ...report.provinceOrderData[1],
          wildHuntSources: [{ id: 1, name: 'the Grey Ring', type: 'Stone Giants', cost: 4 }],
        },
      },
    };
    const orders = ordersOf({
      1: [
        { action: 'Perform Rite', target: 'Wild Hunt' },
        { action: 'Move', target: 'prov:2' },
      ],
    });
    const column: unknown = theColumnAHeroMarchesWithInAPhase(staged, orders, 1, 1);
    const armies = typeof column === 'object' && column !== null && 'armies' in column ? column.armies : null;
    const bound = (Array.isArray(armies) ? armies : []).filter(
      (a: unknown) =>
        typeof a === 'object' &&
        a !== null &&
        'unitName' in a &&
        a.unitName === 'Stone Giants (bound by the Wild Hunt)',
    );
    const theRite = THE_ALIGNMENT_ORDERS['perform-rite'].theNumbers;
    expect(bound.map((a: unknown) => (typeof a === 'object' && a !== null && 'quality' in a ? a.quality : a))).toEqual(
      Array.from({ length: theRite.theWildHuntsBeasts.value }, () => theRite.theWildHuntsGrade.value),
    );
  });
});

describe('what the later phases read of the earlier ones, on the orders handed in', () => {
  /** Each company by its name, or its type where it has none (a recruit). */
  const labels = (companies: unknown): unknown[] =>
    (Array.isArray(companies) ? companies : []).map((a: unknown) =>
      typeof a === 'object' && a !== null && 'unitName' in a && a.unitName !== undefined
        ? a.unitName
        : typeof a === 'object' && a !== null && 'type' in a
          ? a.type
          : a,
    );
  const theColumn = (report: unknown, orders: unknown, heroId: number, ph: number) => {
    const column: unknown = theColumnAHeroMarchesWithInAPhase(
      ...([report, orders, heroId, ph] as unknown as Parameters<typeof theColumnAHeroMarchesWithInAPhase>),
    );
    return {
      armies: labels(typeof column === 'object' && column !== null && 'armies' in column ? column.armies : null),
      sameFrom: typeof column === 'object' && column !== null && 'sameFrom' in column ? column.sameFrom : null,
    };
  };
  test('the Move note counts no hand-over of the same phase from a comrade in another province (the turn refuses it)', () => {
    const report = aReport();
    const brin = report.characters[1];
    if (!brin) throw new Error('the staged report has no second hero');
    brin.locationId = 5;
    brin.locationName = 'Province 5';
    brin.armies.push({ type: 'Spearmen', quality: 'Average', unitName: 'Second Spears' });
    const orders = ordersOf({
      1: [{ action: 'Move', target: 'prov:2' }],
      2: [{ action: 'Leave/Transfer Army', target: 'all', extra: '1' }],
    });
    expect(theColumn(report, orders, 1, 0)).toEqual({ armies: ['First Spears', 'Bowmen'], sameFrom: [] });
  });
  test('a leave to the garrison takes the companies he leads as its phase begins: those he recruited the phase before too', () => {
    const orders = ordersOf({
      1: [
        { action: 'Recruit Armies', target: 'Spearmen', recruit: { musterTo: null, ticked: ['Spearmen'] } },
        { action: 'Leave/Transfer Army', target: 'all', extra: '-1' },
      ],
    });
    expect(labels(whatAGarrisonHoldsAsAPhaseBegins(aReport(), orders, 1, 2, false, undefined))).toEqual([
      'Town Watch',
      'First Spears',
      'Bowmen',
      'Spearmen',
    ]);
    expect(labels(whatAHeroLeadsAsAPhaseBegins(aReport(), orders, 1, 2))).toEqual([]);
  });
  test("beasts recruited into a comrade's column take the room of the comrade's beast command, not the recruiter's", () => {
    // Aldo (no Druid) musters two Great Bears to Brin (Druid 1, leading no beast), in a province of his realm: one joins
    // Brin, the one past his beast command the garrison
    const report = aReport();
    const brin = report.characters[1];
    if (!brin) throw new Error('the staged report has no second hero');
    brin.skills = { druid: 1 };
    const ticks = ['Great Bears', 'Great Bears', 'to:2'];
    const orders = ordersOf({
      1: [{ action: 'Recruit Armies', target: ticks.join(','), recruit: { musterTo: 'to:2', ticked: ticks } }],
    });
    const musters: unknown = whereTheCompaniesAHerosRecruitRaisesMusterOnTheseOrders(
      ...([report, orders, report.characters[0], 0, ticks] as unknown as Parameters<
        typeof whereTheCompaniesAHerosRecruitRaisesMusterOnTheseOrders
      >),
    );
    const part = (key: string) =>
      labels(typeof musters === 'object' && musters !== null && key in musters ? Reflect.get(musters, key) : null);
    expect([part('toTheColumn'), part('toTheGarrison')]).toEqual([['Great Bears'], ['Great Bears']]);
    expect(labels(whatAHeroLeadsAsAPhaseBegins(aReport(), orders, 2, 1))).toEqual([]);
    expect(labels(whatAHeroLeadsAsAPhaseBegins(report, orders, 2, 1))).toEqual(['Great Bears']);
  });
  test('the Move note takes out the company an earlier Blood Offering gave, read from his column as the offering began', () => {
    // Spring: he gives his third company to raise his first; Early Summer: he disbands the first; Late Summer: he marches
    const report = aReport();
    report.characters[0]?.armies.push({ type: 'Spearmen', quality: 'Average', unitName: 'Third Spears' });
    const orders = ordersOf({
      1: [
        { action: 'Perform Rite', target: 'Blood Offering', extra: 'S:2|E:0' },
        { action: 'Disband Army', target: 'First Spears' },
        { action: 'Move', target: 'prov:2' },
      ],
    });
    expect(labels(whatAHeroLeadsAsAPhaseBegins(report, orders, 1, 2))).toEqual(['Bowmen', 'Third Spears']);
    expect(theColumn(report, orders, 1, 2).armies).toEqual(['Bowmen']);
  });
  test('the Move note takes out the company the Blood Offering gave by its name, not the first of its type', () => {
    // (each company matched by `(unitName || type)`)
    const report = aReport();
    report.characters[0]?.armies.push({ type: 'Spearmen', quality: 'Average', unitName: 'Third Spears' });
    const orders = ordersOf({
      1: [
        { action: 'Perform Rite', target: 'Blood Offering', extra: 'S:2|E:0' },
        { action: 'Move', target: 'prov:2' },
      ],
    });
    expect(theColumn(report, orders, 1, 1).armies).toEqual(['First Spears', 'Bowmen']);
  });
});

describe('a Pick Up of a garrison in a province the realm does not hold, as the turn refuses it (R-180)', () => {
  // Brin stands in Province 1, where the Town Watch is on garrison. Held by another realm, his Pick Up takes none of it:
  // he leads nothing more, and the Watch stays in the garrison the later phases see
  test('he leads none of it, and the garrison keeps it', () => {
    const report = aReport();
    report.ownedProvinces = report.ownedProvinces.filter((p) => p.id !== 1);
    const orders = ordersOf({ 2: [{ action: 'Pick Up Army', target: 'all' }] });
    expect({
      leads: names(
        whatAHeroLeadsAsAPhaseBegins(
          ...([report, orders, 2, 1] as unknown as Parameters<typeof whatAHeroLeadsAsAPhaseBegins>),
        ),
      ),
      garrison: names(whatAGarrisonHoldsAsAPhaseBegins(report, orders, 1, 1, false, undefined)),
    }).toEqual({ leads: [], garrison: ['Town Watch'] });
  });
});

describe("the page's snapshot of the orders its form holds", () => {
  const theDocument: unknown = Reflect.get(globalThis, 'document');
  afterEach(() => {
    Reflect.set(globalThis, 'document', theDocument);
  });
  test('each field the form shows, a Recruit’s boxes and its "Muster to"; a field the form doesn’t show is absent', () => {
    const fields: Record<string, string> = {
      'po-action-1-0': 'Recruit Armies',
      'po-target-1-0': 'Spearmen,to:2',
      'po-extra-2-3': '1',
    };
    const box = (value: string) => ({ value });
    Reflect.set(globalThis, 'document', {
      getElementById: (id: string) => {
        if (id === 'po-target-wrap-1-0')
          return {
            querySelector: (s: string) => (s === '.po-recruit-dest' ? box('to:2') : null),
            querySelectorAll: (s: string) => (s === 'input[type="checkbox"]:checked' ? [box('Spearmen')] : []),
          };
        return id in fields ? box(fields[id] ?? '') : null;
      },
    });
    const orders = theOrdersTheFormHolds(aReport());
    expect(orders.declarations).toBeNull();
    Reflect.set(globalThis, 'diploChoices', { 1: 'enemy' });
    expect(theOrdersTheFormHolds(aReport()).declarations).toEqual({ 1: 'enemy' });
    Reflect.deleteProperty(globalThis, 'diploChoices');
    expect(orders.byHero['1']?.[0]).toEqual({
      action: 'Recruit Armies',
      target: 'Spearmen,to:2',
      recruit: { musterTo: 'to:2', ticked: ['Spearmen'] },
    });
    expect(orders.byHero['2']?.[3]).toEqual({ extra: '1' });
    expect(orders.byHero['2']?.[0]).toEqual({});
    expect(orders.byHero['1']).toHaveLength(6);
  });
});

describe('a hand-over and a Pick Up out on open water, as the turn does them (R-171)', () => {
  /** The staged report with province 1 open sea, where both heroes stand: Aldo leads the Galleon Fleet "Sea Wolf" and
   *  the Spearmen "First Spears" (one berth, one company of foot aboard: full); Brin leads the Galleon Fleet "Grey Gull"
   *  (one berth, empty) where `brinHasAShip`, else nothing; the sea's garrison holds two companies of Spearmen. */
  function aReportAtSea({ brinHasAShip = true } = {}) {
    const report = aReport();
    const sea = report.worldMeta.provinces.find((p) => p.id === 1);
    if (sea) sea.terrain = 'sea';
    const [aldo, brin] = report.characters;
    if (aldo) aldo.armies = [{ type: 'Galleon Fleet', quality: 'Average', unitName: 'Sea Wolf' }, ...aldo.armies];
    aldo?.armies.splice(2);
    if (brin && brinHasAShip) brin.armies = [{ type: 'Galleon Fleet', quality: 'Average', unitName: 'Grey Gull' }];
    report.provinceOrderData = {
      1: {
        garrisonArmies: [
          { type: 'Spearmen', quality: 'Average', unitName: 'Harbour Spears' },
          { type: 'Spearmen', quality: 'Average', unitName: 'Quay Spears' },
        ],
      },
    };
    return report;
  }
  const leads = (report: unknown, orders: unknown, heroId: number, upTo: number) =>
    names(
      whatAHeroLeadsAsAPhaseBegins(
        ...([report, orders, heroId, upTo] as unknown as Parameters<typeof whatAHeroLeadsAsAPhaseBegins>),
      ),
    );
  test("a hand-over that would leave the giver's column without ships to carry it is refused: both columns stay", () => {
    const orders = ordersOf({ 1: [{ action: 'Leave/Transfer Army', target: 'Sea Wolf', extra: '2' }] });
    expect(leads(aReportAtSea(), orders, 1, 1)).toEqual(['Sea Wolf', 'First Spears']);
    expect(leads(aReportAtSea(), orders, 2, 1)).toEqual(['Grey Gull']);
    const toTheSea = ordersOf({ 1: [{ action: 'Leave/Transfer Army', target: 'Sea Wolf', extra: '-1' }] });
    expect(leads(aReportAtSea(), toTheSea, 1, 1)).toEqual(['Sea Wolf', 'First Spears']);
    expect(names(whatAGarrisonHoldsAsAPhaseBegins(aReportAtSea(), toTheSea, 1, 1, false, undefined))).toEqual([
      'Harbour Spears',
      'Quay Spears',
    ]);
  });
  test("a hand-over the recipient's ships could not carry is refused; one they can carry goes", () => {
    const orders = ordersOf({ 1: [{ action: 'Leave/Transfer Army', target: 'First Spears', extra: '2' }] });
    expect(leads(aReportAtSea({ brinHasAShip: false }), orders, 1, 1)).toEqual(['Sea Wolf', 'First Spears']);
    expect(leads(aReportAtSea({ brinHasAShip: false }), orders, 2, 1)).toEqual([]);
    expect(leads(aReportAtSea(), orders, 1, 1)).toEqual(['Sea Wolf']);
    expect(leads(aReportAtSea(), orders, 2, 1)).toEqual(['Grey Gull', 'First Spears']);
  });
  test('the Move note counts no hand-over of the same phase the marching column could not carry', () => {
    const orders = ordersOf({
      1: [{ action: 'Move', target: 'prov:2' }],
      2: [{ action: 'Leave/Transfer Army', target: 'Grey Gull', extra: '1' }],
    });
    const column: unknown = theColumnAHeroMarchesWithInAPhase(aReportAtSea(), orders, 1, 0);
    const armies = typeof column === 'object' && column !== null && 'armies' in column ? column.armies : null;
    // Brin would be left with nothing: his hand-over of his only ship leaves no column to carry, so it goes
    expect(names(armies)).toEqual(['Sea Wolf', 'First Spears', 'Grey Gull']);
    const refused = ordersOf({
      1: [{ action: 'Move', target: 'prov:2' }],
      2: [{ action: 'Leave/Transfer Army', target: 'Deck Spears', extra: '1' }],
    });
    const report = aReportAtSea();
    report.characters[1]?.armies.push({ type: 'Spearmen', quality: 'Average', unitName: 'Deck Spears' });
    const column2: unknown = theColumnAHeroMarchesWithInAPhase(report, refused, 1, 0);
    const armies2 = typeof column2 === 'object' && column2 !== null && 'armies' in column2 ? column2.armies : null;
    expect(names(armies2)).toEqual(['Sea Wolf', 'First Spears']);
  });
  test("a Pick Up at sea takes aboard only what the leader's ships can carry; the rest stay in the garrison", () => {
    const orders = ordersOf({ 2: [{ action: 'Pick Up Army', target: 'all' }] });
    expect(leads(aReportAtSea(), orders, 2, 1)).toEqual(['Grey Gull', 'Quay Spears']);
    expect(names(whatAGarrisonHoldsAsAPhaseBegins(aReportAtSea(), orders, 1, 1, false, undefined))).toEqual([
      'Harbour Spears',
    ]);
  });
});
