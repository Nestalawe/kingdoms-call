// The orders column when there are no orders to give (batch "the report and the map", R-513 and R-514): once the game
// is over the live order form is gone and the column says so, with the right pill, on opening the report and on coming
// back from a past turn; a past turn shows the orders the realm sent that turn, read only, in a container of its own
// (never the live form's), or says they weren't kept.
// Level 4 (page): what is checked is which of the page's own elements are shown and what they hold after the report
// screen's functions run on what the database answers; the functions load the page's start-up (its database client),
// so no lower level reaches them. The portal is booted in jsdom (tests/lib/boot.ts) on a fake Db at an older database,
// so it stops at its notice with every module loaded.
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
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

/** The orders a realm sent, as the form writes them: the king marches and the captain recruits, each with a plan; a
 *  declaration, a research choice and a call for the reckoning. */
const SENT = {
  forTurn: 2,
  orders: {
    1: [
      { action: 'Move', target: 'prov:3', extra: '', desc: 'Move' },
      { action: 'Defend', target: '', extra: '', desc: 'Defend' },
      { action: 'Spy', target: 'char:9', extra: '', desc: 'Spy — on Lord Vex' },
      { action: 'Defend', target: '', extra: '', desc: 'Defend' },
      { action: 'Defend', target: '', extra: '', desc: 'Defend' },
    ],
    2: [{ action: 'Recruit', target: 'Spearmen,Archers', extra: '', desc: 'Recruit — Spearmen,Archers' }],
    hired_9_via_1_ph1: [null, null, { action: 'Rest', target: '', extra: '', desc: '' }],
  },
  encounterPlans: {
    1: { tactics: ['ME', 'FL'], notes: 'Hold the ford <b>', duelStance: 'accept' },
    2: { tactics: ['ME'], notes: '', duelStance: 'refuse' },
  },
  diplomacy: { 2: 'enemy', 3: 'treat' },
  discoveryChoices: { k1: 'd2' },
  callReckoning: true,
};
/** The report the realm read while it gave them: its heroes as they were named and stood then. */
const THE_PAST_REPORT = {
  characters: [
    { id: 1, name: 'Princess Maren', isKing: true, alive: true, locationId: 3, locationName: 'Redford' },
    { id: 2, name: 'Sergeant Orrin', alive: true, locationId: 5, locationName: 'Low Fen' },
    { id: 6, name: 'Old Tam', alive: false },
  ],
  visibleChars: [{ id: 9, name: 'Lord Vex' }],
  worldMeta: { provinces: [{ id: 3, name: 'Redford' }] },
  allKingdoms: [
    { index: 2, name: 'Grimholt' },
    { index: 3, name: 'Esterhold' },
  ],
  diplomacy: {
    known: [
      { index: 2, name: 'Grimholt', relation: 'neutral' },
      { index: 3, name: 'Esterhold', relation: 'enemy' },
    ],
  },
  pendingDiscoveryChoices: [
    {
      key: 'k1',
      options: [
        { id: 'd1', name: 'Iron Ploughs' },
        { id: 'd2', name: 'Deep Wells' },
      ],
    },
  ],
};
/** The turn's logs for the realm: the snapshot of the turn viewed (key 1, "Turn 2"), and the next one (key 2), which
 *  holds the orders given while that report was read. */
const theSnapshots =
  (next: unknown) =>
  (...args: unknown[]): AnAnswer => {
    if (args[2] !== 0) return ok(null);
    if (args[1] === 1) return ok([{ entries: THE_PAST_REPORT }]);
    if (args[1] === 2) return ok(next === undefined ? [] : [{ entries: next }]);
    return ok([]);
  };

