// Each alignment order's name, creed and numbers are in the books as its row says: for every alignment order
// (THE_ALIGNMENT_ORDERS: the rows given as an order in
// src/content/alignment-abilities-their-keys-names-numbers-and-words.ts, the rows the turn's gate, the turn, the
// dispatch and the bots read; its creed the row's alignment, the king's mark its "a king's order"), the rulebook's
// orders table ("Your alignment's signature action") gives its name in its creed's row, with the "king" mark if and
// only if the king alone gives it; the rulebook's creed section ("The Seven Alignments") has an entry of that name,
// marked "(king" if and only if the king alone gives it, stating each of its numbers in the words its row gives (an
// entry is an item of its section's lists, with the lists inside it, or a row of its table of vows); and
// the intro's table "The seven alignments" gives its name as its creed's signature action (a creed of two, Good, gives
// each on its own line of the cell), with the numbers its row says the intro states. Neither table names a signature
// order with no row. The player page's two texts of its creed (the turn report's summary, ALIGNMENT_SUMMARIES; the join
// form's description, the alignment's DESCS, read by scan: the one string that opens on the creed in bold) name it, and
// state each number in the words its row gives for that place. The GM's statistics label each of the four by its row's
// name (R-189). So a number, a name, a creed or the king's mark changed in content, and not in the books or the page's
// texts (or there, and not in content), turns this red. Each alignment ability's numbers (the rows always on, in the
// same file) are held the same way: each stated in the words its row gives in its creed's section of the rulebook, the
// opening of that chapter (what holds for more than one creed, said once; whose creed lifts a skill, how far, and whose
// realm never rolls for zeal are held there too, each worked out from the rows), the rulebook's table of income, its creed's row of the rulebook's orders table, its creed's row of the intro's table,
// and the page's two texts of its creed, where its row says the place states it. The alignments' ladder
// (THE_LADDER_OF_THE_ALIGNMENTS, a table beside the rows) is held so too: its rungs are the seven alignments in the
// order both books list them, and the content's own list of them (KC_ALIGNMENTS) in its order, so an alignment added to
// one alone turns this red (the hire wage's spectrum, ALIGNMENTS_P, is the rungs: B-31's sweep); and its numbers (the
// wage, the steps, the gulf, each rung's mercy) are in the rulebook's opening on the alignments, its paragraph on hiring, and
// its entry on the Cowardly, in the words the table gives. An order's numbers are held in its row of the rulebook's
// orders table too, where its row says the table states them. A multiplier the books write to two decimals (zeal's
// ×1.30) is written so from its row's number, so a changed strength reads as the books would write it (×1.35, never
// ×1.350). The wages worked out from the ladder are held too, each worked out from the table: the rulebook's "(so 2g at
// 0–1 steps, …)", each creed's "Hiring:" entry (by the dearest who serve it, "cost up to 4g/turn", or by the rungs
// within half the gulf, "2–3g/turn", as the entry words it), the join form's Neutral "2–3g whatever their alignment",
// and the order form's "kindred outlook" up to the steps at the base wage (its source read).
// Level 0 (static): the content's rows imported (plain data), both books read as written in src/, the page's texts and
// the GM's labels read by their syntax trees (tests/lib/source.ts); nothing runs.
import { withoutItsAnchors } from '../lib/a-rulebook-without-its-anchors.ts';
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import {
  ALIGNMENT_ABILITIES,
  THE_ALIGNMENT_ORDERS,
  THE_LADDER_OF_THE_ALIGNMENTS,
  type ANumberOfAnAlignmentAbility,
  type ANumberOfTheLadder,
  type AnAlignmentAbility,
  type AnAlignmentAbilityGivenAsAnOrder,
  type TheLadderOfTheAlignments,
} from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { KC_ALIGNMENTS } from '../../src/content/kingdoms-call-data.ts';
import { ROOT } from '../../tools/building-the-site/build.ts';
import { entriesOf, stringsOf } from '../lib/source.ts';

const RULEBOOK = withoutItsAnchors(fs.readFileSync(path.join(ROOT, 'src', 'kingdoms-call-rules.html'), 'utf8'));
const INTRO = withoutItsAnchors(fs.readFileSync(path.join(ROOT, 'src', 'kingdoms-call-rules-intro.html'), 'utf8'));
const ROWS: readonly AnAlignmentAbilityGivenAsAnOrder[] = Object.values(THE_ALIGNMENT_ORDERS);
const KING = '<span class="pill k">king</span>';

/** The markup dropped, again until none is left (a tag a first pass would leave behind is dropped too). */
function withoutItsTags(html: string): string {
  let text = html;
  for (let before = ''; before !== text;) {
    before = text;
    text = text.replace(/<[^>]*>/g, '');
  }
  return text;
}

/** The words a reader sees: the markup dropped (a table's cells kept apart), the page's entities written out, the spaces
 *  made one. */
const asAReaderSeesIt = (html: string): string =>
  withoutItsTags(html.replace(/<\/td>/g, ' </td>'))
    .replace(/&mdash;/g, '—')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

/** The part of a page from the first `from` to the first `to` after it. */
function thePartOf(page: string, from: string, to: string): string {
  const start = page.indexOf(from);
  if (start < 0) throw new Error(`the page has no ${from}`);
  const end = page.indexOf(to, start + from.length);
  return page.slice(start, end < 0 ? undefined : end);
}

