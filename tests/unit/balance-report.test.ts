// The balance report (tools/balance/report.ts, labels.ts): the class of change, where two runs first differ,
// the verdict, and every statistic's plain-words label; the class for a change in the database writes alone;
// the line on every realm's report; the published report's counts of GM-log lines, and its headline telling
// play from the log's fields. Made-up games with a known answer. Level 1 (unit): pure
// functions on small data; playing real games (the matrix, in CI) can't stage a reshape or a slice-only change on
// demand.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// The balance report on made-up games: the class of change (identical: no change; words only: wording only;
// the figures alone: statistics only, each figure named with where it is counted, nothing replayed (B-31's sweep);
// the database writes alone: writes only, never a reshape, while the writes beside play or words are classed by those,
// and a base baseline without the column is compared on the rest; any play hash, length, results, scripted
// case or report section: a change to play; 54 of 60 changed: a reshape, 53: a rule change; counted over the games
// still being played at the first turn any differs, so 50 of the 52 still played at turn 18 is a reshape); the same
// slice-only change judged both ways (a rule change names the slice in its verdict; a reshape is "no meaningful
// change"; a reshape that moves a headline figure is a meaningful change); where two logs first differ (a flipped
// battle with its season and battle, spacing shown in quotes, another field named, a missing line, a force line's
// units); at most 12 replays; the season names are the data file's; in the report with the lines, log lines can't
// close their code block; the published report (the comment, CI's files, summary and log) gives each replayed game's
// turn and counts of its lines (each side's, those whose words differ, those whose fields alone do), and holds no
// line's words, field names, kind, season or battle, while the report with the lines, written only outside CI, quotes
// them; a game whose saved state is the same at every turn, while its GM log, telemetry or report differs, is not play
// in the headline ("Nothing in play changed", or counted apart beside games whose state changed, and never taken for a
// reshape), while the state, the length, the results or the scripted cases are; every
// statistic in the baselines has its own label; the comment's script knows every class; every realm's report in one
// line under the verdict (identical, with its count; where it differs, game by game; not compared when the base has no
// baseline of it; not played); a replay matches its side's game up to its own last turn, not beyond; each
// scripted case's count, base and branch; the scripted realm's 12 games are too few to label, so a figure of theirs
// that differs says "too few games to tell" with its figures, and none that differs says only that.
// TypeScript, in `unit/`
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, expect, test } from 'vitest';
import { formatBaseline, parseBaseline, type KeptGame, type ReportsGame } from '../../tools/balance/baseline.ts';
import { TURN_COLUMNS, type TurnColumn } from '../../tools/the-seeded-games-their-setup-and-their-figures/hash.ts';
import { BASE_LABELS, labelOf } from '../../tools/the-seeded-games-their-setup-and-their-figures/labels.ts';
import type { LogEntry } from '../../tools/balance/play.ts';
import { theReplaysJobs } from '../../tools/balance/report-run.ts';
import { matrix } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import { CLASSES } from '../../tools/github/balance-comment.ts';
import {
  buildReport,
  CHANGE_CLASSES,
  classify,
  compareEveryRealm,
  compareGames,
  firstDifference,
  gamesToReplay,
  MAX_REPLAYS,
  PHASES,
  renderReport,
  RESHAPE_SHARE,
  theReplayMatchesItsGame,
  theReportsOutputs,
} from '../../tools/balance/report.ts';
import { PER_GAME, type Stats } from '../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import { sourceOf } from '../lib/source.ts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

// 60 games, as in the matrix: 48 bot games and 12 with the scripted realm, five turns each.
const IDS = [
  ...Array.from({ length: 48 }, (_, i) => `bots-${String(i).padStart(2, '0')}`),
  ...Array.from({ length: 12 }, (_, i) => `scripted-${String(i).padStart(2, '0')}`),
];
const PVP = 'battles: attacker won | by kind: pvp';
const stats = (pvpWon = 3): Stats => ({
  'battles: attacker won': [6, 10],
  [PVP]: [pvpWon, 5],
  'battles: fought': [10, 1],
});
const game = (id: string, s: Stats = stats()): KeptGame => ({
  id,
  turns: Array.from({ length: 5 }, (_, t) => TURN_COLUMNS.map((c) => `${c}${String(t)}`).join(' ')),
  results: 'r',
  stats: s,
});
/** `g` with the hashes of `cols` changed from turn `from` on. */
const alter = (g: KeptGame, cols: TurnColumn[], from = 1): KeptGame => ({
  ...g,
  turns: g.turns.map((line, t) =>
    t + 1 < from
      ? line
      : line
          .split(' ')
          .map((h, i) => (cols.includes(TURN_COLUMNS[i] ?? 'state') ? h + 'x' : h))
          .join(' '),
  ),
});
const BASE = IDS.map((id) => game(id));

