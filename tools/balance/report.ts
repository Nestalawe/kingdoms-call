// The balance report: what an engine change does to the balance matrix, in game terms, for the pull
// request's comment. It compares the base branch's committed baseline with the branch's games, paired by seed.
//
// First it names the class of change, then it judges the change accordingly (a maintainer's choice):
// - "no change": every game's hashes, results and statistics are identical (a pure refactor);
// - "wording only": every game played out the same (state, log structure, telemetry, results, the scripted realm's
//   report structure), and only words differ;
// - "statistics only": every game played out the same, with the same words and writes, and only the figures the
//   matrix counts differ: each is named with how many games and where it is counted;
// - "writes only": every game played out the same, with the same words, and only what the turns wrote to the
//   database differs (the `writes` column: a filter, the save's `meta`, the order of the writes). Nothing in play
//   changed, so it is judged by which games and turns wrote differently: expected only of a change to how the game
//   saves;
// - a reshape: at least RESHAPE_SHARE of the games played out differently, as when the order of the random draws
//   changes (of the games still being played at the first turn any game differs: a change from turn 18 can't reach a
//   game that ended at 15). Every game differs, so no single game can show what changed: it is judged as a whole, by the strict
//   overall answer (paired.ts's meaningfulChanges), which must say "no meaningful change";
// - a rule change: fewer games played out differently. The others are identical, so the games that changed show what
//   the rule does: it is judged by where they first differ and by every figure and slice beyond the noise, so a change
//   confined to one slice (battles between realms) still shows in the verdict.
// Its headline tells a change to play (some game's saved state differs) from a change only to what the turns record
// beside it: the GM log's fields (what each line keeps beside its words, such as the hero it is filed under), the
// telemetry or the scripted realm's report, with every game's saved state the same. And it says so when only the saved
// game differs, everything the turns record beside it the same: a field added to the save moves the state's hash every
// turn, though no turn plays differently. Its class is still a change to play's, as such a change can be one that shows
// in no line.
//
// The report comes in two forms. The one CI publishes (the comment, the job's summary, its log and the uploaded
// files) gives each replayed game's first differing turn as counts of GM-log lines, and quotes no line. The one with
// the lines quotes where each game's two logs part; npm run balance:report writes it only outside CI.
// The pure functions are here, tested in tests/unit/balance-report.test.ts; report-run.ts plays the replays and
// writes the files.
import {
  columnsNotKept,
  compareReports,
  describeReportsDiff,
  diffGame,
  reportsIn,
  totalCases,
  type KeptGame,
  type ReportsGame,
} from './baseline.ts';
import { WORD_COLUMNS, type TurnColumn } from '../the-seeded-games-their-setup-and-their-figures/hash.ts';
import {
  anAbilityInWords,
  label,
  THE_HYGIENES_DROPS_IN_WORDS,
} from '../the-seeded-games-their-setup-and-their-figures/labels.ts';
import {
  compareRuns,
  MIN_GAMES,
  meaningfulChanges,
  type Change,
  type Verdict,
} from '../the-seeded-games-their-setup-and-their-figures/paired.ts';
import type { LogEntry } from './play.ts';
import {
  baseOf,
  CASE_NAMES,
  isShare,
  valueOf,
  type Cases,
  type Stats,
} from '../the-seeded-games-their-setup-and-their-figures/stats.ts';
import { whatIsNotMeasuredYet } from '../the-seeded-games-their-setup-and-their-figures/the-check-that-every-alignment-ability-is-used-in-some-game.ts';
import {
  ABILITY_USED,
  ABILITY_USED_AT_ALL,
  HOLDS_LAND_AT_TURN,
  STILL_IN_THE_GAME_AT_TURN,
  THE_RECKONINGS_SCORE,
  THE_TURNS_LAND_IS_READ_AT,
  WON_THE_GAME,
  CASTS_LEFT_UNUSED,
  ROOM_UNDER_THE_CAST_LIMITS,
  GOLD_UNSPENT,
  ORDERS_GIVEN,
  ORDERS_THE_HYGIENE_DROPPED,
  PHASES_WITH_NOTHING_ELSE_TO_DO,
  THE_ABILITY_KEYS,
  THE_BOTS_STATISTICS,
  isOfTheBotsBandsOrBoughtLand,
  isOfTheBotsWarsOrTreasuries,
  isOfTheBotsPracticeWanderersOrFallen,
  isOfTheBotsWayOfPlay,
  isOneOfTheBotsResults,
  THE_HYGIENES_DROPS,
  theBaseOfAnAbilitysFigure,
} from '../the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { KC_ALIGNMENTS, KC_HUMANOID_RACES } from '../../src/content/kingdoms-call-data.ts';
import {
  howAnAbilitysUseIsCounted,
  itCountsForARealmOfAnyAlignment,
} from '../the-seeded-games-their-setup-and-their-figures/the-count-of-each-alignment-abilitys-use-by-its-key.ts';

/** At least this share of the games played out differently: a reshape, judged as a whole. */
export const RESHAPE_SHARE = 0.9;
/** The most changed games replayed on both sides to find where they first differ. */
export const MAX_REPLAYS = 12;
/** Examples shown before a "show all" section. */
const SHOWN = 3;
const SHOWN_ROWS = 10;

/** The classes of change; the comment's script (tools/github/balance-comment.ts) keeps the same list. */
export const CHANGE_CLASSES = [
  'no change',
  'wording only',
  'statistics only',
  'writes only',
  'reshape',
  'rule change',
] as const;
export type ChangeClass = (typeof CHANGE_CLASSES)[number];

export const show = (key: string, v: number): string => (isShare(key) ? (100 * v).toFixed(1) + '%' : v.toFixed(2));
export const showDiff = (key: string, v: number): string =>
  (v >= 0 ? '+' : '−') + (isShare(key) ? (100 * Math.abs(v)).toFixed(1) : Math.abs(v).toFixed(2));
export const showRange = (key: string, [lo, hi]: [number, number]): string =>
  `${showDiff(key, lo)} to ${showDiff(key, hi)}`;

/** How one game differs between the base and the branch. */
export interface GameChange {
  id: string;
  /** It played out differently: a play hash, the number of turns, the results, the scripted cases. */
  play: boolean;
  /** Its saved state differs: the state's play hash at some turn, the number of turns, the results or the scripted
   *  cases. A game that played out differently with its state the same changed only what is recorded beside it. */
  state: boolean;
  /** Its saved state differs, turn by turn, and nothing else does but the writes it goes into. */
  stateAlone: boolean;
  /** What else of play differs: the GM log's fields, the telemetry, the scripted realm's report. */
  besideTheState: BesideTheState[];
  /** Some words differ. */
  words: boolean;
  /** What a turn wrote to the database differs (the `writes` column). */
  writes: boolean;
  /** The first turn whose hashes differ (any column), or null. */
  firstTurn: number | null;
  /** Statistics whose value differs. */
  stats: string[];
}

/** Hashes of play: every column but the words and the writes. A change of play or words changes the writes too. */
const PLAY_COLUMN = (c: string) => !WORD_COLUMNS.has(c as TurnColumn) && c !== 'writes';

/** The play columns beside the state: what a turn records of play without being the saved game (a column added to
 *  the matrix is play, by PLAY_COLUMN, until it is named here or in WORD_COLUMNS). */
export const BESIDE_THE_STATE = ['log', 'telemetry', 'report'] as const;
export type BesideTheState = (typeof BESIDE_THE_STATE)[number];
const BESIDE_THE_STATE_WORDS: Readonly<Record<BesideTheState, string>> = {
  log: "the GM log's fields",
  telemetry: 'the telemetry',
  report: "the scripted realm's report",
};

/** The groups a statistic only one side has is counted in, each as a whole: the bots' results, their wars and
 *  empty treasuries, their bands and bought land (B-50), and the bots' other statistics (B-17d). */
