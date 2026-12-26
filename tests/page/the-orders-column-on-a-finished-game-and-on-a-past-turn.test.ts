// The orders column when there are no orders to give (batch "the report and the map", R-513 and R-514): once the game
// is over the live order form is gone and the column says so, with the right pill, on opening the report and on coming
// back from a past turn; a past turn shows the orders the realm sent that turn, read only, in a container of its own
// (never the live form's), or says they weren't kept.
// Level 4 (page): what is checked is which of the page's own elements are shown and what they hold after the report
// screen's functions run on what the database answers; the functions load the page's start-up (its database client),
// so no lower level reaches them. The portal is booted in jsdom (tests/lib/boot.ts) on a fake Db at an older database,
// so it stops at its notice with every module loaded.
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { bootJsdom, readPage, type PageWindow } from '../lib/boot.ts';
import { makeAFakeDb } from '../lib/fake-db.ts';
import type { ADatabaseAnswer, Db } from '../../src/db/the-db-interface-and-its-areas.ts';

const errs: string[] = [];
let P: PageWindow;
let doc: Document;
const call = (name: string, ...args: unknown[]): unknown => {
  const f: unknown = P[name];
  if (typeof f !== 'function') throw new Error(`the page has no function ${name}`);
  return Reflect.apply(f, undefined, args);
};
const stage = (code: string): unknown => P.eval(code);
const theElement = (id: string): HTMLElement => {
  const el = doc.getElementById(id);
  if (!el) throw new Error(`no element ${id}`);
  return el;
};
const textOf = (id: string): string => theElement(id).textContent.replace(/\s+/g, ' ').trim();

type AnAnswer = ADatabaseAnswer<unknown>;
const ok = (data: unknown): AnAnswer => ({ data, error: null, status: 200 });
const refused = (message: string): AnAnswer => ({ data: null, error: { message }, status: 400 });

/** The realm's report: a king and a captain, each standing somewhere. */
const THE_REPORT = {
  characters: [
    { id: 1, name: 'Queen Maren', isKing: true, alive: true, locationId: 4, locationName: 'Highmoor' },
    { id: 2, name: 'Captain Orrin', alive: true, locationId: 5, locationName: 'Low Fen' },
  ],
};
const aSeat = (turnReport: unknown, more: Record<string, unknown> = {}) => ({
  id: 'R1',
  game_id: 'G1',
  player_index: 0,
  display_name: 'Seat',
  orders: null,
  orders_submitted: false,
  turn_report: JSON.stringify(turnReport),
  ...more,
});
const aGame = (more: Record<string, unknown> = {}) => ({
  id: 'G1',
  name: 'Open Vale',
  turn: 3,
  status: 'active',
  gm_user_id: 'U9',
  max_players: 4,
  block_eliminated_msgs: false,
  ...more,
});

/** What the fake answers this case. */
const answers: Record<string, (...args: unknown[]) => AnAnswer> = {
  seat: () => ok(aSeat(THE_REPORT)),
  game: () => ok(aGame()),
  everyColumn: () => ok({ game_state: { characters: [] } }),
  log: () => ok([]),
};
const fresh = { ...answers };
const asked: { readonly what: string; readonly args: unknown[] }[] = [];
const answering =
  (what: string) =>
  (...args: unknown[]): Promise<never> => {
    asked.push({ what, args });
    const answer = answers[what];
    if (!answer) throw new Error(`no answer for ${what}`);
    return Promise.resolve(answer(...args) as never);
  };
const refusing = (): Promise<never> => Promise.resolve(refused('not in this test') as never);

function theFakeDb(): Db {
  const bare = makeAFakeDb(['20261010000000']).db;
  const everyCallRefused = <T extends object>(area: T): T =>
    Object.fromEntries(Object.keys(area).map((k) => [k, refusing])) as T;
  return {
    ...bare,
    thePlayersRealms: { ...everyCallRefused(bare.thePlayersRealms), thisRealm: answering('seat') },
    thePlayersGames: {
      ...everyCallRefused(bare.thePlayersGames),
      thisGameForItsReport: answering('game'),
      thisGameEveryColumn: answering('everyColumn'),
    },
    theChroniclesLogs: { ...bare.theChroniclesLogs, theLogOfThisRealmInThisTurn: answering('log') },
    theDispatches: everyCallRefused(bare.theDispatches),
    theAccountsNames: everyCallRefused(bare.theAccountsNames),
  };
}