/** Each row of a table's html, its cells' html. */
const theRowsOf = (table: string): string[][] =>
  [...table.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((tr) =>
    [...(tr[1] ?? '').matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((td) => td[1] ?? ''),
  );

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const THE_TURN_IT_LASTS_UNTIL: Readonly<Record<number, string>> = { 1: 'the following turn', 2: 'the turn after next' };
const THE_MULTIPLES: Readonly<Record<number, string>> = { 2: 'double' };
/** A share as the books write it as a fraction (Divine grace's half health). */
const THE_FRACTIONS: Readonly<Record<number, string>> = { 0.5: 'half' };
/** A number as the books write it, as its row says. */
function written(n: ANumberOfAnAlignmentAbility | ANumberOfTheLadder): string {
  if (n.writtenAs === 'as it is') return String(n.value);
  if (n.writtenAs === 'as a percentage') return `${String(n.value)}%`;
  if (n.writtenAs === 'as a multiplier') return `×${String(n.value)}`;
  if (n.writtenAs === 'as a multiplier to two decimals')
    return typeof n.value === 'number' ? `×${n.value.toFixed(2)}` : `×${n.value}, which is not a number`;
  if (n.writtenAs === 'as a multiple') {
    const m = typeof n.value === 'number' ? THE_MULTIPLES[n.value] : undefined;
    if (m === undefined) throw new Error(`no words for ${String(n.value)} as a multiple`);
    return m;
  }
  if (n.writtenAs === 'as a fraction') {
    const f = typeof n.value === 'number' ? THE_FRACTIONS[n.value] : undefined;
    if (f === undefined) throw new Error(`no words for ${String(n.value)} as a fraction`);
    return f;
  }
  const words = n.writtenAs === 'as a word' ? WORDS : THE_TURN_IT_LASTS_UNTIL;
  const w = typeof n.value === 'number' ? words[n.value] : undefined;
  if (w === undefined) throw new Error(`no words for ${String(n.value)} ${n.writtenAs}`);
  return w;
}

/** The books' tables and the creed sections, as the test reads them. */
interface TheBooks {
  readonly rulebook: string;
  readonly intro: string;
}

/** The rulebook's orders table's rows. */
const theOrdersTable = (b: TheBooks) =>
  theRowsOf(thePartOf(b.rulebook, "<h3>Your alignment's signature action</h3>", '</table>'));
/** The parts of an intro's signature-action cell: one an order, each on its own line (`<br>`). */
const thePartsOf = (cell: string): string[] => cell.split('<br>');
/** The intro's table of the alignments' rows. */
const theIntrosTable = (b: TheBooks) => theRowsOf(thePartOf(b.intro, '<h3>The seven alignments</h3>', '</table>'));
/** The entries of a creed's section in the rulebook, as a reader sees each. */
function theEntriesOfItsCreedsSection(b: TheBooks, creed: string): string[] {
  const section = thePartOf(b.rulebook, '<section id="alignments">', '</section>');
  const at = section.search(new RegExp(`<h3>[^<]* ${creed}</h3>`));
  if (at < 0) return [];
  const next = section.indexOf('<h3>', at + 4);
  const its = section.slice(at, next < 0 ? undefined : next);
  // an entry is an item of the section's own lists, the lists inside it read with it, or a row of a table
  const entries: string[] = [];
  let depth = 0;
  let from = 0;
  for (const tag of its.matchAll(/<(\/?)(?:li|tr)>/g)) {
    if (tag[1] === '') {
      if (depth === 0) from = tag.index;
      depth += 1;
    } else {
      depth -= 1;
      if (depth === 0) entries.push(asAReaderSeesIt(its.slice(from, tag.index)));
    }
  }
  return entries;
}

/** The top of the rulebook's chapter on the alignments, before its first creed, as a reader sees it. */
const theOpeningOnTheAlignments = (b: TheBooks): string =>
  asAReaderSeesIt(thePartOf(b.rulebook, '<section id="alignments">', '<h3>✨ Divine</h3>'));

/** Whether the king alone gives the order (the books mark it "king"). */
const theKingAlone = (row: AnAlignmentAbilityGivenAsAnOrder): boolean => row.howItIsUsed === "a king's order";

/** What a row breaks in the books: each place its name, creed, king's mark or a number isn't as the row says. */
function whatARowBreaks(row: AnAlignmentAbilityGivenAsAnOrder, b: TheBooks): string[] {
  const broken: string[] = [];
  const named = `<strong>${row.name}</strong>`;
  // the rulebook's orders table
  const inTheTable = theOrdersTable(b).filter((cells) => cells[1]?.startsWith(named));
  const [cells] = inTheTable;
  if (inTheTable.length !== 1 || !cells) broken.push(`the orders table has ${String(inTheTable.length)} rows of it`);
  else {
    if (!asAReaderSeesIt(cells[0] ?? '').endsWith(` ${row.alignment}`)) broken.push("the orders table's creed");
    if ((cells[1] ?? '').includes(KING) !== theKingAlone(row)) broken.push("the orders table's king mark");
    // each number its row says the orders table states (the table's copy held too)
    for (const [what, n] of Object.entries(row.theNumbers)) {
      if (n.inTheRulebooksOrdersTable === undefined) continue;
      const words = n.inTheRulebooksOrdersTable.replace('{N}', written(n));
      if (!asAReaderSeesIt(cells.join(' ')).includes(words)) broken.push(`the orders table's ${what}: "${words}"`);
    }
  }
  // the rulebook's creed section
  const entries = theEntriesOfItsCreedsSection(b, row.alignment).filter((e) => e.startsWith(row.name));
  const [entry] = entries;
  if (entries.length !== 1 || entry === undefined)
    broken.push(`its creed's section has ${String(entries.length)} entries of it`);
  else {
    if (entry.startsWith(`${row.name} (king`) !== theKingAlone(row)) broken.push("its creed's section's king mark");
    for (const [what, n] of Object.entries(row.theNumbers)) {
      if (n.inItsCreedsSection === undefined) {
        broken.push(`its creed's section's ${what}: no words for it`);
        continue;
      }
      const words = n.inItsCreedsSection.replace('{N}', written(n));
      if (!entry.includes(words)) broken.push(`its creed's section's ${what}: "${words}"`);
    }
  }
  // the intro's table
  const inTheIntro = theIntrosTable(b).filter((c) => (c[0] ?? '').includes(`<strong>${row.alignment}</strong>`));
  const action = thePartsOf(inTheIntro[0]?.at(-1) ?? '').find((part) => part.startsWith(named)) ?? '';
  if (inTheIntro.length !== 1 || !action.startsWith(named)) broken.push("the intro's table's name");
  else
    for (const [what, n] of Object.entries(row.theNumbers)) {
      if (n.inTheIntrosTable === undefined) continue;
      const words = n.inTheIntrosTable.replace('{N}', written(n));
      if (!asAReaderSeesIt(action).includes(words)) broken.push(`the intro's table's ${what}: "${words}"`);
    }
  return broken;
}

/** The player page's two texts of each creed: the turn report's summaries (`ALIGNMENT_SUMMARIES`, by creed) and the
 *  join form's strings (its alignments' descriptions among them, each opening on its creed in bold: `**Divine:**`). */
interface ThePagesTexts {
  readonly theReportsSummaries: Readonly<Record<string, string>>;
  readonly theJoinFormsStrings: readonly string[];
}
const THE_REPORTS_SUMMARIES = 'ui/player/report.ts';
const THE_JOIN_FORM = 'ui/player/briefing-and-submit.ts';
/** The words a reader sees in a page's text: the join form's bold marks (`**`) dropped, the spaces made one. */
const asAReaderSeesThePagesText = (text: string): string => text.split('**').join('').replace(/\s+/g, ' ').trim();

/** What a row breaks in the page's texts: each place its name or a number isn't as the row says. */
function whatARowBreaksInThePagesTexts(row: AnAlignmentAbilityGivenAsAnOrder, texts: ThePagesTexts): string[] {
  const broken: string[] = [];
  const summary = texts.theReportsSummaries[row.alignment];
  if (summary === undefined) broken.push('the report has no summary of its creed');
  const descriptions = texts.theJoinFormsStrings.filter((s) => s.includes(`**${row.alignment}:**`));
  const [description] = descriptions;
  if (descriptions.length !== 1)
    broken.push(`the join form has ${String(descriptions.length)} descriptions of its creed`);
  const places = [
    ["the report's summary", summary, 'inTheReportsSummary'],
    ["the join form's description", descriptions.length === 1 ? description : undefined, 'inTheJoinForm'],
  ] as const;
  for (const [place, text, field] of places) {
    if (text === undefined) continue;
    const seen = asAReaderSeesThePagesText(text);
    if (!seen.includes(row.name)) broken.push(`${place}'s name`);
    for (const [what, n] of Object.entries(row.theNumbers)) {
      const phrase = n[field];
      if (phrase === undefined) continue;
      const words = phrase.replace('{N}', written(n));
      if (!seen.includes(words)) broken.push(`${place}'s ${what}: "${words}"`);
    }
  }
  return broken;
}

/** The names of the signature orders a table gives (each line of a cell that opens with a name in bold). */
const theOrdersNamed = (rows: readonly string[][], cell: (cells: string[]) => string | undefined): string[] =>
  rows.flatMap((cells) =>
    thePartsOf(cell(cells) ?? '').flatMap((part) => {
      const m = /^<strong>([^<]+)<\/strong>/.exec(part);
      return m?.[1] ? [m[1]] : [];
    }),
  );

const BOOKS: TheBooks = { rulebook: RULEBOOK, intro: INTRO };
const TEXTS: ThePagesTexts = {
  theReportsSummaries: Object.fromEntries(
    entriesOf(THE_REPORTS_SUMMARIES, 'ALIGNMENT_SUMMARIES').map((e) => [e.key, e.value]),
  ),
  theJoinFormsStrings: stringsOf(THE_JOIN_FORM),
};

/** A row with one of its numbers planted as another value. */
const aRowWithTheNumber = (
  row: AnAlignmentAbilityGivenAsAnOrder,
  what: string,
  value: number,
): AnAlignmentAbilityGivenAsAnOrder => {
  const n = row.theNumbers[what];
  if (!n) throw new Error(`no ${what}`);
  return { ...row, theNumbers: { ...row.theNumbers, [what]: { ...n, value } } };
};

test.for(ROWS.map((row) => [row.name, row] as const))(
  '%s: its name, creed, king mark and numbers are in both books as its row says',
  ([, row]) => {
    expect(whatARowBreaks(row, BOOKS)).toEqual([]);
  },
);

test.for(ROWS.map((row) => [row.name, row] as const))(
  "%s: its name and numbers are in its creed's summary on the report and description on the join form as its row says",
  ([, row]) => {
    expect(whatARowBreaksInThePagesTexts(row, TEXTS)).toEqual([]);
  },
);

test("the GM's statistics label each creed order by its row's name (R-189)", () => {
  // a value read from a row is its source; a literal would be the GM page's own words, which R-189 retired
  const labels = new Map(entriesOf('ui/gm/stats-tab.ts', 'STATS_ACTION_LABEL').map((e) => [e.key, e.value]));
  expect(ROWS.map((row) => [row.key, labels.get(row.key)])).toEqual([
    ['consecrate', 'THE_ALIGNMENT_ORDERS.consecrate.name'],
    ['broker', 'THE_ALIGNMENT_ORDERS.broker.name'],
    ['embargo', 'THE_ALIGNMENT_ORDERS.embargo.name'],
    ['trade_pact', "THE_ALIGNMENT_ORDERS['trade-pact'].name"],
    ['rite', "THE_ALIGNMENT_ORDERS['perform-rite'].name"],
    ['swear_vow', "THE_ALIGNMENT_ORDERS['swear-a-vow'].name"],
    ['lend_arm', "THE_ALIGNMENT_ORDERS['lend-the-kings-arm'].name"],
    ['proclaim_crusade', "THE_ALIGNMENT_ORDERS['proclaim-crusade'].name"],
    ['end_crusade', "THE_ALIGNMENT_ORDERS['end-crusade'].name"],
    ['spread_dread', "THE_ALIGNMENT_ORDERS['spread-dread'].name"],
    ['night_attack', "THE_ALIGNMENT_ORDERS['night-attack'].name"],
    ['bind_bones', "THE_ALIGNMENT_ORDERS['bind-the-bones'].name"],
    ['blight_land', "THE_ALIGNMENT_ORDERS['blight-the-land'].name"],
    ['hidden_paths', "THE_ALIGNMENT_ORDERS['hidden-paths'].name"],
    ['grow_wild', "THE_ALIGNMENT_ORDERS['grow-the-wild'].name"],
    ['call_mist', "THE_ALIGNMENT_ORDERS['call-the-mist'].name"],
  ]);
});

test('neither table names a signature order with no row, and each creed has one order at most but Good, two (B-09c1), and Divine, three (B-09d); Evil has two again (B-09f); Undead one again (B-09g), and two (B-09h); Druidic one again, and two (B-09i); Pagan two (B-09j); Neutral two (B-09k), and three (B-09l)', () => {
  const names = ROWS.map((row) => row.name);
  expect(theOrdersNamed(theOrdersTable(BOOKS), (cells) => cells[1])).toEqual(names);
  expect(theOrdersNamed(theIntrosTable(BOOKS), (cells) => cells.at(-1)).sort()).toEqual([...names].sort());
  const theOrdersOfEachCreed = new Map<string, number>();
  for (const row of ROWS) theOrdersOfEachCreed.set(row.alignment, (theOrdersOfEachCreed.get(row.alignment) ?? 0) + 1);
  expect(Object.fromEntries(theOrdersOfEachCreed)).toEqual({
    Divine: 3,
    Neutral: 3,
    Pagan: 2,
    Good: 2,
    Evil: 2,
    Undead: 2,
    Druidic: 2,
  });
});

test("the rows' numbers are the ones the books state today", () => {
  expect(
    Object.fromEntries(
      ROWS.map((row) => [row.name, Object.fromEntries(Object.entries(row.theNumbers).map(([k, n]) => [k, n.value]))]),
    ),
  ).toEqual({
    Consecrate: { thePrice: 5, theLeastWhiteMagic: 2 },
    Broker: { thePriceOfWordFromAProvince: 2 },
    Embargo: { thePrice: 10, theTurns: 3, theShareOfTheTax: 20, theFactorOnABeastsPrice: 2 },
    'Perform Rite': {
      theWildHuntsBeasts: 2,
      theWildHuntsGrade: 'Veteran',
      theWildHuntsTurnsMore: 1,
      theBloodOfferingsGrades: 2,
    },
    'Swear a Vow': {},
    "Lend the King's Arm": {},
    'Proclaim Crusade': { theShareOfTheLastCollection: 10 },
    'End Crusade': {},
    'Spread Dread': {},
    'Night Attack': { theShareOfTheEnemyCommandersTacticalByNight: 0.5 },
    'Bind the Bones': { thePriceOfACompany: 2, theHighestTier: 'Crack' },
    'Blight the Land': { thePrice: 3, theTaxOfBlightedLand: 1 },
    'Hidden Paths': {},
    'Grow the Wild': { thePrice: 5, theLeastDruid: 3 },
    'Trade Pact': {
      thePriceOfAPointOfTaxOfUnclaimedLand: 2,
      thePriceOfAPointOfTaxOfHeldLand: 3,
      theShareTheHolderGets: 0.5,
    },
    'Call the Mist': {},
  });
});

// Planted: a number changed in a row alone, or in the rulebook or the intro alone; a king's mark or a creed changed in a
// row alone; each is found.
test('planted, a number, a king mark or a creed in a row alone, or a number in a book alone, are found', () => {
  const broker = THE_ALIGNMENT_ORDERS.broker;
  const consecrate = THE_ALIGNMENT_ORDERS.consecrate;
  const rite = THE_ALIGNMENT_ORDERS['perform-rite'];
  const aPrice = aRowWithTheNumber;
  expect(whatARowBreaks(aPrice(broker, 'thePriceOfWordFromAProvince', 3), BOOKS)).toEqual([
    `its creed's section's thePriceOfWordFromAProvince: "holds, has visited or has explored, for 3g"`,
  ]);
  expect(whatARowBreaks(aPrice(consecrate, 'thePrice', 3), BOOKS)).toEqual([
    `its creed's section's thePrice: "any hero of yours, 3g"`,
    `the intro's table's thePrice: "for 3 gold"`,
  ]);
  expect(whatARowBreaks(aPrice(rite, 'theWildHuntsBeasts', 3), BOOKS)).toEqual([
    `its creed's section's theWildHuntsBeasts: "The Wild Hunt binds three of"`,
  ]);
  expect(() => whatARowBreaks(aPrice(rite, 'theWildHuntsTurnsMore', 3), BOOKS)).toThrow(/no words for 3/);
  expect(whatARowBreaks({ ...consecrate, howItIsUsed: "a king's order" }, BOOKS)).toEqual([
    "the orders table's king mark",
    "its creed's section's king mark",
  ]);
  expect(whatARowBreaks({ ...broker, alignment: 'Good' }, BOOKS)).toEqual([
    "the orders table's creed",
    "its creed's section has 0 entries of it",
    "the intro's table's name",
  ]);
  const aBookWith = (from: string, to: string, inTheIntro = false): TheBooks => {
    const page = inTheIntro ? INTRO : RULEBOOK;
    expect(page.split(from)).toHaveLength(2);
    return inTheIntro ? { ...BOOKS, intro: page.replace(from, to) } : { ...BOOKS, rulebook: page.replace(from, to) };
  };
  expect(
    whatARowBreaks(
      broker,
      aBookWith(
        'holds, has visited or has explored, for <strong>2g</strong>',
        'holds, has visited or has explored, for 3g',
      ),
    ),
  ).toEqual([`its creed's section's thePriceOfWordFromAProvince: "holds, has visited or has explored, for 2g"`]);
  expect(whatARowBreaks(consecrate, aBookWith('for 5 gold', 'for 3 gold', true))).toEqual([
    `the intro's table's thePrice: "for 5 gold"`,
  ]);
  expect(whatARowBreaks(rite, aBookWith('+2 quality tiers', '+1 quality tier'))).toEqual([
    `its creed's section's theBloodOfferingsGrades: "by +2 quality tiers"`,
  ]);
});

// Planted: another number ("3g") in each of the page's texts that states one, or a number or a name in a row
// alone; each is found, in the place it was planted.
test('planted, a "3g" in each of the page\'s texts, or a number or a name in a row alone, are found', () => {
  const broker = THE_ALIGNMENT_ORDERS.broker;
  const consecrate = THE_ALIGNMENT_ORDERS.consecrate;
  const rite = THE_ALIGNMENT_ORDERS['perform-rite'];
  const aSummaryWith = (creed: string, from: string, to: string): ThePagesTexts => {
    const summary = TEXTS.theReportsSummaries[creed] ?? '';
    expect(summary.split(from)).toHaveLength(2);
    return { ...TEXTS, theReportsSummaries: { ...TEXTS.theReportsSummaries, [creed]: summary.replace(from, to) } };
  };
  const aJoinFormWith = (from: string, to: string): ThePagesTexts => {
    expect(TEXTS.theJoinFormsStrings.filter((s) => s.includes(from))).toHaveLength(1);
    return { ...TEXTS, theJoinFormsStrings: TEXTS.theJoinFormsStrings.map((s) => s.replace(from, to)) };
  };
  expect(
    whatARowBreaksInThePagesTexts(broker, aSummaryWith('Neutral', 'explored, for 2g', 'explored, for 3g')),
  ).toEqual([`the report's summary's thePriceOfWordFromAProvince: "holds, has visited or has explored, for 2g"`]);
  expect(
    whatARowBreaksInThePagesTexts(consecrate, aSummaryWith('Divine', 'Consecrate for 5g', 'Consecrate for 3g')),
  ).toEqual([`the report's summary's thePrice: "Consecrate for 5g"`]);
  expect(whatARowBreaksInThePagesTexts(consecrate, aJoinFormWith('for 5g each', 'for 3g each'))).toEqual([
    `the join form's description's thePrice: "for 5g each"`,
  ]);
  expect(whatARowBreaksInThePagesTexts(rite, aSummaryWith('Pagan', '(+2 quality', '(+3 quality'))).toEqual([
    `the report's summary's theBloodOfferingsGrades: "(+2 quality tiers each"`,
  ]);
  expect(whatARowBreaksInThePagesTexts(aRowWithTheNumber(consecrate, 'thePrice', 3), TEXTS)).toEqual([
    `the report's summary's thePrice: "Consecrate for 3g"`,
    `the join form's description's thePrice: "for 3g each"`,
  ]);
  expect(whatARowBreaksInThePagesTexts(aRowWithTheNumber(broker, 'thePriceOfWordFromAProvince', 3), TEXTS)).toEqual([
    `the report's summary's thePriceOfWordFromAProvince: "holds, has visited or has explored, for 3g"`,
  ]);
  expect(whatARowBreaksInThePagesTexts({ ...broker, name: 'Brokerage' }, TEXTS)).toEqual([
    "the report's summary's name",
    "the join form's description's name",
  ]);
  expect(
    whatARowBreaksInThePagesTexts({ ...broker, alignment: 'Druidic' }, aJoinFormWith('**Druidic:**', 'Druidic:')),
  ).toEqual([
    'the join form has 0 descriptions of its creed',
    "the report's summary's name",
    `the report's summary's thePriceOfWordFromAProvince: "holds, has visited or has explored, for 2g"`,
  ]);
});

// The words of the turn's rule the Evil and Pagan texts state (the intro's Evil row too), and words of rules the turn
// doesn't have, which none may (R-136, question 46 (d) and (f)): an Evil hero's conquest brings no doctrine (no
// Terror's plunder, no Enslave's garrison and tax cut), so no Evil text may promise it; the Wild Hunt binds two
// creatures of a wild province (R-379: the site's own or one beside it), as Veterans until the end of the following
// turn (its row's numbers, above).
const THE_EVIL_BONUS_LINES = stringsOf(THE_REPORTS_SUMMARIES).filter((s) =>
  s.includes('<strong>Evil bonuses</strong>'),
);
const THE_JOIN_FORMS_PAGAN = TEXTS.theJoinFormsStrings.filter((s) => s.includes('**Pagan:**'));
const WHAT_THE_EVIL_TEXTS_SAID = [
  'instant 50% loot',
  'your forces immediately plunder 50%',
  'conquering a province immediately yields',
  // the conquest doctrine, which the turn doesn't have
  'plunders 50%',
  'Enslave',
  'free Green garrison unit',
  '1g less tax this turn and the next 3',
];
test.for([
  {
    text: "the report's Evil summary",
    seen: asAReaderSeesThePagesText(TEXTS.theReportsSummaries['Evil'] ?? ''),
    says: [],
    saidBefore: WHAT_THE_EVIL_TEXTS_SAID,
  },
  {
    text: "the report's Evil bonus line",
    seen: THE_EVIL_BONUS_LINES.length === 1 ? asAReaderSeesIt(THE_EVIL_BONUS_LINES[0] ?? '') : '',
    says: [],
    saidBefore: WHAT_THE_EVIL_TEXTS_SAID,
  },
  {
    text: "the rulebook's Evil section",
    seen: theEntriesOfItsCreedsSection(BOOKS, 'Evil').join(' '),
    says: [],
    saidBefore: WHAT_THE_EVIL_TEXTS_SAID,
  },
  {
    text: "the intro's Evil row",
    seen: theIntrosTable(BOOKS)
      .filter((cells) => (cells[0] ?? '').includes('<strong>Evil</strong>'))
      .map((cells) => asAReaderSeesIt(cells.join(' ')))
      .join(' '),
    says: [],
    saidBefore: ["; plunder 50% of a conquered province's tax", 'plunders 50%', 'Enslave'],
  },
  {
    text: "the report's Pagan summary",
    seen: asAReaderSeesThePagesText(TEXTS.theReportsSummaries['Pagan'] ?? ''),
    says: [
      "the Wild Hunt binds two of the creatures of a wild province (the site's own, or one beside it you name) to your host as Veterans until the end of the following turn",
    ],
    saidBefore: ["binds a province's creatures", "binds two of the province's creatures"],
  },
  {
    text: "the join form's Pagan description",
    seen: THE_JOIN_FORMS_PAGAN.length === 1 ? asAReaderSeesThePagesText(THE_JOIN_FORMS_PAGAN[0] ?? '') : '',
    says: ["the Wild Hunt binds two of the beasts of a wild province (the site's own, or one beside it)"],
    saidBefore: ["binds that province's beasts", "binds two of that province's beasts"],
  },
] as const)('$text says what the turn does (R-136)', ({ text, seen, says, saidBefore }) => {
  expect(seen, `${text} is found once`).not.toBe('');
  for (const words of says) expect(seen, `${text} says "${words}"`).toContain(words);
  for (const words of saidBefore) expect(seen, `${text} no longer says "${words}"`).not.toContain(words);
});

/** Each alignment ability's row always on, by its slug (the orders, above). */
const ABILITIES: readonly (readonly [slug: string, row: AnAlignmentAbility])[] = Object.entries(
  ALIGNMENT_ABILITIES,
).filter(([, row]) => row.howItIsUsed === 'always on');

/** The rulebook's table of income, as a reader sees it. */
const theIncomeTable = (b: TheBooks): string => asAReaderSeesIt(thePartOf(b.rulebook, '<h3>Income</h3>', '</table>'));
/** A creed's row of the rulebook's orders table, as a reader sees it. */
const theOrdersTableRowOf = (b: TheBooks, creed: string): string =>
  theOrdersTable(b)
    .filter((cells) => asAReaderSeesIt(cells[0] ?? '').endsWith(` ${creed}`))
    .map((cells) => asAReaderSeesIt(cells.join(' ')))
    .join(' ');
/** A creed's row of the intro's table, as a reader sees it. */
const theIntrosRowOf = (b: TheBooks, creed: string): string =>
  theRowsOf(thePartOf(b.intro, '<h3>The seven alignments</h3>', '</table>'))
    .filter((cells) => (cells[0] ?? '').includes(`<strong>${creed}</strong>`))
    .map((cells) => asAReaderSeesIt(cells.join(' ')))
    .join(' ');

/** What an ability's row breaks in the books and the page's texts: each place one of its numbers isn't in the words its
 *  row gives. */
function whatAnAbilitysRowBreaks(row: AnAlignmentAbility, b: TheBooks, texts: ThePagesTexts): string[] {
  const broken: string[] = [];
  const descriptions = texts.theJoinFormsStrings.filter((s) => s.includes(`**${row.alignment}:**`));
  const summary = texts.theReportsSummaries[row.alignment];
  for (const [what, n] of Object.entries(row.theNumbers)) {
    if (n.inItsCreedsSection === undefined && n.inTheRulebooksOpeningOnTheAlignments === undefined)
      broken.push(`the rulebook's chapter on the alignments' ${what}: no words for it`);
    const places = [
      ["its creed's section", n.inItsCreedsSection, theEntriesOfItsCreedsSection(b, row.alignment).join(' ')],
      [
        "the rulebook's opening on the alignments",
        n.inTheRulebooksOpeningOnTheAlignments,
        theOpeningOnTheAlignments(b),
      ],
      ["the rulebook's table of income", n.inTheRulebooksIncomeTable, theIncomeTable(b)],
      ["the rulebook's orders table", n.inTheRulebooksOrdersTable, theOrdersTableRowOf(b, row.alignment)],
      ["the intro's table", n.inTheIntrosTable, theIntrosRowOf(b, row.alignment)],
      ["the report's summary", n.inTheReportsSummary, asAReaderSeesThePagesText(summary ?? '')],
      [
        "the join form's description",
        n.inTheJoinForm,
        descriptions.length === 1 ? asAReaderSeesThePagesText(descriptions[0] ?? '') : '',
      ],
    ] as const;
    for (const [place, phrase, seen] of places) {
      if (phrase === undefined) continue;
      const words = phrase.replace('{N}', written(n));
      if (!seen.includes(words)) broken.push(`${place}'s ${what}: "${words}"`);
    }
  }
  return broken;
}

test.for(ABILITIES)("%s: its numbers are in both books and the page's texts as its row says", ([, row]) => {
  expect(whatAnAbilitysRowBreaks(row, BOOKS, TEXTS)).toEqual([]);
});

/** Each creed's own skills, as its rows say (its alignment skill; Neutral's Guilds too): the rows whose least trained
 *  level the opening of the rulebook's chapter states for every creed at once. */
const THE_ROWS_OF_THE_CREEDS_SKILLS = ABILITIES.flatMap(([, row]) =>
  row.theNumbers['theLeastTrainedLevel']?.inTheRulebooksOpeningOnTheAlignments === undefined ? [] : [row],
);
const inAList = (names: readonly string[]): string =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1) ?? ''}`;

/** What the opening says once for many rows, as the rows say it: which creeds lift a skill, which lifts more than one,
 *  how far the skill counts, and whose realm never rolls for zeal. */
function whatTheOpeningMustSayOfTheRows(): string[] {
  const theSkillsOf = new Map<string, string[]>();
  const theLevels = new Set<string>();
  for (const row of THE_ROWS_OF_THE_CREEDS_SKILLS) {
    if (row.howItIsUsed !== 'always on') continue;
    const its = row.theSkillsItRaises ?? (row.theSkillItRaises === undefined ? [] : [row.theSkillItRaises]);
    const named = its.map((skill) => `${skill.charAt(0).toUpperCase()}${skill.slice(1)}`);
    theSkillsOf.set(row.alignment, [...new Set([...(theSkillsOf.get(row.alignment) ?? []), ...named])]);
    const levels = row.theNumbers['theLevelsHigher'];
    if (levels) theLevels.add(written(levels));
  }
  const withNone = KC_ALIGNMENTS.filter((creed) => !theSkillsOf.has(creed));
  const withMore = [...theSkillsOf].filter(([, skills]) => skills.length > 1);
  const whoNeverRoll = ABILITIES.flatMap(([, row]) =>
    row.howItIsUsed === 'always on' && row.itsDiscoveriesAddNoZeal === true ? [row.alignment] : [],
  );
  return [
    `Each creed but ${inAList(withNone)} lifts a skill, named in its section`,
    ...withMore.map(([creed, skills]) => `${creed} lifts ${WORDS[skills.length] ?? ''} (${inAList(skills)})`),
    `the skill counts ${[...theLevels].join(' or ')} level higher, as an item's bonus does`,
    `an ${inAList(whoNeverRoll)} realm never rolls for it`,
  ];
}
const whatTheOpeningLeavesOut = (b: TheBooks): string[] =>
  whatTheOpeningMustSayOfTheRows().filter((words) => !theOpeningOnTheAlignments(b).includes(words));

