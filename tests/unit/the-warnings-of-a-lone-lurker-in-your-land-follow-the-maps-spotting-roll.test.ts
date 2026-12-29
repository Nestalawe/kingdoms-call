// 2026-10-15 (a maintainer): the warnings about another realm's hero in your land follow the same spotting roll as the
// map: an enemy hero leading no troops, in a province of yours with none of your heroes there, is reported only if your
// people spot them (spotEnemyInOwnedProvince, the roll the report makes for the same hero, province and turn). A hero
// of a realm you are not at war with is always reported, as the map always shows them.
//
// Level 1 (unit): on a world the engine makes on its modules (tests/lib/a-staged-turn-on-the-engines-modules.ts) from
// KC_SEED, three realms, realm 0 at war with realm 1 only, its heroes moved out of its capital, and in the capital a
// hero of realm 1's and one of realm 2's, each leading no troops and given a name of its own: the warnings called as
// the turn calls them (generateIntrusionNotifications at each phase's end, then flushIntrusionNotifications), their
// lines in words through the views' theWordsOf, read from the turn's log (the lines for realm 0
// that open "[Intelligence]"); and realm 0's report (buildTurnReport on what it may see: playerView). The roll is
// stood in by vi.spyOn on its module (src/engine/heroes/fame-and-consecration.ts), called from the warnings' file and
// the sight rule's: a hero the test marks wins it, so no luck decides it; the test shows it is asked of the lurker.
// Not lower: the warnings and the sightings are computed from the world.
//
// The roll stood in is asked of the lurker, by the warnings and by the report.
import { expect, test, vi } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface Character {
  id: number;
  name: string;
  player: number | null;
  alive: boolean;
  location: number;
  armies: unknown[];
}
interface Province {
  id: number;
  terrain: string;
  characters: number[];
}
interface World {
  turn: number;
  relations: Record<string, string>;
  players: { homeProvinceId: number }[];
  characters: Character[];
  world: { cols: number; rows: number; provinces: Province[] };
}

test('a lone lurker who wins the spotting roll is neither warned of nor sighted; a hero of a realm at peace is both', async () => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { createTurnContext } = await import('../../src/engine/turn/context.ts');
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const { generateIntrusionNotifications, flushIntrusionNotifications } =
    await import('../../src/engine/turn/intrusion-warnings.ts');
  const { theWordsOf } = await import('../../src/views/prose/the-words-of-each-line.ts');
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { buildTurnReport } = await import('../../src/views/turn-report.ts');
  const spotting = await import('../../src/engine/heroes/fame-and-consecration.ts');
  const { S } = sc.world({ realms: 3 });
  const G = S as unknown as World;
  const P = G.world.provinces;
  const home = P[G.players[0]?.homeProvinceId ?? -1];
  if (!home) throw new Error('could not stage: a capital for realm 0');
  G.relations = { ...G.relations, '0-1': 'enemy' }; // at war with realm 1; realm 2 stays neutral
  const moveTo = (c: Character, p: Province) => {
    const old = P[c.location];
    if (old) old.characters = old.characters.filter((id) => id !== c.id);
    if (!p.characters.includes(c.id)) p.characters.push(c.id);
    c.location = p.id;
  };
  // the home realm's own heroes leave for a neighbouring province, so none of them stands beside the intruders
  const away = getNeighborsP<Province>(home as never, G.world.cols, G.world.rows, P).find((p) => p.terrain !== 'sea');
  const lurker = G.characters.filter((c) => c.alive && c.player === 1)[1];
  const peaceful = G.characters.filter((c) => c.alive && c.player === 2)[1];
  if (!away || !lurker || !peaceful)
    throw new Error('could not stage: land beside the capital and two heroes each for realms 1 and 2');
  G.characters
    .filter((c) => c.alive && c.player === 0)
    .forEach((c) => {
      moveTo(c, away);
    });
  // the warnings and the sightings name the heroes, and the world may deal two the same name: these get their own
  lurker.name = 'Lurka Testshade';
  peaceful.name = 'Pax Testcalm';
  // both win the roll if it is asked; it is never asked for a realm at peace
  const winsTheRoll = new Set([lurker.id, peaceful.id]);
  [lurker, peaceful].forEach((c) => {
    moveTo(c, home);
    c.armies = [];
  });
  vi.spyOn(console, 'log').mockImplementation(() => undefined); // emit echoes each line's kind
  const asked: number[] = [];
  const roll = spotting.spotEnemyInOwnedProvince;
  vi.spyOn(spotting, 'spotEnemyInOwnedProvince').mockImplementation((...args: Parameters<typeof roll>) => {
    const enemy = args[3];
    asked.push(enemy.id);
    return winsTheRoll.has(enemy.id) ? false : roll(...args);
  });

  const tc = createTurnContext(G, [], 3);
  for (let ph = 0; ph < 5; ph++) {
    tc._currentPhase = ph;
    generateIntrusionNotifications(tc as never, ph);
  }
  tc._currentPhase = null;
  tc._afterPhases = true;
  flushIntrusionNotifications(tc as never);
  const alerts = (tc.turnLog as { targets?: number[]; fact?: unknown }[])
    .filter((e) => (e.targets ?? []).includes(0) && e.fact)
    .map((e) => theWordsOf(e.fact as never))
    .filter((t) => t.startsWith('[Intelligence]'));
  expect(
    alerts.some((t) => t.includes(peaceful.name)),
    `a hero of a realm at peace in your land is reported (${String(alerts.length)} alert(s))`,
  ).toBe(true);
  expect(
    alerts.filter((t) => t.includes(lurker.name)),
    'a lone lurker who won the spotting roll is not',
  ).toEqual([]);
  expect(asked, '…the spotting roll asked of the lurker by the warnings').toContain(lurker.id);

  asked.length = 0;
  const sightings = (buildTurnReport(playerView(S as never, 0)) as { heroSightings?: { name: string }[] })
    .heroSightings;
  expect(
    (sightings ?? []).some((s) => s.name === lurker.name),
    '…and the report agrees: the lurker is not among the sightings',
  ).toBe(false);
  expect(
    (sightings ?? []).some((s) => s.name === peaceful.name),
    '…while the hero at peace is',
  ).toBe(true);
  expect(asked, '…the spotting roll asked of the lurker by the report').toContain(lurker.id);
});

