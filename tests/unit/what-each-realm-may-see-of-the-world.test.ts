// playerView (src/engine/sight/what-each-realm-may-see-of-the-world.ts): what one
// realm may see of the world, the province sections of its report read only this. One case for each sight rule the
// view applies, on a small world made here, so each rule is pinned on its own (the balance matrix's every-realm half
// checks the report built from the view, whole games, every realm):
// - its own provinces, whole; a province it once visited (as it is now, its owner named only once met: R-046);
//   the ring next to those (the order forms' facts); a hero of its own there (the sight rule: Invisibility hides);
//   spied (the garrison's units, not their race); next to a spied one (the map's glance, not the hiring list's); next
//   to its own land (who holds it, the capital's crown); remembered; watched by Clairvoyance; unseen (its place only);
// - the features it knows; what its lines of the turn show (spied by its lines, battles witnessed, province events);
//   an Evil realm's Terror; the heroes of its own provinces (those it sees there, as its map does, a rival's host by
//   its rough size: R-507); Illusory Terrain;
// - and it writes nothing to the world;
// - its own heroes, alive or fallen this turn, and where they stand named; the heroes it sees (the map's
//   sight rule, a wanderer's public facts, why a hero can't be encountered) and those beside its own (the hiring list's
//   sight, the Charm card); the heroes it has ever seen still alive in a realm's service; the dead it knows of; the
//   mercenaries where it sees; the realms (named once met, its diplomacy only with those it has encountered, every
//   realm named once the game is over); the titles (hidden before turn 5, then worked out from the whole world; last
//   turn's minor titles of its own heroes only, and the bonuses they give); its books; the portal's lookup tables;
// - what it is quoted, by its discoveries: an Undead wanderer's wage for a Divine realm with Diplomatic
//   Protocols (none without), and in its report a band's price (no game's realm holds them) and no price of Harvest the Field.
// - how fast its units march, by its discoveries: its king's column in its report and its garrison's unit in
//   the view, each a point faster for a march discovery that reaches it (the skeletal dead's: the garrison's only).
// - (R-124) whether its Grand Cathedral stands, as the turn counts it: in the view's books, and in its report's
//   kingdom only while it stands (the order form counts its free Bless Province), never in another realm's report.
// - the unit-strength effects of its own discoveries, in its report's kingdom for the army card's
//   strength (R-135): its own, in the order it holds them, no other kind's, and never another realm's.
// - the reads that ask the alignments' rows, for a realm of each creed and of none: the province part only
//   some creeds read, in its view and its report (and the report's own ask, whatever its view holds), and its books'
//   three Wonders.
// Level 1 (unit): the function is called on a world made in the test, on the engine's modules; no turn runs.
// Each case is red on a sight fault planted in it.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// `playerView` (`src/engine/sight/what-each-realm-may-see-of-the-world.ts`: what one
// realm may see of the world, from which, with the lines it reads, its report is built alone), called on a 6 × 4 world
// made in the test, on the engine's modules. One case for each sight rule it applies: its own provinces whole (the
// founding capital, the garrison's race and march); a province once visited as it is now, its owner named only once met
// or once the game is over (R-046), and its report's intelligence reading "an unknown realm"
// before, its guard counted but not shown; the ring next to those (the order forms' facts, not the owner or garrison);
// a hero of its own there (the heroes the sight rule shows, a rough size for another realm's, none under Invisibility;
// the wanderers it could hire); spied (the garrison's units, not their race); next to a spied one (the map's glance,
// not the hiring list's); next to its own land (the owner and the capital's crown); remembered; watched by
// Clairvoyance; unseen (its place on the map only); the features it knows (discovered with the treasure, explored far
// enough without it, a ritual site in its own land); what its lines show (spied by its lines, battles witnessed,
// province events named; none with no turn); the heroes of its own provinces: those its sight rule shows there, as its
// map does, not one under Invisibility nor a wanderer slipping by unspotted, a rival's host as its rough size only
// (R-507), and its report's list of them the same;
// Illusory Terrain (the map fooled, the order forms not, as the report has it); an Evil
// realm's Terror; and it writes nothing to a frozen world. Also: its own heroes whole, alive or fallen this
// turn (and the province where one fell named); the heroes it sees by the map's sight rule (a wanderer's public facts,
// none of a realm's hero's, why one can't be encountered); those beside its own by the hiring list's sight (the Charm
// card of an unarmed wanderer only, charmed last turn marked); the heroes it has ever seen still alive in a realm's
// service; the dead it knows of (its own, known, witnessed, lying where it sees now); the mercenaries where it sees
// now; the realms (named once met, its diplomacy only with one it has encountered, every realm named once the game is
// over); the titles (hidden before turn 5, then worked out from the whole world, with their holders' names); last
// turn's minor titles of its own heroes only, and the bonuses they give; its books (by the provinces' records); the
// portal's lookup tables (every realm, every named hero but the cloaked). Also: what it is quoted by its
// discoveries (Diplomatic Protocols' wage for an Undead wanderer it sees or could hire; in its report, a band's price
// by the discoveries for its class, and no Harvest the Field's price). Also: how fast its units march by its
// discoveries (its king's column in the report, its garrison's unit in the view). Also: whether its Grand Cathedral
// stands (sited and held, or raised before Wonders were sited), in its books and in its report's kingdom, and nothing
// there once lapsed, before it is raised, for another alignment's Wonder, or in another realm's report. Also: the
// unit-strength effects of its own discoveries in its report's kingdom (its own, in the order it holds them, no other
// kind's, an empty list with none), and never another realm's. Also: for a realm of each creed and of none, the
// province part only some creeds read (`THE_PARTS_OF_THE_VIEW_ONLY_SOME_CREEDS_READ`), in its view and its report's map,
// and the report's own ask of it on a view that holds it; and its books' three Wonders, raised and held. Also (R-493):
// Divine Grace's forecast of its own fallen (the turn, and the holy province the return would pick now, each taking
// one; none with no holy ground, a bound soul or a lost grace), written nowhere, and in no rival's view or report. Level 1
// because the function is called on a world made in the test; the every-realm half of `npm run balance` checks the
// report built from it. Each case is red on a sight fault planted in the view (one or more cases each); several
// change no report, because the report's own sections ask the
// same of what they read: only this test sees what the view holds beyond what the report reads
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import {
  playerView,
  type PlayerView,
  type ProvinceAsSeen,
  type WhatItsLinesShow,
} from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { buildTurnReport } from '../../src/views/turn-report.ts';
import { armySizeBand } from '../../src/engine/sight/heroes-in-sight-features-discovered-and-army-size-bands.ts';

const TURN = 4;
const COLS = 6;
const ROWS = 4;
const army = (type = 'Shieldwall Levies') => ({ type, quality: 'Average', race: 'Human', unitName: 'Old Guard' });
const lair = (name: string, extra: Record<string, unknown> = {}) => ({
  name,
  monster: { name: 'Cave Troll', cat: 'giant', power: 'Strong' },
  discovered: false,
  cleared: false,
  treasure: 50,
  ...extra,
});
const hero = (id: number, player: number | null, location: number, extra: Record<string, unknown> = {}) => ({
  id,
  name: `Hero ${String(id)}`,
  isKing: false,
  player,
  race: 'Human',
  alignment: 'Neutral',
  temper: 'Brave',
  skills: { melee: 3, spy: 1 },
  armies: [],
  items: [],
  location,
  alive: true,
  pay: 2,
  ...extra,
});