describe('the class of change', () => {
  test('identical games: no change', () => {
    expect(compareGames(BASE, structuredClone(BASE))).toEqual([]);
    expect(classify([], BASE)).toBe('no change');
    expect(buildReport({ base: BASE, head: structuredClone(BASE) }).verdict).toBe(
      'No change: all 60 games played out exactly as before.',
    );
  });

  test('only the words differ (the state prose, the log text, the report text): wording only', () => {
    const head = BASE.map((g) => alter(g, ['prose', 'logText', 'reportText']));
    const changes = compareGames(BASE, head);
    expect(changes).toHaveLength(60);
    expect(changes.every((c) => c.words && !c.play)).toBe(true);
    expect(classify(changes, BASE)).toBe('wording only');
  });

  test('any play hash, the length, the results, the scripted cases or a report section played: a change to play', () => {
    const one = (head: KeptGame) => compareGames([game('bots-00')], [head])[0];
    for (const c of ['state', 'log', 'telemetry', 'report'] as const) {
      expect(one(alter(game('bots-00'), [c], 3)), c).toMatchObject({ play: true, firstTurn: 3 });
    }
    expect(one({ ...game('bots-00'), turns: game('bots-00').turns.slice(0, 4) })).toMatchObject({ play: true });
    expect(one({ ...game('bots-00'), results: 'other' })).toMatchObject({ play: true });
    const scripted = { ...game('bots-00'), cases: { encounter: 1, battleChase: 0 } };
    const withReport = { ...scripted, report: { lastTurnLog: ['p', 'w'] as [string, string] } };
    expect(compareGames([withReport], [{ ...withReport, cases: { encounter: 2, battleChase: 0 } }])[0]).toMatchObject({
      play: true,
    });
    expect(compareGames([withReport], [{ ...withReport, report: { lastTurnLog: ['p', 'w2'] } }])[0]).toMatchObject({
      play: false,
      words: true,
    });
    expect(compareGames([withReport], [{ ...withReport, report: { lastTurnLog: ['p2', 'w'] } }])[0]).toMatchObject({
      play: true,
    });
  });

  test(`a reshape is at least ${String(100 * RESHAPE_SHARE)}% of the games played out differently; fewer is a rule change`, () => {
    const changed = (n: number) => BASE.map((g, i) => (i < n ? alter(g, ['state']) : g));
    expect(classify(compareGames(BASE, changed(54)), BASE)).toBe('reshape');
    expect(classify(compareGames(BASE, changed(53)), BASE)).toBe('rule change');
    expect(classify(compareGames(BASE, changed(1)), BASE)).toBe('rule change');
    // Words changing in the other games don't make it a reshape.
    const head = changed(10).map((g, i) => (i >= 10 ? alter(g, ['logText']) : g));
    expect(classify(compareGames(BASE, head), BASE)).toBe('rule change');
  });

  // A reshape from a late turn (one more dice roll from turn 18) can't change a game that ended before it: the share
  // counts the games still being played at the first turn any game differs.
  test('the share counts the games still being played when the first difference appeared', () => {
    const long = (g: KeptGame, i: number): KeptGame =>
      i < 8 ? g : { ...g, turns: Array.from({ length: 20 }, (_, t) => `t${String(t)} ${'x '.repeat(6)}`.trim()) };
    const base = BASE.map(long);
    // 8 games of 5 turns ended long before; 50 of the other 52 change from turn 18.
    const late = base.map((g, i) => (i >= 10 ? alter(g, ['state', 'log'], 18) : g));
    expect(classify(compareGames(base, late), base)).toBe('reshape');
    const r = buildReport({ base, head: late });
    expect(r.games).toMatchObject({ changed: 50, total: 60, running: 52, from: 18 });
    expect(r.verdict).toMatch(
      /^50 of the 52 games still being played at turn 18 played out differently from then on, as when the order of the dice changes,/,
    );
    // The same 50 games changing from turn 4, when all 60 were being played: a rule change.
    const early = base.map((g, i) => (i >= 10 ? alter(g, ['state'], 4) : g));
    expect(classify(compareGames(base, early), base)).toBe('rule change');
  });

  test('a game missing on either side counts as played out differently', () => {
    expect(compareGames(BASE, BASE.slice(1))).toMatchObject([{ id: 'bots-00', play: true }]);
    expect(compareGames(BASE.slice(1), BASE)).toMatchObject([{ id: 'bots-00', play: true }]);
  });
});

