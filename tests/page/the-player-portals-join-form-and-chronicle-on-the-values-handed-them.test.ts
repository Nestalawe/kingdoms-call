// The player portal's join form and its chronicle on the values handed them: the lines of
// join-and-chronicle.ts that the screen tours don't reach, or reach only in part (npm run proof:tours), each run here on
// the value that reaches it, so a fault planted in one is red: the join form (its box, its skills, the alignment it falls
// back to when one is taken, its checks before the realm is sent, the database's refusals), and the chronicle (the
// game's end, the heroes' sections by phase, the battles' sides, the tinted names, a name that starts another tinted
// whole and never again inside it (R-251), a line tinted from the names it records alone (R-251), the
// intelligence and the dispatches). A battle's side is read by the kind the report gives its line
// alone (a line whose words open with the force marker, with no kind, is a line), and its colour only as six hex digits
// (any other form: the default grey).
// Level 4 (page): the file loads the page's start-up (its database client), so no lower level reaches it; the portal is
// booted in jsdom (tests/lib/boot.ts) on a fake Db at an older database, so it stops at its notice with every module
// loaded, and each case stages the screen's state as the tours do.
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootJsdom, readPage, type PageWindow } from '../lib/boot.ts';
import { makeAFakeDb } from '../lib/fake-db.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';
import type { ADatabaseAnswer, Db } from '../../src/db/the-db-interface-and-its-areas.ts';
import { THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';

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
const htmlOf = (id: string): string => theElement(id).innerHTML;
// The page's timers with any delay, once it has booted: held, not run, so a case moves the clock instead of waiting it
// out (the join form goes back to the games 2 s or 2.5 s on), and a timer set for any time before the clock's mark
// runs by then. Each holds its function and when it falls due. A held timer can't be cleared (no case here clears one).
let holdingTheTimers = false;
let theClock = 0;
const heldTimers: { readonly due: number; readonly run: () => void }[] = [];
/** The clock moved `ms` on: each held timer due by then runs, in the order it falls due, then the page's promises
 *  settle. */
async function theClockMoved(ms: number): Promise<void> {
  theClock += ms;
  const due = heldTimers.filter((t) => t.due <= theClock).sort((a, b) => a.due - b.due);
  for (const t of due) {
    heldTimers.splice(heldTimers.indexOf(t), 1);
    t.run();
  }
  await new Promise((resolve) => setTimeout(resolve, 0));
}

type AnAnswer = ADatabaseAnswer<unknown>;
const ok = (data: unknown): AnAnswer => ({ data, error: null, status: 200 });
const refused = (message: string, more: Record<string, unknown> = {}): AnAnswer => ({
  data: null,
  error: { message, ...more },
  status: 400,
});

/** What the fake answers this case. */
const answers: Record<string, () => AnAnswer> = {
  myRealms: () => ok([]),
  myFlags: () => ok([]),
  myGames: () => ok([]),
  cards: () => ok([]),
  turnAndState: () => ok([]),
  setup: () => ok([]),
  slots: () => ok([]),
  names: () => ok([]),
  offer: () => ok(null),
  dispatches: () => ok([]),
  readMarks: () => ok([]),
  mine: () => ok([]),
  world: () => ok({ game_state: '{}', status: 'setup' }),
  join: () => ok({ id: 'R9' }),
};
const fresh = { ...answers };
const asked: { readonly what: string; readonly args: unknown[] }[] = [];
const theAsked = (what: string): unknown[][] => asked.filter((a) => a.what === what).map((a) => a.args);
const answering =
  (what: string) =>
  (...args: unknown[]): Promise<never> => {
    asked.push({ what, args });
    const answer = answers[what];
    if (!answer) throw new Error(`no answer for ${what}`);
    return Promise.resolve(answer() as never);
  };

/** Whether the browser still keeps the player's session (signing out in another tab takes it away). */
const theBrowser = { keepsTheSession: true };

function theFakeDb(): Db {
  const bare = makeAFakeDb(['20261010000000']).db;
  return {
    ...bare,
    signingIn: {
      ...bare.signingIn,
      theSessionKeptInThisBrowser: () =>
        Promise.resolve({
          data: { session: theBrowser.keepsTheSession ? { user: { id: 'U1', user_metadata: {} } } : null },
          error: null,
        }),
    },
    thePlayersRealms: {
      ...bare.thePlayersRealms,
      everyRealmOfThisAccount: answering('myRealms'),
      thisAccountsRealmsAndTheirOrdersFlags: answering('myFlags'),
      theGamesOfThisAccountsRealms: answering('myGames'),
      theSlotsOfTheseGames: answering('slots'),
      thisAccountsRealmsInThisGame: answering('mine'),
      joinWithThisRealm: answering('join'),
    },
    thePlayersGames: {
      ...bare.thePlayersGames,
      theseGamesForTheirCards: answering('cards'),
      theTurnAndStateOfTheseGames: answering('turnAndState'),
      theGamesInSetup: answering('setup'),
      thisGamesWorldAndState: answering('world'),
    },
    theAccountsNames: { ...bare.theAccountsNames, theNamesOfTheseAccounts: answering('names') },
    theRoles: { ...bare.theRoles, theGameMasterOfferMadeToThisAccount: answering('offer') },
    theDispatches: {
      ...bare.theDispatches,
      theNewestDispatchesOfTheseGamesGamesAndRealms: answering('dispatches'),
      thisAccountsReadMarksInTheseGames: answering('readMarks'),
    },
  };
}

beforeAll(
  async () => {
    P = bootJsdom(readPage('kingdoms-call-player-portal.html'), {
      supabase: { createClient: () => ({}) },
      db: theFakeDb(),
      url: 'https://example.org/p',
      setup(w) {
        w.addEventListener('error', (e) => errs.push(e.error?.stack ?? e.message));
        w.console.error = () => undefined;
        w.console.warn = () => undefined;
        w.console.log = () => undefined;
        w['scrollTo'] = () => undefined;
        const setTimeoutOfThePage = w['setTimeout'] as (f: () => void, ms?: number) => number;
        w['setTimeout'] = (f: () => void, ms = 0) => {
          if (!holdingTheTimers || ms <= 0) return setTimeoutOfThePage(f, ms);
          heldTimers.push({ due: theClock + ms, run: f });
          return 0;
        };
        w['ResizeObserver'] = class {
          observe() {
            return undefined;
          }
        };
      },
    }).window;
    doc = P['document'] as Document;
    await new Promise((resolve) => setTimeout(resolve, 600));
    const bootErrors = errs.map((e) => e.split(' (database')[0]).join('; ');
    if (bootErrors !== 'The game is being updated. Try again in a few minutes.')
      throw new Error(`the page booted with other errors: ${bootErrors}`);
    errs.length = 0;
    holdingTheTimers = true;
  },
  timeLimitForTheWork({ pagesBooted: 1 }).timeout,
);
beforeEach(() => {
  heldTimers.length = 0;
  Object.assign(answers, fresh);
  asked.length = 0;
  theBrowser.keepsTheSession = true;
  stage('currentUser = { id: "U1" }; currentGamePlayer = null; currentReport = null; viewingReport = null;');
  stage('viewedTurn = null;');
});
afterAll(() => {
  P.close();
});

/** Opens the join form for the game G2 (4 places, 2 taken), with no slot taken but those the case gives. */
async function theJoinFormOpen(gm: unknown = 'Warden Pell', size: unknown = '4 realms', maxP = 4, joined = 2) {
  await call('showJoinGame', 'G2', 'Open Vale', maxP, joined, gm, size);
}
/** Fills the join form: a king, a realm, and the skills given. */
function theFormFilled(king: string, realm: string, skills: Record<string, number> = { melee: 2, archery: 2 }) {
  (theElement('join-king-name') as HTMLInputElement).value = king;
  (theElement('join-kingdom-name') as HTMLInputElement).value = realm;
  stage(`joinSkills = ${JSON.stringify(skills)};`);
}

describe('the join form', () => {
  test('its box names the GM and the world, or says it has neither; one place left reads "is", "slot"', async () => {
    await theJoinFormOpen(null, '', 4, 3);
    const info = textOf('join-game-info');
    expect(info).toContain('Game Master: the Game Master');
    expect(info).toContain('World size: —');
    expect(info).toContain('3/4 players have already joined. There is 1 open slot.');
    await theJoinFormOpen('', null, 4, 3);
    expect(textOf('join-game-info')).toContain('Game Master: the Game Master');
    expect(textOf('join-game-info')).toContain('World size: —');
    await theJoinFormOpen('Warden Pell', '4 realms', 4, 2);
    expect(textOf('join-game-info')).toContain('Game Master: Warden Pell');
    expect(textOf('join-game-info')).toContain('World size: 4 realms');
    expect(textOf('join-game-info')).toContain('There are 2 open slots.');
  });
  test("an alignment another realm holds, chosen, falls back to the one a realm of none reads as (its row's, B-06br)", async () => {
    answers['slots'] = () => ok([{ game_id: 'G2', player_index: 0, alignment: 'Divine' }]);
    const theChoice = theElement('join-alignment') as HTMLSelectElement;
    theChoice.value = 'Divine';
    await theJoinFormOpen();
    expect(theChoice.value, 'the alignment chosen once Divine is taken').toBe(THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS);
    expect(textOf('join-alignment'), 'Divine is offered as taken').toContain('Divine (taken)');
    theChoice.value = 'Good';
    await theJoinFormOpen();
    expect(theChoice.value, 'an alignment no realm holds stays chosen').toBe('Good');
  });
  test('the skills: one point left reads "point"; a skill taken back to 0 leaves the list; a skill of no name shows its key', async () => {
    await theJoinFormOpen();
    call('adjustSkill', 'melee', 1);
    call('adjustSkill', 'melee', 1);
    call('adjustSkill', 'archery', 1);
    expect(textOf('join-pts-remaining')).toBe('1 point remaining');
    call('adjustSkill', 'archery', -1);
    expect(stage('JSON.stringify(joinSkills)')).toBe('{"melee":2}');
    expect(stage('Object.keys(joinSkills).length')).toBe(1);
    expect(textOf('join-pts-remaining')).toBe('2 points remaining');
    call('showSkillTip', { clientX: 5, clientY: 5 }, 'nonsense');
    expect(htmlOf('skill-info-tip')).toBe('<strong>nonsense</strong><br>');
    call('showSkillTip', { clientX: 5, clientY: 5 }, 'sage');
    expect(htmlOf('skill-info-tip')).toContain('<strong>Sage</strong><br>Scholarship.');
  });
  test('no king, or no realm, says so; one point unspent asks, its button joining this game', async () => {
    await theJoinFormOpen();
    theFormFilled('', 'Thornmere');
    await call('joinGame');
    expect(textOf('join-msg')).toBe("Please enter your King's name.");
    theFormFilled('Aldric', '  ');
    await call('joinGame');
    expect(textOf('join-msg')).toBe('Please name your Realm.');
    theFormFilled('Aldric', 'Thornmere', { melee: 2, archery: 1 });
    await call('joinGame');
    expect(textOf('join-msg')).toContain('You still have 1 skill point to spend.');
    expect(htmlOf('join-msg')).toContain('onclick="doJoinGame(&quot;G2&quot;)"');
    expect(theAsked('mine')).toEqual([]);
  });
  test('every point spent joins: the realm sent with its king, its setup and the next free place; joined, the games again', async () => {
    await theJoinFormOpen();
    answers['slots'] = () =>
      ok([
        { game_id: 'G2', player_index: 0 },
        { game_id: 'G2', player_index: 1 },
      ]);
    theFormFilled('Aldric', 'Thornmere');
    await call('joinGame');
    expect(theAsked('mine')).toEqual([['G2', 'U1']]);
    const sent = theAsked('join')[0]?.[0] as Record<string, unknown>;
    expect(sent['user_id']).toBe('U1');
    expect(sent['player_index']).toBe(2);
    expect(sent['display_name']).toBe('Thornmere');
    theFormFilled('Aldric', '');
    await call('doJoinGame', 'G2');
    const named = theAsked('join')[1]?.[0] as Record<string, unknown>;
    expect(named['display_name']).toBe('Aldric');
    expect(JSON.parse(String(named['turn_report']))).toMatchObject({
      playerSetup: { kingName: 'Aldric', kingdomName: 'Aldric', skills: { melee: 2, archery: 2 } },
      status: 'joined',
    });
    expect(textOf('join-msg')).toBe('You have joined the game! Waiting for the GM to start Turn 0.');
    asked.length = 0;
    await theClockMoved(2100);
    expect(theAsked('myRealms').length).toBeGreaterThan(0);
  });
  test('a realm already in the game is told so and sent to its games', async () => {
    await theJoinFormOpen();
    answers['mine'] = () => ok([{ id: 'R1', player_index: 0 }]);
    theFormFilled('Aldric', 'Thornmere');
    await call('doJoinGame', 'G2');
    expect(textOf('join-msg')).toContain('You have already joined this game');
    expect(theAsked('join')).toEqual([]);
    asked.length = 0;
    await theClockMoved(2600);
    expect(theAsked('myRealms')).toEqual([['U1']]);
  });
  test('a private game: one not invited is refused; one invited joins; a state not JSON, or none, reads as public', async () => {
    await theJoinFormOpen();
    theFormFilled('Aldric', 'Thornmere');
    answers['join'] = () => refused('asked, and stopped here');
    answers['world'] = () =>
      ok({ game_state: JSON.stringify({ visibility: 'private', invited: ['U7'] }), status: 'setup' });
    await call('doJoinGame', 'G2');
    expect(textOf('join-msg')).toBe(
      'This is a private game and you are not on its invite list. Ask the GM to invite you.',
    );
    expect(theAsked('join')).toEqual([]);
    answers['world'] = () => ok({ game_state: { visibility: 'private', invited: 'U1' }, status: 'setup' });
    await call('doJoinGame', 'G2');
    expect(textOf('join-msg')).toContain('This is a private game');
    answers['world'] = () => ok({ game_state: { visibility: 'private', invited: ['U1'] }, status: 'setup' });
    await call('doJoinGame', 'G2');
    expect(theAsked('join')).toHaveLength(1);
    answers['world'] = () => ok({ game_state: '{not json', status: 'setup' });
    await call('doJoinGame', 'G2');
    expect(theAsked('join')).toHaveLength(2);
    answers['world'] = () => ok({ game_state: 0, status: 'setup' });
    await call('doJoinGame', 'G2');
    expect(theAsked('join')).toHaveLength(3);
    answers['world'] = () => ok({ game_state: { visibility: 'private', invited: [] }, status: 'active' });
    await call('doJoinGame', 'G2');
    expect(theAsked('join')).toHaveLength(4);
  });
  test("the slots unreadable say so in the database's words; a full game says so; a game of no size counts 4 places", async () => {
    await theJoinFormOpen();
    theFormFilled('Aldric', 'Thornmere');
    answers['slots'] = () => refused('the <slots> are not there');
    await call('doJoinGame', 'G2');
    expect(htmlOf('join-msg')).toBe('<div class="msg-error">the &lt;slots&gt; are not there</div>');
    answers['slots'] = () => ok([0, 1, 2, 3].map((i) => ({ game_id: 'G2', player_index: i })));
    await call('doJoinGame', 'G2');
    expect(textOf('join-msg')).toBe('This game is now full.');
    await theJoinFormOpen('Warden Pell', '4 realms', 0, 0);
    theFormFilled('Aldric', 'Thornmere');
    answers['join'] = () => refused('asked, and stopped here');
    answers['slots'] = () => ok([0, 1, 2].map((i) => ({ game_id: 'G2', player_index: i })));
    await call('doJoinGame', 'G2');
    expect((theAsked('join')[0]?.[0] as Record<string, unknown>)['player_index']).toBe(3);
  });
  test("the database's refusals: a place taken a moment ago, a second realm (by its code or its words), and any other", async () => {
    await theJoinFormOpen();
    theFormFilled('Aldric', 'Thornmere');
    answers['join'] = () => refused('the realm <is> refused', { code: '42501' });
    await call('doJoinGame', 'G2');
    expect(htmlOf('join-msg')).toContain('the realm &lt;is&gt; refused<br><small>If this keeps happening');
    asked.length = 0;
    await theClockMoved(2600);
    expect(theAsked('myRealms')).toEqual([]);
    answers['join'] = () => refused('duplicate key violates game_players_one_per_number');
    await call('doJoinGame', 'G2');
    expect(textOf('join-msg')).toBe('Another player joined this game at the same moment. Please press Join again.');
    answers['join'] = () => refused('conflict', { code: '23505' });
    await call('doJoinGame', 'G2');
    expect(textOf('join-msg')).toContain('You have already joined this game');
    asked.length = 0;
    await theClockMoved(2600);
    expect(theAsked('myRealms').length).toBeGreaterThan(0);
    answers['join'] = () => refused('violates unique constraint game_players_one_per_user');
    await call('doJoinGame', 'G2');
    expect(textOf('join-msg')).toContain('You have already joined this game');
  });
});

describe('Join pressed by a player signed out since (R-294)', () => {
  const theScreen = () => [
    textOf('auth-msg'),
    theElement('sec-auth').classList.contains('section-active'),
    textOf('join-msg'),
  ];
  const SIGNED_OUT = ['You were signed out. Please sign in again.', true, ''];
  const no = () => refused('permission denied for table game_players');
  test.each([
    ['here', 'mine', () => ok([])],
    ['in another tab, as their realms are read', 'mine', no],
    ['in another tab, as the slots are read', 'slots', no],
    ['in another tab, as they join', 'join', no],
  ])('signed out %s: the sign-in screen, saying why; pressed again signed in, they join', async (how, what, answer) => {
    await theJoinFormOpen();
    theFormFilled('Aldric', 'Thornmere');
    theElement('auth-msg').innerHTML = '';
    if (how === 'here') stage('currentUser = null;');
    theBrowser.keepsTheSession = false;
    answers[what] = answer;
    await call('doJoinGame', 'G2');
    expect(theScreen()).toEqual(SIGNED_OUT);
    Object.assign(answers, fresh);
    theBrowser.keepsTheSession = true;
    stage('currentUser = { id: "U1" };');
    await theJoinFormOpen();
    theFormFilled('Aldric', 'Thornmere');
    asked.length = 0;
    await call('doJoinGame', 'G2');
    expect(theAsked('join').length).toBe(1);
  });
});

/** A report the chronicle draws from: its log and its heroes, and the rest the report screen reads, empty. */
/** The kind a force drawn up for battle carries in a realm's report (the pages draw its rows by it alone). */
const A_FORCE = 'a force drawn up for battle';
const aReport = (log: unknown[], more: Record<string, unknown> = {}) => ({
  lastTurnLog: log,
  characters: [
    { id: 1, name: 'Aldric', isKing: true, player: 0 },
    { id: 2, name: 'Brand', player: 0 },
  ],
  kingdom: { name: 'Thornmere', color: '#3366aa' },
  ...more,
});
/** Draws the report's chronicle (and what the report screen draws after it, whose errors this case doesn't read). */
function theChronicleOf(report: unknown, current: unknown = report): string {
  P['__kcReport'] = report;
  P['__kcCurrent'] = current;
  stage('currentReport = __kcCurrent; viewingReport = __kcReport;');
  try {
    call('renderReportView', report);
  } catch {
    // the screen's other cards read parts this report leaves out
  }
  return htmlOf('report-log');
}

describe('the chronicle', () => {
  test('no line says no events yet, with the intelligence host on the current turn', () => {
    const html = theChronicleOf(aReport([]));
    expect(html).toContain('No events yet.');
    expect(html).toContain('id="report-intel"');
    stage('viewedTurn = 3;');
    const past = theChronicleOf(aReport([]));
    expect(past).toContain('No events yet.');
    expect(past).not.toContain('id="report-intel"');
  });
  test("a barrow stirring reads as a plain line, and only a battle's losses tally takes the tally's shading", () => {
    // A line that opened with ⚰ was shaded as a battle's losses tally, so "⚰ The barrow at … stirs" read as a battle.
    const html = theChronicleOf(
      aReport([
        { text: '⚰ The barrow at Moundmere stirs: 2 graves of the old dead lie open to your necromancers.', phase: 0 },
        { text: '⚰ Losses — **Thornmere**: 1 of 6 units lost (Spearmen).', phase: 2 },
      ]),
    );
    const lineOf = (words: string) =>
      [...theElement('report-log').querySelectorAll('.log-entry')].find((e) => e.textContent.includes(words));
    const stirs = lineOf('The barrow at Moundmere stirs');
    const losses = lineOf('Losses —');
    expect(html).toContain('Moundmere');
    expect(losses?.getAttribute('style'), 'the losses tally keeps its shading').toContain('background:#f6ecdf');
    expect(stirs?.getAttribute('style') ?? '', 'the barrow line has none').not.toContain('background:#f6ecdf');
    expect(stirs?.classList.contains('combat'), 'nor is it a battle line').toBe(false);
  });
  test("a hero's name in his heading lights the province he stands in, hovered or tapped, as a province's name does", () => {
    // Batch "the player report and map", item 12 (R-467): the province is the one his report row names, where he
    // fell for a hero fallen this turn; a hero with no province named shows his name alone.
    theChronicleOf(
      aReport(
        [
          { text: 'Aldric marches.', charId: 1, phase: 1 },
          { text: 'Brand rests.', charId: 2, phase: 1 },
          { text: 'Cora falls.', charId: 3, phase: 2 },
        ],
        {
          characters: [
            { id: 1, name: 'Aldric', isKing: true, player: 0, locationId: 5, locationName: 'Fernholt' },
            { id: 2, name: 'Brand', player: 0 },
            { id: 3, name: 'Cora', player: 0, locationId: 6, killedThisTurn: true, alive: false },
          ],
        },
      ),
    );
    const heads = [...theElement('report-log').querySelectorAll('.char-chronicle > .cc-head')];
    const nameIn = (hero: string) =>
      heads.find((h) => h.textContent.includes(hero))?.querySelector<HTMLElement>('.cc-name');
    const aldric = nameIn('Aldric');
    expect(aldric?.textContent).toBe('Aldric');
    const link = aldric?.querySelector('.prov-link');
    expect(link?.textContent, "the hero's name is the link").toBe('Aldric');
    expect(link?.getAttribute('onmouseenter')).toBe('highlightMapProv(5,true)');
    expect(link?.getAttribute('onmouseleave')).toBe('highlightMapProv(5,false)');
    expect(link?.getAttribute('onclick'), 'a click or a tap shows the map, as for a province').toBe('locateOnMap(5)');
    expect(link?.getAttribute('title')).toBe(
      'Hover to light up where Aldric stands on the map — click or tap to show it',
    );
    expect(nameIn('Cora')?.querySelector('.prov-link')?.getAttribute('onmouseenter'), 'where Cora fell').toBe(
      'highlightMapProv(6,true)',
    );
    expect(nameIn('Brand')?.querySelector('.prov-link'), 'no province, no link').toBeNull();
    expect(nameIn('Brand')?.textContent).toBe('Brand');
    // hovered, it lights the hex on the report's map
    P['__kcMap'] = {
      worldMeta: { cols: 1, rows: 1, provinces: [{ id: 5, row: 0, col: 0, terrain: 'plain', name: 'Fernholt' }] },
    };
    stage('currentReport = __kcMap; viewingReport = null; showFullscreenMap();');
    link?.dispatchEvent(new (P['MouseEvent'] as typeof MouseEvent)('mouseenter'));
    expect(doc.querySelectorAll('.prov-hl'), "Fernholt's hex lit").toHaveLength(1);
    link?.dispatchEvent(new (P['MouseEvent'] as typeof MouseEvent)('mouseleave'));
    expect(doc.querySelectorAll('.prov-hl')).toHaveLength(0);
  });
  test("a hero's Chronicle bar is his Orders bar without the arrows, and every bar's minimise button comes first", () => {
    // Batch "the player report and map", item 16 (R-468, R-469): the Orders bar's look and its parts (the crown or
    // the sword, the name, the Hired badge, the province and the speeds), with no ▲ ▼; and each bar's button on the left.
    theChronicleOf(
      aReport(
        [
          { text: 'Aldric marches.', charId: 1, phase: 1 },
          { text: 'Brand is hired.', charId: 2, phase: 1 },
          { text: 'A letter from Vale.', type: 'message' },
          { text: 'Taxes are paid.' },
        ],
        {
          characters: [
            {
              id: 1,
              name: 'Aldric',
              isKing: true,
              player: 0,
              locationId: 5,
              locationName: 'Fernholt',
              effectiveSpeed: 4,
              effectiveSeaSpeed: 2,
              skills: { march: 1, naval: 1 },
            },
            { id: 2, name: 'Brand', player: 0, hiredInPhase: 1 },
          ],
        },
      ),
    );
    const heads = [...theElement('report-log').querySelectorAll('.char-chronicle > .cc-head')];
    const barOf = (words: string) => heads.find((h) => h.textContent.includes(words));
    const aldric = barOf('Aldric');
    expect(aldric?.classList.contains('orders-char-head'), "the Orders bar's look").toBe(true);
    expect(aldric?.getAttribute('style'), 'no colour of its own over it').toBeNull();
    expect(aldric?.textContent.replace(/\s+/g, ' ').trim()).toBe(
      '▾ 👑 Aldric 📍 Fernholt · Land: 4/turn (March 1) · Sea: 2/turn (Naval 1)',
    );
    expect(
      aldric?.querySelector('.prov-link.on-dark')?.getAttribute('onclick'),
      'the province, as on the Orders bar',
    ).toBe('locateOnMap(5)');
    expect(aldric?.querySelector('.hero-move'), 'no arrows: the Chronicle keeps no order').toBeNull();
    expect(barOf('Brand')?.textContent.replace(/\s+/g, ' ').trim()).toBe(
      '▾ ⚔ Brand Hired Early Summer — acts from Late Summer 📍 ? · Land: 3/turn',
    );
    const bars = ['▾ 👑 Aldric', '▾ ⚔ Brand', '▾ 📨 Dispatches', '▾ ⚙ Realm Events', '▾ 👁 Intelligence Reports'];
    expect(
      heads.map((h, i) =>
        h.textContent
          .replace(/\s+/g, ' ')
          .trim()
          .startsWith(bars[i] ?? '?'),
      ),
    ).toEqual(bars.map(() => true));
    for (const h of heads) {
      const first = h.firstElementChild;
      expect(first?.tagName, `${h.textContent.trim().slice(0, 24)}: its button first`).toBe('BUTTON');
      expect(first?.getAttribute('onclick')).toBe('toggleSection(this)');
    }
    // the button still folds the section to its bar
    const button = aldric?.firstElementChild;
    if (button instanceof (P['HTMLElement'] as typeof HTMLElement)) button.click();
    expect(aldric?.parentElement?.classList.contains('sec-collapsed')).toBe(true);
  });
  test("the game's end: its lines lifted under the banner, the standings apart, each realm's name tinted, no-one named", () => {
    const report = aReport(
      [
        { text: '👑 THE RECKONING IS CALLED — Thornmere claims the world', gameEnd: true },
        { text: '   1. Thornmere — 40 Legacy', charId: null },
        { text: '   2. Vale — 12 Legacy' },
        { text: 'Aldric rests.', charId: 1, phase: 0 },
      ],
      {
        titles: { gameOver: { winnerName: '' } },
        allKingdoms: [
          null,
          { name: '' },
          { name: 'Thornmere', color: '#3366aa' },
          { name: 'Vale' },
          { color: '#aa0000' },
        ],
      },
    );
    const html = theChronicleOf(report);
    expect(html).toContain('The Reckoning is complete — No-one is judged supreme!');
    expect(html).toContain('Final Legacy standings');
    const banner = html.slice(0, html.indexOf('Final Legacy standings'));
    expect(banner).toContain('THE RECKONING IS CALLED');
    expect(html).toMatch(/<strong style="color:#[0-9a-f]+">Thornmere<\/strong> claims the world/);
    expect(html).toContain('font-weight:600;">1. <strong');
    expect(textOf('report-log').split('40 Legacy')).toHaveLength(2);
    expect(html).toContain('line-height:1.55;">2. Vale — 12 Legacy</div>');
    const decided = theChronicleOf(aReport([{ text: '🏆 THE GAME IS DECIDED — Vale concedes', gameEnd: true }]));
    expect(decided).toContain('🏆 The game is decided</div>');
    expect(decided).toContain('THE GAME IS DECIDED — Vale concedes');
    // R-235: every realm conceded, and no crown wins the world
    const noneWins = theChronicleOf(
      aReport([], { titles: { gameOver: { winner: null, winnerName: null, byConcession: true } } }),
    );
    expect(noneWins).toContain('🏆 The game is decided — every realm has conceded: no crown wins the world!');
  });
  test("the heroes' sections: a phase's lines, an end-of-turn line, a hero named among others; the realm's events and an env line", () => {
    const report = aReport([
      { text: 'Aldric marches.', charId: 1, phase: 1 },
      { text: 'A courier reaches Aldric.', charId: 1, phase: 99 },
      { text: 'Brand is named.', charIds: [7, 2], phase: 2 },
      { text: 'The ground shakes far away.', env: true, charId: 9, phase: 2 },
      { text: 'Taxes are paid.' },
      { text: 'A storm in spring.', phase: 0, type: null },
      { text: 'A realm stirs.', phase: 7 },
      { text: ' [Intelligence] An indented whisper.', phase: 0 },
      { text: 'Brand fights.', charId: 2, phase: 3 },
      { text: 'Brand pins.', charId: 2, phase: 3, pinNotice: true },
    ]);
    const html = theChronicleOf(report);
    const text = textOf('report-log');
    const aldric = text.slice(text.indexOf('👑 Aldric'), text.indexOf('⚔ Brand'));
    const brand = text.slice(text.indexOf('⚔ Brand'), text.indexOf('Realm Events'));
    expect(aldric).toMatch(/Early Summer Aldric marches\. End of Turn A courier reaches Aldric\./);
    expect(brand).toMatch(/Late Summer Brand is named\. Fall Brand pins\.Brand fights\./);
    expect(text).not.toContain('The ground shakes far away.');
    expect(html).toContain('<div class="log-entry " style="">A storm in spring.</div>');
    const events = text.slice(text.indexOf('Realm Events'));
    expect(html).toMatch(/A courier reaches <span style="color:#[0-9a-f]+">Aldric<\/span>\./);
    expect(events).toMatch(
      /Spring A storm in spring\.\s*\[Intelligence\] An indented whisper\. End of Turn Taxes are paid\.A realm stirs\./,
    );
  });
  test("a battle's sides: the short view counts each kind, a side of no armies says so; a marker that can't be read is a line", () => {
    const side = (o: Record<string, unknown>) => `⚑FORCE⚑${JSON.stringify(o)}`;
    const kind = A_FORCE;
    const report = aReport([
      { text: '⚔ The clash at the ford', battleId: 'b1', bTier: 'k', charId: 1, phase: 1 },
      {
        text: side({
          name: 'Aldric',
          color: '#3366aa',
          verb: 'attacks, leading',
          armies: [{ type: 'Spearmen' }, { type: 'Spearmen' }, {}, { type: 'Knights', unitName: 'The Red Lances' }],
        }),
        battleId: 'b1',
        bTier: 'k',
        charId: 1,
        phase: 1,
        kind,
      },
      {
        text: side({ name: 'Vale Guard', neutral: true, verb: 'holds — 3 defending units' }),
        battleId: 'b1',
        bTier: 'k',
        charId: 1,
        phase: 1,
        kind,
      },
      {
        text: side({ name: 'Lone Scout', armies: [{ type: 'Scouts' }] }),
        battleId: 'b1',
        bTier: 'k',
        charId: 1,
        phase: 1,
        kind,
      },
      {
        text: side({ name: 'Orc Chief', guard: true, armies: [{ type: 'Orcs' }] }),
        battleId: 'b1',
        bTier: 'd',
        charId: 1,
        phase: 1,
        kind,
      },
      { text: '⚑FORCE⚑null', charId: 1, phase: 2, kind },
      { text: '⚑FORCE⚑{"name":"Odd","armies":5}', charId: 1, phase: 2, kind },
      { text: '⚑FORCE⚑{"name":"Odd","armies":5}', battleId: 'b2', bTier: 'k', charId: 1, phase: 3, kind },
      { text: '⚔ **Battle for the Mill**', battleId: 'b2', bTier: 'k', charId: 1, phase: 3 },
      { text: 'A detail', battleId: 'b2', bTier: 'd', charId: 1, phase: 3 },
      { text: 'The Red Lances charge.', charId: 1, phase: 2 },
    ]);
    const html = theChronicleOf(report);
    const short = html.slice(html.indexOf('bf-short'), html.indexOf('bf-full'));
    expect(short).toContain('attacks — 4 units: ');
    expect(short).toContain('2× Spearmen');
    expect(short).toContain(' unit, ');
    expect(short).toContain(' Knights</div>');
    expect(short).toContain('>Vale Guard</span> holds — no armies');
    expect(short).toContain('>Lone Scout</span>  — 1 unit: ');
    expect(short).toContain('The clash at the ford</span><span style="flex:1"></span><button');
    expect(short).toContain('<span style="color:#555;font-weight:700">Vale Guard</span>');
    expect(short).not.toContain('Orc Chief');
    expect(textOf('report-log')).toContain('⚑FORCE⚑null');
    expect(textOf('report-log')).toContain('⚔ Odd :— no armies —');
    const mill = html.slice(html.lastIndexOf('bf-short'));
    const millShort = mill.slice(0, mill.indexOf('bf-full'));
    expect(millShort).toContain('<div class="log-entry " style="">⚑FORCE⚑{"name":"Odd","armies":5}</div>');
    expect(millShort).toContain('Battle for the Mill</strong></span><span style="flex:1"></span><button');
    expect(html).toMatch(/<span style="color:#[0-9a-f]+">The Red Lances<\/span> charge\./);
    expect(html).toContain('▸ full report');
  });
  test("a force's row is read by its kind alone: a line whose words open with the marker but carry no kind is a line", () => {
    const words = `⚑FORCE⚑${JSON.stringify({ name: 'Brenna', color: '#3366aa', verb: 'attacks', armies: [{ type: 'Archers' }] })}`;
    const html = theChronicleOf(
      aReport([
        { text: words, charId: 1, phase: 1 },
        { text: words, battleId: 'b1', bTier: 'k', charId: 1, phase: 2 },
        { text: '⚔ The clash at the weir', battleId: 'b1', bTier: 'k', charId: 1, phase: 2 },
      ]),
    );
    expect(textOf('report-log')).toContain(words);
    expect(html).not.toContain('>Brenna</span>');
    expect(html).not.toContain('— no armies —');
  });
  test("a force's colour of another form than #rrggbb is drawn in the default grey, and tints no name", () => {
    const side = (name: string, color: unknown) =>
      `⚑FORCE⚑${JSON.stringify({ name, color, verb: 'attacks, leading', armies: [{ type: 'Spearmen', unitName: `${name}'s Own` }] })}`;
    const html = theChronicleOf(
      aReport([
        { text: side('Corin', 'red'), charId: 1, phase: 1, kind: A_FORCE },
        { text: side('Dara', '#a33'), charId: 1, phase: 1, kind: A_FORCE },
        { text: side('Edric', 7), charId: 1, phase: 1, kind: A_FORCE },
        { text: "Corin, Dara and Edric ride on; Corin's Own holds the ford.", charId: 1, phase: 2 },
      ]),
    );
    for (const name of ['Corin', 'Dara', 'Edric'])
      expect(html, name).toContain(`⚔ <span style="color:#555;font-weight:700">${name}</span>`);
    expect(html).toContain('<span style="color:#555">');
    expect(html).not.toContain('color:red');
    expect(html).not.toContain('color:#a33');
    expect(html).not.toContain('color:7');
    expect(html).toContain('Edric ride on; ');
  });
  test("names tinted from the report's lairs, sightings, map heroes and names; the realm's own colour none where it has none", () => {
    const report = aReport(
      [
        {
          text: 'Aldric meets Grimjaw, the Wyrm, Sly Tom, Red Wat, Bors, Old Mag, Ser Kay, Iron Vale and the Hollow Crown near Fenwatch.',
          charId: 1,
          phase: 0,
        },
      ],
      {
        kingdom: { name: 'Thornmere', color: '' },
        knownFeatures: [
          null,
          { monster: 'Grimjaw', name: 'Fenwatch', monsterPower: 'Legendary' },
          { monster: 'unknown guardian', monsterPower: 'Weak' },
          { monster: 'the Wyrm', monsterPower: 'Nonesuch' },
        ],
        heroSightings: [
          { type: 'enemy', name: 'Sly Tom', kingdomColor: '#aa3333' },
          { type: 'enemy', name: 'Red Wat', kingdomColor: '' },
          { type: 'neutral_guard', name: 'Bors' },
        ],
        worldMeta: {
          provinces: [
            {
              characters: [
                { name: 'Aldric', isOwn: true },
                { name: 'Old Mag', isWanderer: true, ownerColor: '#aa3333' },
              ],
            },
            {},
          ],
        },
        allKingdoms: [{ name: 'Hollow Crown', color: '#22aa22' }, null, { name: 'Iron Vale' }],
        nameColors: [null, { name: 'Ser Kay', color: '', neutral: false }, {}, { name: 'Iron Vale', color: '#2244aa' }],
      },
    );
    const html = theChronicleOf(report, aReport([]));
    expect(html).toContain('<span style="color:#5a0a9a">Grimjaw</span>');
    expect(html).toContain('<span style="color:#5a0a9a">Fenwatch</span>');
    expect(html).not.toMatch(/<span style="color:[^"]*">the Wyrm<\/span>/);
    expect(html).toMatch(/<span style="color:#[0-9a-f]+">Sly Tom<\/span>, Red Wat, /);
    expect(html).toContain('<span style="color:#8f6a38">Bors</span>');
    expect(html).toContain('<span style="color:#555">Old Mag</span>, Ser Kay, <span');
    expect(html).toMatch(/<span style="color:#[0-9a-f]+">Hollow Crown<\/span>/);
    expect(html).toMatch(/<span style="color:#[0-9a-f]+">Iron Vale<\/span>/);
    expect(html).not.toMatch(/<span style="color:[^"]*">Aldric<\/span> meets/);
  });
  test('a name that starts another: the longer is tinted whole, in its own colour', () => {
    const report = aReport(
      [
        { text: 'Aldric rides to Ashen Reach.', charId: 1, phase: 0 },
        { text: 'Ashen holds the ford.', charId: 1, phase: 0 },
      ],
      {
        allKingdoms: [
          { name: 'Ashen', color: '#aa2222' },
          { name: 'Ashen Reach', color: '#2222aa' },
        ],
      },
    );
    theChronicleOf(report, aReport([]));
    const tinted = (colour: string) =>
      [...theElement('report-log').querySelectorAll('span')]
        .filter((span) => span.getAttribute('style') === 'color:' + colour)
        .map((span) => span.textContent);
    expect(tinted('#2222aa')).toEqual(['Ashen Reach']);
    // R-251: the shorter name is tinted on its own line only, never again inside the longer one.
    expect(tinted('#aa2222')).toEqual(['Ashen']);
  });
  test('a line that records its names is tinted from them alone (R-251): a company in its realm, a guardian by its grade', () => {
    const report = aReport(
      [
        {
          text: "Brenna's Wyvern Riders of Fernholt ride past the Acid Wyvern to Kraken Deep, where the Kraken sleeps.",
          charId: 1,
          phase: 1,
          names: [
            { name: 'Brenna', is: 'hero', whose: 1 },
            { name: 'Wyvern Riders', is: 'unit', whose: 1 },
            { name: 'Fernholt', is: 'realm', whose: 1 },
            { name: 'Acid Wyvern', is: 'guardian', in: 'Wyvern Fells' },
            { name: 'Kraken Deep', is: 'province' },
            { name: 'Kraken', is: 'guardian', in: 'Kraken Deep' },
            { name: 'Sly Tom', is: 'hero', whose: 0 },
            { name: 7, is: 'hero' },
            { name: 'Dara', is: 'a dragon' },
          ],
        },
        { text: 'Sly Tom spies the Acid Wyvern.', charId: 1, phase: 2 },
        { text: 'Sly Tom spies the Acid Wyvern again.', charId: 1, phase: 3, names: [] },
      ],
      {
        allKingdoms: [
          { name: 'Ostmark', color: '#aa3333' },
          { name: 'Fernholt', color: '#2266aa' },
        ],
        heroSightings: [{ type: 'enemy', name: 'Sly Tom', kingdomColor: '#aa3333' }],
        knownFeatures: [
          { monster: 'Acid Wyvern', name: 'Acid Pools', province: 'Wyvern Fells', monsterPower: 'Legendary' },
          { monster: 'Kraken', name: 'The Drowned Hall', province: 'Elsewhere', monsterPower: 'Legendary' },
        ],
      },
    );
    theChronicleOf(report, aReport([]));
    const spans = [...theElement('report-log').querySelectorAll('.log-entry span')];
    const colourOf = (words: string) => spans.find((s) => s.textContent === words)?.getAttribute('style');
    const fernholts = colourOf('Fernholt');
    expect(fernholts).toMatch(/^color:#[0-9a-f]+$/);
    expect(colourOf('Wyvern Riders')).toBe(fernholts);
    expect(colourOf('Brenna')).toBe(fernholts);
    expect(colourOf('Acid Wyvern')).toBe('color:#5a0a9a');
    // No name is tinted inside another, the sea keeps its whole name, and a guardian of a lair this realm doesn't know
    // in that province isn't tinted.
    expect(spans.filter((s) => s.querySelector('span'))).toEqual([]);
    expect(spans.map((s) => s.textContent)).not.toContain('Wyvern');
    expect(spans.map((s) => s.textContent)).not.toContain('Kraken Deep');
    expect(spans.map((s) => s.textContent)).not.toContain('Kraken');
    expect(textOf('report-log')).toContain('to Kraken Deep, where the Kraken sleeps.');
    // A line with no names is tinted by the names this realm knows, as before; one that records none, not at all.
    const lines = [...theElement('report-log').querySelectorAll('.log-entry')];
    const theLine = (words: string) => lines.find((l) => l.textContent.trim() === words)?.innerHTML.trim();
    expect(theLine('Sly Tom spies the Acid Wyvern.')).toMatch(/^<span style="color:#[0-9a-f]+">Sly Tom<\/span>/);
    expect(theLine('Sly Tom spies the Acid Wyvern again.')).toBe('Sly Tom spies the Acid Wyvern again.');
  });
  test('the intelligence: each title its block, a tag of no name, lines by phase and none; the dispatches their own section', () => {
    const report = aReport([
      { text: '[The Throne] Vale holds 40 gold.' },
      { text: '[The Throne] Vale has 3 armies.' },
      { text: '[Intelligence] Spies saw Vale.', phase: 2 },
      { text: 'Rumour: [Intelligence] a fleet.' },
      { text: '[Intelligence] A fleet sighted.' },
      { text: 'From Vale: hail.', type: 'message' },
    ]);
    const html = theChronicleOf(report);
    expect(html.split('[The Throne]</span>')).toHaveLength(2);
    expect(html).toContain('Vale holds 40 gold.</div><div class="ti-line">Vale has 3 armies.');
    expect(html).toContain('[Intel]</span> Spies saw Vale.');
    expect(textOf('report-log')).toMatch(/General\s*\[Intel\] A fleet sighted\./);
    expect(html).toContain('Dispatches');
    expect(html).toContain('From Vale: hail.');
  });
});