/** A 6 × 4 world. Realm 0 (Esterhold, Good) holds 7, its capital, where its king stands, with an Invisible hero of realm
 *  1 beside him; it once visited 3 (realm 1's); its hero stands in 16 (Illusory Terrain cast by realm 1 there) beside
 *  realm 1's hero leading three units, an Invisible one and a wanderer; it spied 21 (realm 1's); a wanderer stands in
 *  22, next to it; it remembers 10; it watches realm 1's hero in 19 by Clairvoyance. Realm 1 (Varn, Evil) holds 3, 8
 *  (its capital, next to realm 0's land) and 21; a Terror grips 5; battles were fought in 18 and 23.
 *  Realm 0's hero fell this turn in 23, another long ago; realm 1's cloaked hero stands in 2; realm 0 owns 2
 *  by the province's record only; five graves, four mercenaries; realm 0 is at war with realm 1, which it hasn't met
 *  (`encountered`: it has); last turn's Swift is realm 0's hero 1, its Sea-Wolf realm 1's hero 2. */
function world({ turn = TURN, encountered = [] as number[], gameOver = false } = {}) {
  const provinces = Array.from({ length: COLS * ROWS }, (_, id) => ({
    id,
    row: Math.floor(id / COLS),
    col: id % COLS,
    name: `Province ${String(id)}`,
    terrain: 'plain',
    tax: 5,
    race: 'Human',
    population: 1000,
    owner: null as number | null,
    features: [] as unknown[],
    npcArmies: 0,
    neutralDefenders: [] as unknown[],
    explored: 0,
    characters: [] as number[],
    armyTypes: ['Shieldwall Levies'],
    garrisonArmies: [] as unknown[],
    visitedBy: [] as number[],
    exploredBy: {},
    _hadBattleThisTurn: false,
  }));
  const at = (id: number) => {
    const p = provinces[id];
    if (!p) throw new Error(`no province ${String(id)}`);
    return p;
  };
  const characters = [
    hero(0, 0, 7, { isKing: true, armies: [army()] }), // realm 0's king, at home
    hero(1, 0, 16), // realm 0's hero, abroad
    hero(2, 1, 16, { armies: [army(), army(), army()] }), // realm 1's hero beside him
    hero(3, 1, 16, { _invisTurn: TURN }), // realm 1's hero under Invisibility
    hero(4, 1, 7, { _invisTurn: TURN }), // realm 1's Invisible hero in realm 0's capital
    hero(5, null, 22, { alignment: 'Good' }), // a wanderer next to the spied province
    // a wanderer beside realm 0's hero, charmed last turn
    hero(6, null, 16, { alignment: 'Good', skills: { melee: 2, archery: 4 }, _charmImmuneTurn: turn }),
    hero(7, 1, 19), // realm 1's hero, watched by realm 0's Clairvoyance
    hero(8, 1, 14, { armies: [army(), army()] }), // realm 1's hero in a province realm 0 spied by its lines
    hero(9, 0, 23, { alive: false, killedThisTurn: true }), // realm 0's hero, fallen this turn where it doesn't see
    hero(10, 0, 0, { alive: false }), // realm 0's hero, fallen long ago
    hero(11, 1, 2, { items: [{ name: 'Veil', slot: 'cloak', effect: { stat: 'untargetable' }, equipped: true }] }),
  ];
  for (const c of characters) at(c.location).characters.push(c.id);
  Object.assign(at(7), { owner: 0, garrisonArmies: [army()] });
  at(7).features = [
    lair('Standing Stones', { ritualSite: true, monster: null }),
    lair('Troll Den', { discoveredBy: [0] }),
    lair('Hidden Den'),
  ];
  Object.assign(at(3), {
    owner: 1,
    visitedBy: [0],
    exploredBy: { '0': 60 },
    garrisonArmies: [army()],
    neutralDefenders: [army(), army()],
  });
  at(3).features = [lair('Old Barrow'), lair('Moon Ring', { ritualSite: true })];
  Object.assign(at(8), { owner: 1, garrisonArmies: [army()] });
  Object.assign(at(21), { owner: 1, garrisonArmies: [army()] });
  Object.assign(at(16), { terrain: 'forest', _illusoryTerrain: { caster: 1, fake: 'desert', appliedTurn: TURN } });
  Object.assign(at(5), { _terrorStacks: 2, _terrorTurn: TURN, _terrorisedBy: 1 });
  Object.assign(at(18), { _hadBattleThisTurn: true });
  Object.assign(at(23), { _hadBattleThisTurn: true });
  Object.assign(at(7), { _enslavedUntil: TURN + 2, _earthquakeTax: 1 });
  Object.assign(at(2), { owner: 0, tax: 3, garrisonArmies: [army('Hill Archers')] }); // its own by the record, not its list
  const memory = {
    turn: 2,
    phase: 3,
    name: 'Province 10',
    terrain: 'hills',
    race: 'Elven',
    tax: 3,
    armyTypes: [],
    features: [],
    owner: null,
    ownerName: null,
    ownerColor: null,
    isHomeCapitalOfOwner: false,
  };
  const players = [
    {
      id: 0,
      name: 'Esterhold',
      color: '#a00',
      alignment: 'Good',
      provinces: [7],
      homeProvinceId: 7,
      consecratedProvIds: [],
      _spiedProvincesThisTurn: [21],
      _provMemory: { '10': memory },
      _clairCharThisTurn: 7,
      discoveries: [],
      _encountered: encountered,
      // it has seen realm 1's hero 2 (alive), its hero 10 (fallen) and the wanderer 5 (serving no realm)
      seenCharIntel: { '2': { id: 2 }, '10': { id: 10 }, '5': { id: 5 } },
      knownDeadHeroIds: [23],
      seenDeadHeroIds: [24],
    },
    {
      id: 1,
      name: 'Varn',
      color: '#00a',
      alignment: 'Evil',
      provinces: [3, 8, 21],
      homeProvinceId: 8,
      _encountered: [],
      consecratedProvIds: [],
      discoveries: [],
    },
  ];
  const grave = (id: number, player: number | null, location: number, slainBy: number[] = []) => ({
    id,
    name: `Grave ${String(id)}`,
    player,
    race: 'Human',
    alignment: 'Neutral',
    temper: 'Brave',
    skills: { melee: 4 },
    isKing: false,
    killedOnTurn: 2,
    location,
    served: player == null ? [] : [player],
    slainBy,
    _releasedBy: null,
  });
  const heroGraveyard = [
    grave(20, 0, 0, [1]), // its own, where it doesn't see, slain by realm 1's hero
    grave(21, 1, 21, [0]), // realm 1's, in the province it spied, slain by its own hero
    grave(22, 1, 3), // realm 1's, in one it once visited: not seen now
    grave(23, 1, 0), // realm 1's, which it has known of
    grave(24, null, 0), // a wanderer's, whose fall it saw this turn
  ];
  const merc = (id: string, location: number) => ({ ...army(), id, location, isSea: false });
  const mercenaries = [merc('m1', 7), merc('m2', 21), merc('m3', 22), merc('m4', 3)];
  const state = {
    turn,
    world: { cols: COLS, rows: ROWS, provinces },
    players,
    characters,
    relations: { '0-1': 'neutral' },
    heroGraveyard,
    mercenaries,
    _minorHolders: { swift: { charId: 1, playerIndex: 0 }, seawolf: { charId: 2, playerIndex: 1 } },
    ...(gameOver ? { gameOver: { winner: 1, standings: [] } } : {}),
  };
  // made by hand with the fields the view reads, not a whole saved state
  return { state: state as unknown as GameState, memory };
}

