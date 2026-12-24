// An empty deadline reads "—" on the player page, as it does on the GM page (KD-148, the maintainers' answer): both
// pages write a turn's deadline by the one function in src/ui/shared/a-turns-deadline-in-the-readers-own-time.ts (the
// GM's turn-mode panel and watcher, the player's game card). A deadline that is there reads its day, date and time in
// the reader's own form.
// Level 1 (unit): the shared function is a plain function of the value handed it, and imports in Node; a page test
// would boot a whole portal to reach a card that never shows an empty deadline.
import { expect, test } from 'vitest';
import { fmtDeadline } from '../../src/ui/shared/a-turns-deadline-in-the-readers-own-time.ts';

test.for([
  ['empty words', ''],
  ['null', null],
  ['nothing', undefined],
  ['0', 0],
] as const)('a deadline of %s reads "—"', ([, none]) => {
  expect(fmtDeadline(none)).toBe('—');
});
test('a deadline that is there reads its day, date and time', () => {
  const at = '2026-12-24T20:00:00.000Z';
  const opts = { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' } as const;
  expect(fmtDeadline(at)).toBe(new Date(at).toLocaleString(undefined, opts));
});
