// The competence bar (B-17ag; BOT-L4, A1): the new version's bots of each alignment held to the maintainers' figures
// (a maintainer's answers of 2 December 2026), read from the league's results and its report. Mode by mode (normal,
// hostile), for each alignment:
// - its win share: it fails when it is clearly more than THE_MARGIN below the seven alignments' average (the average a
//   version and a mode apart, each alignment counted alike), "clearly" meaning the gap's whole 99% range, from
//   resampling the league's deals, lies beyond the margin; a game not ended by its last turn has no winner;
// - each main order (a king's or a hero's order: THE_ALIGNMENT_ORDERS) used in at least half the games its alignment
//   plays, and each battle-time ability in at least a tenth ("available" means only that the alignment plays the game);
//   a share is held to its bar one way only: below it fails;
// - every ability, the set-up ones (counted as used when the world is made with them) and the 29 always-on ones among
//   them, used in some game, or on BOT-S3's list (the-check-that-every-alignment-ability-is-used-in-some-game.ts);
//   this check pools both modes, as BOT-S3's does on the matrix.
// A figure today's bots already miss is on THE_FIGURES_TODAYS_BOTS_MISS, with its backlog row (a maintainer's answer of
// 2 December: a list that only shrinks): a listed figure passes unless the new version is clearly worse on it than the
// version it replaces; a listed figure that meets its bar fails until it leaves the list; a figure not listed that
// misses its bar fails.
// The full league judges; the quick league only reports the bar (its slices are too thin to judge: answer 1).
import {
  ALIGNMENT_ABILITIES,
  THE_ALIGNMENT_ORDERS,
  type AlignmentAbilitySlug,
} from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { anAbilityInWords } from './labels.ts';
import { ALIGNMENTS } from './matrix.ts';
import { MIN_CASES, theRangeOfAFigureLessTheMeanOfFigures } from './paired.ts';
import { valueOf, type Stats } from './stats.ts';
import { theAbilitiesTheGamesFailOn } from './the-check-that-every-alignment-ability-is-used-in-some-game.ts';
import { HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED } from './the-count-of-each-alignment-abilitys-use-by-its-key.ts';
import type {
  ALeagueGamesResult,
  TheLeaguesSize,
} from './the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';
import {
  eachVersionsFiguresByDeal,
  type ALeaguesReport,
} from './the-leagues-report-each-figure-judged-better-no-different-or-worse.ts';
import {
  ABILITY_USED_AT_ALL,
  THE_ABILITY_KEYS,
  WON_THE_GAME,
} from './the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';

/** The maintainers' figures (a maintainer's answers of 2 December 2026: answer 1 and A1). */
export const THE_COMPETENCE_BARS_FIGURES = {
  /** An alignment's win share fails when clearly more than this below the seven alignments' average (10 points). */
  margin: 0.1,
  /** "Clearly": the gap's range at this level lies wholly beyond the margin. */
  sure: 0.99,
  /** The share of its alignment's games a main order is used in, at least. */
  aMainOrdersShare: 0.5,
  /** The share of its alignment's games a battle-time ability is used in, at least. */
  aBattleTimeAbilitysShare: 0.1,
  /** When a maintainer set them. */
  setOn: '2026-12-02',
} as const;

/** The modes the bar is judged in, each apart. */
export const THE_BARS_MODES = ['normal', 'hostile'] as const;
export type AModeOfTheBar = (typeof THE_BARS_MODES)[number];

/** The main orders: the alignment orders, from the registry. */
export const THE_MAIN_ORDERS: readonly AlignmentAbilitySlug[] = THE_ABILITY_KEYS.filter(
  (k) => k in THE_ALIGNMENT_ORDERS,
);
/** The battle-time abilities: each acts in a battle its realm fights. */
export const THE_BATTLE_TIME_ABILITIES = [
  'divine-grace',
  'savage-fury',
  'reign-of-fear',
  'the-deathless-march',
  'banner-of-fellowship',
] as const satisfies readonly AlignmentAbilitySlug[];
/** The set-up abilities: counted as used when the world is made with them. */
export const THE_SET_UP_ABILITIES: readonly AlignmentAbilitySlug[] = THE_ABILITY_KEYS.filter(
  (k) => HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED[k].by === 'the set-up',
);

/** An ability held to a share of its alignment's games: its bar. */
export function theShareAnAbilityIsHeldTo(key: AlignmentAbilitySlug): number | null {
  if (THE_MAIN_ORDERS.includes(key)) return THE_COMPETENCE_BARS_FIGURES.aMainOrdersShare;
  if ((THE_BATTLE_TIME_ABILITIES as readonly AlignmentAbilitySlug[]).includes(key))
    return THE_COMPETENCE_BARS_FIGURES.aBattleTimeAbilitysShare;
  return null;
}

