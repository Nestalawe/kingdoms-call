// What `npm run league` exits with (tools/the-league/league-run.ts asks theLeaguesExitCode, in the competence bar's
// file): 0 when the bar passes or is only reported, 1 only when the full league's new version fails the bar, 2 when the
// league is refused before it plays or reads a game (an option it doesn't take, a file that isn't a league's, a report
// already kept where its report would go), and 3 when it fails once begun. A refused `--from` read used to exit 1, as a
// failing bar does (KD-610), so a script couldn't tell them apart.
// Level 1 (unit): the choice is a pure function of how the league ended. That league-run.ts returns it is read in its
// code: a test importing league-run.ts reaches the engine's vm loader, and a level-3 test would play or keep a whole
// league for one exit code.
import { describe, expect, test } from 'vitest';
import { theLeaguesExitCode } from '../../tools/the-league/the-competence-bar-each-alignments-bots-held-to-the-maintainers-figures.ts';

describe("the league's exit code", () => {
  test('a bar that passes, or that the quick league only reports, exits 0', () => {
    expect(theLeaguesExitCode('passes')).toBe(0);
    expect(theLeaguesExitCode('reported only')).toBe(0);
  });

  test('a bar that fails exits 1', () => {
    expect(theLeaguesExitCode('fails')).toBe(1);
  });

  test('a league refused before any game is played or read exits 2, apart from a failing bar', () => {
    expect(theLeaguesExitCode('refused')).toBe(2);
    expect(theLeaguesExitCode('refused')).not.toBe(theLeaguesExitCode('fails'));
  });

  test('a league that fails once it has begun exits 3, apart from a failing bar and a refusal', () => {
    expect(theLeaguesExitCode('failed')).toBe(3);
  });
});
