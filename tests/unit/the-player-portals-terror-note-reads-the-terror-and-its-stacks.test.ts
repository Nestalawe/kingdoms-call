// 2026-10-12 (a maintainer's batch, item 23; R-102): the player portal's Terror note (terrorNoteP) writes an Evil
// realm's reading of a province ("💀 Terror 20% — 2 stacks, your own …"), and nothing where no Terror grips it. What
// the turn data carries is tests/unit/an-evil-realms-report-reads-the-terror-gripping-each-province.test.ts; that the
// map popup and the Your Provinces list write the note is
// static/the-player-portals-map-popup-and-provinces-list-write-the-terror-note.test.ts.
//
// Level 1 (unit): terrorNoteP (src/ui/player/map-symbols.ts) called on plain values, its words parsed by an empty jsdom
// document (an inert <template>), not by a pattern.
import { beforeAll, expect, test } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootJsdom } from '../lib/boot.ts';
import { terrorNoteP } from '../../src/ui/player/map-symbols.ts';

let page: Document;
beforeAll(() => {
  const { window } = bootJsdom('<!doctype html><html><body></body></html>');
  page = window['document'] as Document;
});

test("the Terror note reads the Terror and its stacks, says when it is the realm's own, and is empty with none", () => {
  const box = page.createElement('template');
  box.innerHTML = String(terrorNoteP({ terror: { pct: 20, stacks: 2, byYou: true } }));
  const t = box.content.textContent;
  expect(t, 'the note reads the Terror').toMatch(/💀 Terror 20%/);
  expect(t, '…and its stacks').toMatch(/2 stacks/);
  expect(t, "…and says when it is the realm's own").toMatch(/your own/i);
  expect([terrorNoteP({}), terrorNoteP({ terror: null })], 'no Terror, no note').toEqual(['', '']);
});