/** What realm 0's lines of the turn show: it spied 14 from phase 2, read a line of 18's battle, stood on 16 at some
 *  phase, and reads a province event of 12. */
const itsLines: WhatItsLinesShow = {
  spiedProvincesAndTheirFirstPhase: { '14': 2 },
  provincesWithABattleLineItRead: new Set([18]),
  provincesItStoodOnAtSomePhase: new Set([16]),
  provinceEvents: [{ provinceId: 12 }],
};
const viewOf = (realm = 0, options: Parameters<typeof world>[0] = {}): PlayerView =>
  playerView(world(options).state, realm, itsLines);
const province = (view: PlayerView, id: number): ProvinceAsSeen => {
  const p = view.provinces[id];
  if (!p) throw new Error(`no province ${String(id)} in the view`);
  return p;
};
const ids = (list: { id: unknown }[] | undefined) => (list ?? []).map((h) => h.id);

describe('what realm 0 sees of each province, by the sight rule that shows it', () => {
  const view = viewOf();

  test('its own province: whole, its founding capital, its garrison with each unit’s race and march', () => {
    const p = province(view, 7);
    expect(p.seen).toMatchObject({ owned: true, heroThere: true, visited: false });
    expect(p).toMatchObject({ name: 'Province 7', population: 1000, foundedByThisRealm: true, owner: 0 });
    expect(p.garrison).toHaveLength(1);
    expect(p.garrison?.[0]).toMatchObject({ type: 'Shieldwall Levies', race: 'Human' });
    expect(p.garrison?.[0]?.movement).toMatchObject({ moveKind: 'land' });
    expect(p.neutralGuard).toEqual({ leader: null, armyCount: 0, armies: [] });
  });

  test('a province it once visited: as it is now, its guard counted', () => {
    const p = province(view, 3);
    expect(p.seen).toMatchObject({ visited: true, owned: false, spied: false });
    expect(p).toMatchObject({ name: 'Province 3', terrain: 'plain', owner: 1 });
    expect('ownerRealmName' in p).toBe(false); // the map doesn't show it now
    expect(p.garrison).toEqual([expect.objectContaining({ race: 'Human' })]);
    // not spied: how many defend it, not who
    expect(p.neutralGuard).toEqual({ leader: null, armyCount: 2, armies: null });
    expect('theOwnersNameOnceItHasMetThem' in province(view, 7)).toBe(false);
  });

  test('a province it once visited, held by a realm it has not met: nothing in it names that realm (R-046)', () => {
    const p = province(view, 3);
    expect(view.realms[1]?.met).toBe(false);
    expect(p.theOwnersNameOnceItHasMetThem).toBeNull();
    expect(JSON.stringify(p)).not.toContain('Varn');
  });

  test('a province it once visited, held by a realm it has met, or once the game is over: the owner is named', () => {
    expect(province(viewOf(0, { encountered: [1] }), 3).theOwnersNameOnceItHasMetThem).toBe('Varn');
    expect(province(viewOf(0, { gameOver: true }), 3).theOwnersNameOnceItHasMetThem).toBe('Varn');
  });

  test('its report: a province it once visited is held by “an unknown realm” until it meets the owner (R-046)', () => {
    const intel = (v: PlayerView): unknown[] => buildTurnReport(v).intel;
    expect(intel(view)).toContain('Province 3 (plain): controlled by an unknown realm.');
    // its lines of that province (its heroes see realm 1's elsewhere, which names that realm: R-046's meeting)
    expect(
      intel(view)
        .filter((line) => String(line).startsWith('Province 3'))
        .join(' '),
    ).not.toContain('Varn');
    expect(intel(viewOf(0, { encountered: [1] }))).toContain('Province 3 (plain): controlled by Varn.');
    expect(intel(viewOf(0, { gameOver: true }))).toContain('Province 3 (plain): controlled by Varn.');
  });

  test('next to one it owns or visited: what its order forms list, not who holds it or its garrison', () => {
    const p = province(view, 9);
    expect(p.seen).toMatchObject({ nextToOwnedOrVisited: true, nextToOwned: false, visited: false });
    expect(p).toMatchObject({ name: 'Province 9', terrain: 'plain', race: 'Human', tax: 5 });
    expect(p.armyTypes).toEqual(['Shieldwall Levies']);
    for (const key of ['owner', 'garrison', 'ownerRealmName', 'neutralGuard']) expect(key in p, key).toBe(false);
  });

  test('a hero of its own there: the heroes the sight rule shows (a rough size for another realm’s), never one under Invisibility', () => {
    const p = province(view, 16);
    expect(p.seen.heroThere).toBe(true);
    expect(ids(p.heroesOnTheMap)).toEqual([1, 2, 6]);
    const theirs = p.heroesOnTheMap?.find((h) => h.id === 2);
    expect(theirs).toMatchObject({ realmName: 'Varn', armyCount: null, armyBand: 'a modest band' });
    expect(p.heroesOnTheMap?.find((h) => h.id === 1)).toMatchObject({ armyCount: 0, armyBand: null });
    expect(ids(p.wanderersItCouldHire)).toEqual([6]);
    expect(p.wanderersItCouldHire[0]).toMatchObject({ topSkill: { skill: 'archery', level: 4 } });
    expect(p.wanderersItCouldHire[0]?.hireWage).toEqual(expect.any(Number));
  });

  test('spied: its garrison’s units, not their race', () => {
    const p = province(view, 21);
    expect(p.seen).toMatchObject({ spied: true, visited: false, owned: false });
    expect(p.garrison).toEqual([{ type: 'Shieldwall Levies', quality: 'Average', unitName: 'Old Guard' }]);
  });

  test('next to a spied one: the map’s glance shows its heroes, the hiring list doesn’t', () => {
    const p = province(view, 22);
    expect(p.seen).toMatchObject({ nextToSpied: true, spied: false, heroThere: false });
    expect(ids(p.heroesOnTheMap)).toEqual([5]);
    expect(p.wanderersItCouldHire).toEqual([]);
  });

  test('next to its own land: who holds it and its capital’s crown, not its garrison', () => {
    const p = province(view, 8);
    expect(p.seen).toMatchObject({ nextToOwned: true, visited: false });
    expect(p).toMatchObject({ ownerRealmName: 'Varn', ownerRealmColor: '#00a', isHomeCapitalOfOwner: true });
    expect('garrison' in p).toBe(false);
  });

  test('remembered: as one of its heroes last saw it, and nothing of it now', () => {
    const p = province(view, 10);
    expect(p.remembered).toEqual(world().memory);
    expect('name' in p).toBe(false);
  });

  test('watched by Clairvoyance: the hero, wherever he ends the turn', () => {
    expect(view.watchedByClairvoyance).toMatchObject({ hero: { id: 7, realmName: 'Varn' }, location: 19 });
    const p = province(view, 19);
    expect(p.seen.watchedHeroThere).toBe(true);
    expect(p.name).toBe('Province 19');
  });

  test('a province it doesn’t see: its place on the map, and nothing of it', () => {
    const p = province(view, 0);
    expect(Object.values(p.seen).some(Boolean)).toBe(false);
    expect(Object.keys(p).sort()).toEqual(
      [
        'id',
        'row',
        'col',
        'neighbours',
        'seen',
        'remembered',
        'explored',
        'ownArmyHere',
        'thisRealmFoughtHere',
        'features',
        'wanderersItCouldHire',
      ].sort(),
    );
    expect(p).toMatchObject({ remembered: null, features: [], wanderersItCouldHire: [], neighbours: [5, 1, 11, 6] });
  });

  test('the features it knows: discovered (with its treasure), explored far enough (without), a ritual site in its own land', () => {
    const own = province(view, 7).features;
    expect(own.map((f) => [f.index, f.name, f.discovered, f.treasure])).toEqual([
      [0, 'Standing Stones', false, null],
      [1, 'Troll Den', true, 50],
    ]);
    expect(own[1]).toMatchObject({ monsterName: 'Cave Troll', monsterPower: 'Strong', monsterCat: 'Giant' });
    // 60% explored: the first of two features (50%), not the second (100%), and no treasure; a ritual site elsewhere is not known
    expect(province(view, 3).features.map((f) => [f.index, f.revealedByExploring, f.discovered, f.treasure])).toEqual([
      [0, true, false, null],
    ]);
  });

  // The features show spread evenly, feature n of N at ceil(100 × n / N) percent; a sum of ceil(100 / N) × n
  // would ask 102% for the third of three
  test('a province explored to 100% shows every one of its three features; at 99%, the first two', () => {
    const shown = (explored: number) => {
      const { state } = world();
      const p = (state as unknown as { world: { provinces: Record<string, unknown>[] } }).world.provinces[3];
      Object.assign(p ?? {}, {
        exploredBy: { '0': explored },
        features: [lair('Old Barrow'), lair('Fox Earth'), lair('Deep Cave')],
      });
      return province(playerView(state, 0, itsLines), 3).features.map((f) => f.name);
    };
    expect([shown(100), shown(99), shown(67), shown(66), shown(34), shown(33)]).toEqual([
      ['Old Barrow', 'Fox Earth', 'Deep Cave'],
      ['Old Barrow', 'Fox Earth'],
      ['Old Barrow', 'Fox Earth'],
      ['Old Barrow'],
      ['Old Barrow'],
      [],
    ]);
  });

  test('what its lines of the turn show: the heroes where it spied by them, the battles it witnessed, where its province events were', () => {
    const spiedByLines = province(view, 14);
    expect(spiedByLines.seen.spiedByItsLines).toBe(true);
    expect(ids(spiedByLines.heroesInItsProvinceIntelligence)).toEqual([8]);
    expect(spiedByLines.heroesInItsProvinceIntelligence?.[0]).toMatchObject({
      armyBand: 'a small escort (a few units)',
    });
    expect(spiedByLines.heroesInItsProvinceIntelligence?.[0]?.armies).toEqual([
      { type: 'Shieldwall Levies', quality: 'Average', unitName: 'Old Guard' },
      { type: 'Shieldwall Levies', quality: 'Average', unitName: 'Old Guard' },
    ]);
    // beside its own hero, but not spied: the province intelligence lists the heroes, not their units
    expect(province(view, 16).heroesInItsProvinceIntelligence?.find((h) => h.id === 2)?.armies).toBeNull();
    expect(province(view, 18)).toMatchObject({ seen: { witnessedABattle: true }, hadBattleThisTurn: true });
    expect(province(view, 16).seen.witnessedABattle).toBe(true);
    expect('hadBattleThisTurn' in province(view, 23)).toBe(false); // a battle it didn't witness, off its map
    expect(province(view, 12)).toMatchObject({
      seen: { aProvinceEventItReadsHappenedHere: true },
      name: 'Province 12',
    });
    // a report built with no turn (Turn 0): none of it
    const noTurn = playerView(world().state, 0);
    expect('heroesInItsProvinceIntelligence' in province(noTurn, 14)).toBe(false);
    expect('hadBattleThisTurn' in province(noTurn, 18)).toBe(false);
    expect('name' in province(noTurn, 12)).toBe(false);
  });

  test('its own provinces list the heroes it sees there, as its map does: not one under Invisibility', () => {
    const p = province(view, 7);
    expect(ids(p.heroesOnTheMap)).toEqual([0]);
    expect(ids(p.heroesItSeesInItsOwnProvince)).toEqual([0]);
    expect(p.heroesItSeesInItsOwnProvince?.[0]).toMatchObject({ armyCount: 1 }); // its king, and the units he leads
    expect('heroesItSeesInItsOwnProvince' in province(view, 3)).toBe(false);
  });

  test('its own provinces list a hero it sees there, and not a wanderer slipping by unspotted', () => {
    const { state } = world();
    const realm1sHero = state.characters[4];
    if (!realm1sHero) throw new Error('no hero 4');
    delete realm1sHero._invisTurn; // realm 1's hero in its capital, seen beside its king
    state.characters.push({ ...hero(12, null, 7), _unspottedTurn: TURN } as unknown as (typeof state.characters)[0]);
    state.world.provinces[7]?.characters.push(12);
    const p = province(playerView(state, 0, itsLines), 7);
    expect(ids(p.heroesOnTheMap)).toEqual([0, 4]);
    expect(ids(p.heroesItSeesInItsOwnProvince)).toEqual([0, 4]);
  });

  test("its own provinces give a rival hero's host as its rough size, never the exact count; its own hero's exact (R-507)", () => {
    const { state } = world();
    const realm1sHero = state.characters[4];
    if (!realm1sHero) throw new Error('no hero 4');
    delete realm1sHero._invisTurn; // realm 1's hero in realm 0's capital, seen beside its king, leading five units
    Object.assign(realm1sHero, { armies: [army(), army(), army(), army(), army()] });
    const seen = playerView(state, 0, itsLines);
    const p = province(seen, 7);
    expect(p.heroesItSeesInItsOwnProvince?.find((h) => h.id === 4)).toMatchObject({
      armyCount: null,
      armyBand: armySizeBand(5),
    });
    expect(p.heroesItSeesInItsOwnProvince?.find((h) => h.id === 0)).toMatchObject({ armyCount: 1, armyBand: null });
    // its report's list of its own provinces: the same
    const capital = (buildTurnReport(seen).ownedProvinces as { id: number; characters: Record<string, unknown>[] }[])
      .filter((x) => x.id === 7)
      .flatMap((x) => x.characters);
    expect(capital.find((c) => c['id'] === 4)).toMatchObject({ armyBand: armySizeBand(5) });
    expect(capital.find((c) => c['id'] === 4)).not.toHaveProperty('armyCount');
    expect(capital.find((c) => c['id'] === 0)).toMatchObject({ armyCount: 1 });
    expect(capital.find((c) => c['id'] === 0)).not.toHaveProperty('armyBand');
  });

  test('its report: its own provinces list only the heroes it sees there', () => {
    const heroesOfItsCapital = (v: PlayerView): unknown[] =>
      (buildTurnReport(v).ownedProvinces as { id: number; characters: { id: unknown }[] }[])
        .filter((p) => p.id === 7)
        .flatMap((p) => p.characters.map((c) => c.id));
    expect(heroesOfItsCapital(view)).toEqual([0]);
  });

  test('Illusory Terrain cast by another realm: its land as it looks is false, its land as it is kept for the wages and fees the forms mirror', () => {
    expect(province(view, 16)).toMatchObject({ terrainAsItLooks: 'desert', terrain: 'forest' });
    expect(province(viewOf(1), 16).terrainAsItLooks).toBe('forest'); // the caster sees the land as it is
  });

  test('Illusory Terrain cast by another realm on a province it once visited fools its Intelligence report and its order forms too (R-141); the caster sees the land as it is', () => {
    const cloaked = (realm: number) => {
      const { state } = world();
      const three = state.world.provinces[3];
      if (!three) throw new Error('no province 3');
      Object.assign(three, { _illusoryTerrain: { caster: 1, fake: 'desert', appliedTurn: TURN } });
      return playerView(state, realm, itsLines);
    };
    const p = province(cloaked(0), 3);
    expect(p.seen).toMatchObject({ visited: true, owned: false, heroThere: false, nextToOwned: false });
    expect(p.terrainAsItLooks).toBe('desert'); // the land its order forms and its map's words give
    expect(buildTurnReport(cloaked(0)).intel).toContain('Province 3 (desert): controlled by an unknown realm.');
    expect(province(cloaked(1), 3).terrainAsItLooks).toBe('plain');
    // the order forms' move forecasts read the map: the province its hero stands in, cloaked, is desert there
    const meta = buildTurnReport(view).worldMeta as { provinces: { id: number; terrain?: string }[] };
    expect(meta.provinces.find((x) => x.id === 16)?.terrain).toBe('desert');
  });

  test('an Evil realm sees the Terror that grips every province; no other realm does', () => {
    expect(province(viewOf(1), 5).terror).toMatchObject({ _terrorStacks: 2, _terrorTurn: TURN, _terrorisedBy: 1 });
    expect(province(view, 5).terror).toBeUndefined();
  });
});