test('the opening says once, as the rows say, whose creed lifts a skill, how far it counts, and who never rolls for zeal', () => {
  expect(whatTheOpeningMustSayOfTheRows()).toEqual([
    'Each creed but Evil lifts a skill, named in its section',
    'Neutral lifts three (Sage, Spy and Thief)',
    "the skill counts one level higher, as an item's bonus does",
    'an Undead realm never rolls for it',
  ]);
  expect(whatTheOpeningLeavesOut(BOOKS)).toEqual([]);
});

// Planted: each of the opening's statements made wrong in the book alone, and the Trade Pact's price with a figure
// before it; each is found.
test.for([
  ['Each creed but Evil lifts a skill', 'Each creed lifts a skill'],
  ['Neutral lifts three (Sage, Spy and Thief)', 'Neutral lifts two (Spy and Thief)'],
  ["level higher, as an item's bonus does.</li>", 'level higher.</li>'],
  ['an Undead realm never rolls for it', 'an Undead realm rolls for it too'],
] as const)('planted, the opening with "%s" as "%s" is found', ([from, to]) => {
  const start = RULEBOOK.indexOf('<section id="alignments">');
  const theChapter = RULEBOOK.slice(start);
  expect(theChapter).toContain(from);
  const planted = { ...BOOKS, rulebook: RULEBOOK.slice(0, start) + theChapter.replace(from, to) };
  expect(whatTheOpeningLeavesOut(planted)).toHaveLength(1);
});

