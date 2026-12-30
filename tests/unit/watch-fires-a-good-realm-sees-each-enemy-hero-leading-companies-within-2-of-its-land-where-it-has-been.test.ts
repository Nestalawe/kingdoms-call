// Watch-fires (R-274, widened by R-570). A Good realm sees every hero of any other realm, and every local chieftain,
// who leads companies in a province within 2 of its land that it has seen before (one its `_provMemory` holds), with
// his host's rough size; a hero of a realm it has met, with his best skill told as a fame band too. Not a hero three
// provinces off, not one in a province it has never seen, not one travelling alone, not a wanderer, and not for a
// realm of another creed. Within 1 of its land, R-259 already shows a hero leading armies to every realm: Watch-fires
// adds his best skill. Seeing him doesn't meet his realm.
// What a realm may see (playerView, src/engine/sight/what-each-realm-may-see-of-the-world.ts): the heroes it sees and
// each province's flags; and its turn data (buildTurnReport, src/views/turn-report.ts): the map's remembered tier and
// the hero sightings. The computer realms read the same view (the bots' copy of sight:
// the-reports-copy-of-the-sight-rule-gives-what-it-gave-before-and-the-bots-read-the-view-it-makes.test.ts).
//
// Level 1 (unit): playerView and buildTurnReport called on a world the engine makes on its modules
// (tests/lib/a-staged-turn-on-the-engines-modules.ts) from KC_SEED, the rings around realm 0's capital worked out by the
// test and realm 1's hero staged in them. Not lower: what a realm sees is computed from the whole world.
import { expect, test } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';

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
  skills: Record<string, number>;
  _unspottedTurn?: number | null;
  _isNeutralGuard?: boolean;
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
  [key: string]: unknown;
}
interface Realm {
  name: string;
  alignment: string;
  homeProvinceId: number;
  provinces?: number[];
  _provMemory?: Record<string, unknown>;
  _encountered?: number[];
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
    provinces?: ({ id: number; tier?: string; characters?: { id: number; armyBand?: string }[] } | null)[];
  };
  heroSightings?: {
    name: string;
    armyBand?: string;
    topSkill?: { skill: string; level: number } | null;
    text?: string;
  }[];
  encounterTargets?: { id: number }[];
}

const army = (n: number): Unit[] =>
  Array.from({ length: n }, () => ({ type: 'Shieldwall Levies', quality: 'Average' }));

/** Realm 0, Good, holds only its capital, with every hero of its own there, and is at war with realm 1; realm 1's
 *  hero leads 6 companies, Melee 5 his best skill. The land provinces 1, 2 and 3 off realm 0's land (`ring1`, `ring2`,
 *  `ring3`), none of them remembered until a case says so. */
