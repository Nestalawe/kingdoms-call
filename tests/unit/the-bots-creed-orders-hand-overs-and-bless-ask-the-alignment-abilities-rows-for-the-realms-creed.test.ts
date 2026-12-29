// The bots' creed orders, their hand-overs and their Bless ask the alignment abilities' rows for the realm's creed,
// each with the bot's own conditions and numbers: the signature order a king gives by his
// realm's creed (botSignaturePre: Consecrate, Broker, Swear a Vow, each by its order's row; none for an
// Evil king; a Pagan realm's hero wakes the held ritual site he stands in when the treasury pays; R-361: a Druidic king who leads companies in forest or jungle next to another realm's
// land takes the hidden paths; R-382: a Pagan king calls the mist when a host of his stands at or beside a woken site
// sacred to his realm next to a realm at war with it; R-338: an Undead realm's hero blights the province he stands in, of the
// lowest tax his realm could blight, when the treasury pays beyond the wages; R-312: an Evil realm's hero with nothing better to do, not the king and
// leading no companies, spreads dread in a province his realm doesn't hold where its view shows no Terror),
// Consecrate's own check (botConsecrateOK) and Perform Rite's (botRitePre), each
// by its row's creed; the order hygiene's hand-over (runBotOrderHygiene), which keeps the risen dead only with a comrade
// who is Undead himself or serves an Undead realm (the-risen-dead-follow-only-the-undead); and the cast plan's Bless
// (botCastPlan), which no hero leaves to his king: every creed's Bless is the same;
// and the cast plan's Charm, never aimed at a hero whose realm's creed shields him (loyal hearts). No matrix game shows which creed reads which row: the balance games hold the bots' plans only as a whole.
//
// Level 1 (unit): the bots' functions called directly with small synthetic states. Not lower: a static test can't run
// them, and which creed each answers for is what they hand on.
import '../lib/the-whole-engine.ts';
import { describe, expect, test, vi } from 'vitest';
import { theRitesOnceTheMarchIsPlanned } from '../../src/engine/bots/the-rites-of-a-pagan-realm-its-sites-woken-before-its-companies-a-lone-heros-hunt-and-its-mist-for-an-attack.ts';
import { botConsecrateOK, botRitePre, botSignaturePre } from '../../src/engine/bots/missions.ts';
import { runBotOrderHygiene } from '../../src/engine/bots/economy.ts';
import { botCastPlan } from '../../src/engine/bots/spellcraft.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

/** The seven creeds, in the ladder's order. */
const CREEDS = ['Divine', 'Good', 'Druidic', 'Neutral', 'Pagan', 'Evil', 'Undead'] as const;

/** A row of four plains provinces of realm 0, east to west (the map wraps): its king stands in Ashford (0), with
 *  graves, a ritual site and a wild kind; its home is Brindle (2), two steps away, where a Neutral wanderer stands;
 *  Barrow (1), beside Ashford, is holy ground (a Divine realm's Consecrate grows beside it). */
const aKingdom = (alignment: string) => {
  const aProvince = (id: number, name: string, more: Record<string, unknown> = {}) => ({
    id,
    row: 0,
    col: id,
    owner: 0,
    terrain: 'plains',
    name,
    race: 'Human',
    tax: 5,
    ...more,
  });
  const ashford = aProvince(0, 'Ashford', {
    battleGraves: [{ turn: 2, count: 3 }],
    features: [{ name: 'The Stones', ritualSite: true, discovered: true }],
    armyTypes: ['Shieldwall Levies', 'Great Bears'],
  });
  const king = {
    id: 1,
    name: 'Aldric',
    player: 0,
    alive: true,
    isKing: true,
    location: 0,
    skills: { white: 1, necromancy: 1 },
    armies: [
      { type: 'Shieldwall Levies', quality: 'Average', race: 'Human' },
      { type: 'Shieldwall Levies', quality: 'Average', race: 'Human' },
    ],
  };
  const wanderer = { id: 2, name: 'Mara', player: null, alive: true, location: 2, alignment: 'Neutral', skills: {} };
  const G = {
    turn: 3,
    relations: {},
    world: {
      cols: 4,
      rows: 1,
      provinces: [ashford, aProvince(1, 'Barrow'), aProvince(2, 'Brindle'), aProvince(3, 'Coldwater')],
    },
    // its grave lore knows Ashford's graves, as its report's Graveyards Known lists them
    players: [{ alignment, homeProvinceId: 2, gold: 50, consecratedProvIds: [1], _graveIntel: { '0': { turn: 2 } } }],
    characters: [king, wanderer],
  };
  return { G: G as unknown as GameState, king: king as unknown as GameState['characters'][number], ashford };
};
/** A bot realm's ledger with gold to spend. */
const aLedger = () => ({ budget: 50, upkeep: 0, upkeepCap: 40, income: 0, warFooting: false, recruitedByProv: {} });