test('planted, the Trade Pact at 12g for each point of tax, not 2g, is found', () => {
  const planted = RULEBOOK.replace(
    '2g for each point of its tax if no realm',
    '12g for each point of its tax if no realm',
  );
  expect(planted).not.toBe(RULEBOOK);
  expect(whatARowBreaks(THE_ALIGNMENT_ORDERS['trade-pact'], { ...BOOKS, rulebook: planted })).toEqual([
    `its creed's section's thePriceOfAPointOfTaxOfUnclaimedLand: "paid at once: 2g for each point of its tax"`,
  ]);
});

test("the abilities' numbers are the ones the books state today", () => {
  expect(
    Object.fromEntries(
      ABILITIES.map(([slug, row]) => [
        slug,
        Object.fromEntries(Object.entries(row.theNumbers).map(([k, n]) => [k, n.value])),
      ]),
    ),
  ).toEqual({
    'neutral-trade': { theShareOfTheProvincesIncome: 20 },
    'consecrated-ground-tax': { theShareMoreTax: 30 },
    'blessed-levies': { theGrade: 'Veteran' },
    'holy-defence': { theStrengthDefending: 1.5 },
    'smite-the-unholy': { theStrengthAgainstEvil: 1.5, theStrengthAgainstUndead: 1.75 },
    'a-divine-realms-hosts-on-crusade': { theStrengthOnCrusade: 1.5 },
    'hounds-of-god': { theChanceMoreToCatch: 10 },
    'the-last-rites': {},
    'holy-wrath': { theMeleeLevelsHigher: 1, theShareOfHarmMore: 25 },
    'zeal-of-a-divine-realm': { theChanceOfZeal: 0, theStrengthOfZeal: 1.3 },
    'zeal-of-a-good-realm': { theChanceOfZeal: 0 },
    'zeal-of-a-druidic-realm': { theChanceOfZeal: 0 },
    'zeal-of-a-neutral-realm': { theChanceOfZeal: 0 },
    'zeal-of-a-pagan-realm': { theChanceOfZeal: 0 },
    'zeal-of-an-evil-realm': { theChanceOfZeal: 0 },
    'zeal-of-an-undead-realm': { theChanceOfZeal: 0 },
    'savage-fury': { theStrengthAttacking: 1.5, theStrengthDefending: 1.25 },
    'dominion-of-the-pits': { theStrengthInMonsterCountry: 1.5 },
    'tribute-of-fear': { theGoldEachProvincePays: 1 },
    'casting-down-the-altars': {},
    'the-beast-masters-of-an-evil-realm': { theMoreBeastsAHeroLeads: 2 },
    'the-dead-fear-nothing': {
      theStrengthOfASkeletalCompany: 1.5,
      theShareOfABlightedProvince: 0.05,
      theMostStrength: 2,
    },
    'grave-goods': { theGoldOfABlightedProvince: 5 },
    lichdom: { theTurnsUntilTheRise: 1, theShareOfHealthHeRisesWith: 0.5 },
    'the-soul-is-taken': {},
    'the-fallen-rise-undead': {},
    desecrate: {},
    'shield-of-the-realm': {
      theShareOfTheWagePaid: 0.5,
      theLeastWage: 1,
      theStrengthDefending: 1.5,
      theProvincesADefendRidesOut: 2,
    },
    'good-alignment-skill': { theLevelsHigher: 1, theLeastTrainedLevel: 1 },
    'divine-alignment-skill': { theLevelsHigher: 1, theLeastTrainedLevel: 1 },
    'undead-alignment-skill': { theLevelsHigher: 1, theLeastTrainedLevel: 1 },
    'pagan-alignment-skill': { theLevelsHigher: 1, theLeastTrainedLevel: 1 },
    'neutral-alignment-skill': { theLevelsHigher: 1, theLeastTrainedLevel: 1 },
    guilds: { theLevelsHigher: 1, theLeastTrainedLevel: 1, theFactorOfARise: 2 },
    'open-ranks': { theStrengthOfAHumanoidCompany: 1.2 },
    'druidic-alignment-skill': { theLevelsHigher: 1, theLeastTrainedLevel: 1 },
    'beast-friend': { theMoreBeastsAHeroLeads: 2 },
    'the-wood-provides': {},
    'healers-fees': { theDruidLevelsOfAGoldPiece: 2 },
    'green-healing': { theShareOfHisMostHpItHeals: 0.5 },
    'the-rite-of-awakening': { thePrice: 5, theGoldAWokenSitePays: 3 },
    'the-rite-of-supplanting': { thePrice: 5 },
    'the-rite-of-the-ley': {},
    'the-ancestors-watch': {},
    'favour-of-the-old-gods': { theShareAPointOfFavourAdds: 10 },
    'ground-of-the-old-gods': { theLeastFactorDefendingItsRitualSite: 1.5 },
    'the-standing-dead': {},
    'the-barrow-dead': { theGravesOfAHumanoidBarrow: 3, theGravesOfAWildBarrow: 1 },
    'barrows-strengthen-the-necromancers': { theLevelsABarrowAdds: 1, theLeastTrainedLevel: 1 },
    'fellowship-of-the-table': {
      theLeastTacticalOfACompanion: 1,
      theLevelsEachCompanionAdds: 1,
      theHitPointsHeIsCarriedOffWith: 1,
      theShareOfHisBestCompanionsMeleeHeAdds: 0.5,
      theFactorOfARestWithACompanion: 2,
      theItemsHeLoses: 1,
    },
    'the-victors-choice': {
      theShareOfTheRecruitPriceMercyCosts: 0.5,
      theCompaniesMercyTakesABattle: 1,
      theGoldOfAParole: 3,
    },
    'home-of-the-wild': { theStrengthInForestAndJungle: 1.5 },
    'the-beasts-are-yours': { theStrengthInCreatureCountry: 1.5 },
    'beast-mastery': {
      theShareALevelUnderADruidicLeader: 40,
      theShareALevelUnderAnyOtherLeader: 20,
      theMostItLifts: 100,
      theLevelDruidIsCountedTo: 9,
    },
    'the-league-hires-best': { theShareOfThePrice: 0.5, theTiersHigher: 1 },
    'deserters-turn-mercenary': {},
    ransom: {
      theGoldForEachSkillLevel: 1,
      theTurnsToPay: 3,
      theShareOfHisCompaniesABeatenCommanderLoses: 0.5,
      theHitPointsACaptiveKeeps: 1,
    },
    'the-bands-come-to-the-league': {},
    condottieri: { theStrengthOfAHiredCompany: 1.5, theStrengthAgainstBeasts: 1.75 },
    'divine-grace': { theTurnsUntilTheReturn: 1, theShareOfHealthTheFallenRiseWith: 0.5 },
    'a-pagan-victors-blood-harvest': { theGoldForEachFoeDestroyed: 2, theChanceACompanyRises: 50 },
    terror: { theTurnsAStackLasts: 3 },
    'war-without-warning-of-an-evil-realm': {},
    'war-without-warning-of-an-undead-realm': {},
    'the-risen-dead-follow-only-the-undead': {},
    'an-undead-hero-is-undead-in-personal-combat': {},
    'a-divine-king-starts-with-white-magic': { theLevelsMore: 1 },
    'a-druidic-king-starts-with-druid': { theLevelsMore: 1 },
    'an-evil-king-starts-with-druid': { theLevelsMore: 1 },
    'a-pagan-king-starts-with-explorer': { theLevelsMore: 1 },
    'an-undead-king-starts-with-necromancy': { theLevelsMore: 1 },
    'an-undead-king-starts-with-a-skeletal-company': { theCompanies: 2 },
    'a-pagan-capital-opens-beside-the-ritual-stones': {},
    'a-druidic-capital-opens-beside-creatures': {},
    'a-druidic-home-is-forest-or-jungle': {},
    'an-evil-capital-opens-beside-monsters': {},
    'a-druidic-wanderer-knows-the-druids-craft': {},
    'one-divine-realm-a-game': {},
    'one-undead-realm-a-game': {},
    'the-vow-of-the-quest': { theLevelsHigher: 2, theShareOfALairsGoldHeKeeps: 0.5 },
    'the-vow-of-the-banner': { theStrengthAttacking: 1.5 },
    'the-vow-of-the-champion': { theLevelsHigher: 2 },
    'the-vow-of-mercy': { theShareOfHisFullHpItHeals: 0.5 },
    'the-vow-of-the-lore': { theLevelsHigher: 1 },
    'loyal-hearts': {},
    'a-good-realm-allies-with-no-evil-or-undead-realm': {},
    'a-good-realm-and-its-ally-share-their-sight-of-a-common-enemy': {},
    'a-good-realm-and-its-ally-defend-each-others-land': {},
    'a-good-realm-and-its-ally-fight-harder-defending-each-others-land': { theStrengthDefendingTheAllysLand: 1.25 },
    'a-good-realm-and-its-ally-exchange-gifts-of-friendship': {
      theGiftOfTheFirstAlliedTurn: 2,
      theRiseEachAlliedTurn: 2,
    },
    'a-good-realm-fights-a-just-war-against-the-realm-that-declared-it': { theStrengthInAJustWar: 1.25 },
  });
});