describe('what realm 0 sees of the heroes and the realms (P1-12b5)', () => {
  const view = viewOf();

  test('its own heroes, whole: alive, or fallen this turn (and where he fell named), not one fallen long ago', () => {
    expect(ids(view.ownHeroes)).toEqual([0, 1, 9]);
    // whole: the world's own record of him, every field
    const { state } = world();
    const own = playerView(state, 0, itsLines).ownHeroes;
    expect(own[0]).toBe(state.characters[0]);
    expect(view.ownHeroes[2]).toMatchObject({ alive: false, killedThisTurn: true, location: 23 });
    const fell = province(view, 23);
    expect(Object.values(fell.seen).some(Boolean)).toBe(false);
    expect(fell.name).toBe('Province 23');
  });

  test('the heroes it sees, by the map’s sight rule: a wanderer’s public facts, why a realm’s hero can’t be encountered', () => {
    // 3 and 4 are under Invisibility, 11 stands where it doesn't see; 8 stands where only its lines spied, but leads
    // armies next to its capital, so it sees him; travelling alone there, he is not seen
    expect(ids(view.heroesItSees)).toEqual([2, 5, 6, 7, 8]);
    const alone = world();
    Object.assign(alone.state.characters[8] ?? {}, { armies: [] });
    expect(ids(playerView(alone.state, 0, itsLines).heroesItSees)).toEqual([2, 5, 6, 7]);
    const [theirs, wanderer] = view.heroesItSees;
    expect(theirs).toMatchObject({
      realmName: 'Varn',
      leadsArmies: true,
      armyBand: 'a modest band',
      untargetable: null,
    });
    for (const key of ['race', 'alignment', 'temper', 'topSkill', 'hireWage'])
      expect(key in (theirs ?? {}), key).toBe(false);
    expect(wanderer).toMatchObject({
      race: 'Human',
      alignment: 'Good',
      temper: 'Brave',
      topSkill: { skill: 'melee', level: 3 },
    });
    expect(wanderer?.hireWage).toEqual(expect.any(Number));
    expect('untargetable' in (wanderer ?? {})).toBe(false);
    expect('skills' in (wanderer ?? {})).toBe(false); // the sightings never send a wanderer's whole skills
  });

  test('the heroes beside its own: the hiring list’s sight (not the next-door glance), the Charm card of an unarmed wanderer', () => {
    // 5 stands next to the spied province, not beside its hero
    expect(ids(view.heroesBesideItsOwn)).toEqual([2, 6]);
    const [theirs, wanderer] = view.heroesBesideItsOwn;
    expect(theirs).toMatchObject({ charmImmune: false, leadsArmies: true });
    for (const key of ['race', 'skills', 'hp']) expect(key in (theirs ?? {}), key).toBe(false);
    expect(wanderer).toMatchObject({ charmImmune: true, race: 'Human', skills: { melee: 2, archery: 4 }, pay: 2 });
    // a wanderer leading units: no Charm card (his race and alignment still public)
    const { state } = world();
    Object.assign(state.characters[6] ?? {}, { armies: [army()] });
    const armed = playerView(state, 0, itsLines).heroesBesideItsOwn[1];
    expect(armed).toMatchObject({ id: 6, race: 'Human', leadsArmies: true });
    for (const key of ['skills', 'temper', 'hp', 'pay']) expect(key in (armed ?? {}), key).toBe(false);
  });

  test('the heroes it has ever seen, alive and serving a realm now (the Clairvoyance list)', () => {
    expect([...view.heroesItHasSeenAliveAndServingARealm]).toEqual([2]);
  });

  test('the dead it knows of: its own, one it has known of, one whose fall it saw, one lying where it sees now; whether its own hero slew each', () => {
    expect(ids(view.theDeadItKnowsOf)).toEqual([20, 21, 23, 24]);
    expect(view.theDeadItKnowsOf[0]).toMatchObject({
      locationName: 'Province 0',
      slainByItsRealm: false, // another realm's kill is never shown (R-486)
      skills: { melee: 4 },
    });
    expect(view.theDeadItKnowsOf[1]).toMatchObject({ locationName: 'Province 21', slainByItsRealm: true });
  });

  test('the mercenaries where it sees now: its own land and the province it spied, not next to it or once visited', () => {
    expect(view.mercenariesItSees.map((m) => m.id)).toEqual(['m1', 'm2']);
    expect(view.mercenariesItSees[1]).toEqual({
      id: 'm2',
      type: 'Shieldwall Levies',
      quality: 'Average',
      unitName: 'Old Guard',
      race: 'Human',
      location: 21,
      isSea: false,
    });
  });

  test('the realms: named once met, its diplomacy only with one it has encountered, every realm named once the game is over', () => {
    expect(view.realms).toEqual([
      { index: 0, met: true, name: 'Esterhold', color: '#a00' },
      { index: 1, met: false, name: null, color: null },
    ]);
    expect(viewOf(0, { encountered: [1] }).realms[1]).toEqual({
      index: 1,
      met: true,
      name: 'Varn',
      color: '#00a',
      alignment: 'Evil',
      conceded: undefined,
      concededTurn: undefined,
      eliminated: undefined,
      relation: 'neutral',
    });
    const over = viewOf(0, { gameOver: true });
    expect(over.realms[1]).toEqual({ index: 1, met: true, name: 'Varn', color: '#00a' });
    expect(over.gameOver).toMatchObject({ winner: 1 });
    expect(view.gameOver).toBeNull();
  });

  test('the titles: hidden before turn 5, then worked out from the whole world, with the names of the heroes holding them', () => {
    expect(view.titles).toMatchObject({ public: false, holders: null, standings: null, minor: null, race: null });
    expect(view.titles.heroNames.size).toBe(0);
    expect(view.titles.eligibility).toMatchObject({ ok: false });
    const shown = viewOf(0, { turn: 5 }).titles;
    expect(shown.public).toBe(true);
    expect(shown.holders).toMatchObject({ throne: { playerIndex: 1 } }); // the most tax: realm 1's
    expect(shown.standings).toMatchObject([{ index: 0 }, { index: 1 }]);
    expect(shown.heroNames.size).toBeGreaterThan(0);
    for (const [id, name] of shown.heroNames) expect(name).toBe(`Hero ${String(id)}`);
    expect(viewOf(0, { gameOver: true }).titles.public).toBe(true);
  });

  // R-446: the view reads the minor titles' holders the turn reads, this turn's, and none before the titles are
  // public; last turn's Swift gives his hero nothing
  test('last turn’s minor titles give no bonus: before the titles are public no hero holds one', () => {
    expect(view.titles).not.toHaveProperty('lastTurnsMinorHoldersOfItsHeroes');
    expect(view.extraSkillBonusesOfItsHeroes['1']).toEqual({});
    expect(view.extraSkillBonusesOfItsHeroes['0']).toEqual({});
  });

  test('its books: the tax and the units of the provinces whose record names it their owner, its own provinces’ burdens', () => {
    expect(view.books).toMatchObject({
      baseTax: 8, // 7 and 2
      discoveryTaxGoldOfEachOfItsProvinces: [0],
      wonderBlesses: { Good: false, Druidic: false },
      provincesItHoldsByTheirRecord: 2,
    });
    expect(view.books.unitsGarrisonedInTheProvincesItHolds.map((a) => a.type)).toEqual([
      'Hill Archers',
      'Shieldwall Levies',
    ]);
    expect(province(view, 7)).toMatchObject({ _enslavedUntil: TURN + 2, _earthquakeTax: 1 });
    expect('_enslavedUntil' in province(view, 3)).toBe(false);
  });

  test('the portal’s lookup tables: every realm, and every named hero alive or fallen this turn but the cloaked', () => {
    expect(view.lookupTables.realms).toEqual([
      { name: 'Esterhold', color: '#a00' },
      { name: 'Varn', color: '#00a' },
    ]);
    expect(view.lookupTables.heroes.map((h) => h.name)).toEqual(
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((id) => `Hero ${String(id)}`),
    );
    expect(view.lookupTables.heroes[2]).toEqual({
      name: 'Hero 2',
      player: 1,
      realmColor: '#00a',
      isNeutralGuard: undefined,
    });
  });
});

