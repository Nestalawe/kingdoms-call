// The explore and search orders' own functions (src/engine/orders/), called directly on the engine's modules on the
// middle of a bot world
// (lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts). First the cases
// scenario/explore-and-search-orders-in-a-whole-turn.test.ts plays through a whole turn
// (lib/explore-and-search-order-cases.ts), here one phase at a time; then what the dice decide (fixed here) and what the
// balance matrix never reaches: the Explorer 8 survey of richer land, Ancient Lore, the Philosopher's Lens, Battlefield
// Surgery at a lair, a thief's haul from a hoard, a beast pacified, a challenger's kit recovered, a hero beaten back, the
// Wild Hunt unpaid or on foreign ground, the Blood Offering's graves, and the rumours of a lair with no weakness or with
// its magic stolen. Level 1: one function, called with what processOrder hands it. A search's fight is the guardian's
// own (resolveEncounter); where only the outcome of the fight matters, the test stands one in (`fightEndsIn`).
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// The explore and search orders' own functions (`resolveExploreOrder`, `resolvePerformRiteOrder`,
// `resolveHuntingRumoursOrder`, `resolveSearchLairOrder`, `resolveChartTheUnknownOrder`,
// `resolveDiscoverLostRuinOrder`), called directly on the same cases one phase at a time, then on what the
// dice decide (fixed) and what the balance matrix never reaches: the Explorer 8 survey of richer land (an even chance,
// once a province, the tax base never above 10), Ancient Lore, the Philosopher's Lens (a site known or glamoured passed
// over, its die's pick), an unlisted terrain and a nameless guardian, the Trailblazer's 5%; the Blood Offering's
// graves, borrowed and skeletal
// companies, the Wild Hunt unpaid or on ground not the hero's own (the empty province taken); rumours paid by grade until
// the purse runs dry, a guardian of no grade or of one no price lists, an order naming no lair, a guardian with no
// weakness, a hoard a thief has stripped; and what follows a fight at a lair, the fight stood in for (`fightEndsIn`): a
// thief's haul and relic, an emptied or bare hoard (a realm that knew it bare kept), a beast pacified (and one talked
// down by parley in the guardian's own fight, its end stood in: half the Monster-Bane merit, no hit points, R-157), a
// guardian of no grade counted at his lair's, the challengers' kit, a hero beaten back or fled, Battlefield Surgery,
// and the fight's statistics record; Discover Lost Ruin's empty order,
// a guardian of no grade, two sites in one province; the lairs and ruins found by each of these orders counted toward
// no title (R-504); and an older save's lair stocked when first read (a clearer's gold
// from its guardian's band, its items before hoards, one item rolled). The cases
// for lines no matrix game reaches are each red on a fault planted in the line they guard.
import { describe, expect, test, vi } from 'vitest';
import {
  EXPLORE_AND_SEARCH_ORDER_CASES,
  aBarrow,
  companies,
  lair,
  magicItem,
  aWokenRitualSite,
  type Feature,
} from '../lib/explore-and-search-order-cases.ts';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  withDice,
  recordExperienceRolls,
  type Board,
  type Character,
  type HeroSpec,
  type Line,
  type Order,
  type Province,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { compactDeclaration } from '../lib/source.ts';

const DISPATCH = 'engine/orders/order-dispatch-the-checks-before-a-hero-order-and-the-switch.ts';
const REGISTRY = 'engine/orders/the-registry-of-the-hero-orders-each-kinds-resolver-keyed-by-its-row.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
const recording = recordExperienceRolls(engine);
type Fn = (...a: unknown[]) => unknown;
// (the engine's own modules, fresh with it; each function read from its module when called, as the vm's top-level
// functions were, so a stand-in on the module is the one called)
const { ALL_MAGIC_ITEMS_P } = await import('../../src/content/kingdoms-call-data.ts');
const theLairGuardians = await import('../../src/engine/personal-combat/lair-guardians-and-the-odds.ts');
const theFightItself = await import('../../src/engine/personal-combat/resolve-personal-combat.ts');
const theExploreAndSearchOrders =
  await import('../../src/engine/orders/explore-and-search-orders-maps-lairs-rites-and-rumours.ts');
// (the two it calls only: a whole module read by name hides its unused exports from knip, the ratchet's unusedCode)
const { encounterClearGold, ensureLairHoard } = await import('../../src/engine/world/tables.ts');
const theWorldsTables = { encounterClearGold, ensureLairHoard };
const theMapHelpersModule = await import('../../src/engine/world/map-helpers.ts');
const thePerformRiteAPaganHerosRiteOfTheWildHuntOrBloodOfferingModule =
  await import('../../src/engine/orders/alignment/perform-rite-a-pagan-heros-rite-of-the-wild-hunt-or-blood-offering.ts');
const theVersion2AnOlderSavesShapesMendedOnceModule =
  await import('../../src/engine/saves/version-2-an-older-saves-shapes-mended-once.ts');
const theFunctionOf: Record<string, () => unknown> = {
  provOf: () => theMapHelpersModule.provOf,
  resolveExploreOrder: () => theExploreAndSearchOrders.resolveExploreOrder,
  resolvePerformRiteOrder: () =>
    thePerformRiteAPaganHerosRiteOfTheWildHuntOrBloodOfferingModule.resolvePerformRiteOrder,
  resolveHuntingRumoursOrder: () => theExploreAndSearchOrders.resolveHuntingRumoursOrder,
  resolveSearchLairOrder: () => theExploreAndSearchOrders.resolveSearchLairOrder,
  resolveChartTheUnknownOrder: () => theExploreAndSearchOrders.resolveChartTheUnknownOrder,
  resolveDiscoverLostRuinOrder: () => theExploreAndSearchOrders.resolveDiscoverLostRuinOrder,
  encounterClearGold: () => theWorldsTables.encounterClearGold,
  ensureLairHoard: () => theWorldsTables.ensureLairHoard,
  anOlderSavesShapesMendedOnce: () => theVersion2AnOlderSavesShapesMendedOnceModule.anOlderSavesShapesMendedOnce,
};
const fn = (name: string) => must(must(theFunctionOf[name], name)(), name) as Fn;
/** The turn's statistics as the writer reads them, built by the views from the facts the turn filed. */
const { theStatisticsOfTheTurn: theStatisticsOfTheTurnAsItsModuleExportsIt } =
  await import('../../src/views/the-statistics-of-the-turn.ts');