// The Spy lesson for spotting him (R-428): a hero in a province beside the lurker's may learn Spy when his people spot
// the lurker, on the same roll as the warnings and the report, never on one of its own. The bookkeeping is called as the
// turn calls it at a phase's end (updateProvinceMemory), and the lesson read by its mark on the hero (`_spySpotted`).
test.for([
  ["the report's roll finds him: a hero next door has his Spy lesson", true],
  ["the report's roll misses him: no one learns from a lurker no one is shown", false],
] as const)('%s', async ([, theReportsRollFindsHim]) => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { createTurnContext } = await import('../../src/engine/turn/context.ts');
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const { updateProvinceMemory } = await import('../../src/engine/world/province-bookkeeping-and-rallied-garrisons.ts');
  const spotting = await import('../../src/engine/heroes/fame-and-consecration.ts');
  const { S } = sc.world({ realms: 3 });
  const G = S as unknown as World;
  const P = G.world.provinces;
  const home = P[G.players[0]?.homeProvinceId ?? -1];
  const away =
    home && getNeighborsP<Province>(home as never, G.world.cols, G.world.rows, P).find((p) => p.terrain !== 'sea');
  const lurker = G.characters.filter((c) => c.alive && c.player === 1)[1];
  if (!home || !away || !lurker) throw new Error('could not stage: a capital, land beside it and a lurker');
  G.relations = { ...G.relations, '0-1': 'enemy' };
  const moveTo = (c: Character, p: Province) => {
    for (const q of P) q.characters = q.characters.filter((id) => id !== c.id);
    p.characters.push(c.id);
    c.location = p.id;
  };
  (away as Province & { owner: number }).owner = 0;
  const watchers = G.characters.filter((c) => c.alive && c.player === 0);
  watchers.forEach((c) => {
    moveTo(c, away);
  });
  moveTo(lurker, home);
  Object.assign(lurker, { armies: [], skills: { spy: 1 } });
  // the roll for the report's turn (the turn to come) as the case says, and every other turn's the other way
  vi.spyOn(spotting, 'spotEnemyInOwnedProvince').mockImplementation(
    (...[, , , , turn]: Parameters<typeof spotting.spotEnemyInOwnedProvince>) =>
      (turn ?? G.turn) === G.turn + 1 ? theReportsRollFindsHim : !theReportsRollFindsHim,
  );
  const tc = createTurnContext(G, [], 3);
  updateProvinceMemory(tc as never, 0);
  const taught = watchers.flatMap((w) => (w as { _spySpotted?: { ids: number[] } })._spySpotted?.ids ?? []);
  expect(taught).toEqual(theReportsRollFindsHim ? [lurker.id] : []);
});

