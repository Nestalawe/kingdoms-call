// The competence bar (B-17ag: tools/balance/the-competence-bar-each-alignments-bots-held-to-the-maintainers-figures.ts):
// the new version's bots of each alignment held to the maintainers' figures of 2 December, mode by mode: a win share
// fails only when clearly (its gap's whole 99% range) more than 10 points below the seven alignments' average; a main
// order in under half its alignment's games fails, a battle-time ability in under a tenth; every ability used in some
// game or on BOT-S3's list; the figures today's bots miss listed until they meet their bar (the list only shrinks); the
// quick league only reports. Level 1 (unit): the bar is a pure function of the league's results, so made-up results
// with a known answer pin it; a verdict on real league games hangs on the seeds (balance-paired.test.ts's rule). The
// classes' keys are the registry's slugs at level 0 (their `satisfies` and types): the compiler holds them.
import { describe, expect, test } from 'vitest';
import {
  THE_ALIGNMENT_ORDERS,
  type AlignmentAbilitySlug,
} from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { ALIGNMENTS } from '../../tools/balance/matrix.ts';
import type { Stats } from '../../tools/balance/stats.ts';
import {
  THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW,
  type WhyTheGamesNeedNotShowAnAbility,
} from '../../tools/balance/the-check-that-every-alignment-ability-is-used-in-some-game.ts';
import {
  THE_BATTLE_TIME_ABILITIES,
  THE_COMPETENCE_BARS_FIGURES,
  THE_MAIN_ORDERS,
  THE_SET_UP_ABILITIES,
  aGapAgainstTheMargin,
  theCompetenceBar,
  type AFigureTodaysBotsMiss,
} from '../../tools/balance/the-competence-bar-each-alignments-bots-held-to-the-maintainers-figures.ts';
import type {
  ABotVersion,
  ALeagueGamesResult,
  TheLeaguesSize,
} from '../../tools/balance/the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';
import { theLeaguesReport } from '../../tools/balance/the-leagues-report-each-figure-judged-better-no-different-or-worse.ts';
import {
  ABILITY_USED_AT_ALL,
  THE_ABILITY_KEYS,
  WON_THE_GAME,
  theBaseOfAnAbilitysFigure,
} from '../../tools/balance/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';

const theListByKey: Partial<Record<AlignmentAbilitySlug, WhyTheGamesNeedNotShowAnAbility>> =
  THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW;

/** Which games (0 to 99) an ability is used in: by default every one. */
type UsedIn = Partial<Record<AlignmentAbilitySlug, (game: number) => boolean>>;
/** BOT-S3's list's stand-ins and "cannot act" abilities: their uses the games don't show. */
const theListsOnesTheGamesDoNotShow = (k: AlignmentAbilitySlug) => {
  const entry: WhyTheGamesNeedNotShowAnAbility | undefined = theListByKey[k];
  return entry !== undefined && entry.why !== 'shown by its scenario';
};

/** One version's figures in game `i` (normal mode): each alignment wins in one game in seven but `neverWins`; each
 *  ability is used as `used` says (every game by default; BOT-S3's stand-ins and "cannot act" ones never). */
function aVersionsFigures(i: number, used: UsedIn, neverWins?: string): Stats {
  const s: Stats = {};
  ALIGNMENTS.forEach((alignment, a) => {
    const w = alignment !== neverWins && i % ALIGNMENTS.length === a ? 1 : 0;
    s[`${WON_THE_GAME} | by alignment: ${alignment}`] = [w, 1];
    s[`${WON_THE_GAME} | by alignment and mode: ${alignment}, normal`] = [w, 1];
  });
  for (const key of THE_ABILITY_KEYS) {
    const alignment = ALIGNMENT_ABILITIES[key].alignment;
    const u = (used[key] ?? (() => !theListsOnesTheGamesDoNotShow(key)))(i) ? 1 : 0;
    const base = theBaseOfAnAbilitysFigure(key);
    if (base) s[`${base} | by alignment: ${alignment}`] = [u, 1];
    s[`${ABILITY_USED_AT_ALL}${key} | by alignment and mode: ${alignment}, normal`] = [u, 1];
  }
  return s;
}

/** 50 made-up deals, two games each (100 games, all normal). */
function theMadeUpLeague(used: Record<ABotVersion, UsedIn>, neverWins?: string): ALeagueGamesResult[] {
  return Array.from({ length: 100 }, (_, i) => ({
    id: `league-${String(i)}`,
    deal: `league-${String(Math.floor(i / 2))}`,
    side: i % 2 ? 'mirrored' : 'as dealt',
    seed: 3000 + Math.floor(i / 2),
    realms: 7,
    mode: 'normal',
    versions: ['old', 'new', 'old', 'new', 'old', 'new', 'old'],
    turns: 20,
    ended: true,
    winner: 0,
    stats: { old: aVersionsFigures(i, used.old, neverWins), new: aVersionsFigures(i, used.new, neverWins) },
  }));
}

