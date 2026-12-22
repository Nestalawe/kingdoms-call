// Call the Mist (B-09j item 10; R-382, R-383, R-256): a Pagan realm's king's order, free, once a turn, given anywhere.
// From the order to the turn's end, and in the views made then, a mist covers every woken ritual site sacred to his
// realm (held or not) and the provinces beside each. Every hero and host there, and every garrison, is hidden from the
// sight of any realm but his and its allies: the border, the watch-fires, a hero beside him, a Spy on the province, and
// the sight an ally shares unless the realm it shares with is his ally too. Clairvoyance still sees, and a realm always
// sees what stands in a province it holds (the maintainer's answer after the PR, 14 December 2026). (The Defend
// ride-outs it bars: tests/unit/defend-watches.test.ts.) Refused to a king of another creed, to a hero who is not the
// king, and a second time in a turn; the next turn's start lifts it.
// Level 1 (unit): the resolver called directly on a world the engine makes from a fixed seed
// (tests/lib/a-battle-called-directly.ts), and what a realm may see (playerView) on a world the engine makes on its
// modules (tests/lib/a-staged-turn-on-the-engines-modules.ts). Not lower: what a realm sees is computed from the whole
// world, and the order writes the realm's mark. No dice.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { aWorld, companies, place, theTurnsContext } from '../lib/a-battle-called-directly.ts';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
// the resolver, or null before it is written (so each case fails on its own)
const theResolver =
  await import('../../src/engine/orders/alignment/call-the-mist-a-pagan-kings-order-to-veil-the-ritual-sites-sacred-to-his-realm.ts').catch(
    () => null,
  );
const { movePoolsPerTurnTrackersEspionageResetsAndTheSaveSweepsBeforeTheBotsPlan: theTurnsStart } =
  await import('../../src/engine/turn/before-the-first-phase-war-without-warning-research-choices-messages-move-pools-and-default-defend.ts');

type Facts = ({ kind: string } & Record<string, unknown>)[];

describe('the order: the realm’s mark, once a turn, the king of a Pagan realm alone', () => {
  /** Hollowmere (realm 0, Pagan unless another creed is given); King Brannoc and Seer Wenna of Hollowmere. */
  const hollowmere = (creed = 'Pagan') => {
    const G = aWorld(SEED);
    G.players.forEach((realm, i) => {
      realm.alignment = i === 0 ? creed : 'Neutral';
    });
    const realm = G.players[0];
    const king = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
    const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
    const home = G.world.provinces.find((p) => p.owner === 0);
    if (!realm || !king || !hero || !home) throw new Error('the world has no realm 0, king, hero and province');
    Object.assign(realm, { name: 'Hollowmere' });
    Object.assign(king, { name: 'King Brannoc', armies: companies('Shieldwall Levies', 4, 'Average') });
    Object.assign(hero, { name: 'Seer Wenna' });
    place(G, king, home);
    place(G, hero, home);
    return { G, realm, king, hero, tc: theTurnsContext(G, 1) };
  };
  type Hollowmere = ReturnType<typeof hollowmere>;
  const give = (r: Hollowmere, giver = r.king): Facts => {
    if (!theResolver) throw new Error('Call the Mist has no resolver');
    const before = r.tc.turnLog.length;
    theResolver.resolveCallTheMistOrder(r.tc as never, giver as never, r.G.players[0] as never);
    return r.tc.turnLog.slice(before).map((l) => l['fact'] as { kind: string } & Record<string, unknown>);
  };
  const marked = (r: Hollowmere) => r.realm['_mistThisTurn'] === true;

  test('King Brannoc calls the mist: the realm is marked, and a line says so', () => {
    const r = hollowmere();
    expect([give(r).map((f) => f.kind), marked(r)]).toEqual([['the king calls the mist'], true]);
  });
  test('a second time in the turn: refused, as each kind of king’s order (R-256)', () => {
    const r = hollowmere();
    give(r);
    expect(give(r).map((f) => f.kind)).toEqual(["the king has already given a king's order of this kind this turn"]);
  });
  test('Seer Wenna, not the king: refused; a king of another creed (Good): refused; neither marks the realm', () => {
    const r = hollowmere();
    const good = hollowmere('Good');
    expect([give(r, r.hero).map((f) => f.kind), marked(r), give(good).map((f) => f.kind), marked(good)]).toEqual([
      ['only the king calls the mist'],
      false,
      ['only a Pagan crown calls the mist'],
      false,
    ]);
  });
  test('the next turn’s start lifts the mark', () => {
    const r = hollowmere();
    give(r);
    theTurnsStart(r.tc as never);
    expect(marked(r)).toBe(false);
  });
});