const theStatisticsOfTheTurn = theStatisticsOfTheTurnAsItsModuleExportsIt as unknown as (telemetry: unknown) => {
  encounters: Record<string, unknown>[];
};
const provOf = fn('provOf');

/** One order, as processOrder hands it over in phase `ph`: each function takes the context, then the values it reads
 *  of processOrder's (the hero, the phase, the target, the extra, his province, his realm), in that order. */
const play = (b: Board, c: Character, o: Order, ph = 0) => {
  b.tc._currentPhase = ph;
  b.tc._logCtx = { charId: c.id, phase: ph };
  const prov = provOf(b.tc, c);
  const player = b.G.players[must(c.player, 'a realm')];
  const { target, extra } = o;
  const call: Record<string, () => unknown> = {
    explore: () => fn('resolveExploreOrder')(b.tc, c, prov),
    rite: () => fn('resolvePerformRiteOrder')(b.tc, c, ph, target, extra, prov, player),
    hunt_rumours: () => fn('resolveHuntingRumoursOrder')(b.tc, c, target, prov, player),
    search: () => fn('resolveSearchLairOrder')(b.tc, c, ph, target, prov, player),
    chart_unknown: () => fn('resolveChartTheUnknownOrder')(b.tc, c, target, prov),
    discover_ruin: () => fn('resolveDiscoverLostRuinOrder')(b.tc, c, target, prov),
  };
  must(call[o.action], 'the order ' + o.action)();
  b.tc._logCtx = { charId: null, phase: null };
};
const linesOf = (b: Board, c: Character) => b.lines().filter((l: Line) => l.charId === c.id);
const textOf = (b: Board, c: Character) =>
  linesOf(b, c)
    .map((l) => l.text)
    .join('\n');
const at = (b: Board, s: Partial<HeroSpec> = {}) => hero(b, { player: 0, at: b.X, ...s });
const skilled = (skills: Record<string, number>) => ({ melee: 2, tactical: 2, march: 1, spy: 0, ...skills });
const realm0 = (b: Board) => must(b.G.players[0], 'realm 0');
const guardianOf = (f: Feature) => must(f.monster, 'a guardian');
const features = (p: Province) => (p['features'] ?? []) as Feature[];
const withFeatures = (p: Province, ...fs: Feature[]) => {
  p['features'] = fs;
  p['exploredBy'] = {};
  p['explored'] = 0;
};
const mapped = (p: Province) => ((p['exploredBy'] ?? {}) as Record<number, number | undefined>)[0] ?? 0;
const o = (action: string, target = '', extra = ''): Order => ({ action, target, extra, desc: '' });

describe.each(EXPLORE_AND_SEARCH_ORDER_CASES)('the %s order, called directly: the whole-turn cases', (_, cases) => {
  test.each(cases.filter((c) => !c.wholeTurnOnly).map((c) => [c.name, c] as const))('%s', (_name, c) => {
    const b = board(engine, world, 0);
    const s = c.stage(b);
    const { xp } = recording(() => {
      s.orders.forEach((x, ph) => {
        if (x.action !== 'rest') play(b, s.hero, x, ph);
      });
    });
    const { got, want } = c.check({ world: b.G, lines: linesOf(b, s.hero), turn: b.G.turn, xp }, s);
    expect(got).toEqual(want);
  });
});

