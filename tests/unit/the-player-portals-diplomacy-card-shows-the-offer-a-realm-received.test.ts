// 2026-10-08 (a maintainer's item 3c; R-078): the player portal's Diplomacy card shows the offer a realm received last
// turn: "offered an alliance" or "offered peace", and no badge where nothing was offered. What the report carries for
// the card is scenario/an-overture-from-a-stranger-counts-as-meeting-and-no-impossible-alliance-is-offered.test.ts.
//
// Level 1 (unit): the card's own function (_renderDiplomacyInto, src/ui/player/map-symbols.ts) called on a hand-made
// report, writing into an element of an empty jsdom document.
import { beforeAll, expect, test } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootJsdom } from '../lib/boot.ts';
import { _renderDiplomacyInto } from '../../src/ui/player/map-symbols.ts';

let page: Document;
beforeAll(() => {
  const { window } = bootJsdom('<!doctype html><html><body></body></html>');
  page = window['document'] as Document;
  Object.assign(globalThis, { document: page, diploChoices: {} });
});

test('the Diplomacy card shows an offer of alliance or of peace, and no badge where nothing was offered', () => {
  const el = page.createElement('div');
  _renderDiplomacyInto(
    el,
    {
      kingdom: { alignment: 'Good' },
      diplomacy: {
        alliancesAllowed: true,
        known: [
          {
            index: 0,
            name: 'Realm Offering',
            color: '#900',
            alignment: 'Good',
            relation: 'neutral',
            offeredUs: 'alliance',
          },
          { index: 2, name: 'Realm At War', color: '#090', alignment: 'Evil', relation: 'enemy', offeredUs: 'peace' },
          { index: 3, name: 'Realm Silent', color: '#009', alignment: 'Neutral', relation: 'neutral' },
        ],
      },
    },
    true,
  );
  const html = el.innerHTML;
  const block = (name: string) => {
    const i = html.indexOf(name);
    const j = html.indexOf('</div></div>', i);
    return html.slice(i, j < 0 ? html.length : j);
  };
  expect(block('Realm Offering'), '(c) the card shows "offered an alliance"').toMatch(/offered an alliance/i);
  expect(block('Realm At War'), '(c) the card shows "offered peace"').toMatch(/offered peace/i);
  expect(block('Realm Silent'), '(c) no badge where nothing was offered').not.toMatch(/offered/i);
});
