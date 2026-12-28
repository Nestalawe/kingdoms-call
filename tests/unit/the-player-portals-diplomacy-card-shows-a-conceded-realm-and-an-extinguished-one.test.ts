// 2026-09-27 (a maintainer's item 7; R-061): the player portal's Diplomacy card shows a realm that has conceded as
// Conceded, with the turn it quit and why, and offers no Treat with it; a Treat already pending with it is dropped. War
// may still be declared on it, to take its land (a maintainer's decision of 19 December: the one control it keeps,
// unless the two are at war already). A live realm keeps its controls; an extinguished dynasty is shown, and nothing
// can be declared with it. What the report carries for the card is
// unit/when-every-rival-but-one-concedes-the-reckoning-is-called-and-the-last-crown-wins.test.ts.
//
// Level 1 (unit): the card's own function (_renderDiplomacyInto, src/ui/player/map-symbols.ts) called on a hand-made
// report, writing into an element of an empty jsdom document.
import { beforeAll, expect, test } from 'vitest';
import { bootJsdom } from '../lib/boot.ts';
import { _renderDiplomacyInto } from '../../src/ui/player/map-symbols.ts';

let page: Document;
beforeAll(() => {
  const { window } = bootJsdom('<!doctype html><html><body></body></html>');
  page = window['document'] as Document;
  Object.assign(globalThis, { document: page, diploChoices: {} });
});

test('the Diplomacy card shows a conceded realm as such, with Declare War as its one control, and an extinguished one with none', () => {
  const el = page.createElement('div');
  const report = {
    kingdom: { alignment: 'Good' },
    diplomacy: {
      alliancesAllowed: true,
      known: [
        {
          index: 0,
          name: 'Quit Realm',
          color: '#900',
          alignment: 'Evil',
          relation: 'neutral',
          conceded: true,
          concededTurn: 7,
          eliminated: false,
        },
        {
          index: 1,
          name: 'Beaten Realm',
          color: '#909',
          alignment: 'Evil',
          relation: 'enemy',
          conceded: true,
          concededTurn: 5,
          eliminated: false,
        },
        {
          index: 2,
          name: 'Live Realm',
          color: '#090',
          alignment: 'Good',
          relation: 'neutral',
          conceded: false,
          eliminated: false,
        },
        {
          index: 3,
          name: 'Dead Dynasty',
          color: '#009',
          alignment: 'Neutral',
          relation: 'neutral',
          conceded: false,
          eliminated: true,
        },
      ],
    },
  };
  // a declaration already pending against the realm that quit
  globalThis.diploChoices = { 0: 'treat' };
  _renderDiplomacyInto(el, report as Parameters<typeof _renderDiplomacyInto>[1], true);
  const html = el.innerHTML;
  const block = (name: string) => {
    const i = html.indexOf(name);
    const j = html.indexOf('</div></div>', i);
    return html.slice(i, j < 0 ? html.length : j);
  };
  const quit = block('Quit Realm');
  const beaten = block('Beaten Realm');
  const live = block('Live Realm');
  const dead = block('Dead Dynasty');
  expect(quit, 'item 7: the conceded realm is labelled Conceded').toMatch(/Conceded/);
  expect(quit, 'item 7: it says which turn they quit').toMatch(/turn 7/);
  // The fix (the rule changed): this asked for no button at all against a realm that has quit
  expect(quit, 'War may be declared on a realm that has quit').toMatch(
    /setDiploChoice\(0,[^)]*enemy[^)]*\)[^>]*>Declare War</,
  );
  expect(quit, 'item 7: no Treat with a realm that has quit').not.toMatch(/Propose/);
  expect(quit, 'The card says war may still be declared').toMatch(/war may still be declared on it/);
  expect(beaten, 'No button against a conceded realm already at war').not.toMatch(/setDiploChoice/);
  expect(quit, 'item 7: the card explains why').toMatch(/withdrawn from the game/);
  expect(globalThis.diploChoices, 'item 7: a Treat pending with them is dropped').toEqual({});
  expect(live, 'item 7: a live realm keeps its diplomacy controls').toMatch(/setDiploChoice\(2,/);
  expect(
    dead.includes('Extinguished') && !dead.includes('setDiploChoice(3,'),
    'item 7: an extinguished dynasty is shown and cannot be treated with',
  ).toBe(true);
});