describe("botSignaturePre: a king gives his creed's order, by its row", () => {
  test('a Divine king consecrates, a Good one swears a vow, a Neutral one brokers, a Pagan one wakes Ashford’s ritual site (B-09j), an Undead one blights Ashford (B-09h); the others give none', () => {
    const theOrders = CREEDS.map((creed) => {
      const { G, king, ashford } = aKingdom(creed);
      const order = botSignaturePre(
        theInputAComputerRealmPlansFrom(G, 0),
        king,
        G.world.provinces[ashford.id],
        aLedger(),
      );
      return `${creed} ${order?.action ?? 'none'}`;
    });
    expect(theOrders.join(', ')).toBe(
      'Divine consecrate, Good swear_vow, Druidic none, Neutral broker, Pagan rite, Evil none, Undead blight_land',
    );
  });
});

describe("botSignaturePre: an Evil realm's hero with nothing better to do spreads dread (B-09f, R-312)", () => {
  /** Captain Mord, of no companies, in Coldwater: Esterhold's (realm 1), or the realm's own, with Terror or none. */
  const theOrderOf = (creed: string, { king = false, led = false, ownGround = false, terror = false } = {}): string => {
    const { G } = aKingdom(creed);
    const coldwater = G.world.provinces[3];
    if (!coldwater) throw new Error('no Coldwater');
    Object.assign(coldwater, { owner: ownGround ? 0 : 1 });
    if (terror) Object.assign(coldwater, { _terrorStacks: 1, _terrorTurn: 2, _terrorisedBy: 0, _terrorPct: 0.1 });
    G.players.push({ alignment: 'Neutral', gold: 0 } as unknown as GameState['players'][number]);
    const mord = {
      id: 3,
      name: 'Captain Mord',
      player: 0,
      alive: true,
      isKing: king,
      location: 3,
      skills: {},
      armies: led ? [{ type: 'Shieldwall Levies', quality: 'Average', race: 'Human' }] : [],
    };
    G.characters.push(mord as unknown as GameState['characters'][number]);
    const order = botSignaturePre(
      theInputAComputerRealmPlansFrom(G, 0),
      mord as unknown as GameState['characters'][number],
      G.world.provinces[3],
      aLedger(),
    );
    return order?.action ?? 'none';
  };
  test("in a province of another realm's that its view shows free of Terror: Spread Dread; any other creed gives none there", () => {
    expect(CREEDS.map((creed) => `${creed} ${theOrderOf(creed)}`).join(', ')).toContain('Evil spread_dread');
    expect(CREEDS.filter((creed) => theOrderOf(creed) === 'spread_dread')).toEqual(['Evil']);
  });
  test('not the king, nor a hero who leads companies, nor on its own ground, nor where Terror already grips it', () => {
    expect([
      theOrderOf('Evil', { king: true }),
      theOrderOf('Evil', { led: true }),
      theOrderOf('Evil', { ownGround: true }),
      theOrderOf('Evil', { terror: true }),
    ]).toEqual(['none', 'none', 'none', 'none']);
  });
});