// The last leaves the others out, so a base with no bots' figures at all counts each result once, not twice.
const THE_GROUPS_ADDED_OR_RETIRED_AS_A_WHOLE: readonly ((key: string) => boolean)[] = [
  (k) => isOneOfTheBotsResults(k),
  (k) => isOfTheBotsWarsOrTreasuries(k),
  (k) => isOfTheBotsBandsOrBoughtLand(k),
  (k) => isOfTheBotsWayOfPlay(k),
  (k) => isOfTheBotsPracticeWanderersOrFallen(k),
  (k) =>
    k.startsWith(THE_BOTS_STATISTICS) &&
    !isOneOfTheBotsResults(k) &&
    !isOfTheBotsWarsOrTreasuries(k) &&
    !isOfTheBotsBandsOrBoughtLand(k) &&
    !isOfTheBotsWayOfPlay(k) &&
    !isOfTheBotsPracticeWanderersOrFallen(k),
];

/** The statistics of group `inIt` some game of `games` has, each with its slice. */
const theStatisticsIn = (games: readonly { stats: Stats }[], inIt: (key: string) => boolean): Set<string> =>
  new Set(games.flatMap((g) => Object.keys(g.stats).filter(inIt)));

/** The statistics only one side has, by base and in figures (with their slices): a group (the bots' results, the
 *  bots' other statistics) when no game of one side has any of it. The bots' results came after the bots' other
 *  figures, so a base with the one and none of the other counts them as a first appearance, not a change. Each kind
 *  within a group is in every game (0 where none: the fixed lists), so a kind that appears in, or goes from, every
 *  game while its group is on both sides is judged as a change, never added or retired. */
export function theStatisticsOnlyOneSideHas(
  base: readonly { stats: Stats }[],
  head: readonly { stats: Stats }[],
): { added: string[]; retired: string[]; figures: { added: number; retired: number } } {
  const bases = (keys: Set<string>) => [...new Set([...keys].map(baseOf))];
  const out: ReturnType<typeof theStatisticsOnlyOneSideHas> = {
    added: [],
    retired: [],
    figures: { added: 0, retired: 0 },
  };
  for (const inIt of THE_GROUPS_ADDED_OR_RETIRED_AS_A_WHOLE) {
    const [b, h] = [theStatisticsIn(base, inIt), theStatisticsIn(head, inIt)];
    if (!b.size) {
      out.added.push(...bases(h));
      out.figures.added += h.size;
    }
    if (!h.size) {
      out.retired.push(...bases(b));
      out.figures.retired += b.size;
    }
  }
  out.added.sort();
  out.retired.sort();
  return out;
}

/** The games that differ in anything, in the branch's order. A game missing on one side counts as played out
 *  differently. A statistic only one side has (theStatisticsOnlyOneSideHas) is no difference. */
export function compareGames(base: KeptGame[], head: KeptGame[]): GameChange[] {
  const byId = new Map(base.map((g) => [g.id, g]));
  const { added, retired } = theStatisticsOnlyOneSideHas(base, head);
  const onOneSide = new Set([...added, ...retired]);
  const out: GameChange[] = [];
  for (const h of head) {
    const b = byId.get(h.id);
    if (!b) {
      out.push(missing(h));
      continue;
    }
    const theDiff = diffGame(b, h);
    const d = theDiff && { ...theDiff, stats: theDiff.stats.filter((k) => !onOneSide.has(baseOf(k))) };
    if (!d) continue;
    const sameCases = JSON.stringify(b.cases) === JSON.stringify(h.cases);
    if (d.firstTurn == null && !d.results && !d.sections.length && !d.stats.length && sameCases) continue;
    const sections = [...new Set([...Object.keys(b.report ?? {}), ...Object.keys(h.report ?? {})])];
    const part = (g: KeptGame, k: string, i: number) => g.report?.[k]?.[i] ?? '-';
    const state =
      d.columns.includes('state') ||
      d.turns != null ||
      d.results ||
      JSON.stringify(b.cases) !== JSON.stringify(h.cases);
    const reportPlayed = d.columns.includes('report') || sections.some((k) => part(b, k, 0) !== part(h, k, 0));
    const besideTheState = BESIDE_THE_STATE.filter((c) => (c === 'report' ? reportPlayed : d.columns.includes(c)));
    const play = state || reportPlayed || d.columns.some(PLAY_COLUMN);
    const words =
      d.columns.some((c) => WORD_COLUMNS.has(c as TurnColumn)) || sections.some((k) => part(b, k, 1) !== part(h, k, 1));
    const writes = d.columns.includes('writes');
    const stateAlone =
      d.columns.includes('state') &&
      d.columns.every((c) => c === 'state' || c === 'writes') &&
      d.turns == null &&
      !d.results &&
      sameCases &&
      !d.sections.length &&
      !d.stats.length;
    out.push({
      id: h.id,
      play,
      state,
      stateAlone,
      besideTheState,
      words,
      writes,
      firstTurn: d.firstTurn,
      stats: d.stats,
    });
  }
  const heads = new Set(head.map((g) => g.id));
  for (const b of base) {
    if (!heads.has(b.id)) out.push(missing(b));
  }
  return out;
}

/** A game one side doesn't have: everything differs. */
const missing = (g: KeptGame): GameChange => ({
  id: g.id,
  play: true,
  state: true,
  stateAlone: false,
  besideTheState: [...BESIDE_THE_STATE],
  words: true,
  writes: true,
  firstTurn: 1,
  stats: Object.keys(g.stats),
});

/** What changed beside the state in the games whose state is the same, in words ("the GM log's fields"). */
function besideTheStateInWords(changes: GameChange[]): string {
  const changed = new Set(changes.filter((c) => c.play && !c.state).flatMap((c) => c.besideTheState));
  const words = BESIDE_THE_STATE.filter((c) => changed.has(c)).map((c) => BESIDE_THE_STATE_WORDS[c]);
  return words.length > 1
    ? `${words.slice(0, -1).join(', ')} and ${words.at(-1) ?? ''}`
    : (words[0] ?? 'what the turns record beside it');
}

/** How many games played out differently, of those still being played at the first turn any of them differs (a game
 *  that ended before it can't differ). */
export function playedShare(
  changes: GameChange[],
  base: KeptGame[],
): { played: number; running: number; from: number } {
  const played = changes.filter((c) => c.play);
  if (!played.length) return { played: 0, running: base.length, from: 1 };
  const from = Math.min(...played.map((c) => c.firstTurn ?? 1));
  return { played: played.length, running: base.filter((g) => g.turns.length >= from).length, from };
}

/** The class of change, from how many of the base's games differ and how. */
export function classify(changes: GameChange[], base: KeptGame[]): ChangeClass {
  if (!changes.length) return 'no change';
  const { played, running } = playedShare(changes, base);
  if (!played) {
    if (changes.some((c) => c.words)) return 'wording only';
    // A game differs only in what it played, its words, its writes or its figures: with none of the first three, the
    // figures alone.
    return changes.some((c) => c.writes) ? 'writes only' : 'statistics only';
  }
  return played >= RESHAPE_SHARE * running ? 'reshape' : 'rule change';
}

/** Whether a replay matches its side's game up to the replay's last turn (the replay stops there; the game may play
 *  on), so its GM log is the one that was hashed. No game on that side: it doesn't. */
export const theReplayMatchesItsGame = (replay: { turns: readonly string[] }, game: KeptGame | undefined): boolean =>
  game?.turns.slice(0, replay.turns.length).join() === replay.turns.join();

/** The games to replay to find where they first differ: those that played out differently (or, for wording only,
 *  those whose words differ), MAX_REPLAYS at most, in matrix order. None for writes only: the GM log is the same. */
export function gamesToReplay(changes: GameChange[], cls: ChangeClass): { id: string; turn: number }[] {
  if (cls === 'writes only') return [];
  const picked = changes.filter((c) => (cls === 'wording only' ? c.words : c.play) && c.firstTurn != null);
  return picked.slice(0, MAX_REPLAYS).map((c) => ({ id: c.id, turn: c.firstTurn ?? 1 }));
}

