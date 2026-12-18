// 2026-09-27 (Toby, item 7; R-061): the player portal's Diplomacy card shows a realm that has conceded as Conceded,
// with the turn it quit and why, and offers no Treat with it; a Treat already pending with it is dropped. War may
// still be declared on it, to take its land (KD-368, a maintainer's decision of 19 December: the one control it keeps,
// unless the two are at war already). A live realm keeps its controls; an extinguished dynasty is shown, and nothing
// can be declared with it.
// What the report carries for the card is
// unit/when-every-rival-but-one-concedes-the-reckoning-is-called-and-the-last-crown-wins.test.ts.
//
// Level 4 (page): the card is the player portal's own code (_renderDiplomacyInto, on the portal's diploChoices), in
// modules that load the portal's start-up (which calls supabase.createClient as it loads), so only the booted page
// reaches it: the portal booted in jsdom (tests/lib/boot.ts) on the fake database (tests/lib/fake-db.ts's
// makeAFakeDb, holding no account and no game), the card drawn from a hand-made report.
//
// Until plan P1-14h this was the card's part of tests/concede.test.js, the same boot and the same calls. Its checks
// are kept as they were: "_renderDiplomacyInto found" as the function found on the booted page, and "player page
// errors 0" as no page error and no console.error on the page.
import { afterAll, beforeAll, expect, test } from 'vitest';
import { bootJsdom, DB_VERSION, readPage, type PageWindow } from '../lib/boot.ts';
import { makeAFakeDb } from '../lib/fake-db.ts';

const errs: string[] = [];
let P: PageWindow;
beforeAll(async () => {
  P = bootJsdom(readPage('kingdoms-call-player-portal.html'), {
    supabase: { createClient: () => ({}) },
    db: makeAFakeDb([DB_VERSION]).db,
    setup(w) {
      w.addEventListener('error', (e) => errs.push(e.error?.stack ?? e.message));
      w.console.error = (...a: unknown[]) => errs.push('console.error: ' + a.map(String).join(' '));
      w.console.warn = () => undefined;
      w.console.log = () => undefined;
    },
  }).window;
  await new Promise((resolve) => setTimeout(resolve, 400));
});
afterAll(() => {
  P.close();
});

test('the Diplomacy card shows a conceded realm as such, with Declare War as its one control, and an extinguished one with none', () => {
  expect(typeof P['_renderDiplomacyInto'], 'player portal: _renderDiplomacyInto found').toBe('function');
  const render = P['_renderDiplomacyInto'] as (el: Element, report: unknown, editable: boolean) => void;
  const evaluate = (code: string): unknown => P.eval(code);
  const el = (P['document'] as Document).createElement('div');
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
  // a declaration already pending against the realm that quit (a top-level `let`: reached through eval)
  evaluate("diploChoices={0:'treat'};");
  render(el, report, true);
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
  // KD-368 (the rule changed): this asked for no button at all against a realm that has quit
  expect(quit, 'KD-368: war may be declared on a realm that has quit').toMatch(
    /setDiploChoice\(0,[^)]*enemy[^)]*\)[^>]*>Declare War</,
  );
  expect(quit, 'item 7: no Treat with a realm that has quit').not.toMatch(/Propose/);
  expect(quit, 'KD-368: the card says war may still be declared').toMatch(/war may still be declared on it/);
  expect(beaten, 'KD-368: no button against a conceded realm already at war').not.toMatch(/setDiploChoice/);
  expect(quit, 'item 7: the card explains why').toMatch(/withdrawn from the game/);
  expect(evaluate('diploChoices[0]===undefined'), 'item 7: a Treat pending with them is dropped').toBe(true);
  expect(live, 'item 7: a live realm keeps its diplomacy controls').toMatch(/setDiploChoice\(2,/);
  expect(
    dead.includes('Extinguished') && !dead.includes('setDiploChoice(3,'),
    'item 7: an extinguished dynasty is shown and cannot be treated with',
  ).toBe(true);
  expect(errs, 'player page errors 0').toEqual([]);
});
