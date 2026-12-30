// Shared sight (R-276). A Good realm and its ally each see what the other sees of a realm both are at
// war with: its heroes, the hosts they lead and its garrisons. Only of a realm both have met (R-046: a realm never met
// stays unnamed), never by an ally's hero held captive (Ransom), never a hero Invisibility hides (even where the ally's Clairvoyance pierces it), and not between
// realms at peace, nor between allies neither of which is Good.
// What a realm may see (playerView, src/engine/sight/what-each-realm-may-see-of-the-world.ts): the heroes it sees, each
// province's garrison and flags; its turn data (buildTurnReport, src/views/turn-report.ts): the map's remembered tier;
// and the computer realms, which read the same view (botSeesChar and botTheGarrisonAsItsViewListsIt, the bots' copy of
// sight, src/engine/bots/intel.ts). The rule's own answer on plain values: theRealmsAnAllysSightShows.
//
// Level 1 (unit): playerView, buildTurnReport and the bots' readers called on a world the engine makes on its modules
// (tests/lib/a-staged-turn-on-the-engines-modules.ts) from KC_SEED, the realms' relations, the realms each has met and
// the heroes staged by the test; the rule called on plain values. Not lower: what a realm sees is computed from the
// whole world.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';
import { theRealmsAnAllysSightShows } from '../../src/engine/rules-on-plain-values/a-good-realm-and-its-ally-share-their-sight-of-the-realms-both-are-at-war-with-and-have-met.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface Unit {
  type: string;
  quality: string;
}
interface Character {
  id: number;
  name: string;
  player: number | null;
  alive: boolean;
  location: number;
  armies: Unit[];
  _unspottedTurn?: number | null;
  _invisTurn?: number | null;
  [key: string]: unknown;
}
interface Province {
  id: number;
  row: number;
  col: number;
  name: string;
  terrain: string;
  owner: number | null;
  characters: number[];
  garrisonArmies?: Unit[];
  [key: string]: unknown;
}
interface Realm {
  name: string;
  alignment: string;
  homeProvinceId: number;
  provinces?: number[];
  _encountered?: number[];
  _provMemory?: Record<string, unknown>;
  _spiedProvincesThisTurn?: number[];
  _clairCharThisTurn?: number | null;
}
interface World {
  turn: number;
  players: Realm[];
  characters: Character[];
  relations?: Record<string, string>;
  world: { cols: number; rows: number; provinces: Province[] };
}
interface Report {
  worldMeta?: {
    provinces?: ({ id: number; tier?: string; characters?: { id: number }[]; garrisonArmies?: unknown[] } | null)[];
  };
}

const army = (n: number): Unit[] =>
  Array.from({ length: n }, () => ({ type: 'Shieldwall Levies', quality: 'Average' }));

/** Three realms: realm 0 (Good) and realm 1 (Neutral) allied, both at war with realm 2, each having met the other two.
 *  Each realm holds only its capital, every hero of its own there. `far`: a land province 3 or more off realm 0's land,
 *  held by realm 2 with a garrison of 2 companies; a hero of realm 1's (`ours`) stands there, beside a hero of realm 2's
 *  (`theirs`) leading 6 companies. Realm 0 sees nothing there by its own sight. */