/** What the first differing log line was about, in game terms (the log line's `type`). */
const KINDS: Readonly<Record<string, string>> = {
  combat: 'a battle',
  move: 'a move',
  explore: 'exploring',
  hire: 'hiring, recruiting or training',
  spy: 'spying',
  item: 'an item',
  message: 'a message',
  enemy: "an enemy's move",
  system: 'a roll or a notice',
};

/** A log line's `phase`, in words: the data file's KC_PHASE_NAMES (the test checks they agree). */
export const PHASES = ['Spring', 'Early Summer', 'Late Summer', 'Fall', 'Early Winter', 'End of Turn'];

/** Where one game's two runs part, within the first turn that differs. */
export interface FirstDiff {
  id: string;
  turn: number;
  /** The season the line is in ("Late Summer"), from the log's season lines. */
  season: string | null;
  /** The battle the line is part of ("Battle for Feralpeak"). */
  battle: string | null;
  /** What the line was about, in game terms (KINDS); 'no log line' if the turn's log is the same. */
  kind: string;
  /** The base branch's line and the branch's, in words; null where that run has no line there. */
  before: string | null;
  after: string | null;
  /** The words are the same but something else in the line differs: its fields. */
  detail: string[];
  /** Lines of this turn whose words alone differ. */
  reworded: number;
  /** The turn's GM-log lines, compared by position: how many each side has, how many of those both have differ in
   *  their words (and perhaps their fields too), and how many in their fields alone. The published report shows
   *  these, never the lines. */
  lines: { before: number; after: number; words: number; fields: number };
}

/** A log line's words as a reader sees them: the bold marks dropped, a battle's force line in short. */
export function lineText(e: LogEntry | undefined): string | null {
  if (!e) return null;
  let t = typeof e.text === 'string' ? e.text : JSON.stringify(e.text ?? '');
  if (t.startsWith('⚑FORCE⚑')) {
    try {
      const f = JSON.parse(t.slice('⚑FORCE⚑'.length)) as {
        name?: string;
        verb?: string;
        armies?: { quality?: string; type?: string }[];
      };
      const units = (f.armies ?? []).map((a) => [a.quality, a.type].filter(Boolean).join(' '));
      t = `⚔ ${f.name ?? '?'} ${f.verb ?? ''} ${units.length ? units.join(', ') : 'no armies'}`;
    } catch {
      // shown as written
    }
  }
  t = t.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  return t.length > 240 ? t.slice(0, 239) + '…' : t;
}

const withoutText = (e: LogEntry | undefined) => JSON.stringify({ ...e, text: undefined });

/** Where the base's and the branch's GM logs of `turn` part. */
export function firstDifference(id: string, turn: number, base: LogEntry[], head: LogEntry[]): FirstDiff {
  let i = 0;
  while (i < Math.max(base.length, head.length) && JSON.stringify(base[i]) === JSON.stringify(head[i])) i++;
  let reworded = 0;
  const lines = { before: base.length, after: head.length, words: 0, fields: 0 };
  for (let j = 0; j < Math.min(base.length, head.length); j++) {
    const sameWords = base[j]?.text === head[j]?.text;
    const sameFields = withoutText(base[j]) === withoutText(head[j]);
    if (!sameWords && sameFields) reworded++;
    if (!sameWords) lines.words++;
    else if (!sameFields) lines.fields++;
  }
  if (i >= Math.max(base.length, head.length)) {
    return {
      id,
      turn,
      season: null,
      battle: null,
      kind: 'no log line',
      before: null,
      after: null,
      detail: [],
      reworded,
      lines,
    };
  }
  const log = i < head.length ? head : base;
  const line = log[i];
  const phase = typeof line?.['phase'] === 'number' ? line['phase'] : null;
  // The battle this line is part of: the last battle heading before it in the same season.
  let battle: string | null = null;
  for (let j = 0; j <= i; j++) {
    if (log[j]?.['phase'] !== phase) continue;
    const b = /^⚔ \*\*(Battle for [^*]+)\*\*/.exec(typeof log[j]?.text === 'string' ? String(log[j]?.text) : '');
    if (b) battle = b[1] ?? null;
  }
  const season = phase == null ? null : (PHASES[phase] ?? null);
  const type = typeof line?.type === 'string' ? line.type : '';
  let before = lineText(base[i]);
  let after = lineText(head[i]);
  // Words that differ only in spacing or bold marks look the same once shown: show them as written, in quotes.
  if (before != null && before === after && base[i]?.text !== head[i]?.text) {
    before = JSON.stringify(base[i]?.text);
    after = JSON.stringify(head[i]?.text);
  }
  const detail =
    base[i] && head[i]
      ? [...new Set([...Object.keys(base[i] ?? {}), ...Object.keys(head[i] ?? {})])].filter(
          (k) => k !== 'text' && JSON.stringify(base[i]?.[k]) !== JSON.stringify(head[i]?.[k]),
        )
      : [];
  return {
    id,
    turn,
    season,
    battle: type === 'combat' ? battle : null,
    kind: KINDS[type] ?? (type || 'a log line'),
    before,
    after,
    detail,
    reworded,
    lines,
  };
}

/** Each scripted case's count over `base`'s games and over `head`'s, by its name, in CASE_NAMES' order. */
export function theScriptedCasesCounted(
  base: KeptGame[],
  head: KeptGame[],
): { name: string; base: number; head: number }[] {
  const [b, h] = [totalCases(base), totalCases(head)];
  return Object.entries(CASE_NAMES).map(([k, name]) => ({
    name,
    base: b[k as keyof Cases],
    head: h[k as keyof Cases],
  }));
}

/** One figure in the report. */
export interface Line {
  key: string;
  label: string;
  base: string;
  head: string;
  diff: string;
  range95: string;
  verdict: Verdict;
  /** The games whose value of it differs. */
  games: number;
  z: number;
}

export interface Report {
  class: ChangeClass;
  /** One line, in game terms: what a maintainer reads first. */
  verdict: string;
  games: {
    changed: number;
    total: number;
    /** Of those that played out differently, the games whose saved state differs. */
    stateChanged: number;
    /** The games still being played at turn `from`, the first turn any game differs. */
    running: number;
    from: number;
    bots: [changed: number, total: number];
    scripted: [number, number];
  };
  /** What changed beside the state in the games whose saved state is the same, in words ('' if none). */
  besideTheState: string;
  /** Every game that differs differs in its saved state alone (and the writes it goes into). */
  onlyTheSavedGame: boolean;
  firstDiffs: FirstDiff[];
  /** Why some replays aren't shown. */
  replayNotes: string[];
  /** The bot games' figures beyond the noise, biggest first: the headline ones and their slices apart. */
  changes: Line[];
  slices: Line[];
  /** Slices that changed with too few cases to tell. */
  tooFew: string[];
  /** The scripted games' figures beyond the noise; while those games are too few to label (under paired.ts's
   *  MIN_GAMES), their figures that differ, each "too few games to tell". */
  scripted: Line[];
  /** Each scripted case's count over all the games, the base's and the branch's: shown, never failed (run.ts fails a
   *  set only where a case is 0), so a count that falls is seen. */
  scriptedCases: { name: string; base: number; head: number }[];
  /** The strict overall answer (paired.ts): the headline figures that moved once the bar is raised for their number. */
  meaningful: Line[];
  /** Statistics that changed though every game played out the same (they read the log's lines by their kind:
   *  stats.ts THE_KINDS_OF_LINE_THE_CHASE_FIGURES_ARE_READ_FROM). */
  statsFromWords: string[];
  /** For "statistics only": each figure that changed (its slices with it), in how many games, and whether it is one
   *  of the bots' statistics (counted by key) or read from the GM log's kinds of line (stats.ts). */
  figuresAlone: { figure: string; games: number; bots: boolean }[];
  /** The branch's games differ from its committed baseline (CI fails until it's updated). */
  baselineStale: boolean;
  /** The games whose writes to the database differ, with the first turn that does (any column). */
  writes: { id: string; firstTurn: number | null }[];
  /** Hash columns the base's baseline doesn't have, so not compared (it's from before they were added). */
  notCompared: TurnColumn[];
  /** Every realm's report (every-realm.ts): the branch's, against the base's committed reports.json. */
  everyRealm: EveryRealm;
  /** The statistics only one side has (the bots' group as a whole), by base and in figures: added by the branch, or
   *  retired by it (not compared). */
  statistics: ReturnType<typeof theStatisticsOnlyOneSideHas>;
  /** The bots' statistics of the branch's games, by alignment and race (B-17d): its markdown lines. */
  bots: string[];
}