/** The world with realm 0 Divine, holding holy ground at `holy` (7: tax 5; 2: tax 3), and two fallen heroes of its
 *  own: Sir Aldo (30), fallen in turn 2 at 1, a hex from both 7 and 2, and Dame Elin (31), fallen in turn 3 at 0, a hex
 *  from 7 and two from 2 (listed first in the graveyard). Realm 1 has known of Sir Aldo's body. */
function aDivineRealmsFallen(holy: number[] = [7, 2]) {
  const { state } = world();
  const s = state as unknown as {
    players: Record<string, unknown>[];
    characters: Record<string, unknown>[];
    heroGraveyard: Record<string, unknown>[];
  };
  Object.assign(must(s.players[0]), { alignment: 'Divine', consecratedProvIds: holy });
  Object.assign(must(s.players[1]), { knownDeadHeroIds: [30] });
  s.characters.push(
    hero(30, 0, 1, { name: 'Sir Aldo', alive: false }),
    hero(31, 0, 0, { name: 'Dame Elin', alive: false }),
  );
  const grave = (id: number, name: string, location: number, killedOnTurn: number) => ({
    id,
    name,
    player: 0,
    race: 'Human',
    alignment: 'Divine',
    temper: 'Brave',
    skills: { melee: 4 },
    isKing: false,
    killedOnTurn,
    location,
    served: [0],
    _releasedBy: null,
  });
  s.heroGraveyard.push(grave(31, 'Dame Elin', 0, 3), grave(30, 'Sir Aldo', 1, 2));
  return { state, s };
}
const must = <T>(x: T | undefined): T => {
  if (x === undefined) throw new Error('missing');
  return x;
};
const theForecastOf = (v: PlayerView, id: number) =>
  (v.theDeadItKnowsOf.find((g) => g.id === id) as { divineReturn?: unknown } | undefined)?.divineReturn;

