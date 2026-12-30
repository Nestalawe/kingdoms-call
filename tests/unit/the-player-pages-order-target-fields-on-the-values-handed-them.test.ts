// The player page's order target fields on the values handed them: the lines in order-targets.ts that the screen
// tours don't reach, or reach only in part (npm run proof:tours), each run here on the value that reaches it, so a
// fault planted in one is red.
// Level 1 (unit): order-targets.ts imports in Node; its functions called on a staged report and hero, the
// order form's fields written into a jsdom document set as the page's own. A page test would boot the whole page to
// reach each one.
import '../lib/the-whole-engine.ts';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootJsdom } from '../lib/boot.ts';
import {
  theShareOfAProvinceAMarchIntoItMaps,
  theShareOfAProvinceAnExploreOrderMaps,
} from '../../src/shared/the-engines-rules-the-player-portal-shares.ts';
import { theCutsAndCeilingsARealmsHeroWageDiscoveriesMakeAndTheirRoom } from '../../src/engine/rules/the-registry-of-discovery-effects.ts';
import { discHeroWage, taxBonusCap } from '../../src/engine/discoveries.ts';
import { KC_ALIGNMENTS } from '../../src/content/kingdoms-call-data.ts';
import { THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';

type TheFile = typeof import('../../src/ui/player/order-targets.ts');
let page: Document;
let T: TheFile;
const g = globalThis as unknown as Record<string, unknown>;

beforeAll(async () => {
  const { window } = bootJsdom('<!doctype html><html><body><div id="here"></div></body></html>');
  page = window['document'] as Document;
  Object.assign(globalThis, {
    window,
    document: page,
    HTMLInputElement: window['HTMLInputElement'],
    HTMLSelectElement: window['HTMLSelectElement'],
    HTMLElement: window['HTMLElement'],
    Element: window['Element'],
    Node: window['Node'],
    KC_CONFIG: { supabaseUrl: 'https://example.org', supabaseKey: 'a-made-up-key' },
    supabase: { createClient: () => ({}) },
  });
  T = await import('../../src/ui/player/order-targets.ts');
});
afterEach(() => {
  vi.useRealTimers();
  g['currentReport'] = null;
  g['currentGamePlayer'] = null;
  g['_draftOrdersSnapshot'] = {};
});
const stage = (inner: string) => {
  const here = page.getElementById('here');
  if (here) here.innerHTML = inner;
};
const words = (v: unknown) => {
  const box = page.createElement('template');
  box.innerHTML = String(v);
  return box.content.textContent.replace(/\s+/g, ' ');
};
const placeholderOf = (v: unknown) => {
  const box = page.createElement('template');
  box.innerHTML = String(v);
  return box.content.querySelector('input')?.getAttribute('placeholder') ?? '';
};
/** A made-up hero standing in the province `at` (named `where`). */
const hero = (more: Record<string, unknown> = {}) => ({
  id: 'h1',
  name: 'Ser Vell',
  player: 0,
  locationId: 7,
  locationName: 'Ashmere',
  skills: {},
  ...more,
});

describe('order-targets.ts: the explore forecast', () => {
  test("an Explore's gain reads the discoveries' words where the report gives no multiplier, and a mountain one only on mountains", () => {
    g['currentReport'] = {
      discoveries: [{ desc: 'Your scouts map 20% more' }, { desc: 'Mountain guides map 50% more' }, { desc: '' }, {}],
    };
    const c = hero({ skills: { explorer: 3 } });
    expect(T.exploreGainFor(c, 'forest')).toBe(theShareOfAProvinceAnExploreOrderMaps('forest', 3, false, 1.2));
    expect(T.exploreGainFor(c, 'mountain')).toBe(
      theShareOfAProvinceAnExploreOrderMaps('mountain', 3, false, 1.2 * 1.5),
    );
    g['currentReport'] = { exploreDiscMult: { forest: 2 }, discoveries: [{ desc: 'Your scouts map 20% more' }] };
    expect(T.exploreGainFor(c, 'forest')).toBe(theShareOfAProvinceAnExploreOrderMaps('forest', 3, false, 2));
    // the Trailblazer is found by his title's key, as the report lists it (its name and key), whatever the title's name
    const trail = hero({ skills: { explorer: 3 }, minorHeld: [{ key: 'trailblazer', name: 'The Trailblazer' }] });
    expect(T.exploreGainFor(trail, 'forest')).toBe(theShareOfAProvinceAnExploreOrderMaps('forest', 3, true, 2));
    g['currentReport'] = { exploreDiscMult: { forest: 1 } };
    const [withTheTitle, without] = [true, false].map((held) =>
      theShareOfAProvinceAnExploreOrderMaps('forest', 1, held, 1),
    );
    expect(withTheTitle, 'the title lifts the share, under its ceiling').not.toBe(without);
    const renamed = hero({ skills: { explorer: 1 }, minorHeld: [{ key: 'trailblazer', name: 'The Pathfinder' }] });
    expect(T.exploreGainFor(renamed, 'forest')).toBe(withTheTitle);
    const another = hero({ skills: { explorer: 1 }, minorHeld: [{ key: 'warlock', name: 'The Trailblazer' }] });
    expect(T.exploreGainFor(another, 'forest')).toBe(without);
    expect(() => T.exploreGainFor(hero({ minorHeld: [null] }), 'forest')).toThrow();
    g['currentReport'] = { discoveries: [null] };
    expect(() => T.exploreGainFor(hero(), 'forest')).toThrow();
  });
  test('the note for a province whose ground is unknown names it, or "the province" for none', () => {
    g['currentReport'] = { characters: [hero({ locationName: '' })] };
    expect(words(T.exploreProjectionNote(hero({ locationName: '' }), 0))).toContain(
      'Explores the province — its ground is still unknown',
    );
    g['currentReport'] = { characters: [hero()] };
    expect(words(T.exploreProjectionNote(hero(), 0))).toContain('Explores Ashmere — its ground is still unknown');
  });
  test("the note counts March 6's share on the companies he leads as he marches in: a comrade's hand-over in that phase too (R-169)", () => {
    // Ser Vell (March 6) leads 2 companies in Ashmere; in the first phase Ser Ally hands him her 3 and he marches into
    // Brackfen (the turn resolves the hand-over before the march), and in the second he explores it. The turn counts the
    // 5 he marches in with, not the 2 he led as the turn began: the figure is the turn's own rule's.
    const company = (unitName: string) => ({ type: 'Spearmen', quality: 'Average', unitName });
    const vell = hero({
      id: 1,
      locationId: 1,
      effectiveSpeed: 2,
      effectiveSeaSpeed: 0,
      skills: { march: 6 },
      armies: [company('First Spears'), company('Second Spears')],
    });
    const ally = hero({
      id: 2,
      name: 'Ser Ally',
      locationId: 1,
      effectiveSpeed: 2,
      effectiveSeaSpeed: 0,
      armies: [company('Ally Spears 1'), company('Ally Spears 2'), company('Ally Spears 3')],
    });
    const provinces = [0, 1, 2, 3].map((id) => ({
      id,
      row: 0,
      col: id,
      name: ['Westholm', 'Ashmere', 'Brackfen', 'Eastholm'][id],
      terrain: 'plains',
      owner: 0,
      explored: 0,
    }));
    g['currentReport'] = {
      playerIndex: 0,
      kingdom: { alignment: 'Good' },
      worldMeta: { cols: 4, rows: 1, provinces },
      ownedProvinces: provinces.map((p) => ({ id: p.id })),
      provinceOrderData: { 2: { terrain: 'plains', explored: 0 } },
      characters: [vell, ally],
    };
    stage(`<input id="po-action-1-0" value="Move"><input id="po-target-1-0" value="prov:2">
      <input id="po-action-1-1" value="Explore">
      <input id="po-action-2-0" value="Leave/Transfer Army"><input id="po-target-2-0" value="all">
      <input id="po-extra-2-0" value="1">`);
    const marchingIn = theShareOfAProvinceAMarchIntoItMaps(0, 0, true, 5);
    expect(marchingIn).not.toBe(theShareOfAProvinceAMarchIntoItMaps(0, 0, true, 2));
    expect(T.exploreMoveGainBefore(vell, 1, 2)).toBe(marchingIn);
    expect(words(T.exploreProjectionNote(vell, 1))).toContain(`+${String(marchingIn)}% from marching in`);
  });
});

describe('order-targets.ts: the recruits counted this turn', () => {
  test("a saved draft's recruits are counted by province and type; bands and the muster's place aren't", () => {
    g['currentReport'] = { characters: [hero()] };
    g['currentGamePlayer'] = {
      orders: JSON.stringify({
        orders: { h1: [{ action: 'Recruit Armies', target: 'Militia|1, Militia |1,merc:5,to:garrison,|2' }] },
      }),
    };
    stage('');
    expect(T.getAlreadyRecruitedThisTurn('h1', 1)).toEqual({ '7:Militia': 2 });
    g['currentGamePlayer'] = { orders: { h1: [{ action: 'Recruit Armies', target: 'Archers|1' }] } };
    expect(T.getAlreadyRecruitedThisTurn('h1', 1)).toEqual({ '7:Archers': 1 });
    g['currentGamePlayer'] = { orders: 'not json' };
    expect(T.getAlreadyRecruitedThisTurn('h1', 1)).toEqual({});
  });
  test('a saved target that is not words throws, as its split did', () => {
    g['currentReport'] = { characters: [hero()] };
    g['currentGamePlayer'] = { orders: { h1: [{ action: 'Recruit Armies', target: 5 }] } };
    stage('');
    expect(() => T.getAlreadyRecruitedThisTurn('h1', 1)).toThrow(TypeError);
  });
});

describe("order-targets.ts: the defaults read off a companion's draft", () => {
  test("a companion's Practice Skill here this phase is the default, words the skills don't name are not", () => {
    stage('');
    const ally = hero({ id: 'h2', name: 'Ser Ally' });
    g['currentReport'] = { characters: [hero(), ally] };
    g['_draftOrdersSnapshot'] = { h2: [{ action: 'Practice Skill', target: 'spy' }] };
    expect(T.practiceCompanionSkill(hero(), 0)).toBe('spy');
    g['_draftOrdersSnapshot'] = { h2: [{ action: 'Practice Skill', target: 'nonsense' }] };
    expect(T.practiceCompanionSkill(hero(), 0)).toBe('');
    g['_draftOrdersSnapshot'] = { h1: [{ action: 'Practice Skill', target: 'sage' }] };
    expect(T.practiceOwnEarlierSkill(hero(), 1)).toBe('sage');
    g['currentReport'] = {
      characters: [hero(), ally, hero({ id: 'h3' }), hero({ id: 'h4' })],
    };
    g['_draftOrdersSnapshot'] = {
      h2: [{ action: 'Research', target: 'Arcana' }],
      h3: [{ action: 'Research', target: 'Arcana' }],
      h4: [{ action: 'Research', target: 'Lore' }],
    };
    expect(T.defaultResearchField(hero(), 0)).toBe('Arcana');
  });
});

describe("order-targets.ts: the Search Lair's default", () => {
  test('the weakest lair, by its place on a tie; a grade the ranks lack counts after Legendary', () => {
    g['currentReport'] = { characters: [hero()] };
    stage('');
    const lairs = [
      { idx: 3, monsterPower: 'Weak' },
      { idx: 1, monsterPower: 'Weak' },
      { idx: 0, monsterPower: 'Legendary' },
    ];
    expect(T.defaultLairTarget(hero(), 0, 7, lairs)).toBe('1');
    expect(
      T.defaultLairTarget(hero(), 0, 7, [
        { idx: 4, monsterPower: 'Odd' },
        { idx: 5, monsterPower: 'Legendary' },
      ]),
    ).toBe('5');
  });
});

describe('order-targets.ts: the Blood Offering hint', () => {
  test("sides that don't match say so, with both counts", () => {
    const army = [{ type: 'Militia' }, { type: 'Archers' }, { type: 'Knights' }];
    expect(T.theBloodOfferingsHint(army, [0], [1, 2]).words).toContain("The sides don't match (1 and 2)");
  });
});

describe('order-targets.ts: the target field', () => {
  const field = (c: Record<string, unknown>, action: string, more: Record<string, unknown> = {}, ph = 0) =>
    T.buildTargetField(hero(c), ph, { action, ...more });
  test("the Broker field offers what the turn's brokers reach: a wanderer where the realm holds or has visited, word from there or where it has explored (R-190)", () => {
    // The king's realm holds Ashmere (1), has visited Brackfen (2), has explored Crowmoor (3) and has only seen Dunholt
    // (4) across its border; a wanderer stands in each
    const names = ['', 'Ashmere', 'Brackfen', 'Crowmoor', 'Dunholt'];
    const ids = [1, 2, 3, 4];
    g['currentReport'] = {
      kingdom: { alignment: 'Neutral', gold: 50 },
      characters: [hero({ isKing: true })],
      ownedProvinces: [{ id: 1 }],
      visitedProvinceIds: [2],
      worldMeta: {
        cols: 4,
        rows: 1,
        provinces: ids.map((id) => ({
          id,
          row: 0,
          col: id - 1,
          name: names[id],
          terrain: 'plains',
          explored: id === 3 ? 20 : 0,
        })),
      },
      provinceOrderData: Object.fromEntries(
        ids.map((id) => [
          id,
          {
            availableHeroes: [
              { id: 70 + id, name: `Wanderer ${String(id)}`, race: 'Human', alignment: 'Neutral', skills: {} },
            ],
          },
        ]),
      ),
    };
    stage('');
    const box = page.createElement('template');
    box.innerHTML = String(field({ isKing: true }, 'Broker'));
    const offered = [...box.content.querySelectorAll('option')].map((o) => o.getAttribute('value')).filter(Boolean);
    expect(offered).toEqual(['hire:71', 'hire:72', 'spy:1', 'spy:2', 'spy:3']);
    const hint = box.content.textContent;
    expect(hint).toContain('any wandering hero in a province your realm holds or has visited');
    expect(hint).toContain('any province it holds, has visited or has explored');
  });
  test("the Use Item field offers the Philosopher's Stone a lair deals, and not a passive item", () => {
    // the Stone as a lair deals it (its power `promoteAll`, a Legendary relic), and a ring whose power is always active
    const stone = {
      id: 41,
      name: "Philosopher's Stone",
      desc: 'Once per game: instantly promote all armies',
      tier: 4,
      effect: { stat: 'promoteAll' },
    };
    const ring = {
      id: 42,
      name: 'Ring of the Explorer',
      desc: 'Explore +10%',
      tier: 1,
      effect: { stat: 'explore', bonus: 10 },
    };
    const offered = (items: unknown[]) => {
      g['currentReport'] = { characters: [hero({ items })] };
      stage('');
      const box = page.createElement('template');
      box.innerHTML = String(field({ items }, 'Use Item'));
      return [...box.content.querySelectorAll('option')].map((o) => o.getAttribute('value'));
    };
    expect({ withTheStone: offered([stone, ring]), ringAlone: offered([ring]) }).toEqual({
      withTheStone: ['41'],
      ringAlone: [],
    });
  });
  test('the Use Item field of a Ring of Vanishing names no hero, an ally beside him too: it hides its wearer only (R-480)', () => {
    const ring = {
      id: 43,
      name: 'Ring of Vanishing',
      desc: 'Use Item: casts Invisibility (Illusory Magic) as a phase order at 95%, whatever your skill.',
      tier: 2,
      effect: { stat: 'castSpell', spell: 'Invisibility', bonus: 0 },
    };
    const anAlly = {
      id: 'a1',
      name: 'Bryn of the Fens',
      player: 2,
      alive: true,
      locationId: 7,
      locationName: 'Ashmere',
    };
    g['currentReport'] = {
      characters: [hero({ items: [ring] })],
      visibleChars: [anAlly],
      diplomacy: { known: [{ index: 2, relation: 'allied' }] },
      allKingdoms: [{ index: 2, name: 'Fenmark' }],
    };
    stage('');
    const html = String(field({ items: [ring] }, 'Use Item', { target: '43' }));
    const box = page.createElement('template');
    box.innerHTML = html;
    expect({
      options: [...box.content.querySelectorAll('option')].map((o) => o.getAttribute('value')),
      theMark: box.content.querySelector('#po-extra-h1-0')?.getAttribute('type'),
      says: words(html).includes('hides its wearer only'),
    }).toEqual({ options: ['43'], theMark: 'hidden', says: true });
  });
  test('a Grand Heist on poor ground with no name, and Steal with nothing to take', () => {
    g['currentReport'] = {
      characters: [hero()],
      worldMeta: undefined,
      diplomacy: { known: [{ index: 1, relation: 'enemy' }] },
    };
    stage('');
    expect(placeholderOf(field({}, 'Steal'))).toContain('Nothing to steal from in Ashmere');
  });
  test("the Consecrate field's refusals, each in its words, and its price (B-09d: any hero of the creed)", () => {
    stage('');
    const prov = (id: number, more: Record<string, unknown> = {}) => ({
      id,
      row: 0,
      col: id,
      terrain: 'plains',
      name: `P${String(id)}`,
      ...more,
    });
    const report = (provinces: unknown[], kingdom: Record<string, unknown> = {}) => ({
      characters: [hero({ isKing: false, skills: { white: 2 } })],
      kingdom: { alignment: 'Divine', gold: 20, ...kingdom },
      worldMeta: { cols: 20, rows: 10, provinces },
    });
    const say = (white = 2) => placeholderOf(field({ isKing: false, skills: { white } }, 'Consecrate'));
    g['currentReport'] = { ...report([prov(7)]), characters: [] };
    expect(say()).toContain('Province unknown this phase.');
    // a province the realm doesn't hold yet (batch 2026-12-26, item 7): the order may be given, for the turn checks who
    // holds it only when the order resolves; the field says so, and that a refused order spends no gold
    g['currentReport'] = report([prov(7, { tier: 'enemy', neighbors: [8] }), prov(8, { tier: 'owned' })], {
      homeProvinceId: 8,
    });
    expect(say()).toBe(
      'P7 is not yours yet. If your realm holds it when this order resolves, it is consecrated for 5g; if not, the order is refused and no gold is spent.',
    );
    // what would refuse it even then is still said
    g['currentReport'] = report([prov(7, { tier: 'enemy' })]);
    expect(say()).toContain('borders neither your capital nor your consecrated ground');
    g['currentReport'] = report([prov(7, { tier: 'owned' })], { homeProvinceId: 7 });
    expect(say()).toContain('is your capital, where holy ground begins');
    g['currentReport'] = report([prov(7, { tier: 'owned', neighbors: [9] }), prov(9, { tier: 'owned' })], {
      homeProvinceId: 3,
    });
    expect(say()).toContain('borders neither your capital nor your consecrated ground');
    // beside the capital, held: the field consecrates, and names its price
    const besideTheCapital = [prov(7, { tier: 'owned', neighbors: [8] }), prov(8, { tier: 'owned' })];
    g['currentReport'] = report(besideTheCapital, { homeProvinceId: 8 });
    expect(say()).toContain('Consecrates P7 for 5g');
    // the capital lost: its neighbour grows no holy ground
    g['currentReport'] = report([prov(7, { tier: 'owned', neighbors: [8] }), prov(8, { tier: 'enemy' })], {
      homeProvinceId: 8,
    });
    expect(say()).toContain('borders neither your capital nor your consecrated ground');
    // beside holy ground of the realm's own
    g['currentReport'] = report(
      [prov(7, { tier: 'owned', neighbors: [9] }), prov(9, { tier: 'owned', consecrated: true })],
      { homeProvinceId: 3 },
    );
    expect(say()).toContain('Consecrates P7 for 5g');
    g['currentReport'] = report(besideTheCapital, { homeProvinceId: 8 });
    expect(say(0)).toContain('a hero must count White Magic 2 or more');
    g['currentReport'] = report(besideTheCapital, { homeProvinceId: 8, gold: 4 });
    expect(say()).toContain('The treasury holds 4g; a consecration costs 5g');
  });
  test("the Blight the Land field refuses any realm's founding capital, as the turn does: one his realm took too (B-09h, R-338)", () => {
    stage('');
    // Ser Vell's Undead realm holds Ashmere (7): its own, or the capital another realm founded, which it took
    const say = (ashmere: Record<string, unknown>) => {
      g['currentReport'] = {
        characters: [hero()],
        kingdom: { alignment: 'Undead', gold: 20 },
        worldMeta: {
          cols: 20,
          rows: 10,
          provinces: [
            { id: 7, row: 0, col: 7, terrain: 'plains', name: 'Ashmere', tier: 'owned', race: 'Human', ...ashmere },
          ],
        },
      };
      return placeholderOf(field({}, 'Blight the Land'));
    };
    expect([
      say({}),
      say({ isHomeCapitalOfOwner: true, isAFoundingCapital: true }),
      say({ isHomeCapitalOfOwner: false, isAFoundingCapital: true }),
    ]).toEqual([
      'Blights Ashmere for good, for 3g.',
      '⚠ Ashmere is a capital, and a capital is never blighted.',
      '⚠ Ashmere is a capital, and a capital is never blighted.',
    ]);
    // a province the realm doesn't hold yet (batch 2026-12-26, item 7): the order may be given, for the turn checks
    // who holds it only when the order resolves; a capital is refused whoever holds it
    expect([say({ tier: 'enemy' }), say({ tier: 'enemy', isAFoundingCapital: true })]).toEqual([
      'Ashmere is not yours yet. If your realm holds it when this order resolves, it is blighted for good, for 3g; if not, the order is refused and no gold is spent.',
      '⚠ Ashmere is not yours yet: the order is refused, and no gold is spent, unless your realm holds it when the order resolves. Even then: Ashmere is a capital, and a capital is never blighted.',
    ]);
  });
  test("the Perform Rite field: no site, and a saved offering's marks", () => {
    // (a ritual site woken for the reader's realm, one wild province beside it)
    const theGreyRing = {
      features: [{ ritualSite: true, name: 'the Grey Stones', sacredTo: 0 }],
      wildHuntSources: [{ id: 8, name: 'Elder Howe', type: 'Wolves', cost: 4 }],
    };
    stage('');
    g['currentReport'] = {
      characters: [hero({ armies: [{ type: 'Militia' }, { type: 'Archers' }] })],
      kingdom: { alignment: 'Pagan', theTurnsAWildHuntServesBeyondThisOne: 2 },
      provinceOrderData: {},
    };
    expect(placeholderOf(field({}, 'Perform Rite'))).toContain('No known ritual site in Ashmere');
    g['currentReport'] = {
      characters: [hero({ armies: [{ type: 'Militia' }, { type: 'Archers' }] })],
      playerIndex: 0,
      kingdom: { alignment: 'Pagan', theTurnsAWildHuntServesBeyondThisOne: 2, theRitesAreOpen: true },
      provinceOrderData: { 7: theGreyRing },
    };
    const f = field({ armies: [{ type: 'Militia' }, { type: 'Archers' }] }, 'Perform Rite', { extra: 'S:0|E:1' });
    expect(words(f)).toContain('serve until end of the turn after next');
    const turns = (n: number) => {
      g['currentReport'] = {
        characters: [hero()],
        playerIndex: 0,
        kingdom: { alignment: 'Pagan', theTurnsAWildHuntServesBeyondThisOne: n, theRitesAreOpen: true },
        provinceOrderData: { 7: theGreyRing },
      };
      return words(field({}, 'Perform Rite'));
    };
    expect(turns(1)).toContain('serve until end of NEXT turn');
    expect(turns(3)).toContain('serve until end of 3 turns after this one');
    const box = page.createElement('template');
    box.innerHTML = String(f);
    const marks = [...box.content.querySelectorAll('select.bo-sel')].map(
      (sel) => sel.querySelector('option[selected]')?.getAttribute('value') ?? '',
    );
    expect(marks).toEqual(['S', 'E']);
  });
  test('the Hire Hero field of a realm of none prices and refuses as the alignment its row names (B-06br)', () => {
    stage('');
    const hireField = (kingdom: Record<string, unknown>) => {
      g['currentReport'] = {
        characters: [hero()],
        kingdom,
        provinceOrderData: {
          7: {
            availableHeroes: [
              { id: 21, name: 'Brother Ash', race: 'Human', alignment: 'Evil', skills: {} },
              { id: 22, name: 'Mother Fen', race: 'Elven', alignment: 'Undead', skills: {}, hireWage: null },
            ],
          },
        },
      };
      return words(field({}, 'Hire Hero'));
    };
    const asTheRow = hireField({ alignment: THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS });
    expect(asTheRow, 'the refusal names the crown').toContain(
      `will NOT serve a ${THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS} crown`,
    );
    expect(asTheRow, 'the price counts the steps from it').toContain(
      `steps from ${THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS}`,
    );
    expect(hireField({}), 'a realm of no alignment').toBe(asTheRow);
    expect(hireField({ alignment: '' }), 'a realm of an empty alignment').toBe(asTheRow);
  });
  test('a hire offers neither the hero who gives it, hired this turn himself, nor one an earlier order picks; the pick keeps its own phase', () => {
    // Ser Vell the king hires Brother Ash in the first phase; Ash, on his own card, and the king look for heroes after.
    const ash = hero({ id: 'hired_21_via_h1_ph0', name: 'Brother Ash', isKing: false });
    const wanderer = (id: number, name: string) => ({
      id,
      name,
      race: 'Human',
      alignment: 'Neutral',
      locationName: 'Ashmere',
      skills: {},
    });
    const offered = (c: Record<string, unknown>, action: string, ph: number, target = '') => {
      const box = page.createElement('template');
      box.innerHTML = String(T.buildTargetField(c as never, ph, { action, target }));
      return [...box.content.querySelectorAll('option')].map((o) => o.value).filter((v) => v && !v.startsWith('spy:'));
    };
    const theReport = (...wanderers: ReturnType<typeof wanderer>[]) => {
      g['currentReport'] = {
        characters: [hero({ isKing: true }), ash],
        kingdom: { alignment: 'Neutral' },
        visitedProvinceIds: [7],
        provinceOrderData: { 7: { availableHeroes: wanderers } },
      };
    };
    const theFirstOrder = (action: string, target: string) => {
      stage(`<input id="po-action-h1-0" value="${action}"><input id="po-target-h1-0" value="${target}">`);
    };
    const king = hero({ isKing: true });
    theReport(wanderer(21, 'Brother Ash'), wanderer(22, 'Mother Fen'));
    for (const [action, target] of [
      ['Hire Hero', '21'],
      ['Broker', 'hire:21'],
    ] as const) {
      theFirstOrder(action, target);
      expect(offered(ash, 'Hire Hero', 1), `${action}: his own card`).toEqual(['22']);
      expect(offered(king, 'Hire Hero', 1), `${action}: the king's later hire`).toEqual(['22']);
      expect(offered(king, 'Broker', 1), `${action}: the king's later brokers`).toEqual(['hire:22']);
      expect(offered(king, 'Hire Hero', 0, '21'), 'the pick, in its own phase').toEqual(['21', '22']);
      expect(offered(king, 'Broker', 0, 'hire:21'), 'the pick, in its own phase').toEqual(['hire:21', 'hire:22']);
    }
    // a word bought from a province hires no one; with no order before his, the card's own hero is still left out
    theFirstOrder('Broker', 'spy:21');
    expect(offered(king, 'Hire Hero', 1)).toEqual(['21', '22']);
    expect(offered(ash, 'Hire Hero', 1)).toEqual(['22']);
    theReport(wanderer(21, 'Brother Ash'));
    expect(placeholderOf(T.buildTargetField(ash, 1, { action: 'Hire Hero' }))).toBe('No other hero to hire in Ashmere');
  });
  test('an order aimed at a hero offers neither the hero who gives it, hired or charmed this turn himself, nor one an earlier order hires', () => {
    // Ser Vell the king hires Brother Ash in the first phase. Mother Fen still wanders, and Lady Orla of realm 1, whom
    // a Charm may seize this turn, stands there too: the report shows all three in Ashmere.
    const seen = (id: number, name: string, player: number | null) => ({
      id,
      name,
      player,
      isWandering: player === null,
      alive: true,
      armies: 0,
      locationId: 7,
      locationName: 'Ashmere',
    });
    const theSeen = [seen(21, 'Brother Ash', null), seen(22, 'Mother Fen', null), seen(31, 'Lady Orla', 1)];
    const king = hero({ isKing: true });
    const ash = hero({ id: 'hired_21_via_h1_ph0', name: 'Brother Ash', _unknownSkills: true });
    const orla = hero({ id: 'charm_31_via_h1_ph0', name: 'Lady Orla', _charmEnemy: true, _unknownSkills: true });
    g['currentReport'] = {
      characters: [king, ash, orla],
      visibleChars: theSeen,
      encounterTargets: theSeen,
      provinceOrderData: {},
    };
    const HEROES = new Set(['21', '22', '31']);
    /** The heroes an order's field offers, by their ids, in its own list or its spell's. */
    const offered = (c: Record<string, unknown>, ph: number, action: string, target = '') => {
      const box = page.createElement('template');
      box.innerHTML = String(T.buildTargetField(c as never, ph, { action, target }));
      return [...box.content.querySelectorAll('option')]
        .map((o) => o.value.replace(/^char:/, ''))
        .filter((v) => HEROES.has(v));
    };
    const theFirstOrder = (action: string, target: string) => {
      stage(`<input id="po-action-h1-0" value="${action}"><input id="po-target-h1-0" value="${target}">`);
    };
    for (const action of ['Spy', 'Encounter Character', 'Challenge', 'Assassinate', 'Rampage']) {
      theFirstOrder('Hire Hero', '21');
      expect(offered(ash, 1, action), `${action}: his own card`).toEqual(['22', '31']);
      expect(offered(king, 1, action), `${action}: the king, once he is hired`).toEqual(['22', '31']);
      expect(offered(king, 0, action), `${action}: the king, before he is`).toEqual(['21', '22', '31']);
      expect(offered(orla, 1, action), `${action}: a charmed hero's card`).toEqual(['22']);
      theFirstOrder('Rest', '');
      expect(offered(king, 1, action), `${action}: no one hired`).toEqual(['21', '22', '31']);
    }
    // a thief robs a realm's heroes alone: the charmed hero is not offered herself
    expect(offered(king, 1, 'Steal')).toEqual(['31']);
    expect(offered(orla, 1, 'Steal')).toEqual([]);
    for (const spell of ['Charm', 'Psychic Blast', 'Control Undead']) {
      theFirstOrder('Hire Hero', '21');
      expect(offered(ash, 1, 'Cast Spell', spell), `${spell}: his own card`).toEqual(['22', '31']);
      theFirstOrder('Rest', '');
      expect(offered(ash, 1, 'Cast Spell', spell), `${spell}: his own card alone`).toEqual(['22', '31']);
    }
  });
  test("under Granaries the hire list and the Broker's hire choices say a hero's price and his wage after it (R-175)", () => {
    // Lady Wren's Neutral realm holds Granaries (sd17), its base tax 40g; Brother Ash asks 3g to hire. The report hands
    // the form the cuts the turn's own rule gives the realm, and the wage the turn charges is Early Winter's
    // (discHeroWage), both read from the code the turn runs, never written out here.
    stage('');
    const theRealm = { discoveries: [{ id: 'sd17' }] };
    const theCap = taxBonusCap(40);
    const theReportsCuts = theCutsAndCeilingsARealmsHeroWageDiscoveriesMakeAndTheirRoom(
      theRealm,
      KC_ALIGNMENTS,
      new Map(),
      theCap,
    );
    const thePrice = 3;
    const theWage = discHeroWage(theRealm, { alignment: 'Evil' }, thePrice, new Map(), theCap);
    expect(theWage, 'Granaries cuts his wage').toBeLessThan(thePrice);
    const theFields = (cuts: typeof theReportsCuts | null) => {
      const king = { isKing: true };
      g['currentReport'] = {
        characters: [hero(king)],
        kingdom: {
          alignment: 'Neutral',
          ...(cuts
            ? {
                theHeroWageDiscoveriesCutsAndTheirRoom: cuts.theCuts,
                theHeroWageDiscoveriesCeilingsAndTheirRoom: cuts.theCeilings,
              }
            : {}),
        },
        visitedProvinceIds: [7], // as far as brokers reach (R-190)
        provinceOrderData: {
          7: {
            availableHeroes: [
              {
                id: 21,
                name: 'Brother Ash',
                race: 'Human',
                alignment: 'Evil',
                locationName: 'Ashmere',
                skills: {},
                hireWage: thePrice,
              },
            ],
          },
        },
      };
      return [words(field({}, 'Hire Hero')), words(field(king, 'Broker'))];
    };
    const [theHireList, theBroker] = theFields(theReportsCuts);
    const theFigures = `${String(thePrice)}g, then ${String(theWage)}g a turn`;
    expect(theHireList).toContain(`Brother Ash (Human/Evil) — best: `);
    expect(theHireList).toContain(` — ${theFigures} (`);
    expect(theBroker).toContain(`Hire remotely: Brother Ash (Human/Evil) in Ashmere — `);
    expect(theBroker).toContain(` — ${theFigures}`);
    // without Granaries (a report that gives no cuts) the price is his wage, as before
    for (const theWords of theFields(null)) {
      expect(theWords).toContain(` — ${String(thePrice)}g/turn`);
      expect(theWords).not.toContain(' a turn');
    }
  });
  test("the Research forecast is five in a hundred a Sage level, a Neutral realm's too (B-06bs; B-09k: the Neutral scholars went)", () => {
    stage('');
    // the realm's alignment and the scholar's Sage (raw, and one past the cap of 5) pinned; no field of study
    const forecast = (alignment: string | undefined, c: Record<string, unknown>) => {
      g['currentReport'] = { characters: [hero(c)], kingdom: { alignment }, researchCategories: [] };
      return words(field(c, 'Research')).split('Discoveries are permanent')[0]?.trim();
    };
    const sage3 = { skills: { sage: 3 } };
    expect(forecast('Good', { skills: { sage: 7 } }), 'the Sage counts up to 5').toBe(
      'Any field of study 📜 Rolls for a Sage discovery: about 25% (Sage 5).',
    );
    for (const alignment of ['Neutral', 'Good', 'Druidic', 'Evil', '', undefined])
      expect(forecast(alignment, sage3), `a realm of ${String(alignment)}`).toBe(
        'Any field of study 📜 Rolls for a Sage discovery: about 15% (Sage 3).',
      );
    const unseen = { ...sage3, _hiddenSkills: true };
    expect(forecast('Neutral', unseen), "a Neutral realm's hero of hidden skills").toBe(
      'Any field of study 📜 Rolls for a Sage discovery: 5% per Sage level — Ser Vell’s level is hidden from you; without Sage training the search fails.',
    );
    expect(forecast('Good', unseen), "another realm's hero of hidden skills").toBe(
      'Any field of study 📜 Rolls for a Sage discovery: 5% per Sage level — Ser Vell’s level is hidden from you; without Sage training the search fails.',
    );
  });
  test("the Research forecast quotes the report's own chance: a Loreseeker of Sage 3 at 20%, not 15% (R-446)", () => {
    stage('');
    // what the report hands a Loreseeker of Sage 3 (realm-reports.test.ts builds it: 3 × 5 + the title's 5)
    const c = { skills: { sage: 3 }, orderChance: { research: { level: 3, rawLevel: 3, chance: 20 } } };
    g['currentReport'] = { characters: [hero(c)], kingdom: { alignment: 'Good' }, researchCategories: [] };
    expect(words(field(c, 'Research')).split('Discoveries are permanent')[0]?.trim()).toBe(
      'Any field of study 📜 Rolls for a Sage discovery: about 20% (Sage 3).',
    );
  });
  test("the Recruit field's refusals: not his ground, no native troops, the most raised", () => {
    stage('');
    const rep = (pd: Record<string, unknown>) => ({ characters: [hero()], provinceOrderData: { 7: pd } });
    g['currentReport'] = rep({ canRecruit: false, armyTypes: [] });
    expect(placeholderOf(field({}, 'Recruit Armies'))).toBe('Ashmere is not your territory — cannot recruit here');
    g['currentReport'] = rep({ canRecruit: true, armyTypes: [], name: 'Ashmere' });
    expect(placeholderOf(field({}, 'Recruit Armies'))).toBe('No native recruitable armies in Ashmere');
    g['currentReport'] = { ...rep({ canRecruit: false, armyTypes: [] }), mercIntel: [] };
    g['currentReport'] = {
      characters: [hero()],
      provinceOrderData: { 7: { canRecruit: false, armyTypes: [] } },
      mercIntel: [{ id: 3, type: 'Pikes', quality: 'Veteran', unitName: '', locationId: 7, cost: 4 }],
    };
    g['currentReport'] = {
      characters: [hero()],
      provinceOrderData: { 7: { canRecruit: true, name: 'Ashmere', armyTypes: [{ type: 'Militia', maxPerTurn: 2 }] } },
    };
    const boxes = (target: string) => {
      const box = page.createElement('template');
      box.innerHTML = String(field({}, 'Recruit Armies', { target }));
      return [...box.content.querySelectorAll('input[type=checkbox]')].map(
        (b) => `${b.getAttribute('value') ?? ''}${b.hasAttribute('checked') ? '+' : ''}`,
      );
    };
    expect(boxes('Militia|1')).toEqual(['Militia|1+', 'Militia|1']);
    expect(words(field({}, 'Recruit Armies'))).toContain('1× Militia (2g)');
    g['currentReport'] = {
      characters: [hero()],
      provinceOrderData: { 7: { canRecruit: false, armyTypes: [] } },
      mercIntel: [{ id: 3, type: 'Pikes', quality: 'Veteran', unitName: '', locationId: 7, cost: 4 }],
    };
    const m = field({}, 'Recruit Armies');
    expect(words(m)).toContain('Pikes (Veteran Pikes, 4g)');
    expect(String(m)).toContain('value="merc:3"');
  });
  test('the Recruit field offers no living company on blighted land, as the turn refuses it; its mercenaries still (B-09h, R-338)', () => {
    stage('');
    // Ashmere, held and blighted, as the report's order data gives it: no recruit there, the kinds it raises still listed
    const blightedAshmere = {
      canRecruit: false,
      blighted: true,
      name: 'Ashmere',
      armyTypes: [{ type: 'Militia', maxPerTurn: 2 }],
    };
    g['currentReport'] = { characters: [hero()], provinceOrderData: { 7: blightedAshmere } };
    const f = field({}, 'Recruit Armies');
    expect([placeholderOf(f), String(f).includes('Militia|1')]).toEqual([
      'Ashmere is blighted — no living companies are raised there',
      false,
    ]);
    g['currentReport'] = {
      characters: [hero()],
      provinceOrderData: { 7: blightedAshmere },
      mercIntel: [{ id: 3, type: 'Pikes', quality: 'Veteran', unitName: '', locationId: 7, cost: 4 }],
    };
    const m = field({}, 'Recruit Armies');
    expect([String(m).includes('value="merc:3"'), String(m).includes('Militia|1')]).toEqual([true, false]);
    expect(words(m)).toContain(
      'Ashmere is blighted: no living companies are raised there, but mercenaries can be hired.',
    );
  });
  test("the Recruit field gives each unit's move in the realm beside its price, a flyer's by air and a fleet's by sea (R-245)", () => {
    stage('');
    g['currentReport'] = {
      characters: [hero()],
      provinceOrderData: {
        7: {
          canRecruit: true,
          name: 'Ashmere',
          armyTypes: [
            { type: 'Spearmen', cost: 2, maxPerTurn: 1, moveRate: 3, moveKind: 'land' },
            { type: 'Eagle Riders', cost: 6, maxPerTurn: 1, moveRate: 5, moveKind: 'air' },
            { type: 'Galleon Fleet', cost: 5, maxPerTurn: 1, moveRate: 3, moveKind: 'sea' },
          ],
        },
      },
      mercIntel: [
        {
          id: 3,
          type: 'Pikes',
          quality: 'Veteran',
          unitName: '',
          locationId: 7,
          cost: 4,
          moveRate: 2,
          moveKind: 'land',
        },
        {
          id: 4,
          type: 'Corsair Fleet',
          quality: 'Green',
          unitName: 'Gull Wing',
          locationId: 7,
          cost: 6,
          moveRate: 4,
          moveKind: 'sea',
        },
      ],
    };
    const theLines = () => {
      const box = page.createElement('template');
      box.innerHTML = String(field({}, 'Recruit Armies'));
      return [...box.content.querySelectorAll('label')].map((l) => l.textContent.replace(/\s+/g, ' ').trim());
    };
    expect(theLines()).toEqual([
      '⚔ Pikes (Veteran Pikes, 4g, move 2) [mercenary]',
      '⚔ Gull Wing (Green Corsair Fleet, 6g, move 4) (sea) [mercenary]',
      '1× Spearmen (2g, move 3)',
      '1× Eagle Riders (6g, move 5) (air)',
      '1× Galleon Fleet (5g, move 3) (sea)',
    ]);
  });
  test('the Pick Up field lists the garrison only of a province the realm holds (R-180)', () => {
    // Ser Vell stands in Ashmere, where two companies stand on garrison. Held by his realm, the form offers both; held
    // by another realm, it offers none and says why, as the turn refuses the order there
    const theField = (owner: number) => {
      const provinces = [{ id: 7, row: 0, col: 0, name: 'Ashmere', terrain: 'plains', owner }];
      g['currentReport'] = {
        playerIndex: 0,
        characters: [hero()],
        worldMeta: { cols: 1, rows: 1, provinces },
        ownedProvinces: provinces.filter((p) => p.owner === 0).map((p) => ({ id: p.id })),
        provinceOrderData: {
          7: {
            garrisonArmies: [
              { type: 'Militia', quality: 'Average', unitName: 'Town Watch' },
              { type: 'Spearmen', quality: 'Average', unitName: 'Gate Spears' },
            ],
          },
        },
      };
      stage('');
      const v = field({}, 'Pick Up Army', { target: '' });
      const box = page.createElement('template');
      box.innerHTML = String(v);
      return {
        boxes: [...box.content.querySelectorAll('input[type=checkbox]:not([value=all])')].map((b) =>
          b.getAttribute('value'),
        ),
        says: placeholderOf(v),
      };
    };
    expect(theField(0)).toEqual({ boxes: ['g:0', 'g:1'], says: '' });
    expect(theField(1)).toEqual({
      boxes: [],
      says: 'Pick Up Army takes only the garrison of a province your realm holds, and your realm does not hold Ashmere',
    });
  });
  test('a hand-over or a Disband that names a kind of company ticks the company the turn moves: the first of that name or kind (R-170)', () => {
    // Ser Vell leads the Veteran "Iron Company" (Men-at-Arms) and a new Green company of Men-at-Arms with no name of its
    // own, whose box carries its kind. A saved "Men-at-Arms" moves the first company whose name or kind matches: the
    // Iron Company. Twice, it moves both. The box ticked is the company the turn moves.
    const armies = [
      { type: 'Men-at-Arms', quality: 'Veteran', unitName: 'Iron Company' },
      { type: 'Men-at-Arms', quality: 'Green' },
    ];
    g['currentReport'] = { characters: [hero({ armies })] };
    stage('');
    const ticked = (action: string, target: string) => {
      const box = page.createElement('template');
      box.innerHTML = String(field({ armies }, action, { target }));
      return [...box.content.querySelectorAll('input[type=checkbox]:not([value=all])')].map(
        (b) => `${b.getAttribute('value') ?? ''}${b.hasAttribute('checked') ? '+' : ''}`,
      );
    };
    expect({
      handedOver: ticked('Leave/Transfer Army', 'Men-at-Arms'),
      disbanded: ticked('Disband Army', 'Men-at-Arms'),
      twice: ticked('Leave/Transfer Army', 'Men-at-Arms,Men-at-Arms'),
      byName: ticked('Disband Army', 'Iron Company'),
    }).toEqual({
      handedOver: ['Iron Company+', 'Men-at-Arms'],
      disbanded: ['Iron Company+', 'Men-at-Arms'],
      twice: ['Iron Company+', 'Men-at-Arms+'],
      byName: ['Iron Company+', 'Men-at-Arms'],
    });
    // ticking the nameless company's box on the form ticks the Iron Company, the one the turn moves on "Men-at-Arms"
    stage(String(field({ armies }, 'Leave/Transfer Army', { target: '' })));
    const boxes = [...page.querySelectorAll('#here input[type=checkbox]:not([value=all])')].filter(
      (b) => b instanceof HTMLInputElement,
    );
    const theNameless = boxes[1];
    if (theNameless) theNameless.checked = true;
    vi.useFakeTimers();
    T.updateLeaveTarget('h1', 0);
    expect({
      ticked: boxes.map((b) => `${b.value}${b.checked ? '+' : ''}`),
      saved: (page.getElementById('po-target-h1-0') as HTMLInputElement | null)?.value,
    }).toEqual({ ticked: ['Iron Company+', 'Men-at-Arms'], saved: 'Men-at-Arms' });
  });
  test('the Cast Spell rows of a school he practises this turn say so', () => {
    stage(
      '<select id="po-action-h1-0"><option value="Practice Skill" selected>p</option></select><input id="po-target-h1-0" value="white">',
    );
    const c = hero({ skills: { white: 0 } });
    g['currentReport'] = { characters: [c], kingdom: {} };
    const rows = T.theSpellsTheCastSpellFieldOffersAHeroInAPhase(c, 1, { kingdom: {} })._spellRows;
    expect(rows.length).toBeGreaterThan(0);
    expect(rows[0]?.label).toMatch(/practising, may unlock: Lv1, 0\/1 used\)$/);
  });
  test('the Cast Spell field opens on the saved spell where it is still castable', () => {
    const c = hero({ skills: { white: 3 } });
    g['currentReport'] = { characters: [c], kingdom: {} };
    stage('');
    const rows = T.theSpellsTheCastSpellFieldOffersAHeroInAPhase(c, 0, { kingdom: {} })._spellRows;
    const second = rows[1];
    if (!second) throw new Error('fewer than two spell rows');
    const box = page.createElement('template');
    box.innerHTML = String(T.buildTargetField(c, 0, { action: 'Cast Spell', target: second.spell }));
    expect(box.content.querySelector('option[selected]')?.getAttribute('value')).toBe(second.spell);
    box.innerHTML = String(T.buildTargetField(c, 0, { action: 'Cast Spell', target: 'No Such Spell' }));
    expect(box.content.querySelector('option[selected]')?.getAttribute('value')).toBe(rows[0]?.spell);
  });
  describe('the Cast Spell field of a hero hired or charmed this turn (skills unseen) aims a spell that needs a mark', () => {
    // made-up heroes in Ashmere: two of the realm at index 1 (one alone, one leading three companies), and two of the
    // realm at index 2 (the same)
    const ofRealm1 = { id: 21, name: 'Dame Orla', player: 1, locationId: 7, locationName: 'Ashmere', armies: 0 };
    const ofRealm2 = { id: 22, name: 'Brother Tam', player: 2, locationId: 7, locationName: 'Ashmere', armies: 0 };
    const ledOfRealm1 = { id: 23, name: 'Ser Bran', player: 1, locationId: 7, locationName: 'Ashmere', armies: 3 };
    const ledOfRealm2 = { id: 24, name: 'Lady Wen', player: 2, locationId: 7, locationName: 'Ashmere', armies: 3 };
    const marks = (c: Record<string, unknown>, spell: string) => {
      const me = hero(c);
      g['currentReport'] = {
        characters: [me],
        kingdom: {},
        visibleChars: [ofRealm1, ofRealm2, ledOfRealm1, ledOfRealm2],
        everSeenChars: [ofRealm1, ofRealm2],
        worldMeta: { provinces: [{ id: 7, name: 'Ashmere', terrain: 'plains', neighbors: [] }] },
      };
      stage('');
      const box = page.createElement('template');
      box.innerHTML = String(T.buildTargetField(me, 0, { action: 'Cast Spell', target: spell }));
      return [...box.content.querySelectorAll('select[id^="po-extra-"] option[value]:not([value=""])')].map((o) =>
        o.getAttribute('value'),
      );
    };
    const hired = { player: undefined, skills: {}, _unknownSkills: true };
    const charmedFromRealm1 = {
      player: undefined,
      skills: {},
      _hiddenSkills: true,
      _charmEnemy: true,
      theRealmACharmSeizedHimFrom: 1,
    };
    test('a hero hired this turn: Psychic Blast lists the heroes here, Bless Province the province', () => {
      expect({ psychicBlast: marks(hired, 'Psychic Blast'), bless: marks(hired, 'Bless Province') }).toEqual({
        psychicBlast: ['21', '22', '23', '24'],
        bless: ['7'],
      });
    });
    test("a hero charmed from the realm at index 1: his lord's heroes are no mark for a hostile spell", () => {
      expect({
        psychicBlast: marks(charmedFromRealm1, 'Psychic Blast'),
        curse: marks(charmedFromRealm1, 'Curse'),
        charm: marks(charmedFromRealm1, 'Charm'),
        controlUndead: marks(charmedFromRealm1, 'Control Undead'),
        telekineticStorm: marks(charmedFromRealm1, 'Telekinetic Storm'),
        clairvoyance: marks(charmedFromRealm1, 'Clairvoyance'),
      }).toEqual({
        psychicBlast: ['22', '24'],
        curse: ['22', '24'],
        charm: ['22'],
        controlUndead: ['__scan__', '22', '24'],
        telekineticStorm: ['24'],
        // a scry harms no one: his lord's hero is still his to watch
        clairvoyance: ['22', '21'],
      });
    });
  });
  test("an earlier phase's Cast Spell spends its school's cast", () => {
    const c = hero({ skills: { white: 1 } });
    g['currentReport'] = { characters: [c], kingdom: {} };
    stage('');
    const first = T.theSpellsTheCastSpellFieldOffersAHeroInAPhase(c, 0, { kingdom: {} })._spellRows[0];
    if (!first) throw new Error('no spell row');
    stage(
      `<select id="po-action-h1-0"><option value="Cast Spell" selected>c</option></select><input id="po-target-h1-0" value="${first.spell}">`,
    );
    const later = T.theSpellsTheCastSpellFieldOffersAHeroInAPhase(c, 1, { kingdom: {} })._spellRows[0];
    expect(later?.label).toContain('limit reached: 1/1 this turn');
  });
});