async function stage() {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { buildTurnReport } = await import('../../src/views/turn-report.ts');
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const { createTurnContext } = await import('../../src/engine/turn/context.ts');
  const { updateProvinceMemory } = await import('../../src/engine/world/province-bookkeeping-and-rallied-garrisons.ts');
  const { S } = sc.world({ realms: 2 });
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
  const realm0 = G.players[0];
  const home0 = P[realm0?.homeProvinceId ?? -1];
  const theirs = G.characters.find((c) => c.alive && c.player === 1);
  if (!realm0 || !home0 || !theirs) throw new Error("could not stage: realm 0's capital and a hero of realm 1's");
  // realm 0 holds its capital alone
  P.forEach((p) => {
    if (p.owner === 0 && p.id !== home0.id) p.owner = null;
  });
  realm0.provinces = [home0.id];
  realm0.alignment = 'Good';
  realm0._provMemory = {};
  realm0._encountered = [1];
  G.relations = { ...G.relations, '0-1': 'enemy' };
  // the rings: each province by its distance from realm 0's land, out to 3
  const distance = new Map<number, number>([[home0.id, 0]]);
  let frontier = [home0];
  for (let d = 1; d <= 3; d++) {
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
  const aLandProvinceAt = (d: number) => {
    const p = P.find((q) => distance.get(q.id) === d && q.terrain !== 'sea' && q.owner == null);
    if (!p) throw new Error(`could not stage: a land province ${String(d)} off realm 0's land`);
    return p;
  };
  const ring1 = aLandProvinceAt(1);
  const ring2 = aLandProvinceAt(2);
  const ring3 = aLandProvinceAt(3);
  G.characters
    .filter((c) => c.alive && c.player === 0)
    .forEach((c) => {
      moveTo(c, home0);
    });
  theirs.armies = army(6);
  theirs.skills = { melee: 5, archery: 2 };
  theirs._unspottedTurn = null;
  /** Realm 0 has seen the province before: its memory holds it, as when one of its heroes last stood there. */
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
      owner: p.owner,
      ownerName: null,
      ownerColor: null,
      isHomeCapitalOfOwner: false,
    };
  };
  /** The phase's bookkeeping, which writes the realms each realm has met. */
  const aPhaseEnds = () => {
    updateProvinceMemory(createTurnContext(S as never, [], 3), 0);
  };
  const view = () => playerView(S as never, 0, null as never);
  const report = (): Report => buildTurnReport(view()) as unknown as Report;
  const seenInTheView = () => view().heroesItSees.find((h) => h.id === theirs.id);
  const onTheMapAt = (rep: Report, id: number) =>
    (rep.worldMeta?.provinces?.find((r) => r?.id === id)?.characters ?? []).find((c) => c.id === theirs.id);
  const sighted = (rep: Report) => (rep.heroSightings ?? []).find((s) => s.name === theirs.name);
  return {
    G,
    realm0,
    theirs,
    ring1,
    ring2,
    ring3,
    moveTo,
    remember,
    view,
    report,
    seenInTheView,
    onTheMapAt,
    sighted,
    aPhaseEnds,
  };
}

test('an enemy hero leading companies 2 provinces off, where the Good realm has been, is seen with his skill and host', async () => {
  const { theirs, ring2, moveTo, remember, report, seenInTheView, onTheMapAt, sighted } = await stage();
  moveTo(theirs, ring2);
  remember(ring2);
  expect(
    { band: seenInTheView()?.armyBand, best: seenInTheView()?.topSkill },
    'in the view: his host’s rough size and his best skill',
  ).toEqual({ band: 'a sizeable host', best: { skill: 'melee', level: 5 } });
  const rep = report();
  expect(onTheMapAt(rep, ring2.id)?.armyBand, 'on the map, in the province it remembers').toBe('a sizeable host');
  expect(
    { band: sighted(rep)?.armyBand, best: sighted(rep)?.topSkill },
    'in the hero sightings, his best skill (told as its fame band: legendary for Melee)',
  ).toEqual({ band: 'leads a sizeable host', best: { skill: 'melee', level: 5 } });
});

test('the Good realm’s view says which provinces its watch-fires reach: within 2 of its land, and remembered', async () => {
  const { realm0, ring1, ring2, ring3, remember, view } = await stage();
  [ring1, ring2, ring3].forEach(remember);
  const reached = (id: number) => view().provinces.find((p) => p.id === id)?.seen.withinTheWatchFires;
  expect([reached(ring1.id), reached(ring2.id), reached(ring3.id)]).toEqual([true, true, false]);
  realm0.alignment = 'Neutral';
  expect(
    view().provinces.some((p) => 'withinTheWatchFires' in p.seen),
    'a realm of another creed reads no watch-fires: its view holds no such part',
  ).toBe(false);
});

test('3 provinces off its land, he is not seen', async () => {
  const { theirs, ring3, moveTo, remember, report, seenInTheView, onTheMapAt } = await stage();
  moveTo(theirs, ring3);
  remember(ring3);
  expect({ inTheView: !!seenInTheView(), onTheMap: !!onTheMapAt(report(), ring3.id) }).toEqual({
    inTheView: false,
    onTheMap: false,
  });
});

test('in a province the Good realm has never seen, he is not seen', async () => {
  const { theirs, ring2, moveTo, seenInTheView } = await stage();
  moveTo(theirs, ring2);
  expect(!!seenInTheView()).toBe(false);
});