describe("Divine Grace's forecast: when each fallen hero of its own returns, and where he most likely rises (R-493)", () => {
  test('the longest dead takes the nearest holy ground (of two as near, the richer); the next the next nearest; each at the turn he is due, never before the next', () => {
    const v = playerView(aDivineRealmsFallen().state, 0, itsLines);
    expect(theForecastOf(v, 30)).toEqual({ onTurn: TURN + 1, atProvinceId: 7, atProvinceName: 'Province 7' });
    expect(theForecastOf(v, 31)).toEqual({ onTurn: 5, atProvinceId: 2, atProvinceName: 'Province 2' });
  });

  test('with no holy ground held, the forecast names no province', () => {
    const v = playerView(aDivineRealmsFallen([]).state, 0, itsLines);
    expect(theForecastOf(v, 31)).toEqual({ onTurn: 5, atProvinceId: null, atProvinceName: null });
  });

  test('holy ground held but all of it spent on the longer dead: the forecast names no province, and says the holy ground goes to them', () => {
    const v = playerView(aDivineRealmsFallen([7]).state, 0, itsLines);
    expect([theForecastOf(v, 30), theForecastOf(v, 31)]).toEqual([
      { onTurn: TURN + 1, atProvinceId: 7, atProvinceName: 'Province 7' },
      { onTurn: 5, atProvinceId: null, atProvinceName: null, theHolyGroundGoesToTheEarlierFallen: true },
    ]);
  });

  test('none for a soul bound, a grace already lost, or a realm Divine Grace does not serve', () => {
    const { state, s } = aDivineRealmsFallen();
    Object.assign(must(s.heroGraveyard.find((g) => g['id'] === 30)), { _soulBoundBy: 1 });
    Object.assign(must(s.heroGraveyard.find((g) => g['id'] === 31)), { _divineLost: true });
    const v = playerView(state, 0, itsLines);
    expect([theForecastOf(v, 30), theForecastOf(v, 31)]).toEqual([undefined, undefined]);
    const good = aDivineRealmsFallen();
    Object.assign(must(good.s.players[0]), { alignment: 'Good' });
    expect(theForecastOf(playerView(good.state, 0, itsLines), 30)).toBeUndefined();
  });

  test('a living hero with a stale grave is foreseen no return, and spends no holy ground', () => {
    const { state, s } = aDivineRealmsFallen([7]);
    Object.assign(must(s.characters.find((c) => c['id'] === 30)), { alive: true });
    const v = playerView(state, 0, itsLines);
    expect([theForecastOf(v, 30), theForecastOf(v, 31)]).toEqual([
      undefined,
      { onTurn: 5, atProvinceId: 7, atProvinceName: 'Province 7' },
    ]);
  });

  test('its report carries the forecast on its own fallen in the Fallen Heroes list', () => {
    const report = buildTurnReport(playerView(aDivineRealmsFallen().state, 0, itsLines));
    const aldo = (report.visibleDeadHeroes as { id: unknown; divineReturn?: unknown }[]).find((g) => g.id === 30);
    expect(aldo?.divineReturn).toEqual({ onTurn: TURN + 1, atProvinceId: 7, atProvinceName: 'Province 7' });
  });

  test('the forecast spends nothing: the frozen world is the same after', () => {
    const { state } = aDivineRealmsFallen();
    const before = JSON.stringify(state);
    const freeze = (v: unknown): void => {
      if (v && typeof v === 'object' && !Object.isFrozen(v)) {
        Object.freeze(v);
        Object.values(v).forEach(freeze);
      }
    };
    freeze(state);
    expect(theForecastOf(playerView(state, 0, itsLines), 31)).toMatchObject({ atProvinceId: 2 });
    expect(JSON.stringify(state)).toBe(before);
  });

  test('the leak: a rival realm that knows of the body sees no forecast, in its view or anywhere in its report', () => {
    const v = playerView(aDivineRealmsFallen().state, 1, itsLines);
    expect(v.theDeadItKnowsOf.map((g) => g.id)).toContain(30);
    expect(theForecastOf(v, 30)).toBeUndefined();
    expect(JSON.stringify(buildTurnReport(v))).not.toContain('divineReturn');
  });
});

