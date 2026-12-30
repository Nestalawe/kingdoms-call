// The competence bar (tools/the-league/the-competence-bar-each-alignments-bots-held-to-the-maintainers-figures.ts):
// the new version's bots of each alignment held to the maintainers' figures of 2 and 3 December, mode by mode: a win
// share fails only when clearly (its gap's whole 99% range) more than 10 points below the seven alignments' average; a
// main order fails only when its share's whole 99% range lies below half its alignment's games, a battle-time ability,
// or one of the four main orders held to a tenth (a maintainer's answer of 29 December 2026, and R-571), below a tenth; every ability used in some game or on BOT-S3's list; the figures today's bots miss, a win share among
// them, listed until clearly (their whole 99% range) meeting their bar (the list only shrinks); the quick league only
// reports. The cases at 49 and 9 in 100 failed before a maintainer's answer of 3 December, which judges a share
// "clearly" as a win share is. Level 1 (unit): the bar is a pure function of the league's results, so made-up results
// with a known answer pin it; a verdict on real league games hangs on the seeds (balance-paired.test.ts's rule). The
// classes' keys are the registry's slugs at level 0 (their `satisfies` and types): the compiler holds them.
import { describe, expect, test } from 'vitest';
import {
  ALIGNMENT_ABILITIES,
  THE_ALIGNMENT_ORDERS,
  type AlignmentAbilitySlug,
} from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { ALIGNMENTS } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import type { Stats } from '../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import {
  THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW,
  type WhyTheGamesNeedNotShowAnAbility,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/the-check-that-every-alignment-ability-is-used-in-some-game.ts';