// R-182: the warnings follow the map's sight rule (enemyCharVisibleTo), on each phase's positions and the provinces
// spied so far (`_spiedProvincesThisTurn`). A lurker beside a province spied this turn is seen as if a hero stood there,
// so he is warned of even when the roll misses him; a hero beside your hero inside a rival Pagan realm's mist is hidden,
// so he isn't.
/** The warnings realm 0 is given, in words, after the phases are called as the turn calls them. */
async function theWarningsRealm0IsGiven(G: World) {
  const { createTurnContext } = await import('../../src/engine/turn/context.ts');
  const { generateIntrusionNotifications, flushIntrusionNotifications } =
    await import('../../src/engine/turn/intrusion-warnings.ts');
  const { theWordsOf } = await import('../../src/views/prose/the-words-of-each-line.ts');
  vi.spyOn(console, 'log').mockImplementation(() => undefined); // emit echoes each line's kind
  const tc = createTurnContext(G, [], 3);
  for (let ph = 0; ph < 5; ph++) {
    tc._currentPhase = ph;
    generateIntrusionNotifications(tc as never, ph);
  }
  tc._currentPhase = null;
  tc._afterPhases = true;
  flushIntrusionNotifications(tc as never);
  return (tc.turnLog as { targets?: number[]; fact?: unknown }[])
    .filter((e) => (e.targets ?? []).includes(0) && e.fact)
    .map((e) => theWordsOf(e.fact as never))
    .filter((t) => t.startsWith('[Intelligence]'));
}

test('R-182: a lone lurker beside a province spied this turn is warned of, though the roll misses him', async () => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const spotting = await import('../../src/engine/heroes/fame-and-consecration.ts');
  const { S } = sc.world({ realms: 3 });
  const G = S as unknown as World;
  const P = G.world.provinces;
  const home = P[G.players[0]?.homeProvinceId ?? -1];
  const away =
    home && getNeighborsP<Province>(home as never, G.world.cols, G.world.rows, P).find((p) => p.terrain !== 'sea');
  const lurker = G.characters.filter((c) => c.alive && c.player === 1)[1];
  if (!home || !away || !lurker) throw new Error('could not stage: a capital, land beside it and a lurker');
  G.relations = { ...G.relations, '0-1': 'enemy' };
  const moveTo = (c: Character, p: Province) => {
    for (const q of P) q.characters = q.characters.filter((id) => id !== c.id);
    p.characters.push(c.id);
    c.location = p.id;
  };
  // realm 0's heroes leave for the province beside the capital, which it spied this turn; the lurker hides in the capital
  G.characters
    .filter((c) => c.alive && c.player === 0)
    .forEach((c) => {
      moveTo(c, away);
    });
  moveTo(lurker, home);
  lurker.name = 'Lurka Testshade';
  lurker.armies = [];
  vi.spyOn(spotting, 'spotEnemyInOwnedProvince').mockReturnValue(false); // the roll misses him, whenever asked
  const spiedNowhere = await theWarningsRealm0IsGiven(structuredClone(G));
  (G.players[0] as { _spiedProvincesThisTurn?: number[] })._spiedProvincesThisTurn = [away.id];
  const spiedBeside = await theWarningsRealm0IsGiven(G);
  expect([spiedNowhere, spiedBeside].map((alerts) => alerts.some((t) => t.includes(lurker.name)))).toEqual([
    false,
    true,
  ]);
});

test("R-182: a hero beside your hero inside a rival Pagan realm's mist is not warned of", async () => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const { THE_ALIGNMENT_ORDERS } =
    await import('../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts');
  const { S } = sc.world({ realms: 3 });
  const G = S as unknown as World;
  const P = G.world.provinces;
  const home = P[G.players[0]?.homeProvinceId ?? -1];
  const wild =
    home && getNeighborsP<Province>(home as never, G.world.cols, G.world.rows, P).find((p) => p.terrain !== 'sea');
  const scout = G.characters.find((c) => c.alive && c.player === 0);
  const mystic = G.characters.filter((c) => c.alive && c.player === 1)[1];
  if (!wild || !scout || !mystic) throw new Error('could not stage: land beside the capital and a hero of each realm');
  const moveTo = (c: Character, p: Province) => {
    for (const q of P) q.characters = q.characters.filter((id) => id !== c.id);
    p.characters.push(c.id);
    c.location = p.id;
  };
  // the wild province beside realm 0's capital is no one's; realm 0's scout and realm 1's mystic both stand there
  Object.assign(wild, { owner: null });
  moveTo(scout, wild);
  moveTo(mystic, wild);
  mystic.name = 'Mysta Testfog';
  const warnedOfTheMystic = async () =>
    (await theWarningsRealm0IsGiven(structuredClone(G))).some((t) => t.includes(mystic.name));
  const before = await warnedOfTheMystic();
  // realm 1 is Pagan, has a woken ritual site sacred to it in the wild province, and calls the mist
  Object.assign(G.players[1] ?? {}, {
    alignment: THE_ALIGNMENT_ORDERS['call-the-mist'].alignment,
    _mistThisTurn: true,
  });
  Object.assign(wild, {
    features: [
      {
        name: 'the Grey Ring',
        ritualSite: true,
        monster: null,
        discovered: true,
        cleared: false,
        treasure: 0,
        sacredTo: 1,
      },
    ],
  });
  expect([before, await warnedOfTheMystic()]).toEqual([true, false]);
});