// Planted: an ability's number changed in its row alone, or in one place alone (the rulebook's creed section, its
// table of income, the intro, the report's summary, the join form); each is found, in the place it was planted.
test("planted, an ability's number in its row alone, or in each place that states it alone, is found", () => {
  const trade = ALIGNMENT_ABILITIES['neutral-trade'];
  const n = trade.theNumbers.theShareOfTheProvincesIncome;
  expect(
    whatAnAbilitysRowBreaks(
      { ...trade, theNumbers: { theShareOfTheProvincesIncome: { ...n, value: 25 } } },
      BOOKS,
      TEXTS,
    ),
  ).toEqual([
    `its creed's section's theShareOfTheProvincesIncome: "Markets: province tax income is +25%"`,
    `the rulebook's table of income's theShareOfTheProvincesIncome: "Neutral: Markets +25% on top of its tax, rounded down"`,
    `the intro's table's theShareOfTheProvincesIncome: "Markets: +25% tax"`,
    `the report's summary's theShareOfTheProvincesIncome: "Markets: province tax income flows 25% richer"`,
    `the join form's description's theShareOfTheProvincesIncome: "Markets: +25% tax from every province"`,
  ]);
  const aBookWith = (from: string, to: string, inTheIntro = false): TheBooks => {
    const page = inTheIntro ? INTRO : RULEBOOK;
    expect(page.split(from)).toHaveLength(2);
    return inTheIntro ? { ...BOOKS, intro: page.replace(from, to) } : { ...BOOKS, rulebook: page.replace(from, to) };
  };
  expect(
    whatAnAbilitysRowBreaks(trade, aBookWith('tax income is <strong>+20%</strong>', 'tax income is +25%'), TEXTS),
  ).toEqual([`its creed's section's theShareOfTheProvincesIncome: "Markets: province tax income is +20%"`]);
  expect(
    whatAnAbilitysRowBreaks(
      trade,
      aBookWith('<strong>+20%</strong> on top of its tax', '+25% on top of its tax'),
      TEXTS,
    ),
  ).toEqual([
    `the rulebook's table of income's theShareOfTheProvincesIncome: "Neutral: Markets +20% on top of its tax, rounded down"`,
  ]);
  expect(whatAnAbilitysRowBreaks(trade, aBookWith('Markets: +20% tax.', 'Markets: +25% tax.', true), TEXTS)).toEqual([
    `the intro's table's theShareOfTheProvincesIncome: "Markets: +20% tax"`,
  ]);
  const summary = TEXTS.theReportsSummaries['Neutral'] ?? '';
  expect(summary.split('flows 20% richer')).toHaveLength(2);
  const aSummary: ThePagesTexts = {
    ...TEXTS,
    theReportsSummaries: { ...TEXTS.theReportsSummaries, Neutral: summary.replace('flows 20%', 'flows 25%') },
  };
  expect(whatAnAbilitysRowBreaks(trade, BOOKS, aSummary)).toEqual([
    `the report's summary's theShareOfTheProvincesIncome: "Markets: province tax income flows 20% richer"`,
  ]);
  expect(TEXTS.theJoinFormsStrings.filter((s) => s.includes('+20% tax from every province'))).toHaveLength(1);
  const aJoinForm: ThePagesTexts = {
    ...TEXTS,
    theJoinFormsStrings: TEXTS.theJoinFormsStrings.map((s) => s.replace('+20% tax from', '+25% tax from')),
  };
  expect(whatAnAbilitysRowBreaks(trade, BOOKS, aJoinForm)).toEqual([
    `the join form's description's theShareOfTheProvincesIncome: "Markets: +20% tax from every province"`,
  ]);
});