describe('botSignaturePre: an Undead king binds the bones when he can pay for three skeletal companies with him, or for all where fewer may rise, and still meet the wages (B-09g, R-329, R-568)', () => {
  /** The king of the creed given in Ashford, leading the skeletal companies of the grades given, with a ledger of the
   *  budget and wages given: his order, and the budget left. Ashford is blighted already, so the Undead realm's other
   *  order, Blight the Land, is not given there in its place. */
  const theOrderOf = (
    creed: string,
    grades: string[],
    { budget = 50, upkeep = 0, king = true, garrison = [] as string[] } = {},
  ) => {
    const { G, king: theKing, ashford } = aKingdom(creed);
    Object.assign(G.world, { blightedProvIds: [ashford.id] });
    Object.assign(ashford, {
      garrisonArmies: garrison.map((quality) => ({
        type: 'Shieldwall Levies',
        quality,
        race: 'Undead',
        _isSkeletal: true,
      })),
    });
    Object.assign(theKing, {
      isKing: king,
      armies: grades.map((quality) => ({ type: 'Shieldwall Levies', quality, race: 'Undead', _isSkeletal: true })),
    });
    const L = { ...aLedger(), budget, upkeep };
    const order = botSignaturePre(theInputAComputerRealmPlansFrom(G, 0), theKing, G.world.provinces[ashford.id], L);
    return `${order?.action ?? 'none'} ${String(L.budget)}`;
  };
  test('three Average skeletons and the gold: Bind the Bones, 6g from the ledger; no other creed gives it', () => {
    expect(theOrderOf('Undead', ['Average', 'Average', 'Average'])).toBe('bind_bones 44');
    expect(CREEDS.filter((creed) => theOrderOf(creed, ['Average']).startsWith('bind_bones'))).toEqual(['Undead']);
  });
  test('gold for three of the four or five that may rise: he binds; for two of them, or of three: he waits (R-568)', () => {
    const five = ['Average', 'Average', 'Average', 'Average', 'Average'];
    expect([
      theOrderOf('Undead', five, { budget: 7 }),
      theOrderOf('Undead', five.slice(0, 4), { budget: 6 }),
      theOrderOf('Undead', five, { budget: 5 }),
      theOrderOf('Undead', five.slice(0, 3), { budget: 5 }),
      theOrderOf('Undead', five.slice(0, 2), { budget: 4 }),
    ]).toEqual(['bind_bones 1', 'bind_bones 0', 'none 5', 'none 5', 'bind_bones 0']);
  });
  test('none: every skeleton at Crack or Elite, no skeleton, gold for only two, the wages unmet, or a hero not the king', () => {
    expect([
      theOrderOf('Undead', ['Crack', 'Elite']),
      theOrderOf('Undead', []),
      theOrderOf('Undead', ['Average', 'Average', 'Average'], { budget: 5 }),
      theOrderOf('Undead', ['Average'], { budget: 10, upkeep: 9 }),
      theOrderOf('Undead', ['Average'], { king: false }),
    ]).toEqual(['none 50', 'none 50', 'none 5', 'none 10', 'none 50']);
  });
  test('the skeletons in the garrison of the province he holds count too, as the turn raises them (R-327)', () => {
    expect([
      theOrderOf('Undead', [], { garrison: ['Average', 'Average'] }),
      theOrderOf('Undead', ['Average'], { garrison: ['Average', 'Average'], budget: 5 }),
    ]).toEqual(['bind_bones 46', 'none 5']);
  });
});

describe("botSignaturePre: an Undead realm's hero blights the province he stands in, of the lowest tax his realm could blight, when the treasury pays beyond the wages (B-09h, R-338)", () => {
  /** Captain Vesk of the creed given, in Ashford (taxed as given), with a ledger of the budget and wages given: his
   *  order, and the budget left. */
  const theOrderOf = (
    creed: string,
    { tax = 5, budget = 50, upkeep = 0, home = false, anothersHome = false, blighted = false, wild = false } = {},
  ) => {
    const { G, king, ashford } = aKingdom(creed);
    Object.assign(king, { isKing: false, name: 'Captain Vesk' });
    Object.assign(ashford, { tax, ...(wild ? { race: 'Primal:Wolf' } : {}) });
    if (home) Object.assign(G.players[0] ?? {}, { homeProvinceId: ashford.id });
    // Ashford the founding capital of another realm, Eastmarch, that his realm has taken: any realm's capital is never
    // blighted, as the turn checks (R-338)
    if (anothersHome)
      Object.assign(G.players, { 1: { name: 'Eastmarch', alignment: 'Good', homeProvinceId: ashford.id } });
    if (blighted) Object.assign(G.world, { blightedProvIds: [ashford.id] });
    const L = { ...aLedger(), budget, upkeep };
    const order = botSignaturePre(theInputAComputerRealmPlansFrom(G, 0), king, G.world.provinces[ashford.id], L);
    return `${order?.action ?? 'none'} ${String(L.budget)}`;
  };
  test('Ashford of the lowest tax and 3g beyond the wages: Blight the Land, 3g from the ledger; no other creed gives it', () => {
    expect(theOrderOf('Undead', { tax: 2 })).toBe('blight_land 47');
    expect(CREEDS.filter((creed) => theOrderOf(creed).startsWith('blight_land'))).toEqual(['Undead']);
  });
  test("the wild's land is blighted as any land (R-529)", () => {
    expect(theOrderOf('Undead', { wild: true })).toBe('blight_land 47');
  });
  test("none: a province of his realm of lower tax, the capital, another realm's capital it holds, blighted already, or the wages unmet", () => {
    expect([
      theOrderOf('Undead', { tax: 6 }),
      theOrderOf('Undead', { home: true }),
      theOrderOf('Undead', { anothersHome: true }),
      theOrderOf('Undead', { blighted: true }),
      theOrderOf('Undead', { budget: 10, upkeep: 8 }),
    ]).toEqual(['none 50', 'none 50', 'none 50', 'none 50', 'none 10']);
  });
});

