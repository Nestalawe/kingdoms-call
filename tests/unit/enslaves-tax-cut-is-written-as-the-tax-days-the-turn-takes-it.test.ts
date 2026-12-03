// Enslave's tax cut is written as the tax days the turn takes it (R-176): a province an Evil hero takes with Enslave
// pays 1g less tax on the turn of the conquest and on the next 3, and every text says "this turn and the next 3": the
// order form's choice, the turn's line, the report's Evil summary and bonus line, the join form's Evil description,
// and the rulebook's Evil section and orders table. The count is read from the code the turn runs, not written here:
// the conquest is staged and resolved by applyEvilConquest (the mark it lays), and each turn from the conquest's on is
// asked theEnslavedProvinceStillPaysLess (what the Early Winter tax asks), so a change to the number or to the turns
// the tax reads turns this red until the words follow. No text may say the old "for 3 turns", "for three turns" or
// "for a few turns".
// Level 1 (unit): the conquest is a plain function on a staged province and realm, the dice fixed (kcRng.use), and the
// texts are read as written in src/ (the books whole, the page's strings by their syntax trees: tests/lib/source.ts);
// a static test can't run the conquest, and no game of the balance matrix enslaves a province.
import '../lib/the-whole-engine.ts';
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { createTurnContext, type TurnContext } from '../../src/engine/turn/context.ts';
import { applyEvilConquest } from '../../src/engine/realms/relations-and-captures.ts';
import { theEnslavedProvinceStillPaysLess } from '../../src/engine/world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { theTurnsLinesInWords } from '../../src/views/prose/the-words-of-each-line.ts';
import { ROOT } from '../../tools/building-the-site/build.ts';
import { entriesOf, stringsOf } from '../lib/source.ts';

type Obj = Record<string, unknown>;

// The GM's log echoes each line on the console: quiet while the test writes lines.
const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

const THE_TURN_OF_THE_CONQUEST = 6;

/** Lord Thorn of Varn takes Wendmeadow with Enslave on turn 6, the dice fixed: the province and the turn's words. */
function theConquest(): { readonly province: Obj; readonly words: string[] } {
  const realm = { name: 'Varn', alignment: 'Evil', gold: 10 };
  const tc = createTurnContext(
    { turn: THE_TURN_OF_THE_CONQUEST, players: [realm], characters: [] },
    [],
    3,
  ) as unknown as TurnContext;
  Object.assign(tc, {
    _logCtx: { charId: null, phase: null },
    _currentPhase: 1,
    _afterPhases: false,
    _tel: { pre: {}, orders: {}, factsInTheTurnsOrder: [] },
  });
  const province: Obj = {
    id: 2,
    name: 'Wendmeadow',
    terrain: 'plain',
    tax: 4,
    race: 'Human',
    armyTypes: ['Free Lances'],
  };
  const was = kcRng.use(() => 0);
  try {
    applyEvilConquest(
      tc,
      { name: 'Thorn', player: 0, encounterPlan: { evilMode: 'enslave' } },
      province as never,
      realm,
    );
  } finally {
    kcRng.use(was);
  }
  return { province, words: theTurnsLinesInWords(tc.turnLog).gmLog.map((l) => l.text ?? '') };
}

/** The turns, from the conquest's on, on which the province pays less tax, as the Early Winter tax asks it. */
function theTaxDaysOfTheCut(province: Obj): number[] {
  const days: number[] = [];
  for (let turn = THE_TURN_OF_THE_CONQUEST; turn < THE_TURN_OF_THE_CONQUEST + 20; turn++)
    if (theEnslavedProvinceStillPaysLess(province, turn)) days.push(turn);
  return days;
}

const RULEBOOK = fs.readFileSync(path.join(ROOT, 'src', 'kingdoms-call-rules.html'), 'utf8');
const ORDERS_FORM = fs.readFileSync(path.join(ROOT, 'src', 'ui', 'player', 'orders-form.ts'), 'utf8');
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
const asAReaderSeesIt = (html: string): string => withoutItsTags(html).split('**').join('').replace(/\s+/g, ' ').trim();
/** The part of a text from the first `from` to the first `to` after it, or nothing. */
function thePartOf(text: string, from: string, to: string): string {
  const start = text.indexOf(from);
  if (start < 0) return '';
  const end = text.indexOf(to, start + from.length);
  return text.slice(start, end < 0 ? undefined : end);
}
const theOnly = (texts: readonly string[]): string => (texts.length === 1 ? asAReaderSeesIt(texts[0] ?? '') : '');

const THE_REPORTS_SUMMARIES = Object.fromEntries(
  entriesOf('ui/player/report.ts', 'ALIGNMENT_SUMMARIES').map((e) => [e.key, e.value]),
);

test("the turn's count: the province pays less on the turn of the conquest and on the next 3 (four tax days)", () => {
  const days = theTaxDaysOfTheCut(theConquest().province);
  expect(days[0], 'the cut starts on the turn of the conquest').toBe(THE_TURN_OF_THE_CONQUEST);
  expect(days, 'the tax days run on without a gap').toEqual(days.map((_, i) => THE_TURN_OF_THE_CONQUEST + i));
  expect(days).toHaveLength(4);
});

test('every text says the cut lasts this turn and the next 3, as the turn counts it (R-176)', () => {
  const conquest = theConquest();
  const theNextTurns = theTaxDaysOfTheCut(conquest.province).length - 1;
  const theWords = `this turn and the next ${String(theNextTurns)}`;
  const texts: readonly (readonly [string, string])[] = [
    ["the order form's Enslave choice", asAReaderSeesIt(thePartOf(ORDERS_FORM, '>Enslave — ', '</option>'))],
    ["the turn's line", theOnly(conquest.words.filter((w) => w.startsWith('⛓ Enslavement:')))],
    ["the report's Evil summary", asAReaderSeesIt(THE_REPORTS_SUMMARIES['Evil'] ?? '')],
    [
      "the report's Evil bonus line",
      theOnly(stringsOf('ui/player/report.ts').filter((s) => s.includes('<strong>Evil bonuses</strong>'))),
    ],
    [
      "the join form's Evil description",
      theOnly(stringsOf('ui/player/briefing-and-submit.ts').filter((s) => s.includes('**Evil:**'))),
    ],
    [
      "the rulebook's Evil section",
      asAReaderSeesIt(thePartOf(thePartOf(RULEBOOK, '<section id="alignments">', '</section>'), ' Evil <span', '<h3>')),
    ],
    [
      "the rulebook's orders table's Evil row",
      asAReaderSeesIt(
        thePartOf(thePartOf(RULEBOOK, "<h4>Your alignment's signature action</h4>", '</table>'), '💀 Evil', '</tr>'),
      ),
    ],
  ];
  for (const [text, seen] of texts) {
    expect(seen, `${text} is found once`).not.toBe('');
    expect(seen, `${text} says "${theWords}"`).toContain(theWords);
    for (const before of ['for 3 turns', 'for three turns', 'for a few turns'])
      expect(seen, `${text} no longer says "${before}"`).not.toContain(before);
  }
});