async function stage() {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { buildTurnReport } = await import('../../src/views/turn-report.ts');
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const { botSees, botSeesChar, botTheGarrisonAsItsViewListsIt } = await import('../../src/engine/bots/intel.ts');
  const { theInputAComputerRealmPlansFrom } =
    await import('../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts');
  const { S } = sc.world({ realms: 3 });
  const G = S as unknown as World;
  const P = G.world.provinces;
  const near = (p: Province) =>
    (getNeighborsP(p as never, G.world.cols, G.world.rows, P as never) as unknown as Province[]).filter(Boolean);
  const moveTo = (c: Character, p: Province) => {
    const old = P[c.location];
    if (old) old.characters = old.characters.filter((id) => id !== c.id);
    if (!p.characters.includes(c.id)) p.characters.push(c.id);
    c.location = p.id;
  };
  const [realm0, realm1, realm2] = G.players;
  const homes = G.players.map((r) => P[r.homeProvinceId]);
  const [home0, home1] = homes;
  if (!realm0 || !realm1 || !realm2 || !home0 || !home1 || homes.some((h) => !h))
    throw new Error('could not stage: three realms and their capitals');
  // each realm holds its capital alone, every hero of its own there
  P.forEach((p) => {
    if (p.owner != null && p.id !== G.players[p.owner]?.homeProvinceId) p.owner = null;
  });
  G.players.forEach((r, i) => {
    r.provinces = [r.homeProvinceId];
    r._provMemory = {};
    r._spiedProvincesThisTurn = [];
    r._clairCharThisTurn = null;
    r._encountered = [0, 1, 2].filter((j) => j !== i);
    G.characters
      .filter((c) => c.alive && c.player === i)
      .forEach((c) => {
        const h = homes[i];
        if (h) moveTo(c, h);
      });
  });
  realm0.alignment = 'Good';
  realm1.alignment = 'Neutral';
  realm2.alignment = 'Neutral';
  G.relations = { '0-1': 'allied', '0-2': 'enemy', '1-2': 'enemy' };
  // a land province 3 or more off realm 0's land and off each capital
  const distance = new Map<number, number>([[home0.id, 0]]);
  let frontier = [home0];
  for (let d = 1; d <= 2; d++) {
    const next: Province[] = [];
    frontier.forEach((p) => {
      near(p).forEach((n) => {
        if (distance.has(n.id)) return;
        distance.set(n.id, d);
        next.push(n);
      });
    });
    frontier = next;
  }
  const far = P.find(
    (q) => !distance.has(q.id) && q.terrain !== 'sea' && q.owner == null && !near(q).some((n) => n.owner != null),
  );
  const ours = G.characters.find((c) => c.alive && c.player === 1);
  const theirs = G.characters.find((c) => c.alive && c.player === 2);
  const aHeroOfTheGoodRealm = G.characters.find((c) => c.alive && c.player === 0);
  if (!far || !ours || !theirs || !aHeroOfTheGoodRealm)
    throw new Error('could not stage: a far province and a hero of each realm');
  far.owner = 2;
  realm2.provinces = [realm2.homeProvinceId, far.id];
  far.garrisonArmies = army(2);
  moveTo(ours, far);
  moveTo(theirs, far);
  theirs.armies = army(6);
  theirs._unspottedTurn = null;
  theirs._invisTurn = null;
  /** Realm 0 has seen the province before: its memory holds it. */
  const remember = (p: Province) => {
    (realm0._provMemory ??= {})[String(p.id)] = {
      turn: 1,
      phase: 1,
      name: p.name,
      terrain: p.terrain,
      race: null,
      tax: 3,
      armyTypes: [],
      features: [],
      owner: null,
      ownerName: null,
      ownerColor: null,
      isHomeCapitalOfOwner: false,
    };
  };
  const view = (realm = 0) => playerView(S as never, realm, null as never);
  const report = (): Report => buildTurnReport(view()) as unknown as Report;
  const seenBy = (realm = 0) => view(realm).heroesItSees.find((h) => h.id === theirs.id);
  const theGarrisonSeenBy = (realm = 0) => view(realm).provinces.find((p) => p.id === far.id)?.garrison;
  const theBots = () => {
    const input = theInputAComputerRealmPlansFrom(S as never, 0);
    return {
      seesHim: botSeesChar(input, 0, theirs as never),
      seesTheProvince: botSees(input, 0, far.id),
      garrison: botTheGarrisonAsItsViewListsIt(input, far).length,
    };
  };
  /** What realm 0 sees of realm 2 there: the hero, and the garrison's companies. */
  const whatTheGoodRealmSees = () => ({ hero: !!seenBy(0), garrison: theGarrisonSeenBy(0)?.length ?? 0 });
  return {
    G,
    realm0,
    realm1,
    far,
    home1,
    ours,
    theirs,
    aHeroOfTheGoodRealm,
    moveTo,
    remember,
    view,
    report,
    seenBy,
    theBots,
    whatTheGoodRealmSees,
  };
}

