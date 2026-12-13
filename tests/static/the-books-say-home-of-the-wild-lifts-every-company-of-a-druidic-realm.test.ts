// R-352 (B-09i): Home of the Wild lifts every company of a Druidic realm in forest and jungle, attacking or defending,
// a garrison with no hero too; a Druidic hero serving another realm brings nothing (R-193 is replaced). So every place
// the books and the player page state Home of the Wild says "every company", and none says any longer that a Druidic
// hero brings it to the Creatures he leads in any realm: the rulebook (its Druidic section, its orders table's Druidic
// row, its Creatures class row and its roster's caption), the intro, the turn report (its Druidic summary and its guide
// to the beasts), the join form, and the ability's row's words for each of the four places it is stated (the content
// row the books' numbers test reads, which finds each in its place).
//
// Level 0 (static): the content's row imported (plain data), both books and the page's sources read as written in src/;
// nothing runs. A lower level can't hold words.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { ROOT } from '../../tools/building-the-site/build.ts';

/** The words R-193 had every place say, gone with it. */
const THE_HEROS_OLD_PART = 'a Druidic hero leads in any realm';

const THE_PLACES = [
  'kingdoms-call-rules.html',
  'kingdoms-call-rules-intro.html',
  'ui/player/report.ts',
  'ui/player/briefing-and-submit.ts',
  'content/alignment-abilities-their-keys-names-numbers-and-words.ts',
];

test('no book, page or row says any longer that a Druidic hero brings Home of the Wild to another realm', () => {
  for (const place of THE_PLACES)
    expect(fs.readFileSync(path.join(ROOT, 'src', place), 'utf8'), place).not.toContain(THE_HEROS_OLD_PART);
});

test("the ability's row says every company, in the words of each of the four places it is stated", () => {
  const n = ALIGNMENT_ABILITIES['home-of-the-wild'].theNumbers.theStrengthInForestAndJungle;
  for (const [place, words] of Object.entries({
    "its creed's section": n.inItsCreedsSection,
    "the intro's table": n.inTheIntrosTable,
    "the report's summary": n.inTheReportsSummary,
    "the join form's description": n.inTheJoinForm,
  }))
    expect(words.toLowerCase(), place).toContain('every company');
});