/** Every realm's report, as the report tells it: not played; played, with no baseline on the base to compare with; or
 *  compared, with the games that differ. */
export type EveryRealm =
  | { played: false }
  | { played: true; reports: number; games: number; compared: false }
  | { played: true; reports: number; games: number; compared: true; differ: { id: string; line: string }[] };

/** The branch's every-realm games (null: not played) against the base's (null: it has none). */
export function compareEveryRealm(base: ReportsGame[] | null, head: ReportsGame[] | null): EveryRealm {
  if (!head) return { played: false };
  const played = { played: true as const, reports: reportsIn(head), games: head.length };
  if (!base?.length) return { ...played, compared: false };
  const differ = compareReports(base, head).map((d) => ({ id: d.id, line: describeReportsDiff(d) }));
  return { ...played, compared: true, differ };
}

const moved = (c: Change) => c.verdict === 'clear change' || c.verdict === 'possible change';
/** A figure that differs in games too few to label (paired.ts's MIN_GAMES): shown, with no label of a change. */
const differsInTooFewGames = (c: Change) =>
  c.verdict === 'too few games to tell' && c.diff !== 0 && Number.isFinite(c.diff);
const biggestFirst = (a: Line, b: Line) =>
  a.verdict !== b.verdict
    ? a.verdict === 'clear change'
      ? -1
      : 1
    : Math.abs(a.z) === Math.abs(b.z)
      ? 0
      : Math.abs(b.z) - Math.abs(a.z);

function lines(base: KeptGame[], head: KeptGame[], ids: string[]): Change[] {
  const b = new Map(base.map((g) => [g.id, g.stats]));
  const h = new Map(head.map((g) => [g.id, g.stats]));
  const { added, retired } = theStatisticsOnlyOneSideHas(base, head);
  const onOneSide = new Set([...added, ...retired]);
  return compareRuns(
    ids.map((id) => b.get(id) ?? {}),
    ids.map((id) => h.get(id) ?? {}),
  ).filter((c) => !onOneSide.has(baseOf(c.key)));
}

function toLine(c: Change, base: KeptGame[], head: KeptGame[], ids: string[]): Line {
  const b = new Map(base.map((g) => [g.id, g.stats]));
  const h = new Map(head.map((g) => [g.id, g.stats]));
  const games = ids.filter(
    (id) => valueOf(b.get(id) ?? {}, c.key).join() !== valueOf(h.get(id) ?? {}, c.key).join(),
  ).length;
  return {
    key: c.key,
    label: label(c.key),
    base: show(c.key, c.base),
    head: show(c.key, c.head),
    diff: showDiff(c.key, c.diff),
    range95: showRange(c.key, c.range95),
    verdict: c.verdict,
    games,
    z: c.z,
  };
}

const figure = (l: Line) => `${l.label}: ${l.base} → ${l.head} (${l.verdict})`;

/** The headline when games played out differently but every game's saved state is the same. */
const nothingInPlay = (beside: string, played: number, total: number) =>
  "Nothing in play changed: every game's saved state is the same as before, turn by turn. " +
  `Only ${beside} changed, in ${String(played)} of ${String(total)} games.`;

/** The headline when every game that differs differs in its saved state alone. It claims no more than was compared: a
 *  change to play can show in no line. */
const onlyTheSavedGameDiffers = (changed: number, total: number) =>
  `Only the saved game differs, in ${String(changed)} of ${String(total)} games: the GM log, the telemetry, the ` +
  "scripted realm's report, the figures and every word are the same, turn by turn. That is expected of a change to " +
  'what the game keeps. But it can also be a change to play that shows in no line, so say in the pull request which ' +
  'it is.';

export function buildReport(input: {
  base: KeptGame[];
  head: KeptGame[];
  firstDiffs?: FirstDiff[];
  replayNotes?: string[];
  baselineStale?: boolean;
  everyRealm?: EveryRealm;
}): Report {
  const { base, head } = input;
  const changes = compareGames(base, head);
  const cls = classify(changes, base);
  const share = playedShare(changes, base);
  const ids = (group: string) => head.filter((g) => g.id.startsWith(group)).map((g) => g.id);
  const bots = ids('bots');
  const scriptedIds = ids('scripted');
  const playedIn = (list: string[]) => changes.filter((c) => c.play && list.includes(c.id)).length;
  const played = changes.filter((c) => c.play).length;

  const botChanges = lines(base, head, bots);
  const all = botChanges.filter(moved).map((c) => toLine(c, base, head, bots));
  const isSlice = (l: Line) => l.key.includes(' | ');
  const meaningful = meaningfulChanges(botChanges).map((c) => toLine(c, base, head, bots));
  const tooFew = botChanges
    .filter((c) => c.verdict === 'too few to tell' && c.key.includes(' | ') && c.diff !== 0)
    .map((c) => label(c.key));
  const scripted = lines(base, head, scriptedIds)
    .filter((c) => moved(c) || differsInTooFewGames(c))
    .map((c) => toLine(c, base, head, scriptedIds))
    .sort(biggestFirst);
  const statsFromWords = cls === 'wording only' ? [...new Set(changes.flatMap((c) => c.stats))].map(label) : [];
  const figuresAlone =
    cls === 'statistics only'
      ? [...new Set(changes.flatMap((c) => c.stats.map(baseOf)))].sort().map((b) => ({
          figure: label(b),
          games: changes.filter((c) => c.stats.some((k) => baseOf(k) === b)).length,
          bots: b.startsWith(THE_BOTS_STATISTICS),
        }))
      : [];

  const total = head.length;
  const everyRealm = input.everyRealm ?? { played: false };
  const aReportDiffers = everyRealm.played && everyRealm.compared && everyRealm.differ.length > 0;
  const onlyTheSavedGame = changes.length > 0 && changes.every((c) => c.stateAlone) && !aReportDiffers;
  const stateChanged = changes.filter((c) => c.state).length;
  const besideOnly = played - stateChanged;
  const beside = besideTheStateInWords(changes);
  const besideTooIn = (n: number) => `in ${String(n)} of them, only ${beside} changed, not the saved state`;
  const meaningfulWords = meaningful.length
    ? `a meaningful change in ${meaningful.map(figure).join('; ')}.`
    : 'no meaningful change.';
  const top = [...all].sort(biggestFirst).slice(0, SHOWN);
  const beyondTheNoise = top.length
    ? `Beyond the noise: ${top.map(figure).join('; ')}${all.length > SHOWN ? `; and ${String(all.length - SHOWN)} more` : ''}.`
    : 'No figure moved beyond the noise.';
  let verdict: string;
  if (onlyTheSavedGame) verdict = onlyTheSavedGameDiffers(changes.length, total);
  else
    switch (cls) {
      case 'no change':
        verdict = `No change: all ${String(total)} games played out exactly as before.`;
        break;
      case 'wording only':
        verdict = `Wording only: the words changed in ${String(changes.length)} of ${String(total)} games, and every game played out exactly as before.`;
        break;
      case 'statistics only':
        verdict = `Nothing in play changed, nor any game's words: only the figures the matrix counts did, in ${String(changes.length)} of ${String(total)} games.`;
        break;
      case 'writes only':
        verdict = `Nothing in play changed, but what the game writes to the database did, in ${String(changes.length)} of ${String(total)} games. Every game played out exactly as before, in the same words.`;
        break;
      case 'reshape':
        if (!stateChanged) {
          verdict = `${nothingInPlay(beside, played, total)} Judged as a whole: ${meaningfulWords}`;
          break;
        }
        verdict =
          (share.running === total && share.from === 1
            ? `Every game played out differently (${String(played)} of ${String(total)}${besideOnly ? `; ${besideTooIn(besideOnly)}` : ''}), as when the order of the dice changes, `
            : `${String(played)} of the ${String(share.running)} games still being played at turn ${String(share.from)} played out differently from then on${besideOnly ? ` (${besideTooIn(besideOnly)})` : ''}, as when the order of the dice changes, `) +
          `so the games are judged as a whole: ${meaningfulWords}`;
        break;
      case 'rule change':
        verdict = stateChanged
          ? `Play changed in ${String(stateChanged)} of ${String(total)} games` +
            (besideOnly ? `; in ${String(besideOnly)} more, only ${beside} changed` : '') +
            `. ${beyondTheNoise}`
          : `${nothingInPlay(beside, played, total)} ${beyondTheNoise}`;
        break;
    }

  return {
    class: cls,
    verdict,
    games: {
      changed: cls === 'wording only' || cls === 'statistics only' ? changes.length : played,
      total,
      stateChanged,
      running: share.running,
      from: share.from,
      bots: [playedIn(bots), bots.length],
      scripted: [playedIn(scriptedIds), scriptedIds.length],
    },
    besideTheState: beside,
    onlyTheSavedGame,
    firstDiffs: input.firstDiffs ?? [],
    replayNotes: input.replayNotes ?? [],
    changes: all.filter((l) => !isSlice(l)).sort(biggestFirst),
    slices: all.filter(isSlice).sort(biggestFirst),
    tooFew,
    scripted,
    scriptedCases: theScriptedCasesCounted(base, head),
    meaningful,
    statsFromWords,
    figuresAlone,
    baselineStale: input.baselineStale ?? false,
    writes: changes.filter((c) => c.writes).map((c) => ({ id: c.id, firstTurn: c.firstTurn })),
    notCompared: columnsNotKept(base),
    everyRealm,
    statistics: theStatisticsOnlyOneSideHas(base, head),
    bots: theBotsStatisticsSection(head),
  };
}