describe('botSignaturePre: a Druidic king takes the hidden paths when he leads companies in forest or jungle next to another realm (B-09i, R-361)', () => {
  /** King Aldric of a realm of the creed given, leading companies (or none), in Ashford of the ground given; Coldwater
   *  (beside it) Esterhold's (realm 1), or the realm's own. */
  const theOrderOf = (creed: string, { ground = 'forest', led = true, nextToAnother = true } = {}): string => {
    const { G, king, ashford } = aKingdom(creed);
    Object.assign(ashford, { terrain: ground });
    if (!led) Object.assign(king, { armies: [] });
    Object.assign(G.world.provinces[3] ?? {}, { owner: nextToAnother ? 1 : 0 });
    G.players.push({ alignment: 'Neutral', gold: 0 } as unknown as GameState['players'][number]);
    const order = botSignaturePre(theInputAComputerRealmPlansFrom(G, 0), king, G.world.provinces[0], aLedger());
    return order?.action ?? 'none';
  };
  test('in forest or jungle next to Esterhold: Hidden Paths, and only for a Druidic king', () => {
    expect([theOrderOf('Druidic'), theOrderOf('Druidic', { ground: 'jungle' })]).toEqual([
      'hidden_paths',
      'hidden_paths',
    ]);
    expect(CREEDS.filter((creed) => theOrderOf(creed) === 'hidden_paths')).toEqual(['Druidic']);
  });
  test('not on the plains, not with no companies, not where no other realm holds the land beside him', () => {
    expect([
      theOrderOf('Druidic', { ground: 'plains' }),
      theOrderOf('Druidic', { led: false }),
      theOrderOf('Druidic', { nextToAnother: false }),
    ]).toEqual(['none', 'none', 'none']);
  });
});

describe('theRitesOnceTheMarchIsPlanned: a Pagan king calls the mist for a host that attacks a realm at war from beside a site sacred to his realm (B-09j, R-382; B-50q, R-425)', () => {
  /** King Aldric of a realm of the creed given, leading companies (or none), in Ashford, whose ritual site is woken for
   *  his realm (or not), his march on Barrow planned (or none); every other province Esterhold's (realm 1), at war with
   *  his realm (or at peace). The orders he then has. */
  const hisOrders = (creed: string, { led = true, woken = true, atWar = true, king = true, attacks = true } = {}) => {
    const { G, king: aldric, ashford } = aKingdom(creed);
    Object.assign(ashford, {
      features: [{ name: 'the Grey Ring', ritualSite: true, discovered: true, ...(woken ? { sacredTo: 0 } : {}) }],
    });
    if (!led) Object.assign(aldric, { armies: [] });
    Object.assign(aldric, { isKing: king });
    for (const p of G.world.provinces.slice(1)) Object.assign(p, { owner: 1 });
    G.players.push({ alignment: 'Neutral', gold: 0 } as unknown as GameState['players'][number]);
    const anOrder = (action: string, target: string) => ({ action, target, extra: '', desc: '' });
    const turnOrders: Record<string, ({ action: string } | null)[]> = { 1: attacks ? [anOrder('move', '1')] : [] };
    Object.assign(G, { relations: { '0-1': atWar ? 'enemy' : 'neutral' }, turnOrders });
    theRitesOnceTheMarchIsPlanned(theInputAComputerRealmPlansFrom(G, 0), aLedger());
    return (turnOrders['1'] ?? []).map((o) => o?.action ?? 'none');
  };
  test('from the Grey Ring, woken for his realm: Call the Mist before the march, and only for a Pagan king', () => {
    expect(hisOrders('Pagan').slice(0, 2)).toEqual(['call_mist', 'move']);
    expect(CREEDS.filter((creed) => hisOrders(creed).includes('call_mist'))).toEqual(['Pagan']);
  });
  test('not with no companies, not at a site not woken, not on a realm at peace, not a hero not the king, not with no attack', () => {
    expect(
      [{ led: false }, { woken: false }, { atWar: false }, { king: false }, { attacks: false }].map((but) =>
        hisOrders('Pagan', but).includes('call_mist'),
      ),
    ).toEqual([false, false, false, false, false]);
  });
});