describe('a past turn shows the orders the realm sent that turn, read only (R-514)', () => {
  test('the orders as sent: each hero by his name that turn, his plan, the declarations, the research and the reckoning', async () => {
    await call('openReport', 'R1');
    // an order picked in the live form and not yet saved
    const theLiveOrder = 'document.querySelector(\'#orders-form select[id^="po-action-1-"]\')';
    stage(`${theLiveOrder}.selectedIndex = 1`);
    const picked = stage(`${theLiveOrder}.value`);
    expect(picked).not.toBe('Defend');
    answers['log'] = theSnapshots({ kingdom: {}, ordersGiven: JSON.stringify(SENT) });
    await call('loadPastReport', 'G1', 0, 1);
    expect(theColumn()).toEqual(READ_ONLY);
    const shown = textOf('orders-read-only');
    expect(shown).toContain('Orders — Turn 2');
    expect(shown).toContain('as sent');
    expect(shown).toContain(
      '👑 Princess Maren Spring: Move — RedfordEarly Summer: DefendLate Summer: Spy — Lord VexFall: Defend',
    );
    expect(shown).toContain('If attacked: Melee, then Flee');
    expect(shown).toContain('Duels: 🛡 Accept');
    expect(shown).toContain('Notes: Hold the ford <b>');
    expect(shown).toContain('⚔ Sergeant Orrin Spring: Recruit — Spearmen,ArchersEarly Summer: Defend');
    expect(shown).not.toContain('Old Tam');
    expect(shown).not.toContain('Queen Maren'); // the live report's name for her
    expect(shown).toContain('⚔ Lord Vex (newly hired) Spring: —Early Summer: —Late Summer: RestFall: Defend');
    expect(shown).toContain('Grimholt: Declare War');
    expect(shown).toContain('Esterhold: Propose Peace');
    expect(shown).toContain('Research kept: Deep Wells');
    expect(shown).toContain('The reckoning was called');
    // read only, and nothing of the live form's: no field, no id the form's code could find
    const readOnly = theElement('orders-read-only');
    expect(readOnly.querySelectorAll('select, input, textarea, button').length).toBe(0);
    expect([...readOnly.querySelectorAll('[id]')].map((el) => el.id)).toEqual([]);
    expect(readOnly.innerHTML).not.toContain('<b>');
    // the live form is as it was, and comes back with the current turn
    expect(stage(`${theLiveOrder}.value`)).toBe(picked);
    call('returnToCurrentReport');
    expect(theColumn()).toEqual(LIVE);
    expect(stage(`${theLiveOrder}.value`)).toBe(picked);
    expect(errs).toEqual([]);
  });
  test.each([
    [
      'a turn run before the orders were kept (no row, or a row without them)',
      undefined,
      "Orders weren't kept for this turn",
    ],
    ['a snapshot without them', { kingdom: {} }, "Orders weren't kept for this turn"],
    ['a realm that gave none', { ordersGiven: null }, 'No orders were sent for this turn'],
    [
      'orders written for another turn, which the turn refused',
      { ordersGiven: { ...SENT, forTurn: 1 } },
      'No orders were sent for this turn',
    ],
    ['orders that can not be read', { ordersGiven: '{"orders":' }, "Orders weren't kept for this turn"],
  ])('%s: the column says so', async (_, next, words) => {
    await call('openReport', 'R1');
    answers['log'] = theSnapshots(next);
    await call('loadPastReport', 'G1', 0, 1);
    expect(theColumn()).toEqual(READ_ONLY);
    expect(textOf('orders-read-only')).toContain('Orders — Turn 2');
    expect(textOf('orders-read-only')).toContain(words);
    expect(errs).toEqual([]);
  });
  test('a hero held captive that turn has no card, and the ransom paid for him is counted', async () => {
    const [maren, orrin] = THE_PAST_REPORT.characters;
    const captive = { realm: 2, realmName: 'Grimholt', turn: 1, price: 4, lastTurn: 4 };
    await call('openReport', 'R1');
    answers['log'] = (...args) =>
      ok(
        args[2] !== 0
          ? null
          : args[1] === 1
            ? [{ entries: { ...THE_PAST_REPORT, characters: [maren, { ...orrin, captive }] } }]
            : [{ entries: { ordersGiven: { ...SENT, payRansoms: ['2'] } } }],
      );
    await call('loadPastReport', 'G1', 0, 1);
    expect(textOf('orders-read-only')).toContain('Ransoms paid: 1');
    expect(textOf('orders-read-only')).toContain('Princess Maren');
    expect(textOf('orders-read-only')).not.toContain('Orrin');
    expect(errs).toEqual([]);
  });
  test('the orders held as an object read the same, and a finished game still shows them', async () => {
    answers['game'] = () => ok(aGame({ status: 'complete' }));
    await call('openReport', 'R1');
    answers['log'] = theSnapshots({ ordersGiven: SENT });
    await call('loadPastReport', 'G1', 0, 1);
    expect(theColumn()).toEqual(READ_ONLY);
    expect(textOf('orders-read-only')).toContain('Princess Maren Spring: Move — Redford');
    expect(textOf('orders-read-only')).not.toContain('The game is over');
    call('returnToCurrentReport');
    expect(textOf('orders-read-only')).toContain('The game is over');
    expect(errs).toEqual([]);
  });
});
