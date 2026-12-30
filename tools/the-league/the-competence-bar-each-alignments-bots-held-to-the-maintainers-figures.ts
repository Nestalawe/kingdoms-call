// The competence bar (BOT-L4, A1): the new version's bots of each alignment held to the maintainers'
// figures (a maintainer's answers of 2 and 3 December 2026), read from the league's results and its report. Mode by
// mode (normal, hostile), for each alignment:
// - its win share: it fails when it is clearly more than THE_MARGIN below the seven alignments' average (the average a
//   version and a mode apart, each alignment counted alike), "clearly" meaning the gap's whole 99% range, from
//   resampling the league's deals, lies beyond the margin; a game not ended by its last turn has no winner;
// - each main order (a king's or a hero's order: THE_ALIGNMENT_ORDERS) used in at least half the games its alignment
//   plays, but four the rules or their use make rare in at least a tenth (THE_MAIN_ORDERS_HELD_TO_A_TENTH), and each
//   battle-time ability in at least a tenth ("available" means only that the alignment plays the game);
//   a share fails only when it is clearly below its bar: its whole 99% range, from resampling the league's deals, lies
//   below it (a maintainer's answer of 3 December);
// - every ability, the set-up ones (counted as used when the world is made with them) and the 29 always-on ones among
//   them, used in some game, or on BOT-S3's list (the-check-that-every-alignment-ability-is-used-in-some-game.ts);
//   this check pools both modes, as BOT-S3's does on the matrix.
// A figure today's bots already miss, an ability's share or an alignment's win share, is on THE_FIGURES_TODAYS_BOTS_MISS,
// with its backlog row (a maintainer's answers of 2 and 3 December: a list that only shrinks): a listed figure passes
// unless the new version is clearly worse on it than the version it replaces; a listed figure that clearly meets its
// bar (its whole 99% range at or above it; a win share's gap within the margin) fails until it leaves the list; a
// figure not listed that clearly misses its bar fails.
// The full league judges; the quick league only reports the bar (its slices are too thin to judge: answer 1).
import {
  ALIGNMENT_ABILITIES,
  THE_ALIGNMENT_ORDERS,
  type AlignmentAbilitySlug,
} from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { anAbilityInWords } from '../the-seeded-games-their-setup-and-their-figures/labels.ts';
import { ALIGNMENTS } from '../the-seeded-games-their-setup-and-their-figures/matrix.ts';
import {
  MIN_CASES,
  theRangeOfAFigure,
  theRangeOfAFigureLessTheMeanOfFigures,
} from '../the-seeded-games-their-setup-and-their-figures/paired.ts';
import { valueOf, type Stats } from '../the-seeded-games-their-setup-and-their-figures/stats.ts';
import { theAbilitiesTheGamesFailOn } from '../the-seeded-games-their-setup-and-their-figures/the-check-that-every-alignment-ability-is-used-in-some-game.ts';
import { HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED } from '../the-seeded-games-their-setup-and-their-figures/the-count-of-each-alignment-abilitys-use-by-its-key.ts';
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
} from '../the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';

/** The maintainers' figures (a maintainer's answers of 2 and 29 December 2026). */
export const THE_COMPETENCE_BARS_FIGURES = {
  /** An alignment's win share fails when clearly more than this below the seven alignments' average (10 points). */
  margin: 0.1,
  /** "Clearly": a figure's range at this level lies wholly beyond its bar (a win share's gap, beyond the margin). */
  sure: 0.99,
  /** The share of its alignment's games a main order is used in, at least. */
  aMainOrdersShare: 0.5,
  /** The same for a main order that is rare on purpose: THE_MAIN_ORDERS_HELD_TO_A_TENTH. */
  aRareMainOrdersShare: 0.1,
  /** The share of its alignment's games a battle-time ability is used in, at least. */
  aBattleTimeAbilitysShare: 0.1,
  /** When a maintainer last set them (the margin and the shares on 2 December; "clearly" for a share on 3 December; the
   *  rare main orders' share on 29 December, and Call the Mist held to it on 30 December, R-571). */
  setOn: '2026-12-30',
} as const;

/** The modes the bar is judged in, each apart. */
export const THE_BARS_MODES = ['normal', 'hostile'] as const;
export type AModeOfTheBar = (typeof THE_BARS_MODES)[number];