test('the Good realm sees what its ally sees of a realm both are at war with: his host and the garrison', async () => {
  const { far, view, seenBy, whatTheGoodRealmSees } = await stage();
  expect(whatTheGoodRealmSees()).toEqual({ hero: true, garrison: 2 });
  expect({ where: seenBy()?.location, band: seenBy()?.armyBand }, 'where he stands, and his host’s rough size').toEqual(
    {
      where: far.id,
      band: 'a sizeable host',
    },
  );
  const seen = view().provinces.find((p) => p.id === far.id)?.seen;
  expect({ reach: seen?.withinItsAlliesSight, garrison: seen?.itsAllySeesTheGarrison }).toEqual({
    reach: true,
    garrison: true,
  });
});

test('on its map, in a province it remembers, he and the garrison are drawn', async () => {
  const { far, theirs, remember, report } = await stage();
  remember(far);
  const there = report().worldMeta?.provinces?.find((p) => p?.id === far.id);
  expect({
    tier: there?.tier,
    him: (there?.characters ?? []).some((c) => c.id === theirs.id),
    garrison: (there?.garrisonArmies ?? []).length,
  }).toEqual({ tier: 'remembered', him: true, garrison: 2 });
});

test('both ways: the ally sees what the Good realm sees', async () => {
  const { far, home1, ours, aHeroOfTheGoodRealm, moveTo, seenBy } = await stage();
  moveTo(ours, home1);
  const beforeTheGoodRealmsHeroIsThere = !!seenBy(1);
  moveTo(aHeroOfTheGoodRealm, far);
  expect({ beforeTheGoodRealmsHeroIsThere, after: !!seenBy(1) }).toEqual({
    beforeTheGoodRealmsHeroIsThere: false,
    after: true,
  });
});

test('an ally’s hero held captive is nobody’s eyes: neither on the map nor in the turn’s own sight (the warnings)', async () => {
  const { G, far, ours, theirs, whatTheGoodRealmSees } = await stage();
  const { theSightContextOfARealmAsTheTurnRuns } =
    await import('../../src/engine/sight/the-provinces-a-realm-has-in-sight-now-and-those-it-has-visited.ts');
  const doTheWarningsReadThere = () =>
    (theSightContextOfARealmAsTheTurnRuns(G as never, 0, { theAncestorsWatchCounts: true }).theAlliesSight ?? []).some(
      (a) => a.sight.ownCharLocs.has(far.id),
    );
  const free = { map: whatTheGoodRealmSees(), warnings: doTheWarningsReadThere() };
  ours['captive'] = { realm: 2, captor: theirs.id, turn: G.turn };
  expect({ free, held: { map: whatTheGoodRealmSees(), warnings: doTheWarningsReadThere() } }).toEqual({
    free: { map: { hero: true, garrison: 2 }, warnings: true },
    held: { map: { hero: false, garrison: 0 }, warnings: false },
  });
});

test('not shared: at peace, allies neither of them Good, or an enemy of one of them only', async () => {
  const { G, realm0, whatTheGoodRealmSees } = await stage();
  const none = { hero: false, garrison: 0 };
  G.relations = { '0-1': 'neutral', '0-2': 'enemy', '1-2': 'enemy' };
  const atPeace = whatTheGoodRealmSees();
  G.relations = { '0-1': 'allied', '0-2': 'enemy', '1-2': 'enemy' };
  realm0.alignment = 'Divine';
  const neitherGood = whatTheGoodRealmSees();
  realm0.alignment = 'Good';
  G.relations = { '0-1': 'allied', '0-2': 'enemy', '1-2': 'neutral' };
  const theAllyIsNotAtWar = whatTheGoodRealmSees();
  G.relations = { '0-1': 'allied', '0-2': 'neutral', '1-2': 'enemy' };
  const theGoodRealmIsNotAtWar = whatTheGoodRealmSees();
  expect({ atPeace, neitherGood, theAllyIsNotAtWar, theGoodRealmIsNotAtWar }).toEqual({
    atPeace: none,
    neitherGood: none,
    theAllyIsNotAtWar: none,
    theGoodRealmIsNotAtWar: none,
  });
});

