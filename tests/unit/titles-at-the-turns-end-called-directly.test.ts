// The titles at the turn's end (src/engine/titles/, the last two stages of resolveTurn), called directly on the
// engine's modules on the middle of a bot world
// (lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts). First the cases
// scenario/titles-at-the-turns-end-in-a-whole-turn plays through a whole turn (lib/titles-at-the-turns-end-cases.ts),
// here played through the two stages alone, as resolveTurn calls them once the new turn is done (the counter moved on,
// no phase current, every line filed after the phases), but for those only a whole turn can stage (the treasuries after
// the turn's taxes and wages, espionage worked by an order); then, with the helpers they call stood in (each by a
// recorder for the test's length, vi.spyOn on its module), what they hand them and when, and where resolveTurn calls
// them; then what the whole turn can't stage: the standings failing, a save with no turn, realms with no name or no
// record of whom they have met, heroes and provinces the map doesn't place, the dice of the Loremaster's copy in turn,
// the dead a realm saw fall this turn, every act the Spymaster's ledger can hold, titles held by nobody's hero; and the
// standings, the title race, the minor titles, a hero's bonuses and the Reckoning on plain worlds. Properties
// (fast-check): the Throne tells its holder its own share and exactly each realm it has met, and how many it hasn't;
// the Loremaster copies exactly one fresh discovery a met realm holds and the holder lacks, or none; the Archmage names
// the foremost mage of each school it may; a title is won only by its holder's realm and lost only by the realm that
// held it, never both, and on the first public turn nothing is lost. Level 1: two functions, called with the context
// resolveTurn hands them.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// `imperialTitleIntelEachHoldersReportOnRivalRealmsAndTheLoremastersCopy` and
// `titleChangesTheTitlesEachRealmWonAndLostSinceLastTurn`, called directly, the turn moved on first and every
// line filed after the phases, as `resolveTurn` calls them once the new turn is done: the whole-turn cases through the
// two stages alone (but the five only a whole turn stages: the treasuries after the taxes and wages, espionage worked
// by an order); then, with the helpers they call stood in by recorders (vi.spyOn on each one's module: the calls from
// other files), what each is handed: the standings worked out once by the intel (only once titles are public) and once
// by the changes, the minor titles once; the Throne's own share rounded down by `dispFloor`; each company measured by
// its base strength; Grave-sight filing only the crack and elite dead, as partial, for the holder's realm, on the new
// turn; and `resolveTurn` calling the intel, then the changes, once each with its context, after the new turn's second
// part. Then what a whole turn can't stage: the standings failing (nothing told, no holder kept; after a public turn
// every title lost to nobody), the minor titles failing (no holder of either kind); a save with no turn; turn 4 and
// turn 5 as the stages see them; a realm with no name ("Player <n>"), no record of whom it met, no treasury, a gap in
// the list of realms; a commander standing nowhere ("unknown") or with no companies list; the Monster-Bane held with no
// slayer of its own; the Loremaster's copy by each die in turn (0 the first, 0.5 the second) and no die with nothing to
// copy; a mage with no skills or standing nowhere; the dead a realm saw fall this turn, graves with no place, a gap in
// the graveyard; a fallen hero of the realm and a hero standing nowhere giving no eyes; skills with no label, equal
// skills in their order; Grave-sight past a gap and a missing province; every act the Spymaster's ledger holds (a king,
// no name, no realm, its own agents, ground elsewhere, a province gone, the roll by hero most acts first, two heroes of
// one name; an agent of no letters no name in its facts); the Hierophant, the Deathpriest and the Spymaster
// telling nothing of the realms the holder hasn't met, not even how many; a province no realm mapped and a
// missing one; the beast censuses past the fallen, gaps, other realms'
// ground and a hero with no companies list; title changes for a hero the roll no longer has, a realm missing from the
// list, a hero of no realm, a title a save records held by a realm and no hero, a hero who changes realms holding his
// title, a realm with no living king taking or holding a realm's title; and the lines no matrix game reaches: a met
// realm of no name and heroes and provinces of none on every title's board, a world with no roll of
// heroes, graveyard, provinces, ledger or record of the titles, a holder of no tax base, a gap among the provinces, a
// garrison with no companies list; the standings, the title race, the minor titles, a hero's bonuses and the
// Reckoning's reads on plain worlds that lack a part (a legendary relic's point, a hero of a realm the list doesn't
// hold, a bot's claim with no bots, turn or heroes), and the Reckoning's bar by the number of realms, six or more
// reading its own bar. Properties (fast-check): the Throne goes to the first realm of the
// largest tax base and tells it its own share rounded down, each realm it met rounded and how many it hasn't; the
// Loremaster copies exactly the fresh discovery the die picks of those a met realm holds and it lacks, or none; the
// Archmage names, per school, the living mage of the highest level outside its realm, of a met realm or none, the most
// skilled of equals, the first of those; a title is won only by the realm now holding it when it changed hands or
// titles are first public, lost only by the realm that held it to another or to nobody, never both, nothing lost the
// first public turn.
import fc from 'fast-check';
import { describe, expect, test, vi, type MockInstance } from 'vitest';
import {
  LANDS,
  MAJOR_KEYS,
  MINOR_KEYS,
  TITLE_CASES,
  allMet,
  atlasOf,
  deeds,
  firstPublic,
  gains,
  holders,
  intel,
  lastTurn,
  losses,
  meets,
  said,
  snapshot,
  stageCase,
  titled,
  titlesTold,
  unmetLine,
  type Outcome,
  type TitleCase,
} from '../lib/titles-at-the-turns-end-cases.ts';
import { kingOf, seatOf } from '../lib/new-turn-succession-and-summons-cases.ts';
import { fallenHero } from '../lib/new-turn-war-academy-to-the-final-reconcile-cases.ts';
import { taxes } from '../lib/diplomacy-and-victory-cases.ts';
import { realm, ring1, ring2, wanderer } from '../lib/cast-spell-order-cases.ts';
import {
  board,
  botWorld,
  loadTheEngineOnItsModules,
  must,
  playTurn,
  quietEngineLog,
  withDice,
  withCaseDice,
  type Board,
  type Character,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
type Fn = (...a: unknown[]) => unknown;
type Raw = Record<string, unknown>;
const INTEL = 'imperialTitleIntelEachHoldersReportOnRivalRealmsAndTheLoremastersCopy';
const CHANGES = 'titleChangesTheTitlesEachRealmWonAndLostSinceLastTurn';
const SECOND_PART = 'newTurnWarAcademyInformantsDivineResurrectionGravesMercenariesWanderersAndTheFinalReconcile';
// (the engine's own modules, fresh with it; each function and table named, so knip sees which exports are read)
const theTitleStages =
  await import('../../src/engine/titles/title-intel-for-each-holder-and-the-titles-won-and-lost-this-turn.ts');
const theNewTurnsSecondPart =
  await import('../../src/engine/turn/new-turn-war-academy-informants-divine-resurrection-graves-mercenaries-wanderers-and-the-final-reconcile.ts');
const theReckoning = await import('../../src/engine/titles/reckoning.ts');
const theRoundingDown =
  await import('../../src/engine/rules-on-plain-values/a-number-shown-to-a-player-rounded-down.ts');
const theBaseStrength = await import('../../src/engine/rules-on-plain-values/unit-types-and-base-strength.ts');
const theGraves = await import('../../src/engine/graves.ts');
const { reckoningBasePct, reckoningThreshold, reckoningThresholdPct } =
  await import('../../src/engine/titles/perks.ts');
const { ITEMS_BY_TIER } = await import('../../src/engine/items/tiers-and-hoards.ts');
const { SKILL_LABELS } = await import('../../src/engine/army-tables.ts');
const { KC_THE_RECKONINGS_NUMBERS, SAGE_DISCOVERIES_P } = await import('../../src/content/kingdoms-call-data.ts');
const titleIntel = theTitleStages.imperialTitleIntelEachHoldersReportOnRivalRealmsAndTheLoremastersCopy as Fn;
const titleChanges = theTitleStages.titleChangesTheTitlesEachRealmWonAndLostSinceLastTurn as Fn;
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

const tc = (b: Board) => b.tc as unknown as Raw & Board['tc'];
const G = (b: Board) => b.G as unknown as Raw & Board['G'];
/** The two stages, as resolveTurn calls them once the new turn is done: the counter moved on, no phase current, every
 *  line filed after the phases, the log's context cleared; the intel, then the changes. Gives back the turn played. */
const settle = (b: Board) => {
  const turn = b.G.turn;
  b.G.turn = turn + 1;
  tc(b)._currentPhase = null;
  tc(b)._afterPhases = true;
  b.tc._logCtx = { charId: null, phase: null };
  titleIntel(b.tc);
  titleChanges(b.tc);
  return turn;
};
const outcome = (b: Board, turn: number): Outcome => ({ world: b.G, all: b.lines(), turn });
/** The fact of each line the turn has filed so far, in the order filed. */
const factsOf = (b: Board) => (tc(b).turnLog as unknown as Raw[]).map((l) => l['fact'] as Raw);
/** A board staged as every case is (`stageCase`): plain realms, each holding only its seat with a living king there. */
const fresh = () => {
  const b = board(engine, world, 4);
  stageCase(b, { name: 'nothing staged', stage: () => ({ orders: [] }), check: () => ({ got: {}, want: {} }) });
  return b;
};
/** The stages on `b` with every die at `die` and every percentile roll at 1. */
const after = (b: Board, die = LANDS.die) => {
  let turn = 0;
  withCaseDice(engine, { roll: 1, die }, () => {
    turn = settle(b);
  });
  return outcome(b, turn);
};
/** The stages on `b` with the dice drawn in turn from `dice`. */
const rolled = (b: Board, dice: number[]) => {
  let turn = 0;
  withDice(engine, dice, () => {
    turn = settle(b);
  });
  return outcome(b, turn);
};
/** The name of realm `pi` on `b`. */
const nameOf = (b: Board, pi: number) => must(b.G.players[pi], 'realm ' + String(pi)).name;
const label = (k: string) => (SKILL_LABELS as Record<string, string>)[k];

const DIRECT = TITLE_CASES.map(([part, cases]) => [part, cases.filter((c) => !c.wholeTurnOnly)] as const).filter(
  ([, cases]) => cases.length > 0,
);
describe.each(DIRECT)('%s, through the stages called directly', (_, cases) => {
  test.each(cases.map((c) => [c.name, c] as const))('%s', (_name, c: TitleCase) => {
    const b = board(engine, world, 4);
    const s = stageCase(b, c);
    let turn = 0;
    withCaseDice(engine, c.dice ?? LANDS, () => {
      turn = settle(b);
    });
    const { got, want } = c.check(outcome(b, turn), s);
    expect(got).toEqual(want);
  });
});

// ── What the stages hand the helpers they call ───────────────────────────────────────────────────────────────────
interface Call {
  fn: string;
  args: unknown[];
  /** The lines written before the call. */
  before: number;
}
/** Stands `spy` in for `original` by a recorder that notes each call into `calls`, then does what `instead` does or,
 *  with none, makes the call. */
function recordEachCall<A extends unknown[], R>(
  original: (...a: A) => R,
  spy: MockInstance<(...a: A) => R>,
  name: string,
  b: Board,
  calls: Call[],
  instead: Fn | undefined,
) {
  return spy.mockImplementation((...args: A) => {
    calls.push({ fn: name, args, before: b.lines().length });
    return instead ? (instead(...args) as R) : original(...args);
  });
}
/** Each helper the stages call, stood in by vi.spyOn on the module that exports it: the stages call each from their own
 *  file, so the stand-in reaches those calls (docs/traps.md). */
const THE_HELPERS_THE_STAGES_CALL = {
  computeStandings: (b: Board, calls: Call[], instead?: Fn) =>
    recordEachCall(
      theReckoning.computeStandings,
      vi.spyOn(theReckoning, 'computeStandings'),
      'computeStandings',
      b,
      calls,
      instead,
    ),
  computeMinorTitles: (b: Board, calls: Call[], instead?: Fn) =>
    recordEachCall(
      theReckoning.computeMinorTitles,
      vi.spyOn(theReckoning, 'computeMinorTitles'),
      'computeMinorTitles',
      b,
      calls,
      instead,
    ),
  dispFloor: (b: Board, calls: Call[], instead?: Fn) =>
    recordEachCall(theRoundingDown.dispFloor, vi.spyOn(theRoundingDown, 'dispFloor'), 'dispFloor', b, calls, instead),
  unitBaseStrength: (b: Board, calls: Call[], instead?: Fn) =>
    recordEachCall(
      theBaseStrength.unitBaseStrength,
      vi.spyOn(theBaseStrength, 'unitBaseStrength'),
      'unitBaseStrength',
      b,
      calls,
      instead,
    ),
  noteGraveIntel: (b: Board, calls: Call[], instead?: Fn) =>
    recordEachCall(
      theGraves.noteGraveIntel,
      vi.spyOn(theGraves, 'noteGraveIntel'),
      'noteGraveIntel',
      b,
      calls,
      instead,
    ),
};
type AHelperTheStagesCall = keyof typeof THE_HELPERS_THE_STAGES_CALL;
/** Runs `body` with each of `names` stood in by a recorder (for the body's length); `returns` gives what a recorder
 *  does, by name (by default it calls the helper it stands in for). */
function standIn(
  b: Board,
  names: AHelperTheStagesCall[],
  body: () => void,
  returns: Partial<Record<AHelperTheStagesCall, Fn>> = {},
): Call[] {
  const calls: Call[] = [];
  const standIns = names.map((f) => THE_HELPERS_THE_STAGES_CALL[f](b, calls, returns[f]));
  try {
    body();
  } finally {
    for (const s of standIns) s.mockRestore();
  }
  return calls;
}
const throws = () => {
  throw new Error('the standings fail');
};

describe('The titles at the turn’s end: what they call', () => {
  test('the intel works out the standings once, from the save, and only once titles are public; the changes work out both kinds of title once each', () => {
    const b = fresh();
    const calls = standIn(b, ['computeStandings', 'computeMinorTitles'], () => after(b));
    expect(calls.map((c) => [c.fn, c.args.length, c.args[0] === b.G])).toEqual([
      ['computeStandings', 1, true],
      ['computeMinorTitles', 1, true],
    ]);
    const p = fresh();
    firstPublic(p);
    const publicCalls = standIn(p, ['computeStandings', 'computeMinorTitles'], () => after(p));
    expect(publicCalls.map((c) => [c.fn, c.args[0] === p.G])).toEqual([
      ['computeStandings', true],
      ['computeStandings', true],
      ['computeMinorTitles', true],
    ]);
  });

  test('the Throne’s every share is rounded down by dispFloor from its exact share, its own and each rival’s (R-223)', () => {
    const b = fresh();
    firstPublic(b);
    taxes(b, 10, 5, 2);
    meets(b, 0, 1, 2);
    const calls = standIn(b, ['dispFloor'], () => after(b));
    expect(calls.map((c) => c.args)).toEqual([[(100 * 10) / 17], [(100 * 5) / 17], [(100 * 2) / 17]]);
  });

  test('the Grand Marshal and the Sea Lord measure each company by its base strength', () => {
    const b = fresh();
    firstPublic(b);
    const m = titled(b, 0, seatOf(b, 0), { tactical: 1 }, [
      { type: 'Men-at-Arms', quality: 'Average', race: 'Human', unitName: 'A' },
    ]);
    const calls = standIn(b, ['unitBaseStrength'], () => after(b), { unitBaseStrength: () => 7 });
    expect(calls.length > 0 && calls.every((c) => (c.args[0] as Raw)['unitName'] === 'A')).toBe(true);
    expect(intel(outcome(b, 4), 'The Grand Marshal')[0]?.[1]).toBe(
      `[The Grand Marshal] Your realm: strongest land army led by ${m.name} in ${seatOf(b, 0).name} (strength 7).`,
    );
  });

  test('Grave-sight files each find with the holder’s realm, the province, the new turn, only the crack and elite dead, as partial', () => {
    const b = fresh();
    firstPublic(b);
    titled(b, 0, seatOf(b, 0), { necromancy: 1 });
    const p = ring1(b, 2);
    const crack = { type: 'Men-at-Arms', quality: 'Crack', race: 'Human', unitName: 'C' };
    const elite = { type: 'Men-at-Arms', quality: 'Elite', race: 'Human', unitName: 'E' };
    p['battleGraves'] = [crack, { type: 'Men-at-Arms', quality: 'Veteran', race: 'Human', unitName: 'V' }, elite];
    const calls = standIn(b, ['noteGraveIntel'], () => after(b));
    expect(calls.map((c) => [c.args[0] === realm(b, 0), c.args[1], c.args[2], c.args[3], c.args[4]])).toEqual([
      [true, p.id, 5, [crack, elite], { partial: true }],
    ]);
    expect(calls[0]?.before).toBe(b.lines().findIndex((l) => l.text.startsWith('[The Deathpriest] Grave-sight:')));
  });

  test('resolveTurn calls the intel, then the changes, once each, with its context, after the new turn is done', () => {
    const b = fresh();
    firstPublic(b);
    const order: string[] = [];
    const names = [SECOND_PART, INTEL, CHANGES];
    const handed: unknown[] = [];
    // each stage stood in by vi.spyOn on its module (resolveTurn calls each from its own file), noting the call
    const noteEachCall = <A extends unknown[], R>(
      name: string,
      original: (...a: A) => R,
      spy: MockInstance<(...a: A) => R>,
    ) =>
      spy.mockImplementation((...a: A) => {
        order.push(name);
        handed.push(a);
        return original(...a);
      });
    const standIns = [
      noteEachCall(
        SECOND_PART,
        theNewTurnsSecondPart.newTurnWarAcademyInformantsDivineResurrectionGravesMercenariesWanderersAndTheFinalReconcile,
        vi.spyOn(
          theNewTurnsSecondPart,
          'newTurnWarAcademyInformantsDivineResurrectionGravesMercenariesWanderersAndTheFinalReconcile',
        ),
      ),
      noteEachCall(
        INTEL,
        theTitleStages.imperialTitleIntelEachHoldersReportOnRivalRealmsAndTheLoremastersCopy,
        vi.spyOn(theTitleStages, 'imperialTitleIntelEachHoldersReportOnRivalRealmsAndTheLoremastersCopy'),
      ),
      noteEachCall(
        CHANGES,
        theTitleStages.titleChangesTheTitlesEachRealmWonAndLostSinceLastTurn,
        vi.spyOn(theTitleStages, 'titleChangesTheTitlesEachRealmWonAndLostSinceLastTurn'),
      ),
    ];
    let played;
    try {
      played = withCaseDice(engine, LANDS, () => playTurn(b, {}));
    } finally {
      for (const s of standIns) s.mockRestore();
    }
    expect(order).toEqual(names);
    expect(handed.map((a) => (a as unknown[]).length)).toEqual([1, 1, 1]);
    const [first, intelArgs, changesArgs] = handed as unknown[][];
    expect([intelArgs?.[0] === first?.[0], changesArgs?.[0] === first?.[0]]).toEqual([true, true]);
    expect((played.after as unknown as Raw)['_titlesSnapshot']).toBeDefined();
  });
});

// ── What only a direct call can stage ────────────────────────────────────────────────────────────────────────────
describe('The titles at the turn’s end: what only a direct call can stage', () => {
  test('if the standings fail, no title tells anything, and the snapshot keeps no holder', () => {
    const b = fresh();
    firstPublic(b);
    let o: Outcome | undefined;
    standIn(
      b,
      ['computeStandings'],
      () => {
        o = after(b);
      },
      { computeStandings: throws },
    );
    const out = must(o, 'the outcome');
    expect([said(out), gains(out), losses(out), snapshot(out)]).toEqual([
      [],
      {},
      {},
      { major: {}, minor: {}, wasPublic: true },
    ]);
  });

  test('if only the minor titles fail, the snapshot keeps the Imperial Titles’ holders, and they are won', () => {
    const b = fresh();
    firstPublic(b);
    let o: Outcome | undefined;
    standIn(
      b,
      ['computeMinorTitles'],
      () => {
        o = after(b);
      },
      { computeMinorTitles: throws },
    );
    const out = must(o, 'the outcome');
    const kept = snapshot(out) as { major: Record<string, Raw>; minor: Raw; wasPublic: boolean };
    expect([titlesTold(out).length, kept.major['throne']?.['playerIndex'], kept.minor, kept.wasPublic]).toEqual([
      2,
      0,
      {},
      true,
    ]);
    const won = Object.values(gains(out) as Record<string, Raw[]>).flat();
    expect([won.some((g) => g['key'] === 'throne'), won.every((g) => g['scope'] === 'major')]).toEqual([true, true]);
  });

  test('a save with no turn counts as turn 1 once moved on: not yet public', () => {
    const b = fresh();
    tc(b)._currentPhase = null;
    tc(b)._afterPhases = true;
    b.tc._logCtx = { charId: null, phase: null };
    (b.G as unknown as Raw)['turn'] = null;
    titleIntel(b.tc);
    titleChanges(b.tc);
    expect([said(outcome(b, 0)), holders(outcome(b, 0)).wasPublic]).toEqual([[], false]);
  });

  test('turn 4 is not yet public and turn 5 is, as the stages see the turn', () => {
    const at4 = fresh();
    G(at4).turn = 3;
    const at5 = fresh();
    G(at5).turn = 4;
    expect([said(after(at4)).length, said(after(at5)).length]).toEqual([0, 4]);
  });

  test('a realm with no name is told as “Player <n>”; a realm with no record of whom it has met has met nobody', () => {
    const b = fresh();
    firstPublic(b);
    taxes(b, 10, 5, 2);
    meets(b, 0, 1, 2);
    must(b.G.players[1], 'realm 1').name = '';
    delete realm(b, 2)['_encountered'];
    meets(b, 0, 1, 2);
    const o = after(b);
    expect(intel(o, 'The Throne').map(([, t]) => t)).toEqual([
      '[The Throne] Your realm: 58% of the world tax base.',
      '[The Throne] Player 2: 29% of the world tax base.',
      `[The Throne] ${nameOf(b, 2)}: 11% of the world tax base.`,
    ]);
    const c = fresh();
    firstPublic(c);
    delete realm(c, 0)['_encountered'];
    expect(intel(after(c), 'The Throne').at(-1)?.[1]).toBe(unmetLine('The Throne', 2));
  });

  test('a gap in the list of realms is no realm unmet, and a realm with no treasury is told 0g', () => {
    const b = fresh();
    firstPublic(b);
    taxes(b, 10, 5, 2);
    delete realm(b, 1)['gold'];
    meets(b, 0, 1);
    (b.G.players as unknown as (Raw | null)[]).push(null);
    const o = after(b);
    (b.G.players as unknown as (Raw | null)[]).pop();
    expect(intel(o, 'The Vaultkeeper')).toEqual([
      [[0], '[The Vaultkeeper] Your realm: 30g in treasury.'],
      [[0], `[The Vaultkeeper] ${nameOf(b, 1)}: 0g in treasury.`],
      [[0], unmetLine('The Vaultkeeper', 1)],
    ]);
    const c = fresh();
    firstPublic(c);
    delete realm(c, 0)['gold'];
    expect(intel(withStandings(c, { vault: 1 }), 'The Vaultkeeper')[0]?.[1]).toBe(
      '[The Vaultkeeper] Your realm: 0g in treasury.',
    );
  });

  test('a commander standing nowhere on the map is in “unknown”; a hero with no list of companies leads none', () => {
    const b = fresh();
    firstPublic(b);
    const m = titled(b, 0, seatOf(b, 0), { tactical: 1 }, [
      { type: 'Men-at-Arms', quality: 'Average', race: 'Human', unitName: 'A' },
    ]);
    m.location = 9999;
    const k = kingOf(b, 0) as unknown as Raw;
    delete k['armies'];
    const o = after(b);
    expect(intel(o, 'The Grand Marshal')[0]?.[1]).toMatch(
      new RegExp(
        `^\\[The Grand Marshal\\] Your realm: strongest land army led by ${m.name} in unknown \\(strength \\d+\\)\\.$`,
      ),
    );
  });

  test('the Monster-Bane with no living slayer of its own (the standings say it holds it) says so', () => {
    const b = fresh();
    firstPublic(b);
    const o = withStandings(b, { monster: 0 });
    expect(intel(o, 'The Monster-Bane')[0]?.[1]).toBe(
      '[The Monster-Bane] Your champion: no hero of yours has drawn monster-blood.',
    );
  });

  test('the Loremaster’s copy: of three fresh discoveries, the die picks in turn, 0 the first, 0.5 the second', () => {
    const pick = (die: number) => {
      const b = fresh();
      firstPublic(b);
      allMet(b);
      titled(b, 0, seatOf(b, 0), { sage: 1 });
      realm(b, 1)['discoveries'] = [disc('sd04', 4), disc('sd05', 4)];
      realm(b, 2)['discoveries'] = [disc('sd06', 4)];
      delete realm(b, 0)['discoveries'];
      rolled(b, [die]);
      return (realm(b, 0)['discoveries'] as Raw[]).map((d) => [d['id'], d['turnDiscovered']]);
    };
    expect([pick(0), pick(0.5), pick(0.99)]).toEqual([[['sd04', 5]], [['sd05', 5]], [['sd06', 5]]]);
  });

  test('the Loremaster rolls no die with nothing to copy', () => {
    const b = fresh();
    firstPublic(b);
    allMet(b);
    titled(b, 0, seatOf(b, 0), { sage: 1 });
    let n = 0;
    const kcRng = engine.kcRng;
    const was = kcRng.use(() => {
      n++;
      return 0.5;
    });
    try {
      settle(b);
    } finally {
      kcRng.use(was);
    }
    expect(n).toBe(0);
  });

  test('the Archmage: a mage with no skills record is no mage; a mage standing nowhere on the map', () => {
    const b = fresh();
    firstPublic(b);
    allMet(b);
    titled(b, 0, seatOf(b, 0), { psychic: 3 });
    const r = titled(b, 1, seatOf(b, 1), { white: 2 });
    r.location = 9999;
    const bare = titled(b, 2, seatOf(b, 2), {});
    delete (bare as unknown as Raw)['skills'];
    expect(intel(after(b), 'The Archmage')[0]?.[1]).toBe(
      `[The Archmage] White: ${r.name} (Level 2) of ${nameOf(b, 1)} in unknown.`,
    );
  });

  test('the Hierophant also reads the dead the realm saw fall this turn, wherever they lie; a grave with no place only if its own', () => {
    const b = fresh();
    firstPublic(b);
    allMet(b); // the realms named are met (R-046: an unmet one is "an unknown realm")
    titled(b, 0, seatOf(b, 0), { white: 1 });
    const t = b.G.turn;
    const seen = fallenHero(b, 1, seatOf(b, 1), { killedOnTurn: t });
    const lost = fallenHero(b, 1, ring2(b, 4), { killedOnTurn: t });
    const own = fallenHero(b, 0, ring2(b, 5), { killedOnTurn: t });
    const graves = G(b)['heroGraveyard'] as Raw[];
    graves.forEach((g) => {
      if (g['id'] === lost.id || g['id'] === own.id) g['location'] = null;
    });
    graves.push(null as unknown as Raw);
    realm(b, 0)['seenDeadHeroIds'] = [seen.id];
    const o = after(b);
    expect(intel(o, 'The Hierophant').map(([, x]) => x)).toEqual([
      `[The Hierophant] The dead speak: ${seen.name} of ${nameOf(b, 1)} lying in ${seatOf(b, 1).name} — no skills the grave remembers.`,
      `[The Hierophant] The dead speak: ${own.name} of ${nameOf(b, 0)} lying in unknown — no skills the grave remembers.`,
    ]);
  });

  test('the Hierophant: the realm’s heroes standing nowhere give it no eyes; a skill with no label is named by its key; equal skills keep their order', () => {
    const b = fresh();
    firstPublic(b);
    holdsOnly0(b);
    titled(b, 0, b.X, { white: 1 });
    const off = titled(b, 0, b.X, {});
    (off as unknown as Raw)['location'] = null;
    const d = fallenHero(b, null, b.X, { killedOnTurn: b.G.turn });
    fallenHero(b, null, ring2(b, 2), { killedOnTurn: b.G.turn });
    (G(b)['heroGraveyard'] as Raw[]).forEach((g) => {
      if (g['id'] === d.id) g['skills'] = { melee: 2, sage: 2, mystery: 3, white: 0 };
    });
    expect(intel(after(b), 'The Hierophant').map(([, x]) => x)).toEqual([
      `[The Hierophant] The dead speak: ${d.name} lying in ${b.X.name} — mystery 3, ${String(label('melee'))} 2, ${String(label('sage'))} 2.`,
    ]);
  });

  test('Grave-sight skips a province with no graves list, an empty grave and a missing province', () => {
    const b = fresh();
    firstPublic(b);
    titled(b, 0, seatOf(b, 0), { necromancy: 1 });
    const p = ring1(b, 2);
    p['battleGraves'] = [null, { type: 'Men-at-Arms', quality: 'Elite', race: 'Human', unitName: 'E' }];
    const ps = b.G.world.provinces as unknown as (Raw | null)[];
    ps.push(null);
    const o = after(b);
    expect(intel(o, 'The Deathpriest').map(([, x]) => x)).toEqual([
      `[The Deathpriest] Grave-sight: ${p.name} holds 1 crack/elite dead. (Filed under Graveyards Known.)`,
    ]);
    ps.pop();
  });

  test('the Spymaster’s ledger: each act against its land, in order; a king marked; an agent with no name or no realm; the roll by count, most first', () => {
    const b = fresh();
    firstPublic(b);
    allMet(b); // the realms named are met (R-046: an unmet one is "an unknown realm")
    deeds(titled(b, 0, seatOf(b, 0), { spy: 9 }), { spyActions: 5 });
    const s0 = seatOf(b, 0).id;
    const elsewhere = seatOf(b, 1).id;
    G(b)['_espionageLedger'] = [
      { byPi: 1, charId: 1, charName: 'Ash', isKing: false, provId: s0, kind: 'spied-out-the-province' },
      null,
      { byPi: 2, charId: 2, charName: 'Birch', isKing: true, provId: s0, kind: 'worked-sabotage' },
      { byPi: 1, charId: 1, charName: 'Ash', isKing: false, provId: s0, kind: 'cracked-the-vaults' },
      { byPi: null, charId: 3, isKing: false, provId: s0, kind: 'read-a-hero' },
      { byPi: 1, charId: 4, charName: 'Cedar', isKing: false, provId: elsewhere, kind: 'spied-out-the-province' },
      { byPi: 0, charId: 5, charName: 'Own', isKing: false, provId: s0, kind: 'spied-out-the-province' },
      { byPi: 1, charId: 6, charName: 'Nowhere', isKing: false, provId: 9999, kind: 'spied-out-the-province' },
    ];
    const s = seatOf(b, 0).name;
    const [n1, n2] = [nameOf(b, 1), nameOf(b, 2)];
    expect(intel(after(b), 'The Spymaster').map(([, x]) => x)).toEqual([
      `[The Spymaster] Ash of ${n1} spied out the province in ${s}.`,
      `[The Spymaster] ♛ Birch of ${n2} worked sabotage in ${s}.`,
      `[The Spymaster] Ash of ${n1} cracked the vaults in ${s}.`,
      `[The Spymaster] an unknown agent, unsworn to any crown read one of your heroes in ${s}.`,
      `[The Spymaster] 4 intrusions into your lands this turn by 3 heroes: Ash (${n1}) ×2, Birch (${n2}), ?.`,
    ]);
  });

  test('the Spymaster with one intrusion by one hero: singular', () => {
    const b = fresh();
    firstPublic(b);
    allMet(b); // the realms named are met (R-046: an unmet one is "an unknown realm")
    deeds(titled(b, 0, seatOf(b, 0), { spy: 9 }), { spyActions: 5 });
    G(b)['_espionageLedger'] = [
      { byPi: 1, charId: 1, charName: 'Ash', isKing: false, provId: seatOf(b, 0).id, kind: 'read-a-hero' },
    ];
    expect(intel(after(b), 'The Spymaster').at(-1)?.[1]).toBe(
      `[The Spymaster] 1 intrusion into your lands this turn by 1 hero: Ash (${nameOf(b, 1)}).`,
    );
  });

  test('an agent the ledger names with no letters is no name in the Spymaster’s facts, on his act and on the roll', () => {
    const b = fresh();
    firstPublic(b);
    allMet(b); // the realms named are met (R-046: an unmet one is "an unknown realm")
    deeds(titled(b, 0, seatOf(b, 0), { spy: 9 }), { spyActions: 5 });
    G(b)['_espionageLedger'] = [
      { byPi: 1, charId: 1, charName: '', isKing: false, provId: seatOf(b, 0).id, kind: 'read-a-hero' },
    ];
    after(b);
    const facts = factsOf(b).filter((f) => String(f['kind']).startsWith('the Spymaster'));
    expect(facts, 'the Spymaster’s facts').toEqual([
      {
        kind: "the Spymaster's holder learns of an act of espionage against his lands",
        agentIsKing: false,
        agentName: null,
        agentsRealm: { realmName: nameOf(b, 1), seat: 1 },
        whatTheAgentDid: 'read-a-hero',
        provinceName: seatOf(b, 0).name,
      },
      {
        kind: "the Spymaster's holder learns who intruded into his lands this turn",
        intrusions: 1,
        heroes: [{ heroName: null, realm: { realmName: nameOf(b, 1), seat: 1 }, times: 1 }],
      },
    ]);
  });

  // R-046: an agent of a realm the holder hasn't met is still named, with his act and where, but his realm isn't: the
  // fact records it unknown, and the words say "an unknown realm". (The ledger is staged here: in a whole turn the
  // agent's spying meets his realm.)
  test('an agent of a realm the Spymaster’s holder hasn’t met: named, his realm “an unknown realm”, on his act and on the roll', () => {
    const b = fresh();
    firstPublic(b);
    meets(b, 0, 2);
    deeds(titled(b, 0, seatOf(b, 0), { spy: 9 }), { spyActions: 5 });
    const s0 = seatOf(b, 0).id;
    G(b)['_espionageLedger'] = [
      { byPi: 1, charId: 1, charName: 'Kell', isKing: false, provId: s0, kind: 'spied-out-the-province' },
      { byPi: 2, charId: 2, charName: 'Birch', isKing: false, provId: s0, kind: 'read-a-hero' },
    ];
    const s = seatOf(b, 0).name;
    expect(intel(after(b), 'The Spymaster').map(([, x]) => x)).toEqual([
      `[The Spymaster] Kell of an unknown realm spied out the province in ${s}.`,
      `[The Spymaster] Birch of ${nameOf(b, 2)} read one of your heroes in ${s}.`,
      `[The Spymaster] 2 intrusions into your lands this turn by 2 heroes: Kell (an unknown realm), Birch (${nameOf(b, 2)}).`,
    ]);
  });

  test('the Hierophant, the Deathpriest and the Spymaster tell their holder nothing of the realms he hasn’t met, not even how many', () => {
    const b = fresh();
    firstPublic(b);
    deeds(titled(b, 0, seatOf(b, 0), { white: 9, necromancy: 9, spy: 9 }), {
      holyCasts: 5,
      darkCasts: 5,
      spyActions: 5,
    });
    meets(b, 0);
    const o = after(b);
    const unmet = factsOf(b).filter(
      (f) => f['kind'] === "a title's holder learns how many realms his crown has not met",
    );
    expect(['The Hierophant', 'The Deathpriest', 'The Spymaster'].map((t) => intel(o, t).length > 0)).toEqual([
      true,
      true,
      true,
    ]);
    expect(unmet.length, 'the realms not met are counted for some title of the realm').toBeGreaterThan(0);
    expect(
      unmet.filter((f) => ['hiero', 'necro', 'spy'].includes(String(f['title']))),
      'the titles that count no realm not met',
    ).toEqual([]);
  });

  test('the Cartographer counts a province with no record of who mapped it as unmapped, and skips a missing one', () => {
    const b = fresh();
    firstPublic(b);
    titled(b, 0, seatOf(b, 0), { explorer: 1 });
    b.G.world.provinces.forEach((p) => {
      delete p['exploredBy'];
    });
    const half = b.G.world.provinces.slice(0, 40);
    half.forEach((p, k) => {
      p['exploredBy'] = { 0: k === 0 ? 100 : 99 };
    });
    const ps = b.G.world.provinces as unknown as (Raw | null)[];
    ps.push(null);
    const n = ps.length - 1;
    const o = after(b);
    ps.pop();
    expect(intel(o, 'The Cartographer')[0]?.[1]).toBe(
      `[The Cartographer] Your atlas: 1 province fully charted, ${String(Math.floor(3961 / n))}% of the world mapped.`,
    );
    expect(Math.floor(3961 / n)).not.toBe(Math.floor(3961 / (n + 1)));
  });

  test('the Beastlord’s census skips a fallen hero, a gap in the companies, ground another realm holds, and a hero with no companies list', () => {
    const b = fresh();
    firstPublic(b);
    const c = deeds(titled(b, 0, seatOf(b, 0), {}, [null as unknown as never, troll('A')]), { monsterHost: 1 });
    const d = titled(b, 0, seatOf(b, 0), {}, [troll('B'), troll('C')]);
    d.alive = false;
    delete (titled(b, 0, seatOf(b, 0), {}) as unknown as Raw)['armies'];
    seatOf(b, 0).garrisonArmies = [null as unknown as never, troll('G')];
    seatOf(b, 1).garrisonArmies = [troll('H')];
    expect(intel(after(b), 'The Beastlord')[0]?.[1]).toBe(
      `[The Beastlord] Your realm: 2 monster units under arms, the largest host — 1 — with ${c.name} in ${seatOf(b, 0).name}.`,
    );
  });

  test('the Spymaster’s roll names each hero once, however many share a name or a realm, the most acts first', () => {
    const b = fresh();
    firstPublic(b);
    allMet(b); // the realms named are met (R-046: an unmet one is "an unknown realm")
    deeds(titled(b, 0, seatOf(b, 0), { spy: 9 }), { spyActions: 5 });
    const s0 = seatOf(b, 0).id;
    const act = (charId: number, charName: string, byPi: number) => ({
      byPi,
      charId,
      charName,
      isKing: false,
      provId: s0,
      kind: 'read-a-hero',
    });
    G(b)['_espionageLedger'] = [act(2, 'Birch', 2), act(1, 'Ash', 1), act(7, 'Ash', 1), act(1, 'Ash', 1)];
    const [n1, n2] = [nameOf(b, 1), nameOf(b, 2)];
    expect(intel(after(b), 'The Spymaster').at(-1)?.[1]).toBe(
      `[The Spymaster] 4 intrusions into your lands this turn by 3 heroes: Ash (${n1}) ×2, Birch (${n2}), Ash (${n1}).`,
    );
  });

  test('the Hierophant: a fallen hero of the realm gives it no eyes where he lies; a hero standing nowhere sees no grave without a place', () => {
    const b = fresh();
    firstPublic(b);
    titled(b, 0, seatOf(b, 0), { white: 1 });
    const own = fallenHero(b, 0, ring2(b, 4), { killedOnTurn: b.G.turn });
    G(b)['heroGraveyard'] = (G(b)['heroGraveyard'] as Raw[]).filter((g) => g['id'] !== own.id);
    fallenHero(b, 1, ring2(b, 4), { killedOnTurn: b.G.turn });
    const nowhere = fallenHero(b, 1, ring2(b, 5), { killedOnTurn: b.G.turn });
    (G(b)['heroGraveyard'] as Raw[]).forEach((g) => {
      if (g['id'] === nowhere.id) g['location'] = null;
    });
    (titled(b, 0, seatOf(b, 0), {}) as unknown as Raw)['location'] = null;
    expect(intel(after(b), 'The Hierophant').map(([, x]) => x)).toEqual([
      '[The Hierophant] No fallen hero lies where your priests can read them this turn.',
    ]);
  });

  test('the Wildwarden’s census skips a fallen hero’s creatures', () => {
    const b = fresh();
    firstPublic(b);
    const c = deeds(titled(b, 0, seatOf(b, 0), {}, [bear('A')]), { wildHost: 1 });
    titled(b, 0, seatOf(b, 0), {}, [bear('B'), bear('C')]).alive = false;
    expect(intel(after(b), 'The Wildwarden')[0]?.[1]).toBe(
      `[The Wildwarden] Your realm: 1 creature unit in the field, the greatest host — 1 — with ${c.name} in ${seatOf(b, 0).name}.`,
    );
  });

  test('a hero’s title a save records held by a realm but no hero is not lost by that realm when another realm’s hero takes it', () => {
    const b = fresh();
    G(b).turn = 6;
    const k0 = kingOf(b, 0).id;
    const m = titled(b, 0, seatOf(b, 0), { tactical: 1 });
    lastTurn(
      b,
      true,
      { throne: [k0, 0], vault: [k0, 0], marshal: [null, 1] },
      { colossus: [k0, 0], castellan: [k0, 0], strategist: [m.id, 0] },
    );
    const o = after(b);
    expect([((gains(o) as Record<string, Raw[]>)[0] ?? []).map((g) => g['key']), losses(o)]).toEqual([['marshal'], {}]);
  });

  test('a hero who holds his title as he changes realms: the realm he left is told it lost the title, and to whom; the realm he joined, that it won it (R-556)', () => {
    const b = fresh();
    G(b).turn = 6;
    const k0 = kingOf(b, 0).id;
    const m = titled(b, 0, seatOf(b, 0), { tactical: 1 });
    lastTurn(
      b,
      true,
      { throne: [k0, 0], vault: [k0, 0], marshal: [m.id, 1] },
      { colossus: [k0, 0], castellan: [k0, 0], strategist: [m.id, 1] },
    );
    const o = after(b);
    const won = gains(o) as Record<string, Raw[]>;
    const lost = losses(o) as Record<string, Raw[]>;
    expect([Object.keys(won), Object.keys(lost)]).toEqual([['0'], ['1']]);
    expect(won[0]?.map((g) => [g['key'], g['charName']])).toEqual([
      ['marshal', m.name],
      ['strategist', m.name],
    ]);
    expect(lost[1]?.map((l) => [l['key'], l['vacant'], l['newHolderName'], l['newCharName']])).toEqual([
      ['marshal', false, nameOf(b, 0), m.name],
      ['strategist', false, nameOf(b, 0), m.name],
    ]);
  });

  test('if the minor titles’ reckoning fails, the Imperial Titles’ holders still stand: none is told lost', () => {
    const b = fresh();
    G(b).turn = 6;
    const k0 = kingOf(b, 0).id;
    lastTurn(b, true, { throne: [k0, 0], vault: [k0, 0] }, { colossus: [k0, 0] });
    let o: Outcome | undefined;
    standIn(
      b,
      ['computeMinorTitles'],
      () => {
        o = after(b);
      },
      { computeMinorTitles: throws },
    );
    const lost = (losses(must(o, 'the outcome')) as Record<string, Raw[]>)[0] ?? [];
    expect(lost.map((l) => l['key'])).toEqual(['colossus']);
  });

  test('a realm’s title taken by a realm with no living king: lost to that realm, not vacant, and no hero named', () => {
    const b = fresh();
    G(b).turn = 6;
    kingOf(b, 0).alive = false;
    const k1 = kingOf(b, 1).id;
    taxes(b, 10, 5, 5);
    lastTurn(b, true, { throne: [k1, 1], vault: [k1, 1] }, {});
    const o = after(b);
    const lost = ((losses(o) as Record<string, Raw[]>)[1] ?? []).find((l) => l['key'] === 'throne');
    expect(lost && [lost['vacant'], lost['newHolderIndex'], lost['newCharName']]).toEqual([false, 0, null]);
  });

  test('the first public turn announces a realm’s title held by a realm with no living king', () => {
    const b = fresh();
    firstPublic(b);
    kingOf(b, 0).alive = false;
    const o = after(b);
    expect(((gains(o) as Record<string, Raw[]>)[0] ?? []).map((g) => [g['key'], g['charName']])).toEqual([
      ['throne', null],
      ['vault', null],
    ]);
  });

  test('if the standings fail after a public turn, every title held last turn is lost to nobody', () => {
    const b = fresh();
    G(b).turn = 6;
    const k1 = kingOf(b, 1).id;
    lastTurn(b, true, { throne: [k1, 1] }, { colossus: [k1, 1] });
    let o: Outcome | undefined;
    standIn(
      b,
      ['computeStandings'],
      () => {
        o = after(b);
      },
      { computeStandings: throws },
    );
    const out = must(o, 'the outcome');
    expect(
      ((losses(out) as Record<string, Raw[]>)[1] ?? []).map((l) => [
        l['key'],
        l['vacant'],
        l['newHolderIndex'],
        l['newHolderName'],
      ]),
    ).toEqual([
      ['throne', true, null, null],
      ['colossus', true, null, null],
    ]);
  });

  test('a title held by a realm’s hero the roll of heroes no longer has: won with no hero’s name; a realm missing from the list has no name', () => {
    const b = fresh();
    firstPublic(b);
    const o = withMinor(b, { swift: { charId: 4242, playerIndex: 1 } });
    expect(
      ((gains(o) as Record<string, Raw[]>)[1] ?? []).map((g) => [g['key'], g['charName'], g['kingdomName']]),
    ).toEqual([['swift', null, nameOf(b, 1)]]);
    const c = fresh();
    firstPublic(c);
    const o2 = withMinor(c, { swift: { charId: kingOf(c, 1).id, playerIndex: 7 } });
    expect(
      ((gains(o2) as Record<string, Raw[]>)[7] ?? []).map((g) => [g['key'], g['charName'], g['kingdomName']]),
    ).toEqual([['swift', kingOf(c, 1).name, null]]);
  });

  test('a hero’s title held last turn by a hero of no realm is lost by nobody; a hero of no realm wins nothing', () => {
    const b = fresh();
    G(b).turn = 6;
    const k0 = kingOf(b, 0).id;
    lastTurn(
      b,
      true,
      { throne: [k0, 0], vault: [k0, 0], marshal: [77, null] },
      { colossus: [k0, 0], castellan: [k0, 0] },
    );
    const o = withMinor(b, { swift: { charId: 99, playerIndex: null } });
    expect([gains(o), losses(o)]).toEqual([{}, {}]);
  });

  // ── The lines no matrix game reaches ──
  test('a met realm with no name is “Player <n>” on every title’s board, and a hero standing nowhere or a province of no name is in “unknown”', () => {
    const b = fresh();
    firstPublic(b);
    allMet(b);
    realm(b, 1).name = '';
    realm(b, 2).name = '';
    // (each rival’s atlas is staged: how much of the map it charted in the made world is the seed’s)
    atlasOf(b, 1, 0, [seatOf(b, 1), 100]);
    atlasOf(b, 2, 0, [seatOf(b, 2), 100]);
    const theirs = deeds(titled(b, 1, seatOf(b, 1), { white: 2 }, [men('A'), fleet('B'), troll('C'), bear('D')]), {
      monster: 3,
    });
    theirs.location = 9999;
    const ours = deeds(titled(b, 0, seatOf(b, 0), {}, [fleet('E')]), { monster: 2 });
    ours.location = 9999;
    realm(b, 1)['discoveries'] = [disc('sd04', 1)];
    realm(b, 2)['discoveries'] = [];
    const fell = fallenHero(b, 1, seatOf(b, 1), { killedOnTurn: b.G.turn });
    realm(b, 0)['seenDeadHeroIds'] = [fell.id];
    const home = seatOf(b, 0);
    home.name = '';
    home['battleGraves'] = [{ type: 'Men-at-Arms', quality: 'Elite', race: 'Human', unitName: 'G' }];
    G(b)['_espionageLedger'] = [
      {
        byPi: 1,
        charId: theirs.id,
        charName: theirs.name,
        isKing: false,
        provId: home.id,
        kind: 'spied-out-the-province',
      },
    ];
    const o = withStandings(b, Object.fromEntries(MAJOR_KEYS.map((k) => [k, 1])));
    const shown = (t: string) =>
      [
        [theirs.name, 'THEIRS'],
        [ours.name, 'OURS'],
        [fell.name, 'FELL'],
        [seatOf(b, 1).name, 'THEIR SEAT'],
        ['Player 2', 'SEAT TWO'],
        ['Player 3', 'SEAT THREE'],
      ]
        .reduce((x, [from = '', to = '']) => x.replaceAll(from, to), t)
        .replace(/\d+/g, '#');
    expect(
      said(o)
        .map(([, t]) => shown(t))
        .filter((t) => /SEAT T|unknown/.test(t)),
    ).toEqual([
      '[The Throne] SEAT TWO: #% of the world tax base.',
      '[The Throne] SEAT THREE: #% of the world tax base.',
      '[The Vaultkeeper] SEAT TWO: #g in treasury.',
      '[The Vaultkeeper] SEAT THREE: #g in treasury.',
      '[The Grand Marshal] SEAT TWO: strongest land army led by THEIRS in unknown (strength #).',
      '[The Sea Lord] Your realm: strongest fleet led by OURS in unknown (strength #).',
      '[The Sea Lord] SEAT TWO: strongest fleet led by THEIRS in unknown (strength #).',
      '[The Monster-Bane] Your champion: OURS in unknown with # monster-blood to their name.',
      '[The Monster-Bane] SEAT TWO: THEIRS in unknown — # monster-blood.',
      '[The Loremaster] SEAT TWO holds # discovery: Signal Fires.',
      '[The Loremaster] SEAT THREE holds no discoveries at all.',
      '[The Archmage] White: THEIRS (Level #) of SEAT TWO in unknown.',
      '[The Hierophant] The dead speak: FELL of SEAT TWO lying in THEIR SEAT — no skills the grave remembers.',
      '[The Deathpriest] Grave-sight: unknown holds # crack/elite dead. (Filed under Graveyards Known.)',
      '[The Spymaster] THEIRS of SEAT TWO spied out the province in unknown.',
      '[The Spymaster] # intrusion into your lands this turn by # hero: THEIRS (SEAT TWO).',
      '[The Cartographer] SEAT TWO: # province fully charted, #% of the world mapped.',
      '[The Cartographer] SEAT THREE: # province fully charted, #% of the world mapped.',
      '[The Beastlord] SEAT TWO: # monster unit under arms, the largest host — # — with THEIRS in unknown.',
      '[The Beastlord] SEAT THREE: no monsters under arms.',
      '[The Wildwarden] SEAT TWO: # creature unit in the field, the greatest host — # — with THEIRS in unknown.',
      '[The Wildwarden] SEAT THREE: the wild answers to no one here.',
    ]);
  });

  test('a world with no roll of heroes and no graveyard: no title finds a hero, a mage, a host or a fallen hero, and a title held by no hero is won with no name', () => {
    const b = fresh();
    firstPublic(b);
    allMet(b);
    delete (b.G as unknown as Raw)['characters'];
    delete (b.G as unknown as Raw)['heroGraveyard'];
    const o = withStandings(b, Object.fromEntries(MAJOR_KEYS.map((k) => [k, 1])));
    const of = (title: string) => intel(o, title).map(([, t]) => t);
    expect([
      ...of('The Grand Marshal'),
      ...of('The Sea Lord'),
      ...of('The Monster-Bane'),
      ...of('The Archmage').slice(0, 1),
      ...of('The Hierophant'),
      ...of('The Beastlord').slice(0, 1),
      ...of('The Wildwarden').slice(0, 1),
    ]).toEqual([
      '[The Grand Marshal] Your realm: no land army in the field.',
      '[The Grand Marshal] No rival fields a land army this turn.',
      '[The Sea Lord] Your realm: no fleet at sea.',
      '[The Sea Lord] No rival fields a fleet this turn.',
      '[The Monster-Bane] Your champion: no hero of yours has drawn monster-blood.',
      '[The Monster-Bane] No rival realm has a hero who has drawn monster-blood worth noting.',
      '[The Archmage] White: no mage of note outside your own realm.',
      '[The Hierophant] No fallen hero lies where your priests can read them this turn.',
      '[The Beastlord] Your realm: no monsters under arms.',
      '[The Wildwarden] Your realm: the wild answers to no one here.',
    ]);
    expect(((gains(o) as Record<string, Raw[]>)[0] ?? []).map((g) => [g['key'], g['charName']])).toEqual(
      MAJOR_KEYS.map((k) => [k, null]),
    );
  });

  test('a world with no list of provinces: a commander is in “unknown”, and Grave-sight finds no dead', () => {
    const b = fresh();
    firstPublic(b);
    const m = titled(b, 0, seatOf(b, 0), { tactical: 1 }, [men('A')]);
    m.location = 0;
    kingOf(b, 0).location = 0;
    delete (b.G.world as unknown as Raw)['provinces'];
    const o = withStandings(b, { marshal: 1, necro: 1 });
    expect([intel(o, 'The Grand Marshal')[0]?.[1], intel(o, 'The Deathpriest').map(([, t]) => t)]).toEqual([
      expect.stringMatching(
        /^\[The Grand Marshal\] Your realm: strongest land army led by .+ in unknown \(strength \d+\)\.$/,
      ),
      ['[The Deathpriest] Grave-sight finds no crack or elite dead lying unclaimed this turn.'],
    ]);
  });

  test('standings with no record of the titles tell nothing and keep no holder; standings that leave a title out keep it vacant', () => {
    const run = (titles: unknown) => {
      const b = fresh();
      firstPublic(b);
      const real = theReckoning.computeStandings as Fn;
      let o: Outcome | undefined;
      standIn(
        b,
        ['computeStandings'],
        () => {
          o = after(b);
        },
        { computeStandings: (st: unknown) => ({ ...(real(st) as Raw), titles }) },
      );
      return must(o, 'the outcome');
    };
    const none = run(undefined);
    expect([said(none), snapshot(none)?.['major']]).toEqual([[], {}]);
    const left = run({});
    const majorGains = Object.values(gains(left) as Record<string, Raw[]>)
      .flat()
      .filter((g) => g['scope'] === 'major');
    expect([said(left), majorGains, Object.values(snapshot(left)?.['major'] as Raw)]).toEqual([
      [],
      [],
      MAJOR_KEYS.map((k) => ({ charId: null, playerIndex: null, kingdomLevel: k === 'throne' || k === 'vault' })),
    ]);
  });

  test('the Throne held by a realm with no tax base: its own share is 0%', () => {
    const b = fresh();
    firstPublic(b);
    taxes(b, 0, 5, 2);
    const o = withStandings(b, { throne: 1 });
    expect(intel(o, 'The Throne')[0]?.[1]).toBe('[The Throne] Your realm: 0% of the world tax base.');
  });

  test('the Hierophant with no record of the dead it saw fall reads none lying out of its sight; its own fallen hero with no skills record carried none', () => {
    const b = fresh();
    firstPublic(b);
    holdsOnly0(b);
    titled(b, 0, b.X, { white: 1 });
    delete realm(b, 0)['seenDeadHeroIds'];
    const far = fallenHero(b, 1, ring2(b, 3), { killedOnTurn: b.G.turn });
    const own = fallenHero(b, 0, ring2(b, 4), { killedOnTurn: b.G.turn });
    (G(b)['heroGraveyard'] as Raw[]).forEach((g) => {
      if (g['id'] === far.id) g['id'] = 3;
      if (g['id'] === own.id) delete g['skills'];
    });
    expect(intel(after(b), 'The Hierophant').map(([, t]) => t)).toEqual([
      `[The Hierophant] The dead speak: ${own.name} of ${nameOf(b, 0)} lying in ${ring2(b, 4).name} — no skills the grave remembers.`,
    ]);
  });

  test('Grave-sight reads on past a gap in the list of provinces', () => {
    const b = fresh();
    firstPublic(b);
    titled(b, 0, seatOf(b, 0), { necromancy: 1 });
    const ps = b.G.world.provinces as unknown as (Raw | null)[];
    const last = must(ps.at(-1), 'the last province');
    last['battleGraves'] = [{ type: 'Men-at-Arms', quality: 'Crack', race: 'Human', unitName: 'C' }];
    const k = ps.findIndex((p) => p !== null && p['owner'] == null && (p['characters'] as unknown[]).length === 0);
    const gone = ps[k] ?? null;
    ps[k] = null;
    const o = after(b);
    ps[k] = gone;
    expect(k).toBeLessThan(ps.length - 1);
    expect(intel(o, 'The Deathpriest').map(([, t]) => t)).toEqual([
      `[The Deathpriest] Grave-sight: ${String(last['name'])} holds 1 crack/elite dead. (Filed under Graveyards Known.)`,
    ]);
  });

  test('the Spymaster with no ledger kept this turn: a quiet turn', () => {
    const b = fresh();
    firstPublic(b);
    delete G(b)['_espionageLedger'];
    expect(intel(withStandings(b, { spy: 1 }), 'The Spymaster').map(([, t]) => t)).toEqual([
      '[The Spymaster] Your counter-intelligence reports a quiet turn — no hand was raised against your lands.',
    ]);
  });

  test('the Beastlord and the Wildwarden count no beast in a garrison or a hero with no list of companies', () => {
    const b = fresh();
    firstPublic(b);
    delete (seatOf(b, 0) as unknown as Raw)['garrisonArmies'];
    delete (kingOf(b, 0) as unknown as Raw)['armies'];
    const o = withStandings(b, { beast: 1, wild: 1 });
    expect([intel(o, 'The Beastlord')[0]?.[1], intel(o, 'The Wildwarden')[0]?.[1]]).toEqual([
      '[The Beastlord] Your realm: no monsters under arms.',
      '[The Wildwarden] Your realm: the wild answers to no one here.',
    ]);
  });
});

// ── The standings, the title race, the minor titles, a hero's bonuses and the Reckoning on worlds no game holds ──────
// (titles/reckoning.ts, each called on a plain world)
const standingsOf = theReckoning.computeStandings as Fn;
const raceFor = theReckoning.titleRaceFor as Fn;
const minorOf = theReckoning.computeMinorTitles as Fn;
const bonusesOf = theReckoning.extraSkillBonuses as Fn;
const blocOf = theReckoning.alliedBloc as Fn;
const thresholdOf = (n: number, decay: number, bloc: number) => reckoningThreshold(n, decay, bloc);
/** A living hero of realm `player` (or none) as the titles count him, with `extra` (no skill, deed or item but those). */
const plainHero = (id: number, player: number | null, extra: Raw = {}) => ({
  id,
  name: 'Plain ' + String(id),
  player,
  alive: true,
  isKing: false,
  race: 'Human',
  alignment: 'Good',
  maxHp: 20,
  merits: 0,
  skills: {},
  ...extra,
});
/** Two realms, realm 1 holding the world's one taxed province and a living king: on turn 12, its claim is ripe. */
const ripe = (): Raw => ({
  turn: 12,
  players: [{ name: 'A' }, { name: 'B' }],
  relations: {},
  world: { provinces: [{ owner: 1, tax: 10 }] },
  characters: [plainHero(1, 1, { isKing: true })],
});
describe('The standings and the Reckoning on worlds no game holds', () => {
  test('a world with no realms, heroes or provinces stands empty; a gap among the realms, and a realm of no name, colour, creed or gold', () => {
    const none = standingsOf({}) as Raw;
    expect([none['standings'], none['taxByPlayer'], none['worldTax'], none['goldByPlayer'], none['relics']]).toEqual([
      [],
      [],
      0,
      [],
      [],
    ]);
    const odd = standingsOf({ players: [null, { name: '', color: '', alignment: '', gold: 0 }] }) as Raw;
    const row = (index: number) => ({ index, name: `Realm ${String(index + 1)}`, color: null, alignment: null });
    expect([odd['standings'], odd['taxByPlayer'], odd['worldTax'], odd['goldByPlayer']]).toEqual([
      [0, 1].map((i) => ({ ...row(i), score: 0, titles: [], relics: 0 })),
      [0, 0],
      0,
      [0, 0],
    ]);
  });

  test('a legendary relic a hero of a realm carries scores its realm a point and is counted; a hero with no pack carries none', () => {
    const relic = must(ITEMS_BY_TIER[4][0], 'the first legendary item').name;
    const s = standingsOf({
      players: [{ name: 'A' }, { name: 'B' }],
      characters: [
        plainHero(1, 0, { items: [{ name: relic }] }),
        plainHero(2, 1),
        plainHero(3, null, { items: [{ name: relic }] }),
      ],
    }) as Raw;
    expect([s['relics'], (s['standings'] as Raw[]).map((r) => [r['score'], r['relics']])]).toEqual([
      [{ item: relic, charId: 1, playerIndex: 0 }],
      [
        [1, 1],
        [0, 0],
      ],
    ]);
  });

  test("the Reckoning's bar by the number of realms: two to five read the row's table, six or more its bar of six or more", () => {
    const { theBarByTheNumberOfRealms, theBarWithSixRealmsOrMore, theFloorTheBarNeverFallsBelow } =
      KC_THE_RECKONINGS_NUMBERS;
    expect(theBarWithSixRealmsOrMore, 'the bar of six or more is above the floor').toBeGreaterThan(
      theFloorTheBarNeverFallsBelow,
    );
    const realms = [2, 3, 4, 5, 6, 7, 8, 10];
    const theRows = (n: number) => (n <= 5 ? theBarByTheNumberOfRealms[n as 2 | 3 | 4 | 5] : theBarWithSixRealmsOrMore);
    expect(realms.map((n) => [n, reckoningBasePct(n), reckoningThresholdPct(n, 0, 1)])).toEqual(
      realms.map((n) => [n, theRows(n), theRows(n)]),
    );
  });

  test('a Reckoning tied on score and on tax base goes to the realm with the more gold, its gold weighed against the other’s gold', () => {
    const relic = must(ITEMS_BY_TIER[4][0], 'the first legendary item').name;
    // Realm A holds the Throne (the first of a tie on tax) and the Vault (100 gold to 50): 30 points; realm B's hero
    // carries 30 legendary relics: 30 points. Each has a tax base of 10, and B's 50 gold is more than A's tax.
    const w = {
      players: [
        { name: 'A', gold: 100 },
        { name: 'B', gold: 50 },
      ],
      characters: [plainHero(1, 1, { items: Array.from({ length: 30 }, () => ({ name: relic })) })],
      world: {
        provinces: [
          { owner: 0, tax: 10 },
          { owner: 1, tax: 10 },
        ],
      },
    };
    const rw = (theReckoning.reckoningWinner as Fn)(w) as { winner: Raw; standings: Raw };
    const st = rw.standings;
    expect([(st['standings'] as Raw[]).map((r) => r['score']), st['taxByPlayer'], st['goldByPlayer']]).toEqual([
      [30, 30],
      [10, 10],
      [100, 50],
    ]);
    expect(rw.winner['index'], 'the richer realm wins the tie').toBe(0);
  });

  test('a title won by a hero of a realm the list doesn’t hold leaves the standings unworked: a TypeError', () => {
    let thrown = '';
    try {
      standingsOf({ players: [{ name: 'A' }], characters: [plainHero(1, 5, { skills: { tactical: 3 } })] });
    } catch (e) {
      thrown = String(e);
    }
    expect(thrown).toMatch(/^TypeError/);
  });

  test('the title race on standings that lack a part: no titles, no merit, no treasuries, no heroes’ merits, a realm past the lists', () => {
    const race = (state: Raw, st: Raw, pi: number) => raceFor(state, st, pi) as Record<string, Raw>;
    const bare = race({}, {}, 0);
    expect(Object.values(bare)).toEqual(
      Array.from({ length: MAJOR_KEYS.length }, () => ({
        charName: null,
        vacant: true,
        mine: false,
        pct: null,
        leadPct: null,
        unchallenged: false,
      })),
    );
    const held = { playerIndex: 1, merit: 10 };
    const lacking = race(
      { characters: [plainHero(1, 0)] },
      {
        titles: { throne: { playerIndex: 1 }, vault: held, sea: { playerIndex: 1, merit: 0 }, marshal: held },
        taxByPlayer: [5, 9],
      },
      0,
    );
    const past = race(
      { characters: [plainHero(1, 0)] },
      { titles: { throne: held, marshal: held }, taxByPlayer: [], goldByPlayer: [], perChar: {} },
      0,
    );
    expect(
      [lacking['throne'], lacking['vault'], lacking['sea'], lacking['marshal'], past['throne'], past['marshal']].map(
        (r) => [r?.['pct'], r?.['charName']],
      ),
    ).toEqual([
      [0, null],
      [0, null],
      [0, null],
      [0, null],
      [0, null],
      [0, null],
    ]);
  });

  test('the minor titles of heroes with no companies or items list, and a king of a world with no provinces: none but the Colossus', () => {
    expect(minorOf({})).toEqual({});
    const held = minorOf({ characters: [plainHero(1, 0, { isKing: true, maxHp: 20 })] }) as Raw;
    expect(Object.keys(held)).toEqual(['colossus']);
  });

  test('a hero’s bonuses: the minor titles handed, never the turn’s own; a realm’s discoveries only where the world lists realms', () => {
    const hero = { id: 1, player: 0 };
    const duel = { duelist: { charId: 1 } };
    expect(Object.keys(bonusesOf(hero, { _minorHolders: duel }, { swift: { charId: 1 } }) as Raw)).toEqual(['march']);
    expect([bonusesOf(hero, null, {}), bonusesOf(hero, {}, {})]).toEqual([{}, {}]);
  });

  test('the Reckoning’s reads of a world with no list of realms or of relations, and of a realm past the list', () => {
    expect([blocOf({ players: [{}, {}, {}] }, 0), blocOf({ relations: { '0-1': 'allied' } }, 0)]).toEqual([[0], [0]]);
    const w = { players: [{}, {}, {}], relations: { '0-1': 'allied' }, world: { provinces: [{ owner: 0, tax: 10 }] } };
    const share = theReckoning.reckoningBlocShare as Fn;
    const own = theReckoning.reckoningOwnShare as Fn;
    expect([share(w, 9), own(w, 9), share(w, 0), own(w, 1)]).toEqual([0, 0, 1, 0]);
    const eligibility = theReckoning.reckoningCallEligibility as Fn;
    expect(eligibility({}, 0)).toMatchObject({ ok: false, reason: 'tooEarly', threshold: thresholdOf(0, 0, 1) });
  });

  test('a bot’s claim: none with no bots, no set of claims, no turn or no roll of heroes; a gap in the roll skipped', () => {
    const run = (G: Raw, bots: Set<number> | null, calls: Set<number> | null) => {
      (theReckoning.runBotReckoning as Fn)(G, bots, calls);
      return calls ? [...calls] : null;
    };
    const noTurn = { ...ripe(), turn: undefined };
    const { characters, ...noHeroes } = ripe();
    expect([
      run(ripe(), new Set([1]), new Set()),
      run(ripe(), null, new Set()),
      run(ripe(), new Set(), new Set()),
      run(ripe(), new Set([1]), null),
      run(noTurn, new Set([1]), new Set()),
      run(noHeroes, new Set([1]), new Set()),
      run({ ...ripe(), characters: [null, ...(characters as Raw[])] }, new Set([1]), new Set()),
    ]).toEqual([[1], [], [], null, [], [], [1]]);
  });
});

// ── Properties ───────────────────────────────────────────────────────────────────────────────────────────────────
const SCHOOLS: [string, string][] = [
  ['white', 'White'],
  ['psychic', 'Psychic'],
  ['illusory', 'Illusory'],
  ['elemental', 'Elemental'],
  ['necromancy', 'Necromancy'],
];
const others = (pi: number) => [0, 1, 2].filter((i) => i !== pi);
describe('The titles at the turn’s end: properties', () => {
  test('the Throne goes to the first realm of the largest tax base, which is told its own share and each realm it has met, rounded down (R-223), and how many it hasn’t (none conceded)', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 0, max: 20 }), { minLength: 3, maxLength: 3 }),
        fc.array(fc.boolean(), { minLength: 3, maxLength: 3 }),
        fc.array(fc.boolean(), { minLength: 3, maxLength: 3 }),
        (tax, met, conceded) => {
          const b = fresh();
          firstPublic(b);
          taxes(b, ...tax);
          const world = tax.reduce((s, x) => s + x, 0);
          const top = Math.max(...tax);
          const pi = tax.indexOf(top);
          b.G.players.forEach((pl, i) => {
            meets(b, i, ...others(i).filter((x) => met[x]));
            if (conceded[i] && i !== pi) Object.assign(pl, { conceded: true, concededTurn: b.G.turn - 1 });
          });
          const o = after(b);
          const share = (x: number) => (100 * x) / world;
          const unseen = others(pi).filter((i) => !met[i] && !(conceded[i] ?? false)).length;
          const want =
            top === 0
              ? []
              : [
                  [
                    [pi],
                    `[The Throne] Your realm: ${String(Math.floor(share(must(tax[pi], 'tax')) + 1e-9))}% of the world tax base.`,
                  ],
                  ...others(pi)
                    .filter((i) => met[i])
                    .map((i) => [
                      [pi],
                      `[The Throne] ${nameOf(b, i)}: ${String(Math.floor(share(must(tax[i], 'tax')) + 1e-9))}% of the world tax base.`,
                    ]),
                  ...(unseen > 0 ? [[[pi], unmetLine('The Throne', unseen)]] : []),
                ];
          expect(intel(o, 'The Throne')).toEqual(want);
        },
      ),
      { seed: SEED, numRuns: 150 },
    );
  });

  test('the Loremaster copies exactly the discovery the die picks of those made on the turn just played, held by realms it has met, that it lacks; or none', () => {
    const IDS = ['sd03', 'sd04', 'sd05', 'sd06', 'sd19'];
    const held = fc.array(fc.record({ id: fc.constantFrom(...IDS), fresh: fc.boolean() }), { maxLength: 4 });
    fc.assert(
      fc.property(
        held,
        held,
        fc.uniqueArray(fc.constantFrom(...IDS), { maxLength: 3 }),
        fc.array(fc.boolean(), { minLength: 3, maxLength: 3 }),
        fc.double({ min: 0, max: 0.999, noNaN: true }),
        (r1, r2, own, met, die) => {
          const b = fresh();
          firstPublic(b);
          titled(b, 0, seatOf(b, 0), { sage: 1 });
          meets(b, 0, ...[1, 2].filter((i) => met[i]));
          realm(b, 0)['discoveries'] = own.map((id) => disc(id, 2));
          realm(b, 1)['discoveries'] = r1.map((d) => disc(d.id, d.fresh ? 4 : 3));
          realm(b, 2)['discoveries'] = r2.map((d) => disc(d.id, d.fresh ? 4 : 3));
          const learn = [...(met[1] ? r1 : []), ...(met[2] ? r2 : [])].filter((d) => d.fresh && !own.includes(d.id));
          rolled(b, [die]);
          const pick = learn[Math.floor(die * learn.length)];
          expect((realm(b, 0)['discoveries'] as Raw[]).map((d) => [d['id'], d['turnDiscovered']])).toEqual([
            ...own.map((id) => [id, 2]),
            ...(pick ? [[pick.id, 5]] : []),
          ]);
          expect(
            intel(outcome(b, 4), 'The Loremaster').filter(([, x]) => x.includes('Your scholars copy')).length,
          ).toBe(pick ? 1 : 0);
        },
      ),
      { seed: SEED, numRuns: 150 },
    );
  });

  test('the Archmage names, for each school, the living mage of the highest level outside its realm, of a realm it has met (a wandering hero is no realm’s mage: R-048), the most skilled of equals, the first of those; or no mage', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            realm: fc.constantFrom(0, 1, 2, null),
            school: fc.constantFrom(...SCHOOLS.map(([k]) => k)),
            level: fc.integer({ min: 0, max: 3 }),
            melee: fc.integer({ min: 0, max: 2 }),
            alive: fc.boolean(),
          }),
          { maxLength: 6 },
        ),
        fc.array(fc.boolean(), { minLength: 3, maxLength: 3 }),
        (mages, met) => {
          const b = fresh();
          firstPublic(b);
          titled(b, 0, seatOf(b, 0), { white: 4, psychic: 4, illusory: 4, elemental: 4, necromancy: 4 });
          meets(b, 0, ...[1, 2].filter((i) => met[i]));
          const placed = mages.map((m) => {
            const h =
              m.realm === null
                ? wanderer(b, { melee: m.melee, tactical: 0, march: 0, [m.school]: m.level })
                : titled(b, m.realm, seatOf(b, m.realm), { melee: m.melee, [m.school]: m.level });
            if (!m.alive) h.alive = false;
            return [m, h] as const;
          });
          const o = after(b);
          const want = SCHOOLS.map(([k, lab]) => {
            let best: Character | null = null;
            let bl = -1;
            let bt = -1;
            for (const [m, h] of placed) {
              if (!m.alive || m.realm === 0 || m.realm === null || !met[m.realm]) continue;
              const l = m.school === k ? m.level : 0;
              const tot = m.melee + m.level;
              if (l > bl || (l === bl && tot > bt)) [best, bl, bt] = [h, l, tot];
            }
            if (best === null || bl <= 0) return `[The Archmage] ${lab}: no mage of note outside your own realm.`;
            const c: Character = best;
            const realmOfIt = must(c.player, 'the mage’s realm');
            return `[The Archmage] ${lab}: ${c.name} (Level ${String(bl)}) of ${nameOf(b, realmOfIt)} in ${seatOf(b, realmOfIt).name}.`;
          });
          expect(
            intel(o, 'The Archmage')
              .map(([, x]) => x)
              .filter((x) => !x.includes('not yet met')),
          ).toEqual(want);
        },
      ),
      { seed: SEED, numRuns: 150 },
    );
  });

  test('a title is won only by the realm now holding it, when it changed hands (by realm for a realm’s title, by hero for a hero’s) or titles are first public, and lost only by the realm that held it to another or to nobody; never both; nothing lost the first public turn', () => {
    // Six heroes, two to a realm: hero h serves realm (h - 1) % 3.
    const holder = fc.option(fc.integer({ min: 1, max: 6 }), { nil: null });
    const holding = (keys: string[]) => fc.dictionary(fc.constantFrom(...keys), holder, { maxKeys: 4 });
    fc.assert(
      fc.property(
        holding(MAJOR_KEYS),
        holding(MINOR_KEYS),
        holding(MAJOR_KEYS),
        holding(MINOR_KEYS),
        fc.boolean(),
        fc.boolean(),
        (curMajor, curMinor, wasMajor, wasMinor, wasPublic, snap) => {
          const b = fresh();
          G(b).turn = 6;
          const rOf = (h: number | null | undefined) => (h == null ? null : (h - 1) % 3);
          const pair = (h: number | null | undefined): [number | null, number | null] => [h ?? null, rOf(h)];
          if (snap)
            lastTurn(
              b,
              wasPublic,
              Object.fromEntries(Object.entries(wasMajor).map(([k, h]) => [k, pair(h)])),
              Object.fromEntries(Object.entries(wasMinor).map(([k, h]) => [k, pair(h)])),
            );
          else delete G(b)['_titlesSnapshot'];
          const names = Object.fromEntries([1, 2, 3, 4, 5, 6].map((h) => [h, `Mage ${String(h)}`]));
          b.G.characters.push(
            ...[1, 2, 3, 4, 5, 6].map((h) => ({ ...kingOf(b, 0), id: h, name: names[h] ?? '', isKing: false })),
          );
          let o: Outcome | undefined;
          standIn(
            b,
            ['computeStandings', 'computeMinorTitles'],
            () => {
              b.G.turn += 1;
              titleChanges(b.tc);
              o = outcome(b, 6);
            },
            {
              computeStandings: () => ({
                titles: Object.fromEntries(
                  MAJOR_KEYS.map((k) => [k, { charId: curMajor[k] ?? null, playerIndex: rOf(curMajor[k]) }]),
                ),
              }),
              computeMinorTitles: () =>
                Object.fromEntries(
                  Object.entries(curMinor)
                    .filter(([, h]) => h != null)
                    .map(([k, h]) => [k, { charId: h, playerIndex: rOf(h) }]),
                ),
            },
          );
          const out = must(o, 'the outcome');
          const first = !(snap && wasPublic);
          const kingdom = new Set(['throne', 'vault']);
          const won: Record<number, string[]> = {};
          const lost: Record<number, [string, number | null][]> = {};
          const judge = (keys: string[], cur: Record<string, number | null>, was: Record<string, number | null>) => {
            for (const k of keys) {
              const [c, w] = [cur[k] ?? null, snap ? (was[k] ?? null) : null];
              const moved = kingdom.has(k) ? rOf(c) !== rOf(w) : c !== w;
              if (c !== null && (first || moved)) (won[must(rOf(c), 'realm')] ??= []).push(k);
              if (!first && w !== null && moved && rOf(w) !== rOf(c))
                (lost[must(rOf(w), 'realm')] ??= []).push([k, rOf(c)]);
            }
          };
          judge(MAJOR_KEYS, curMajor, wasMajor);
          judge(MINOR_KEYS, curMinor, wasMinor);
          const gotWon = Object.fromEntries(
            Object.entries(gains(out) as Record<string, Raw[]>).map(([pi, gs]) => [pi, gs.map((g) => g['key'])]),
          );
          const gotLost = Object.fromEntries(
            Object.entries(losses(out) as Record<string, Raw[]>).map(([pi, ls]) => [
              pi,
              ls.map((l) => [l['key'], l['newHolderIndex']]),
            ]),
          );
          expect([gotWon, gotLost]).toEqual([won, lost]);
          for (const [pi, ks] of Object.entries(gotLost))
            for (const [k] of ks as [string][]) expect(gotWon[pi] ?? []).not.toContain(k);
          expect(first ? gotLost : {}).toEqual({});
        },
      ),
      { seed: SEED, numRuns: 300 },
    );
  });
});