/** The main orders: the alignment orders, from the registry. */
export const THE_MAIN_ORDERS: readonly AlignmentAbilitySlug[] = THE_ABILITY_KEYS.filter(
  (k) => k in THE_ALIGNMENT_ORDERS,
);
/** The main orders held to a tenth of the games, not half (a maintainer's answer of 29 December 2026): R-475 limits when
 *  a computer king lends his arm and R-422 when a realm grows the wild, on purpose, and an Embargo is laid in under a
 *  quarter of the Neutral realms' games though nothing stops it. Call the Mist joined them on 30 December (R-571): a
 *  Pagan king calls it only for a fight (R-425), which many games never give him. No rule of the game changes with them. */
export const THE_MAIN_ORDERS_HELD_TO_A_TENTH = [
  'lend-the-kings-arm',
  'grow-the-wild',
  'embargo',
  'call-the-mist',
] as const satisfies readonly AlignmentAbilitySlug[];
/** The battle-time abilities: each acts in a battle its realm fights. */
export const THE_BATTLE_TIME_ABILITIES = [
  'divine-grace',
  'savage-fury',
  'terror',
] as const satisfies readonly AlignmentAbilitySlug[];
/** The set-up abilities: counted as used when the world is made with them. */
export const THE_SET_UP_ABILITIES: readonly AlignmentAbilitySlug[] = THE_ABILITY_KEYS.filter(
  (k) => HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED[k].by === 'the set-up',
);

/** An ability held to a share of its alignment's games: its bar. */
export function theShareAnAbilityIsHeldTo(key: AlignmentAbilitySlug): number | null {
  if ((THE_MAIN_ORDERS_HELD_TO_A_TENTH as readonly AlignmentAbilitySlug[]).includes(key))
    return THE_COMPETENCE_BARS_FIGURES.aRareMainOrdersShare;
  if (THE_MAIN_ORDERS.includes(key)) return THE_COMPETENCE_BARS_FIGURES.aMainOrdersShare;
  if ((THE_BATTLE_TIME_ABILITIES as readonly AlignmentAbilitySlug[]).includes(key))
    return THE_COMPETENCE_BARS_FIGURES.aBattleTimeAbilitysShare;
  return null;
}

/** A figure today's bots miss, listed until its row is fixed: an ability's share, or an alignment's win share (a
 *  maintainer's answer of 3 December). */
export type AFigureTodaysBotsMiss = (
  { readonly ability: AlignmentAbilitySlug } | { readonly winShareOf: (typeof ALIGNMENTS)[number] }
) & {
  readonly mode: AModeOfTheBar;
  /** Its backlog row. */
  readonly row: `KD-${number}`;
};
/** The figures today's bots miss: a list that only shrinks (a maintainer's answers of 2 and 3 December). */
export const THE_FIGURES_TODAYS_BOTS_MISS: readonly AFigureTodaysBotsMiss[] = [];

/** A gap's judgement against the margin: it fails only when its whole range at the bar's level lies beyond. */
export type AGapsJudgement = 'passes' | 'fails' | 'too few to tell';
export function aGapAgainstTheMargin(
  gap: { readonly range: readonly [number, number]; readonly cases: number },
  margin: number = THE_COMPETENCE_BARS_FIGURES.margin,
): AGapsJudgement {
  if (gap.cases < MIN_CASES || !Number.isFinite(gap.range[1])) return 'too few to tell';
  return gap.range[1] < -margin ? 'fails' : 'passes';
}

/** A share's judgement against its bar, one way: it fails only when its whole range at the bar's level lies below. */
export function aShareAgainstItsBar(
  share: { readonly range: readonly [number, number]; readonly cases: number },
  bar: number,
): AGapsJudgement {
  if (share.cases < MIN_CASES || !Number.isFinite(share.range[1])) return 'too few to tell';
  return share.range[1] < bar ? 'fails' : 'passes';
}

/** A listed figure leaves the list only when it clearly meets its bar: its whole range lies at or above it (for a win
 *  share, its gap's range and the margin below the average: within the margin), on enough cases to tell. */