/** A hash column in words, for a reader who doesn't know the matrix. */
const COLUMN_WORDS: Readonly<Partial<Record<TurnColumn, string>>> = {
  writes: 'what each turn writes to the database',
};

// Markdown. Log lines go in code blocks, so nothing in them is read as markup, a link or a mention.
const code = (t: string) => t.replace(/```/g, 'ʼʼʼ');

function where(d: FirstDiff): string {
  const at = [`turn ${String(d.turn)}`, d.season, d.battle].filter(Boolean).join(', ');
  return `**${d.id}**, ${at}: ${d.kind}`;
}

function diffBlock(d: FirstDiff): string[] {
  if (d.kind === 'no log line') return ["  The turn's log is the same: the first difference is in the saved game."];
  const out = ['  ```diff'];
  out.push(
    d.before == null ? '  - (no line here: the game had ended or the log was shorter)' : `  - ${code(d.before)}`,
  );
  out.push(d.after == null ? '  + (no line here: the game had ended or the log was shorter)' : `  + ${code(d.after)}`);
  out.push('  ```');
  if (d.detail.length) out.push(`  The line also differs in: ${d.detail.join(', ')}.`);
  return out;
}

function table(rows: Line[]): string[] {
  return [
    '| Figure | Before | After | Change (95% range) | How sure | Games it changed in |',
    '|---|---|---|---|---|---|',
    ...rows.map(
      (l) => `| ${l.label} | ${l.base} | ${l.head} | ${l.diff} (${l.range95}) | ${l.verdict} | ${String(l.games)} |`,
    ),
  ];
}

function capped(rows: Line[], what: string): string[] {
  if (rows.length <= SHOWN_ROWS) return table(rows);
  return [
    ...table(rows.slice(0, SHOWN_ROWS)),
    '',
    `<details><summary>Show all ${String(rows.length)} ${what}</summary>`,
    '',
    ...table(rows.slice(SHOWN_ROWS)),
    '',
    '</details>',
  ];
}

/** The games whose writes changed, and from which turn: the first few, then a "show all". */
function writesList(games: Report['writes']): string[] {
  const item = (g: Report['writes'][number]) =>
    `- **${g.id}**${g.firstTurn != null ? `, from turn ${String(g.firstTurn)}` : ''}`;
  const out = games.slice(0, SHOWN).map(item);
  if (games.length > SHOWN) {
    out.push('', `<details><summary>Show all ${String(games.length)}</summary>`, '', ...games.slice(SHOWN).map(item));
    out.push('', '</details>');
  }
  return out;
}

const count = (n: number) => n.toLocaleString('en-GB');

/** Every realm's report in one line, and the games that differ. */
function everyRealmLines(e: EveryRealm): string[] {
  if (!e.played) return ["**Every realm's report:** not played in this run.", ''];
  const reports = `${count(e.reports)} reports in ${String(e.games)} games`;
  if (!e.compared)
    return [
      `**Every realm's report:** ${reports}; the base branch has no baseline of them yet, so they weren't compared.`,
      '',
    ];
  if (!e.differ.length) return [`**Every realm's report:** identical (${reports}).`, ''];
  const item = (d: { id: string; line: string }) => `- **${d.id}**: ${d.line}`;
  const out = [
    `**Every realm's report:** differs in ${String(e.differ.length)} of ${String(e.games)} games (${reports}):`,
    '',
    ...e.differ.slice(0, SHOWN).map(item),
  ];
  if (e.differ.length > SHOWN)
    out.push(
      '',
      `<details><summary>Show all ${String(e.differ.length)}</summary>`,
      '',
      ...e.differ.slice(SHOWN).map(item),
      '',
      '</details>',
    );
  out.push('');
  return out;
}

/** Each replayed game's first differing turn, in counts of GM-log lines. */
function lineCounts(diffs: FirstDiff[]): string[] {
  return [
    '| Game | Turn | GM-log lines, before → after | Lines whose words differ | Lines that differ only in their fields |',
    '|---|---|---|---|---|',
    ...diffs.map(
      ({ id, turn, lines: l }) =>
        `| ${id} | ${String(turn)} | ${String(l.before)} → ${String(l.after)} | ${String(l.words)} | ${String(l.fields)} |`,
    ),
  ];
}

/** The report's two forms: the one CI publishes counts the GM log's lines; the one with the lines quotes them. */
export type ReportForm = 'counts only' | 'with the lines';

/** The report's text in `form` (without the comment's marker: the posting workflow adds that): the comparison, then
 *  the bots' statistics of the branch's games. */
export function renderReport(r: Report, form: ReportForm = 'counts only'): string {
  const comparison = theComparison(r, form);
  return r.bots.length ? `${comparison}\n${r.bots.join('\n')}\n` : comparison;
}