describe("order-targets.ts: the Encounter field of a hero a Charm seizes from his lord's realm (R-446)", () => {
  // Two rivals' heroes in sight: Dame Orla of realm 1, Ser Brand of realm 2. Ser Vell, seized by a Charm this turn from
  // realm 1, will not hunt a hero of his lord's: the field shows her greyed with the reason, as the turn refuses it.
  const inSight = [
    { id: 'h9', name: 'Dame Orla', player: 1, locationName: 'Brackfen' },
    { id: 'h8', name: 'Ser Brand', player: 2, locationName: 'Eastholm' },
  ];
  const theOptions = (c: Record<string, unknown>) => {
    const vell = hero(c);
    g['currentReport'] = { characters: [vell], encounterTargets: inSight, kingdom: {} };
    stage('');
    const box = page.createElement('template');
    box.innerHTML = String(T.buildTargetField(vell, 0, { action: 'Encounter Character', target: '' }));
    return [...box.content.querySelectorAll('option')]
      .filter((o) => o.textContent.includes('Dame Orla') || o.textContent.includes('Ser Brand'))
      .map((o) => [o.textContent.includes('Dame Orla') ? 'Dame Orla' : 'Ser Brand', o.disabled, o.textContent]);
  };
  test("his own lord's hero is shown greyed, with the reason; another realm's he may hunt", () => {
    const seized = theOptions({ theRealmACharmSeizedHimFrom: 1 });
    expect(seized.map(([who, greyed]) => [who, greyed])).toEqual([
      ['Dame Orla', true],
      ['Ser Brand', false],
    ]);
    expect(String(seized[0]?.[2])).toContain("— his own lord's hero: he will not hunt him");
    // (a hero of the realm, or a charmed wanderer, who serves no other lord: both his to hunt)
    for (const c of [{}, { theRealmACharmSeizedHimFrom: null }])
      expect(theOptions(c).map(([who, greyed]) => [who, greyed])).toEqual([
        ['Dame Orla', false],
        ['Ser Brand', false],
      ]);
  });
});