beforeAll(async () => {
  P = bootJsdom(readPage('kingdoms-call-player-portal.html'), {
    supabase: { createClient: () => ({}) },
    db: theFakeDb(),
    url: 'https://example.org/p',
    setup(w) {
      w.addEventListener('error', (e) => errs.push(e.error?.stack ?? e.message));
      w.console.error = (...args: unknown[]) => {
        errs.push(args.map(String).join(' '));
      };
      w.console.warn = () => undefined;
      w.console.log = () => undefined;
      w['scrollTo'] = () => undefined;
      w['ResizeObserver'] = class {
        observe() {
          return undefined;
        }
      };
      w['requestAnimationFrame'] = undefined;
    },
  }).window;
  doc = P['document'] as Document;
  await new Promise((resolve) => setTimeout(resolve, 600));
  const bootErrors = errs.map((e) => e.split(' (database')[0]).join('; ');
  if (bootErrors !== 'The game is being updated. Try again in a few minutes.')
    throw new Error(`the page booted with other errors: ${bootErrors}`);
  errs.length = 0;
});
beforeEach(() => {
  Object.assign(answers, fresh);
  asked.length = 0;
  errs.length = 0;
  stage('currentUser = { id: "U1" }; currentGamePlayer = null; currentReport = null; viewingReport = null;');
  stage('viewedTurn = null; currentGamePlayerId = null; diploChoices = {};');
});
afterAll(() => {
  P.close();
});

/** What the orders column shows: the live form's card, the read-only view, and the column itself once the desktop's
 *  Orders tab is chosen (a column with nothing to show stays hidden there). */
const theColumn = () => {
  call('setDeskView', 'right', 'orders');
  return theColumnAsItIs();
};
const theColumnAsItIs = () => ({
  liveForm: theElement('orders-card').style.display !== 'none',
  readOnly: theElement('orders-read-only').style.display !== 'none',
  column: theElement('orders-column').style.display !== 'none',
});
const LIVE = { liveForm: true, readOnly: false, column: true };
const READ_ONLY = { liveForm: false, readOnly: true, column: true };

describe('once the game is over, the orders column has no order form (R-513)', () => {
  test('a running game shows the live form and "Orders needed"', async () => {
    await call('openReport', 'R1');
    expect(theColumn()).toEqual(LIVE);
    expect(textOf('report-status-pill')).toBe('⏳ Orders needed');
    expect(theElement('orders-form').querySelectorAll('select[id^="po-action-"]').length).toBeGreaterThan(0);
    expect(errs).toEqual([]);
  });
  test.each([
    ['the game is complete', aGame({ status: 'complete' }), THE_REPORT],
    ['the report names the victor', aGame(), { ...THE_REPORT, titles: { gameOver: { winner: 0 } } }],
  ])('%s: the form is gone, the column says the game is over, and the pill says so too', async (_, game, report) => {
    answers['game'] = () => ok(game);
    answers['seat'] = () => ok(aSeat(report));
    theElement('orders-form').innerHTML = '';
    await call('openReport', 'R1');
    expect(theColumn()).toEqual(READ_ONLY);
    expect(textOf('orders-read-only')).toContain('The game is over');
    expect(textOf('orders-read-only')).toContain('No more orders can be sent');
    expect(textOf('report-status-pill')).toBe('The game is over');
    // no live field is built for a game that takes no orders
    expect(theElement('orders-form').querySelectorAll('select, input, textarea').length).toBe(0);
    // coming back from a past turn doesn't bring the form back
    await call('loadPastReport', 'G1', 0, 1);
    call('returnToCurrentReport');
    expect(theColumn()).toEqual(READ_ONLY);
    expect(textOf('orders-read-only')).toContain('The game is over');
    expect(errs).toEqual([]);
  });
  test('a game not yet started still reads "Waiting to start"; a running one opened next has its form back', async () => {
    answers['game'] = () => ok(aGame({ status: 'setup' }));
    await call('openReport', 'R1');
    expect(textOf('report-status-pill')).toBe('Waiting to start');
    answers['game'] = () => ok(aGame({ status: 'complete' }));
    await call('openReport', 'R1');
    expect(theColumn()).toEqual(READ_ONLY);
    answers['game'] = () => ok(aGame());
    await call('openReport', 'R1');
    expect(theColumn()).toEqual(LIVE);
    await call('loadPastReport', 'G1', 0, 1);
    call('returnToCurrentReport');
    expect(theColumn()).toEqual(LIVE);
    expect(errs).toEqual([]);
  });
});