describe('Explore, called directly', () => {
  test('an Explorer 8 survey finds richer land on an even chance, once a province, the tax base never above 10', () => {
    const survey = (die: number, tax: number, surveyed = false) => {
      const b = board(engine, world, 0);
      withFeatures(b.X);
      b.X['tax'] = tax;
      if (surveyed) b.X['_richSurveyed'] = true;
      const h = at(b, { skills: skilled({ explorer: 8 }) });
      withDice(engine, [die], () => {
        play(b, h, o('explore'));
      });
      return { tax: b.X['tax'], surveyed: b.X['_richSurveyed'] === true, told: textOf(b, h).includes('richer land') };
    };
    expect(survey(0.4, 5)).toEqual({ tax: 7, surveyed: true, told: true });
    expect(survey(0.6, 5)).toEqual({ tax: 5, surveyed: false, told: false });
    expect(survey(0.4, 9)).toEqual({ tax: 10, surveyed: true, told: true });
    expect(survey(0.4, 10)).toEqual({ tax: 10, surveyed: true, told: false });
    expect(survey(0.4, 5, true)).toEqual({ tax: 5, surveyed: true, told: false });
  });

  test('Ancient Lore maps a quarter of each neighbouring province too', () => {
    const b = board(engine, world, 0);
    withFeatures(b.X);
    b.ring1.forEach((p) => {
      withFeatures(p);
    });
    must(b.ring1[0], 'a neighbour')['exploredBy'] = { 0: 90 };
    realm0(b)['discoveries'] = [{ id: 'sd32' }];
    play(b, at(b), o('explore'));
    expect(b.ring1.map(mapped)).toEqual(b.ring1.map((_, i) => (i === 0 ? 100 : 25)));
  });

  // KD-766: the order's own sum, 100 / 11 × 11, came to a hair over 100, so the last stayed hidden for good
  test('a province of eleven lairs mapped whole shows all eleven', () => {
    const b = board(engine, world, 0);
    withFeatures(b.X, ...Array.from({ length: 11 }, (_, k) => lair(`Lair ${String(k + 1)}`, 'Weak')));
    b.X['exploredBy'] = { 0: 95 };
    play(b, at(b), o('explore'));
    expect(mapped(b.X)).toBe(100);
    expect(features(b.X).filter((f) => (f.discoveredBy ?? []).includes(0))).toHaveLength(11);
  });

  test("the Philosopher's Lens shows one more lair the map hasn't reached, and is told", () => {
    const b = board(engine, world, 0);
    withFeatures(b.X, lair('Drowned Mill', 'Weak'), lair('Old Sluice', 'Weak'));
    const h = at(b);
    h.items = [{ ...magicItem(b, "Philosopher's Lens"), equipped: true }];
    play(b, h, o('explore'));
    // 35% of two lairs reaches neither by the map alone
    expect(features(b.X).filter((f) => (f.discoveredBy ?? []).includes(0)).length).toBe(1);
    expect(textOf(b, h)).toContain("The Philosopher's Lens shows");
  });

  test("the Philosopher's Lens passes over a site his realm knows and one a rival's glamour hides; its die picks among the rest", () => {
    for (const [die, shown] of [
      [0.1, 'Old Sluice'],
      [0.9, 'Reed Barrow'],
    ] as const) {
      const b = board(engine, world, 0);
      withFeatures(
        b.X,
        { ...lair('Drowned Mill', 'Weak'), discoveredBy: [0] },
        { ...lair('Hidden Fen', 'Weak'), _hidden: true, _hiddenBy: 1 },
        lair('Old Sluice', 'Weak'),
        lair('Reed Barrow', 'Weak'),
      );
      b.X.terrain = 'jungle'; // 15% of four sites reaches none by the map alone
      const h = at(b);
      h.items = [{ ...magicItem(b, "Philosopher's Lens"), equipped: true }];
      h['_sgLog'] = { turn: b.G.turn, turnSkills: { explorer: 1 } }; // risen this turn: no Explorer rise is rolled
      withDice(engine, [die], () => {
        play(b, h, o('explore'));
      });
      expect(features(b.X).map((f) => (f.discoveredBy ?? []).includes(0))).toEqual([true, false, die < 0.5, die > 0.5]);
      expect(textOf(b, h)).toContain(`shows ${h.name} what the ground itself hides — the ${shown}.`);
    }
  });

  test('a terrain the table does not list is explored at 15%; a lair whose guardian has no name is guarded by "a creature"', () => {
    const b = board(engine, world, 0);
    const nameless = lair('Drowned Mill', 'Weak');
    nameless.monster = { ...must(nameless.monster, 'a guardian'), name: '' };
    // two lairs: 90% of the map reaches the first
    withFeatures(b.X, nameless, lair('Old Sluice', 'Weak'));
    b.X.terrain = 'marsh';
    delete b.X['exploredBy'];
    const h = at(b, { skills: skilled({ explorer: 6 }) });
    play(b, h, o('explore'));
    expect(mapped(b.X)).toBe(90);
    expect(textOf(b, h)).toContain('Legend says it is guarded by a creature.');
  });

  test("the Trailblazer maps 5% more, rounded down with the rest (B-06l: his row's ×1.05, through the minor titles' registry)", () => {
    const share = (ground: string, explorer: number, holds: boolean) => {
      const b = board(engine, world, 0);
      withFeatures(b.X);
      b.X.terrain = ground;
      delete b.X['exploredBy'];
      // a creed that leaves his Explorer as trained: a Pagan realm's heroes count it a level higher (R-385)
      realm0(b)['alignment'] = 'Druidic';
      const h = at(b, { skills: skilled({ explorer }) });
      if (holds) (b.G as unknown as Record<string, unknown>)['_minorHolders'] = { trailblazer: { charId: h.id } };
      play(b, h, o('explore'));
      return mapped(b.X);
    };
    // Forest at Explorer 3: 20 × 4 = 80, ×1.05 = 84; desert at Explorer 2: 25 × 3 = 75, ×1.05 = 78.75, so 78
    expect([
      share('forest', 3, false),
      share('forest', 3, true),
      share('desert', 2, false),
      share('desert', 2, true),
    ]).toEqual([80, 84, 75, 78]);
  });
});