// Planted: zeal's strength is written to two decimals from its row (`×1.30`), not with a 0 after the number,
// so a strength of 1.35 in its row alone is found, and one in its row and the books both is not (it reads "×1.35",
// never "×1.350").
test("planted, zeal's strength at 1.35 in its row alone is found, and in its row and the books both is not", () => {
  const zeal = ALIGNMENT_ABILITIES['zeal-of-a-divine-realm'];
  const n = zeal.theNumbers.theStrengthOfZeal;
  const at135 = { ...zeal, theNumbers: { ...zeal.theNumbers, theStrengthOfZeal: { ...n, value: 1.35 } } };
  expect(written(n), 'its strength as the books write it').toBe('×1.30');
  expect(whatAnAbilitysRowBreaks(at135, BOOKS, TEXTS)).toEqual([
    `the rulebook's opening on the alignments's theStrengthOfZeal: "your force fights at ×1.35 for that battle"`,
  ]);
  expect(RULEBOOK.split('fights at <strong>×1.30</strong> for that battle')).toHaveLength(2);
  const theBooksAt135 = {
    ...BOOKS,
    rulebook: RULEBOOK.replace('fights at <strong>×1.30</strong> for that battle', 'fights at ×1.35 for that battle'),
  };
  expect(whatAnAbilitysRowBreaks(at135, theBooksAt135, TEXTS)).toEqual([]);
});