test('it writes nothing to the world', () => {
  const { state } = world();
  const before = JSON.stringify(state);
  const freeze = (v: unknown): void => {
    if (v && typeof v === 'object' && !Object.isFrozen(v)) {
      Object.freeze(v);
      Object.values(v).forEach(freeze);
    }
  };
  freeze(state);
  expect(() => playerView(state, 0, itsLines)).not.toThrow();
  expect(JSON.stringify(state)).toBe(before);
});

/** The world with realm 0 holding the discoveries given (as a save holds them, by id), its alignment and the
 *  wanderers' (5, beside the province it spied; 6, beside its hero in 16) as given, and the band in its capital of the
 *  type given. */
function worldWithDiscoveries(
  ids: readonly string[],
  { alignment = 'Good', wanderers = 'Good', band = 'Shieldwall Levies' } = {},
): GameState {
  const { state } = world();
  const s = state as unknown as {
    players: Record<string, unknown>[];
    characters: Record<string, unknown>[];
    mercenaries: Record<string, unknown>[];
  };
  Object.assign(s.players[0] ?? {}, { alignment, discoveries: ids.map((id) => ({ id })) });
  for (const id of [5, 6]) Object.assign(s.characters[id] ?? {}, { alignment: wanderers });
  Object.assign(s.mercenaries[0] ?? {}, { type: band });
  return state;
}

describe("what realm 0 is quoted, by its discoveries (P1-19ae: the view and the report ask the order's rules)", () => {
  test('Diplomatic Protocols: a Divine realm is quoted the most for an Undead wanderer it sees or could hire, and nothing without', () => {
    const quotes = (ids: readonly string[]) => {
      const view = playerView(worldWithDiscoveries(ids, { alignment: 'Divine', wanderers: 'Undead' }), 0, itsLines);
      return [
        view.heroesItSees.find((h) => h.id === 5)?.hireWage,
        province(view, 16).wanderersItCouldHire[0]?.hireWage,
      ];
    };
    expect([quotes([]), quotes(['ad05']), quotes(['sd31'])]).toEqual([
      [null, null],
      [null, null],
      [5, 6],
    ]);
  });

  test("its report: a band's price after the discoveries for its class, and no price of Harvest the Field (B-09g)", () => {
    const prices = (ids: readonly string[]) => {
      const report = buildTurnReport(playerView(worldWithDiscoveries(ids, { band: 'Great Bears' }), 0, itsLines));
      return [
        (report.mercIntel as { id: string; cost: number }[]).find((m) => m.id === 'm1')?.cost,
        'harvest' in report.orderPrices,
      ];
    };
    expect([prices([]), prices(['ag18']), prices(['ae20', 'az06'])]).toEqual([
      [4, false],
      [4, false],
      [1, false],
    ]);
  });

  test("its report: a band's price never falls below 1g, however much its realm's alignment and discoveries cut (B-06f)", () => {
    const price = (band: string, alignment: string, ids: readonly string[] = []) =>
      (
        buildTurnReport(playerView(worldWithDiscoveries(ids, { alignment, band }), 0, itsLines)).mercIntel as {
          id: string;
          cost: number;
        }[]
      ).find((m) => m.id === 'm1')?.cost;
    // Great Bears 4g; Black Arrows 2g; Human Garrison 1g. Neutral's 2g off; Black Market's (ae20) 3g off a beast.
    expect([
      price('Great Bears', 'Neutral'),
      price('Black Arrows', 'Neutral'),
      price('Human Garrison', 'Neutral'),
      price('Human Garrison', 'Good'),
      price('Great Bears', 'Neutral', ['ae20']),
    ]).toEqual([2, 1, 1, 1, 1]);
  });
});

describe("whether realm 0's Grand Cathedral stands (P1-23ad: the order form counts its free Bless Province, R-124)", () => {
  /** Realm 0's view and report, a Divine realm unless said, with the discoveries given and its Wonder sited in the
   *  province given (null: raised before Wonders were sited), that province held by the realm given; and realm 1's
   *  report of the same world. */
  const cathedral = (
    ids: readonly string[],
    {
      alignment = 'Divine',
      sitedIn = 7,
      heldBy = 0,
    }: { alignment?: string; sitedIn?: number | null; heldBy?: number } = {},
  ): { stands: unknown; inItsReport: unknown; inRealm1s: boolean } => {
    const state = worldWithDiscoveries(ids, { alignment });
    const s = state as unknown as { players: Record<string, unknown>[]; world: { provinces: { owner: number }[] } };
    Object.assign(s.players[0] ?? {}, { gdProvinceId: sitedIn });
    if (sitedIn != null) Object.assign(s.world.provinces[sitedIn] ?? {}, { owner: heldBy });
    const view = playerView(state, 0, itsLines);
    const kingdomOf = (realm: number) =>
      buildTurnReport(realm === 0 ? view : playerView(state, realm, itsLines)).kingdom as Record<string, unknown>;
    const kingdom = kingdomOf(0);
    return {
      stands: view.books.wonderBlesses.Divine,
      inItsReport: 'itsGrandCathedralStands' in kingdom ? kingdom['itsGrandCathedralStands'] : '(none)',
      inRealm1s: 'itsGrandCathedralStands' in kingdomOf(1),
    };
  };

  test('while it stands, its view says so and its report carries it; never another realm’s report', () => {
    expect(cathedral(['gd'])).toEqual({ stands: true, inItsReport: true, inRealm1s: false });
    // a Wonder raised before Wonders were sited always stands (gdActiveFor)
    expect(cathedral(['gd'], { sitedIn: null })).toEqual({ stands: true, inItsReport: true, inRealm1s: false });
  });

  test('its report carries nothing once it has lapsed, before it is raised, or for another alignment’s Wonder', () => {
    const none = { stands: false, inItsReport: '(none)', inRealm1s: false };
    expect(cathedral(['gd'], { heldBy: 1 })).toEqual(none); // the province it stands in taken
    expect(cathedral([])).toEqual(none);
    expect(cathedral(['gd'], { alignment: 'Good' })).toEqual(none); // the Free City Charter
  });
});

