// The words players read call Pagan's sites "ritual sites", never "stones" (R-365, B-09j item 1): both rulebooks, the
// player portal's page, its scripts (src/ui/), the words the reports' lines are written in (src/views/) and the
// alignment abilities' rows (whose words the books and the portal print) never say "the stones", "the old stones",
// "ritual stones" or "standing stones" for a site. Only proper names keep the word: the Wonder and the site's own name
// "Standing Stones", written with capitals.
//
// Level 0 (static): the books read as written in src/, the scripts' strings read by their syntax trees
// (tests/lib/source.ts); nothing runs. A lower level doesn't exist; a higher one would only print the same strings.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { ROOT } from '../../tools/building-the-site/build.ts';
import { stringsOf } from '../lib/source.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

/** "stones" for a site, as a player would read it: "the stones", "old stones", "ritual stones", "standing stones". */
const STONES_FOR_A_SITE = /\b(?:(?:the|old|ritual|standing) )+stones\b/gi;
/** The proper name, which stays: the Wonder's and a site's own. */
const THE_PROPER_NAME = 'Standing Stones';

/** Each "stones" for a site in a text, the proper name left out. A string that is the phrase alone is a code's key
 *  (the Standing Stones Wonder's factor, `case 'the standing stones'`), never words a player reads. */
const stonesIn = (text: string): string[] =>
  text !== '' && text.replace(STONES_FOR_A_SITE, '') === ''
    ? []
    : [...text.matchAll(STONES_FOR_A_SITE)].map((m) => m[0]).filter((s) => !s.endsWith(THE_PROPER_NAME));

/** The `.ts` files under a folder of src/. */
const scriptsUnder = (folder: string): string[] =>
  fs
    .readdirSync(path.join(ROOT, 'src', folder), { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.ts'))
    .map((f) => path.join(folder, f).split(path.sep).join('/'));

test('both rulebooks and the player portal page call the sites ritual sites (R-365)', () => {
  const found = ['kingdoms-call-rules.html', 'kingdoms-call-rules-intro.html', 'kingdoms-call-player-portal.html']
    .map((page) => [page, stonesIn(fs.readFileSync(path.join(ROOT, 'src', page), 'utf8'))] as const)
    .filter(([, s]) => s.length > 0);
  expect(found).toEqual([]);
});

test(
  "the portal's scripts, the lines' words and the abilities' rows call the sites ritual sites (R-365)",
  timeLimitForTheWork({ everyFileReads: 1 }),
  () => {
    const files = [
      ...scriptsUnder('ui'),
      ...scriptsUnder('views'),
      'content/alignment-abilities-their-keys-names-numbers-and-words.ts',
    ];
    const found = files.map((f) => [f, stringsOf(f).flatMap(stonesIn)] as const).filter(([, s]) => s.length > 0);
    expect(found).toEqual([]);
  },
);
