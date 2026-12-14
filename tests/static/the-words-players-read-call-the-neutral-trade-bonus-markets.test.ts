// The words players read call the Neutral trade bonus Markets (B-09k item 2): the +20% of its provinces' tax a Neutral
// realm collects is named Markets in the rulebook's creed section and its paragraph on gold, the intro's table, the join
// box, the report's creed summary and its income line, and Early Winter's line of the taxes collected. No text a player
// reads calls it "trade bonus" or "Neutral trade" any more: both rulebooks, the player portal's page, its scripts
// (src/ui/), the words the reports' lines are written in (src/views/) and the alignment abilities' rows (whose words the
// books and the portal print). The row keeps its slug, `neutral-trade`, which the balance baseline's figures use.
//
// Level 0 (static): the books read as written in src/, the scripts' strings read by their syntax trees
// (tests/lib/source.ts); nothing runs. A lower level doesn't exist; a higher one would only print the same strings.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { ROOT } from '../../tools/building-the-site/build.ts';
import { stringsOf } from '../lib/source.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

/** The old names, as a player would read them. */
const THE_OLD_NAMES = /\btrade bonus\b|\bNeutral trade\b/gi;

const read = (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf8');
/** The text without its tags, stripped until none is left (one pass could join `<scr<x>ipt>` into a tag), and its
 *  runs of space made one. */
const stripTags = (s: string) => {
  let t = s;
  for (;;) {
    const u = t.replace(/<[^>]*>/g, '');
    if (u === t) return u.replace(/\s+/g, ' ');
    t = u;
  }
};

/** The `.ts` files under a folder of src/. */
const scriptsUnder = (folder: string): string[] =>
  fs
    .readdirSync(path.join(ROOT, 'src', folder), { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.ts'))
    .map((f) => path.join(folder, f).split(path.sep).join('/'));

/** One alignment's creed text, from the line of its source file that starts with the alignment's key (a long literal
 *  sits on the line after it). */
function theCreedText(file: string, alignment: string): string {
  const lines = read(file).split('\n');
  const at = lines.findIndex((line) => line.trimStart().startsWith(`${alignment}:`));
  if (at < 0) throw new Error(`no ${alignment} creed text in ${file}`);
  const own = lines[at]?.trim() ?? '';
  return own.length > `${alignment}:`.length ? own : (lines[at + 1] ?? '');
}

test("the Neutral row's words name Markets wherever the books and the portal print them", () => {
  const theWords = ALIGNMENT_ABILITIES['neutral-trade'].theNumbers.theShareOfTheProvincesIncome;
  expect({
    inItsCreedsSection: theWords.inItsCreedsSection.includes('Markets'),
    inTheRulebooksParagraphOnGold: theWords.inTheRulebooksParagraphOnGold.includes('Markets'),
    inTheIntrosTable: theWords.inTheIntrosTable.includes('Markets'),
    inTheReportsSummary: theWords.inTheReportsSummary.includes('Markets'),
    inTheJoinForm: theWords.inTheJoinForm.includes('Markets'),
  }).toEqual({
    inItsCreedsSection: true,
    inTheRulebooksParagraphOnGold: true,
    inTheIntrosTable: true,
    inTheReportsSummary: true,
    inTheJoinForm: true,
  });
});

test("the books, the join box, the report's summary and income line, and Early Winter's line name Markets", () => {
  const rules = stripTags(read('src/kingdoms-call-rules.html'));
  const theNeutralCreed = rules.slice(rules.indexOf('⚖ Neutral — zeal'), rules.indexOf('🔥 Pagan — zeal'));
  const intro = stripTags(read('src/kingdoms-call-rules-intro.html'));
  const theIntrosNeutralRow = intro.slice(intro.indexOf('⚖ Neutral'), intro.indexOf('🔥 Pagan'));
  expect({
    theCreedSection: theNeutralCreed.includes('Markets: province tax income is +20%'),
    theParagraphOnGold: rules.includes('(for Neutral realms) Markets'),
    theIntrosTable: theIntrosNeutralRow.includes('Markets'),
    theJoinBox: theCreedText('src/ui/player/briefing-and-submit.ts', 'Neutral').includes('Markets'),
    theReportsSummary: theCreedText('src/ui/player/report.ts', 'Neutral').includes('Markets'),
    theReportsIncomeLine: read('src/ui/player/report.ts').includes("[K('neutralTradeBonus'), 'Markets']"),
    earlyWintersLine: read('src/views/prose/the-words-of-early-winters-lines.ts').includes('g Markets)'),
  }).toEqual({
    theCreedSection: true,
    theParagraphOnGold: true,
    theIntrosTable: true,
    theJoinBox: true,
    theReportsSummary: true,
    theReportsIncomeLine: true,
    earlyWintersLine: true,
  });
});

test('both rulebooks and the player portal page never say "trade bonus" or "Neutral trade"', () => {
  const found = ['kingdoms-call-rules.html', 'kingdoms-call-rules-intro.html', 'kingdoms-call-player-portal.html']
    .map((page) => [page, [...read(`src/${page}`).matchAll(THE_OLD_NAMES)].map((m) => m[0])] as const)
    .filter(([, s]) => s.length > 0);
  expect(found).toEqual([]);
});

test(
  'the portal\'s scripts, the lines\' words and the abilities\' rows never say "trade bonus" or "Neutral trade"',
  timeLimitForTheWork({ everyFileReads: 1 }),
  () => {
    const files = [
      ...scriptsUnder('ui'),
      ...scriptsUnder('views'),
      'content/alignment-abilities-their-keys-names-numbers-and-words.ts',
    ];
    const found = files
      .map((f) => [f, stringsOf(f).flatMap((s) => [...s.matchAll(THE_OLD_NAMES)].map((m) => m[0]))] as const)
      .filter(([, s]) => s.length > 0);
    expect(found).toEqual([]);
  },
);