describe('Perform Rite, called directly', () => {
  const pagan = (b: Board) => {
    realm0(b)['alignment'] = 'Pagan';
    b.own(b.X, 0);
    withFeatures(b.X, aWokenRitualSite());
  };

  test('the Blood Offering leaves a grave for each company given', () => {
    const b = board(engine, world, 0);
    pagan(b);
    const h = at(b);
    h.armies = companies(3);
    play(b, h, o('rite', '', 'S:2|E:0'));
    expect(((b.X['battleGraves'] ?? []) as { unitName: string }[]).map((g) => g.unitName)).toEqual(['Men-at-Arms c2']);
  });

  test('borrowed and skeletal companies can be neither given nor raised; a nameless company is told by its kind', () => {
    const b = board(engine, world, 0);
    pagan(b);
    const h = at(b);
    const [a, c] = companies(2);
    h.armies = [
      { ...must(a, 'a company'), _temporary: true, unitName: 'Borrowed' },
      { ...must(c, 'a company'), _isSkeletal: true, unitName: 'Bones' },
      ...companies(2).map((u) => ({ ...u, unitName: '' })),
    ];
    play(b, h, o('rite', '', 'S:0,1|E:1,0'));
    expect(h.armies.map((u) => [u.unitName, u.quality])).toEqual([
      ['Borrowed', 'Average'],
      ['Bones', 'Average'],
      ['', 'Crack'],
    ]);
    expect(textOf(b, h)).toContain('— Men-at-Arms (1 unit) are given to the old gods');
  });

  test("the Wild Hunt unpaid: a realm without a beast's price is refused, and nothing is bound", () => {
    const b = board(engine, world, 0);
    pagan(b);
    b.X['armyTypes'] = ['Mammoth Host'];
    realm0(b)['gold'] = 4;
    const h = at(b);
    play(b, h, o('rite', 'wild'));
    expect({ armies: h.armies.length, gold: realm0(b)['gold'], rite: b.X['_riteTurn'] }).toEqual({
      armies: 0,
      gold: 4,
      rite: undefined,
    });
    expect(textOf(b, h)).toContain('cannot afford the Wild Hunt offerings (5g).');
  });

  // (a rite needs a province a realm holds, R-378: realm 1's, with no company there, so it is taken)
  test("the Wild Hunt at stones found in a province not his own: the beasts are bound, of the wilds' own race, and the undefended province is taken", () => {
    const b = board(engine, world, 0);
    realm0(b)['alignment'] = 'Pagan';
    b.own(b.X, 1);
    withFeatures(b.X, { ...aWokenRitualSite(), discoveredBy: [0] });
    b.X['armyTypes'] = ['Mammoth Host'];
    delete b.X['race'];
    realm0(b)['gold'] = 9;
    const h = at(b);
    play(b, h, o('rite', 'wild'));
    expect({
      bound: h.armies.map((u) => [u.type, u.race, u.quality]),
      gold: realm0(b)['gold'],
      owner: b.X.owner,
    }).toEqual({
      bound: [
        ['Mammoth Host', 'Primal', 'Veteran'],
        ['Mammoth Host', 'Primal', 'Veteran'],
      ],
      gold: 4,
      owner: 0,
    });
  });
});

describe('Hunting Rumours, called directly', () => {
  test('each lair costs by its grade, paid in the order named; when the purse runs dry the rest are left', () => {
    const b = board(engine, world, 0);
    const known = (f: Feature) => ({ ...f, discoveredBy: [0] });
    withFeatures(b.X, known(lair('Drowned Mill', 'Moderate')), known(lair('Old Sluice', 'Legendary')));
    realm0(b)['gold'] = 5;
    const h = at(b);
    play(b, h, o('hunt_rumours', '0,1'));
    expect(realm0(b)['gold']).toBe(3);
    expect(textOf(b, h)).toContain('2g buys the talk of the Drowned Mill');
    expect(textOf(b, h)).toContain(
      "cannot afford the 4g the Old Sluice's rumours would cost (3g in the treasury) — the rest of the hunt is abandoned.",
    );
  });

  test("a guardian of no grade is priced by his lair's, else as Weak; a grade the prices don't list costs 1g", () => {
    const b = board(engine, world, 0);
    const graded = (name: string, power: string, tier?: string) => {
      const f = { ...lair(name, 'Weak'), discoveredBy: [0], monster: { ...guardianOf(lair(name, 'Weak')), power } };
      if (tier === undefined) delete f.tier;
      else f.tier = tier;
      return f;
    };
    withFeatures(
      b.X,
      graded('Drowned Mill', '', 'Moderate'),
      graded('Old Sluice', ''),
      graded('Reed Barrow', 'Mythic'),
    );
    realm0(b)['gold'] = 9;
    const h = at(b);
    play(b, h, o('hunt_rumours', '0,1,2'));
    expect(realm0(b)['gold']).toBe(5);
    const t = textOf(b, h);
    expect(t).toContain('2g buys the talk of the Drowned Mill — Marsh Rat (Vermin), a moderate guardian.');
    expect(t).toContain('1g buys the talk of the Old Sluice — Marsh Rat (Vermin), a weak guardian.');
    expect(t).toContain('1g buys the talk of the Reed Barrow — Marsh Rat (Vermin), a mythic guardian.');
  });

  test('an order that names no lair asks after none, and costs nothing', () => {
    const b = board(engine, world, 0);
    withFeatures(b.X, { ...lair('Drowned Mill', 'Weak'), discoveredBy: [0] });
    realm0(b)['gold'] = 9;
    const h = at(b);
    play(b, h, o('hunt_rumours', ''));
    expect({ gold: realm0(b)['gold'], bought: textOf(b, h).includes('buys the talk') }).toEqual({
      gold: 9,
      bought: false,
    });
  });

  test('a guardian with no weakness, a hoard a thief has stripped, and one he has robbed of part of it', () => {
    const b = board(engine, world, 0);
    const bare = { ...lair('Drowned Mill', 'Weak'), discoveredBy: [0], _stolenItems: ['Old Lamp'] };
    delete must(bare.monster, 'a guardian').weak;
    const robbed = {
      ...lair('Old Sluice', 'Weak', { items: [magicItem(b, 'Boots of the Wind')] }),
      discoveredBy: [0],
      _stolenItems: ['Old Lamp'],
    };
    withFeatures(b.X, bare, robbed);
    realm0(b)['gold'] = 9;
    const h = at(b);
    play(b, h, o('hunt_rumours', '0,1'));
    const t = textOf(b, h);
    expect(t).toContain('Its weakness: none that anyone knows of — the Marsh Rat has no exploitable flaw.');
    expect(t).toContain('sits on exactly 6g — its magic (Old Lamp) has already been lifted by a thief.');
    expect(t).toContain('(a thief has already made off with Old Lamp).');
  });
});

/** Stands in for the fight at a lair (resolveEncounter, by vi.spyOn on its module while `body` runs: Search Lair calls
 *  it from another file): the fight ends as `end` says, the hero left on `hpAfter`; `stole` marks the guardian robbed,
 *  as a Steal that worked does. */