interface Unit {
  type: string;
  quality: string;
}
interface Character {
  id: number;
  name: string;
  player: number | null;
  isKing: boolean;
  alive: boolean;
  location: number;
  armies: Unit[];
  _unspottedTurn?: number | null;
  [key: string]: unknown;
}
interface Province {
  id: number;
  name: string;
  terrain: string;
  owner: number | null;
  characters: number[];
  features?: Record<string, unknown>[];
  [key: string]: unknown;
}
interface Realm {
  name: string;
  alignment: string;
  homeProvinceId: number;
  provinces?: number[];
  _provMemory?: Record<string, unknown>;
  [key: string]: unknown;
}
interface World {
  players: Realm[];
  characters: Character[];
  relations?: Record<string, string>;
  world: { cols: number; rows: number; provinces: Province[] };
}

/** Brackmoor (realm 0, Good) holds its capital alone, with every hero of its own there, at war with Hollowmere (realm
 *  1, Pagan); Huntsman Odo of Hollowmere leads 4 companies. The provinces 1 and 2 off Brackmoor's land (`theRing`,
 *  holding the Grey Ring, a ritual site, and `fernholm`, beside it), both remembered by Brackmoor (its watch-fires
 *  reach the second); `elderHowe`, 1 off Brackmoor's land and 2 or more from the Grey Ring. Each is unowned, picked by
 *  where it lies and made land (plains), so a seed whose sea lies there stages them too. */