function theComparison(r: Report, form: ReportForm): string {
  const out = ['## Balance report', '', `**${r.verdict}**`, '', ...everyRealmLines(r.everyRealm)];
  const { added, retired, figures } = r.statistics;
  if (added.length + retired.length)
    out.push(
      [
        added.length
          ? `${String(added.length)} statistics (${String(figures.added)} figures with their slices) are new in this pull request`
          : '',
        retired.length
          ? `${String(retired.length)} statistics (${String(figures.retired)} figures with their slices) are gone from it`
          : '',
      ]
        .filter(Boolean)
        .join(', and ') + ': no game differs by them, and they are not compared.',
      '',
    );
  if (r.baselineStale) {
    out.push(
      "⚠️ These games differ from this pull request's committed baseline, so CI's balance job fails: if the change " +
        'is meant, run `npm run balance:update` and commit the baseline.',
      '',
    );
  }
  if (r.notCompared.length) {
    out.push(
      `The base branch's baseline doesn't record ${r.notCompared.map((c) => COLUMN_WORDS[c] ?? c).join(' or ')} yet, ` +
        'so that was not compared. It is compared from the next pull request on.',
      '',
    );
  }
  if (r.class === 'no change') {
    out.push('Every game of the balance matrix (60 seeded games) is identical: hashes, results and figures.');
    return out.join('\n') + '\n';
  }
  if (r.class === 'writes only') {
    out.push(
      '### What the game writes to the database',
      '',
      'Every game played out the same, so players see no difference. But in these games, at least one turn saved ' +
        'its results to the database differently: a different filter, a field added or left out, or the writes in ' +
        'another order. That is expected only of a change to how the game saves. If this pull request is not meant ' +
        'to change that, it is a mistake.',
      '',
      ...writesList(r.writes),
    );
    return out.join('\n') + '\n';
  }
  if (r.class === 'statistics only') {
    const where = (f: { bots: boolean }) =>
      f.bots
        ? "the bots' statistics, counted by key in `tools/the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts`"
        : "read from the GM log's kinds of line in `tools/the-seeded-games-their-setup-and-their-figures/stats.ts`";
    out.push(
      '### The figures that changed',
      '',
      'Every game played out the same, in the same words, so players see no difference. Only these figures, which ' +
        'the matrix counts from each game, changed: expected of a change to how a figure is counted.',
      '',
      ...r.figuresAlone.map(
        (f) => `- ${f.figure} (in ${String(f.games)} game${f.games === 1 ? '' : 's'}): ${where(f)}`,
      ),
    );
    return out.join('\n') + '\n';
  }
  const [bc, bt] = r.games.bots;
  const [sc, st] = r.games.scripted;
  const besideOnly = r.games.changed - r.games.stateChanged;
  out.push(
    r.class === 'wording only'
      ? `${String(r.games.changed)} of ${String(r.games.total)} games have different words; none played out differently.`
      : r.onlyTheSavedGame
        ? `In ${String(r.games.changed)} of ${String(r.games.total)} games, only the saved game differs.`
        : !r.games.stateChanged
          ? `${String(r.games.changed)} of ${String(r.games.total)} games differ beyond their words, but in none of them did the saved state: only ${r.besideTheState} changed.`
          : besideOnly
            ? `${String(r.games.changed)} of ${String(r.games.total)} games differ beyond their words (${String(bc)} of the ${String(bt)} computer-played games and ${String(sc)} of the ${String(st)} with a scripted realm): in ${String(r.games.stateChanged)}, play changed; in ${String(besideOnly)}, only ${r.besideTheState} changed, not the saved state.`
            : `${String(r.games.changed)} of ${String(r.games.total)} games played out differently: ${String(bc)} of the ${String(bt)} computer-played games and ${String(sc)} of the ${String(st)} with a scripted realm.`,
    '',
  );
  const writesBeyondWords = r.class === 'wording only' ? r.writes.length : 0;
  if (writesBeyondWords) {
    out.push(
      `⚠️ In ${String(writesBeyondWords)} game${writesBeyondWords === 1 ? '' : 's'}, what the game writes to the ` +
        'database changed beyond the words: expected only of a change to how the game saves.',
      '',
      ...writesList(r.writes),
      '',
    );
  }
  if (r.statsFromWords.length) {
    out.push(
      `⚠️ Some figures changed though no game played out differently: ${r.statsFromWords.join('; ')}. They read the ` +
        "log's lines by their kind (tools/the-seeded-games-their-setup-and-their-figures/stats.ts, THE_KINDS_OF_LINE_THE_CHASE_FIGURES_ARE_READ_FROM): " +
        "update the kinds there with the engine's lines.",
      '',
    );
  }

  out.push(
    r.class === 'wording only'
      ? '### Words that changed'
      : r.games.stateChanged && !r.onlyTheSavedGame
        ? '### Where the games first played out differently'
        : '### Where the games first differ',
    '',
  );
  if (r.firstDiffs.length) {
    const n = r.firstDiffs.length;
    out.push(
      `${String(n)} changed game${n === 1 ? ' was' : 's were'} replayed on both sides, each up to the first turn that ` +
        "differs. That turn's GM-log lines, counted (the report that `npm run balance:report` writes outside CI " +
        'shows them):',
      '',
      ...lineCounts(r.firstDiffs),
      '',
      'Lines are compared by position, so a line added or left out makes the lines after it differ.' +
        (r.class === 'wording only'
          ? ` In those turns, ${String(r.firstDiffs.reduce((t, d) => t + d.reworded, 0))} log lines were reworded, and nothing else in them changed.`
          : ''),
    );
    if (r.firstDiffs.some((d) => d.kind === 'no log line'))
      out.push(
        'A game with no differing line has the same GM log that turn: the first difference is in the saved game.',
      );
    if (form === 'with the lines') {
      const groups = new Map<string, number>();
      for (const d of r.firstDiffs) groups.set(d.kind, (groups.get(d.kind) ?? 0) + 1);
      out.push(
        '',
        `Of the ${String(n)} game${n === 1 ? '' : 's'} replayed on both sides, the first difference was in ` +
          [...groups]
            .sort((a, b) => b[1] - a[1])
            .map(([k, c]) => `${k} (${String(c)})`)
            .join(', ') +
          '.',
        '',
      );
      const example = (d: FirstDiff) => [`- ${where(d)}`, ...diffBlock(d)];
      out.push(...r.firstDiffs.slice(0, SHOWN).flatMap(example));
      if (n > SHOWN) {
        out.push('', `<details><summary>Show all ${String(n)}</summary>`, '');
        out.push(...r.firstDiffs.slice(SHOWN).flatMap(example));
        out.push('', '</details>');
      }
    }
  } else {
    out.push('No game was replayed.');
  }
  if (r.replayNotes.length) out.push('', ...r.replayNotes.map((n) => `- ${n}`));
  out.push('');

  if (r.class !== 'wording only') {
    if (r.class === 'reshape') {
      out.push(
        '### The figures, judged as a whole',
        '',
        r.meaningful.length
          ? 'These moved more than chance would, even with the bar raised for the number of figures compared:'
          : 'No headline figure moved more than chance would, with the bar raised for the number of figures compared.',
        '',
      );
      if (r.meaningful.length) out.push(...table(r.meaningful), '');
      if (r.changes.length + r.slices.length) {
        out.push(
          `<details><summary>${String(r.changes.length + r.slices.length)} figures beyond the noise at the usual bar (with this many, a few are expected by chance)</summary>`,
          '',
          ...table([...r.changes, ...r.slices]),
          '',
          '</details>',
          '',
        );
      }
    } else {
      out.push('### The changes, biggest first', '');
      out.push(...(r.changes.length ? capped(r.changes, 'figures') : ['No headline figure moved beyond the noise.']));
      out.push('', '### The slices that moved', '');
      out.push(...(r.slices.length ? capped(r.slices, 'slices') : ['No slice moved beyond the noise.']));
      if (r.tooFew.length) {
        out.push(
          '',
          `Too few to tell (try a scenario): ${r.tooFew.slice(0, SHOWN_ROWS).join('; ')}${r.tooFew.length > SHOWN_ROWS ? `; and ${String(r.tooFew.length - SHOWN_ROWS)} more` : ''}.`,
        );
      }
      out.push('');
    }
    out.push('### The games with a scripted realm', '');
    const scriptedGames = String(r.games.scripted[1]);
    const tooFewGames = r.games.scripted[1] < MIN_GAMES;
    if (tooFewGames) {
      out.push(
        ...(r.scripted.length
          ? [
              `The ${scriptedGames} games with a scripted realm are too few games to tell a change from chance: the noise rule labels a figure only from ${String(MIN_GAMES)} games. Their figures that differ, with no label:`,
              '',
              ...capped(r.scripted, 'figures'),
            ]
          : [`No figure of the ${scriptedGames} games with a scripted realm differs.`]),
      );
    } else {
      out.push(
        ...(r.scripted.length
          ? capped(r.scripted, 'figures')
          : [`No figure of the ${scriptedGames} games with a scripted realm moved beyond the noise.`]),
      );
    }
    out.push(
      '',
      'Each scripted case, counted over all the games (a count that falls is shown here, not failed):',
      '',
      '| Scripted case | Base | This branch |',
      '|---|---:|---:|',
      ...r.scriptedCases.map((c) => `| ${c.name} | ${String(c.base)} | ${String(c.head)} |`),
      '',
    );
  }

  out.push(
    '<details><summary>How to read this</summary>',
    '',
    "- Each game is played twice on the same seed: once on the base branch, once on this pull request's. A rule " +
      'change leaves most games identical, so the ones that changed show what it does.',
    '- **Clear change:** chance alone would move the figure this far less than 1 time in 100. **Possible change:** ' +
      'less than 5 times in 100. **Within the noise:** more often than that. **Too few to tell:** too few cases. ' +
      `**Too few games to tell:** under ${String(MIN_GAMES)} games compared, so no figure of theirs gets a label: a ` +
      'range from so few games is too narrow, and chance alone would often read as a change.',
    `- When at least ${String(100 * RESHAPE_SHARE)}% of the games still being played when the first one changed play out differently (a reshape, such as a change in ` +
      'the order of the dice), every figure moves a little by chance, so only the headline figures are judged, with ' +
      'the bar raised for their number.',
    "- The figures come from the computer-played games; the scripted realm's games are shown apart.",
    '- **Play** changed in a game when its saved state differs at some turn. A game can differ while its state stays ' +
      "the same, in what the turns record beside it: the GM log's fields (what each line keeps beside its words, such " +
      "as the hero it is filed under), the telemetry or the scripted realm's report. And its saved state alone can " +
      'differ, when the game keeps something more that no turn plays by.',
    '- Each turn, the matrix also checks what the game writes to the database. That can change while nothing in ' +
      'play does (**writes only**): expected only when a change is about how the game saves.',
    '',
    '</details>',
  );
  return out.join('\n') + '\n';
}