function fightEndsIn<T>(
  end: { won?: boolean; fled?: boolean; pacified?: boolean; stole?: boolean; hpAfter?: number; damage?: number },
  body: () => T,
): T {
  const theFight = vi.spyOn(theLairGuardians, 'resolveEncounter').mockImplementation((_tc, c, f) => {
    if (end.stole) must(f.monster, 'a guardian')._treasureStolen = true;
    const hp = end.hpAfter ?? c.hp;
    c.hp = Math.max(0, hp);
    return {
      won: !!end.won,
      fled: !!end.fled || !!end.stole,
      pacified: !!end.pacified,
      damageToHero: end.damage ?? 0,
      heroHpAfter: Math.max(0, hp),
      heroKilled: hp <= 0,
      narrative: [],
    };
  });
  try {
    return body();
  } finally {
    theFight.mockRestore();
  }
}

describe('Search Lair, called directly: what follows the fight', () => {
  const searchOne = (f: Feature, s: Partial<HeroSpec> = {}, before?: (b: Board, h: Character) => void) => {
    const b = board(engine, world, 0);
    withFeatures(b.X, f);
    realm0(b)['gold'] = 0;
    const h = at(b, s);
    before?.(b, h);
    return { b, h, f: must(features(b.X)[0], 'the lair') };
  };

  test("a thief's haul: a tenth of the hoard as it first stood for each Thief level, never more than is left", () => {
    const { b, h, f } = searchOne(lair('Drowned Mill', 'Weak', { gold: 30 }), { skills: skilled({ thief: 2 }) });
    // a creed that leaves his Thief as trained: a Neutral realm's heroes count it a level higher (Guilds)
    realm0(b)['alignment'] = 'Druidic';
    f['_hoardGoldOrig'] = 40;
    fightEndsIn({ stole: true }, () => {
      play(b, h, o('search', '0'));
    });
    expect({ gold: realm0(b)['gold'], left: f.treasure, merits: h['merits'] }).toEqual({
      gold: 8,
      left: 22,
      merits: 8,
    });
    expect(textOf(b, h)).toContain('escapes with 8g lifted from the Drowned Mill');
    expect(textOf(b, h)).toContain('(~22g still hidden here.)');
    expect(f.monster).not.toHaveProperty('_treasureStolen');
  });

  test('a thief who empties the hoard, and one who finds it already empty: both leave the realm knowing it is bare', () => {
    for (const [gold, says] of [
      [3, 'They have cleaned out the last of it'],
      [0, 'the hoard is already picked clean'],
    ] as const) {
      const { b, h, f } = searchOne(lair('Drowned Mill', 'Weak', { gold }), { skills: skilled({ thief: 5 }) });
      f['_hoardGoldOrig'] = 10;
      fightEndsIn({ stole: true }, () => {
        play(b, h, o('search', '0'));
      });
      expect({ left: f.treasure, known: f['_pickedCleanBy'], said: textOf(b, h).includes(says) }).toEqual({
        left: 0,
        known: [0],
        said: true,
      });
    }
  });

  test("a lair whose guardian has no grade is counted cleared at its lair's grade", () => {
    const noGrade = {
      ...lair('Drowned Mill', 'Moderate'),
      monster: { ...guardianOf(lair('Drowned Mill', 'Weak')), power: '' },
    };
    const { b, h } = searchOne(noGrade);
    fightEndsIn({ won: true }, () => {
      play(b, h, o('search', '0'));
    });
    expect(h['_botLairKills']).toEqual({ Moderate: 1 });
  });

  test('a realm that knew a hoard was bare keeps knowing it; another realm learns it beside it', () => {
    for (const gold of [3, 0]) {
      const { b, h, f } = searchOne(lair('Drowned Mill', 'Weak', { gold }), { skills: skilled({ thief: 5 }) });
      f['_hoardGoldOrig'] = 10;
      f['_pickedCleanBy'] = [1];
      fightEndsIn({ stole: true }, () => {
        play(b, h, o('search', '0'));
      });
      expect(f['_pickedCleanBy']).toEqual([1, 0]);
    }
  });

  test("a thief lifts one of the hoard's relics on a low roll, not on a high one, and never a Legendary one", () => {
    const steal = (die: number, legendary = false) => {
      const relic = legendary ? { name: 'Crown of Ages', desc: 'a crown', tier: 4, legendary: true } : null;
      const { b, h, f } = searchOne(lair('Drowned Mill', 'Weak', { gold: 10 }), { skills: skilled({ thief: 1 }) });
      f.hoardItems = [relic ?? magicItem(b, 'Boots of the Wind')];
      withDice(engine, [die], () => {
        fightEndsIn({ stole: true }, () => {
          play(b, h, o('search', '0'));
        });
      });
      return {
        carried: h.items.map((i) => i['name']),
        hoard: (f.hoardItems ?? []).map((i) => i['name']),
        t: textOf(b, h),
      };
    };
    const low = steal(0.1);
    expect([low.carried, low.hoard]).toEqual([['Boots of the Wind'], []]);
    expect(low.t).toContain('also slips the Boots of the Wind');
    const high = steal(0.9);
    expect([high.carried, high.hoard]).toEqual([[], ['Boots of the Wind']]);
    expect(high.t).toContain("eyes the hoard's magic but cannot get near it.");
    const legend = steal(0.1, true);
    expect([legend.carried, legend.hoard]).toEqual([[], ['Crown of Ages']]);
    expect(legend.t).toContain('a Legendary treasure is not something that can be spirited away');
  });

  test('a beast pacified gives up its hoard, but the hero earns no hit points by it', () => {
    const { b, h, f } = searchOne(lair('Drowned Mill', 'Weak', { gold: 7 }), { hp: 20 });
    fightEndsIn({ won: true, pacified: true }, () => {
      play(b, h, o('search', '0'));
    });
    expect({ cleared: f.cleared, gold: realm0(b)['gold'], maxHp: h.maxHp, earned: h['hpEarned'] ?? 0 }).toEqual({
      cleared: true,
      gold: 7,
      maxHp: 20,
      earned: 0,
    });
  });

  test('a beast talked down by parley counts as pacified, not slain: half the Monster-Bane merit, no hit points (R-157)', () => {
    // The guardian's own fight (resolveEncounter), its end stood in: the parley is switched off in the game
    // (PARLEY_ENABLED), so the fight ends in one only here. Every die the search draws after it is fixed.
    const { b, h, f } = searchOne(lair('Drowned Mill', 'Weak', { gold: 7 }), { hp: 20 });
    guardianOf(f).hp = 40;
    const theParley = vi
      .spyOn(theFightItself, 'resolvePersonalCombat')
      .mockImplementation((_tc, hisSide, theGuardiansSide) => ({
        winner: null,
        loser: null,
        fledBy: null,
        parley: true,
        stoleBy: null,
        aHp: hisSide.hp,
        bHp: theGuardiansSide.hp,
        narrative: [],
      }));
    try {
      withDice(engine, [0.99], () => {
        play(b, h, o('search', '0'));
      });
    } finally {
      theParley.mockRestore();
    }
    const merit = (h['tm'] as { monster?: number } | undefined)?.monster ?? 0;
    // (no earned hit points: `hpEarned` stays 0; his maximum isn't read, since a win's award recomputes it from the
    // fixture's skills and can fall as well as rise)
    expect({ cleared: f.cleared, merit, earned: h['hpEarned'] ?? 0 }).toEqual({ cleared: true, merit: 20, earned: 0 });
  });

  test("every fight at a lair is kept in the turn's statistics (written inside a try, so a slip there would be silent)", () => {
    const { b, h } = searchOne(lair('Drowned Mill', 'Weak'));
    fightEndsIn({ won: true }, () => {
      play(b, h, o('search', '0'));
    });
    const tel = theStatisticsOfTheTurn(b.tc['_tel']);
    expect(tel.encounters.map((e) => [e['charId'], e['feature'], e['guardian'], e['won']])).toEqual([
      [h.id, 'Drowned Mill', 'Marsh Rat', true],
    ]);
  });

  test('the kit of challengers the guardian slew is recovered with the hoard; a hoard with no magic says a thief came first', () => {
    const kit = searchOne(lair('Drowned Mill', 'Weak', { gold: 7 }), {}, (b) => {
      const theLair = must(features(b.X)[0], 'the lair');
      theLair['lairItems'] = [magicItem(b, 'Boots of the Wind')];
      fn('anOlderSavesShapesMendedOnce')({ world: { provinces: [{ features: [theLair] }] } });
    });
    // an older save's lairItems join its hoardItems in version 2's step: the clearer gets them
    fightEndsIn({ won: true }, () => {
      play(kit.b, kit.h, o('search', '0'));
    });
    expect(kit.h.items.map((i) => i['name'])).toEqual(['Boots of the Wind']);
    const robbed = searchOne({ ...lair('Drowned Mill', 'Weak', { gold: 7 }), _stolenItems: ['Old Lamp'] });
    fightEndsIn({ won: true }, () => {
      play(robbed.b, robbed.h, o('search', '0'));
    });
    expect(textOf(robbed.b, robbed.h)).toContain(
      'though the lair holds no magic — a thief got here first and lifted Old Lamp.',
    );
  });

  // The fix (a maintainer's decision of 18 December): a retreat deals no parting blow. The fight has already written
  // the hero's HP (resolveEncounter); the retreat took the fight's damage from him a second time, held to half his
  // most HP (R-248), and drew a wound of 2 to 7 where the fight had done none.
  test('a hero beaten back but not slain leaves on the HP the fight left him; one who flees comes away with nothing', () => {
    const beaten = searchOne(lair('Drowned Mill', 'Weak'), { hp: 20 });
    fightEndsIn({ hpAfter: 6, damage: 14 }, () => {
      play(beaten.b, beaten.h, o('search', '0'));
    });
    expect(beaten.h.hp).toBe(6);
    expect(textOf(beaten.b, beaten.h)).toContain('is forced to retreat from the Drowned Mill, wounded. HP: 6/20');
    const fled = searchOne(lair('Drowned Mill', 'Weak', { gold: 7 }), { hp: 20 });
    fightEndsIn({ fled: true, hpAfter: 15 }, () => {
      play(fled.b, fled.h, o('search', '0'));
    });
    expect({ hp: fled.h.hp, gold: realm0(fled.b)['gold'], cleared: fled.f.cleared, left: fled.f.treasure }).toEqual({
      hp: 15,
      gold: 0,
      cleared: false,
      left: 7,
    });
  });

  test('a lair retreat takes nothing more from the hero: 12 HP after a fight that cost him 4, or 30, stays 12, and no hit is held back', () => {
    for (const damage of [4, 30]) {
      const held = searchOne(lair('Drowned Mill', 'Weak'), { hp: 20 });
      fightEndsIn({ hpAfter: 12, damage }, () => {
        play(held.b, held.h, o('search', '0'));
      });
      expect(held.h.hp).toBe(12);
      expect(textOf(held.b, held.h)).toContain('is forced to retreat from the Drowned Mill, wounded. HP: 12/20');
      expect(textOf(held.b, held.h)).not.toContain('held back');
    }
  });

  test('a hero beaten back from a fight that did him no harm leaves whole, at any die, and his line does not call him wounded', () => {
    for (const die of [0, 0.99999]) {
      const whole = searchOne(lair('Drowned Mill', 'Weak'), { hp: 20 });
      withDice(engine, [die], () => {
        fightEndsIn({ hpAfter: 20, damage: 0 }, () => {
          play(whole.b, whole.h, o('search', '0'));
        });
      });
      expect(whole.h.hp).toBe(20);
      expect(textOf(whole.b, whole.h)).toContain('is forced to retreat from the Drowned Mill. HP: 20/20');
    }
  });

  test("Battlefield Surgery saves a hero struck down at a lair, and he keeps every item; the surgeons too late, they're the guardian's", () => {
    const fall = (die: number) => {
      const { b, h, f } = searchOne(lair('Drowned Mill', 'Weak'), {}, (bb, hh) => {
        hh.items = [{ ...magicItem(bb, 'Boots of the Wind'), equipped: true }];
        realm0(bb)['discoveries'] = [{ id: 'sd36' }];
      });
      withDice(engine, [die], () => {
        fightEndsIn({ hpAfter: 0 }, () => {
          play(b, h, o('search', '0'));
        });
      });
      return {
        alive: h.alive,
        carried: h.items.map((i) => i['name']),
        hoard: (f.hoardItems ?? []).map((i) => i['name']),
      };
    };
    expect(fall(0.01)).toEqual({ alive: true, carried: ['Boots of the Wind'], hoard: [] });
    expect(fall(0.99)).toEqual({ alive: false, carried: [], hoard: ['Boots of the Wind'] });
  });
});

