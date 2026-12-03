// The league read again (`npm run league -- --from FILE`): where its report and competence bar go
// (tools/the-league/the-leagues-report-each-figure-judged-better-no-different-or-worse.ts, which league-run.ts asks).
// With `--out OUT` they go where a league played with `--out OUT` puts its own (OUT-report.md and .json, OUT's `.json`
// dropped), not beside FILE; with `--from` alone, beside FILE as before. A report already kept where they would go is
// never overwritten: the read is refused, with a message that names `--out`.
// Level 1 (unit): the choice is a pure function of the two options and the files already kept, given here as a stand-in
// for the disk. That the run writes where the choice says is the PR's run of `npm run league -- --from` on a league's
// file (a level-3 test would play or keep a whole league for one path, and a test importing league-run.ts reaches the
// engine's vm loader).
import { describe, expect, test } from 'vitest';
import { whereTheReportOfALeagueReadAgainGoes } from '../../tools/the-league/the-leagues-report-each-figure-judged-better-no-different-or-worse.ts';

const nothingKept = (): boolean => false;
const kept =
  (...files: string[]) =>
  (file: string): boolean =>
    files.includes(file);

describe('the report of a league read again', () => {
  test('with --out, the report goes where --out says, not beside the league it reads', () => {
    expect(whereTheReportOfALeagueReadAgainGoes('/kept/league.json', '/elsewhere/again.json', nothingKept)).toEqual({
      ok: true,
      theReportsFile: '/elsewhere/again-report',
    });
  });

  test('with --out, a report kept beside the league it reads is left alone', () => {
    expect(
      whereTheReportOfALeagueReadAgainGoes(
        '/kept/league.json',
        '/elsewhere/again.json',
        kept('/kept/league-report.md', '/kept/league-report.json'),
      ),
    ).toEqual({ ok: true, theReportsFile: '/elsewhere/again-report' });
  });

  test('without --out and no report kept beside the league, the report goes beside it', () => {
    expect(whereTheReportOfALeagueReadAgainGoes('/kept/league.json', undefined, nothingKept)).toEqual({
      ok: true,
      theReportsFile: '/kept/league-report',
    });
  });

  test.each([['/kept/league-report.md'], ['/kept/league-report.json']])(
    'without --out and %s kept, the read is refused with a message naming --out',
    (theKeptFile) => {
      const where = whereTheReportOfALeagueReadAgainGoes('/kept/league.json', undefined, kept(theKeptFile));
      expect(where.ok).toBe(false);
      if (where.ok) return;
      expect(where.refused).toContain('give --out FILE');
      expect(where.refused).toContain('/kept/league-report');
    },
  );

  test('a report already kept where --out says is refused too, never overwritten', () => {
    const where = whereTheReportOfALeagueReadAgainGoes(
      '/kept/league.json',
      '/elsewhere/again.json',
      kept('/elsewhere/again-report.md'),
    );
    expect(where.ok).toBe(false);
    if (where.ok) return;
    expect(where.refused).toContain('give --out another file');
    expect(where.refused).toContain('/elsewhere/again-report');
  });
});
