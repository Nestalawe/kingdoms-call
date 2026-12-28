// The count of each alignment ability's use by its key
// (tools/the-seeded-games-their-setup-and-their-figures/the-count-of-each-alignment-abilitys-use-by-its-key.ts): each
// of the 107 keys has one counting rule, and a map that leaves one out isn't the map's type. Each kind of rule counts
// for the realm it should and only for a realm of its ability's alignment (the risen dead's refusal: any realm, B-31's
// sweep): a line's kind, from the place the line names the realm; an order that takes effect, from the lines it writes
// when it does (each refusal of each order is no use: A14); a fact, from what the fact records; the state, from the
// world after the turn; the set-up, once a realm at the world's making. Every key is countable (the home of the wild's
// lines name its side). The count over the matrix's 60 games is in the pull request. What a played turn hands the count
// (every-realm.ts's theTurnAsTheCountReadsIt) is read as the count reads it.
// Level 1 (unit): pure functions on made-up turns; no game is played.
import { describe, expect, test } from 'vitest';
import type { AlignmentAbilitySlug } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { LineFact } from '../../src/engine/turn/events-and-their-audiences.ts';
import {
  countATurn,
  countTheSetUp,
  HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED,
  noUsesYet,
  theTurnAsTheCountReadsIt,
  THE_KEYS_NOT_COUNTABLE_YET,
  type ALineAsTheCountReadsIt,
  type ATurnAsTheCountReadsIt,
  type HowAnAbilitysUseIsCounted,
  type TheWorldAsTheCountReadsIt,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/the-count-of-each-alignment-abilitys-use-by-its-key.ts';

// A map that leaves a key out is not the map's type: this compiles only while that holds.
type TheMapLessOneKey = Omit<typeof HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED, 'consecrate'>;
type IsTheMapsType<M> = M extends Record<AlignmentAbilitySlug, HowAnAbilitysUseIsCounted> ? true : false;
const aMapLessOneKeyIsNotTheMapsType: IsTheMapsType<TheMapLessOneKey> = false;
const theWholeMapIsTheMapsType: IsTheMapsType<typeof HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED> = true;

// Realm 0 Divine, 1 Evil, 2 Undead, 3 Neutral, 4 Good, 5 Pagan.
const WORLD: TheWorldAsTheCountReadsIt = {
  players: [
    { alignment: 'Divine' },
    { alignment: 'Evil' },
    { alignment: 'Undead' },
    { alignment: 'Neutral' },
    { alignment: 'Good' },
    { alignment: 'Pagan' },
  ],
  characters: [
    { id: 10, name: 'Aldric', player: 0, alive: true, alignment: 'Divine', skills: {}, armies: [] },
    { id: 11, name: 'Morvane', player: 1, alive: true, alignment: 'Undead', skills: { druid: 0 }, armies: [] },
    {
      id: 12,
      name: 'Sallow',
      player: 2,
      alive: true,
      alignment: 'Undead',
      skills: {},
      armies: [
        { type: 'Shieldwall Levies', race: 'Undead' },
        { type: 'Shieldwall Levies', race: 'Human' },
      ],
    },
    { id: 13, name: 'Quill', player: 3, alive: true, alignment: 'Neutral', skills: { sage: 2 }, armies: [] },
    { id: 14, name: 'Dunne', player: 3, alive: true, alignment: 'Neutral', skills: { sage: 0 }, armies: [] },
  ],
  relations: {},
  world: { provinces: [] },
};
const aLine = (line: Partial<ALineAsTheCountReadsIt>): ALineAsTheCountReadsIt => ({
  kind: null,
  actor: null,
  targets: [],
  charIds: null,
  ...line,
});
const aTurn = (turn: Partial<ATurnAsTheCountReadsIt>): ATurnAsTheCountReadsIt => ({
  before: WORLD,
  after: WORLD,
  lines: [],
  ...turn,
});
const theUsesOf = (key: AlignmentAbilitySlug, turn: ATurnAsTheCountReadsIt) => {
  const uses = noUsesYet();
  countATurn(turn, uses);
  return uses.get(key);
};

describe('the map', () => {
  test('a key left out is not the map type; the whole map is', () => {
    expect(aMapLessOneKeyIsNotTheMapsType).toBe(false);
    expect(theWholeMapIsTheMapsType).toBe(true);
  });
  test('none is not countable yet: each of the 107 keys counts a use', () => {
    expect(Object.keys(HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED)).toHaveLength(107);
    expect(THE_KEYS_NOT_COUNTABLE_YET).toEqual([]);
  });
  test("where each line rule reads its realm: each kind's place, as the engine names the realm in it", () => {
    const places = Object.fromEntries(
      Object.entries(HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED).flatMap(
        ([key, rule]: [string, HowAnAbilitysUseIsCounted]) =>
          rule.by === "a line's kind" ? [[key, rule.lines.map((l) => `${l.kind}: ${l.realm}`)]] : [],
      ),
    );
    const zeal = [
      "the attacker's forces fight with fanatical zeal: its first target",
      "the attacker's troops fight with fanatical zeal: its first target",
      "the defender's forces fight with fanatical zeal: its second target",
    ];
    expect(places).toEqual({
      'a-good-realm-allies-with-no-evil-or-undead-realm': [
        "a realm's Treat for an alliance the creeds forbid is refused: each realm it names",
        'an alliance the creeds forbid ends in peace: each realm it names',
      ],
      'holy-defence': [
        "the defender's host defends holy ground: each realm it names but its actor",
        'the defenders of a province defend holy ground: each realm it names but its actor',
      ],
      'smite-the-unholy': [
        "the attacker's host smites the unholy: its actor",
        "the defender's host smites the unholy: each realm it names but its actor",
        "a realm's garrison smites the unholy: each realm it names but its actor",
      ],
      'a-divine-realms-hosts-on-crusade': [
        "the attacker's host fights a crusade: its actor",
        "the defender's host fights a crusade: each realm it names but its actor",
        "a realm's garrison fights a crusade: each realm it names but its actor",
      ],
      'hounds-of-god': ['the Hounds of God run a quarry down: its actor'],
      'the-last-rites': ['the Last Rites lay the dead of a battle to rest: each realm it names but its actor'],
      'zeal-of-a-divine-realm': zeal,
      'zeal-of-a-good-realm': zeal,
      'zeal-of-a-druidic-realm': zeal,
      'zeal-of-a-neutral-realm': zeal,
      'zeal-of-a-pagan-realm': zeal,
      'zeal-of-an-evil-realm': zeal,
      'zeal-of-an-undead-realm': zeal,
      'savage-fury': [
        "the attacker's monsters are driven to savage fury: its first target",
        "a side's monsters are driven to savage fury: each realm it names",
        "a realm's garrison's monsters are driven to savage fury: each realm it names but its actor",
      ],
      'dominion-of-the-pits': [
        "the attacker's host fights in its dominion of the pits: its first target",
        "a side's host fights in its dominion of the pits: each realm it names",
        "a realm's garrison fights in its dominion of the pits: each realm it names but its actor",
      ],
      'home-of-the-wild': [
        "the attacker's host fights in its home of the wild: its first target",
        "a side's host fights in its home of the wild: each realm it names",
        "a realm's garrison fights in its home of the wild: each realm it names but its actor",
      ],
      'favour-of-the-old-gods': [
        "the attacker's host fights with the favour of the old gods: its first target",
        "a side's host fights with the favour of the old gods: each realm it names",
        "a realm's garrison fights with the favour of the old gods: each realm it names but its actor",
      ],
      'ground-of-the-old-gods': [
        "the attacker's host fights on the ground of the old gods: its first target",
        "a side's host fights on the ground of the old gods: each realm it names",
        "a realm's garrison fights on the ground of the old gods: each realm it names but its actor",
      ],
      'the-beasts-are-yours': [
        "the attacker's host wins the beasts over: its first target",
        "a side's host wins the beasts over: each realm it names",
      ],
      'tribute-of-fear': ['a realm takes its tribute of fear: its actor'],
      'the-dead-fear-nothing': ["a side's dead fear nothing: each realm it names"],
      'open-ranks': ["a side's humanoid companies fight in open ranks: each realm it names"],
      'grave-goods': ['a realm takes its grave goods: its actor'],
      'healers-fees': ["a hero's healing earns a fee: its actor"],
      'green-healing': ['Green healing mends a hero in the wood: its actor'],
      'the-rite-of-awakening': ['a hero wakes a ritual site: its actor'],
      'the-rite-of-supplanting': ['a hero supplants a ritual site: its actor'],
      'the-rite-of-the-ley': ['a hero steps along the ley: its actor'],
      lichdom: ['an Undead king rises at a barrow: its actor'],
      'the-soul-is-taken': ["a Divine hero's soul is taken by an Undead realm's hero: its actor"],
      'the-fallen-rise-undead': ['a fallen hero rises to serve the realm: its actor'],
      desecrate: ['holy ground an Undead realm takes is desecrated for good: its actor'],
      'the-barrow-dead': ['the barrow dead stir: its actor'],
      'shield-of-the-realm': [
        "the defender's host defends ground held justly: each realm it names but its actor",
        'the defenders of a province defend ground held justly: each realm it names but its actor',
        'a defender rides out across his realm under the Shield of the Realm: its actor',
      ],
      'fellowship-of-the-table': [
        "the attacker's companions stand beside him: its actor",
        "the defender's companions stand beside him: each realm it names but its actor",
        "a hero's companions carry him off the field: the realm of the hero it names",
        "a hero's companion fights beside him against a lair's guardians: the realm of the hero it names",
        "a hero's companions tend him as he rests: its actor",
      ],
      'the-league-hires-best': ['a hero hires a mercenary band: its actor'],
      'the-bands-come-to-the-league': ['a mercenary band makes for a capital of the League: its actor'],
      condottieri: ["a side's companies hired by the League fight as condottieri: each realm it names"],
      'divine-grace': ['a Divine hero returns to life on the nearest consecrated ground: its actor'],
      'a-pagan-victors-blood-harvest': [
        'the blood harvest claims offerings from the fallen enemy units: each realm it names',
      ],
      terror: [
        'terror radiates from a province after an evil victory: the realm whose Terror it is',
        "an Evil realm's Terror falls where its hero slays a hero: the realm whose Terror it is",
        'terror lingers in a province and its defenders fight demoralised: the realm whose Terror it is',
      ],
      'the-risen-dead-follow-only-the-undead': ['risen dead refuse to follow a commander who is not Undead: its actor'],
      'a-good-realm-and-its-ally-defend-each-others-land': [
        "a defender rides out to his ally's province under attack: its actor",
        "a defender rides in to meet a host raised in his ally's province: its actor",
      ],
      'a-good-realm-and-its-ally-fight-harder-defending-each-others-land': [
        "the defender's host defends its ally's ground: each realm it names but its actor",
      ],
      'a-good-realm-and-its-ally-exchange-gifts-of-friendship': [
        "a realm receives its ally's gifts of friendship: its actor",
      ],
      'a-good-realm-fights-a-just-war-against-the-realm-that-declared-it': [
        "the attacker's host fights a just war: its actor",
        "the defender's host fights a just war: each realm it names but its actor",
      ],
    });
  });
});

describe('each kind of rule', () => {
  test("a line's kind: the defender's zeal for the realm named second, a realm of the alignment only", () => {
    const zeal = aLine({ kind: "the defender's forces fight with fanatical zeal", actor: 1, targets: [1, 0] });
    expect(theUsesOf('zeal-of-a-divine-realm', aTurn({ lines: [zeal, zeal] })), 'Divine zeal').toEqual({ 0: 2 });
    expect(theUsesOf('zeal-of-an-evil-realm', aTurn({ lines: [zeal] })), "the Evil attacker's not counted").toEqual({});
  });
  test("a line's kind, each place: the attacker's savage fury, a blood harvest on either side", () => {
    const fury = aLine({ kind: "the attacker's monsters are driven to savage fury", actor: 1, targets: [1, 0] });
    expect(theUsesOf('savage-fury', aTurn({ lines: [fury] })), 'the Evil attacker').toEqual({ 1: 1 });
    const kind = 'the blood harvest claims offerings from the fallen enemy units';
    const asTheAttacker = aLine({ kind, actor: 5, targets: [5, 1] });
    const asTheDefender = aLine({ kind, actor: 1, targets: [1, 5] });
    expect(theUsesOf('a-pagan-victors-blood-harvest', aTurn({ lines: [asTheAttacker] })), 'attacking').toEqual({
      5: 1,
    });
    expect(theUsesOf('a-pagan-victors-blood-harvest', aTurn({ lines: [asTheDefender] })), 'defending').toEqual({
      5: 1,
    });
  });
  test("Shield of the Realm (B-09b): the Good realm defending, a hero's host or a province's own, never the Good attacker", () => {
    const kinds = [
      "the defender's host defends ground held justly",
      'the defenders of a province defend ground held justly',
    ] as const;
    for (const kind of kinds) {
      const defending = aLine({ kind, actor: 1, targets: [1, 4] });
      expect(theUsesOf('shield-of-the-realm', aTurn({ lines: [defending] })), `${kind}: the Good defender`).toEqual({
        4: 1,
      });
      // a hero of no realm attacks: the line names the defender's realm alone
      const byNoRealm = aLine({ kind, actor: null, targets: [4] });
      expect(theUsesOf('shield-of-the-realm', aTurn({ lines: [byNoRealm] })), `${kind}: no attacking realm`).toEqual({
        4: 1,
      });
    }
    // a Good attacker against another Good realm's ground: only the defender counts (a world with two Good realms)
    const twoGood = { ...WORLD, players: WORLD.players.map((p, seat) => (seat === 3 ? { alignment: 'Good' } : p)) };
    const goodOnGood = aLine({ kind: kinds[0], actor: 3, targets: [3, 4] });
    expect(
      theUsesOf('shield-of-the-realm', aTurn({ before: twoGood, after: twoGood, lines: [goodOnGood] })),
      'the Good defender, not the Good attacker',
    ).toEqual({ 4: 1 });
  });
  test('Fellowship of the Table in a battle (B-09c1): the Good side whose companions stand beside its commander', () => {
    const theAttackers = aLine({ kind: "the attacker's companions stand beside him", actor: 4, targets: [4, 1] });
    const theDefenders = aLine({ kind: "the defender's companions stand beside him", actor: 1, targets: [1, 4] });
    expect(theUsesOf('fellowship-of-the-table', aTurn({ lines: [theAttackers, theDefenders] }))).toEqual({ 4: 2 });
    // a realm of another alignment: no use (a Neutral attacker's line)
    const aNeutrals = aLine({ kind: "the attacker's companions stand beside him", actor: 3, targets: [3, 4] });
    expect(theUsesOf('fellowship-of-the-table', aTurn({ lines: [aNeutrals] }))).toEqual({});
  });
  test('Fellowship of the Table in a duel, a lair and a Rest (B-09c1, R-269 to R-271): the realm whose hero it names', () => {
    const theWorld = {
      ...WORLD,
      characters: [
        ...(WORLD.characters ?? []),
        { id: 15, name: 'Sir Brannoc', player: 4, alive: true, alignment: 'Good', skills: {}, armies: [] },
      ],
    };
    const carried = (heroName: string, actor: number) =>
      aLine({
        kind: "a hero's companions carry him off the field",
        fact: {
          kind: "a hero's companions carry him off the field",
          heroName,
          hitPoints: 1,
          itemNames: [],
          strikerName: null,
        },
        actor,
        targets: [actor, 4],
      });
    // told in a battle whose attacker (its actor) is realm 1: the Good hero's realm, 4
    expect(
      theUsesOf('fellowship-of-the-table', aTurn({ before: theWorld, lines: [carried('Sir Brannoc', 1)] })),
    ).toEqual({ 4: 1 });
    // a hero the world doesn't hold by that name, or one of another creed's realm: no use
    expect(
      theUsesOf(
        'fellowship-of-the-table',
        aTurn({ before: theWorld, lines: [carried('Nobody', 4), carried('Quill', 4)] }),
      ),
    ).toEqual({});
    // at rest (R-271): the resting hero's realm, its actor; another creed's, none
    const tended = (actor: number) =>
      aLine({
        kind: "a hero's companions tend him as he rests",
        fact: { kind: "a hero's companions tend him as he rests", heroName: 'Sir Brannoc', factor: 2 },
        actor,
        targets: [actor],
      });
    expect(theUsesOf('fellowship-of-the-table', aTurn({ lines: [tended(4), tended(3)] }))).toEqual({ 4: 1 });
    // and in a lair (R-270): the searcher's realm
    const beside = aLine({
      kind: "a hero's companion fights beside him against a lair's guardians",
      fact: {
        kind: "a hero's companion fights beside him against a lair's guardians",
        heroName: 'Sir Brannoc',
        companionName: 'Dame Elin',
        theMeleeLevelsMore: 2,
      },
      actor: 4,
      targets: [4],
    });
    expect(theUsesOf('fellowship-of-the-table', aTurn({ before: theWorld, lines: [beside] }))).toEqual({ 4: 1 });
    expect(theUsesOf('fellowship-of-the-table', aTurn({ before: theWorld, lines: [] }))).toEqual({});
  });
  test("Shield of the Realm's ride-out (B-09b, R-264): the Good general's realm, which the line names as its actor", () => {
    const kind = 'a defender rides out across his realm under the Shield of the Realm';
    expect(theUsesOf('shield-of-the-realm', aTurn({ lines: [aLine({ kind, actor: 4, targets: [] })] }))).toEqual({
      4: 1,
    });
  });
  test('Terror: the realm whose Terror it is, as each of its lines names it (B-09f)', () => {
    // realms 1 and 2 both Evil: a battle between them names both, and the mark on the province names neither
    const twoEvil = { ...WORLD, players: WORLD.players.map((p, seat) => (seat === 2 ? { alignment: 'Evil' } : p)) };
    const marked = { ...twoEvil, world: { provinces: [{ owner: 0 }, { owner: 0 }] } };
    const radiates = aLine({
      kind: 'terror radiates from a province after an evil victory',
      fact: {
        kind: 'terror radiates from a province after an evil victory',
        realm: 2,
        realmName: 'Brackmoor',
        provName: 'Ashfen',
        onTheFieldItself: true,
        surroundingLands: ['Thornmere'],
        terrorPctPerStack: 10,
      },
      actor: 1,
      targets: [1, 2],
      provinceId: 1,
    });
    const lingers = aLine({
      kind: 'terror lingers in a province and its defenders fight demoralised',
      fact: {
        kind: 'terror lingers in a province and its defenders fight demoralised',
        realm: 1,
        realmName: 'Grimholt',
        provName: 'Thornmere',
        terrorPct: 10,
        terrorStacks: 1,
      },
      // a battle of Grimholt's ally against a Good realm: the line names no Evil realm
      actor: 4,
      targets: [4, 0],
      provinceId: 1,
    });
    const falls = aLine({
      kind: "an Evil realm's Terror falls where its hero slays a hero",
      fact: {
        kind: "an Evil realm's Terror falls where its hero slays a hero",
        realm: 1,
        realmName: 'Grimholt',
        slayerName: 'Captain Mord',
        heroName: 'Sir Holt',
        provinceName: 'Fernwick',
      },
      actor: 1,
      targets: [1],
      provinceId: 1,
    });
    const uses = (...lines: ALineAsTheCountReadsIt[]) =>
      theUsesOf('terror', aTurn({ before: marked, after: marked, lines }));
    expect(uses(radiates), "the defender won: Brackmoor's Terror, the fact's").toEqual({ 2: 1 });
    expect(uses(lingers), "Grimholt's Terror, felt in a battle it is not in").toEqual({ 1: 1 });
    expect(uses(falls), "Grimholt's hero's slaying").toEqual({ 1: 1 });
  });
  test('divine grace at the return only', () => {
    const death = aLine({ kind: 'a fallen Divine monarch will rise again on holy ground', actor: 0, targets: [0] });
    const back = aLine({
      kind: 'a Divine hero returns to life on the nearest consecrated ground',
      actor: 0,
      targets: [0],
    });
    expect(theUsesOf('divine-grace', aTurn({ lines: [death, back] })), 'a king, once').toEqual({ 0: 1 });
  });
  test('an order that takes effect: each line it writes when it does, for the realm of its actor, of the alignment', () => {
    const consecrates = (actor: number, provinceName: string) =>
      aLine({
        kind: 'a hero consecrates a province',
        fact: { kind: 'a hero consecrates a province', heroName: 'Aldric', provinceName, consecrated: 2, cost: 5 },
        actor,
        targets: [actor],
      });
    expect(
      theUsesOf('consecrate', aTurn({ lines: [consecrates(0, 'Thornmere'), consecrates(0, 'Ashfen')] })),
      'a Divine realm consecrates twice',
    ).toEqual({ 0: 2 });
    expect(theUsesOf('consecrate', aTurn({ lines: [consecrates(1, 'Thornmere')] })), 'an Evil realm: none').toEqual({});
  });
  test("an order that takes effect: a hire's two lines (the king's and the hired hero's own) are one use", () => {
    const hires = (heroName: string) =>
      aLine({
        kind: "a wandering hero accepts the realm's terms by courier",
        fact: {
          kind: "a wandering hero accepts the realm's terms by courier",
          heroName,
          race: 'Human',
          alignment: 'Neutral',
          provinceName: 'Thornmere',
          realmName: 'Greyhold',
          wage: 20,
          wageATurn: 20,
          seasonName: 'Summer',
        },
        actor: 3,
        targets: [3],
      });
    expect(
      theUsesOf('broker', aTurn({ lines: [hires('Wenna'), hires('Wenna'), hires('Corran'), hires('Corran')] })),
      'two heroes hired, each line twice',
    ).toEqual({ 3: 2 });
  });
  test('a fact: the realm that declares war without warning, and the gold a tax line names', () => {
    const war = aLine({
      kind: 'an Evil or Undead realm declares war without warning',
      fact: {
        kind: 'an Evil or Undead realm declares war without warning',
        declarer: { realmName: 'Ashmarch', seat: 2 },
        foe: { realmName: 'Brightvale', seat: 0 },
        undead: true,
      },
      targets: [2, 0],
    });
    expect(theUsesOf('war-without-warning-of-an-undead-realm', aTurn({ lines: [war] })), 'the declarer').toEqual({
      2: 1,
    });
    expect(theUsesOf('war-without-warning-of-an-evil-realm', aTurn({ lines: [war] })), 'not Evil').toEqual({});
    const tax = (neutralTrade: number) =>
      aLine({
        kind: 'a realm collects its taxes',
        fact: {
          kind: 'a realm collects its taxes',
          realmName: 'Greywater',
          collected: 12,
          taxationRecords: 0,
          merchantsLedger: 0,
          neutralTrade,
          embargo: 0,
          guildsInterest: 0,
          consecratedGround: 0,
          titlePerks: [],
          thiefNetwork: 0,
        },
        actor: 3,
        targets: [3],
      });
    expect(theUsesOf('neutral-trade', aTurn({ lines: [tax(2), tax(0)] })), 'a turn with trade').toEqual({ 3: 1 });
    // Blessed levies: each recruit order that musters a company as a Veteran on consecrated ground
    const recruit = (blessedLevies: number) =>
      aLine({
        kind: 'a hero recruits companies',
        fact: {
          kind: 'a hero recruits companies',
          heroName: 'Osric',
          recruited: [{ count: 1, type: 'Shieldwall Levies' }],
          provinceName: 'Thornmere',
          destination: null,
          autoGarrisoned: 0,
          blessedLevies,
          cost: 2,
          treasury: 18,
          blocked: [],
        },
        actor: 0,
        targets: [0],
      });
    expect(theUsesOf('blessed-levies', aTurn({ lines: [recruit(1), recruit(0)] })), 'one blessed muster').toEqual({
      0: 1,
    });
  });
  test("a fact by the hero's own alignment: an Undead hero of an Evil realm in a duel", () => {
    const duel = aLine({
      kind: 'a personal duel before the battle begins',
      fact: { kind: 'a personal duel before the battle begins', challengerName: 'Morvane', challengedName: 'Aldric' },
      actor: 1,
      targets: [1, 0],
      charIds: [11, 10, 12],
    });
    expect(theUsesOf('an-undead-hero-is-undead-in-personal-combat', aTurn({ lines: [duel] })), 'realm 1').toEqual({
      1: 1,
    });
  });
  test('the state (R-276): each ally whose sight a realm shares as the turn ends, of a realm both are at war with and have met', () => {
    const met = (...r: number[]) => ({ _encountered: r });
    const after = {
      ...WORLD,
      players: WORLD.players.map((p, i) =>
        i === 4 ? { ...p, ...met(1, 2, 5) } : i === 5 ? { ...p, ...met(1, 4) } : i === 3 ? { ...p, ...met(1) } : p,
      ),
      relations: { '4-5': 'allied', '1-4': 'enemy', '1-5': 'enemy', '2-4': 'enemy', '2-5': 'enemy', '1-3': 'enemy' },
    };
    // the Good realm 4 and its ally 5 share their sight of the Evil realm 1 (realm 5 never met the Undead realm 2): the
    // Good realm's use alone counts (the realms of its alignment); the Neutral realm 3 has no ally
    expect(theUsesOf('a-good-realm-and-its-ally-share-their-sight-of-a-common-enemy', aTurn({ after }))).toEqual({
      4: 1,
    });
    expect(
      theUsesOf('a-good-realm-and-its-ally-share-their-sight-of-a-common-enemy', aTurn({})),
      'no alliance',
    ).toEqual({});
  });
  test("the state (R-384): each grave of a hero who served the realm when he died, as the turn ends (its ancestors' watch)", () => {
    const graves = { heroGraveyard: [{ player: 5 }, { player: 5 }, { player: 1 }, { player: null }] };
    expect(theUsesOf('the-ancestors-watch', aTurn({ after: { ...WORLD, ...graves } }))).toEqual({ 5: 2 });
    expect(theUsesOf('the-ancestors-watch', aTurn({})), 'no graves').toEqual({});
  });
  test('the state (R-385): each Explore by a hero of the realm whose trained Explorer the creed raises (1 to 4)', () => {
    const anExplore = (heroName: string) => ({
      kind: 'a hero explores a province and finds no new site' as const,
      fact: {
        kind: 'a hero explores a province and finds no new site' as const,
        heroName,
        provinceName: 'Cragmaw',
        gain: 20,
        explored: 40,
      },
      actor: 5,
      targets: [],
      charIds: null,
    });
    const before = {
      ...WORLD,
      characters: [
        { id: 20, name: 'Odo', player: 5, alive: true, alignment: 'Pagan', skills: { explorer: 2 }, armies: [] },
        { id: 21, name: 'Wenna', player: 5, alive: true, alignment: 'Pagan', skills: { explorer: 5 }, armies: [] },
        { id: 22, name: 'Brannoc', player: 5, alive: true, alignment: 'Pagan', skills: {}, armies: [] },
      ],
    };
    const lines = ['Odo', 'Odo', 'Wenna', 'Brannoc'].map(anExplore);
    // Odo's two count; Wenna's Explorer 5 counts 5 either way; Brannoc has no trained level
    expect(theUsesOf('pagan-alignment-skill', aTurn({ before, lines }))).toEqual({ 5: 2 });
  });
  test('the state (B-09l): each rise in Spy or Thief of a hero of the realm, in the field or by an unmentored Practice', () => {
    const aRise = (actor: number, skill: string) =>
      aLine({
        kind: "a hero's skill rises through experience",
        fact: {
          kind: "a hero's skill rises through experience",
          heroName: 'Wick',
          skill,
          level: 2,
          duelWith: null,
          provinceName: null,
          skillInPlay: null,
          maxHpRise: 0,
          maxHpFrom: [],
          maxHp: 15,
        },
        actor,
        targets: [actor],
      });
    const aPractice = (skill: string, mentored: boolean) =>
      aLine({
        kind: 'a hero practises a skill and improves',
        fact: {
          kind: 'a hero practises a skill and improves',
          heroName: 'Wick',
          skill,
          level: 2,
          skillInPlay: null,
          mentored,
          chance: 20,
          roll: 5,
          theChance: { kind: 'a hero practises alone', baseChance: 20, level: 1, discoveries: [] },
          earlierFailures: 0,
          perseverance: 1,
          quickLearner: false,
          theGuilds: 2,
          belowCertain: true,
          pupils: [],
          maxHpRise: 0,
          maxHpFrom: [],
          maxHp: 15,
        },
        actor: 3,
        targets: [3],
      });
    const lines = [
      aRise(3, 'spy'),
      aRise(3, 'thief'),
      aRise(3, 'melee'),
      aPractice('spy', false),
      aPractice('thief', true),
    ];
    // Neutral realm 3: two rises in the field and one practice count; Melee and the mentored practice don't
    expect(theUsesOf('guilds', aTurn({ lines }))).toEqual({ 3: 3 });
  });
  test('the state (B-09k): each Research roll by a hero of the realm whose trained Sage the creed raises (1 to 4)', () => {
    const aRoll = (heroId: number) => ({
      kind: "a Sage's discovery roll" as const,
      fact: {
        kind: "a Sage's discovery roll" as const,
        field: '',
        chance: 15,
        sageLevel: 3,
        earlierFailures: 0,
        perseverance: 1,
        roll: 55,
      },
      actor: 3,
      targets: [3],
      // as emit writes it: the hero whose order is resolving is the line's own hero, and it names no other
      charId: heroId,
      charIds: null,
    });
    const before = {
      ...WORLD,
      characters: [
        { id: 30, name: 'Quill', player: 3, alive: true, alignment: 'Neutral', skills: { sage: 2 }, armies: [] },
        { id: 31, name: 'Dunne', player: 3, alive: true, alignment: 'Neutral', skills: { sage: 5 }, armies: [] },
        { id: 32, name: 'Wenna', player: 3, alive: true, alignment: 'Neutral', skills: {}, armies: [] },
      ],
    };
    const lines = [30, 30, 31, 32].map(aRoll);
    // Quill's two count; Dunne's Sage 5 counts 5 either way; Wenna has no trained level
    expect(theUsesOf('neutral-alignment-skill', aTurn({ before, lines }))).toEqual({ 3: 2 });
  });
  test("by a line's kind, for a realm of any alignment (B-31's sweep): the risen dead refuse a hand-over to a living comrade", () => {
    const aRefusal = (actor: number) =>
      aLine({
        kind: 'risen dead refuse to follow a commander who is not Undead',
        fact: { kind: 'risen dead refuse to follow a commander who is not Undead', units: [] },
        actor,
        targets: [actor],
      });
    // the hero who hands them over is of an Evil realm (1) and a Neutral one (3): only a realm that isn't Undead meets
    // it, since every comrade of an Undead realm serves an Undead realm; the risen dead its heroes lead are no use
    const turn = aTurn({ lines: [aRefusal(1), aRefusal(1), aRefusal(3)] });
    expect(theUsesOf('the-risen-dead-follow-only-the-undead', turn), 'each refusal, by its realm').toEqual({
      1: 2,
      3: 1,
    });
    expect(theUsesOf('the-risen-dead-follow-only-the-undead', aTurn({})), 'no refusal, no use').toEqual({});
  });
  test("by a fact: a Good realm's commander whose Tactical a battle between heroes counts a level higher", () => {
    const before: TheWorldAsTheCountReadsIt = {
      ...WORLD,
      characters: [
        ...(WORLD.characters ?? []),
        { id: 15, name: 'Wren', player: 4, alive: true, alignment: 'Divine', skills: { tactical: 2 }, armies: [] },
        { id: 16, name: 'Bram', player: 4, alive: true, alignment: 'Good', skills: { tactical: 0 }, armies: [] },
        { id: 17, name: 'Tamsin', player: 4, alive: true, alignment: 'Good', skills: { tactical: 5 }, armies: [] },
        { id: 18, name: 'Osric', player: 3, alive: true, alignment: 'Good', skills: { tactical: 4 }, armies: [] },
      ],
    };
    const aForce = (heroName: string, tacticalLevel: number | null) =>
      aLine({
        kind: 'a force drawn up for battle',
        fact: {
          kind: 'a force drawn up for battle',
          theForce: { kind: 'a hero, with the realm he serves', heroName, servesARealm: true, realmName: 'Ashford' },
          fallenCommandersName: null,
          color: null,
          neutral: false,
          guard: false,
          role: 'attacker',
          howItComesOn: { itsVerbs: 'an attack', verbIndex: 0, provName: 'Thornmere', armyStrength: 40, tacticalLevel },
          armies: [],
        },
      });
    const lines = [aForce('Wren', 3), aForce('Bram', 0), aForce('Tamsin', 5), aForce('Osric', 4), aForce('Wren', null)];
    expect(theUsesOf('good-alignment-skill', aTurn({ before, lines })), "Wren's one battle").toEqual({ 4: 1 });
  });
  test("by a fact (B-09d): a Divine realm's caster whose White a Bless's ward counts a level higher", () => {
    const before: TheWorldAsTheCountReadsIt = {
      ...WORLD,
      characters: [
        ...(WORLD.characters ?? []),
        { id: 15, name: 'Wren', player: 0, alive: true, alignment: 'Good', skills: { white: 2 }, armies: [] },
        { id: 16, name: 'Bram', player: 0, alive: true, alignment: 'Divine', skills: { white: 0 }, armies: [] },
        { id: 17, name: 'Tamsin', player: 0, alive: true, alignment: 'Divine', skills: { white: 5 }, armies: [] },
        { id: 18, name: 'Osric', player: 3, alive: true, alignment: 'Divine', skills: { white: 2 }, armies: [] },
      ],
    };
    const aBless = (heroName: string, actor: number) =>
      aLine({
        kind: 'a province is blessed and warded',
        fact: {
          kind: 'a province is blessed and warded',
          heroName,
          provinceName: 'Ashford',
          blessedMultiplier: 1.6,
          wardChance: 65,
        },
        actor,
        targets: [actor],
      });
    const lines = [aBless('Wren', 0), aBless('Bram', 0), aBless('Tamsin', 0), aBless('Osric', 3)];
    expect(theUsesOf('divine-alignment-skill', aTurn({ before, lines })), "Wren's one Bless").toEqual({ 0: 1 });
  });
  test('by a fact: a Good hero sworn to the Quest whose vow lifts his skills at a lair, or to the Champion against a hero (another vow, or another realm, no use)', () => {
    const before: TheWorldAsTheCountReadsIt = {
      ...WORLD,
      characters: [
        ...(WORLD.characters ?? []),
        { id: 15, name: 'Wren', player: 4, alive: true, alignment: 'Good', skills: { melee: 3 }, armies: [] },
        { id: 16, name: 'Bram', player: 4, alive: true, alignment: 'Good', skills: { melee: 3 }, armies: [] },
        { id: 18, name: 'Osric', player: 3, alive: true, alignment: 'Good', skills: { melee: 3 }, armies: [] },
      ],
    };
    const aLift = (heroName: string, theVow: 'quest' | 'champion') =>
      aLine({
        kind: "a sworn hero's vow lifts his skills for the fight",
        fact: {
          kind: "a sworn hero's vow lifts his skills for the fight",
          heroName,
          theVow,
          theMeleeLevelsMore: 2,
          theArcheryLevelsMore: 2,
        },
      });
    const lines = [aLift('Wren', 'quest'), aLift('Bram', 'champion'), aLift('Osric', 'quest')];
    expect(theUsesOf('the-vow-of-the-quest', aTurn({ before, lines })), "Wren's one lair").toEqual({ 4: 1 });
    // the same line for the Champion: Bram's one fight with another hero
    expect(theUsesOf('the-vow-of-the-champion', aTurn({ before, lines })), "Bram's one fight").toEqual({ 4: 1 });
  });
  test("by a fact: each hero a fight's opening fills with holy wrath (B-09e): his realm, found by his name; a realm of another creed's, none", () => {
    const before: TheWorldAsTheCountReadsIt = {
      ...WORLD,
      characters: [
        ...(WORLD.characters ?? []),
        { id: 15, name: 'Wren', player: 3, alive: true, alignment: 'Divine', skills: {}, armies: [] },
      ],
    };
    const aWrath = (heroName: string) =>
      aLine({
        kind: 'holy wrath fills a hero for the fight',
        fact: {
          kind: 'holy wrath fills a hero for the fight',
          heroName,
          foeName: 'Morvane',
          theMeleeLevelsMore: 2,
          theShareOfHarmMore: 25,
        },
      });
    const lines = [aWrath('Aldric'), aWrath('Aldric'), aWrath('Wren')];
    expect(
      theUsesOf('holy-wrath', aTurn({ before, lines })),
      "Aldric's two fights; Wren serves a Neutral realm",
    ).toEqual({
      0: 2,
    });
  });
  test('by a fact: a Good commander sworn to the Banner whose host it strengthens attacking (another vow, no use)', () => {
    const before: TheWorldAsTheCountReadsIt = {
      ...WORLD,
      characters: [
        ...(WORLD.characters ?? []),
        { id: 15, name: 'Wren', player: 4, alive: true, alignment: 'Good', skills: {}, armies: [] },
        { id: 16, name: 'Bram', player: 4, alive: true, alignment: 'Good', skills: {}, armies: [] },
      ],
    };
    const aCharge = (heroName: string, theVow: 'banner' | 'quest') =>
      aLine({
        kind: "a sworn commander's vow carries his host into land not his realm's",
        fact: {
          kind: "a sworn commander's vow carries his host into land not his realm's",
          atkName: { heroName, leaderless: false },
          theVow,
          theFactor: 1.5,
        },
      });
    const lines = [aCharge('Wren', 'banner'), aCharge('Bram', 'quest')];
    expect(theUsesOf('the-vow-of-the-banner', aTurn({ before, lines })), "Wren's one battle").toEqual({ 4: 1 });
  });
  test("by a fact: each wounded friend a hero sworn to Mercy tends at the turn's end, for the healer's realm (B-09b, item 10)", () => {
    const before: TheWorldAsTheCountReadsIt = {
      ...WORLD,
      characters: [
        ...(WORLD.characters ?? []),
        { id: 15, name: 'Wren', player: 4, alive: true, alignment: 'Good', skills: {}, armies: [] },
        { id: 16, name: 'Bram', player: 3, alive: true, alignment: 'Good', skills: {}, armies: [] },
      ],
    };
    const aTending = (healerName: string, healedName: string) =>
      aLine({
        kind: "a sworn hero's vow tends a friend's wounds",
        fact: {
          kind: "a sworn hero's vow tends a friend's wounds",
          healerName,
          healedName,
          vow: 'mercy',
          healsHimself: healerName === healedName,
          hpGained: 5,
          hp: 15,
          maxHp: 20,
        },
      });
    const lines = [aTending('Wren', 'Wren'), aTending('Wren', 'Bram')];
    // Wren of realm 4 tends herself and Bram of an allied realm: two uses, both her realm's
    expect(theUsesOf('the-vow-of-mercy', aTurn({ before, lines })), "Wren's two friends").toEqual({ 4: 2 });
  });
  test('by a fact: each spell cast by a hero sworn to the Lore in a school he has a level in (another vow, or a school he has none in, no use; B-09b, item 11)', () => {
    const before: TheWorldAsTheCountReadsIt = {
      ...WORLD,
      characters: [
        ...(WORLD.characters ?? []),
        {
          id: 15,
          name: 'Wren',
          player: 4,
          alive: true,
          alignment: 'Good',
          skills: { white: 2 },
          armies: [],
          vow: 'lore',
        },
        {
          id: 16,
          name: 'Bram',
          player: 4,
          alive: true,
          alignment: 'Good',
          skills: { white: 2 },
          armies: [],
          vow: 'quest',
        },
      ],
    };
    const aCast = (heroName: string, trainedLevel: number) =>
      aLine({
        kind: "a spell's cast is rolled",
        fact: {
          kind: "a spell's cast is rolled",
          heroName,
          spellName: 'Heal',
          school: 'white',
          spellLevel: 3,
          trainedLevel,
          byAnItem: false,
          raisedByHisRealmsAlignment: null,
          chance: 60,
          roll: 20,
        },
      });
    const lines = [aCast('Wren', 2), aCast('Wren', 0), aCast('Bram', 2)];
    expect(theUsesOf('the-vow-of-the-lore', aTurn({ before, lines })), "Wren's one cast").toEqual({ 4: 1 });
  });
  test('by a fact: each unpaid hero of a Good realm who stays in its service, for his realm (B-09b, item 12)', () => {
    const aStay = (heroName: string, actor: number) =>
      aLine({
        kind: 'a hero of a loyal heart stays unpaid',
        actor,
        fact: { kind: 'a hero of a loyal heart stays unpaid', heroName, realmName: 'Realm' },
      });
    expect(theUsesOf('loyal-hearts', aTurn({ lines: [aStay('Wren', 4), aStay('Bram', 4)] })), 'two stay').toEqual({
      4: 2,
    });
  });
  test("by a fact: the Victor's Choice taken by the winning side's Good realm; Mercy on a company not taken is no use", () => {
    const aChoice = (
      theVictorsSide: 'the attacker' | 'the defender',
      theChoice: Extract<
        NonNullable<ALineAsTheCountReadsIt['fact']>,
        { kind: "the victor's choice after the battle" }
      >['theChoice'],
    ) =>
      aLine({
        kind: "the victor's choice after the battle",
        targets: theVictorsSide === 'the attacker' ? [4, 1] : [1, 4],
        fact: { kind: "the victor's choice after the battle", victorName: 'Bram', theVictorsSide, theChoice },
      });
    const parole = { kind: 'the beaten companies are granted parole', companies: 2, gold: 6 } as const;
    const tended = {
      kind: 'his best fallen company is tended',
      unitName: 'the Red Hand',
      unitType: 'Men-at-Arms',
      qualityAfter: 'Average',
    } as const;
    const mercy = (whatBecomesOfIt: 'it joins him' | 'his realm cannot pay') =>
      ({
        kind: 'the best beaten company is shown mercy',
        whatBecomesOfIt,
        unitName: 'the White Shields',
        unitType: 'Shieldwall Levies',
        quality: 'Green',
        gold: 1,
      }) as const;
    const lines = [
      aChoice('the attacker', parole),
      aChoice('the defender', tended),
      aChoice('the attacker', mercy('it joins him')),
      aChoice('the attacker', mercy('his realm cannot pay')),
    ];
    expect(
      theUsesOf('the-victors-choice', aTurn({ lines })),
      "three choices that took effect, the Good realm's",
    ).toEqual({
      4: 3,
    });
  });
  test('the set-up: once for each realm of its alignment at the making, and never in a turn', () => {
    const uses = noUsesYet();
    countTheSetUp(WORLD, uses);
    expect(uses.get('one-undead-realm-a-game'), 'the Undead realm').toEqual({ 2: 1 });
    expect(uses.get('a-druidic-king-starts-with-druid'), 'no Druidic realm').toEqual({});
    expect(uses.get('consecrate'), 'an order is not counted at the making').toEqual({});
    expect(theUsesOf('one-undead-realm-a-game', aTurn({})), 'not in a turn').toEqual({});
  });
});

// Each refusal of each order the count reads (A14, a maintainer, 29 November: only an order that takes effect is a
// use), its fact as the engine writes it, beside a line of the same order taking effect: the refusal counts for none,
// the order taking effect once.
const A_REALM_OF_EACH_ORDER = {
  consecrate: 0,
  broker: 3,
  'perform-rite': 5,
  'swear-a-vow': 4,
  'lend-the-kings-arm': 4,
} as const;
type AnOrdersKey = keyof typeof A_REALM_OF_EACH_ORDER;
const EACH_ORDER_TAKING_EFFECT: Readonly<Record<AnOrdersKey, LineFact>> = {
  consecrate: {
    kind: 'a hero consecrates a province',
    heroName: 'Aldric',
    provinceName: 'Thornmere',
    consecrated: 2,
    cost: 5,
  },
  broker: { kind: 'the brokers buy word from a province', heroName: 'Corran', provinceName: 'Thornmere' },
  'perform-rite': {
    kind: 'a hero makes a Blood Offering',
    heroName: 'Hrolf',
    siteName: 'the Old Stones',
    offered: ['Grey Spears'],
    count: 1,
    empowered: [{ name: 'Red Axes', quality: 'Veteran' }],
  },
  'swear-a-vow': { kind: 'a hero swears a vow', heroName: 'Aldwyn', vow: 'quest', provinceName: 'Thornmere' },
  'lend-the-kings-arm': {
    kind: 'the king lends a hero his arm',
    heroName: 'Aldwyn',
    otherName: 'Bertram',
    skill: 'tactical',
    level: 4,
  },
};
const EACH_REFUSAL: readonly (readonly [AnOrdersKey, LineFact])[] = [
  ['consecrate', { kind: 'the gods answer a consecration only from a Divine crown', heroName: 'Aldric' }],
  ['consecrate', { kind: 'only a province of the realm can be consecrated', heroName: 'Aldric' }],
  ['consecrate', { kind: 'the capital is where holy ground begins', heroName: 'Aldric', provinceName: 'Thornmere' }],
  ['consecrate', { kind: 'blighted land is never made holy', heroName: 'Aldric', provinceName: 'Thornmere' }],
  ['consecrate', { kind: 'desecrated land is never made holy again', heroName: 'Aldric', provinceName: 'Thornmere' }],
  ['consecrate', { kind: 'the province is already consecrated', provinceName: 'Thornmere' }],
  [
    'consecrate',
    { kind: 'holy ground grows only beside the capital or holy ground', heroName: 'Aldric', provinceName: 'Thornmere' },
  ],
  ['consecrate', { kind: 'consecration flows from the White arts', heroName: 'Aldric', theLeast: 2 }],
  ['consecrate', { kind: 'the treasury cannot pay for a consecration', heroName: 'Aldric', cost: 5 }],
  ['broker', { kind: 'only a Neutral crown keeps brokers', heroName: 'Corran' }],
  ['broker', { kind: "only the king commands the realm's brokers", heroName: 'Corran' }],
  [
    'broker',
    {
      kind: "the king has already given a king's order of this kind this turn",
      heroName: 'Corran',
      orderName: 'Broker',
    },
  ],
  ['broker', { kind: 'the brokers find no such hero within reach', heroName: 'Corran' }],
  ['broker', { kind: 'a hero just released from service hears no offers this turn', heroName: 'Wenna' }],
  ['broker', { kind: 'a king cannot afford a brokered hero', heroName: 'Corran', wantedName: 'Wenna', wage: 40 }],
  ['broker', { kind: 'the brokers reach only provinces the realm has seen', heroName: 'Corran' }],
  ['broker', { kind: 'the treasury cannot pay for brokered word', heroName: 'Corran' }],
  ['broker', { kind: 'a Broker order names no target', heroName: 'Corran' }],
  ['perform-rite', { kind: 'a hero who does not keep the old faith cannot perform rites', heroName: 'Hrolf' }],
  ['perform-rite', { kind: 'a hero finds no ritual site for a rite', heroName: 'Hrolf', provinceName: 'Ashfen' }],
  [
    'perform-rite',
    {
      kind: 'the ritual site has already answered a rite this turn',
      heroName: 'Hrolf',
      siteName: 'the Old Stones',
      provinceName: 'Ashfen',
    },
  ],
  [
    'perform-rite',
    {
      kind: 'nothing wild answers the Wild Hunt',
      heroName: 'Hrolf',
      siteName: 'the Old Stones',
      provinceName: 'Ashfen',
    },
  ],
  [
    'perform-rite',
    {
      kind: 'no beast answers the Wild Hunt from blighted land',
      heroName: 'Hrolf',
      siteName: 'the Old Stones',
      provinceName: 'Ashfen',
    },
  ],
  ['perform-rite', { kind: 'a hero cannot afford the Wild Hunt offerings', heroName: 'Hrolf', price: 30 }],
  ['perform-rite', { kind: 'a hero makes no Blood Offering', heroName: 'Hrolf' }],
  [
    'perform-rite',
    {
      kind: 'a hero cannot wake a ritual site his realm does not hold',
      heroName: 'Wenna',
      siteName: 'Blood Altar',
      provinceName: 'Elder Howe',
    },
  ],
  [
    'perform-rite',
    {
      kind: 'the ritual site is already woken',
      heroName: 'Wenna',
      siteName: 'Blood Altar',
      provinceName: 'Elder Howe',
    },
  ],
  ['perform-rite', { kind: 'a hero cannot afford the Rite of Awakening', heroName: 'Wenna', price: 5 }],
  ...(
    [
      'a hero cannot supplant a ritual site his realm does not hold',
      'a hero cannot supplant a ritual site that is not woken',
      'the ritual site is already sacred to his realm',
      'a hero cannot supplant a ritual site sacred to an ally',
    ] as const
  ).map(
    (kind) =>
      [
        'perform-rite',
        { kind, heroName: 'Odo', siteName: 'Circle of the Old Gods', provinceName: 'the Grey Ring' },
      ] as const,
  ),
  ['perform-rite', { kind: 'a hero cannot afford the Rite of Supplanting', heroName: 'Odo', price: 5 }],
  [
    'perform-rite',
    {
      kind: 'the ley reaches no usable ritual site there',
      heroName: 'Odo',
      siteName: 'Circle of the Old Gods',
      provinceName: 'the Grey Ring',
    },
  ],
  ...(
    [
      'the rites are not open to a realm with no woken ritual site',
      'a hero cannot perform a rite at a ritual site not woken',
      'a hero cannot perform a rite at a ritual site sacred to a realm not his ally',
      'a hero cannot perform a rite in a province no realm holds',
      'a company of a realm not his ally stands at the ritual site',
    ] as const
  ).map(
    (kind) =>
      [
        'perform-rite',
        { kind, heroName: 'Odo', siteName: 'Circle of the Old Gods', provinceName: 'the Grey Ring' },
      ] as const,
  ),
  ['swear-a-vow', { kind: 'a hero whose realm keeps no vows cannot swear one', heroName: 'Aldwyn' }],
  ['swear-a-vow', { kind: 'a Swear a Vow order names no vow', heroName: 'Aldwyn' }],
  ['swear-a-vow', { kind: 'a hero who has sworn a vow swears no other', heroName: 'Aldwyn', vow: 'mercy' }],
  [
    'swear-a-vow',
    { kind: 'a vow is sworn only in a province of the realm', heroName: 'Aldwyn', provinceName: 'Ashfen' },
  ],
  [
    'swear-a-vow',
    {
      kind: 'another living hero of the realm holds the vow',
      heroName: 'Aldwyn',
      vow: 'banner',
      holderName: 'Bertram',
    },
  ],
  [
    'swear-a-vow',
    { kind: 'a hero who leads companies cannot swear a vow whose bond forbids them', heroName: 'Aldwyn', vow: 'mercy' },
  ],
  ['lend-the-kings-arm', { kind: "only a Good crown lends the king's arm", heroName: 'Aldwyn' }],
  ['lend-the-kings-arm', { kind: 'only the king lends his arm', heroName: 'Bertram' }],
  [
    'lend-the-kings-arm',
    {
      kind: "the king has already given a king's order of this kind this turn",
      heroName: 'Aldwyn',
      orderName: "Lend the King's Arm",
    },
  ],
  ['lend-the-kings-arm', { kind: "a Lend the King's Arm order names no hero", heroName: 'Aldwyn' }],
  ['lend-the-kings-arm', { kind: 'the king cannot lend his arm to himself', heroName: 'Aldwyn' }],
  [
    'lend-the-kings-arm',
    { kind: 'the king lends his arm only to a hero of his realm', heroName: 'Aldwyn', otherName: 'Corran' },
  ],
  [
    'lend-the-kings-arm',
    { kind: 'the king cannot lend his arm to a fallen hero', heroName: 'Aldwyn', otherName: 'Bertram' },
  ],
  ['lend-the-kings-arm', { kind: "a Lend the King's Arm order names no skill", heroName: 'Aldwyn' }],
  [
    'lend-the-kings-arm',
    { kind: 'the king holds no level in the skill to lend', heroName: 'Aldwyn', skill: 'archery' },
  ],
];
const theLineOf = (key: AnOrdersKey, fact: LineFact) =>
  aLine({ kind: fact.kind, fact, actor: A_REALM_OF_EACH_ORDER[key], targets: [A_REALM_OF_EACH_ORDER[key]] });

describe('a refused order is no use (A14)', () => {
  test.for(EACH_REFUSAL.map(([key, refusal]) => [key, refusal.kind, refusal] as const))(
    '%s: "%s" counts for none, and the order taking effect once',
    ([key, , refusal]) => {
      const realm = A_REALM_OF_EACH_ORDER[key];
      const taking = EACH_ORDER_TAKING_EFFECT[key];
      expect(theUsesOf(key, aTurn({ lines: [theLineOf(key, refusal)] })), `${key}: "${refusal.kind}" alone`).toEqual(
        {},
      );
      expect(
        theUsesOf(key, aTurn({ lines: [theLineOf(key, refusal), theLineOf(key, taking)] })),
        `${key}: "${refusal.kind}" beside "${taking.kind}"`,
      ).toEqual({ [realm]: 1 });
    },
  );
  test("each order's refusals, as its rule names them: each read by a case above", () => {
    for (const key of Object.keys(A_REALM_OF_EACH_ORDER).filter((k): k is AnOrdersKey => k in A_REALM_OF_EACH_ORDER)) {
      expect(HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED[key].isRefusedIn, `${key}'s refusals`).toEqual(
        EACH_REFUSAL.filter(([k]) => k === key).map(([, fact]) => fact.kind),
      );
    }
  });
});

describe('what a played turn hands the count (every-realm.ts)', () => {
  test("its worlds, and each line's kind from its fact and the realms it names", () => {
    const fact = {
      kind: 'an Evil or Undead realm declares war without warning',
      declarer: { realmName: 'Ashmarch', seat: 2 },
      foe: { realmName: 'Brightvale', seat: 0 },
      undead: true,
    } as const;
    const turn = theTurnAsTheCountReadsIt({
      before: JSON.stringify(WORLD),
      after: JSON.stringify({ ...WORLD, relations: { '0-2': 'enemy' } }),
      events: [
        { line: { actor: null, targets: [2, 0], charIds: null }, fact },
        { line: { actor: 1, targets: [1], charIds: [11] } },
      ],
    });
    expect(turn.before, 'the world before').toEqual(WORLD);
    expect(turn.after.relations, 'the world after').toEqual({ '0-2': 'enemy' });
    expect(turn.lines, 'the lines').toEqual([
      { kind: fact.kind, fact, actor: null, targets: [2, 0], charIds: null },
      { kind: null, actor: 1, targets: [1], charIds: [11] },
    ]);
    const uses = noUsesYet();
    countATurn(turn, uses);
    expect(uses.get('war-without-warning-of-an-undead-realm'), 'the fact counted').toEqual({ 2: 1 });
  });
  test("a line's province, when it has one", () => {
    const fact = {
      kind: 'terror lingers in a province and its defenders fight demoralised',
      realm: 1,
      realmName: 'Grimholt',
      provName: 'Thornmere',
      terrorPct: 10,
      terrorStacks: 1,
    } as const;
    const turn = theTurnAsTheCountReadsIt({
      before: JSON.stringify({ ...WORLD, world: { provinces: [{ owner: 0 }, { owner: 4 }] } }),
      after: JSON.stringify(WORLD),
      events: [{ line: { actor: 4, targets: [4, 0], charIds: null, provinceId: 1 }, fact }],
    });
    expect(turn.lines, 'the province kept').toEqual([
      { kind: fact.kind, fact, actor: 4, targets: [4, 0], charIds: null, provinceId: 1 },
    ]);
    const uses = noUsesYet();
    countATurn(turn, uses);
    expect(uses.get('terror'), 'the Terror of the realm its fact names').toEqual({ 1: 1 });
  });
  test("a line's own hero (its charId): a Research roll names its Sage there, as emit files the hero whose order is resolving", () => {
    // emit puts the hero whose order is resolving in charId, and leaves charIds (a line's many heroes) null
    const fact = {
      kind: "a Sage's discovery roll",
      field: '',
      chance: 15,
      sageLevel: 3,
      earlierFailures: 0,
      perseverance: 1,
      roll: 55,
    } as const;
    const turn = theTurnAsTheCountReadsIt({
      before: JSON.stringify(WORLD),
      after: JSON.stringify(WORLD),
      events: [{ line: { actor: 3, targets: [3], charId: 13, charIds: null }, fact }],
    });
    const uses = noUsesYet();
    countATurn(turn, uses);
    expect(uses.get('neutral-alignment-skill'), "Quill's Research, his Sage 2 raised").toEqual({ 3: 1 });
  });
});