// A lair stocked at world generation holds its hoard already (every matrix game's): an older save's lair is stocked the
// first time it is read, its gold from its guardian's band and its one item rolled then.
describe("an older save's lair, stocked when it is first read (encounterClearGold, ensureLairHoard)", () => {
  const encounterClearGold = fn('encounterClearGold');
  const ensureLairHoard = fn('ensureLairHoard');
  const anOlderSavesShapesMendedOnce = fn('anOlderSavesShapesMendedOnce');
  const goldOf = (monster: Record<string, unknown> | null, die: number) => {
    const f: Record<string, unknown> = { name: 'Old Barrow', monster, treasure: 0, cleared: false };
    return { gold: withDice(engine, [die], () => encounterClearGold(f)), f };
  };

  test("a clearer's gold is rolled once from the guardian's band (Weak with no guardian, 1 to 5 for a power no band has)", () => {
    expect(goldOf(null, 0).gold).toBe(5);
    expect(goldOf(null, 0.99).gold).toBe(8);
    expect(goldOf({ power: 'Mythic' }, 0.99).gold).toBe(5);
    const { gold, f } = goldOf({ power: 'Moderate' }, 0.5);
    expect(gold).toBe(15);
    expect(withDice(engine, [0.99], () => encounterClearGold(f))).toBe(15);
  });

  // Both call sites read the one roll (theGoldALairsHoardHoldsOnADie): each band's ends, and a power no band has.
  test("a scout's or a clear's gold, and a hoard stocked when it is first read, at each band's ends and 1 to 5 for a power no band has", () => {
    const highest = 1 - 2 ** -32;
    const powers = ['Weak', 'Moderate', 'Powerful', 'Legendary', 'Mythic'];
    const theClearsGold = (power: string, die: number) => goldOf({ power }, die).gold;
    const theHoardsGold = (power: string, die: number) => {
      const f: Record<string, unknown> = { name: 'Old Barrow', monster: { power }, treasure: 0, cleared: false };
      withDice(engine, [die], () => ensureLairHoard(f, null));
      return [f['treasure'], f['_hoardGoldOrig']];
    };
    const ends = (gold: (power: string, die: number) => unknown) =>
      Object.fromEntries(powers.map((p) => [p, [gold(p, 0), gold(p, highest)]]));
    const theBands = { Weak: [5, 8], Moderate: [12, 18], Powerful: [20, 30], Legendary: [40, 60], Mythic: [1, 5] };
    expect(ends(theClearsGold)).toEqual(theBands);
    expect(ends(theHoardsGold)).toEqual(
      Object.fromEntries(
        Object.entries(theBands).map(([p, [a, z]]) => [
          p,
          [
            [a, a],
            [z, z],
          ],
        ]),
      ),
    );
  });

  test("its hoard takes the items it held before hoards (version 2's step moves them), then rolls one item no other lair holds, with the next id", () => {
    const names = ALL_MAGIC_ITEMS_P.map((i) => i.name);
    const b = board(engine, world, 0);
    const older = { name: 'Old Lamp', id: 7000 }; // an item a lair held before hoards (made up)
    const f: Record<string, unknown> = {
      name: 'Old Barrow',
      monster: { power: 'Weak' },
      treasure: 0,
      cleared: false,
      lairItems: [older],
    };
    const awarded = names.filter((n) => n !== 'Boots of the Wind');
    const gs = { _awardedItems: awarded, nextItemId: 7 };
    anOlderSavesShapesMendedOnce({ world: { provinces: [{ features: [f] }] } }); // version 2's step
    withDice(engine, [0.5], () => ensureLairHoard(f, gs));
    const hoard = f['hoardItems'] as Record<string, unknown>[];
    expect(hoard.map((i) => [i['name'], i['id']])).toEqual([
      ['Old Lamp', 7000],
      ['Boots of the Wind', 7],
    ]);
    expect([f['lairItems'], f['treasure'], f['_hoardGoldOrig'], f['_hoardV2']]).toEqual([undefined, 7, 7, true]);
    expect(gs._awardedItems).toBe(awarded);
    expect(awarded.slice(-1)).toEqual(['Boots of the Wind']);
    expect(gs.nextItemId).toBe(8);
    const theRow = magicItem(b, 'Boots of the Wind');
    expect(must(hoard[1], 'the item rolled')['effect']).toEqual(theRow['effect']);
    const rowsEffect: unknown = must(
      ALL_MAGIC_ITEMS_P.find((i) => i.name === 'Boots of the Wind'),
      'the row of Boots of the Wind',
    ).effect;
    expect(must(hoard[1], 'the item rolled')['effect']).not.toBe(rowsEffect);
  });
});