// R-182: the record of heroes a realm has seen (its Clairvoyance list) and the realms it has met follow the map's sight
// rule too: updateProvinceMemory, called as the turn calls it at a phase's end, records a hero of another realm in
// the realm's land only when the map shows him, on the report's roll (the turn to come: R-428). Realm 1 holds no land
// here, so realm 0 meets it only through its heroes.
test.for([
  ['an invisible hero is not recorded, and his realm is not met', 'invisible', false],
  ['a lurker the roll misses is not recorded, and his realm is not met', 'missed', false],
  ['a lurker the roll finds is recorded, and his realm is met', 'found', true],
] as const)('R-182: %s', async ([, how, recorded]) => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { createTurnContext } = await import('../../src/engine/turn/context.ts');
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const { updateProvinceMemory } = await import('../../src/engine/world/province-bookkeeping-and-rallied-garrisons.ts');
  const spotting = await import('../../src/engine/heroes/fame-and-consecration.ts');
  const { S } = sc.world({ realms: 3 });
  const G = S as unknown as World & {
    players: {
      homeProvinceId: number;
      provinces?: number[];
      seenCharIntel?: Record<string, unknown>;
      _encountered?: number[];
    }[];
  };
  const P = G.world.provinces;
  const home = P[G.players[0]?.homeProvinceId ?? -1];
  const theirHome = P[G.players[1]?.homeProvinceId ?? -1];
  const away =
    home && getNeighborsP<Province>(home as never, G.world.cols, G.world.rows, P).find((p) => p.terrain !== 'sea');
  const hisHeroes = G.characters.filter((c) => c.alive && c.player === 1);
  const lurker = hisHeroes[1];
  if (!home || !theirHome || !away || !lurker)
    throw new Error('could not stage: two capitals, land beside one and a lurker');
  G.relations = { ...G.relations, '0-1': 'enemy' };
  const moveTo = (c: Character, p: Province) => {
    for (const q of P) q.characters = q.characters.filter((id) => id !== c.id);
    p.characters.push(c.id);
    c.location = p.id;
  };
  // realm 1 holds no land; its heroes wait in its old capital, but for the lurker, alone in realm 0's capital
  for (const p of P) if ((p as Province & { owner?: number | null }).owner === 1) Object.assign(p, { owner: null });
  const realm1 = G.players[1];
  if (realm1) realm1.provinces = [];
  hisHeroes.forEach((c) => {
    moveTo(c, theirHome);
  });
  G.characters
    .filter((c) => c.alive && c.player === 0)
    .forEach((c) => {
      moveTo(c, away);
    });
  if (
    [home.id, away.id].includes(theirHome.id) ||
    getNeighborsP<Province>(away as never, G.world.cols, G.world.rows, P).some((p) => p.id === theirHome.id)
  )
    throw new Error("could not stage: realm 1's old capital out of realm 0's sight");
  moveTo(lurker, home);
  Object.assign(lurker, { armies: [], skills: { spy: 1 } });
  if (how === 'invisible') Object.assign(lurker, { _invisTurn: G.turn });
  const realm0 = G.players[0];
  if (!realm0) throw new Error('could not stage: realm 0');
  realm0.seenCharIntel = {};
  realm0._encountered = [];
  // the roll for the report's turn (the turn to come) finds him only in the case that says so; any other turn's, the
  // other way
  vi.spyOn(spotting, 'spotEnemyInOwnedProvince').mockImplementation(
    (...[, , , , turn]: Parameters<typeof spotting.spotEnemyInOwnedProvince>) =>
      (turn ?? G.turn) === G.turn + 1 ? how === 'found' : how !== 'found',
  );
  const tc = createTurnContext(G, [], 3);
  updateProvinceMemory(tc as never, 0);
  expect([Object.keys(realm0.seenCharIntel).includes(String(lurker.id)), realm0._encountered.includes(1)]).toEqual([
    recorded,
    recorded,
  ]);
});