export function aListedFigureLeavesTheList(
  figure: { readonly range: readonly [number, number]; readonly cases: number },
  bar: number,
): boolean {
  return figure.cases >= MIN_CASES && Number.isFinite(figure.range[0]) && figure.range[0] >= bar;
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
  /** Its row, if the win share is listed. */
  listed?: `KD-${number}`;
  /** The new version clearly worse on it than the old (a listed win share fails so). */
  clearlyWorse: boolean;
  /** Its gap's whole range within the margin (a listed win share leaves the list so). */
  clearlyMeets: boolean;
}
/** One ability's share against its bar, in one mode. */
export interface AnAbilityOnTheBar {
  ability: AlignmentAbilitySlug;
  alignment: string;
  mode: AModeOfTheBar;
  used: number;
  played: number;
  /** The share's range at the figures' `sure` (99%). */
  range: [number, number];
  bar: number;
  judgement: AGapsJudgement;
  /** Its whole range at or above its bar (a listed figure leaves the list so). */
  clearlyMeets: boolean;
  /** Its row, if the figure is listed. */
  listed?: `KD-${number}`;
  /** The new version clearly worse on it than the old (a listed figure fails so). */
  clearlyWorse: boolean;
}

export type TheBarsVerdict = 'passes' | 'fails' | 'reported only';

/** What `npm run league` exits with (league-run.ts; the tool's README lists them): 0 when the bar passes or the quick
 *  league only reports it, 1 only when the bar fails, 2 when the league is refused before it plays or reads a game (an
 *  option it doesn't take, a file that isn't a league's, a report already kept where its report would go), and 3 when
 *  it fails once it has begun (a league game that fails, a report it cannot write). */
export function theLeaguesExitCode(howItEnded: TheBarsVerdict | 'refused' | 'failed'): 0 | 1 | 2 | 3 {
  if (howItEnded === 'fails') return 1;
  if (howItEnded === 'refused') return 2;
  if (howItEnded === 'failed') return 3;
  return 0;
}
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
      winShares.push({
        alignment,
        mode,
        share: shares[i] ?? NaN,
        average,
        gap: r.value,
        range: r.range,
        judgement,
        clearlyWorse: false,
        clearlyMeets: aListedFigureLeavesTheList(r, -figures.margin),
      });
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
  const { margin, sure } = THE_COMPETENCE_BARS_FIGURES;
  const isWorseOn = (figure: string, alignment: string, mode: AModeOfTheBar) =>
    report.figures.some(
      (f) => f.figure === figure && f.alignment === alignment && f.mode === mode && f.judgement === 'worse',
    );
  const failures: string[] = [];
  for (const w of winShares) {
    const row = listed.find((l) => 'winShareOf' in l && l.winShareOf === w.alignment && l.mode === w.mode)?.row;
    w.clearlyWorse = isWorseOn(WON_THE_GAME, w.alignment, w.mode);
    if (row) w.listed = row;
    const inWords = `The ${w.alignment} bots win ${inAHundred(w.share)} games in 100 in ${w.mode} games against the alignments' average of ${inAHundred(w.average)} (the gap's ${String(sure * 100)}% range ${inAHundred(w.range[0])} to ${inAHundred(w.range[1])} points)`;
    if (row && w.clearlyMeets) failures.push(`${inWords}: clearly within the margin, so it leaves the list (${row}).`);
    else if (row && w.clearlyWorse)
      failures.push(`${inWords}: listed (${row}), but clearly worse than the version it replaces.`);
    else if (!row && w.judgement === 'fails')
      failures.push(`${inWords}: clearly more than ${String(margin * 100)} points below it.`);
  }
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
      const share = theRangeOfAFigure(byDeal, key, sure);
      const judgement = aShareAgainstItsBar(share, bar);
      const clearlyMeets = aListedFigureLeavesTheList(share, bar);
      const row = listed.find((l) => 'ability' in l && l.ability === ability && l.mode === mode)?.row;
      const clearlyWorse = isWorseOn(`${ABILITY_USED_AT_ALL}${ability}`, alignment, mode);
      const one: AnAbilityOnTheBar = {
        ability,
        alignment,
        mode,
        used,
        played,
        range: share.range,
        bar,
        judgement,
        clearlyMeets,
        clearlyWorse,
      };
      if (row) one.listed = row;
      abilities.push(one);
      const inWords = `${anAbilityInWords(ability)} (the ${alignment} bots, ${mode} games): used in ${String(used)} of ${String(played)} games (its ${String(sure * 100)}% range ${inAHundred(share.range[0])} to ${inAHundred(share.range[1])} in 100), its bar ${String(bar * 100)} in 100`;
      if (row && clearlyMeets) failures.push(`${inWords}: it clearly meets its bar, so it leaves the list (${row}).`);
      else if (row && clearlyWorse)
        failures.push(`${inWords}: listed (${row}), but clearly worse than the version it replaces.`);
      else if (!row && judgement === 'fails') failures.push(`${inWords}: clearly below its bar.`);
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