describe('botSignaturePre: a Druidic hero grows the plains or desert of his realm he stands in (B-09i, R-363, R-364)', () => {
  /** King Aldric (trained Druid 2, or the level given) of a realm of the creed given, in Ashford (the realm's, or
   *  Esterhold's) of the ground given, with the gold given to spend: the order and its target. From turn 6 he leads three
   *  companies there, and Esterhold, at war with his realm, holds Coldwater beside it, but as the test says. */
  const theOrderOf = (
    creed: string,
    { ground = 'plain', druid = 2, budget = 50, hisRealms = true, turn = 6, companies = 3, atWar = true } = {},
  ): string => {
    const { G, king, ashford } = aKingdom(creed);
    Object.assign(G, { turn, relations: atWar ? { '0-1': 'enemy' } : {} });
    Object.assign(ashford, { terrain: ground, owner: hisRealms ? 0 : 1 });
    Object.assign(G.world.provinces[3] ?? {}, { owner: 1 });
    Object.assign(king, {
      skills: { ...king.skills, druid },
      armies: Array.from({ length: companies }, () => ({
        type: 'Shieldwall Levies',
        quality: 'Average',
        race: 'Human',
      })),
    });
    G.players.push({ alignment: 'Neutral', gold: 0 } as unknown as GameState['players'][number]);
    const order = botSignaturePre(theInputAComputerRealmPlansFrom(G, 0), king, G.world.provinces[0], {
      ...aLedger(),
      budget,
    });
    return order ? `${order.action} ${order.target}` : 'none';
  };
  test('plains grow forest, desert jungle, and only for a Druidic realm', () => {
    expect([theOrderOf('Druidic'), theOrderOf('Druidic', { ground: 'desert' })]).toEqual([
      'grow_wild forest',
      'grow_wild jungle',
    ]);
    expect(CREEDS.filter((creed) => theOrderOf(creed).startsWith('grow_wild'))).toEqual(['Druidic']);
  });
  test('only for a host of three or more with land of a realm at war within two provinces, from turn 6 (B-50p, R-422)', () => {
    expect([
      theOrderOf('Druidic', { turn: 5 }),
      theOrderOf('Druidic', { companies: 2 }),
      theOrderOf('Druidic', { atWar: false }),
    ]).toEqual(['none', 'none', 'none']);
  });
  test('not on hills, not at trained Druid 1 (counts 2), not with 4g to spend, not on land another realm holds', () => {
    expect([
      theOrderOf('Druidic', { ground: 'hills' }),
      theOrderOf('Druidic', { druid: 1 }),
      theOrderOf('Druidic', { budget: 4 }),
      theOrderOf('Druidic', { hisRealms: false }),
    ]).toEqual(['none', 'none', 'none', 'none']);
  });
});

describe("botConsecrateOK: only a realm of Consecrate's creed", () => {
  test('a Divine king may consecrate Ashford; a king of any other creed may not', () => {
    const theAnswers = CREEDS.map((creed) => {
      const { G, king, ashford } = aKingdom(creed);
      return `${creed} ${String(botConsecrateOK(theInputAComputerRealmPlansFrom(G, 0), king, G.world.provinces[ashford.id]))}`;
    });
    expect(theAnswers.join(', ')).toBe(
      'Divine true, Good false, Druidic false, Neutral false, Pagan false, Evil false, Undead false',
    );
  });
  test('a Divine king may not consecrate Ashford blighted (R-340) or desecrated (R-349), as the turn refuses both', () => {
    const theAnswerWith = (theMark: Record<string, number[]>) => {
      const { G, king, ashford } = aKingdom('Divine');
      Object.assign(G.world, theMark);
      return botConsecrateOK(theInputAComputerRealmPlansFrom(G, 0), king, G.world.provinces[ashford.id]);
    };
    expect([
      theAnswerWith({}),
      theAnswerWith({ blightedProvIds: [0] }),
      theAnswerWith({ desecratedProvIds: [0] }),
    ]).toEqual([true, false, false]);
  });
});