test('a hero of a realm not at war with it is seen as an enemy is: neutral or allied (R-570)', async () => {
  const { G, theirs, ring2, moveTo, remember, report, seenInTheView, onTheMapAt } = await stage();
  moveTo(theirs, ring2);
  remember(ring2);
  const seenWhile = (relation: string) => {
    G.relations = { ...G.relations, '0-1': relation };
    const rep = report();
    return {
      best: seenInTheView()?.topSkill,
      onTheMap: onTheMapAt(rep, ring2.id)?.armyBand,
      canBeNamedByEncounter: rep.encounterTargets?.some((t) => t.id === theirs.id),
    };
  };
  const seen = {
    best: { skill: 'melee', level: 5 },
    onTheMap: 'a sizeable host',
    canBeNamedByEncounter: true,
  };
  expect({ neutral: seenWhile('neutral'), allied: seenWhile('allied') }).toEqual({ neutral: seen, allied: seen });
});

test('a hero of a realm it has not met is seen with his host’s rough size and no skill, and his realm stays unmet (R-570)', async () => {
  const { G, realm0, theirs, ring2, moveTo, remember, seenInTheView, aPhaseEnds } = await stage();
  moveTo(theirs, ring2);
  remember(ring2);
  G.relations = { ...G.relations, '0-1': 'neutral' };
  realm0._encountered = [];
  expect({ band: seenInTheView()?.armyBand, best: seenInTheView()?.topSkill }).toEqual({
    band: 'a sizeable host',
    best: undefined,
  });
  aPhaseEnds();
  expect(realm0._encountered, 'his realm is not met through the fires').toEqual([]);
});

test('a local chieftain leading companies is seen: his name and his host’s rough size alone; a wanderer is not (R-570)', async () => {
  const { theirs, ring2, moveTo, remember, report, seenInTheView, onTheMapAt, sighted } = await stage();
  moveTo(theirs, ring2);
  theirs.player = null;
  theirs._isNeutralGuard = true;
  const neverSeenThere = !!seenInTheView();
  remember(ring2);
  const rep = report();
  const chieftain = {
    onTheMap: onTheMapAt(rep, ring2.id)?.armyBand,
    sighted: sighted(rep)?.text,
    best: seenInTheView()?.topSkill,
    canBeNamedByEncounter: rep.encounterTargets?.some((t) => t.id === theirs.id),
  };
  theirs.armies = [];
  const chieftainAlone = !!seenInTheView();
  theirs.armies = army(6);
  theirs._isNeutralGuard = false;
  const wanderer = !!seenInTheView();
  expect({ neverSeenThere, chieftain, chieftainAlone, wanderer }).toEqual({
    neverSeenThere: false,
    chieftain: {
      onTheMap: 'a sizeable host',
      sighted: `Local chieftain ${theirs.name} is in ${ring2.name}, and leads a sizeable host.`,
      best: undefined,
      canBeNamedByEncounter: false,
    },
    chieftainAlone: false,
    wanderer: false,
  });
});

test('a hero travelling alone, or a realm of another creed: not seen', async () => {
  const { realm0, theirs, ring2, moveTo, remember, seenInTheView } = await stage();
  moveTo(theirs, ring2);
  remember(ring2);
  theirs.armies = [];
  const alone = !!seenInTheView();
  theirs.armies = army(6);
  realm0.alignment = 'Neutral';
  const anotherCreed = !!seenInTheView();
  expect({ alone, anotherCreed }).toEqual({ alone: false, anotherCreed: false });
});

test('next to its land, where every realm sees him (R-259), the watch-fires add his best skill where it has been', async () => {
  const { realm0, theirs, ring1, moveTo, remember, seenInTheView } = await stage();
  moveTo(theirs, ring1);
  const neverSeenThere = seenInTheView()?.topSkill;
  remember(ring1);
  const seenThereBefore = seenInTheView()?.topSkill;
  realm0.alignment = 'Neutral';
  const anotherCreed = seenInTheView();
  expect({ neverSeenThere, seenThereBefore, anotherCreed: [!!anotherCreed, anotherCreed?.topSkill] }).toEqual({
    neverSeenThere: undefined,
    seenThereBefore: { skill: 'melee', level: 5 },
    anotherCreed: [true, undefined],
  });
});