/** A figure today's bots miss, listed until its row is fixed. */
export interface AFigureTodaysBotsMiss {
  readonly ability: AlignmentAbilitySlug;
  readonly mode: AModeOfTheBar;
  /** Its backlog row. */
  readonly row: `KD-${number}`;
}
/** The figures today's bots miss: a list that only shrinks (a maintainer's answer of 2 December). */
export const THE_FIGURES_TODAYS_BOTS_MISS: readonly AFigureTodaysBotsMiss[] = [
  { ability: 'perform-rite', mode: 'normal', row: 'KD-587' },
  { ability: 'perform-rite', mode: 'hostile', row: 'KD-587' },
  { ability: 'the-deathless-march', mode: 'normal', row: 'KD-588' },
  { ability: 'the-deathless-march', mode: 'hostile', row: 'KD-588' },
];

/** A gap's judgement against the margin: it fails only when its whole range at the bar's level lies beyond. */
export type AGapsJudgement = 'passes' | 'fails' | 'too few to tell';
export function aGapAgainstTheMargin(
  gap: { readonly range: readonly [number, number]; readonly cases: number },
  margin: number = THE_COMPETENCE_BARS_FIGURES.margin,
): AGapsJudgement {
  if (gap.cases < MIN_CASES || !Number.isFinite(gap.range[1])) return 'too few to tell';
  return gap.range[1] < -margin ? 'fails' : 'passes';
}

/** A share's judgement against its bar, one way: below it fails. */
export function aShareAgainstItsBar(used: number, played: number, bar: number): AGapsJudgement {
  if (played < MIN_CASES) return 'too few to tell';
  return used / played < bar ? 'fails' : 'passes';
}

/** One alignment's win share against the margin, in one mode. */
export interface AWinShareOnTheBar {
  alignment: string;
  mode: AModeOfTheBar;
  share: number;
  average: number;
  gap: number;
  /** The gap's range at the figures' `sure` (99%). */
  range: [number, number];
  judgement: AGapsJudgement;
}
/** One ability's share against its bar, in one mode. */
export interface AnAbilityOnTheBar {
  ability: AlignmentAbilitySlug;
  alignment: string;
  mode: AModeOfTheBar;
  used: number;
  played: number;
  bar: number;
  judgement: AGapsJudgement;
  /** Its row, if the figure is listed. */
  listed?: `KD-${number}`;
  /** The new version clearly worse on it than the old (a listed figure fails so). */
  clearlyWorse: boolean;
}

export type TheBarsVerdict = 'passes' | 'fails' | 'reported only';
export interface TheCompetenceBar {
  verdict: TheBarsVerdict;
  size: TheLeaguesSize;
  winShares: AWinShareOnTheBar[];
  abilities: AnAbilityOnTheBar[];
  /** What fails the bar, one line each, in game terms (in the quick league, what would). */
  failures: string[];
}

const bySliceOf = (alignment: string, mode: AModeOfTheBar) => `by alignment and mode: ${alignment}, ${mode}`;
const inAHundred = (share: number) => (Number.isFinite(share) ? (share * 100).toFixed(1) : '-');

/** Each alignment's win share against the margin, mode by mode, from one version's games summed deal by deal. */
export function theWinSharesOnTheBar(
  byDeal: Stats[],
  figures: { readonly margin: number; readonly sure: number } = THE_COMPETENCE_BARS_FIGURES,
): AWinShareOnTheBar[] {
  const winShares: AWinShareOnTheBar[] = [];
  for (const mode of THE_BARS_MODES) {
    const keys = ALIGNMENTS.map((a) => `${WON_THE_GAME} | ${bySliceOf(a, mode)}`);
    const shares = keys.map((k) => {
      const [sum, count] = byDeal.reduce<[number, number]>(
        (t, g) => {
          const [s, c] = valueOf(g, k);
          return [t[0] + s, t[1] + c];
        },
        [0, 0],
      );
      return count ? sum / count : NaN;
    });
    const counted = shares.filter((s) => Number.isFinite(s));
    const average = counted.length ? counted.reduce((t, s) => t + s, 0) / counted.length : NaN;
    ALIGNMENTS.forEach((alignment, i) => {
      const r = theRangeOfAFigureLessTheMeanOfFigures(byDeal, keys[i] ?? '', keys, figures.sure);
      const judgement = aGapAgainstTheMargin(r, figures.margin);
      winShares.push({ alignment, mode, share: shares[i] ?? NaN, average, gap: r.value, range: r.range, judgement });
    });
  }
  return winShares;
}