describe('Chart the Unknown, called directly', () => {
  test('a target that names no province, or his own, charts where he stands; ground nobody has mapped is charted too', () => {
    for (const target of ['', 'here', 'x9']) {
      const b = board(engine, world, 0);
      withFeatures(b.X);
      delete b.X['exploredBy'];
      const h = at(b, { skills: skilled({ explorer: 7 }) });
      play(b, h, o('chart_unknown', target === 'here' ? String(b.X.id) : target));
      expect(mapped(b.X)).toBe(100);
    }
  });
});

describe('the lairs and ruins a hero finds are counted toward no title (R-504)', () => {
  const lairs = () => [lair('Drowned Mill', 'Weak'), lair('Old Sluice', 'Weak')];
  const found = (b: Board) => features(b.X).filter((f) => (f.discoveredBy ?? []).includes(0)).length;
  const counted = (h: Character) => (h['tm'] as { featuresFound?: number } | undefined)?.featuresFound ?? 0;
  const finds = (explorer: number, order: Order, sites: Feature[], stage?: (b: Board, h: Character) => void) => {
    const b = board(engine, world, 0);
    withFeatures(b.X, ...sites);
    const h = at(b, { skills: skilled({ explorer }) });
    stage?.(b, h);
    play(b, h, order);
    return { found: found(b), counted: counted(h) };
  };
  test('those his map of the province reaches as he explores', () => {
    const mappedAlready = (b: Board) => (b.X['exploredBy'] = { 0: 95 });
    expect(finds(6, o('explore'), lairs(), mappedAlready)).toEqual({ found: 2, counted: 0 });
  });
  test("the one the Philosopher's Lens shows", () => {
    const theLens = (b: Board, h: Character) => {
      h.items = [{ ...magicItem(b, "Philosopher's Lens"), equipped: true }];
    };
    // 35% of two lairs reaches neither by the map alone
    expect(finds(0, o('explore'), lairs(), theLens)).toEqual({ found: 1, counted: 0 });
  });
  test('the one he searches unseen', () => {
    fightEndsIn({ won: true }, () => {
      expect(finds(0, o('search', '0'), [lair('Drowned Mill', 'Weak')])).toEqual({ found: 1, counted: 0 });
    });
  });
  test('those Chart the Unknown lays bare', () => {
    expect(finds(7, o('chart_unknown', ''), lairs())).toEqual({ found: 2, counted: 0 });
  });
  test('those Discover Lost Ruin lays bare', () => {
    expect(finds(9, o('discover_ruin', 'Weak'), lairs())).toEqual({ found: 2, counted: 0 });
  });
});

