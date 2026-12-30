// A failed practice makes the hero's next practice of the same skill this turn ×1.2 likelier, and no other skill's
// (R-572). Research has Perseverance, as Practice has: every Research order that fails makes the same
// hero's next Research this turn ×1.2 likelier, cumulatively; a discovery resets it, and each turn starts afresh. The
// rulebook and the player portal's order form say so. The engine's part (five Research orders with the rolls fixed) is
// unit/research-and-practice-orders-called-directly.test.ts.
//
// Level 0 (static): the rulebook as built (site/), and the player portal's words from src/ by their syntax tree
// (tests/lib/source.ts); nothing runs.
import { expect, test } from 'vitest';
import { readPage } from '../lib/boot.ts';
import { pageText } from '../lib/source.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

test(
  'the rulebook and the order form say a failed practice helps only the same skill (R-572)',
  timeLimitForTheWork({ everyFileReads: 1 }),
  () => {
    expect(readPage('kingdoms-call-rules.html')).toContain(
      "Each practice of a skill that fails multiplies that character's next practice of the <strong>same skill</strong> this turn by <strong>×1.2</strong>",
    );
    expect(pageText('kingdoms-call-player-portal.html')).toContain(
      'Each failure this turn makes the next attempt at the same skill likelier.',
    );
  },
);

test('the rulebook gives Research the same Perseverance', () => {
  const rules = readPage('kingdoms-call-rules.html');
  expect(
    /Research[^<]*<\/strong>[\s\S]{0,600}Perseverance[\s\S]{0,200}×1\.2/.test(rules) ||
      rules.includes('Perseverance applies to Research too'),
  ).toBe(true);
});

test("the order form's Research note says so", timeLimitForTheWork({ everyFileReads: 1 }), () => {
  expect(pageText('kingdoms-call-player-portal.html')).toContain(
    "Each failed Research this turn makes the hero's next one ×1.2 likelier",
  );
});