describe("botRitePre: only a realm of Perform Rite's creed", () => {
  test("a Pagan host at a ritual site with a fight ahead binds the wild kind; a host of any other creed doesn't", () => {
    const theRites = CREEDS.map((creed) => {
      const { G, king, ashford } = aKingdom(creed);
      // its ritual site woken for realm 0 (the Wild Hunt needs it)
      for (const f of G.world.provinces[ashford.id]?.features ?? []) Object.assign(f, { sacredTo: 0 });
      const rite = botRitePre(
        theInputAComputerRealmPlansFrom(G, 0),
        king,
        G.world.provinces[ashford.id],
        aLedger(),
        true,
      );
      return `${creed} ${rite ? `${rite.action} ${rite.target}` : 'none'}`;
    });
    expect(theRites.join(', ')).toBe(
      'Divine none, Good none, Druidic none, Neutral none, Pagan rite wild hunt:0, Evil none, Undead none',
    );
  });
  test('Ashford blighted, no other wild land beside it: the Pagan host calls no hunt (R-550)', () => {
    const theRiteWith = (theMark: Record<string, number[]>) => {
      const { G, king, ashford } = aKingdom('Pagan');
      for (const f of G.world.provinces[ashford.id]?.features ?? []) Object.assign(f, { sacredTo: 0 });
      Object.assign(G.world, theMark);
      return botRitePre(theInputAComputerRealmPlansFrom(G, 0), king, G.world.provinces[ashford.id], aLedger(), true)
        ?.target;
    };
    expect([theRiteWith({}), theRiteWith({ blightedProvIds: [0] })]).toEqual(['wild hunt:0', undefined]);
  });
  test('Ashford held by realm 1 with its garrison: the Pagan host binds the wild kind while realm 1 is its ally, not while they are at peace or war (R-378)', () => {
    const theRiteWhen = (relation: string) => {
      const { G, king, ashford } = aKingdom('Pagan');
      for (const f of G.world.provinces[ashford.id]?.features ?? []) Object.assign(f, { sacredTo: 0 });
      Object.assign(ashford, {
        owner: 1,
        garrisonArmies: [{ type: 'Shieldwall Levies', quality: 'Average', race: 'Human' }],
      });
      Object.assign(G, { relations: { '0-1': relation } });
      G.players.push({ alignment: 'Good', homeProvinceId: 3, gold: 50 } as unknown as GameState['players'][number]);
      const rite = botRitePre(
        theInputAComputerRealmPlansFrom(G, 0),
        king,
        G.world.provinces[ashford.id],
        aLedger(),
        true,
      );
      return `${relation} ${rite ? `${rite.action} ${rite.target}` : 'none'}`;
    };
    expect([theRiteWhen('allied'), theRiteWhen('neutral'), theRiteWhen('enemy')].join(', ')).toBe(
      'allied rite wild hunt:0, neutral none, enemy none',
    );
  });
});