describe('Discover Lost Ruin, called directly', () => {
  const layBare = (target: string, ...sites: Feature[]) => {
    const b = board(engine, world, 0);
    withFeatures(b.X, ...sites);
    b.ring1.forEach((p) => {
      withFeatures(p);
    });
    const h = at(b, { skills: skilled({ explorer: 9 }) });
    play(b, h, o('discover_ruin', target));
    return { known: features(b.X).map((f) => (f.discoveredBy ?? []).includes(0)), t: textOf(b, h), here: b.X.name };
  };

  test('an empty order reads as Weak, and a guardian of no grade is a Weak lair', () => {
    const noGrade = {
      ...lair('Reed Barrow', 'Weak'),
      monster: { ...guardianOf(lair('Reed Barrow', 'Weak')), power: '' },
    };
    expect(layBare('', lair('Drowned Mill', 'Weak'), lair('Old Sluice', 'Moderate')).known).toEqual([true, false]);
    expect(layBare('Weak', noGrade).known).toEqual([true]);
  });

  test('a barrow is found only when barrows are named, and with none left the hero is told of barrows (R-535)', () => {
    expect(layBare('Weak', aBarrow()).known).toEqual([false]);
    expect(layBare('Ritual', aBarrow()).known).toEqual([false]);
    expect(layBare('Barrow', { ...aBarrow(), _hidden: true, _hiddenBy: 1 }).known).toEqual([false]);
    expect(layBare('Barrow', lair('Drowned Mill', 'Weak')).t).toContain('and the country about it for barrows, but');
  });

  test("two sites of the class in one province are named together, under the province's name", () => {
    const { t, here } = layBare('Weak', lair('Drowned Mill', 'Weak'), lair('Old Sluice', 'Weak'));
    expect(t).toContain(`lays bare 2 sites across 1 province — Drowned Mill, Old Sluice in ${here}.`);
  });
});

test("every order of the family is a function of its own, and its entry in the hero orders' registry only calls it", () => {
  // read in one layout whatever the file's (tests/lib/source.ts); processOrder hands an order to its
  // kind's entry, keyed by its row's key
  const dispatch = compactDeclaration(DISPATCH, 'processOrder');
  const src = compactDeclaration(REGISTRY, 'THE_REGISTRY_OF_THE_HERO_ORDERS_RESOLVERS');
  for (const [key, name] of [
    ['explore', 'resolveExploreOrder'],
    ['rite', 'resolvePerformRiteOrder'],
    ['hunt_rumours', 'resolveHuntingRumoursOrder'],
    ['search', 'resolveSearchLairOrder'],
    ['chart_unknown', 'resolveChartTheUnknownOrder'],
    ['discover_ruin', 'resolveDiscoverLostRuinOrder'],
  ] as const) {
    expect(typeof fn(name)).toBe('function');
    expect(src).toMatch(new RegExp(`[{,]${key}:\\(\\{[^}]*\\}\\)=>\\{${name}\\(turnContext,c[^)]*\\);\\}`));
    expect(dispatch).not.toContain(`${name}(`);
  }
});
