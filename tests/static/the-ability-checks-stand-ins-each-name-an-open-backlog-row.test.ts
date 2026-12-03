// The ability check's stand-ins each name an open backlog row (B-17e, BOT-S3: each stand-in is listed by name with
// its backlog row, and the list is meant to empty, A2). Without it, a stand-in could name a row that was never written,
// or one already deleted, and stay on the list with nothing to empty it. A "shown by its scenario" entry (B-17au) names
// no row, and none is read for it: no row empties it, as it is the guard against the games' luck; "cannot act" names
// none, but for its known exception (KD-483), which names its open row, as a stand-in does.
// Level 0 (static): it reads the check's list and the backlog's files; nothing of the game runs.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW } from '../../tools/the-seeded-games-their-setup-and-their-figures/the-check-that-every-alignment-ability-is-used-in-some-game.ts';

const BACKLOG = path.resolve(import.meta.dirname, '..', '..', 'docs', 'backlog');

test("each stand-in's row is an open row of the backlog, and names the check's list", () => {
  const rows = fs
    .readdirSync(BACKLOG)
    .filter((f) => f.endsWith('.md') && !f.startsWith('finished-'))
    .flatMap((f) => fs.readFileSync(path.join(BACKLOG, f), 'utf8').split('\n'))
    .filter((l) => l.startsWith('| KD-'));
  const missing = Object.entries(THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW).flatMap(([key, e]) => {
    if (e.why !== 'a stand-in') return [];
    const row = rows.find((l) => l.startsWith(`| ${e.row} |`));
    return row?.includes('stand-in list') ? [] : [`${key}: ${e.row}`];
  });
  expect(missing, `stand-ins whose row is not open, or doesn't name the list: ${missing.join(', ')}`).toEqual([]);
});

test('a "cannot act" entry\'s known exception names an open row of the backlog, which names the ability check', () => {
  const rows = fs
    .readdirSync(BACKLOG)
    .filter((f) => f.endsWith('.md') && !f.startsWith('finished-'))
    .flatMap((f) => fs.readFileSync(path.join(BACKLOG, f), 'utf8').split('\n'))
    .filter((l) => l.startsWith('| KD-'));
  const theExceptions = Object.entries(THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW).flatMap(([key, e]) =>
    e.why === 'cannot act' && 'knownException' in e ? [{ key, row: e.knownException.row }] : [],
  );
  // KD-483 (a maintainer's answer of 1 December): the one known exception, until KD-483 is fixed
  expect(theExceptions).toEqual([{ key: 'zeal-of-an-undead-realm', row: 'KD-483' }]);
  const missing = theExceptions.flatMap(({ key, row }) => {
    const line = rows.find((l) => l.startsWith(`| ${row} |`));
    return line?.includes('the ability check') ? [] : [`${key}: ${row}`];
  });
  expect(missing, `exceptions whose row is not open, or doesn't name the check: ${missing.join(', ')}`).toEqual([]);
});