describe('runBotOrderHygiene: the risen dead follow a hand-over only to an Undead comrade or one of an Undead realm', () => {
  /** A Good realm's hero hands his host (a skeletal company and a living one) to the comrade given (of a realm it has
   *  met, or of none); what the hygiene leaves of the order, and its tally of trimmed hand-overs. */
  const theHandOver = (comrade: { readonly alignment: string; readonly realm: string | null }) => {
    // the comrade's realm, which the hero's realm has met: its Diplomacy card shows its creed (R-241, R-043)
    const realms = [
      { alignment: 'Good', gold: 0, ...(comrade.realm === null ? {} : { _encountered: [1] }) },
      ...(comrade.realm === null ? [] : [{ alignment: comrade.realm }]),
    ];
    const G = {
      turn: 3,
      world: { cols: 2, rows: 1, provinces: [{ id: 0, row: 0, col: 0, owner: 0, terrain: 'plains', name: 'Ashford' }] },
      players: realms,
      characters: [
        {
          id: 1,
          name: 'Wren',
          player: 0,
          alive: true,
          location: 0,
          maxHp: 20,
          hp: 20,
          skills: {},
          armies: [
            { type: 'Skeleton Warriors', _isSkeletal: true },
            { type: 'Shieldwall Levies', unitName: 'Ashford Levy' },
          ],
        },
        { id: 5, name: 'Mara', player: comrade.realm === null ? null : 1, alive: true, location: 0, ...comrade },
      ],
      turnOrders: {
        1: [{ action: 'leave_army', target: 'all', extra: '5', desc: 'Hand column' }, null, null, null, null],
      },
    };
    const thePagesTally: Partial<Record<string, number>> = {};
    vi.stubGlobal('window', { __botHyg: thePagesTally });
    try {
      runBotOrderHygiene(theInputsOfTheComputerRealms(G as unknown as GameState, new Set([0])));
    } finally {
      vi.unstubAllGlobals();
    }
    const x = G.turnOrders[1][0];
    return `${x?.target ?? 'none'} (${x?.desc ?? ''}), ${String(thePagesTally['handoverTrimmed'] ?? 0)} trimmed`;
  };
  test('an Undead comrade, or a Good one of an Undead realm, takes the whole host; a Good one of a Good realm or of none, the living only', () => {
    const theHandOvers = [
      theHandOver({ alignment: 'Undead', realm: null }),
      theHandOver({ alignment: 'Good', realm: 'Undead' }),
      theHandOver({ alignment: 'Good', realm: 'Good' }),
      theHandOver({ alignment: 'Good', realm: null }),
    ];
    expect(theHandOvers.join('; '), 'an Undead comrade; of an Undead realm; of a Good realm; of none').toBe(
      'all (Hand column), 0 trimmed; all (Hand column), 0 trimmed; Ashford Levy (Hand column (the living only)), 1 trimmed; Ashford Levy (Hand column (the living only)), 1 trimmed',
    );
  });
});

describe("botCastPlan: no creed raises the king's Bless, so no hero leaves it to his king (B-09d)", () => {
  test('a hero of White 1 beside his king of White 1 blesses Ashford, whatever his realm', () => {
    const theBlesses = CREEDS.map((creed) => {
      const { G, ashford } = aKingdom(creed);
      const hero = { id: 3, name: 'Wren', player: 0, alive: true, location: 0, skills: { white: 1 } };
      const theHero = hero as unknown as GameState['characters'][number];
      G.characters.push(theHero);
      const plan = botCastPlan(theInputAComputerRealmPlansFrom(G, 0), theHero, G.world.provinces[ashford.id], null);
      return `${creed} ${plan.some((x) => x.target === 'Bless Province') ? 'blesses' : 'leaves it'}`;
    });
    expect(theBlesses.join(', ')).toBe(
      'Divine blesses, Good blesses, Druidic blesses, Neutral blesses, Pagan blesses, Evil blesses, Undead blesses',
    );
  });
});

describe('botCastPlan: a mage never aims a Charm at a hero of a Good realm (loyal hearts, B-09b item 12)', () => {
  test('a mage of Psychic 5 beside a lone enemy hero (at war) charms him after his Psychic Blast, unless the enemy realm is Good', () => {
    const theCharms = CREEDS.map((creed) => {
      const { G, ashford } = aKingdom('Evil');
      const mage = { id: 3, name: 'Wren', player: 0, alive: true, location: 0, skills: { psychic: 5 } };
      const foe = { id: 4, name: 'Grim', player: 1, alive: true, location: 0, skills: {}, armies: [] };
      const theMage = mage as unknown as GameState['characters'][number];
      G.characters.push(theMage, foe as unknown as GameState['characters'][number]);
      (G.players as unknown[]).push({ alignment: creed, homeProvinceId: 3 });
      (G as unknown as { relations: Record<string, string> }).relations = { '0-1': 'enemy' };
      const plan = botCastPlan(theInputAComputerRealmPlansFrom(G, 0), theMage, G.world.provinces[ashford.id], null);
      return `${creed} ${plan.some((x) => x.target === 'Charm') ? 'charmed' : 'spared'}`;
    });
    expect(theCharms.join(', ')).toBe(
      'Divine charmed, Good spared, Druidic charmed, Neutral charmed, Pagan charmed, Evil charmed, Undead charmed',
    );
  });
});
