// The bots' diplomacy (src/engine/bots/, a stage of resolveTurn), called directly on the engine's
// modules on the middle of a bot world
// (lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts). First the cases
// scenario/bot-diplomacy-in-a-whole-turn plays through a whole turn (lib/bot-diplomacy-cases.ts), here played through
// the function alone, then the grudge's record, the way resolveTurn calls them (the phases between aside); then where
// resolveTurn calls them, and the rivals handed (each bot's, as met when the turn began); then, with the helpers it
// calls stood in (each by a recorder for the test's length, vi.spyOn on its module), what it hands them; then what a
// whole turn can't stage: a declaration from a seat that is not a realm's, a grudge against a seat the game lacks, a
// gap in the realms' list, a bot's rivals missing from the context, realms of no creed and a claim, a game with no turn
// counter. Properties (fast-check): only bots' declarations are written, each a Treat or a war, never toward itself, a
// realm not met when the turn began, a realm that has conceded or has neither king nor land; never war on a foe or a
// Treat to an ally; a Treat to a realm held in a grudge only under a truce; every human realm's war on a bot it has met
// remembered once, by the grudge's record, after the grudges held; under Safe Start nothing at all. Level 1: one
// function, called with the context resolveTurn hands it.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// `botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim`, called directly with the context
// `resolveTurn` hands it, then the grudge's record (the phases between aside): the whole-turn cases through them alone
// (but those about what the phases leave); `resolveTurn` calling it once with its context, between the research choices
// and war without warning, and the grudge's record between the stages after the phases and diplomacy; the rivals it is
// handed each bot realm's as met when the turn began (a copy, made before the merge, kept for the turn; no human
// realm's); with its helpers stood in by recorders (vi.spyOn on each one's module: the calls from other files), what it
// hands them (Safe Start asked of the game and the turn played, first; the relations through the context, creeds,
// strengths and the assessment from the state; a peace offered only by that rival's overture to that bot, last turn);
// then what a whole turn can't stage: a declaration from a seat that is not a realm's whole number, war on a bot seat
// the save lacks, a war found after the merge under Safe Start (no grudge, but once it ends), a gap in the realms'
// list, a bot's rivals missing from the context, the rivals read from the context not the realm's record, realms of no
// creed and a claim, a claim naming no one, a game with no turn counter (a truce dated 0), a truce's date kept and
// renewed, no line written; a game of no realms' or characters' list, a seat's declarations of none, a truce dated 0
// holding. Properties (fast-check): only bots' declarations are written, each a Treat or a war, toward a
// realm met when the turn began that stands in the game, never itself; never war on a foe or a Treat to an ally; a
// Treat to a realm held in a grudge when the bot declared only under a truce; every human realm's war on a bot it has
// met remembered once, after the grudges held; under Safe Start nothing at all. Planted faults: in the PRs that made
// the function and the grudge's record
import fc from 'fast-check';
import { describe, expect, test, vi, type MockInstance } from 'vitest';
import {
  BOT_DIPLOMACY,
  BOT_DIPLOMACY_CASES,
  LANDS,
  THE_GRUDGES_RECORD,
  beaten,
  claim,
  conceded,
  creed,
  crownless,
  directCase,
  grudge,
  landless,
  overtureLastTurn,
  ready,
  realm,
  relate,
  safeStart,
  stageCase,
  truce,
  aggressive,
  type BotDiplomacyCase,
  type Declarations,
  type Staged,
} from '../lib/bot-diplomacy-cases.ts';
import { rows } from '../lib/before-the-first-phase-cases.ts';
import {
  board,
  botWorld,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  withCaseDice,
  type Board,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { theNewestWeightsCounted } from '../lib/the-newest-weights-of-the-bots-each-name-read-counted.ts';
import type { TheInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { timeLimitForPropertyRuns } from '../lib/time-limits.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
type Fn = (...a: unknown[]) => unknown;
type Raw = Record<string, unknown>;
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
/** The inputs a property tries: `runs` of them, ten times as many in the nightly's KC_FULL run. */
const theRuns = (runs: number): number => (process.env['KC_FULL'] === '1' ? runs * 10 : runs);
/** What each input may take: a world staged and played on the engine's modules. */
const MS_AN_INPUT = 50;
// (the engine's own modules, fresh with it; each function named, so knip sees which exports are read)
const theSetUp =
  await import('../../src/engine/turn/set-up-the-turns-start-repairs-and-the-merge-of-the-realms-orders.ts');
const beforeTheFirstPhase =
  await import('../../src/engine/turn/before-the-first-phase-war-without-warning-research-choices-messages-move-pools-and-default-defend.ts');
const thePhaseStages =
  await import('../../src/engine/turn/phase-stages-start-intents-and-reactions-orders-in-two-tiers-and-end.ts');
const afterThePhases =
  await import('../../src/engine/turn/after-the-phases-stand-offs-the-dead-graves-couriers-mass-healing-cowards-and-location-names.ts');
const diplomacyAndVictory =
  await import('../../src/engine/turn/diplomacy-resolution-and-victory-the-reckoning-elimination-concession-and-the-announcement.ts');
const theBotsDiplomacy =
  await import('../../src/engine/bots/bot-diplomacy-treats-and-wars-by-alignment-the-grudge-and-a-reckoning-claim.ts');
const theArmyTables = await import('../../src/engine/army-tables.ts');
const theBotsIntel = await import('../../src/engine/bots/intel.ts');
const theRelations = await import('../../src/engine/realms/relations-and-captures.ts');
const theBotsWar = await import('../../src/engine/bots/war.ts');
const theSeats =
  await import('../../src/engine/bots/the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts');
const botDiplomacy = (tc: unknown) => {
  (theBotsDiplomacy.botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim as (t: unknown) => void)(tc);
};
/** The bots' declarations, then the grudge's record, as resolveTurn calls them. */
const theBotsDeclareThenRememberTheGrudges = (tc: unknown) => {
  botDiplomacy(tc);
  (theBotsDiplomacy.theBotsRememberEachHumanRealmsWarOnThemOnceTheyHaveDeclared as (t: unknown) => void)(tc);
};
const json = (v: unknown): unknown => JSON.parse(JSON.stringify(v ?? null));

const NOTHING: BotDiplomacyCase = {
  name: 'nothing staged',
  stage: () => ({ bots: [] }),
  check: () => ({ got: {}, want: {} }),
};
/** A board staged as every case is (`stageCase`), staged further by `more`, and readied for the function. */
/** The world the case in hand staged: a computer realm's input whose realm is this world's stands for it. */
let theWorldStaged: { readonly players?: readonly unknown[] } | undefined;
const fresh = (more: (b: Board) => Staged) => {
  const b = board(engine, world, 0);
  const s = stageCase(b, { ...NOTHING, stage: more });
  const tc = ready(b, s);
  theWorldStaged = b.G;
  return { b, tc, s };
};
const declarations = (tc: Raw) => json(tc['diploDeclarations']) as Declarations;

/** The cases a direct call can stage, by part (those that read what the phases leave, before diplomacy is resolved,
 *  need a turn). */
const DIRECT_CASES = BOT_DIPLOMACY_CASES.map(
  ([part, cases]) => [part, cases.filter((c) => !c.wholeTurnOnly)] as const,
).filter(([, cases]) => cases.length > 0);
describe.each(DIRECT_CASES)('%s, the function called directly', (_, cases) => {
  test.each(cases.map((c) => [c.name, c] as const))('%s', (_name, c) => {
    const b = board(engine, world, 0);
    const s = stageCase(b, c);
    const { got, want } = c.check(directCase(b, c, s), s);
    expect(got).toEqual(want);
  });
});

// ── Each bot realm's seat: the diplomacy weighs each realm with the weights its seat plays ─────────────
test('realm 1 seated on counted weights: its diplomacy reads them; the diplomacy of realms 0 and 2 never does', () => {
  const theReadsWhenTheBotsAre = (bots: number[]) => {
    const { reads, seat } = theNewestWeightsCounted(theSeats);
    const c: BotDiplomacyCase = {
      name: 'every realm weighed, none stood in',
      stage: (bb) => {
        relate(bb, {});
        creed(bb, 2, 'Druidic');
        return { bots };
      },
      check: () => ({ got: {}, want: {} }),
    };
    const b = board(engine, world, 0);
    const s = stageCase(b, c);
    theSeats.whileTheseSeatsArePlayed(new Map([[1, seat]]), () => directCase(b, c, s));
    return reads.count;
  };
  expect(theReadsWhenTheBotsAre([0, 2]), 'reads of realm 1’s seat while realms 0 and 2 weigh their rivals').toBe(0);
  expect(theReadsWhenTheBotsAre([1]), 'reads of realm 1’s seat while realm 1 weighs its rivals').toBeGreaterThan(0);
});

// ── Where resolveTurn calls it, and what it is handed ────────────────────────────────────────────────────────────
interface Call {
  fn: string;
  args: unknown[];
}
const FIRST = 'relationsReadyAndLastTurnsResearchChoicesSettledWithTheBotsOwnPicks';
const WAR_WITHOUT_WARNING = 'warWithoutWarningTitlesHeldSafeStartAndStaleOrderLinesGmRemovalsAndMessages';
const AFTER_THE_PHASES = 'afterThePhasesStandOffsTheDeadGravesCouriersMassHealingCowardsAndLocationNames';
const DIPLOMACY = 'diplomacyResolutionOverturesPeaceAlliancesWarAndWarFrontWarnings';
const MERGE = 'mergeTheRealmsSubmittedOrdersDeclarationsMessagesAndEncounterPlans';
const FIRST_PHASE = 'startPhaseHealingSnapshotsAndStalledBattles';
/** A call's arguments as recorded and as a stand-in reads them: a computer realm's input as the state it
 *  stands for and its seat, the two it takes the place of. It stands for the staged world when its realm is that
 *  world's own record; else it is recorded as itself. */
const asRecorded = (args: readonly unknown[]): unknown[] => {
  const [first, ...rest] = args;
  if (!(typeof first === 'object' && first !== null && 'seat' in first && 'door' in first)) return [...args];
  const input = first as TheInputAComputerRealmPlansFrom;
  const itsWorld = input.realm() === theWorldStaged?.players?.[input.seat] ? theWorldStaged : input;
  return [itsWorld, input.seat, ...rest];
};
/** Stands `spy` in for `original` by a recorder that notes each call into `calls`, then does what `instead` does or,
 *  with none, makes the call. */
function recordEachCall<A extends unknown[], R>(
  name: string,
  original: (...a: A) => R,
  spy: MockInstance<(...a: A) => R>,
  calls: Call[],
  instead: Fn | undefined,
) {
  return spy.mockImplementation((...args: A) => {
    calls.push({ fn: name, args: asRecorded(args) });
    return instead ? (instead(...asRecorded(args)) as R) : original(...args);
  });
}
/** Each function a test here stands in, by vi.spyOn on the module that exports it: resolveTurn calls the stages, and
 *  the bots' diplomacy its helpers, each from another file, so the stand-in reaches those calls (docs/traps.md). */
const THE_FUNCTIONS_STOOD_IN = {
  [MERGE]: (calls: Call[], instead?: Fn) =>
    recordEachCall(
      MERGE,
      theSetUp.mergeTheRealmsSubmittedOrdersDeclarationsMessagesAndEncounterPlans,
      vi.spyOn(theSetUp, 'mergeTheRealmsSubmittedOrdersDeclarationsMessagesAndEncounterPlans'),
      calls,
      instead,
    ),
  [FIRST]: (calls: Call[], instead?: Fn) =>
    recordEachCall(
      FIRST,
      beforeTheFirstPhase.relationsReadyAndLastTurnsResearchChoicesSettledWithTheBotsOwnPicks,
      vi.spyOn(beforeTheFirstPhase, 'relationsReadyAndLastTurnsResearchChoicesSettledWithTheBotsOwnPicks'),
      calls,
      instead,
    ),
  [BOT_DIPLOMACY]: (calls: Call[], instead?: Fn) =>
    recordEachCall(
      BOT_DIPLOMACY,
      theBotsDiplomacy.botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim,
      vi.spyOn(theBotsDiplomacy, 'botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim'),
      calls,
      instead,
    ),
  [THE_GRUDGES_RECORD]: (calls: Call[], instead?: Fn) =>
    recordEachCall(
      THE_GRUDGES_RECORD,
      theBotsDiplomacy.theBotsRememberEachHumanRealmsWarOnThemOnceTheyHaveDeclared,
      vi.spyOn(theBotsDiplomacy, 'theBotsRememberEachHumanRealmsWarOnThemOnceTheyHaveDeclared'),
      calls,
      instead,
    ),
  [WAR_WITHOUT_WARNING]: (calls: Call[], instead?: Fn) =>
    recordEachCall(
      WAR_WITHOUT_WARNING,
      beforeTheFirstPhase.warWithoutWarningTitlesHeldSafeStartAndStaleOrderLinesGmRemovalsAndMessages,
      vi.spyOn(beforeTheFirstPhase, 'warWithoutWarningTitlesHeldSafeStartAndStaleOrderLinesGmRemovalsAndMessages'),
      calls,
      instead,
    ),
  [FIRST_PHASE]: (calls: Call[], instead?: Fn) =>
    recordEachCall(
      FIRST_PHASE,
      thePhaseStages.startPhaseHealingSnapshotsAndStalledBattles,
      vi.spyOn(thePhaseStages, 'startPhaseHealingSnapshotsAndStalledBattles'),
      calls,
      instead,
    ),
  [AFTER_THE_PHASES]: (calls: Call[], instead?: Fn) =>
    recordEachCall(
      AFTER_THE_PHASES,
      afterThePhases.afterThePhasesStandOffsTheDeadGravesCouriersMassHealingCowardsAndLocationNames,
      vi.spyOn(afterThePhases, 'afterThePhasesStandOffsTheDeadGravesCouriersMassHealingCowardsAndLocationNames'),
      calls,
      instead,
    ),
  [DIPLOMACY]: (calls: Call[], instead?: Fn) =>
    recordEachCall(
      DIPLOMACY,
      diplomacyAndVictory.diplomacyResolutionOverturesPeaceAlliancesWarAndWarFrontWarnings,
      vi.spyOn(diplomacyAndVictory, 'diplomacyResolutionOverturesPeaceAlliancesWarAndWarFrontWarnings'),
      calls,
      instead,
    ),
  safeStartLocked: (calls: Call[], instead?: Fn) =>
    recordEachCall(
      'safeStartLocked',
      theArmyTables.safeStartLocked,
      vi.spyOn(theArmyTables, 'safeStartLocked'),
      calls,
      instead,
    ),
  botAlignFriendly: (calls: Call[], instead?: Fn) =>
    recordEachCall(
      'botAlignFriendly',
      theBotsIntel.botAlignFriendly,
      vi.spyOn(theBotsIntel, 'botAlignFriendly'),
      calls,
      instead,
    ),
  relationBetween: (calls: Call[], instead?: Fn) =>
    recordEachCall(
      'relationBetween',
      theRelations.relationBetween,
      vi.spyOn(theRelations, 'relationBetween'),
      calls,
      instead,
    ),
  areAllied: (calls: Call[], instead?: Fn) =>
    recordEachCall('areAllied', theRelations.areAllied, vi.spyOn(theRelations, 'areAllied'), calls, instead),
  botOwnPower: (calls: Call[], instead?: Fn) =>
    recordEachCall('botOwnPower', theBotsWar.botOwnPower, vi.spyOn(theBotsWar, 'botOwnPower'), calls, instead),
  botRivalPower: (calls: Call[], instead?: Fn) =>
    recordEachCall('botRivalPower', theBotsWar.botRivalPower, vi.spyOn(theBotsWar, 'botRivalPower'), calls, instead),
  botWarAssess: (calls: Call[], instead?: Fn) =>
    recordEachCall('botWarAssess', theBotsWar.botWarAssess, vi.spyOn(theBotsWar, 'botWarAssess'), calls, instead),
};
type AFunctionStoodIn = keyof typeof THE_FUNCTIONS_STOOD_IN;
/** Runs `body` with each of `names` stood in by a recorder (for the body's length) that calls `instead` for it if
 *  given, or the function it stands in for. */
function standIn(
  names: AFunctionStoodIn[],
  body: () => void,
  instead: Partial<Record<AFunctionStoodIn, Fn>> = {},
): Call[] {
  const calls: Call[] = [];
  const standIns = names.map((f) => THE_FUNCTIONS_STOOD_IN[f](calls, instead[f]));
  try {
    body();
  } finally {
    for (const s of standIns) s.mockRestore();
  }
  return calls;
}
const playWith = (b: Board, s: Staged) => {
  const resolveTurn = engine.resolveTurn as (st: string, r: unknown, t: number) => unknown;
  withCaseDice(engine, LANDS, () => resolveTurn(JSON.stringify(b.G), JSON.parse(rows(b, s)), b.G.turn));
};

describe('Where resolveTurn calls it', () => {
  test('once, with the turn’s context, between the research choices and war without warning; the grudge’s record between the stages after the phases and diplomacy', () => {
    const b = board(engine, world, 0);
    const s = stageCase(b, { ...NOTHING, stage: () => ({ bots: [1] }) });
    const names: AFunctionStoodIn[] = [
      MERGE,
      FIRST,
      BOT_DIPLOMACY,
      WAR_WITHOUT_WARNING,
      FIRST_PHASE,
      AFTER_THE_PHASES,
      THE_GRUDGES_RECORD,
      DIPLOMACY,
    ];
    const calls = standIn(names, () => {
      playWith(b, s);
    });
    const order = calls.map((c) => c.fn).filter((f, i, a) => f !== a[i - 1]);
    expect(order).toEqual([
      MERGE,
      FIRST,
      BOT_DIPLOMACY,
      WAR_WITHOUT_WARNING,
      FIRST_PHASE,
      AFTER_THE_PHASES,
      THE_GRUDGES_RECORD,
      DIPLOMACY,
    ]);
    const mine = calls.filter((c) => c.fn === BOT_DIPLOMACY || c.fn === THE_GRUDGES_RECORD);
    const tc = must(calls[0], 'the merge').args[0];
    expect(mine.map((c) => c.args.length)).toEqual([1, 1]);
    expect(mine.every((c) => c.args[0] === tc)).toBe(true);
  });
  test('the rivals it is handed are each bot realm’s, as met when the turn began: a copy, made before the merge, kept for the turn', () => {
    const b = board(engine, world, 0);
    const s = stageCase(b, {
      ...NOTHING,
      stage: (bb) => {
        realm(bb, 1)['_encountered'] = [2, 0];
        realm(bb, 2)['_encountered'] = [0];
        return { bots: [1, 2] };
      },
    });
    const seen: unknown[] = [];
    const realMerge = theSetUp.mergeTheRealmsSubmittedOrdersDeclarationsMessagesAndEncounterPlans as Fn;
    standIn(
      [MERGE, BOT_DIPLOMACY],
      () => {
        playWith(b, s);
      },
      {
        [MERGE]: (tc: unknown) => {
          const t = tc as Raw;
          seen.push(json(t['_botEncounteredAtStart']));
          // the realm's record of whom it met changes in place after the turn's start: the rivals were taken before
          const met = must((t['G'] as Board['G']).players[1], 'realm 1')['_encountered'] as number[];
          met.splice(0, met.length, 0);
          realMerge(tc);
        },
        [BOT_DIPLOMACY]: (tc: unknown) => {
          const t = tc as Raw;
          const m = t['_botEncounteredAtStart'] as Record<string, unknown[]>;
          const G = t['G'] as Board['G'];
          seen.push([json(m), m['1'] === must(G.players[1], 'realm 1')['_encountered']]);
        },
      },
    );
    expect(seen).toEqual([{ 1: [2, 0], 2: [0] }, [{ 1: [2, 0], 2: [0] }, false]]);
  });
  test('a human realm’s rivals are not among them', () => {
    const b = board(engine, world, 0);
    const s = stageCase(b, { ...NOTHING, stage: () => ({ bots: [2] }) });
    const seen: unknown[] = [];
    standIn(
      [BOT_DIPLOMACY],
      () => {
        playWith(b, s);
      },
      { [BOT_DIPLOMACY]: (tc: unknown) => seen.push(Object.keys((tc as Raw)['_botEncounteredAtStart'] as Raw)) },
    );
    expect(seen).toEqual([['2']]);
  });
});

describe('What it hands the helpers it calls', () => {
  test('Safe Start is asked of the game and the turn being played, before anything else', () => {
    const { b, tc } = fresh((bb) => {
      relate(bb, {});
      return { bots: [1] };
    });
    const calls = standIn(['safeStartLocked', 'botAlignFriendly'], () => {
      botDiplomacy(tc);
    });
    expect(calls.map((c) => c.fn)).toEqual(['safeStartLocked', 'botAlignFriendly', 'botAlignFriendly']);
    const first = must(calls[0], 'the first call');
    expect(first.args[0]).toBe(b.G);
    expect(first.args[1]).toBe(b.G.turn);
  });
  test('the relations are read through the turn’s context; the creeds, strengths and the assessment from the state', () => {
    const { b, tc } = fresh((bb) => {
      relate(bb, { '1-2': 'enemy' });
      creed(bb, 2, 'Evil');
      grudge(bb, 1, 2);
      return { bots: [1] };
    });
    const calls = standIn(
      ['relationBetween', 'areAllied', 'botAlignFriendly', 'botOwnPower', 'botRivalPower', 'botWarAssess'],
      () => {
        botDiplomacy(tc);
      },
      { botOwnPower: () => 10, botRivalPower: () => 10, botWarAssess: () => ({ decision: null }) },
    );
    const byContext = new Set(['relationBetween', 'areAllied']);
    expect(calls.filter((c) => c.args[0] !== (byContext.has(c.fn) ? tc : b.G)).map((c) => c.fn)).toEqual([]);
    expect(calls.filter((c) => byContext.has(c.fn)).length).toBeGreaterThan(0);
    expect(calls.filter((c) => c.fn === 'botOwnPower').map((c) => c.args.slice(1))).toEqual([[1]]);
    expect(calls.filter((c) => c.fn === 'botRivalPower').map((c) => c.args.slice(1))).toEqual([[1, 2]]);
    expect(calls.filter((c) => c.fn === 'botAlignFriendly').map((c) => c.args.slice(1))).toEqual([
      [1, 0],
      [1, 2],
    ]);
    expect(calls.filter((c) => c.fn === 'botWarAssess').map((c) => [c.args[1], c.args[2], json(c.args[3])])).toEqual([
      [1, 2, { offeredPeace: false }],
    ]);
  });
  test('the assessment is told a peace was offered only by an overture of peace from that rival to that bot, last turn', () => {
    const { tc } = fresh((bb) => {
      relate(bb, { '0-1': 'enemy', '1-2': 'enemy' });
      creed(bb, 0, 'Evil');
      creed(bb, 2, 'Evil');
      overtureLastTurn(bb, 2, 0, 'peace');
      overtureLastTurn(bb, 1, 2, 'peace');
      return { bots: [1] };
    });
    const calls = standIn(
      ['botWarAssess'],
      () => {
        botDiplomacy(tc);
      },
      { botWarAssess: () => ({ decision: null }) },
    );
    expect(calls.map((c) => [c.args[2], json(c.args[3])])).toEqual([
      [0, { offeredPeace: false }],
      [2, { offeredPeace: true }],
    ]);
  });
  test('a war from that rival is no peace offered', () => {
    const { tc } = fresh((bb) => {
      relate(bb, { '1-2': 'enemy' });
      creed(bb, 2, 'Evil');
      return { bots: [1], sends: { 2: { diplomacy: { 1: 'enemy' } } } };
    });
    const calls = standIn(
      ['botWarAssess'],
      () => {
        botDiplomacy(tc);
      },
      { botWarAssess: () => ({ decision: null }), botOwnPower: () => 1, botRivalPower: () => 1 },
    );
    expect(calls.map((c) => json(c.args[3]))).toEqual([{ offeredPeace: false }]);
  });
});

// ── What a whole turn can't stage ────────────────────────────────────────────────────────────────────────────────
describe('What a whole turn can’t stage', () => {
  test('a declaration from a seat that is not a realm’s whole number is passed over: no grudge, no harm', () => {
    const { b, tc } = fresh(() => ({ bots: [1] }));
    (tc['diploDeclarations'] as Raw)['x'] = { 1: 'enemy' };
    (tc['diploDeclarations'] as Raw)['0.5'] = { 1: 'enemy' };
    theBotsDeclareThenRememberTheGrudges(tc);
    expect(realm(b, 1)['botGrudges']).toBeUndefined();
  });
  test('a declaration of war on a bot seat the save lacks records nothing', () => {
    const { b, tc } = fresh(() => ({ bots: [1, 5] }));
    (tc['diploDeclarations'] as Raw)['0'] = { 5: 'enemy' };
    theBotsDeclareThenRememberTheGrudges(tc);
    expect(b.G.players.map((p) => (p as Raw)['botGrudges'] ?? null)).toEqual([null, null, null]);
  });
  test('a declaration of war on a human realm records no grudge, even from another human realm', () => {
    const { b, tc } = fresh(() => ({ bots: [1] }));
    (tc['diploDeclarations'] as Raw)['0'] = { 2: 'enemy' };
    theBotsDeclareThenRememberTheGrudges(tc);
    expect(realm(b, 2)['botGrudges']).toBeUndefined();
  });
  test('under Safe Start a war on a bot found in the declarations after the merge leaves no grudge; once it ends, one', () => {
    const grudgesFrom = (locked: boolean) => {
      const { b, tc } = fresh((bb) => {
        if (locked) safeStart(bb);
        return { bots: [1] };
      });
      (tc['diploDeclarations'] as Raw)['2'] = { 1: 'enemy' };
      theBotsDeclareThenRememberTheGrudges(tc);
      return realm(b, 1)['botGrudges'] ?? null;
    };
    expect([grudgesFrom(true), grudgesFrom(false)]).toEqual([null, [2]]);
  });
  test('a bot seat the save lacks declares nothing and stops nothing', () => {
    const { tc } = fresh((bb) => {
      relate(bb, {});
      return { bots: [1, 7] };
    });
    (tc['_botEncounteredAtStart'] as Raw)['7'] = [0, 1];
    botDiplomacy(tc);
    expect(declarations(tc)['7']).toBeUndefined();
    expect(declarations(tc)['1']).toEqual({ 0: 'treat', 2: 'treat' });
  });
  test('a gap in the realms’ list: no declaration toward it, no harm', () => {
    const { b, tc } = fresh((bb) => {
      relate(bb, {});
      return { bots: [1] };
    });
    (b.G.players as unknown[])[2] = null;
    // the view made on the spot fills the seat realm 2's heroes and land name with a realm, as a save always holds one
    // (F-5); its card shows no creed, so realm 1 weighs it as a rival of none (the means of a war are another test's:
    // the judgement stands in): war
    standIn(
      ['botWarAssess'],
      () => {
        botDiplomacy(tc);
      },
      { botWarAssess: () => ({ decision: 'war' }) },
    );
    expect(declarations(tc)['1']).toEqual({ 0: 'treat', 2: 'enemy' });
  });
  test('a bot whose rivals are missing from the context declares nothing', () => {
    const { tc } = fresh((bb) => {
      relate(bb, {});
      return { bots: [1, 2] };
    });
    delete (tc['_botEncounteredAtStart'] as Raw)['1'];
    botDiplomacy(tc);
    expect(declarations(tc)['1']).toEqual({});
    expect(declarations(tc)['2']).toEqual({ 0: 'treat', 1: 'treat' });
  });
  test('the rivals are read from the context, not from the realm’s record as it stands', () => {
    const { b, tc } = fresh((bb) => {
      relate(bb, {});
      return { bots: [1] };
    });
    realm(b, 1)['_encountered'] = [];
    // its view, made on the spot from the record as it stands (F-5), shows no card for either: no creed it courts, so
    // it judges a war on each rather than a Treat (R-043; the judgement stands in, for the means are another test's);
    // the declarations still go to the rivals the context names
    standIn(
      ['botWarAssess'],
      () => {
        botDiplomacy(tc);
      },
      { botWarAssess: () => ({ decision: 'war' }) },
    );
    expect(declarations(tc)['1']).toEqual({ 0: 'enemy', 2: 'enemy' });
  });
  test('realms of no creed: a bot allied to a claimant keeps no faith with him (a creed must be named to be shared)', () => {
    const { b, tc } = fresh((bb) => {
      relate(bb, { '1-2': 'allied' });
      claim(bb, 2, [2], bb.G.turn + 2, 50);
      return { bots: [1] };
    });
    delete realm(b, 1)['alignment'];
    delete realm(b, 2)['alignment'];
    botDiplomacy(tc);
    expect(declarations(tc)['1']).toEqual({ 0: 'treat', 2: 'enemy' });
  });
  test('a claim whose claimant is not named counts for nothing', () => {
    const { b, tc } = fresh((bb) => {
      relate(bb, {});
      return { bots: [1] };
    });
    (b.G as unknown as Raw)['reckoning'] = { by: null };
    botDiplomacy(tc);
    expect(declarations(tc)['1']).toEqual({ 0: 'treat', 2: 'treat' });
  });
  test('a game with no turn counter dates a truce turn 0', () => {
    const { b, tc } = fresh((bb) => {
      relate(bb, { '1-2': 'enemy' });
      grudge(bb, 1, 2);
      return { bots: [1] };
    });
    delete (b.G as unknown as Raw)['turn'];
    standIn(
      ['botOwnPower', 'botRivalPower'],
      () => {
        botDiplomacy(tc);
      },
      { botOwnPower: () => 1, botRivalPower: () => 10 },
    );
    expect(realm(b, 1)['_botGrudgeTruce']).toEqual({ 2: 0 });
  });
  test('a truce the record already holds keeps its date while it holds', () => {
    const { b, tc } = fresh((bb) => {
      relate(bb, { '1-2': 'enemy' });
      grudge(bb, 1, 2);
      truce(bb, 1, 2, 2);
      return { bots: [1] };
    });
    standIn(
      ['botOwnPower', 'botRivalPower'],
      () => {
        botDiplomacy(tc);
      },
      { botOwnPower: () => 1, botRivalPower: () => 3 },
    );
    expect(realm(b, 1)['_botGrudgeTruce']).toEqual({ 2: 2 });
  });
  test('a truce is renewed to this turn while the human is five times the bot’s strength', () => {
    const { b, tc } = fresh((bb) => {
      relate(bb, { '1-2': 'enemy' });
      grudge(bb, 1, 2);
      truce(bb, 1, 2, 2);
      bb.G.turn = 9;
      return { bots: [1] };
    });
    standIn(
      ['botOwnPower', 'botRivalPower'],
      () => {
        botDiplomacy(tc);
      },
      { botOwnPower: () => 2, botRivalPower: () => 10 },
    );
    expect(realm(b, 1)['_botGrudgeTruce']).toEqual({ 2: 9 });
  });
  test('it writes no line to the log', () => {
    const { tc } = fresh((bb) => {
      relate(bb, {});
      aggressive(bb);
      return { bots: [1, 2], sends: { 0: { diplomacy: { 1: 'enemy' } } } };
    });
    const before = (tc['turnLog'] as unknown[]).length;
    botDiplomacy(tc);
    expect((tc['turnLog'] as unknown[]).length).toBe(before);
  });
  // what the typed function's guards meet, each case pinned
  const outcome = (tc: Raw) => {
    try {
      theBotsDeclareThenRememberTheGrudges(tc);
      return declarations(tc);
    } catch (e) {
      return `throws ${String(e).split(':')[0] ?? ''}`;
    }
  };
  test('a game of no realms’ list declares nothing; one of no characters’ list declares by the rivals’ land and creeds alone', () => {
    const one = fresh((bb) => {
      relate(bb, {});
      return { bots: [1] };
    });
    delete (one.b.G as unknown as Raw)['players'];
    const two = fresh((bb) => {
      relate(bb, {});
      return { bots: [1] };
    });
    delete (two.b.G as unknown as Raw)['characters'];
    expect([outcome(one.tc), outcome(two.tc)]).toEqual([
      { 0: {}, 1: {}, 2: {} },
      { 0: {}, 1: { 0: 'treat', 2: 'treat' }, 2: {} },
    ]);
  });
  test('a seat whose declarations are none records no grudge', () => {
    const { b, tc } = fresh(() => ({ bots: [1] }));
    (tc['diploDeclarations'] as Raw)['0'] = null;
    // the bot's Treat to realm 2 too, whatever 2's alliance with its foe (R-043)
    expect(outcome(tc)).toEqual({ 0: null, 1: { 0: 'treat', 2: 'treat' }, 2: {} });
    expect(realm(b, 1)['botGrudges']).toBeUndefined();
  });
  test('a truce dated turn 0 still holds: the bot treats with the realm it holds a grudge against', () => {
    const { tc } = fresh((bb) => {
      relate(bb, { '1-2': 'enemy' });
      grudge(bb, 1, 2);
      return { bots: [1] };
    });
    (tc['G'] as Raw)['turn'] = 0;
    standIn(
      ['botOwnPower', 'botRivalPower'],
      () => {
        botDiplomacy(tc);
      },
      { botOwnPower: () => 1, botRivalPower: () => 10 },
    );
    expect(declarations(tc)['1']).toEqual({ 0: 'treat', 2: 'treat' });
  });
});

// ── Properties ───────────────────────────────────────────────────────────────────────────────────────────────────
const CREEDS = ['Divine', 'Good', 'Druidic', 'Neutral', 'Pagan', 'Evil', 'Undead'];
const RELATIONS = ['enemy', 'neutral', 'allied'] as const;
const DECISIONS = [null, 'war', 'peace'] as const;
const realmSpec = fc.record({
  bot: fc.boolean(),
  creed: fc.constantFrom(...CREEDS),
  conceded: fc.boolean(),
  crownless: fc.boolean(),
  landless: fc.boolean(),
  met: fc.subarray([0, 1, 2]),
  grudges: fc.subarray([0, 1, 2]),
  truces: fc.subarray([0, 1, 2]),
  sends: fc.dictionary(fc.constantFrom('0', '1', '2'), fc.constantFrom('treat', 'enemy')),
  own: fc.integer({ min: 0, max: 60 }),
});
const worldSpec = fc.record({
  realms: fc.tuple(realmSpec, realmSpec, realmSpec),
  relations: fc.tuple(fc.constantFrom(...RELATIONS), fc.constantFrom(...RELATIONS), fc.constantFrom(...RELATIONS)),
  aggressive: fc.boolean(),
  safeStart: fc.boolean(),
  claimBy: fc.constantFrom(-1, 0, 1, 2),
  rivalPower: fc.integer({ min: 0, max: 120 }),
  decisions: fc.array(fc.constantFrom(...DECISIONS), { minLength: 9, maxLength: 9 }),
});
type WorldSpec = typeof worldSpec extends fc.Arbitrary<infer T> ? T : never;
const PAIRS = ['0-1', '0-2', '1-2'];
const stageWorld = (w: WorldSpec) =>
  fresh((bb) => {
    relate(
      bb,
      Object.fromEntries(
        PAIRS.map((k, i) => [k, w.relations[i]] as const).filter(
          (e): e is [string, 'enemy' | 'allied'] => e[1] !== 'neutral',
        ),
      ),
    );
    if (w.aggressive) aggressive(bb);
    if (w.safeStart) safeStart(bb);
    w.realms.forEach((r, pi) => {
      creed(bb, pi, r.creed);
      realm(bb, pi)['_encountered'] = r.met.filter((x) => x !== pi);
      if (r.grudges.length) grudge(bb, pi, ...r.grudges.filter((x) => x !== pi));
      r.truces
        .filter((x) => x !== pi)
        .forEach((x) => {
          truce(bb, pi, x, 1);
        });
      if (r.conceded) conceded(bb, pi);
      if (r.crownless) crownless(bb, pi);
      if (r.landless) landless(bb, pi);
      if (r.crownless && r.landless) beaten(bb, pi); // as the last turn's end leaves such a realm (R-043)
    });
    if (w.claimBy >= 0) claim(bb, w.claimBy, [w.claimBy], bb.G.turn + 2, 50);
    const bots = w.realms.flatMap((r, pi) => (r.bot ? [pi] : []));
    const sends = Object.fromEntries(
      w.realms.flatMap((r, pi) =>
        r.bot
          ? []
          : [[pi, { diplomacy: Object.fromEntries(Object.entries(r.sends).filter(([k]) => k !== String(pi))) }]],
      ),
    );
    return { bots, sends };
  });
/** Plays the function once on `w`, then the grudge's record, as resolveTurn does, its strengths and assessments stood in
 *  as the world says; what they wrote. */
const playWorld = (w: WorldSpec) => {
  const { b, tc, s } = stageWorld(w);
  const before = declarations(tc);
  const grudgesBefore = b.G.players.map((p) => json((p as Raw)['botGrudges'] ?? null));
  const relations = json(b.G.relations) as Record<string, string>;
  const atStart = json(tc['_botEncounteredAtStart']) as Record<string, number[]>;
  const kings = new Set(b.G.characters.filter((c) => c.alive && c.isKing && c.player != null).map((c) => c.player));
  const lands = b.G.players.map((p) => p.provinces.length > 0);
  const players = json(b.G.players) as Raw[];
  standIn(
    ['botOwnPower', 'botRivalPower', 'botWarAssess'],
    () => {
      theBotsDeclareThenRememberTheGrudges(tc);
    },
    {
      botOwnPower: (_g, pi) => must(w.realms[pi as number], 'realm').own,
      botRivalPower: () => w.rivalPower,
      botWarAssess: (_g, pi, j) => ({ decision: w.decisions[(pi as number) * 3 + (j as number)] ?? null }),
    },
  );
  return {
    b,
    s,
    before,
    after: declarations(tc),
    grudgesBefore,
    relations,
    atStart,
    kings,
    lands,
    players,
    truces: b.G.players.map((p) => json((p as Raw)['_botGrudgeTruce'] ?? {}) as Record<string, number>),
  };
};
const rel = (relations: Record<string, string>, a: number, x: number) =>
  relations[a < x ? `${String(a)}-${String(x)}` : `${String(x)}-${String(a)}`] ?? 'neutral';
/** What the function wrote: [bot, rival, what]. */
const written = (r: ReturnType<typeof playWorld>) =>
  Object.entries(r.after).flatMap(([k, d]) =>
    Object.entries(d)
      .filter(([x, v]) => r.before[k]?.[x] !== v)
      .map(([x, v]) => [Number(k), Number(x), v] as const),
  );

describe('Properties', () => {
  test(
    'only bots’ declarations are written, each a Treat or a war, toward a realm the bot met when the turn began that stands in the game, never itself',
    timeLimitForPropertyRuns(theRuns(400), MS_AN_INPUT),
    () => {
      fc.assert(
        fc.property(worldSpec, (w) => {
          const r = playWorld(w);
          const stands = (pi: number) => {
            const p = r.players[pi];
            return !!p && !p['conceded'] && (r.kings.has(pi) || !!r.lands[pi]);
          };
          const wrong = written(r).filter(
            ([pi, x, v]) =>
              !r.s.bots.includes(pi) ||
              (v !== 'treat' && v !== 'enemy') ||
              x === pi ||
              !(r.atStart[String(pi)] ?? []).includes(x) ||
              !stands(x) ||
              !stands(pi),
          );
          expect(wrong).toEqual([]);
        }),
        { seed: SEED, numRuns: theRuns(400) },
      );
    },
  );
  test(
    'never war on a realm already at war with the bot, never a Treat to an ally',
    timeLimitForPropertyRuns(theRuns(400), MS_AN_INPUT),
    () => {
      fc.assert(
        fc.property(worldSpec, (w) => {
          const r = playWorld(w);
          const wrong = written(r).filter(([pi, x, v]) =>
            v === 'enemy' ? rel(r.relations, pi, x) === 'enemy' : rel(r.relations, pi, x) === 'allied',
          );
          expect(wrong).toEqual([]);
        }),
        { seed: SEED, numRuns: theRuns(400) },
      );
    },
  );
  test(
    'a Treat to a realm the bot held a grudge against when it declared only while a truce holds',
    timeLimitForPropertyRuns(theRuns(400), MS_AN_INPUT),
    () => {
      fc.assert(
        fc.property(worldSpec, (w) => {
          const r = playWorld(w);
          const wrong = written(r).filter(([pi, x, v]) => {
            const held = ((r.grudgesBefore[pi] as number[] | null) ?? []).includes(x);
            return v === 'treat' && held && r.truces[pi]?.[String(x)] == null;
          });
          expect(wrong).toEqual([]);
        }),
        { seed: SEED, numRuns: theRuns(400) },
      );
    },
  );
  test(
    'every human realm’s war on a bot it has met is remembered once, after the grudges it already held; nothing else',
    timeLimitForPropertyRuns(theRuns(400), MS_AN_INPUT),
    () => {
      fc.assert(
        fc.property(worldSpec, (w) => {
          const r = playWorld(w);
          const locked = w.safeStart && r.b.G.turn < 6;
          const want = r.b.G.players.map((_, pi) => {
            const was = r.grudgesBefore[pi] as number[] | null;
            const fresh_ =
              !locked && r.s.bots.includes(pi)
                ? [0, 1, 2].filter(
                    (h) =>
                      !r.s.bots.includes(h) &&
                      r.before[String(h)]?.[String(pi)] === 'enemy' &&
                      must(w.realms[h], 'realm').met.includes(pi),
                  )
                : [];
            const all = [...(was ?? []), ...fresh_.filter((h) => !(was ?? []).includes(h))];
            return was || all.length ? all : null;
          });
          expect(r.b.G.players.map((p) => json((p as Raw)['botGrudges'] ?? null))).toEqual(want);
        }),
        { seed: SEED, numRuns: theRuns(400) },
      );
    },
  );
  test(
    'under Safe Start nothing at all: no declaration, no grudge, no truce',
    timeLimitForPropertyRuns(theRuns(200), MS_AN_INPUT),
    () => {
      fc.assert(
        fc.property(worldSpec, (w) => {
          const r = playWorld({ ...w, safeStart: true });
          expect({
            written: written(r),
            grudges: r.b.G.players.map((p) => json((p as Raw)['botGrudges'] ?? null)),
            truces: r.truces,
          }).toEqual({
            written: [],
            grudges: r.grudgesBefore,
            truces: r.players.map((p) => p['_botGrudgeTruce'] ?? {}),
          });
        }),
        { seed: SEED, numRuns: theRuns(200) },
      );
    },
  );
});