// Planted: the consecrated ground's 30% (Tithes, R-289) changed in its row alone, or in each of the six places alone
// (the rulebook's creed section and orders table, the intro, the report's summary, the join form); each is found where
// planted.
test("planted, the consecrated ground's share in its row alone, or in each place that states it alone, is found", () => {
  const tax = ALIGNMENT_ABILITIES['consecrated-ground-tax'];
  const n = tax.theNumbers.theShareMoreTax;
  expect(
    whatAnAbilitysRowBreaks({ ...tax, theNumbers: { theShareMoreTax: { ...n, value: 40 } } }, BOOKS, TEXTS),
  ).toEqual([
    `its creed's section's theShareMoreTax: "Consecrated ground gives +40% tax"`,
    `the rulebook's orders table's theShareMoreTax: "+40% tax, and the only ground"`,
    `the intro's table's theShareMoreTax: "+40% tax and holy ground"`,
    `the report's summary's theShareMoreTax: "Consecrated ground yields +40% tax"`,
    `the join form's description's theShareMoreTax: "Consecrate provinces: +40% tax"`,
  ]);
  const aBookWith = (from: string, to: string, inTheIntro = false): TheBooks => {
    const page = inTheIntro ? INTRO : RULEBOOK;
    expect(page.split(from)).toHaveLength(2);
    return inTheIntro ? { ...BOOKS, intro: page.replace(from, to) } : { ...BOOKS, rulebook: page.replace(from, to) };
  };
  expect(
    whatAnAbilitysRowBreaks(tax, aBookWith('ground gives <strong>+30% tax</strong>', 'ground gives +40% tax'), TEXTS),
  ).toEqual([`its creed's section's theShareMoreTax: "Consecrated ground gives +30% tax"`]);
  expect(whatAnAbilitysRowBreaks(tax, aBookWith('+30% tax, and the only', '+40% tax, and the only'), TEXTS)).toEqual([
    `the rulebook's orders table's theShareMoreTax: "+30% tax, and the only ground"`,
  ]);
  expect(
    whatAnAbilitysRowBreaks(tax, aBookWith('+30% tax and holy ground', '+40% tax and holy ground', true), TEXTS),
  ).toEqual([`the intro's table's theShareMoreTax: "+30% tax and holy ground"`]);
  const summary = TEXTS.theReportsSummaries['Divine'] ?? '';
  expect(summary.split('yields +30% tax')).toHaveLength(2);
  const aSummary: ThePagesTexts = {
    ...TEXTS,
    theReportsSummaries: {
      ...TEXTS.theReportsSummaries,
      Divine: summary.replace('yields +30% tax', 'yields +40% tax'),
    },
  };
  expect(whatAnAbilitysRowBreaks(tax, BOOKS, aSummary)).toEqual([
    `the report's summary's theShareMoreTax: "Consecrated ground yields +30% tax"`,
  ]);
  expect(TEXTS.theJoinFormsStrings.filter((s) => s.includes('provinces: +30% tax'))).toHaveLength(1);
  const aJoinForm: ThePagesTexts = {
    ...TEXTS,
    theJoinFormsStrings: TEXTS.theJoinFormsStrings.map((s) => s.replace('provinces: +30% tax', 'provinces: +40% tax')),
  };
  expect(whatAnAbilitysRowBreaks(tax, BOOKS, aJoinForm)).toEqual([
    `the join form's description's theShareMoreTax: "Consecrate provinces: +30% tax"`,
  ]);
});

// The alignments' ladder: its rungs in the books' order, and each of its numbers in the words it gives.
/** Each number of the ladder, by what it is (a rung's mercy by its alignment). */
const theLaddersNumbers = (
  ladder: TheLadderOfTheAlignments,
): (readonly [what: string, n: ANumberOfTheLadder, creed?: string])[] => [
  ...Object.entries(ladder.theNumbers),
  ...ladder.theRungs.map(
    (rung) => [`${rung.alignment}'s mercy`, rung.theChanceAFoeSparesAPlea, rung.alignment] as const,
  ),
];
/** What the ladder breaks in the rulebook: each place one of its numbers isn't in the words it gives. */
function whatTheLadderBreaks(ladder: TheLadderOfTheAlignments, b: TheBooks): string[] {
  const broken: string[] = [];
  const paragraphs = [
    ['the opening on the alignments', '<section id="alignments">', '<h3>✨ Divine</h3>'],
    ['the paragraph on hiring', '<p>When you <strong>hire a wandering hero</strong>', '</p>'],
    ["the Cowardly's entry", '<li><strong>Cowardly — Opening Shot &amp; Beg for Mercy.</strong>', '</li>'],
  ] as const;
  const [onTheAlignments, onHiring, onTheCowardly] = paragraphs.map(([, from, to]) =>
    asAReaderSeesIt(thePartOf(b.rulebook, from, to)),
  );
  for (const [what, n, creed] of theLaddersNumbers(ladder)) {
    const places = [
      [paragraphs[0][0], n.inTheRulebooksOpeningOnTheAlignments, onTheAlignments],
      [paragraphs[1][0], n.inTheRulebooksParagraphOnHiring, onHiring],
      [paragraphs[2][0], n.inTheRulebooksEntryOnTheCowardly, onTheCowardly],
      ["its creed's section", n.inItsCreedsSection, creed ? theEntriesOfItsCreedsSection(b, creed).join(' ') : ''],
    ] as const;
    for (const [place, phrase, seen] of places) {
      if (phrase === undefined) continue;
      const words = phrase.replace('{N}', written(n));
      if (!(seen ?? '').includes(words)) broken.push(`${place}'s ${what}: "${words}"`);
    }
  }
  return broken;
}

test("the ladder's rungs are the seven alignments, in the order both books list them", () => {
  const order = THE_LADDER_OF_THE_ALIGNMENTS.theRungs.map((rung) => rung.alignment);
  expect(order).toEqual(['Divine', 'Good', 'Druidic', 'Neutral', 'Pagan', 'Evil', 'Undead']);
  expect(order, "the content's list of the alignments, in its order").toEqual([...KC_ALIGNMENTS]);
  for (const book of [RULEBOOK, INTRO]) expect(asAReaderSeesIt(book)).toContain(order.join(', '));
});

test("the ladder's numbers are in the rulebook as it says, and are the ones the books state today", () => {
  expect(whatTheLadderBreaks(THE_LADDER_OF_THE_ALIGNMENTS, BOOKS)).toEqual([]);
  expect(Object.fromEntries(theLaddersNumbers(THE_LADDER_OF_THE_ALIGNMENTS).map(([k, n]) => [k, n.value]))).toEqual({
    theWageOfAHeroAtNoDistance: 2,
    theStepsForEachGoldMore: 2,
    theStepsOfTheGulf: 6,
    theStepsAKingsHeroesAreDealtWithin: 1,
    "Divine's mercy": 75,
    "Good's mercy": 75,
    "Druidic's mercy": 75,
    "Neutral's mercy": 50,
    "Pagan's mercy": 50,
    "Evil's mercy": 20,
    "Undead's mercy": 20,
  });
  expect(
    THE_LADDER_OF_THE_ALIGNMENTS.theRungs.filter((rung) => rung.aFoesRefusalIsLaughter).map((r) => r.alignment),
  ).toEqual(['Evil', 'Undead']);
});

// Planted: a number of the ladder changed in the table alone, or in the rulebook alone; each is found where planted.
test('planted, a number of the ladder in the table alone, or in the rulebook alone, is found', () => {
  const ladder = THE_LADDER_OF_THE_ALIGNMENTS;
  const { theNumbers, theRungs } = ladder;
  expect(
    whatTheLadderBreaks(
      {
        ...ladder,
        theNumbers: {
          ...theNumbers,
          theWageOfAHeroAtNoDistance: { ...theNumbers.theWageOfAHeroAtNoDistance, value: 3 },
          theStepsOfTheGulf: { ...theNumbers.theStepsOfTheGulf, value: 5 },
        },
        theRungs: theRungs.map((rung) =>
          rung.alignment === 'Evil'
            ? { ...rung, theChanceAFoeSparesAPlea: { ...rung.theChanceAFoeSparesAPlea, value: 25 } }
            : rung,
        ),
      },
      BOOKS,
    ),
  ).toEqual([
    `the opening on the alignments's theWageOfAHeroAtNoDistance: "a wandering hero costs 3g/turn"`,
    `the paragraph on hiring's theWageOfAHeroAtNoDistance: "3g for a close match"`,
    `the opening on the alignments's theStepsOfTheGulf: "across the full gulf of five steps"`,
    `the Cowardly's entry's Evil's mercy: "25% by Evil or Undead"`,
    `its creed's section's Evil's mercy: "A felled Cowardly enemy begging your mercy is spared only 25% of the time"`,
  ]);
  const aBookWith = (from: string, to: string): TheBooks => {
    expect(RULEBOOK.split(from)).toHaveLength(2);
    return { ...BOOKS, rulebook: RULEBOOK.replace(from, to) };
  };
  expect(whatTheLadderBreaks(ladder, aBookWith('mercy is spared <strong>75%</strong>', 'mercy is spared 70%'))).toEqual(
    [`its creed's section's Good's mercy: "A felled Cowardly enemy who begs your mercy is spared 75% of the time"`],
  );
  expect(whatTheLadderBreaks(ladder, aBookWith('+1g for every two steps', '+1g for every three steps'))).toEqual([
    `the opening on the alignments's theStepsForEachGoldMore: "+1g for every two steps between your alignment and theirs"`,
  ]);
  expect(
    whatTheLadderBreaks(ladder, aBookWith('life: spared <strong>75%</strong>', 'life: spared <strong>70%</strong>')),
  ).toEqual([
    `the Cowardly's entry's Divine's mercy: "spared 75% of the time by a Good, Divine or Druidic foe"`,
    `the Cowardly's entry's Good's mercy: "spared 75% of the time by a Good, Divine or Druidic foe"`,
    `the Cowardly's entry's Druidic's mercy: "spared 75% of the time by a Good, Divine or Druidic foe"`,
  ]);
});