import {
  THE_BATTLE_TIME_ABILITIES,
  THE_COMPETENCE_BARS_FIGURES,
  THE_MAIN_ORDERS,
  THE_MAIN_ORDERS_HELD_TO_A_TENTH,
  THE_SET_UP_ABILITIES,
  aGapAgainstTheMargin,
  aListedFigureLeavesTheList,
  aShareAgainstItsBar,
  theCompetenceBar,
  theCompetenceBarInMarkdown,
  theShareAnAbilityIsHeldTo,
  theWinSharesOnTheBar,
  type AFigureTodaysBotsMiss,
} from '../../tools/the-league/the-competence-bar-each-alignments-bots-held-to-the-maintainers-figures.ts';
import type {
  ABotVersion,
  ALeagueGamesResult,
  TheLeaguesSize,
} from '../../tools/the-league/the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';
import {
  eachVersionsFiguresByDeal,
  theLeaguesReport,
} from '../../tools/the-league/the-leagues-report-each-figure-judged-better-no-different-or-worse.ts';
import {
  theRangeOfAFigure,
  theRangeOfAFigureLessTheMeanOfFigures,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/paired.ts';
import {
  ABILITY_USED_AT_ALL,
  THE_ABILITY_KEYS,
  WON_THE_GAME,
  theBaseOfAnAbilitysFigure,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
const theListByKey: Partial<Record<AlignmentAbilitySlug, WhyTheGamesNeedNotShowAnAbility>> =
  THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW;

type AMode = 'normal' | 'hostile';
/** Which games (0 to 99 in each mode) an ability is used in: by default every one. */
type UsedIn = Partial<Record<AlignmentAbilitySlug, (game: number, mode: AMode) => boolean>>;
/** An alignment that never wins, in one mode or (no mode named) in both, but in the games `butIn` names, if any. */
interface NeverWins {
  alignment: string;
  inMode?: AMode;
  butIn?: (game: number) => boolean;
}
/** BOT-S3's list's stand-ins and "cannot act" abilities: their uses the games don't show. */
const theListsOnesTheGamesDoNotShow = (k: AlignmentAbilitySlug) => {
  const entry: WhyTheGamesNeedNotShowAnAbility | undefined = theListByKey[k];
  return entry !== undefined && entry.why !== 'shown by its scenario';
};

/** One version's figures in game `j` of `mode`: each alignment wins in one game in seven but one that never wins; each
 *  ability is used as `used` says (every game by default; BOT-S3's stand-ins and "cannot act" ones never). */
function aVersionsFigures(j: number, mode: AMode, used: UsedIn, neverWins?: NeverWins): Stats {
  const s: Stats = {};
  ALIGNMENTS.forEach((alignment, a) => {
    const never =
      alignment === neverWins?.alignment && (neverWins.inMode ?? mode) === mode && !(neverWins.butIn?.(j) ?? false);
    const w = !never && j % ALIGNMENTS.length === a ? 1 : 0;
    s[`${WON_THE_GAME} | by alignment: ${alignment}`] = [w, 1];
    s[`${WON_THE_GAME} | by alignment and mode: ${alignment}, ${mode}`] = [w, 1];
  });
  for (const key of THE_ABILITY_KEYS) {
    const alignment = ALIGNMENT_ABILITIES[key].alignment;
    const u = (used[key] ?? (() => !theListsOnesTheGamesDoNotShow(key)))(j, mode) ? 1 : 0;
    const base = theBaseOfAnAbilitysFigure(key);
    if (base) s[`${base} | by alignment: ${alignment}`] = [u, 1];
    s[`${ABILITY_USED_AT_ALL}${key} | by alignment and mode: ${alignment}, ${mode}`] = [u, 1];
  }
  return s;
}

/** 100 made-up deals, two games each: 100 normal games, then 100 hostile. */
function theMadeUpLeague(used: Record<ABotVersion, UsedIn>, neverWins?: NeverWins): ALeagueGamesResult[] {
  return Array.from({ length: 200 }, (_, i) => {
    const [j, mode]: [number, AMode] = i < 100 ? [i, 'normal'] : [i - 100, 'hostile'];
    return {
      id: `league-${String(i)}`,
      deal: `league-${String(Math.floor(i / 2))}`,
      side: i % 2 ? 'mirrored' : 'as dealt',
      seed: 3000 + Math.floor(i / 2),
      realms: 7,
      mode,
      versions: ['old', 'new', 'old', 'new', 'old', 'new', 'old'],
      turns: 20,
      ended: true,
      winner: 0,
      stats: {
        old: aVersionsFigures(j, mode, used.old, neverWins),
        new: aVersionsFigures(j, mode, used.new, neverWins),
      },
    };
  });
}

const theBarOf = (
  used: Record<ABotVersion, UsedIn>,
  listed: readonly AFigureTodaysBotsMiss[] = [],
  size: TheLeaguesSize = 'full',
  neverWins?: NeverWins,
  /** The old version's alignment that never wins: by default the new one's; `null`, every alignment alike. */
  oldNeverWins: NeverWins | null | undefined = neverWins,
) => {
  const newsResults = theMadeUpLeague(used, neverWins);
  const oldsResults = theMadeUpLeague(used, oldNeverWins ?? undefined);
  const results = newsResults.map((r, i) => ({ ...r, stats: { ...r.stats, old: oldsResults[i]?.stats.old ?? {} } }));
  return theCompetenceBar(results, theLeaguesReport(results), size, listed);
};
const inGames = (n: number) => (j: number) => j < n;
/** Used in the first `n` of the 100 normal games, and in every hostile game. */
const inNormalGames = (n: number) => (j: number, mode: AMode) => mode === 'hostile' || j < n;

describe('the competence bar', () => {
  test("the classes are the registry's: five main orders (the alignment orders), three battle-time (the deathless march went in B-09g), thirteen set-up (a Druidic home of forest or jungle the newest)", () => {
    expect([...THE_MAIN_ORDERS].sort()).toEqual(Object.keys(THE_ALIGNMENT_ORDERS).sort());
    expect(THE_BATTLE_TIME_ABILITIES).toHaveLength(3);
    expect(THE_SET_UP_ABILITIES).toHaveLength(13);
    expect(THE_COMPETENCE_BARS_FIGURES).toMatchObject({ margin: 0.1, sure: 0.99, aMainOrdersShare: 0.5 });
  });

  test('a gap of 11 points below the average fails at 10, one of 9 passes, and one whose 99% range reaches 10 passes', () => {
    expect(aGapAgainstTheMargin({ range: [-0.13, -0.105], cases: 100 })).toBe('fails');
    expect(aGapAgainstTheMargin({ range: [-0.11, -0.07], cases: 100 })).toBe('passes');
    expect(aGapAgainstTheMargin({ range: [-0.14, -0.095], cases: 100 })).toBe('passes');
    expect(aGapAgainstTheMargin({ range: [-0.3, -0.25], cases: 5 })).toBe('too few to tell');
  });

  test("an alignment that never wins, about 14 points below the others' average, fails in the full league", () => {
    const bar = theBarOf({ old: {}, new: {} }, [], 'full', { alignment: 'Good' });
    expect(bar.winShares.find((w) => w.alignment === 'Good' && w.mode === 'normal')?.judgement).toBe('fails');
    expect(bar.verdict).toBe('fails');
    expect(bar.failures.join('\n')).toMatch(/The Good bots win 0\.0 games in 100/);
  });

  test("every ability used and every alignment alike passes, BOT-S3's listed abilities unused among them", () => {
    const bar = theBarOf({ old: {}, new: {} });
    expect(bar.failures).toEqual([]);
    expect(bar.verdict).toBe('passes');
  });

  test('a share fails only when its whole range lies below its bar, and clearly meets it only when its whole range lies at or above', () => {
    expect(aShareAgainstItsBar({ range: [0.38, 0.49], cases: 100 }, 0.5)).toBe('fails');
    expect(aShareAgainstItsBar({ range: [0.38, 0.5], cases: 100 }, 0.5)).toBe('passes');
    expect(aShareAgainstItsBar({ range: [0.5, 0.6], cases: 100 }, 0.5)).toBe('passes');
    expect(aListedFigureLeavesTheList({ range: [0.5, 0.6], cases: 100 }, 0.5)).toBe(true);
    expect(aListedFigureLeavesTheList({ range: [0.49, 0.6], cases: 100 }, 0.5)).toBe(false);
    expect(aListedFigureLeavesTheList({ range: [0.6, 0.7], cases: 5 }, 0.5)).toBe(false);
    expect(aShareAgainstItsBar({ range: [0, 0.01], cases: 5 }, 0.1)).toBe('too few to tell');
  });

  test("a main order whose share's whole 99% range lies below a half fails; one in 49 of 100, its range reaching a half, passes", () => {
    expect(theBarOf({ old: {}, new: { broker: inGames(20) } }).failures).toEqual([
      expect.stringMatching(
        /^broker \(the Neutral bots, normal games\): used in 20 of 100 games.*clearly below its bar/,
      ),
      expect.stringMatching(
        /^broker \(the Neutral bots, hostile games\): used in 20 of 100 games.*clearly below its bar/,
      ),
    ]);
    const at49 = theBarOf({ old: {}, new: { broker: inGames(49) } });
    expect(at49.failures).toEqual([]);
    const broker = at49.abilities.find((a) => a.ability === 'broker' && a.mode === 'normal');
    expect(broker?.range[0]).toBeLessThan(0.49);
    expect(broker?.range[1]).toBeGreaterThanOrEqual(0.5);
  });

  test("a main order whose share's 95% range lies below a half but whose 99% range reaches it passes: the bar reads the figures' 99%", () => {
    // in 34 of the 100 normal games (17 deals of 50): the 95% range about 22 to 48 in 100, the 99% about 18 to 52
    const bar = theBarOf({ old: {}, new: { broker: inNormalGames(34) } });
    const broker = bar.abilities.find((a) => a.ability === 'broker' && a.mode === 'normal');
    const byDeal = eachVersionsFiguresByDeal(theMadeUpLeague({ old: {}, new: { broker: inNormalGames(34) } })).new;
    const at95 = theRangeOfAFigure(
      byDeal,
      `${ABILITY_USED_AT_ALL}broker | by alignment and mode: Neutral, normal`,
      0.95,
    );
    expect(at95.range[1]).toBeLessThan(0.5);
    expect(broker?.range[0]).toBeLessThan(at95.range[0]);
    expect(broker?.range[1]).toBeGreaterThanOrEqual(0.5);
    expect(broker?.judgement).toBe('passes');
    expect(bar.failures).toEqual([]);
  });

  test("Lend the King's Arm, Grow the Wild, the Embargo and Call the Mist (R-571) are held to a tenth of the games, every other main order to half", () => {
    expect([...THE_MAIN_ORDERS_HELD_TO_A_TENTH].sort()).toEqual([
      'call-the-mist',
      'embargo',
      'grow-the-wild',
      'lend-the-kings-arm',
    ]);
    for (const key of THE_MAIN_ORDERS)
      expect([key, theShareAnAbilityIsHeldTo(key)]).toEqual([
        key,
        (THE_MAIN_ORDERS_HELD_TO_A_TENTH as readonly string[]).includes(key) ? 0.1 : 0.5,
      ]);
    // each in 18 of 100 games, under the half and over the tenth: they pass; each in 2 of 100, all four fail, in both modes
    const theFourIn = (n: number): UsedIn => ({
      'lend-the-kings-arm': inGames(n),
      'grow-the-wild': inGames(n),
      embargo: inGames(n),
      'call-the-mist': inGames(n),
    });
    const at18 = theBarOf({ old: {}, new: theFourIn(18) });
    expect(at18.failures).toEqual([]);
    expect(theBarOf({ old: {}, new: theFourIn(2) }).failures).toHaveLength(8);
    expect(theCompetenceBarInMarkdown(at18)).toContain(
      "not clearly fewer than 50 in 100 of its alignment's games (lend the kings arm, grow the wild, embargo and call the mist, 10)",
    );
  });

  test("a battle-time ability whose share's whole 99% range lies below a tenth fails; one in 9 of 100 passes", () => {
    expect(theBarOf({ old: {}, new: { 'savage-fury': inGames(2) } }).verdict).toBe('fails');
    expect(theBarOf({ old: {}, new: { 'savage-fury': inGames(9) } }).verdict).toBe('passes');
  });

  test('a set-up ability counts: used at the set-up it passes, used in no game it fails', () => {
    const setUp = THE_SET_UP_ABILITIES[0];
    if (!setUp) throw new Error('no set-up ability');
    expect(theBarOf({ old: {}, new: { [setUp]: () => true } }).failures).toEqual([]);
    expect(theBarOf({ old: {}, new: { [setUp]: () => false } }).failures).toEqual([
      expect.stringMatching(/was used in none of the 200 games/),
    ]);
  });

  const broker: AFigureTodaysBotsMiss[] = [{ ability: 'broker', mode: 'normal', row: 'KD-826' }];
  test('a listed figure passes below its bar unless clearly worse than the version it replaces', () => {
    expect(theBarOf({ old: { broker: inNormalGames(30) }, new: { broker: inNormalGames(30) } }, broker).verdict).toBe(
      'passes',
    );
    expect(theBarOf({ old: { broker: inGames(100) }, new: { broker: inNormalGames(30) } }, broker).failures).toEqual([
      expect.stringMatching(/listed \(KD-826\), but clearly worse than the version it replaces/),
    ]);
  });

  test('a listed figure whose 99% range reaches below its bar stays listed and passes; one whose whole range meets it fails until it leaves', () => {
    const inBoth = (n: number) => ({
      old: { broker: inNormalGames(n) },
      new: { broker: inNormalGames(n) },
    });
    expect(theBarOf(inBoth(60), broker).failures).toEqual([]);
    expect(theBarOf(inBoth(90), broker).failures).toEqual([
      expect.stringMatching(/it clearly meets its bar, so it leaves the list \(KD-826\)/),
    ]);
  });

  const divinesWins: AFigureTodaysBotsMiss[] = [{ winShareOf: 'Divine', mode: 'normal', row: 'KD-826' }];
  const divineNeverWins: NeverWins = { alignment: 'Divine', inMode: 'normal' };
  test('a listed win share passes beyond the margin unless the new version is clearly worse on it', () => {
    const listed = theBarOf({ old: {}, new: {} }, divinesWins, 'full', divineNeverWins);
    expect(listed.winShares.find((w) => w.alignment === 'Divine' && w.mode === 'normal')).toMatchObject({
      judgement: 'fails',
      listed: 'KD-826',
    });
    expect(listed.failures).toEqual([]);
    expect(listed.verdict).toBe('passes');
    const worse = theBarOf({ old: {}, new: {} }, divinesWins, 'full', divineNeverWins, null);
    expect(worse.failures).toEqual([
      expect.stringMatching(
        /^The Divine bots win 0\.0 games in 100 in normal games.*listed \(KD-826\), but clearly worse than the version it replaces/,
      ),
    ]);
  });

  test('a listed win share whose 99% range reaches beyond the margin stays listed; one clearly within it fails until it leaves', () => {
    const someWins: NeverWins = { ...divineNeverWins, butIn: (j) => j < 30 };
    const reaching = theBarOf({ old: {}, new: {} }, divinesWins, 'full', someWins);
    const divine = reaching.winShares.find((w) => w.alignment === 'Divine' && w.mode === 'normal');
    expect(divine?.range[0]).toBeLessThan(-0.1);
    expect(divine?.range[1]).toBeGreaterThanOrEqual(-0.1);
    expect(reaching.failures).toEqual([]);
    expect(theBarOf({ old: {}, new: {} }, divinesWins).failures).toEqual([
      expect.stringMatching(
        /^The Divine bots win 15\.0 games in 100 in normal games.*clearly within the margin, so it leaves the list \(KD-826\)/,
      ),
    ]);
  });

  test('the quick league only reports the bar', () => {
    const bar = theBarOf({ old: {}, new: { broker: inNormalGames(10) } }, [], 'quick');
    expect(bar.verdict).toBe('reported only');
    expect(bar.failures).toHaveLength(1);
  });

  test("a gap whose 95% range lies beyond 10 points but whose 99% range doesn't passes: the bar judges the figures' 99% range", () => {
    // the judge, on given ranges a point clear of the margin either side: 11 points below, its 95% range 12.4 to 11
    // below (wholly beyond 10), its 99% range 12.9 to 9 below (reaching inside)
    const at95 = { range: [-0.124, -0.11], cases: 2000 } as const;
    const at99 = { range: [-0.129, -0.09], cases: 2000 } as const;
    expect(aGapAgainstTheMargin(at95)).toBe('fails');
    expect(aGapAgainstTheMargin(at99)).toBe('passes');
    // the bar's range is the one at the figures' 99%: exactly the resampled range at that level, on the same deals
    const results = theMadeUpLeague({ old: {}, new: {} }, { alignment: 'Good', inMode: 'normal' });
    const byDeal = eachVersionsFiguresByDeal(results).new;
    const keys = ALIGNMENTS.map((x) => `${WON_THE_GAME} | by alignment and mode: ${x}, normal`);
    const key = `${WON_THE_GAME} | by alignment and mode: Good, normal`;
    const good = theWinSharesOnTheBar(byDeal).find((w) => w.alignment === 'Good' && w.mode === 'normal');
    const atTheFigures = theRangeOfAFigureLessTheMeanOfFigures(byDeal, key, keys, THE_COMPETENCE_BARS_FIGURES.sure);
    expect(good?.range).toEqual(atTheFigures.range);
    expect(good?.judgement).toBe(aGapAgainstTheMargin(atTheFigures));
  });

  test('hostile games are judged apart: an alignment that never wins in them fails there and passes in normal games', () => {
    const bar = theBarOf({ old: {}, new: {} }, [], 'full', { alignment: 'Good', inMode: 'hostile' });
    const good = (mode: AMode) => bar.winShares.find((w) => w.alignment === 'Good' && w.mode === mode)?.judgement;
    expect(good('hostile')).toBe('fails');
    expect(good('normal')).toBe('passes');
    expect(bar.failures).toEqual([expect.stringMatching(/^The Good bots win 0\.0 games in 100 in hostile games/)]);
  });

  test('an ability below its bar in hostile games only fails there, and its normal games pass', () => {
    const bar = theBarOf({ old: {}, new: { 'savage-fury': (j, mode) => mode === 'normal' || j < 2 } });
    expect(bar.failures).toEqual([
      expect.stringMatching(
        /^savage fury \(the Evil bots, hostile games\): used in 2 of 100 games.*: clearly below its bar\.$/,
      ),
    ]);
  });
});