async function stage() {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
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
  const brackmoor = G.players[0];
  const hollowmere = G.players[1];
  const home0 = P[brackmoor?.homeProvinceId ?? -1];
  const odo = G.characters.find((c) => c.alive && c.player === 1 && !c.isKing);
  const holt = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  if (!brackmoor || !hollowmere || !home0 || !odo || !holt)
    throw new Error('could not stage: two realms, a hero of realm 0 and one of realm 1');
  P.forEach((p) => {
    if (p.owner === 0 && p.id !== home0.id) p.owner = null;
    p.features = (p.features ?? []).filter((f) => !f['ritualSite']);
  });
  Object.assign(brackmoor, { name: 'Brackmoor', alignment: 'Good', provinces: [home0.id], _provMemory: {} });
  Object.assign(hollowmere, { name: 'Hollowmere', alignment: 'Pagan' });
  G.relations = { ...G.relations, '0-1': 'enemy' };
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
  // Each is picked by where it lies, sea or land, and made land below: the seed's land and sea don't decide them.
  const unowned = (q: Province, d: number) => distance.get(q.id) === d && q.owner == null;
  const besideItTwoOff = (ring: Province) => near(ring).find((q) => unowned(q, 2));
  const oneOffAwayFromIt = (ring: Province) => P.find((q) => unowned(q, 1) && q !== ring && !near(ring).includes(q));
  const theRing = P.find((q) => unowned(q, 1) && besideItTwoOff(q) && oneOffAwayFromIt(q));
  const fernholm = theRing && besideItTwoOff(theRing);
  const elderHowe = theRing && oneOffAwayFromIt(theRing);
  if (!theRing || !fernholm || !elderHowe) throw new Error('could not stage: the Grey Ring, Fernholm and Elder Howe');
  Object.assign(theRing, { name: 'Cragmaw' });
  Object.assign(fernholm, { name: 'Fernholm' });
  Object.assign(elderHowe, { name: 'Elder Howe' });
  theRing.features = [
    {
      name: 'the Grey Ring',
      ritualSite: true,
      monster: null,
      discovered: true,
      discoveredBy: [0, 1],
      cleared: false,
      treasure: 0,
      sacredTo: 1,
    },
  ];
  for (const c of G.characters.filter((x) => x.alive && x.player === 0)) moveTo(c, home0);
  Object.assign(odo, {
    name: 'Huntsman Odo',
    armies: Array.from({ length: 4 }, () => ({ type: 'Shieldwall Levies', quality: 'Average' })),
    _unspottedTurn: null,
  });
  Object.assign(holt, { name: 'Sir Holt' });
  for (const p of [theRing, fernholm, elderHowe]) {
    p.terrain = 'plains';
    (brackmoor._provMemory ??= {})[String(p.id)] = {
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
  }
  /** How Brackmoor's view shows Huntsman Odo: his host's rough size, or none where it doesn't see him. */
  const brackmoorSees = () => {
    const h = playerView(S as never, 0, null as never).heroesItSees.find((x) => x.id === odo.id);
    return h ? h.armyBand : 'not seen';
  };
  /** How many companies of the garrison in province `p` Brackmoor's view shows (none where it doesn't see it). */
  const theGarrisonBrackmoorSees = (p: Province) =>
    playerView(S as never, 0, null as never).provinces.find((q) => q.id === p.id)?.garrison?.length ?? 0;
  const callTheMist = (called = true) => {
    if (called) hollowmere['_mistThisTurn'] = true;
    else Reflect.deleteProperty(hollowmere, '_mistThisTurn');
  };
  return {
    G,
    brackmoor,
    home0,
    odo,
    holt,
    theRing,
    fernholm,
    elderHowe,
    moveTo,
    brackmoorSees,
    theGarrisonBrackmoorSees,
    callTheMist,
  };
}

describe('the sight: every host at and beside the realm’s ritual sites is hidden from rival realms (R-382)', () => {
  test('Huntsman Odo’s host of 4 at the Grey Ring, beside Brackmoor: seen as a modest band; in the mist, not seen', async () => {
    const { odo, theRing, moveTo, brackmoorSees, callTheMist } = await stage();
    moveTo(odo, theRing);
    const without = brackmoorSees();
    callTheMist();
    expect([without, brackmoorSees()]).toEqual(['a modest band', 'not seen']);
  });
  test('in Fernholm, beside the Grey Ring, where Brackmoor’s Watch-fires reach: seen without the mist, hidden in it', async () => {
    const { odo, fernholm, moveTo, brackmoorSees, callTheMist } = await stage();
    moveTo(odo, fernholm);
    const without = brackmoorSees();
    callTheMist();
    expect([without, brackmoorSees()]).toEqual(['a modest band', 'not seen']);
  });
  test('in Elder Howe, away from the Grey Ring: the mist doesn’t reach him; nor does a site that isn’t woken', async () => {
    const { odo, theRing, elderHowe, moveTo, brackmoorSees, callTheMist } = await stage();
    moveTo(odo, elderHowe);
    callTheMist();
    const away = brackmoorSees();
    moveTo(odo, theRing);
    Reflect.deleteProperty(theRing.features?.[0] ?? {}, 'sacredTo');
    expect([away, brackmoorSees()]).toEqual(['a modest band', 'a modest band']);
  });
  test('Sir Holt of Brackmoor beside him at the Grey Ring, or a Spy on the province: hidden in the mist; Clairvoyance on him: seen', async () => {
    const { brackmoor, odo, holt, theRing, moveTo, brackmoorSees, callTheMist } = await stage();
    moveTo(odo, theRing);
    moveTo(holt, theRing);
    callTheMist();
    const beside = brackmoorSees();
    brackmoor['_spiedProvincesThisTurn'] = [theRing.id];
    const spied = brackmoorSees();
    brackmoor['_spiedProvincesThisTurn'] = [];
    brackmoor['_clairCharThisTurn'] = odo.id;
    expect([beside, spied, brackmoorSees() !== 'not seen']).toEqual(['not seen', 'not seen', true]);
  });
  test('the Grey Ring held by Brackmoor: Brackmoor sees him there, in its own land; in Fernholm beside it, still in the mist (R-383); sacred to another realm’s gods: no mist', async () => {
    const { brackmoor, odo, theRing, fernholm, moveTo, brackmoorSees, callTheMist } = await stage();
    theRing.owner = 0;
    brackmoor.provinces = [...(brackmoor.provinces ?? []), theRing.id];
    moveTo(odo, theRing);
    callTheMist();
    const inItsOwnLand = brackmoorSees();
    moveTo(odo, fernholm);
    const besideIt = brackmoorSees();
    const site = theRing.features?.[0];
    if (site) site['sacredTo'] = 0;
    expect([inItsOwnLand, besideIt, brackmoorSees()]).toEqual(['a modest band', 'not seen', 'a modest band']);
  });
  test('in Brackmoor’s capital, beside the Grey Ring: Brackmoor always sees what stands in a province it holds', async () => {
    const { odo, home0, moveTo, brackmoorSees, callTheMist } = await stage();
    moveTo(odo, home0);
    callTheMist();
    expect(brackmoorSees()).toBe('a modest band');
  });
  test('Hollowmere’s garrison of 2 in Fernholm, a province Brackmoor visited: seen without the mist; in it hidden, and from a Spy on it too', async () => {
    const { G, brackmoor, fernholm, theGarrisonBrackmoorSees, callTheMist } = await stage();
    fernholm.owner = 1;
    G.players[1]?.provinces?.push(fernholm.id);
    fernholm['garrisonArmies'] = Array.from({ length: 2 }, () => ({ type: 'Shieldwall Levies', quality: 'Average' }));
    fernholm['visitedBy'] = [0];
    const without = theGarrisonBrackmoorSees(fernholm);
    callTheMist();
    const inTheMist = theGarrisonBrackmoorSees(fernholm);
    brackmoor['_spiedProvincesThisTurn'] = [fernholm.id];
    expect([without, inTheMist, theGarrisonBrackmoorSees(fernholm)]).toEqual([2, 0, 0]);
  });
  test('Sir Holt in Fernholm beside Hollowmere’s garrison of 2, in the mist: Brackmoor’s turn report shows no garrison there, and is made', async () => {
    const { G, holt, fernholm, moveTo, callTheMist } = await stage();
    const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
    const { buildTurnReport } = await import('../../src/views/turn-report.ts');
    fernholm.owner = 1;
    G.players[1]?.provinces?.push(fernholm.id);
    fernholm['garrisonArmies'] = Array.from({ length: 2 }, () => ({ type: 'Shieldwall Levies', quality: 'Average' }));
    moveTo(holt, fernholm);
    callTheMist();
    const garrisonThere = () => {
      const rep: unknown = buildTurnReport(playerView(G as never, 0));
      const provinces =
        (rep as { worldMeta?: { provinces?: { id: number; garrisonArmies?: unknown[] }[] } }).worldMeta?.provinces ??
        [];
      return provinces.find((p) => p.id === fernholm.id)?.garrisonArmies?.length ?? 'no province';
    };
    expect(garrisonThere()).toBe(0);
  });
  test('Brackmoor the ally of Hollowmere: it sees him in the mist as usual', async () => {
    const { G, odo, theRing, moveTo, brackmoorSees, callTheMist } = await stage();
    G.relations = { ...G.relations, '0-1': 'allied' };
    moveTo(odo, theRing);
    callTheMist();
    expect(brackmoorSees()).toBe('a modest band');
  });
});

/** Four realms, each having met the others: Brackmoor (0, Good), Hollowmere (1, Pagan, which calls the mist), Stonecrag
 *  (2, allied with both) and a fourth realm (3), at war with Brackmoor and Stonecrag. Each holds its capital alone, every
 *  hero of its own there. Cragmaw: a land province 3 or more off Brackmoor's land, held by the fourth realm with a
 *  garrison of 2, holding the Grey Ring (woken, sacred to Hollowmere); a hero of Stonecrag stands there beside a hero of
 *  the fourth realm leading 4 companies. Brackmoor sees nothing there but by the sight Stonecrag shares (R-276). */
async function stageTheSharedSight() {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const { S } = sc.world({ realms: 4 });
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
  const homes = G.players.map((r) => P[r.homeProvinceId]);
  const home0 = homes[0];
  if (G.players.length < 4 || !home0 || homes.some((h) => !h)) throw new Error('could not stage: four realms');
  P.forEach((p) => {
    if (p.owner != null && p.id !== G.players[p.owner]?.homeProvinceId) p.owner = null;
    p.features = (p.features ?? []).filter((f) => !f['ritualSite']);
  });
  G.players.forEach((r, i) => {
    Object.assign(r, {
      provinces: [r.homeProvinceId],
      _provMemory: {},
      _spiedProvincesThisTurn: [],
      _clairCharThisTurn: null,
      _encountered: [0, 1, 2, 3].filter((j) => j !== i),
      alignment: ['Good', 'Pagan', 'Neutral', 'Neutral'][i],
      name: ['Brackmoor', 'Hollowmere', 'Stonecrag', 'the fourth realm'][i],
    });
    G.characters
      .filter((c) => c.alive && c.player === i)
      .forEach((c) => {
        const h = homes[i];
        if (h) moveTo(c, h);
      });
  });
  const atPeace = {
    '0-1': 'neutral',
    '0-2': 'allied',
    '1-2': 'allied',
    '0-3': 'enemy',
    '1-3': 'neutral',
    '2-3': 'enemy',
  };
  G.relations = atPeace;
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
  const cragmaw = P.find(
    (q) => !distance.has(q.id) && q.terrain !== 'sea' && q.owner == null && !near(q).some((n) => n.owner != null),
  );
  const stonecragsHero = G.characters.find((c) => c.alive && c.player === 2);
  const theirs = G.characters.find((c) => c.alive && c.player === 3);
  if (!cragmaw || !stonecragsHero || !theirs) throw new Error('could not stage: Cragmaw, and a hero of realms 2 and 3');
  Object.assign(cragmaw, {
    name: 'Cragmaw',
    owner: 3,
    garrisonArmies: Array.from({ length: 2 }, () => ({ type: 'Shieldwall Levies', quality: 'Average' })),
    features: [
      {
        name: 'the Grey Ring',
        ritualSite: true,
        monster: null,
        discovered: true,
        discoveredBy: [0, 1, 2, 3],
        cleared: false,
        treasure: 0,
        sacredTo: 1,
      },
    ],
  });
  G.players[3]?.provinces?.push(cragmaw.id);
  moveTo(stonecragsHero, cragmaw);
  moveTo(theirs, cragmaw);
  Object.assign(theirs, {
    armies: Array.from({ length: 4 }, () => ({ type: 'Shieldwall Levies', quality: 'Average' })),
    _unspottedTurn: null,
  });
  /** What Brackmoor sees at Cragmaw: the fourth realm's hero's band, and the garrison's companies. */
  const whatBrackmoorSees = () => {
    const v = playerView(S as never, 0, null as never);
    return {
      hero: v.heroesItSees.find((h) => h.id === theirs.id)?.armyBand ?? 'not seen',
      garrison: v.provinces.find((p) => p.id === cragmaw.id)?.garrison?.length ?? 0,
    };
  };
  const callTheMist = () => {
    const hollowmere = G.players[1];
    if (hollowmere) hollowmere['_mistThisTurn'] = true;
  };
  return { G, atPeace, whatBrackmoorSees, callTheMist };
}

describe('the sight an ally shares: the mist hides what it shares unless the realm it shares with is the caller’s ally', () => {
  test('Stonecrag, allied with Hollowmere, sees into the mist at Cragmaw; it shares none of it with Brackmoor; Brackmoor allied with Hollowmere too: shared', async () => {
    const { G, atPeace, whatBrackmoorSees, callTheMist } = await stageTheSharedSight();
    const without = whatBrackmoorSees();
    callTheMist();
    const inTheMist = whatBrackmoorSees();
    G.relations = { ...atPeace, '0-1': 'allied' };
    expect([without, inTheMist, whatBrackmoorSees()]).toEqual([
      { hero: 'a modest band', garrison: 2 },
      { hero: 'not seen', garrison: 0 },
      { hero: 'a modest band', garrison: 2 },
    ]);
  });
});