const theBarOf = (
  used: Record<ABotVersion, UsedIn>,
  listed: readonly AFigureTodaysBotsMiss[] = [],
  size: TheLeaguesSize = 'full',
  neverWins?: string,
) => {
  const results = theMadeUpLeague(used, neverWins);
  return theCompetenceBar(results, theLeaguesReport(results), size, listed);
};
const inGames = (n: number) => (i: number) => i < n;

describe('the competence bar', () => {
  test("the classes are the registry's: five main orders (the alignment orders), five battle-time, twelve set-up", () => {
    expect([...THE_MAIN_ORDERS].sort()).toEqual(Object.keys(THE_ALIGNMENT_ORDERS).sort());
    expect(THE_BATTLE_TIME_ABILITIES).toHaveLength(5);
    expect(THE_SET_UP_ABILITIES).toHaveLength(12);
    expect(THE_COMPETENCE_BARS_FIGURES).toMatchObject({ margin: 0.1, sure: 0.99, aMainOrdersShare: 0.5 });
  });

  test('a gap of 11 points below the average fails at 10, one of 9 passes, and one whose 99% range reaches 10 passes', () => {
    expect(aGapAgainstTheMargin({ range99: [-0.13, -0.105], cases: 100 })).toBe('fails');
    expect(aGapAgainstTheMargin({ range99: [-0.11, -0.07], cases: 100 })).toBe('passes');
    expect(aGapAgainstTheMargin({ range99: [-0.14, -0.095], cases: 100 })).toBe('passes');
    expect(aGapAgainstTheMargin({ range99: [-0.3, -0.25], cases: 5 })).toBe('too few to tell');
  });

  test("an alignment that never wins, about 14 points below the others' average, fails in the full league", () => {
    const bar = theBarOf({ old: {}, new: {} }, [], 'full', 'Good');
    expect(bar.winShares.find((w) => w.alignment === 'Good' && w.mode === 'normal')?.judgement).toBe('fails');
    expect(bar.verdict).toBe('fails');
    expect(bar.failures.join('\n')).toMatch(/The Good bots win 0\.0 games in 100/);
  });

  test("every ability used and every alignment alike passes, BOT-S3's listed abilities unused among them", () => {
    const bar = theBarOf({ old: {}, new: {} });
    expect(bar.failures).toEqual([]);
    expect(bar.verdict).toBe('passes');
  });

  test('a main order in 49 of 100 games fails, in 50 passes', () => {
    expect(theBarOf({ old: {}, new: { broker: inGames(49) } }).failures).toEqual([
      expect.stringMatching(/^broker \(the Neutral bots, normal games\): used in 49 of 100 games.*below its bar/),
    ]);
    expect(theBarOf({ old: {}, new: { broker: inGames(50) } }).failures).toEqual([]);
  });

  test('a battle-time ability in 9 of 100 games fails, in 10 passes', () => {
    expect(theBarOf({ old: {}, new: { 'savage-fury': inGames(9) } }).verdict).toBe('fails');
    expect(theBarOf({ old: {}, new: { 'savage-fury': inGames(10) } }).verdict).toBe('passes');
  });

  test('a set-up ability counts: used at the set-up it passes, used in no game it fails', () => {
    const setUp = THE_SET_UP_ABILITIES[0];
    if (!setUp) throw new Error('no set-up ability');
    expect(theBarOf({ old: {}, new: { [setUp]: () => true } }).failures).toEqual([]);
    expect(theBarOf({ old: {}, new: { [setUp]: () => false } }).failures).toEqual([
      expect.stringMatching(/was used in none of the 100 games/),
    ]);
  });

  const rite: AFigureTodaysBotsMiss[] = [{ ability: 'perform-rite', mode: 'normal', row: 'KD-587' }];
  test('a listed figure passes below its bar unless clearly worse than the version it replaces', () => {
    expect(theBarOf({ old: { 'perform-rite': inGames(30) }, new: { 'perform-rite': inGames(30) } }, rite).verdict).toBe(
      'passes',
    );
    expect(
      theBarOf({ old: { 'perform-rite': inGames(100) }, new: { 'perform-rite': inGames(30) } }, rite).failures,
    ).toEqual([expect.stringMatching(/listed \(KD-587\), but clearly worse than the version it replaces/)]);
  });

  test('a listed figure that meets its bar fails until it leaves the list', () => {
    expect(theBarOf({ old: {}, new: { 'perform-rite': inGames(60) } }, rite).failures).toEqual([
      expect.stringMatching(/it meets its bar, so it leaves the list \(KD-587\)/),
    ]);
  });

  test('the quick league only reports the bar', () => {
    const bar = theBarOf({ old: {}, new: { broker: inGames(10) } }, [], 'quick');
    expect(bar.verdict).toBe('reported only');
    expect(bar.failures).toHaveLength(1);
  });
});