/** What npm run balance:report writes and prints. */
export interface TheReportsOutputs {
  /** report.md, report.json's text and the job's summary: what CI uploads and posts as the comment. Counts only. */
  published: string;
  /** What the run prints: on CI its log is public, so the published text there. */
  log: string;
  /** The report with the lines (report-with-the-lines.md), written beside the others only outside CI. */
  withTheLines: string | null;
}

export function theReportsOutputs(r: Report, where: { onCi: boolean }): TheReportsOutputs {
  const published = renderReport(r);
  if (where.onCi) return { published, log: published, withTheLines: null };
  const withTheLines = renderReport(r, 'with the lines');
  return { published, log: withTheLines, withTheLines };
}

// The bots' statistics (B-17d, BOT-S1 and S2), from the branch's computer-played games: their answer in game terms
// first (BOT-X7), then the figures. Their changes against the base are the slices above, under the noise rule.

/** A slice's figure pooled over `games`: the mean (sum of sums over sum of counts), the games it applies to (a count),
 *  and the games with any of it (a sum). */
function pooled(
  games: readonly { stats: Stats }[],
  key: string | readonly string[],
): { mean: number; games: number; withAny: number } {
  let [sum, count, applies, withAny] = [0, 0, 0, 0];
  for (const g of games) {
    let [s, c] = [0, 0];
    for (const k of typeof key === 'string' ? [key] : key) {
      const [ks, kc] = valueOf(g.stats, k);
      s += ks;
      c += kc;
    }
    sum += s;
    count += c;
    if (c > 0) applies++;
    if (s > 0) withAny++;
  }
  return { mean: count ? sum / count : NaN, games: applies, withAny };
}

/** A base's figure over every bot realm: the alignment slices pooled (each realm is in one). */
function overAll(games: readonly { stats: Stats }[], base: string): number {
  let [sum, count] = [0, 0];
  for (const g of games)
    for (const a of KC_ALIGNMENTS) {
      const [s, c] = valueOf(g.stats, `${base} | by alignment: ${a}`);
      sum += s;
      count += c;
    }
  return count ? sum / count : NaN;
}

const aFigure = (v: number): string => (Number.isFinite(v) ? v.toFixed(v >= 10 ? 0 : 1) : '–');
const aList = (items: string[]): string =>
  items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1) ?? ''}` : (items[0] ?? '');

/** Each ability's games and uses, for the bot realms of its alignment. */
function theAbilities(games: readonly { stats: Stats }[]) {
  return THE_ABILITY_KEYS.flatMap((key) => {
    const base = theBaseOfAnAbilitysFigure(key);
    const alignment = ALIGNMENT_ABILITIES[key].alignment;
    const how = howAnAbilitysUseIsCounted(key).by;
    if (!base) return [{ key, alignment, how, games: 0, withAny: 0, mean: NaN }];
    // an ability that counts for a realm of any alignment (the risen dead's refusal): every alignment's slice
    const alignments = itCountsForARealmOfAnyAlignment(key) ? KC_ALIGNMENTS : [alignment];
    return [
      {
        key,
        alignment,
        how,
        ...pooled(
          games,
          alignments.map((a) => `${base} | by alignment: ${a}`),
        ),
      },
    ];
  });
}

/** A share in whole percents, or '–' for none. */
const aShare = (v: number): string => (Number.isFinite(v) ? `${(100 * v).toFixed(0)}%` : '–');

/** How a base's figure is written: a share in percents, any other as a number. */
const inItsForm = (base: string) => (isShare(base) ? aShare : aFigure);

/** The bots' results (B-17ax) in a line: each alignment's win share over its bot realms, beside the games no one won. */
function theBotsResultsInBrief(bots: readonly { stats: Stats }[]): string[] {
  if (!bots.some((g) => Object.keys(g.stats).some((k) => k.startsWith(WON_THE_GAME)))) return [];
  const unended = bots.filter((g) => valueOf(g.stats, 'game: ended')[0] === 0).length;
  const each = KC_ALIGNMENTS.flatMap((a) => {
    let [won, realms] = [0, 0];
    for (const g of bots) {
      const [s, c] = valueOf(g.stats, `${WON_THE_GAME} | by alignment: ${a}`);
      won += s;
      realms += c;
    }
    return realms ? [`${a} ${aShare(won / realms)} of ${String(realms)}`] : [];
  });
  return [
    `Games won, a share of each alignment's bot realms: ${aList(each)}. ${String(unended)} of the ` +
      `${String(bots.length)} games had no winner (not ended by turn 30). The Reckoning's score, whether each realm is ` +
      'still in the game and holds land at turns 10 and 20, and each ability used at all, by alignment in each mode: ' +
      'the folded table below.',
  ];
}