// The same slice moves in both: battles between realms won by the attacker drop in 10 bot games, and no headline
// figure moves. Only the class of change differs.
describe('the class decides how the change is judged', () => {
  const sliceMoved = (g: KeptGame, i: number) => (i < 10 ? { ...g, stats: stats(1) } : g);

  test('a rule change (10 of 60 games changed): judged by its slices, so the slice is in the verdict', () => {
    const head = BASE.map((g, i) => (i < 10 ? alter(sliceMoved(g, i), ['state', 'log', 'telemetry'], 3) : g));
    const r = buildReport({ base: BASE, head });
    expect(r.class).toBe('rule change');
    expect(r.games).toMatchObject({ changed: 10, total: 60, running: 60, from: 3, bots: [10, 48], scripted: [0, 12] });
    expect(r.meaningful).toEqual([]);
    expect(r.slices.map((l) => l.key)).toEqual([PVP]);
    expect(r.slices[0]).toMatchObject({ base: '60.0%', head: '51.7%', verdict: 'clear change', games: 10 });
    expect(r.verdict).toBe(
      'Play changed in 10 of 60 games. Beyond the noise: Battles won by the attacker, against an enemy commander: ' +
        '60.0% → 51.7% (clear change).',
    );
  });

  test('a reshape (every game changed): judged as a whole by the strict answer, so the slice alone is no meaningful change', () => {
    const head = BASE.map((g, i) => alter(sliceMoved(g, i), ['state', 'log', 'telemetry']));
    const r = buildReport({ base: BASE, head });
    expect(r.class).toBe('reshape');
    expect(r.meaningful).toEqual([]);
    expect(r.verdict).toBe(
      'Every game played out differently (60 of 60), as when the order of the dice changes, so the games are judged ' +
        'as a whole: no meaningful change.',
    );
    // Still listed, apart, for the reader.
    expect(renderReport(r)).toContain('figures beyond the noise at the usual bar');
  });

  test('a reshape that moves a headline figure is a meaningful change', () => {
    const head = BASE.map((g) => alter({ ...g, stats: { ...g.stats, 'battles: attacker won': [3, 10] } }, ['state']));
    const r = buildReport({ base: BASE, head });
    expect(r.meaningful.map((l) => l.key)).toEqual(['battles: attacker won']);
    expect(r.verdict).toContain('a meaningful change in Battles won by the attacker: 60.0% → 30.0% (clear change)');
  });
});

// B-31's sweep: the replay check sat inside the report's main(), where no test reached it.
describe("a replay matches its side's game up to its last turn", () => {
  const kept = (turns: string[]): KeptGame => ({ id: 'scripted-00', turns, results: '', stats: {} });
  test('a replay that stops before the game ends matches it', () => {
    expect(theReplayMatchesItsGame({ turns: ['t1', 't2'] }, kept(['t1', 't2', 't3', 't4']))).toBe(true);
  });
  test('a replay whose turns differ, or a game the side lacks, does not', () => {
    expect(theReplayMatchesItsGame({ turns: ['t1', 'X'] }, kept(['t1', 't2', 't3']))).toBe(false);
    expect(theReplayMatchesItsGame({ turns: ['t1'] }, undefined)).toBe(false);
  });
});

// B-31's sweep: the base's side replayed its own code under this branch's checks, so a branch that fixes a known
// breach stopped the base's replay on it and lost that game's first difference.
describe("the replays' jobs", () => {
  test("each side plays to the replay's turn; only the branch's side runs this checkout's checks", () => {
    const { onBase, onHead } = theReplaysJobs([{ id: 'scripted-03', turn: 7 }], matrix('A'));
    expect(onHead.map((j) => [j.spec.id, j.untilTurn, j.unchecked])).toEqual([['scripted-03', 7, undefined]]);
    expect(onBase.map((j) => [j.spec.id, j.untilTurn, j.unchecked])).toEqual([['scripted-03', 7, true]]);
  });
});

describe('where two runs first differ', () => {
  const line = (text: string, extra: Partial<LogEntry> = {}): LogEntry => ({
    type: 'combat',
    text,
    phase: 1,
    provinceId: 4,
    ...extra,
  });
  const log = (outcome: string) => [
    line('— Early Summer —', { type: 'system' }),
    line('⚔ **Battle for Oakvale**'),
    line(`📊 Outcome: **${outcome}** wins — narrow (margin 2% of combined strength after fortune)`),
  ];

  test('a flipped battle: the season, the battle, and the line before and after', () => {
    expect(firstDifference('bots-03', 7, log('Aldric'), log('Brenna'))).toEqual({
      id: 'bots-03',
      turn: 7,
      season: 'Early Summer',
      battle: 'Battle for Oakvale',
      kind: 'a battle',
      before: '📊 Outcome: Aldric wins — narrow (margin 2% of combined strength after fortune)',
      after: '📊 Outcome: Brenna wins — narrow (margin 2% of combined strength after fortune)',
      detail: [],
      reworded: 1,
      lines: { before: 3, after: 3, words: 1, fields: 0 },
    });
  });

  test('words that differ only in spacing are shown as written, in quotes', () => {
    const d = firstDifference('bots-00', 1, [line('A line.')], [line('A line. ')]);
    expect([d.before, d.after]).toEqual(['"A line."', '"A line. "']);
    expect(d.reworded).toBe(1);
  });

  test('the same words with another field changed: the field is named', () => {
    const d = firstDifference('bots-00', 1, [line('Moves.')], [line('Moves.', { provinceId: 9 })]);
    expect(d).toMatchObject({ before: 'Moves.', after: 'Moves.', detail: ['provinceId'], reworded: 0 });
  });

  test("a line one run doesn't have, and a turn whose log is the same", () => {
    expect(firstDifference('bots-00', 2, log('Aldric'), log('Aldric').slice(0, 2))).toMatchObject({
      before: expect.stringContaining('Aldric') as unknown,
      after: null,
    });
    expect(firstDifference('bots-00', 2, log('Aldric'), log('Aldric'))).toMatchObject({ kind: 'no log line' });
  });

  test("a battle's force line shows its units", () => {
    const force = (q: string) =>
      line(
        '⚑FORCE⚑' +
          JSON.stringify({ name: 'King0', verb: 'storms Oakvale with', armies: [{ quality: q, type: 'Free Lances' }] }),
      );
    expect(firstDifference('bots-00', 1, [force('Veteran')], [force('Green')])).toMatchObject({
      before: '⚔ King0 storms Oakvale with Veteran Free Lances',
      after: '⚔ King0 storms Oakvale with Green Free Lances',
    });
  });

  test(`at most ${String(MAX_REPLAYS)} games are replayed, in matrix order, each to its first differing turn`, () => {
    const head = BASE.map((g, i) => (i < 30 ? alter(g, ['state'], 1 + (i % 5)) : g));
    const picked = gamesToReplay(compareGames(BASE, head), 'rule change');
    expect(picked).toHaveLength(MAX_REPLAYS);
    expect(picked.slice(0, 3)).toEqual([
      { id: 'bots-00', turn: 1 },
      { id: 'bots-01', turn: 2 },
      { id: 'bots-02', turn: 3 },
    ]);
  });

  test("the season names are the data file's", () => {
    // the value the data file declares, read from src/ by its syntax tree (tests/lib/source.ts)
    const names: unknown = vm.runInNewContext(
      sourceOf('content/kingdoms-call-data.ts', ['KC_PHASE_NAMES']) + ';KC_PHASE_NAMES',
    );
    expect(JSON.parse(JSON.stringify(names))).toEqual(PHASES);
  });
});