// The view's and the report's reads of the alignments' rows, for a realm of each creed and of none. The world
// is made by hand (no die is cast and no seed reaches it): realm 0's alignment is the one given, and its discoveries.
describe("realm 0's view and report ask the alignments' rows as they asked a creed's name (B-06bx), for each creed and none", () => {
  const CREEDS = ['Divine', 'Good', 'Druidic', 'Neutral', 'Pagan', 'Evil', 'Undead', '', undefined] as const;
  /** The world with realm 0 of the alignment given (an empty one, or no value, for a realm of none), holding the
   *  discoveries given, its Wonder sited in its capital, 7, which it holds. */
  const ofTheCreed = (ids: readonly string[], alignment: string | undefined): GameState => {
    const state = worldWithDiscoveries(ids);
    const s = state as unknown as { players: Record<string, unknown>[] };
    Object.assign(s.players[0] ?? {}, { alignment, gdProvinceId: 7 });
    return state;
  };
  /** Whether the province part only some creeds read is in realm 0's view of province 5, and in its report's map. */
  const thePart = (view: PlayerView) => ({
    inTheView: 'terror' in province(view, 5),
    inTheReport: (
      buildTurnReport(view).worldMeta as { provinces: ({ id: number; terror?: unknown } | null)[] }
    ).provinces.some((r) => r?.id === 5 && r.terror !== undefined),
  });

  test.for(CREEDS)("a realm of '%s': the view's province part, and the report's reading of it, as before", (a) => {
    const view = playerView(ofTheCreed([], a), 0, itsLines);
    expect(thePart(view), `realm 0 of '${String(a)}'`).toEqual({ inTheView: a === 'Evil', inTheReport: a === 'Evil' });
  });

  test.for(CREEDS)("a realm of '%s': the report asks the row itself, whatever part its view holds", (a) => {
    const view = playerView(ofTheCreed([], 'Evil'), 0, itsLines);
    const asIfOfTheCreed = Object.assign({}, view, { me: Object.assign({}, view.me, { alignment: a }) });
    expect(thePart(asIfOfTheCreed), `the report of a realm of '${String(a)}'`).toEqual({
      inTheView: true,
      inTheReport: a === 'Evil',
    });
  });

  test.for(CREEDS)("a realm of '%s' that raised its Wonder and holds it: the books' three Wonders, as before", (a) => {
    expect(playerView(ofTheCreed(['gd'], a), 0, itsLines).books.wonderBlesses, `the books of '${String(a)}'`).toEqual({
      Good: a === 'Good',
      Druidic: a === 'Druidic',
      Divine: a === 'Divine',
    });
  });
});

describe("the unit-strength effects of realm 0's discoveries (P1-11z2: the army card counts them, R-135)", () => {
  /** Each realm's report's `kingdom.theUnitStrengthEffectsOfItsDiscoveries`, realm 0 holding the discoveries given and
   *  realm 1 those given it. */
  const effects = (ids0: readonly string[], ids1: readonly string[]): unknown[] => {
    const state = worldWithDiscoveries(ids0);
    const s = state as unknown as { players: Record<string, unknown>[] };
    Object.assign(s.players[1] ?? {}, { discoveries: ids1.map((id) => ({ id })) });
    return [0, 1].map((realm) => {
      const kingdom = buildTurnReport(playerView(state, realm, itsLines)).kingdom as Record<string, unknown>;
      return 'theUnitStrengthEffectsOfItsDiscoveries' in kingdom
        ? kingdom['theUnitStrengthEffectsOfItsDiscoveries']
        : '(none)';
    });
  };
  const warDrums = { kind: 'unitStr', pct: 0.04 };
  const householdKnights = { kind: 'unitStr', pct: 0.18, cls: 'cavalry', king: true };
  const pikeSquares = { kind: 'unitStr', pct: 0.3, cls: 'infantry', side: 'def' };
  const ag09sSecond = { kind: 'unitStr', pct: 0.06, side: 'def' };

  test('its report carries its own, in the order it holds them, and none of another realm’s; never another discovery’s', () => {
    // War Drums (sd02) and Household Knights (rh10) lift a unit; Road Network (sd13) speeds a march and maps, so its two
    // effects stay out. Realm 1 holds Pike Squares (sd41) and ag09, whose first effect stirs fanaticism and whose
    // second lifts a unit: realm 0's report carries neither, and realm 1's none of realm 0's.
    expect(effects(['rh10', 'sd13', 'sd02'], ['ag09', 'sd41'])).toEqual([
      [householdKnights, warDrums],
      [ag09sSecond, pikeSquares],
    ]);
  });

  test('a realm with none carries an empty list', () => {
    expect(effects([], ['sd02'])).toEqual([[], [warDrums]]);
  });
});

describe("how fast realm 0's units march, by its discoveries (P1-19af: the report and the view ask the move pools' rule)", () => {
  /** Its king's column's rate in its report, and its capital's garrison unit's in the view, its units of the dead or
   *  not. */
  const rates = (ids: readonly string[], skeletal = false, type = 'Shieldwall Levies'): number[] => {
    const state = worldWithDiscoveries(ids);
    const s = state as unknown as {
      characters: { armies: Record<string, unknown>[] }[];
      world: { provinces: { garrisonArmies: Record<string, unknown>[] }[] };
    };
    for (const unit of [...(s.characters[0]?.armies ?? []), ...(s.world.provinces[7]?.garrisonArmies ?? [])])
      Object.assign(unit, { type, ...(skeletal ? { _isSkeletal: true } : {}) });
    const view = playerView(state, 0, itsLines);
    const report = buildTurnReport(view);
    const king = (report.characters as { id: number; armies: { moveRate: number }[] }[]).find((c) => c.id === 0);
    const garrison = province(view, 7).garrison?.[0]?.movement as { readonly moveRate?: number } | undefined;
    return [Number(king?.armies[0]?.moveRate), Number(garrison?.moveRate)];
  };

  test('Road Network speeds a unit of Speed 3 in neither its report nor the view', () => {
    expect([rates([], false, 'Gilded Lances'), rates(['sd13'], false, 'Gilded Lances')]).toEqual([
      [3, 3],
      [3, 3],
    ]);
  });

  test('Toll Roads speed its Human levies a point, Deep Roads (Dwarven) not', () => {
    expect([rates([]), rates(['rh09']), rates(['rd15']), rates(['sd13', 'rh09'])]).toEqual([
      [2, 2],
      [3, 3],
      [2, 2],
      [4, 4],
    ]);
  });

  test("Tireless March speeds its skeletal dead a point, in the report of the king's column as in the garrison's view", () => {
    // The report's own unit carries `skeletal`, the rule reads `_isSkeletal`: the report hands the rule a unit
    // that carries it, so the king's column shows the 3 his move pool marches at (it showed 2)
    expect([rates(['az04'], true), rates(['az04']), rates([], true)]).toEqual([
      [3, 3],
      [2, 2],
      [2, 2],
    ]);
  });
});