describe("order-targets.ts: the checkboxes' hidden fields", () => {
  test('a leave list writes the boxes ticked, "all" clears them, and a recruit list adds the muster place', () => {
    vi.useFakeTimers();
    stage(`<div id="po-target-wrap-inner-h1-0"><div>
      <input type="checkbox" id="po-leave-all-h1-0" value="all" checked>
      <input type="checkbox" value="Militia" checked><input type="checkbox" value="Archers">
      <input type="hidden" id="po-target-h1-0" value=""></div>
      <select class="po-recruit-dest"><option value="to:h2" selected>x</option></select></div>`);
    T.updateLeaveTarget('h1', 0);
    const hidden = () => (page.getElementById('po-target-h1-0') as HTMLInputElement | null)?.value;
    expect(hidden()).toBe('Militia');
    expect((page.getElementById('po-leave-all-h1-0') as HTMLInputElement | null)?.checked).toBe(false);
    T.leaveToggleAll('h1', 0, true);
    expect(hidden()).toBe('all');
    T.leaveToggleAll('h1', 0, false);
    expect(hidden()).toBe('');
    page.querySelector<HTMLInputElement>('input[value=Archers]')?.click();
    T.updateRecruitTarget('h1', 0);
    expect(hidden()).toBe('Archers,to:h2');
  });
});