// The wages worked out from the ladder: the books state, besides the ladder's own numbers, figures worked out
// from them, and each is worked out here from the table and read where it stands. A hero `steps` rungs from his hirer
// asks the wage at no distance, and a gold more for each `theStepsForEachGoldMore`, and refuses at the full gulf.
/** A wandering hero's wage, worked out from the ladder, for a hirer and a hero that many steps apart; none at the gulf. */
const theWageAtSteps = (ladder: TheLadderOfTheAlignments, steps: number): number | null => {
  const { theWageOfAHeroAtNoDistance, theStepsForEachGoldMore, theStepsOfTheGulf } = ladder.theNumbers;
  return steps >= theStepsOfTheGulf.value
    ? null
    : theWageOfAHeroAtNoDistance.value + Math.floor(steps / theStepsForEachGoldMore.value);
};
/** The wages a realm of `creed` pays the heroes of the rungs within `within` steps of its own who serve it. */
const theWagesACreedPays = (ladder: TheLadderOfTheAlignments, creed: string, within = Infinity): number[] => {
  const at = ladder.theRungs.findIndex((rung) => rung.alignment === creed);
  return ladder.theRungs.flatMap((_, i) => {
    const wage = Math.abs(i - at) <= within ? theWageAtSteps(ladder, Math.abs(i - at)) : null;
    return wage === null ? [] : [wage];
  });
};
/** The wages in "(so 2g at 0–1 steps, 3g at 2–3, 4g at 4–5)": each wage with the steps that ask it, up to the gulf. */
function theWagesByTheirSteps(ladder: TheLadderOfTheAlignments): string {
  const groups: { wage: number; from: number; to: number }[] = [];
  for (let steps = 0; theWageAtSteps(ladder, steps) !== null; steps++) {
    const wage = theWageAtSteps(ladder, steps) ?? 0;
    const last = groups.at(-1);
    if (last?.wage === wage) last.to = steps;
    else groups.push({ wage, from: steps, to: steps });
  }
  const theSteps = (g: { from: number; to: number }) =>
    g.from === g.to ? String(g.from) : `${String(g.from)}\u2013${String(g.to)}`;
  return `(so ${groups.map((g, i) => `${String(g.wage)}g at ${theSteps(g)}${i === 0 ? ' steps' : ''}`).join(', ')})`;
}
/** How each creed's "Hiring:" entry in the rulebook words its wages (the Neutral's wage is in the join form): by the
 *  dearest heroes who serve it ("dark heroes cost up to 4g/turn"), or by most heroes, those of the rungs within half
 *  the gulf ("most heroes 2–3g/turn"). The words are the books'; the figures are worked out from the ladder. */
const HOW_EACH_CREEDS_HIRING_ENTRY_WORDS_ITS_WAGES = {
  Divine: 'by the dearest',
  Good: 'by most heroes',
  Druidic: 'by most heroes',
  Pagan: 'by most heroes',
  Evil: 'by the dearest',
  Undead: 'by the dearest',
} as const;
type ACreedWithAHiringEntry = keyof typeof HOW_EACH_CREEDS_HIRING_ENTRY_WORDS_ITS_WAGES;
/** The creeds whose section in the rulebook has a "Hiring:" entry. */
const THE_CREEDS_WITH_A_HIRING_ENTRY = Object.keys(
  HOW_EACH_CREEDS_HIRING_ENTRY_WORDS_ITS_WAGES,
) as readonly ACreedWithAHiringEntry[];
/** What a creed's "Hiring:" entry says of its wages, worked out from the ladder: "cost up to 4g/turn", or "2–3g/turn". */
function whatACreedsHiringSays(ladder: TheLadderOfTheAlignments, creed: ACreedWithAHiringEntry): string {
  const all = theWagesACreedPays(ladder, creed);
  const most = theWagesACreedPays(ladder, creed, Math.floor(ladder.theNumbers.theStepsOfTheGulf.value / 2));
  return HOW_EACH_CREEDS_HIRING_ENTRY_WORDS_ITS_WAGES[creed] === 'by the dearest'
    ? `cost up to ${String(Math.max(...all))}g/turn`
    : `${String(Math.min(...most))}\u2013${String(Math.max(...most))}g/turn`;
}
/** The steps a hero's wage stays at no distance's: the order form's "kindred outlook — base rate". */
const theStepsAtTheBaseWage = (ladder: TheLadderOfTheAlignments) => ladder.theNumbers.theStepsForEachGoldMore.value - 1;
const THE_ORDER_FORMS_TARGETS = fs.readFileSync(path.join(ROOT, 'src', 'ui', 'player', 'order-targets.ts'), 'utf8');

/** What the worked-out wages break: each place a figure worked out from the ladder isn't in the words it stands in. */
function whatTheWorkedOutWagesBreak(
  ladder: TheLadderOfTheAlignments,
  b: TheBooks,
  texts: ThePagesTexts,
  theOrderForm: string,
): string[] {
  const broken: string[] = [];
  const onTheAlignments = theOpeningOnTheAlignments(b);
  const bySteps = theWagesByTheirSteps(ladder);
  if (!onTheAlignments.includes(bySteps)) broken.push(`the opening on the alignments: "${bySteps}"`);
  for (const creed of THE_CREEDS_WITH_A_HIRING_ENTRY) {
    const says = whatACreedsHiringSays(ladder, creed);
    const hiring = theEntriesOfItsCreedsSection(b, creed).filter((entry) => entry.startsWith('Hiring:'));
    if (hiring.length !== 1 || !(hiring[0] ?? '').includes(says)) broken.push(`${creed}'s Hiring entry: "${says}"`);
  }
  const neutral = theWagesACreedPays(ladder, 'Neutral');
  const neutralSays = `${String(Math.min(...neutral))}\u2013${String(Math.max(...neutral))}g whatever their alignment`;
  const descriptions = texts.theJoinFormsStrings.filter((s) => s.includes('**Neutral:**'));
  if (descriptions.length !== 1 || !asAReaderSeesThePagesText(descriptions[0] ?? '').includes(neutralSays))
    broken.push(`the join form's Neutral description: "${neutralSays}"`);
  const kindred = `d <= ${String(theStepsAtTheBaseWage(ladder))} ? '(kindred outlook'`;
  if (!theOrderForm.includes(kindred)) broken.push(`the order form's hire list: ${kindred}`);
  return broken;
}

test('the wages worked out from the ladder are in the rulebook, the join form and the order form', () => {
  expect(whatTheWorkedOutWagesBreak(THE_LADDER_OF_THE_ALIGNMENTS, BOOKS, TEXTS, THE_ORDER_FORMS_TARGETS)).toEqual([]);
  expect(theWagesByTheirSteps(THE_LADDER_OF_THE_ALIGNMENTS)).toBe(
    '(so 2g at 0\u20131 steps, 3g at 2\u20133, 4g at 4\u20135)',
  );
  expect(
    THE_CREEDS_WITH_A_HIRING_ENTRY.map((creed) => whatACreedsHiringSays(THE_LADDER_OF_THE_ALIGNMENTS, creed)),
  ).toEqual([
    'cost up to 4g/turn',
    '2\u20133g/turn',
    '2\u20133g/turn',
    '2\u20133g/turn',
    'cost up to 4g/turn',
    'cost up to 4g/turn',
  ]);
});

// Planted: the ladder's wage or its steps changed in the table alone; each worked-out figure is found where it stands.
test('planted, the wage or the steps for each gold more in the ladder alone, the worked-out wages are found', () => {
  const ladder = THE_LADDER_OF_THE_ALIGNMENTS;
  const { theNumbers } = ladder;
  const withTheWageAt3 = {
    ...ladder,
    theNumbers: { ...theNumbers, theWageOfAHeroAtNoDistance: { ...theNumbers.theWageOfAHeroAtNoDistance, value: 3 } },
  };
  expect(whatTheWorkedOutWagesBreak(withTheWageAt3, BOOKS, TEXTS, THE_ORDER_FORMS_TARGETS)).toEqual([
    'the opening on the alignments: "(so 3g at 0\u20131 steps, 4g at 2\u20133, 5g at 4\u20135)"',
    `Divine's Hiring entry: "cost up to 5g/turn"`,
    `Good's Hiring entry: "3\u20134g/turn"`,
    `Druidic's Hiring entry: "3\u20134g/turn"`,
    `Pagan's Hiring entry: "3\u20134g/turn"`,
    `Evil's Hiring entry: "cost up to 5g/turn"`,
    `Undead's Hiring entry: "cost up to 5g/turn"`,
    `the join form's Neutral description: "3\u20134g whatever their alignment"`,
  ]);
  const withThreeStepsAGold = {
    ...ladder,
    theNumbers: { ...theNumbers, theStepsForEachGoldMore: { ...theNumbers.theStepsForEachGoldMore, value: 3 } },
  };
  expect(whatTheWorkedOutWagesBreak(withThreeStepsAGold, BOOKS, TEXTS, THE_ORDER_FORMS_TARGETS)).toEqual([
    'the opening on the alignments: "(so 2g at 0\u20132 steps, 3g at 3\u20135)"',
    `Divine's Hiring entry: "cost up to 3g/turn"`,
    `Evil's Hiring entry: "cost up to 3g/turn"`,
    `Undead's Hiring entry: "cost up to 3g/turn"`,
    `the order form's hire list: d <= 2 ? '(kindred outlook'`,
  ]);
});
