// R-193: Home of the Wild follows the realm's creed or the commander's. Creature companies fight at its factor in
// forest and jungle when their realm is Druidic, or when the hero who leads them is (the battle's runner,
// theFactorARealmsAlignmentStrengthensAUnitInTheWildBy, takes either). So every place the books and the player page
// state Home of the Wild says that a Druidic hero brings it to the Creatures he leads, in any realm: the rulebook's
// Druidic section, its orders table's Druidic row and its Creatures class row; the intro's table of the seven
// alignments; the turn report's Druidic summary and its Druidic guide to the beasts; the join form's Druidic
// description; and the ability's row's words for each of the four places it is stated (the content row the books'
// numbers test reads). A place that says only "your Creature armies" of a Druidic realm turns this red.
//
// Level 0 (static): the content's row imported (plain data), both books read as written in src/, the page's texts read
// by their syntax trees (tests/lib/source.ts); nothing runs. A lower level can't hold words.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { ROOT } from '../../tools/building-the-site/build.ts';
import { entriesOf, stringsOf } from '../lib/source.ts';

const RULEBOOK = fs.readFileSync(path.join(ROOT, 'src', 'kingdoms-call-rules.html'), 'utf8');
const INTRO = fs.readFileSync(path.join(ROOT, 'src', 'kingdoms-call-rules-intro.html'), 'utf8');
const THE_REPORT = 'ui/player/report.ts';
const THE_JOIN_FORM = 'ui/player/briefing-and-submit.ts';

/** The words every place says, as a reader sees them. */
const THE_HEROS_PART = 'the Creatures a Druidic hero leads in any realm';

/** The markup dropped, again until none is left (a tag a first pass would leave behind is dropped too). */
function withoutItsTags(html: string): string {
  let text = html;
  for (let before = ''; before !== text;) {
    before = text;
    text = text.replace(/<[^>]*>/g, '');
  }
  return text;
}

/** The words a reader sees: the markup and the join form's bold marks dropped, the spaces made one. */
const asAReaderSeesIt = (text: string): string =>
  withoutItsTags(text)
    .split('**')
    .join('')
    .replace(/&mdash;/g, '—')
    .replace(/\s+/g, ' ')
    .trim();

/** The rows of a page's tables whose html holds `marker` (the count is the caller's to check). */
const theRowsHolding = (html: string, marker: string): string[] =>
  [...html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((tr) => tr[1] ?? '').filter((row) => row.includes(marker));

test("the rulebook's Druidic section says a Druidic hero brings Home of the Wild to his Creatures", () => {
  const entries = [...RULEBOOK.matchAll(/<li>([\s\S]*?)<\/li>/g)]
    .map((li) => asAReaderSeesIt(li[1] ?? ''))
    .filter((e) => e.startsWith('Home of the Wild'));
  expect(entries, 'one entry of Home of the Wild').toHaveLength(1);
  expect(entries[0], 'its entry').toContain(THE_HEROS_PART);
});

test("the rulebook's orders table and its Creatures class row say so", () => {
  const orders = theRowsHolding(RULEBOOK, '<td>🌿 Druidic</td>');
  expect(orders, "the orders table's Druidic row").toHaveLength(1);
  expect(asAReaderSeesIt(orders[0] ?? ''), "the orders table's Druidic row").toContain(THE_HEROS_PART);
  const creatures = theRowsHolding(RULEBOOK, '<td><strong>Creatures</strong></td>');
  expect(creatures, 'the Creatures class row').toHaveLength(1);
  expect(asAReaderSeesIt(creatures[0] ?? ''), 'the Creatures class row').toContain(THE_HEROS_PART);
});

test("the intro's table of the seven alignments says so in its Druidic row", () => {
  const rows = theRowsHolding(INTRO, '🌿 <strong>Druidic</strong>');
  expect(rows, "the intro's Druidic row").toHaveLength(1);
  expect(asAReaderSeesIt(rows[0] ?? ''), "the intro's Druidic row").toContain(THE_HEROS_PART);
});

test("the turn report's Druidic summary and its guide to the beasts say so", () => {
  const summary = entriesOf(THE_REPORT, 'ALIGNMENT_SUMMARIES').find((e) => e.key === 'Druidic')?.value ?? '';
  expect(asAReaderSeesIt(summary), "the report's Druidic summary").toContain(THE_HEROS_PART);
  const guides = stringsOf(THE_REPORT).filter((s) => s.includes('<strong>Druidic bonuses</strong>'));
  expect(guides, "the report's Druidic guide to the beasts").toHaveLength(1);
  expect(asAReaderSeesIt(guides[0] ?? ''), "the report's Druidic guide to the beasts").toContain(THE_HEROS_PART);
});

test("the join form's Druidic description says so", () => {
  const descriptions = stringsOf(THE_JOIN_FORM).filter((s) => s.includes('**Druidic:**'));
  expect(descriptions, "the join form's Druidic description").toHaveLength(1);
  expect(asAReaderSeesIt(descriptions[0] ?? ''), "the join form's Druidic description").toContain(THE_HEROS_PART);
});

test("the ability's row gives the hero's part in the words of each of the four places it is stated", () => {
  const n = ALIGNMENT_ABILITIES['home-of-the-wild'].theNumbers.theStrengthOfACreature;
  for (const [place, words] of Object.entries({
    "its creed's section": n.inItsCreedsSection,
    "the intro's table": n.inTheIntrosTable,
    "the report's summary": n.inTheReportsSummary,
    "the join form's description": n.inTheJoinForm,
  }))
    expect(words, place).toContain(THE_HEROS_PART);
});