// ── Helpers for what only a direct call stages ───────────────────────────────────────────────────────────────────
const troll = (n: string) => ({ type: 'Cave Trolls', quality: 'Average', race: 'Human', unitName: n });
const bear = (n: string) => ({ type: 'Great Bears', quality: 'Average', race: 'Human', unitName: n });
const fleet = (n: string) => ({ type: 'Galleon Fleet', quality: 'Average', race: 'Human', unitName: n });
const men = (n: string) => ({ type: 'Men-at-Arms', quality: 'Average', race: 'Human', unitName: n });
const holdsOnly0 = (b: Board) => {
  b.own(b.X, 0);
};
const disc = (id: string, turn: number) => {
  const d = must(
    SAGE_DISCOVERIES_P.find((row) => row.id === id),
    id,
  );
  return { id, name: d.name, category: d.category, desc: d.desc, turnDiscovered: turn };
};
/** The stages on `b` with the standings saying realm 0 holds each title of `merit` (key → its merit), every other
 *  title vacant. */
const withStandings = (b: Board, held: Record<string, number>) => {
  const real = theReckoning.computeStandings as Fn;
  let o: Outcome | undefined;
  standIn(
    b,
    ['computeStandings'],
    () => {
      o = after(b);
    },
    {
      computeStandings: (st: unknown) => {
        const s = real(st) as Raw;
        const titles = Object.fromEntries(
          MAJOR_KEYS.map((k) => [
            k,
            k in held
              ? { playerIndex: 0, charId: null, merit: held[k] }
              : { playerIndex: null, charId: null, merit: 0 },
          ]),
        );
        return { ...s, titles };
      },
    },
  );
  return must(o, 'the outcome');
};
/** The stages on `b` with the minor titles as the real ones, and `extra` added. */
const withMinor = (b: Board, extra: Record<string, { charId: number; playerIndex: number | null }>) => {
  const real = theReckoning.computeMinorTitles as Fn;
  let o: Outcome | undefined;
  standIn(
    b,
    ['computeMinorTitles'],
    () => {
      o = after(b);
    },
    { computeMinorTitles: (st: unknown) => ({ ...(real(st) as Raw), ...extra }) },
  );
  return must(o, 'the outcome');
};