/** The new version held to the bar, from the league's results and its report. */
export function theCompetenceBar(
  results: readonly ALeagueGamesResult[],
  report: ALeaguesReport,
  size: TheLeaguesSize,
  listed: readonly AFigureTodaysBotsMiss[] = THE_FIGURES_TODAYS_BOTS_MISS,
): TheCompetenceBar {
  const byDeal = eachVersionsFiguresByDeal(results).new;
  const winShares = theWinSharesOnTheBar(byDeal);
  const failures: string[] = winShares
    .filter((w) => w.judgement === 'fails')
    .map(
      (w) =>
        `The ${w.alignment} bots win ${inAHundred(w.share)} games in 100 in ${w.mode} games, clearly more than ${String(THE_COMPETENCE_BARS_FIGURES.margin * 100)} points below the alignments' average of ${inAHundred(w.average)} (the gap's ${String(THE_COMPETENCE_BARS_FIGURES.sure * 100)}% range ${inAHundred(w.range[0])} to ${inAHundred(w.range[1])} points).`,
    );
  const abilities: AnAbilityOnTheBar[] = [];
  for (const ability of THE_ABILITY_KEYS) {
    const bar = theShareAnAbilityIsHeldTo(ability);
    if (bar === null) continue;
    const alignment = ALIGNMENT_ABILITIES[ability].alignment;
    for (const mode of THE_BARS_MODES) {
      const key = `${ABILITY_USED_AT_ALL}${ability} | ${bySliceOf(alignment, mode)}`;
      const [used, played] = byDeal.reduce<[number, number]>(
        (t, g) => {
          const [s, c] = valueOf(g, key);
          return [t[0] + s, t[1] + c];
        },
        [0, 0],
      );
      const judgement = aShareAgainstItsBar(used, played, bar);
      const row = listed.find((l) => l.ability === ability && l.mode === mode)?.row;
      const clearlyWorse = report.figures.some(
        (f) =>
          f.figure === `${ABILITY_USED_AT_ALL}${ability}` &&
          f.alignment === alignment &&
          f.mode === mode &&
          f.judgement === 'worse',
      );
      const one: AnAbilityOnTheBar = { ability, alignment, mode, used, played, bar, judgement, clearlyWorse };
      if (row) one.listed = row;
      abilities.push(one);
      const inWords = `${anAbilityInWords(ability)} (the ${alignment} bots, ${mode} games): used in ${String(used)} of ${String(played)} games, its bar ${String(bar * 100)} in 100`;
      if (row && judgement === 'passes') failures.push(`${inWords}: it meets its bar, so it leaves the list (${row}).`);
      else if (row && clearlyWorse)
        failures.push(`${inWords}: listed (${row}), but clearly worse than the version it replaces.`);
      else if (!row && judgement === 'fails') failures.push(`${inWords}: below its bar.`);
    }
  }
  // BOT-S3's check, on the new version's games: every ability used in some game, or on its list
  failures.push(...theAbilitiesTheGamesFailOn(results.map((r) => ({ stats: r.stats.new }))));
  const verdict: TheBarsVerdict = size === 'quick' ? 'reported only' : failures.length ? 'fails' : 'passes';
  return { verdict, size, winShares, abilities, failures };
}

const THE_VERDICTS_WORDS: Record<TheBarsVerdict, string> = {
  passes: 'the new version passes',
  fails: 'the new version fails',
  'reported only': 'reported only (the quick league: only the full league judges it)',
};

/** The bar as the report's Markdown section. */
export function theCompetenceBarInMarkdown(bar: TheCompetenceBar): string {
  const f = THE_COMPETENCE_BARS_FIGURES;
  const lines = [
    `## The competence bar: ${THE_VERDICTS_WORDS[bar.verdict]}`,
    '',
    `The maintainers' figures (set ${f.setOn}), mode by mode: each alignment's bots win not clearly more than ${String(f.margin * 100)} points below the seven alignments' average (the gap's whole ${String(f.sure * 100)}% range beyond it); each main order is used in at least ${String(f.aMainOrdersShare * 100)} in 100 of its alignment's games, each battle-time ability in at least ${String(f.aBattleTimeAbilitysShare * 100)}; every ability is used in some game or is on the ability check's list. A figure today's bots miss is listed with its backlog row until it meets its bar.`,
    '',
  ];
  if (bar.failures.length)
    lines.push(
      bar.verdict === 'reported only' ? 'What the full league would fail:' : 'What fails:',
      '',
      ...bar.failures.map((x) => `- ${x}`),
      '',
    );
  else lines.push('Nothing fails.', '');
  lines.push(
    `| Alignment | Mode | Wins in 100 | Average | Gap | ${String(f.sure * 100)}% range | Judgement |`,
    '|---|---|---|---|---|---|---|',
  );
  for (const w of bar.winShares)
    lines.push(
      `| ${w.alignment} | ${w.mode} | ${inAHundred(w.share)} | ${inAHundred(w.average)} | ${inAHundred(w.gap)} | ${inAHundred(w.range[0])} to ${inAHundred(w.range[1])} | ${w.judgement} |`,
    );
  lines.push(
    '',
    '| Ability | Alignment | Mode | Used in | Bar | Judgement | Listed |',
    '|---|---|---|---|---|---|---|',
  );
  for (const a of bar.abilities)
    lines.push(
      `| ${anAbilityInWords(a.ability)} | ${a.alignment} | ${a.mode} | ${String(a.used)} of ${String(a.played)} | ${String(a.bar * 100)} in 100 | ${a.listed && a.judgement === 'fails' ? 'below its bar (listed)' : a.judgement} | ${a.listed ?? ''}${a.listed && a.clearlyWorse ? ', clearly worse' : ''} |`,
    );
  return lines.join('\n') + '\n';
}