/** A figure's judgement in words, with how sure: clearly missing its bar, clearly meeting it, or its range reaching it. */
function aJudgementInWords(
  x: { readonly judgement: AGapsJudgement; readonly clearlyMeets: boolean; readonly listed?: string },
  words: { readonly clearlyMisses: string; readonly clearlyMeets: string; readonly reaches: string },
): string {
  if (x.judgement === 'too few to tell') return x.judgement;
  if (x.judgement === 'fails') return x.listed ? `${words.clearlyMisses} (listed)` : words.clearlyMisses;
  return x.clearlyMeets ? words.clearlyMeets : `passes: its range reaches ${words.reaches}`;
}
const theListedColumn = (x: { readonly listed?: string; readonly clearlyWorse: boolean }) =>
  `${x.listed ?? ''}${x.listed && x.clearlyWorse ? ', clearly worse' : ''}`;

/** The bar as the report's Markdown section. */
export function theCompetenceBarInMarkdown(bar: TheCompetenceBar): string {
  const f = THE_COMPETENCE_BARS_FIGURES;
  const rare = THE_MAIN_ORDERS_HELD_TO_A_TENTH.map(anAbilityInWords);
  const theRareOnes = `${rare.slice(0, -1).join(', ')} and ${rare.at(-1) ?? ''}`;
  const lines = [
    `## The competence bar: ${THE_VERDICTS_WORDS[bar.verdict]}`,
    '',
    `The maintainers' figures (set ${f.setOn}), mode by mode: each alignment's bots win not clearly more than ${String(f.margin * 100)} points below the seven alignments' average; each main order is used in not clearly fewer than ${String(f.aMainOrdersShare * 100)} in 100 of its alignment's games (${theRareOnes}, ${String(f.aRareMainOrdersShare * 100)}), each battle-time ability in not clearly fewer than ${String(f.aBattleTimeAbilitysShare * 100)}; every ability is used in some game or is on the ability check's list. A figure today's bots miss, a win share or an ability's share, is listed with its backlog row until it clearly meets its bar.`,
    '',
    `How sure each verdict is: "clearly" means the figure's whole ${String(f.sure * 100)}% range, from resampling the league's deals, lies beyond its bar. A figure fails only when its whole range lies below its bar (for a win share, its gap beyond the margin); a figure whose range reaches its bar passes, but a listed one stays listed until its whole range lies at or above the bar (for a win share, within the margin). Each table gives the range.`,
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
    `| Alignment | Mode | Wins in 100 | Average | Gap | ${String(f.sure * 100)}% range | Judgement | Listed |`,
    '|---|---|---|---|---|---|---|---|',
  );
  for (const w of bar.winShares)
    lines.push(
      `| ${w.alignment} | ${w.mode} | ${inAHundred(w.share)} | ${inAHundred(w.average)} | ${inAHundred(w.gap)} | ${inAHundred(w.range[0])} to ${inAHundred(w.range[1])} | ${aJudgementInWords(w, { clearlyMisses: 'clearly beyond the margin', clearlyMeets: 'clearly within the margin', reaches: 'the margin' })} | ${theListedColumn(w)} |`,
    );
  lines.push(
    '',
    `| Ability | Alignment | Mode | Used in | In 100 | ${String(f.sure * 100)}% range | Bar | Judgement | Listed |`,
    '|---|---|---|---|---|---|---|---|---|',
  );
  for (const a of bar.abilities)
    lines.push(
      `| ${anAbilityInWords(a.ability)} | ${a.alignment} | ${a.mode} | ${String(a.used)} of ${String(a.played)} | ${inAHundred(a.used / a.played)} | ${inAHundred(a.range[0])} to ${inAHundred(a.range[1])} | ${String(a.bar * 100)} in 100 | ${aJudgementInWords(a, { clearlyMisses: 'clearly below its bar', clearlyMeets: 'clearly meets it', reaches: 'its bar' })} | ${theListedColumn(a)} |`,
    );
  return lines.join('\n') + '\n';
}
