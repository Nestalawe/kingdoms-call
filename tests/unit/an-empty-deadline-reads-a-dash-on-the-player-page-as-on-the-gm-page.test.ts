// An empty deadline reads "—" on the player page, as it does on the GM page (KD-148, the maintainers' answer): the
// player page's deadline words (src/ui/player/game-lists.ts) gave nothing for a deadline of none, the GM page's
// (src/ui/gm/turn-mode.ts) "—". A deadline that is there reads the same on both: the day, the date and the time in the
// reader's own form.
// Level 1 (unit): the player page's game lists import in Node once the page's globals are set (its database client is
// never called), and its deadline words are a plain function of the value handed them; a page test would boot the whole
// portal to reach a card that never shows an empty deadline.
import { beforeAll, expect, test } from 'vitest';
import { bootJsdom } from '../lib/boot.ts';

type TheGameLists = typeof import('../../src/ui/player/game-lists.ts');
let lists: TheGameLists;

beforeAll(async () => {
  const { window } = bootJsdom('<!doctype html><html><body></body></html>');
  Object.assign(globalThis, {
    window,
    document: window['document'],
    HTMLElement: window['HTMLElement'],
    HTMLInputElement: window['HTMLInputElement'],
    HTMLSelectElement: window['HTMLSelectElement'],
    KC_CONFIG: { supabaseUrl: 'https://example.org', supabaseKey: 'a-made-up-key' },
    supabase: { createClient: () => ({}) },
  });
  lists = await import('../../src/ui/player/game-lists.ts');
});

test.for([
  ['empty words', ''],
  ['null', null],
  ['nothing', undefined],
  ['0', 0],
] as const)('a deadline of %s reads "—"', ([, none]) => {
  expect(lists.fmtDeadlineP(none)).toBe('—');
});
test('a deadline that is there reads its day, date and time', () => {
  const at = '2026-12-24T20:00:00.000Z';
  const opts = { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' } as const;
  expect(lists.fmtDeadlineP(at)).toBe(new Date(at).toLocaleString(undefined, opts));
});