// R-182: the warnings count every source the map counts: an ally's sight the realm shares (R-276), and the ancestors'
// watch a Pagan realm keeps, its own or such an ally's (R-384). A lone lurker the roll misses stands in realm 0's
// capital, its heroes gone. The record of heroes it has seen counts an ally's sight too, but no ancestors' watch (R-510).
// Without the source, the same lurker is neither warned of nor recorded.
test.for([
  ["an ally's hero beside him", { ally: 'Pagan', hero: true, grave: null }, [true, true]],
  ["the realm's own ancestors' watch over a grave there", { ally: null, hero: false, grave: 0 }, [true, false]],
  ["an ally's ancestors' watch over a grave there", { ally: 'Pagan', hero: false, grave: 2 }, [true, false]],
] as const)('R-182: a lurker the roll misses, shown by %s', async ([, by, [warned, recorded]]) => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { createTurnContext } = await import('../../src/engine/turn/context.ts');
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const { updateProvinceMemory } = await import('../../src/engine/world/province-bookkeeping-and-rallied-garrisons.ts');
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const spotting = await import('../../src/engine/heroes/fame-and-consecration.ts');
  const { S } = sc.world({ realms: 3 });
  const G = S as unknown as World & { heroGraveyard?: unknown[] };
  const P = G.world.provinces;
  const home = P[G.players[0]?.homeProvinceId ?? -1];
  const alliesHome = P[G.players[2]?.homeProvinceId ?? -1];
  const away =
    home && getNeighborsP<Province>(home as never, G.world.cols, G.world.rows, P).find((p) => p.terrain !== 'sea');
  const lurker = G.characters.filter((c) => c.alive && c.player === 1)[1];
  const alliesHero = G.characters.filter((c) => c.alive && c.player === 2)[1];
  if (!home || !alliesHome || !away || !lurker || !alliesHero)
    throw new Error('could not stage: two capitals, land beside one, a lurker and a hero of realm 2');
  const moveTo = (c: Character, p: Province) => {
    for (const q of P) q.characters = q.characters.filter((id) => id !== c.id);
    p.characters.push(c.id);
    c.location = p.id;
  };
  G.characters
    .filter((c) => c.alive && c.player !== 1)
    .forEach((c) => {
      moveTo(c, c.player === 2 ? alliesHome : away);
    });
  moveTo(lurker, home);
  Object.assign(lurker, { name: 'Lurka Testshade', armies: [] });
  G.heroGraveyard = [];
  G.relations = { '0-1': 'enemy', '1-2': 'enemy' };
  // realm 0 is Good (so it shares an ally's sight), or Pagan where it is its own grave that watches; all have met
  G.players.forEach((pl, pi) =>
    Object.assign(pl, {
      alignment: pi === 0 && by.grave !== 0 ? 'Good' : pi === 1 ? 'Neutral' : 'Pagan',
      seenCharIntel: {},
      _encountered: [0, 1, 2].filter((other) => other !== pi),
    }),
  );
  vi.spyOn(spotting, 'spotEnemyInOwnedProvince').mockReturnValue(false); // the roll misses him, whenever asked
  const warnedRecordedAndShown = async () => {
    const [forTheWarnings, forTheRecord] = [structuredClone(G), structuredClone(G)];
    const alerts = await theWarningsRealm0IsGiven(forTheWarnings);
    updateProvinceMemory(createTurnContext(forTheRecord, [], 3) as never, 0);
    const itsRecord = (forTheRecord.players[0] as { seenCharIntel?: Record<string, unknown> }).seenCharIntel ?? {};
    const onItsMap = playerView(G as never, 0).provinces.find((p) => p.id === home.id);
    return {
      warned: alerts.some((t) => t.includes(lurker.name)),
      recorded: String(lurker.id) in itsRecord,
      onItsMap: JSON.stringify(onItsMap).includes(lurker.name),
    };
  };
  const without = await warnedRecordedAndShown();
  if (by.ally !== null) G.relations = { ...G.relations, '0-2': 'allied' };
  if (by.hero) moveTo(alliesHero, home);
  if (by.grave !== null)
    G.heroGraveyard = [{ id: 900, name: 'Huntsman Odo', player: by.grave, killedOnTurn: 1, location: home.id }];
  expect([without, await warnedRecordedAndShown()]).toEqual([
    { warned: false, recorded: false, onItsMap: false },
    { warned, recorded, onItsMap: true },
  ]);
});
