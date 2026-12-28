// The books say an Undead realm gets an extra 5g from each blighted province, so 6g in all (R-527): Grave Goods'
// 5g is paid beside the 1g tax blighted land pays, and both rulebooks, the report's creed summary and the join form say
// "an extra" and give the total, so no reader takes the 5g for the whole of what the province pays. The figures are
// the rows' own (Grave Goods' gold, Blight the Land's tax), so a changed row turns the words red.
//
// Level 0 (static): the books' words, read, not run (the rulebooks as built, the player portal's strings from src/ by
// their syntax tree: tests/lib/source.ts). The gold itself is checked by
// tests/unit/grave-goods-pay-an-undead-realm-for-its-blighted-land-and-lift-its-fearless-dead.test.ts.
import { expect, test } from 'vitest';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { readPage } from '../lib/boot.ts';
import { pageStrings } from '../lib/source.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const theExtra = ALIGNMENT_ABILITIES['grave-goods'].theNumbers.theGoldOfABlightedProvince.value;
const theTax = ALIGNMENT_ABILITIES['blight-the-land'].theNumbers.theTaxOfBlightedLand.value;
const inAll = `${String(theExtra + theTax)}g in all`;

test('both rulebooks say the 5g is extra, beside the 1 tax, and give the 6g in all', () => {
  const rules = readPage('kingdoms-call-rules.html');
  const intro = readPage('kingdoms-call-rules-intro.html');
  expect({
    theUndeadEntry: rules.includes(
      `each Early Winter, each blighted province you hold pays you an extra <strong>${String(theExtra)}g</strong>, beside its ${String(theTax)} tax: <strong>${inAll}</strong>`,
    ),
    theIncomeTable: rules.includes(
      `<td><strong>Undead</strong>: Grave Goods</td><td>An extra ${String(theExtra)}g from each blighted province it holds, beside its ${String(theTax)} tax (${inAll}).</td>`,
    ),
    theIntroductionsTable: intro.includes(
      `it pays ${String(theTax)} tax and raises no living companies, but each blighted province pays you an extra ${String(theExtra)}g a turn (${inAll})`,
    ),
  }).toEqual({ theUndeadEntry: true, theIncomeTable: true, theIntroductionsTable: true });
});

test("the player portal's two Undead blurbs say the same", timeLimitForTheWork({ everyFileReads: 1 }), () => {
  const portal = pageStrings('kingdoms-call-player-portal.html').join('\n');
  expect({
    theReportsSummary: portal.includes(
      `each blighted province you hold pays you an extra ${String(theExtra)}g, beside its ${String(theTax)} tax (${inAll})`,
    ),
    theJoinForm: portal.includes(`each blighted province pays you an extra ${String(theExtra)}g a turn (${inAll})`),
  }).toEqual({ theReportsSummary: true, theJoinForm: true });
});