/** The answer, in game terms, of the bot games among `games`: what the console prints and the section leads with. */
export function theBotsStatisticsInBrief(games: readonly { id: string; stats: Stats }[]): string[] {
  const bots = games.filter((g) => g.id.startsWith('bots'));
  if (!bots.some((g) => Object.keys(g.stats).some((k) => k.startsWith(THE_BOTS_STATISTICS)))) return [];
  const abilities = theAbilities(bots);
  const counted = abilities.filter((a) => a.how !== 'not countable yet');
  const counts = counted.filter((a) => a.games > 0);
  const never = counts.filter((a) => a.withAny === 0);
  const notYet = abilities.filter((a) => a.how === 'not countable yet');
  const out = [
    `In the ${String(bots.length)} computer-played games, the bots used ${String(counts.length - never.length)} of the ` +
      `${String(counted.length)} alignment abilities counted by their use` +
      (never.length
        ? `; never used: ${aList(never.map((a) => `${anAbilityInWords(a.key)} (${itCountsForARealmOfAnyAlignment(a.key) ? 'any realm' : `the ${a.alignment} realms`}, in none of the ${String(a.games)} bot games they played)`))}.`
        : ', every one at least once.'),
  ];
  const least = KC_ALIGNMENTS.flatMap((alignment) => {
    const used = counts
      .filter((a) => a.alignment === alignment && a.withAny > 0)
      .sort((x, y) => x.withAny / x.games - y.withAny / y.games);
    const a = used[0];
    return a
      ? [`the ${alignment} realms used ${anAbilityInWords(a.key)} in ${String(a.withAny)} of ${String(a.games)} games`]
      : [];
  });
  if (least.length) out.push(`The least used of each alignment's: ${aList(least)}.`);
  out.push(
    `What isn't measured yet (the ability check passes each, by name): ${whatIsNotMeasuredYet().join('; ')}.` +
      (notYet.length
        ? ` Not counted as a use: ${String(notYet.length)} not countable yet: ${aList(notYet.map((a) => anAbilityInWords(a.key)))}.`
        : ''),
  );
  out.push(...theBotsResultsInBrief(bots));
  const reasons = THE_HYGIENES_DROPS.map((r) => ({ r, v: overAll(bots, `${ORDERS_THE_HYGIENE_DROPPED}: ${r}`) })).sort(
    (x, y) => y.v - x.v,
  );
  const goldBy = KC_ALIGNMENTS.map((a) => ({ a, v: pooled(bots, `${GOLD_UNSPENT} | by alignment: ${a}`).mean }))
    .filter((x) => Number.isFinite(x.v))
    .sort((x, y) => y.v - x.v);
  const orders = Object.keys(bots[0]?.stats ?? {})
    .map(baseOf)
    .filter((b, i, all) => b.startsWith(ORDERS_GIVEN) && all.indexOf(b) === i)
    .reduce((t, b) => t + overAll(bots, b), 0);
  out.push(
    `Each bot realm, a game: ${aFigure(orders)} orders given; ${aFigure(overAll(bots, ORDERS_THE_HYGIENE_DROPPED))} ` +
      `dropped by the hygiene (most as ${reasons[0] ? THE_HYGIENES_DROPS_IN_WORDS[reasons[0].r] : '–'}); ${aFigure(overAll(bots, PHASES_WITH_NOTHING_ELSE_TO_DO))} ` +
      `of its heroes' phases with nothing else to do; ${aFigure(overAll(bots, CASTS_LEFT_UNUSED))} casts its heroes ` +
      `could still have made in those phases (their room under the cast limits, summed over their schools: ` +
      `${aFigure(overAll(bots, ROOM_UNDER_THE_CAST_LIMITS))}). ` +
      `Gold unspent at a turn's end, a mean: ${aFigure(overAll(bots, GOLD_UNSPENT))}` +
      (goldBy.length > 1
        ? ` (most the ${goldBy[0]?.a ?? ''} realms, ${aFigure(goldBy[0]?.v ?? NaN)}; least the ${goldBy.at(-1)?.a ?? ''}, ${aFigure(goldBy.at(-1)?.v ?? NaN)}).`
        : '.'),
  );
  return out;
}

/** The bots' results (B-17ax) by alignment in each mode: a row an alignment and mode, with its realms (a count) and
 *  each ability of its own used at all, the least used first. */
function theResultsTable(bots: readonly { stats: Stats }[]): string[] {
  if (!bots.some((g) => Object.keys(g.stats).some((k) => k.startsWith(WON_THE_GAME)))) return [];
  const rows = KC_ALIGNMENTS.flatMap((a) =>
    (['normal', 'hostile'] as const).flatMap((mode) => {
      const slice = `by alignment and mode: ${a}, ${mode}`;
      const won = pooled(bots, `${WON_THE_GAME} | ${slice}`);
      const realms = bots.reduce((n, g) => n + valueOf(g.stats, `${WON_THE_GAME} | ${slice}`)[1], 0);
      if (!realms) return [];
      const abilities = THE_ABILITY_KEYS.filter((k) => ALIGNMENT_ABILITIES[k].alignment === a)
        .map((k) => ({ k, v: pooled(bots, `${ABILITY_USED_AT_ALL}${k} | ${slice}`).mean }))
        .filter((x) => Number.isFinite(x.v))
        .sort((x, y) => x.v - y.v)
        .map((x) => `${anAbilityInWords(x.k)} ${aShare(x.v)}`);
      return [
        `| ${a} | ${mode} | ${String(realms)} | ${aShare(won.mean)} | ` +
          `${aFigure(pooled(bots, `${THE_RECKONINGS_SCORE} | ${slice}`).mean)} | ` +
          [STILL_IN_THE_GAME_AT_TURN, HOLDS_LAND_AT_TURN]
            .flatMap((base) => THE_TURNS_LAND_IS_READ_AT.map((t) => `${base}${String(t)} | ${slice}`))
            .map((key) => aShare(pooled(bots, key).mean))
            .join(' | ') +
          ` | ${abilities.length ? abilities.join(', ') : '–'} |`,
      ];
    }),
  );
  return [
    "| Alignment | Bots | Realms | Won the game | The Reckoning's score (games that ended) | Still in the game at turn 10 | Still in the game at turn 20 | Holds land at turn 10 | Holds land at turn 20 | Each ability used at all (the vm half's), the least used first |",
    '|---|---|---|---|---|---|---|---|---|---|',
    ...rows,
  ];
}

/** The bots' statistics section of the report: its answer, the limits of the noise rule on it, then the figures. */
export function theBotsStatisticsSection(head: readonly { id: string; stats: Stats }[]): string[] {
  const brief = theBotsStatisticsInBrief(head);
  if (!brief.length) return [];
  const bots = head.filter((g) => g.id.startsWith('bots'));
  const gamesOf = (by: 'alignment' | 'race', v: string) =>
    bots.filter((g) => valueOf(g.stats, `${GOLD_UNSPENT} | by ${by}: ${v}`)[1] > 0).length;
  const abilities = theAbilities(bots);
  const bases = [...new Set(bots.flatMap((g) => Object.keys(g.stats).map(baseOf)))]
    .filter((b) => b.startsWith(THE_BOTS_STATISTICS) && !b.startsWith(ABILITY_USED) && !isOneOfTheBotsResults(b))
    .sort();
  const byTable = (by: 'alignment' | 'race', values: readonly string[]) => [
    `| Figure, per bot realm | All | ${values.map((v) => `${v} (${String(gamesOf(by, v))} games)`).join(' | ')} |`,
    `|---|---|${values.map(() => '---|').join('')}`,
    ...bases.map(
      (b) =>
        `| ${label(b)} | ${inItsForm(b)(overAll(bots, b))} | ${values.map((v) => inItsForm(b)(pooled(bots, `${b} | by ${by}: ${v}`).mean)).join(' | ')} |`,
    ),
  ];
  const details = (summary: string, rows: string[]) => [
    `<details><summary>${summary}</summary>`,
    '',
    ...rows,
    '',
    '</details>',
    '',
  ];
  return [
    "### The bots' choices, by alignment and race",
    '',
    ...brief.flatMap((l) => [l, '']),
    "These are this pull request's games. When a game changes, their change against the base is judged with the " +
      "comparison's other slices, by the noise rule: a slice never reaches the overall answer; many slices are judged at the usual bar, so " +
      'a few look like a change by chance; a figure with under 20 cases is too few to tell; and each alignment or ' +
      "race rests on its own games only (the number beside it). How to read them: the balance matrix's topic file.",
    '',
    ...details("Each alignment ability, for the realms of its alignment (the risen dead's refusal: of any)", [
      '| Alignment | Ability | How it is counted | Games it was used in | Uses per realm a game |',
      '|---|---|---|---|---|',
      ...abilities.map(
        (a) =>
          `| ${a.alignment} | ${anAbilityInWords(a.key)} | ${a.how} | ${a.how === 'not countable yet' ? '–' : `${String(a.withAny)} of ${String(a.games)}`} | ${aFigure(a.mean)} |`,
      ),
    ]),
    ...details("Each alignment's results, in each mode (normal or hostile bots)", theResultsTable(bots)),
    ...details('The other figures, by alignment', byTable('alignment', KC_ALIGNMENTS)),
    ...details('The other figures, by race', byTable('race', KC_HUMANOID_RACES)),
  ];
}
