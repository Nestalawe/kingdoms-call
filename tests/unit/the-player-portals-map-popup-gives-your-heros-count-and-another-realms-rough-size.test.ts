// 2026-10-15 (a maintainer's D1; R-110): the player portal's map popup gives your own hero's exact count of companies
// and another realm's hero's rough size (the report sends no exact count for him: what each realm's turn data says is
// tests/unit/another-realms-hero-beside-yours-is-always-seen-by-name-realm-and-rough-size-only.test.ts).
//
// Level 1 (unit): popupKnownChars (src/ui/player/map-symbols.ts) called on plain values, its words parsed by an empty jsdom
// document (an inert <template>), not by a pattern.
import { beforeAll, expect, test } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootJsdom } from '../lib/boot.ts';
import { popupKnownChars } from '../../src/ui/player/map-symbols.ts';

let page: Document;
beforeAll(() => {
  const { window } = bootJsdom('<!doctype html><html><body></body></html>');
  page = window['document'] as Document;
});

test("the map popup gives your own hero's exact count and another realm's hero's rough size", () => {
  const box = page.createElement('template');
  box.innerHTML = String(
    popupKnownChars(
      {
        id: 1,
        characters: [
          { id: 1, name: 'Own Hero', isOwn: true, armyCount: 3 },
          { id: 2, name: 'Their Hero', isOwn: false, ownerName: 'Red Realm', armyBand: 'a modest band' },
        ],
      },
      [],
    ),
  );
  const t = box.content.textContent;
  expect(t, "the popup gives your own hero's exact count").toMatch(/Own Hero \(3 units\)/);
  expect(t, "…and another realm's hero's rough size").toMatch(/Their Hero of Red Realm \(a modest band\)/);
});