describe('the comment', () => {
  test('in the report with the lines, log lines go in code blocks that a line cannot close', () => {
    const head = BASE.map((g, i) => (i === 0 ? alter(g, ['state']) : g));
    const firstDiffs = [
      firstDifference('bots-00', 1, [{ type: 'move', text: 'a ```b' }], [{ type: 'move', text: 'c' }]),
    ];
    const md = renderReport(buildReport({ base: BASE, head, firstDiffs }), 'with the lines');
    expect(md).toContain('  - a ʼʼʼb');
    expect(md.match(/```/g)).toHaveLength(2);
  });

  // B-31's sweep: a set fails only where a case is 0, so a case's count could fall a long way unseen.
  test('each scripted case is counted, base and branch, so a count that falls is seen', () => {
    const withCases =
      (encounter: number) =>
      (g: KeptGame): KeptGame =>
        g.id.startsWith('scripted') ? { ...g, cases: { encounter, battleChase: 0 } } : g;
    const base = BASE.map(withCases(3));
    const head = base.map((g, i) =>
      i === 50 ? { ...alter(g, ['state']), cases: { encounter: 1, battleChase: 0 } } : g,
    );
    const md = renderReport(buildReport({ base, head }));
    expect(md).toContain('| Encounter Character | 36 | 34 |');
    expect(md).toContain('| a chase held by an unresolved battle | 0 | 0 |');
  });

  // A maintainer's answer: the 12 games with a scripted realm are too few to tell a change from chance (the noise
  // rule, paired.ts: under 20 games, no label), so their figures that differ are shown with no label of a change.
  describe("the scripted realm's games are too few to label", () => {
    const WON = 'battles: attacker won';
    // every scripted game wins three battles fewer: a figure the ranges would call a clear change
    const head = BASE.map((g) =>
      g.id.startsWith('scripted') ? alter({ ...g, stats: { ...g.stats, [WON]: [3, 10] } }, ['state']) : g,
    );

    test('a figure that moved in all 12 says "too few games to tell", with its figures and its games', () => {
      const r = buildReport({ base: BASE, head });
      expect(r.games.scripted).toEqual([12, 12]);
      expect(r.scripted.map((l) => [l.key, l.base, l.head, l.verdict, l.games])).toEqual([
        [WON, '60.0%', '30.0%', 'too few games to tell', 12],
      ]);
      const md = renderReport(r);
      const section = md.slice(md.indexOf('### The games with a scripted realm'), md.indexOf('Each scripted case'));
      expect(section).toContain(
        'The 12 games with a scripted realm are too few games to tell a change from chance: the noise rule labels a ' +
          'figure only from 20 games. Their figures that differ, with no label:',
      );
      expect(section).toContain('| Battles won by the attacker | 60.0% | 30.0% |');
      expect(section).toContain('| too few games to tell | 12 |');
      expect(section).not.toMatch(/clear change|possible change|within the noise/);
      // nor does it reach the answer a maintainer reads first
      expect(r.verdict).not.toContain('clear change');
      expect(md).toContain('**Too few games to tell:** under 20 games compared');
    });

    test('no figure of theirs differs: one line says so, and claims nothing about the noise', () => {
      const botsOnly = BASE.map((g, i) => (i < 10 ? alter({ ...g, stats: stats(1) }, ['state']) : g));
      const md = renderReport(buildReport({ base: BASE, head: botsOnly }));
      expect(md).toContain('No figure of the 12 games with a scripted realm differs.');
      expect(md).not.toContain('No figure of the 12 games with a scripted realm moved beyond the noise');
    });
  });

  test('no change: one line and nothing else to read', () => {
    const md = renderReport(buildReport({ base: BASE, head: BASE }));
    expect(md).toContain('**No change: all 60 games played out exactly as before.**');
    expect(md).not.toContain('###');
  });
});

// The comment, the job's summary, its log and the uploaded report give each replayed game's GM-log lines as counts. The
// lines themselves are only in the report written for whoever runs npm run balance:report outside CI.
describe("the comment counts each replayed game's GM-log lines", () => {
  const line = (text: string, extra: Partial<LogEntry> = {}): LogEntry => ({
    type: 'combat',
    text,
    phase: 1,
    ...extra,
  });
  const battle = (outcome: string) => [
    line('— Early Summer —', { type: 'system' }),
    line('⚔ **Battle for Oakvale**'),
    line(`📊 Outcome: **${outcome}** wins`),
  ];
  const head = BASE.map((g, i) => (i < 3 ? alter(g, ['state', 'log']) : g));
  const firstDiffs = [
    firstDifference('bots-00', 7, battle('Aldric'), battle('Brenna')),
    firstDifference(
      'bots-01',
      3,
      [line('Moves north.', { type: 'move', charId: 4 }), line('Rests.')],
      [line('Moves north.', { type: 'move', charId: 9 }), line('Rests.'), line('Sings.')],
    ),
    firstDifference('bots-02', 2, battle('Aldric'), battle('Aldric')),
  ];
  const report = buildReport({ base: BASE, head, firstDiffs });
  const QUOTED = ['Aldric', 'Brenna', 'Oakvale', 'Moves north', 'Rests', 'Sings', 'Early Summer', 'charId', 'a battle'];

  test("the comment holds no line's words, nor its fields' names, its kind, its season or its battle", () => {
    const md = renderReport(report);
    for (const quoted of QUOTED) expect(md, quoted).not.toContain(quoted);
    expect(md).not.toContain('```');
  });

  test('per game, its turn and counts: how many lines each side has, and how many differ in their words or fields', () => {
    expect(firstDiffs.map((d) => d.lines)).toEqual([
      { before: 3, after: 3, words: 1, fields: 0 },
      { before: 2, after: 3, words: 0, fields: 1 },
      { before: 3, after: 3, words: 0, fields: 0 },
    ]);
    const md = renderReport(report);
    expect(md).toContain(
      '| Game | Turn | GM-log lines, before → after | Lines whose words differ | Lines that differ only in their fields |\n' +
        '|---|---|---|---|---|\n' +
        '| bots-00 | 7 | 3 → 3 | 1 | 0 |\n' +
        '| bots-01 | 3 | 2 → 3 | 0 | 1 |\n' +
        '| bots-02 | 2 | 3 → 3 | 0 | 0 |',
    );
    for (const quoted of QUOTED) expect(md, quoted).not.toContain(quoted);
    expect(md).not.toContain('```');
  });

  test('the report with the lines still quotes them, for whoever runs it', () => {
    const md = renderReport(report, 'with the lines');
    for (const quoted of ['Brenna', 'Moves north', 'charId', 'a battle']) expect(md, quoted).toContain(quoted);
  });

  test("on CI, the files it uploads, the job's summary and its log hold the counts; the lines are written only outside CI", () => {
    const onCi = theReportsOutputs(report, { onCi: true });
    expect(onCi.withTheLines).toBeNull();
    for (const text of [onCi.published, onCi.log]) {
      expect(text).toContain('| bots-01 | 3 | 2 → 3 | 0 | 1 |');
      for (const quoted of QUOTED) expect(text, quoted).not.toContain(quoted);
    }
    const local = theReportsOutputs(report, { onCi: false });
    expect(local.published).toBe(onCi.published);
    expect(local.withTheLines).toContain('Brenna');
    expect(local.log).toContain('Brenna');
  });
});

// A game whose saved state is the same at every turn, while its GM log's lines differ in their fields (the hero a line
// is filed under, say): nothing in play changed, and the headline says so.
describe("the headline tells a change to play from a change to the GM log's fields alone", () => {
  test('only the GM log differs, beside the writes: its fields changed, not play', () => {
    const head = BASE.map((g, i) => (i < 26 ? alter(g, ['log', 'writes'], 2) : g));
    const changes = compareGames(BASE, head);
    expect(changes[0]).toMatchObject({ play: true, state: false, besideTheState: ['log'] });
    const r = buildReport({ base: BASE, head });
    expect(r.games).toMatchObject({ changed: 26, stateChanged: 0 });
    expect(r.verdict).toBe(
      "Nothing in play changed: every game's saved state is the same as before, turn by turn. Only the GM log's " +
        'fields changed, in 26 of 60 games. No figure moved beyond the noise.',
    );
    expect(renderReport(r)).toContain(
      "26 of 60 games differ beyond their words, but in none of them did the saved state: only the GM log's fields changed.",
    );
  });

  test('a change to play beside it: each counted apart', () => {
    const head = BASE.map((g, i) => (i < 10 ? alter(g, ['state', 'log']) : i < 26 ? alter(g, ['log']) : g));
    expect(compareGames(BASE, head)[0]).toMatchObject({ play: true, state: true });
    const r = buildReport({ base: BASE, head });
    expect(r.games).toMatchObject({ changed: 26, stateChanged: 10 });
    expect(r.verdict).toBe(
      "Play changed in 10 of 60 games; in 16 more, only the GM log's fields changed. No figure moved beyond the noise.",
    );
    expect(renderReport(r)).toContain(
      '26 of 60 games differ beyond their words (26 of the 48 computer-played games and 0 of the 12 with a scripted ' +
        "realm): in 10, play changed; in 16, only the GM log's fields changed, not the saved state.",
    );
  });

  test('every game, the telemetry and the report too: still not play, and not taken for a change in the dice', () => {
    const head = BASE.map((g) => alter(g, ['log', 'telemetry', 'report']));
    const r = buildReport({ base: BASE, head });
    expect(r.verdict).toBe(
      "Nothing in play changed: every game's saved state is the same as before, turn by turn. Only the GM log's " +
        "fields, the telemetry and the scripted realm's report changed, in 60 of 60 games. Judged as a whole: no " +
        'meaningful change.',
    );
  });

  test('the saved state, the length, the results or the scripted cases: play', () => {
    const one = (h: KeptGame, b: KeptGame = game('bots-00')) => compareGames([b], [h])[0];
    expect(one(alter(game('bots-00'), ['state']))).toMatchObject({ state: true });
    expect(one({ ...game('bots-00'), turns: game('bots-00').turns.slice(0, 4) })).toMatchObject({ state: true });
    expect(one({ ...game('bots-00'), results: 'other' })).toMatchObject({ state: true });
    const scripted = { ...game('bots-00'), cases: { encounter: 1, battleChase: 0 } };
    expect(one({ ...scripted, cases: { encounter: 2, battleChase: 0 } }, scripted)).toMatchObject({ state: true });
    expect(compareGames(BASE, BASE.slice(1))).toMatchObject([{ id: 'bots-00', state: true }]);
  });
});

// Every realm's report, the branch's run against the base's committed reports.json, in one line under the
// verdict.
// A field added to the saved game moves the state's hash every turn, though no turn plays differently.
describe('the headline says when only the saved game differs', () => {
  const FIRST = 'Only the saved game differs, in 60 of 60 games:';
  const altered = (cols: TurnColumn[], n = 60) => BASE.map((g, i) => (i < n ? alter(g, cols) : g));
  const verdictOf = (head: KeptGame[]) => buildReport({ base: BASE, head }).verdict;

  test('the state alone, or with the writes it goes into: said first, with care, and not as games played differently', () => {
    for (const cols of [['state'], ['state', 'writes']] as TurnColumn[][]) {
      const r = buildReport({ base: BASE, head: altered(cols) });
      expect(r.verdict).toBe(
        `${FIRST} the GM log, the telemetry, the scripted realm's report, the figures and every word are the same, ` +
          'turn by turn. That is expected of a change to what the game keeps. But it can also be a change to play that ' +
          'shows in no line, so say in the pull request which it is.',
      );
      const text = renderReport(r);
      expect(text).toContain('In 60 of 60 games, only the saved game differs.');
      expect(text).toContain('### Where the games first differ\n');
      expect(text).not.toMatch(
        /\d games played out differently|first played out differently|the order of the dice changes/,
      );
    }
    expect(verdictOf(altered(['state'], 3))).toMatch(/^Only the saved game differs, in 3 of 60 games:/);
  });

  test('its class is still the one a change to play has, so it is judged no more lightly', () => {
    expect(buildReport({ base: BASE, head: altered(['state']) }).class).toBe('reshape');
    expect(buildReport({ base: BASE, head: altered(['state'], 3) }).class).toBe('rule change');
  });

  test('anything else that differs in one game: a change to play, as before', () => {
    const last = (change: (g: KeptGame) => KeptGame) => altered(['state']).map((g, i) => (i === 59 ? change(g) : g));
    const others: [string, (g: KeptGame) => KeptGame][] = [
      ...(['log', 'telemetry', 'report', 'prose', 'logText', 'reportText'] as const).map(
        (c): [string, (g: KeptGame) => KeptGame] => [c, (g) => alter(g, [c])],
      ),
      ['the figures', (g) => ({ ...g, stats: stats(1) })],
      ['the results', (g) => ({ ...g, results: 'other' })],
      ['the length', (g) => ({ ...g, turns: g.turns.slice(0, 4) })],
      ['the scripted cases', (g) => ({ ...g, cases: { encounter: 1, battleChase: 0 } })],
      ['a report section', (g) => ({ ...g, report: { lastTurnLog: ['p', 'w'] } })],
    ];
    for (const [what, change] of others) expect(verdictOf(last(change)), what).not.toContain('Only the saved game');
    expect(verdictOf(altered(['state']).slice(1)), 'a game missing').not.toContain('Only the saved game');
  });

  test("a realm's report that differs, of every realm's: a change to play, as before", () => {
    const everyRealm = (differ: { id: string; line: string }[]) =>
      ({ played: true, reports: 10, games: 60, compared: true, differ }) as const;
    const verdict = (differ: { id: string; line: string }[]) =>
      buildReport({ base: BASE, head: altered(['state']), everyRealm: everyRealm(differ) }).verdict;
    expect(verdict([])).toContain(FIRST);
    expect(verdict([{ id: 'bots-00', line: 'from turn 1' }])).not.toContain('Only the saved game');
  });
});

describe("every realm's report", () => {
  const reports = (id: string, turns = ['0:a/b 1:c/d 2:e/f', '0:g/h 1:i/j 2:k/l']): ReportsGame => ({
    id,
    turns,
    sections: { lastTurnLog: ['l', 'w'] },
  });
  const games = IDS.map((id) => reports(id));
  const line = (head: ReportsGame[] | null, base: ReportsGame[] | null = games) =>
    renderReport(buildReport({ base: BASE, head: BASE, everyRealm: compareEveryRealm(base, head) }))
      .split('\n')
      .filter((l) => l.startsWith("**Every realm's report:**") || l.startsWith('- **'))
      .join('\n');

  test('identical: one line, with the number of reports', () => {
    expect(line(structuredClone(games))).toBe("**Every realm's report:** identical (360 reports in 60 games).");
  });

  test('where it differs: the games, each with its first turn, realms and sections', () => {
    const head = games.map((g, i) =>
      i === 4 || i === 50
        ? {
            ...reports(g.id, ['0:a/b 1:c/d 2:e/f', '0:g/h 1:i/j 2:k/X']),
            sections: { lastTurnLog: ['l', 'W'] as [string, string] },
          }
        : g,
    );
    expect(line(head)).toBe(
      "**Every realm's report:** differs in 2 of 60 games (360 reports in 60 games):\n" +
        '- **bots-04**: from turn 2; realm 2; report sections: lastTurnLog (words)\n' +
        '- **scripted-02**: from turn 2; realm 2; report sections: lastTurnLog (words)',
    );
  });

  test('a base with no baseline of them, and a run that did not play them', () => {
    expect(line(games, null)).toBe(
      "**Every realm's report:** 360 reports in 60 games; the base branch has no baseline of them yet, so they weren't compared.",
    );
    expect(line(null)).toBe("**Every realm's report:** not played in this run.");
  });
});

// Only the figures the matrix counts differ, with every game's play, words and writes the same: "statistics only", never
// "wording only" (B-31's sweep). Each figure is named with where it is counted: the bots' statistics by key, the
// others from the GM log's kinds of line.
describe('the figures alone', () => {
  const BOTS = 'bots: ability used at all: a-druidic-home-is-forest-or-jungle';
  const CHASE = 'chases: caught';
  const counted = (bots: number, chase: number): Stats => ({ ...stats(), [BOTS]: [bots, 1], [CHASE]: [chase, 1] });
  const base = IDS.map((id) => game(id, counted(1, 1)));
  const head = base.map((g, i) =>
    i === 2 || i === 9 ? game(g.id, counted(2, 1)) : i === 50 ? game(g.id, counted(1, 3)) : g,
  );

  test('only figures differ: statistics only, with nothing to replay', () => {
    const changes = compareGames(base, head);
    expect(changes).toHaveLength(3);
    expect(changes.every((c) => !c.play && !c.words && !c.writes && c.stats.length)).toBe(true);
    expect(classify(changes, base)).toBe('statistics only');
    expect(gamesToReplay(changes, 'statistics only')).toEqual([]);
  });

  test('the report names each figure and where it is counted, with no warning and no words section', () => {
    const r = buildReport({ base, head });
    expect(r.class).toBe('statistics only');
    expect(r.games.changed).toBe(3);
    expect(r.verdict).toBe(
      "Nothing in play changed, nor any game's words: only the figures the matrix counts did, in 3 of 60 games.",
    );
    const md = renderReport(r);
    expect(md).toContain('### The figures that changed');
    expect(md).toMatch(
      /- .+ \(in 2 games\): the bots' statistics, counted by key in `tools\/the-seeded-games-their-setup-and-their-figures\/the-bots-statistics-by-realm-summed-by-alignment-and-race\.ts`/,
    );
    expect(md).toMatch(
      /- .+ \(in 1 game\): read from the GM log's kinds of line in `tools\/the-seeded-games-their-setup-and-their-figures\/stats\.ts`/,
    );
    expect(md).not.toContain('⚠️');
    expect(md).not.toContain('### Words that changed');
    expect(md).not.toContain('No game was replayed');
  });

  test('the figures with the writes changed too: writes only, as before', () => {
    const both = head.map((g, i) => (i === 2 ? alter(g, ['writes']) : g));
    expect(classify(compareGames(base, both), base)).toBe('writes only');
  });
});

// The `writes` column. A change of play or words changes the writes too; only a change in the writes alone is
// "writes only".
describe('the database writes', () => {
  test('only the writes differ: writes only, judged by which games and turns, with nothing replayed', () => {
    const head = BASE.map((g, i) => (i === 3 || i === 50 ? alter(g, ['writes'], 4) : g));
    const changes = compareGames(BASE, head);
    expect(changes).toEqual([
      expect.objectContaining({ id: 'bots-03', play: false, words: false, writes: true, firstTurn: 4 }),
      expect.objectContaining({ id: 'scripted-02', play: false, words: false, writes: true, firstTurn: 4 }),
    ]);
    expect(classify(changes, BASE)).toBe('writes only');
    expect(gamesToReplay(changes, 'writes only')).toEqual([]);
    const r = buildReport({ base: BASE, head });
    expect(r.verdict).toBe(
      'Nothing in play changed, but what the game writes to the database did, in 2 of 60 games. Every game played out exactly as before, in the same words.',
    );
    const md = renderReport(r);
    expect(md).toContain('### What the game writes to the database');
    expect(md).toContain('- **bots-03**, from turn 4\n- **scripted-02**, from turn 4');
    expect(md).not.toContain('### The changes');
  });

  test('the writes changing every game is still writes only, not a reshape', () => {
    expect(
      classify(
        compareGames(
          BASE,
          BASE.map((g) => alter(g, ['writes'])),
        ),
        BASE,
      ),
    ).toBe('writes only');
  });

  test('play or words changed with the writes: classed as before', () => {
    const rule = BASE.map((g, i) => (i < 5 ? alter(g, ['state', 'writes']) : g));
    expect(classify(compareGames(BASE, rule), BASE)).toBe('rule change');
    const reshape = BASE.map((g) => alter(g, ['state', 'log', 'writes']));
    expect(classify(compareGames(BASE, reshape), BASE)).toBe('reshape');
    expect(
      classify(
        compareGames(
          BASE,
          BASE.map((g) => alter(g, ['logText'])),
        ),
        BASE,
      ),
    ).toBe('wording only');
  });

  // The writes hash leaves the words out (hash.ts's playJson), so a rewording alone leaves it as it was.
  test('wording only with the writes changed too: the report says so', () => {
    const head = BASE.map((g, i) => alter(g, i === 7 ? ['logText', 'writes'] : ['logText']));
    const r = buildReport({ base: BASE, head });
    expect(r.class).toBe('wording only');
    expect(renderReport(r)).toContain(
      '⚠️ In 1 game, what the game writes to the database changed beyond the words: expected only of a change to how the game saves.\n\n- **bots-07**, from turn 1',
    );
    expect(renderReport(buildReport({ base: BASE, head: BASE.map((g) => alter(g, ['logText'])) }))).not.toContain('⚠️');
  });

  // The base branch's baseline can be from before the `writes` column was added.
  test("a base baseline without the writes column: the rest is compared, and the report says the writes weren't", () => {
    const old = parseBaseline(
      formatBaseline('A', BASE)
        .replace(/,\s*"writes"\s*\]/, ']')
        .replace(/ writes\d"/g, '"'),
    ).games;
    expect(old[0]?.turns[0]?.split(' ').at(-1)).toBe('?');
    expect(compareGames(old, BASE)).toEqual([]);
    const r = buildReport({ base: old, head: BASE });
    expect(r).toMatchObject({ class: 'no change', notCompared: ['writes'] });
    const md = renderReport(r);
    expect(md).toContain('**No change: all 60 games played out exactly as before.**');
    expect(md).toContain(
      "The base branch's baseline doesn't record what each turn writes to the database yet, so that was not compared.",
    );
    expect(renderReport(buildReport({ base: BASE, head: BASE }))).not.toContain("doesn't record");
    // A change of play still shows.
    expect(buildReport({ base: old, head: BASE.map((g, i) => (i ? g : alter(g, ['state']))) }).class).toBe(
      'rule change',
    );
  });

  test("the comment's script knows every class (it runs from main, apart from this code)", () => {
    expect([...CLASSES]).toEqual([...CHANGE_CLASSES]);
  });
});

describe('the labels', () => {
  const names = ['matrix.json', 'noise.json'].flatMap(
    (f) =>
      (
        JSON.parse(fs.readFileSync(path.join(ROOT, 'tests', 'balance', 'baseline', f), 'utf8')) as {
          statNames: string[];
        }
      ).statNames,
  );

  test('every statistic in the committed baselines has one, and no two share one', () => {
    const all = [...new Set(names)];
    // The baselines were read in full: every headline statistic, which every game records, is in them. (Not a count of
    // all the names: the slices by the realm's leading unit come and go with the games' course.)
    expect(Object.keys(BASE_LABELS).filter((k) => !all.includes(k))).toEqual([]);
    expect(all.filter((k) => labelOf(k) == null)).toEqual([]);
    const labels = all.map((k) => labelOf(k));
    expect(new Set(labels).size).toBe(labels.length);
  });

  test('every count per game is a base with a label', () => {
    expect([...PER_GAME].filter((k) => !(k in BASE_LABELS))).toEqual([]);
  });

  test('an unknown statistic or slice has none (the test above then fails)', () => {
    expect(labelOf('battles: attacker won | by moon: full')).toBeUndefined();
    expect(labelOf('dragons: hatched')).toBeUndefined();
  });
});