test('a realm never met stays unseen and unnamed: neither its hero nor its garrison is shared', async () => {
  const { realm0, realm1, view, whatTheGoodRealmSees } = await stage();
  realm0._encountered = [1];
  const theGoodRealmNeverMetIt = whatTheGoodRealmSees();
  const itsName = view().realms[2]?.name;
  realm0._encountered = [1, 2];
  realm1._encountered = [0];
  const theAllyNeverMetIt = whatTheGoodRealmSees();
  expect({ theGoodRealmNeverMetIt, itsName, theAllyNeverMetIt }).toEqual({
    theGoodRealmNeverMetIt: { hero: false, garrison: 0 },
    itsName: null,
    theAllyNeverMetIt: { hero: false, garrison: 0 },
  });
});

test('a hero Invisibility hides stays hidden, though the ally’s Clairvoyance watches him', async () => {
  const { G, realm1, theirs, seenBy } = await stage();
  theirs.armies = [];
  const travellingAlone = !!seenBy(0);
  theirs._invisTurn = G.turn;
  realm1._clairCharThisTurn = theirs.id;
  expect({ travellingAlone, theAllySeesHim: !!seenBy(1), theGoodRealmSeesHim: !!seenBy(0) }).toEqual({
    travellingAlone: true,
    theAllySeesHim: true,
    theGoodRealmSeesHim: false,
  });
});

test('the computer realm reads the same: it sees him and the province, and counts the garrison; not without the war', async () => {
  const shared = (await stage()).theBots();
  // a world of its own (the bots keep what a realm knows for the turn): realm 0 not at war with realm 2
  const notAtWar = await stage();
  notAtWar.G.relations = { '0-1': 'allied', '0-2': 'neutral', '1-2': 'enemy' };
  expect({ shared, notShared: notAtWar.theBots() }).toEqual({
    shared: { seesHim: true, seesTheProvince: true, garrison: 2 },
    notShared: { seesHim: false, seesTheProvince: false, garrison: 0 },
  });
});

test('a realm that shares no ally’s sight has no such part in its view', async () => {
  const { G, view } = await stage();
  G.relations = { '0-1': 'neutral', '0-2': 'enemy', '1-2': 'enemy' };
  expect(view().provinces.some((p) => 'withinItsAlliesSight' in p.seen || 'itsAllySeesTheGarrison' in p.seen)).toBe(
    false,
  );
});

test('the rule on plain values: the realms an ally’s sight shows, in seat order', () => {
  const met = (...r: number[]) => ({ _encountered: r });
  const world = {
    players: [
      { alignment: 'Good', ...met(1, 2, 3) },
      { alignment: 'Pagan', ...met(0, 2) },
      { alignment: 'Evil', ...met(0, 1) },
      { alignment: 'Undead', ...met(0) },
    ],
    relations: { '0-1': 'allied', '0-2': 'enemy', '1-2': 'enemy', '0-3': 'enemy', '1-3': 'enemy' },
  };
  expect({
    theGoodRealmSees: theRealmsAnAllysSightShows(world, 0, 1),
    theAllySees: theRealmsAnAllysSightShows(world, 1, 0),
    notAnAlly: theRealmsAnAllysSightShows(world, 0, 2),
    itself: theRealmsAnAllysSightShows(world, 0, 0),
  }).toEqual({ theGoodRealmSees: [2], theAllySees: [2], notAnAlly: [], itself: [] });
});
