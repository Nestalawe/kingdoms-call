// A league played (`npm run league -- --old … --new … --out FILE`): where its report and competence bar go
// (tools/the-league/the-leagues-report-each-figure-judged-better-no-different-or-worse.ts, which league-run.ts asks
// before any game is played). They go beside FILE (FILE-report.md and .json, FILE's `.json` dropped). A report already
// kept there is never overwritten: the league is refused before it plays, as a league read again (`--from`) is, with a
// message naming `--out`. A played league used to write over a kept report (KD-611).
// Level 1 (unit): the choice is a pure function of `--out` and the files already kept, given here as a stand-in for
// the disk. That league-run.ts asks it before playing is read in its code: a test importing league-run.ts reaches the
// engine's vm loader, and a level-3 test would play a whole league for one path.
import { describe, expect, test } from 'vitest';
import { whereAPlayedLeaguesReportGoes } from '../../tools/the-league/the-leagues-report-each-figure-judged-better-no-different-or-worse.ts';

const kept =
  (...files: string[]) =>
  (file: string): boolean =>
    files.includes(file);

describe('the report of a league played', () => {
  test('with no report kept beside --out, the report goes beside it', () => {
    expect(whereAPlayedLeaguesReportGoes('/runs/league.json', kept())).toEqual({
      ok: true,
      theReportsFile: '/runs/league-report',
    });
  });

  test('a report kept beside another file is left alone', () => {
    expect(whereAPlayedLeaguesReportGoes('/runs/league.json', kept('/runs/older-report.md'))).toEqual({
      ok: true,
      theReportsFile: '/runs/league-report',
    });
  });

  test.each([['/runs/league-report.md'], ['/runs/league-report.json']])(
    'with %s kept beside --out, the league is refused, its message naming --out',
    (theKeptFile) => {
      const where = whereAPlayedLeaguesReportGoes('/runs/league.json', kept(theKeptFile));
      expect(where.ok).toBe(false);
      if (where.ok) return;
      expect(where.refused).toContain(theKeptFile);
      expect(where.refused).toContain('give --out another file');
    },
  );
});