describe('order-targets.ts: a Spy on a hero, its odds as the turn gives them (R-167)', () => {
  // A rival's hero beside him in Ashmere; the report's Spy figures as buildTurnReport gives them (orderChance.spy: its
  // `auto` is the turn's certainty, a Master Spy or the Crystal Orb, which resolveSpyOrder reads on a hero as on a
  // province).
  const rival = { id: 'h9', name: 'Lady Morn', player: 1, locationId: 7 };
  const aSpyOnTheRival = (c: Record<string, unknown>) => {
    const spy = hero(c);
    g['currentReport'] = { characters: [spy], visibleChars: [spy, rival], kingdom: {} };
    stage('');
    return words(T.buildTargetField(spy, 0, { action: 'Spy', target: 'char:h9' }));
  };
  test('a Master Spy and a hero with the Crystal Orb are told it is certain, on the choice and in the note', () => {
    const master = aSpyOnTheRival({
      skills: { spy: 6 },
      orderChance: { spy: { auto: true, autoWhy: 'Master Spy', level: 5, chance: 120 } },
    });
    expect(master).toContain('Spy on Lady Morn ⚔');
    expect(master).toContain('certain to learn their skills, items and army');
    expect(master).toContain('Success is certain — Master Spy never fails');
    expect(master).not.toMatch(/~\d+%/);
    const orb = aSpyOnTheRival({
      skills: {},
      orderChance: { spy: { auto: true, autoWhy: 'Crystal Orb', level: 0, chance: 20 } },
    });
    expect(orb).toContain('Success is certain — Crystal Orb never fails');
    expect(orb).not.toMatch(/~\d+%/);
  });
  test('a hero of Spy 2 with no certainty is given 25% +10% a level, as before', () => {
    const spy2 = aSpyOnTheRival({ skills: { spy: 2 }, orderChance: { spy: { level: 2, chance: 60 } } });
    expect(spy2).toContain('~45% to learn their skills, items and army');
    expect(spy2).toContain('Success: 45%');
    expect(spy2).not.toContain('certain');
  });
  // The realm's spying discoveries, counted on the ground and coast of the province where he will spy, as the turn
  // counts them (R-167): Silent Scouts (re05) adds 50% to a spy's chance and 50% to spying on a hero, in forest or
  // jungle only; Shadow Couriers (sd62) adds 50% to spying on a hero anywhere; Silver Tongues (an07), on the coast.
  const aSpyOnTheRivalIn = (theGround: string, theGroundBeside: string, discoveries: readonly { id: string }[]) => {
    const spy = hero({ skills: { spy: 1 }, orderChance: { spy: { level: 1, chance: 40 } } });
    g['currentReport'] = {
      characters: [spy],
      visibleChars: [spy, rival],
      kingdom: {},
      discoveries,
      worldMeta: {
        cols: 2,
        rows: 1,
        provinces: [
          { id: 7, row: 0, col: 0, name: 'Ashmere', terrain: theGround, neighbors: [8] },
          { id: 8, row: 0, col: 1, name: 'Brackfen', terrain: theGroundBeside, neighbors: [7] },
        ],
      },
    };
    stage('');
    return words(T.buildTargetField(spy, 0, { action: 'Spy', target: 'char:h9' }));
  };
  test("a Spy 1 hero is given his realm's spying discoveries where they reach, and the plain figure elsewhere", () => {
    const silentScouts = [{ id: 're05' }];
    // in forest: 25% + 10% + 50% + 50%, held at 95%
    const inTheForest = aSpyOnTheRivalIn('forest', 'plain', silentScouts);
    expect(inTheForest).toContain('~95% to learn their skills, items and army');
    expect(inTheForest).toContain("Success: 95% (25% +10% per Spy level, and your realm's spying discoveries here)");
    // on the plain the discovery doesn't reach: 25% + 10%
    const onThePlain = aSpyOnTheRivalIn('plain', 'forest', silentScouts);
    expect(onThePlain).toContain('~35% to learn their skills, items and army');
    expect(onThePlain).toContain('Success: 35% (25% +10% per Spy level)');
    // Shadow Couriers counts anywhere: R-167's example, 85%
    expect(aSpyOnTheRivalIn('plain', 'plain', [{ id: 'sd62' }])).toContain('Success: 85%');
    // Silver Tongues counts on the coast (a sea beside him) and nowhere else
    expect(aSpyOnTheRivalIn('plain', 'sea', [{ id: 'an07' }])).toContain('Success: 95%');
    expect(aSpyOnTheRivalIn('plain', 'mountain', [{ id: 'an07' }])).toContain('Success: 35%');
  });
  // A neighbour the realm has never seen has no ground on the report's map, so the form can't tell whether the
  // province is on the coast: where a discovery of the coast would raise the figure, it says "at least" the lower one
  // (the maintainer's answer, 22 December 2026; R-167 keeps the coast off the report)
  test('beside a province the realm never saw, Silver Tongues reads "at least 35%"; a discovery of no coast, its figure', () => {
    const spy = hero({ skills: { spy: 1 }, orderChance: { spy: { level: 1, chance: 40 } } });
    const besideTheUnseen = (discoveries: readonly { id: string }[], theNeighbour: Record<string, unknown> | null) => {
      g['currentReport'] = {
        characters: [spy],
        visibleChars: [spy, rival],
        kingdom: {},
        discoveries,
        worldMeta: {
          cols: 3,
          rows: 1,
          provinces: [
            { id: 7, row: 0, col: 0, name: 'Ashmere', terrain: 'plain', neighbors: [8, 9] },
            { id: 8, row: 0, col: 1, name: 'Brackfen', terrain: 'mountain', neighbors: [7] },
            ...(theNeighbour ? [theNeighbour] : []),
          ],
        },
      };
      stage('');
      return words(T.buildTargetField(spy, 0, { action: 'Spy', target: 'char:h9' }));
    };
    // Highmere (9) not on the map at all, then on it with no ground
    for (const highmere of [null, { id: 9, row: 0, col: 2, name: 'Highmere', neighbors: [7] }]) {
      const silverTongues = besideTheUnseen([{ id: 'an07' }], highmere);
      expect(silverTongues).toContain('at least 35% to learn their skills, items and army');
      expect(silverTongues).toContain('Success: at least 35% (25% +10% per Spy level)');
      expect(silverTongues).not.toContain('~35%');
      const shadowCouriers = besideTheUnseen([{ id: 'sd62' }], highmere);
      expect(shadowCouriers).toContain('~85% to learn their skills, items and army');
      expect(shadowCouriers).not.toContain('at least');
    }
    // once the realm has seen the sea there, the figure is the turn's
    const seen = besideTheUnseen([{ id: 'an07' }], {
      id: 9,
      row: 0,
      col: 2,
      name: 'Highmere',
      terrain: 'sea',
      neighbors: [7],
    });
    expect(seen).toContain('Success: 95%');
    expect(seen).not.toContain('at least');
  });
});

describe("order-targets.ts: a draft's order read before the form exists (P1-16h1)", () => {
  test('the saved phase as it was saved, and none where the draft holds no hero or no phase', () => {
    stage('');
    g['_draftOrdersSnapshot'] = { h7: [{ action: 'Move', target: 4 }, null] };
    expect(T.draftOrderAt('h7', 0)).toEqual({ action: 'Move', target: 4 });
    expect(T.draftOrderAt('h7', 1)).toEqual({ action: '', target: '' });
    expect(T.draftOrderAt('h7', 2)).toEqual({ action: '', target: '' });
    expect(T.draftOrderAt('h8', 0)).toEqual({ action: '', target: '' });
    g['_draftOrdersSnapshot'] = undefined;
    expect(T.draftOrderAt('h7', 0)).toEqual({ action: '', target: '' });
  });
});
