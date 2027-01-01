// The player portal's game lists, its join form's descriptions, and Save and Submit on the values handed them: the
// lines of game-lists.ts and briefing-and-submit.ts that the screen tours don't reach, or
// reach only in part (npm run proof:tours), each run here on the value that reaches it, so a fault planted in one is red:
// the My Games cards (their tally, deadline, archive and unread marks), the Open Games cards (their capacity, world and
// GM), the live poll, the Game Master offer, the three descriptions, and the orders saved and sent: the draft, Revise and
// Submit each through the database's function, for the game and the turn the form shows (the stand-in's player's world,
// tests/lib/fake-db.ts, saves them as the function does), and a refusal (a turn moved on, the deadline passed) shown in
// the form in the function's words.
// Level 4 (page): the two files load the page's start-up (its database client), so no lower level reaches them; the
// portal is booted in jsdom (tests/lib/boot.ts) on a fake Db at an older database, so it stops at its notice with every
// module loaded, and each case stages the screen's state as the tours do.
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootJsdom, readPage, type PageWindow } from '../lib/boot.ts';
import {
  makeAFakeDb,
  makeAFakeDbHoldingThePlayersWorld,
  THE_WORDS_SUBMIT_ORDERS_REFUSES_WITH as REFUSED,
  type ThePlayersWorld,
} from '../lib/fake-db.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';
import type { ADatabaseAnswer, AGame, ARealm, Db } from '../../src/db/the-db-interface-and-its-areas.ts';

const errs: string[] = [];
/** What the page wrote to the console as an error. */
const errored: unknown[][] = [];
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

/** The game the orders are saved in: running, on turn 3, with no deadline (a case may stage one in its meta). */
const theRunningGame = (): AGame => ({
  id: 'G1',
  name: 'Made-up Marchwood',
  gm_user_id: 'GM1',
  status: 'active',
  turn: 3,
  meta: null,
  game_state: null,
  max_players: 4,
  max_turns: 30,
  block_eliminated_msgs: false,
  created_at: null,
  updated_at: null,
});
/** The realm U1 holds in it, R1, its orders not yet saved. */
const theSeatsRealm = (): ARealm => ({
  id: 'R1',
  game_id: 'G1',
  user_id: 'U1',
  player_index: 0,
  display_name: 'Thornmere',
  orders: null,
  orders_submitted: false,
  turn_report: null,
  created_at: null,
  invite_code: null,
  last_submitted_at: null,
});
/** The stand-in's player's world the orders are saved into, as submit_orders saves them (set back before each case). */
const ordersWorld: ThePlayersWorld = {
  me: 'U1',
  names: [],
  games: [],
  realms: [],
  dispatchRefused: null,
  readsOfAnotherAccountsRealms: [],
};
const theWorldsOrders = makeAFakeDbHoldingThePlayersWorld('20261010000000', ordersWorld).db.theOrders;
/** What a case does while a save is on its way (none unless it sets one). */
const whileSaving: Partial<Record<string, () => void>> = {};
/** A save of the orders, asked of the stand-in's world (noted as `what`, with its arguments). */
const saving =
  <A extends unknown[]>(what: string, save: (...args: A) => PromiseLike<ADatabaseAnswer<unknown>>) =>
  (...args: A): PromiseLike<ADatabaseAnswer<unknown>> => {
    asked.push({ what, args });
    whileSaving[what]?.();
    return save(...args);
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
    },
    thePlayersGames: {
      ...bare.thePlayersGames,
      theseGamesForTheirCards: answering('cards'),
      theTurnAndStateOfTheseGames: answering('turnAndState'),
      theGamesInSetup: answering('setup'),
    },
    theAccountsNames: { ...bare.theAccountsNames, theNamesOfTheseAccounts: answering('names') },
    theRoles: { ...bare.theRoles, theGameMasterOfferMadeToThisAccount: answering('offer') },
    theDispatches: {
      ...bare.theDispatches,
      theNewestDispatchesOfTheseGamesGamesAndRealms: answering('dispatches'),
      thisAccountsReadMarksInTheseGames: answering('readMarks'),
    },
    theOrders: {
      saveThisRealmsDraft: saving('draft', theWorldsOrders.saveThisRealmsDraft),
      saveThisRealmsHeroOrder: saving('heroOrder', theWorldsOrders.saveThisRealmsHeroOrder),
      reopenThisRealmsOrders: saving('revise', theWorldsOrders.reopenThisRealmsOrders),
      submitThisRealmsOrders: saving('submit', theWorldsOrders.submitThisRealmsOrders),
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
        w.console.error = (...args: unknown[]) => {
          errored.push(args);
        };
        w.console.warn = () => undefined;
        w.console.log = () => undefined;
        w['scrollTo'] = () => undefined;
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
  },
  timeLimitForTheWork({ pagesBooted: 1 }).timeout,
);
beforeEach(() => {
  Object.assign(answers, fresh);
  asked.length = 0;
  errored.length = 0;
  theBrowser.keepsTheSession = true;
  ordersWorld.games.splice(0, Infinity, theRunningGame());
  ordersWorld.realms.splice(0, Infinity, theSeatsRealm());
  for (const what of Object.keys(whileSaving)) Reflect.deleteProperty(whileSaving, what);
  stage('currentUser = { id: "U1" }; currentGamePlayer = null; currentReport = null;');
});
afterAll(() => {
  P.close();
});

/** A realm of the signed-in account, as the database answers it. */
const aRealm = (id: string, game: string, more: Record<string, unknown> = {}) => ({
  id,
  game_id: game,
  player_index: 0,
  display_name: 'Thornmere',
  orders_submitted: false,
  ...more,
});
/** A game's card row. */
const aGame = (id: string, more: Record<string, unknown> = {}) => ({
  id,
  name: `Game ${id}`,
  status: 'active',
  turn: 3,
  meta: null,
  ...more,
});
/** A slot of a game (get_game_slots). */
const aSlot = (game: string, i: number, more: Record<string, unknown> = {}) => ({
  game_id: game,
  player_index: i,
  is_bot: false,
  orders_submitted: false,
  ...more,
});

describe('My Games', () => {
  test("a refused read of the realms, or of their games, says so in the database's words", async () => {
    answers['myRealms'] = () => refused('the realms are not there');
    await call('loadMyGames');
    expect(textOf('my-games-list')).toBe('the realms are not there');
    expect(theAsked('myRealms')).toEqual([['U1']]);
    answers['myRealms'] = () => ok([aRealm('R1', 'G1')]);
    answers['cards'] = () => refused('the games are not there');
    await call('loadMyGames');
    expect(textOf('my-games-list')).toBe('the games are not there');
  });
  test('no realm says so; a refusal that names the meta column is told as any other, and the games are asked for once', async () => {
    answers['myRealms'] = () => ok([]);
    await call('loadMyGames');
    expect(textOf('my-games-list')).toContain('You are not enrolled in any games yet.');
    answers['myRealms'] = () => ok([aRealm('R1', 'G1')]);
    answers['cards'] = () => refused('column games.meta does not exist');
    await call('loadMyGames');
    expect(theAsked('cards')).toEqual([[['G1']]]);
    expect(textOf('my-games-list')).toBe('column games.meta does not exist');
  });
  test('the tally leaves out bots and the exempt (from the meta, else the world), and the joining realm has no name yet', async () => {
    answers['myRealms'] = () => ok([aRealm('R1', 'G1', { display_name: '' }), aRealm('R2', 'G2')]);
    const world = {
      players: [
        { provinces: [1] },
        { conceded: true, provinces: [3] },
        { provinces: [] },
        {},
        { _eliminated: true, provinces: [4] },
      ],
      characters: [null, { alive: true, player: 3 }, { alive: false, player: 2 }],
    };
    answers['cards'] = () =>
      ok([aGame('G1', { meta: { v: 1, exempt: [1] } }), aGame('G2', { turn: 0, game_state: JSON.stringify(world) })]);
    answers['slots'] = () =>
      ok([
        aSlot('G1', 0, { orders_submitted: true }),
        aSlot('G1', 1),
        aSlot('G1', 2, { is_bot: true }),
        aSlot('G1', 3),
        aSlot('G2', 0, { orders_submitted: true }),
        aSlot('G2', 1),
        aSlot('G2', 2),
        aSlot('G2', 3, { orders_submitted: true }),
        aSlot('G2', 4),
      ]);
    await call('loadMyGames');
    const cards = [...theElement('my-games-list').querySelectorAll('.game-card')].map((c) =>
      c.textContent.replace(/\s+/g, ' ').trim(),
    );
    expect(cards[0]).toContain('Your realm: (joining…)');
    expect(cards[0]).toContain('1 of 2 realms have sent orders — still waiting on 1 more.');
    expect(cards[1]).toContain('Your realm: Thornmere · Turn 0');
    expect(cards[1]).toContain('2 of 2 realms have sent orders — every realm is in');
  });
  test("a world that isn't JSON exempts no one; one whose heroes aren't a list, or that is null: the list's plain error (R-295)", async () => {
    answers['myRealms'] = () => ok([aRealm('R1', 'G1')]);
    answers['cards'] = () => ok([aGame('G1', { game_state: 'not json' })]);
    answers['slots'] = () => ok([aSlot('G1', 0), aSlot('G1', 1)]);
    await call('loadMyGames');
    expect(textOf('my-games-list')).toContain('0 of 2 realms have sent orders');
    answers['cards'] = () =>
      ok([aGame('G1', { game_state: { players: [{}, { provinces: [2] }], characters: { 0: { alive: true } } } })]);
    await call('loadMyGames');
    expect(textOf('my-games-list')).toBe("Your games couldn't be loaded: tell the GM.");
    expect(errored.length, 'the cause goes to the console').toBe(1);
    answers['cards'] = () => ok([aGame('G1', { game_state: 'null' })]);
    await call('loadMyGames');
    expect(textOf('my-games-list')).toBe("Your games couldn't be loaded: tell the GM.");
    expect(errored.length).toBe(2);
  });
  test('a game archived by its meta, or by its world, moves to the archived card', async () => {
    answers['myRealms'] = () => ok([aRealm('R1', 'G1'), aRealm('R2', 'G2'), aRealm('R3', 'G3')]);
    answers['cards'] = () =>
      ok([
        aGame('G1', { meta: { v: 1, archived: true } }),
        aGame('G2', { meta: { v: 1, archived: false }, game_state: { archived: true } }),
        aGame('G3', { game_state: { archived: true } }),
      ]);
    await call('loadMyGames');
    expect(textOf('my-games-list')).toContain('Game G2');
    expect(textOf('archived-games-count')).toBe('(2)');
    expect(textOf('archived-games-list')).toContain('Game G1');
    expect(textOf('archived-games-list')).toContain('Game G3');
    answers['cards'] = () => ok([aGame('G1', { meta: { v: 1, archived: true } })]);
    answers['myRealms'] = () => ok([aRealm('R1', 'G1')]);
    await call('loadMyGames');
    expect(textOf('my-games-list')).toContain('No active games — your archived games are listed further down.');
  });
  test('the turn mode: automatic, a deadline to come or passed (in the meta, else the world), else nothing', async () => {
    answers['myRealms'] = () => ok(['G1', 'G2', 'G3', 'G4', 'G5', 'G6'].map((g, i) => aRealm(`R${String(i)}`, g)));
    answers['cards'] = () =>
      ok([
        aGame('G1', { meta: { v: 1, turnMode: { mode: 'auto' } } }),
        aGame('G2', { meta: { v: 1, turnMode: { mode: 'deadline', nextDeadlineAt: '2999-01-01T00:00:00Z' } } }),
        aGame('G3', { game_state: JSON.stringify({ turnMode: { mode: 'deadline', nextDeadlineAt: 1000 } }) }),
        aGame('G4', { meta: { v: 1, turnMode: { mode: 'sometimes' } } }),
        aGame('G5', { meta: { v: 1, turnMode: 'auto' } }),
        aGame('G6', { game_state: 'not json' }),
      ]);
    await call('loadMyGames');
    const cards = [...theElement('my-games-list').querySelectorAll('.game-card')].map((c) =>
      c.textContent.replace(/\s+/g, ' ').trim(),
    );
    expect(cards[0]).toContain('Turn 3 resolves automatically');
    expect(cards[1]).toContain('Turn 3 deadline:');
    expect(cards[1]).not.toContain('passed');
    expect(cards[2]).toContain('— passed; the turn is being resolved');
    for (const card of cards.slice(3)) expect(card).not.toContain('Turn 3 ');
  });
  test('the unread dispatches on a card: above the read mark, not its own, in a game of two human realms', async () => {
    answers['myRealms'] = () =>
      ok([aRealm('R1', 'G1'), aRealm('R2', 'G2', { player_index: 1 }), aRealm('R3', 'G3', { player_index: null })]);
    answers['cards'] = () => ok([aGame('G1'), aGame('G2'), aGame('G3')]);
    answers['slots'] = () =>
      ok([
        aSlot('G1', 0),
        aSlot('G1', 1),
        aSlot('G2', 0),
        aSlot('G2', 1),
        aSlot('G2', 2, { is_bot: true }),
        aSlot('G3', 0),
        aSlot('G3', 1, { is_bot: true }),
      ]);
    const row = (game: string, id: number, from: number) => ({
      game_id: game,
      id,
      from_index: from,
      scope: 'public',
      to_indexes: [],
    });
    answers['dispatches'] = () =>
      ok([row('G1', 5, 1), row('G1', 4, 1), row('G1', 3, 0), row('G2', 9, 0), row('X', 1, 0)]);
    answers['readMarks'] = () =>
      ok([
        { game_id: 'G1', player_index: 0, reads: { public: 4 } },
        { game_id: 'G2', player_index: 0, reads: { public: 99 } },
      ]);
    await call('loadMyGames');
    expect(theAsked('readMarks')).toEqual([[['G1', 'G2'], 'U1']]);
    const cards = [...theElement('my-games-list').querySelectorAll('.game-card')].map((c) =>
      c.textContent.replace(/\s+/g, ' ').trim(),
    );
    expect(cards[0]).toContain('✉ 1 new');
    expect(cards[1]).toContain('✉ 1 new');
    expect(cards[2]).not.toContain('new');
  });
  test('the read marks refused, every dispatch is unread; a hundred show as 99+', async () => {
    answers['myRealms'] = () => ok([aRealm('R1', 'G1')]);
    answers['cards'] = () => ok([aGame('G1')]);
    answers['slots'] = () => ok([aSlot('G1', 0), aSlot('G1', 1)]);
    answers['dispatches'] = () =>
      ok(
        Array.from({ length: 100 }, (_, i) => ({
          game_id: 'G1',
          id: i + 1,
          from_index: 1,
          scope: 'public',
          to_indexes: [],
        })),
      );
    answers['readMarks'] = () => refused('no read marks');
    await call('loadMyGames');
    expect(textOf('my-games-list')).toContain('✉ 99+ new');
    answers['readMarks'] = () => ({
      data: [{ game_id: 'G1', player_index: 0, reads: { public: 100 } }],
      error: { message: 'refused, with rows' },
      status: 400,
    });
    await call('loadMyGames');
    expect(textOf('my-games-list')).toContain('✉ 99+ new');
    answers['readMarks'] = () => {
      throw new Error('the network is down');
    };
    answers['dispatches'] = () => ok([{ game_id: 'G1', id: 1, from_index: 1, scope: 'public', to_indexes: [] }]);
    await call('loadMyGames');
    expect(textOf('my-games-list')).toContain('✉ 1 new');
  });
  test('the dispatches refused, or the read throwing, shows no badge', async () => {
    answers['myRealms'] = () => ok([aRealm('R1', 'G1')]);
    answers['cards'] = () => ok([aGame('G1')]);
    answers['slots'] = () => ok([aSlot('G1', 0), aSlot('G1', 1)]);
    answers['dispatches'] = () => refused('no dispatches');
    await call('loadMyGames');
    expect(textOf('my-games-list')).not.toContain('new');
    answers['dispatches'] = () => {
      throw new Error('the network is down');
    };
    await call('loadMyGames');
    expect(textOf('my-games-list')).toContain('Game G1');
    expect(textOf('my-games-list')).not.toContain('new');
  });
  test('signed out, the list goes back to the sign-in screen, saying why (R-294)', async () => {
    stage('currentUser = null;');
    await call('loadMyGames');
    expect(textOf('auth-msg')).toBe('You were signed out. Please sign in again.');
    expect(doc.getElementById('sec-auth')?.classList.contains('section-active')).toBe(true);
    expect(theAsked('myRealms')).toEqual([]);
  });
});

describe('Open Games', () => {
  test('signed out, neither the open games nor the Game Master offer is asked for, and nothing stops', async () => {
    stage('currentUser = null;');
    await call('loadAllGames');
    expect(textOf('auth-msg')).toBe('You were signed out. Please sign in again.');
    expect([theAsked('myGames'), theAsked('setup'), theAsked('offer')]).toEqual([[], [], []]);
  });
  test("a refused read says so in the database's words; none, or none to join, says so", async () => {
    answers['setup'] = () => refused('the open games are not there');
    await call('loadOpenGames');
    expect(textOf('open-games-list')).toBe('the open games are not there');
    expect(theAsked('myGames')).toEqual([['U1']]);
    answers['setup'] = () => ok([]);
    await call('loadOpenGames');
    expect(textOf('open-games-list')).toContain('No open games at the moment.');
    answers['myGames'] = () => ok([{ game_id: 'G1' }]);
    answers['setup'] = () => ok([aGame('G1', { status: 'setup', game_state: '{}', max_players: 4 })]);
    await call('loadOpenGames');
    expect(textOf('open-games-list')).toContain('No open games at the moment.');
  });
  test('each card: its GM by name, its world, its human places, private games only for the invited', async () => {
    answers['myGames'] = () => ok(null);
    const game = (id: string, state: unknown, more: Record<string, unknown> = {}) =>
      aGame(id, { status: 'setup', game_state: state, max_players: 4, gm_user_id: 'GM1', ...more });
    answers['setup'] = () =>
      ok([
        game('G1', JSON.stringify({ mapSize: 'p3', seaPct: '90', botCount: '1' })),
        game('G2', { mapSize: 'p99', seaPct: 10 }, { gm_user_id: 'GM2', max_players: 0 }),
        game('G3', 'not json', { gm_user_id: null }),
        game('G4', { allBot: true }),
        game('G5', { visibility: 'private', invited: ['U2'] }),
        game('G6', { visibility: 'private', invited: ['U1'] }),
        game('G7', { visibility: 'private', invited: 'U1' }),
        game('G8', { botCount: 'x' }),
      ]);
    answers['slots'] = () => ok([aSlot('G1', 0), aSlot('G1', 1, { is_bot: true }), aSlot('G2', 0)]);
    answers['names'] = () =>
      ok([
        { id: 'GM1', name: 'Old Maud' },
        { id: 'GM2', name: '' },
      ]);
    await call('loadOpenGames');
    expect(theAsked('names')).toEqual([[['GM1', 'GM2']]]);
    const cards = [...theElement('open-games-list').querySelectorAll('.game-card')].map((c) =>
      c.textContent.replace(/\s+/g, ' ').trim(),
    );
    expect(cards).toHaveLength(5);
    expect(cards[0]).toContain('GM: Old Maud · World: 3 realms (8×7), 80% sea · 1/3 players joined');
    expect(cards[1]).toContain('GM: the Game Master · World: —, 20% sea · 1/4 players joined');
    expect(cards[2]).toContain('GM: the Game Master · World: —, 35% sea · 0/4 players joined');
    expect(cards[3]).toContain('Game G6 Open 🔒 Invited');
    expect(cards[4]).toContain('Game G8');
    expect(cards[4]).toContain('0/4 players joined');
  });
  test('with no GM named, no names are asked', async () => {
    answers['setup'] = () => ok([aGame('G1', { status: 'setup', game_state: {}, max_players: 2, gm_user_id: null })]);
    await call('loadOpenGames');
    expect(theAsked('names')).toEqual([]);
    expect(textOf('open-games-list')).toContain('0/2 players joined');
  });
});

describe('the live poll and the Game Master offer', () => {
  const onScreen = (id: string): void => {
    for (const s of doc.querySelectorAll('section')) s.classList.toggle('section-active', s.id === id);
  };
  test('before sign-in, or with no realm, it asks no more', async () => {
    stage('currentUser = null;');
    await call('pollForUpdates');
    expect(asked).toEqual([]);
    stage('currentUser = { id: "U1" };');
    answers['myFlags'] = () => ok([]);
    await call('pollForUpdates');
    expect(asked.map((a) => a.what)).toEqual(['myFlags']);
  });
  /** Whether a poll on the list repaints it (its cards read again). */
  const aPollRepaints = async (): Promise<boolean> => {
    const before = theAsked('myRealms').length;
    await call('pollForUpdates');
    await new Promise((resolve) => setTimeout(resolve, 20));
    return theAsked('myRealms').length > before;
  };
  test('on the list it repaints when a part of what the cards show changes, and not when it stays', async () => {
    onScreen('sec-games');
    answers['myRealms'] = () => ok([aRealm('R1', 'G1')]);
    answers['cards'] = () => ok([aGame('G1')]);
    answers['myFlags'] = () => ok([aRealm('R1', 'G1'), aRealm('R2', 'G2')]);
    const games: Record<string, unknown>[] = [{ id: 'G1', turn: 3, status: 'active' }];
    answers['turnAndState'] = () => ok(games);
    const slots = [
      aSlot('G1', 0, { orders_submitted: true }),
      aSlot('G1', 1),
      aSlot('G1', 2),
      aSlot('G1', 3, { is_bot: true }),
    ];
    answers['slots'] = () => ok(slots);
    const dispatches: Record<string, unknown>[] = [];
    answers['dispatches'] = () => ok(dispatches);
    await aPollRepaints();
    expect(await aPollRepaints(), 'nothing changed').toBe(false);
    games.push({ id: 'G2', turn: 0, status: '' });
    expect(await aPollRepaints(), 'a game read at turn 0 and no state, as one not read').toBe(false);
    games.splice(1, 1, { id: 'G2', turn: 1, status: '' });
    expect(await aPollRepaints(), "a game's turn").toBe(true);
    slots.push(aSlot('G2', 0));
    expect(await aPollRepaints(), "a game's first slot").toBe(true);
    slots.push(aSlot('G1', 4));
    expect(await aPollRepaints(), 'one more realm to send its orders').toBe(true);
    dispatches.push({ game_id: 'G1', id: 5, from_index: 1, scope: 'public', to_indexes: [] });
    expect(await aPollRepaints(), 'an unread dispatch').toBe(true);
    expect(await aPollRepaints(), 'nothing changed again').toBe(false);
  });
  test("on an open report it only shows the banner when the realm's game has moved past the turn it opened at", async () => {
    onScreen('sec-report');
    const banner = theElement('new-turn-banner');
    banner.style.display = 'none';
    answers['myFlags'] = () => ok([aRealm('R1', 'G1')]);
    answers['turnAndState'] = () => ok([{ id: 'G1', turn: 4, status: 'active' }]);
    stage('currentGamePlayer = { id: "R1", game_id: "G1", _liveTurn: 4 };');
    await call('pollForUpdates');
    expect(banner.style.display).toBe('none');
    stage('currentGamePlayer = { id: "R1", game_id: "G1", _liveTurn: 3 };');
    await call('pollForUpdates');
    expect(banner.style.display).toBe('flex');
    banner.style.display = 'none';
    stage('currentGamePlayer = { id: "R1", game_id: "G9" };');
    await call('pollForUpdates');
    expect(banner.style.display).toBe('none');
    stage('currentGamePlayer = { id: "R1", game_id: "G1" };');
    await call('pollForUpdates');
    expect(banner.style.display).toBe('flex');
    onScreen('sec-games');
  });
  test('a read that throws is let go until the next tick', async () => {
    answers['myFlags'] = () => {
      throw new Error('the network is down');
    };
    await expect(call('pollForUpdates')).resolves.toBeUndefined();
  });
  test('the offer: open shows its question, accepted or refused hides the banner', async () => {
    const banner = theElement('gm-offer-banner');
    answers['offer'] = () => ok({ accepted_at: null });
    await call('loadAllGames');
    expect(theAsked('offer')).toEqual([['U1']]);
    expect(banner.style.display).toBe('block');
    expect(theElement('gm-offer-ask').style.display).toBe('block');
    expect(theElement('gm-offer-done').style.display).toBe('none');
    theElement('gm-offer-ask').style.display = 'none';
    theElement('gm-offer-done').style.display = 'block';
    await call('loadAllGames');
    expect(theElement('gm-offer-ask').style.display).toBe('block');
    expect(theElement('gm-offer-done').style.display).toBe('none');
    answers['offer'] = () => ok({ accepted_at: '2026-11-01T00:00:00Z' });
    await call('loadAllGames');
    expect(banner.style.display).toBe('none');
    answers['offer'] = () => refused('no offer');
    banner.style.display = 'block';
    await call('loadAllGames');
    expect(banner.style.display).toBe('none');
  });
});

describe("the join form's descriptions", () => {
  test('each select shows its choice in words; one with no words shows none; with no select or no box, nothing', () => {
    const cases = [
      ['join-alignment', 'updateAlignmentDesc', 'Neutral', 'The merchant crown'],
      ['join-race', 'updateRaceDesc', 'Dwarven', 'The anvil.'],
      ['join-temper', 'updateTemperDesc', 'Brave', 'The soldier.'],
    ] as const;
    for (const [id, fn, choice, words] of cases) {
      const sel = theElement(id);
      const desc = theElement(`${id}-desc`);
      sel.insertAdjacentHTML('beforeend', '<option value="Nobody">Nobody</option>');
      Reflect.set(sel, 'value', choice);
      call(fn);
      expect(desc.textContent).toContain(words);
      Reflect.set(sel, 'value', 'Nobody');
      call(fn);
      expect(desc.innerHTML).toBe('');
      Reflect.set(sel, 'value', choice);
      const holder = doc.createElement('div');
      desc.replaceWith(holder);
      call(fn);
      expect(desc.innerHTML).toBe('');
      holder.replaceWith(desc);
      sel.remove();
      call(fn);
      expect(desc.innerHTML).toBe('');
      holder.append(sel);
      doc.body.append(holder);
    }
  });
});

describe('Save and Submit', () => {
  const form = (html: string): void => {
    doc.getElementById('kc-test-form')?.remove();
    doc.body.insertAdjacentHTML('beforeend', `<div id="kc-test-form">${html}</div>`);
  };
  const theSaved = (what: 'draft' | 'submit'): Record<string, unknown> => {
    const last = theAsked(what).at(-1);
    if (!last) throw new Error(`nothing sent to ${what}`);
    return JSON.parse(String(last[2])) as Record<string, unknown>;
  };
  /** The game and the turn each save of `what` named. */
  const theGameAndTurnAsked = (what: string): unknown[][] => theAsked(what).map((args) => args.slice(0, 2));
  /** The game the orders are saved in, as the stand-in holds it now. */
  const theGame = (): AGame => {
    const g = ordersWorld.games[0];
    if (!g) throw new Error('no game');
    return g;
  };
  /** The realm R1, as the stand-in holds it now. */
  const theRealmNow = (): ARealm => {
    const r = ordersWorld.realms[0];
    if (!r) throw new Error('no realm');
    return r;
  };
  /** A turn mode whose deadline passed long ago. */
  const A_PASSED_DEADLINE = { turnMode: { mode: 'deadline', nextDeadlineAt: '2000-01-01T20:00:00.000Z' } };
  const hero = { id: 'h1', name: 'Arlen', locationId: 7 };
  beforeEach(() => {
    theElement('prev-report-banner').style.display = 'none';
    stage('reckoningCall = false; concedeGame = false;');
  });

  test('a draft with no seat, or of a past turn, is not saved', async () => {
    stage(`currentReport = ${JSON.stringify({ characters: [hero] })};`);
    form('');
    await call('doSaveOrders');
    stage('currentGamePlayer = { id: "R1", game_id: "G1" };');
    theElement('prev-report-banner').style.display = 'block';
    await call('doSaveOrders');
    expect(theAsked('draft')).toEqual([]);
  });
  test("a draft: each phase's order and its words, the encounter plan's defaults, the heir's points, and its turn", async () => {
    const heir = { id: 'h2', _isHeir: true, skills: { Melee: 2 }, _heirBase: { Melee: 1 } };
    const bare = { id: 'h3', _isHeir: true };
    stage(`currentReport = ${JSON.stringify({ turn: 4, characters: [hero, heir, bare] })};`);
    stage('currentGamePlayer = { id: "R1", game_id: "G1" };');
    form(`<select id="po-action-h1-0"><option value="Move">Move</option></select>
      <input id="po-target-h1-0" value="12">
      <input type="hidden" id="ep-tactics-h1" value="">
      <input id="ep-notes-h1" value="">
      <input type="hidden" id="ep-preschool-h1" value="FIRE">
      <select id="ep-duel-h1"><option value="">none</option></select>
      <select id="ep-evilmode-h1"><option value="">none</option></select>
      <input type="hidden" id="ep-tactics-h2" value="AR,ME">
      <input id="ep-notes-h2" value="hold the ford">
      <select id="ep-victors-choice-h2"><option value="mercy">Mercy</option></select>
      <input type="hidden" id="ep-tactics-h3" value="DF">
      <select id="ep-take-captives-h3"><option value="slay">Slay as before</option></select>
      <button type="button" id="ransom-pay-h3" aria-pressed="true"></button>`);
    ordersWorld.games.splice(0, 1, { ...theGame(), turn: 4 });
    await call('doSaveOrders');
    const saved = theSaved('draft');
    expect(theGameAndTurnAsked('draft'), "through the database's function, for the game and the form's turn").toEqual([
      ['G1', 4],
    ]);
    expect(theRealmNow()).toMatchObject({ orders: JSON.stringify(saved), orders_submitted: false });
    expect(saved['forTurn']).toBe(4);
    const orders = saved['orders'] as Record<string, Record<string, unknown>[]>;
    expect(orders['h1']?.[0]).toEqual({ action: 'Move', target: '12', extra: '', desc: 'Move — 12' });
    expect(orders['h1']?.[1]).toEqual({ action: '', target: '', extra: '', desc: '' });
    expect(saved['encounterPlans']).toEqual({
      h1: { tactics: ['ME', 'CS:fire'], notes: '', duelStance: 'refuse' },
      h2: { tactics: ['AR', 'ME'], notes: 'hold the ford', duelStance: 'refuse', victorsChoice: 'mercy' },
      h3: { tactics: ['DF'], notes: '', duelStance: 'refuse', takeCaptives: false },
    });
    expect(saved['payRansoms'], 'Pay the Ransom, pressed').toEqual(['h3']);
    expect(saved['kingSkills']).toEqual({
      h2: { skills: { Melee: 2 }, pending: 0, name: '', temper: '', base: { Melee: 1 } },
      h3: { skills: {}, pending: 0, name: '', temper: '', base: {} },
    });
    expect(stage('currentGamePlayer.orders')).toBe(JSON.stringify(saved));
    expect(textOf('report-status-pill')).toBe('⏳ Orders needed');
    expect(theElement('save-msg').style.display).toBe('block');
  });
  test('R-582: the box "only if I won the battle before it" of a Move or a Forced March is saved as its extra choice only when ticked', async () => {
    stage(`currentReport = ${JSON.stringify({ turn: 4, characters: [hero] })};`);
    stage('currentGamePlayer = { id: "R1", game_id: "G1" };');
    form(`<select id="po-action-h1-0"><option value="Move">Move</option></select>
      <input id="po-target-h1-0" value="prov:12">
      <input type="checkbox" id="po-extra-h1-0" value="only-if-won">
      <select id="po-action-h1-1"><option value="Move">Move</option></select>
      <input id="po-target-h1-1" value="prov:13">
      <input type="checkbox" id="po-extra-h1-1" value="only-if-won" checked>
      <select id="po-action-h1-2"><option value="Forced March">Forced March</option></select>
      <input id="po-target-h1-2" value="14">
      <input type="checkbox" id="po-extra-h1-2" value="only-if-won" checked>`);
    ordersWorld.games.splice(0, 1, { ...theGame(), turn: 4 });
    await call('doSaveOrders');
    const orders = theSaved('draft')['orders'] as Record<string, Record<string, unknown>[]>;
    expect(orders['h1']?.slice(0, 3).map((o) => [o['extra'], o['desc']])).toEqual([
      ['', 'Move — prov:12'],
      ['only-if-won', 'Move — prov:13 — only if I won the battle before it'],
      ['only-if-won', 'Forced March — 14 — only if I won the battle before it'],
    ]);
  });
  test("a draft's turn: the live turn, else the report's, else 1, named to the database too", async () => {
    stage('currentGamePlayer = { id: "R1", game_id: "G1", orders: "old" };');
    form('');
    for (const [report, turn] of [
      [{ _liveTurn: 6, turn: 4 }, 6],
      [{ _liveTurn: 0, turn: 4 }, 4],
      [{}, 1],
    ] as const) {
      ordersWorld.games.splice(0, 1, { ...theGame(), turn });
      stage(`currentReport = ${JSON.stringify(report)};`);
      await call('doSaveOrders');
      expect(theSaved('draft')['forTurn']).toBe(turn);
      expect(theGameAndTurnAsked('draft').at(-1)).toEqual(['G1', turn]);
    }
  });
  test("a draft refused, its turn moved on or its deadline passed, keeps the old draft and says why in the function's words", async () => {
    stage('currentGamePlayer = { id: "R1", game_id: "G1", orders: "old" }; currentReport = { _liveTurn: 3 };');
    theElement('orders-msg').innerHTML = '';
    form('');
    ordersWorld.games.splice(0, 1, { ...theGame(), turn: 4 });
    await call('doSaveOrders');
    expect(theGameAndTurnAsked('draft')).toEqual([['G1', 3]]);
    expect(stage('currentGamePlayer.orders')).toBe('old');
    expect(textOf('orders-msg')).toBe(`Error: ${REFUSED.theTurn(3, 4)}`);
    ordersWorld.games.splice(0, 1, { ...theGame(), turn: 3, meta: A_PASSED_DEADLINE });
    await call('doSaveOrders');
    expect(stage('currentGamePlayer.orders')).toBe('old');
    expect(textOf('orders-msg')).toBe(`Error: ${REFUSED.late}`);
    expect(theRealmNow().orders).toBeNull();
  });
  test('signed out in another tab, Save, Submit and Revise say so on the order form, and what was typed stays (R-294)', async () => {
    stage(`currentReport = ${JSON.stringify({ _liveTurn: 3, characters: [hero] })};`);
    stage('currentGamePlayer = { id: "R1", game_id: "G1", orders: "old" };');
    form('<input id="po-target-h1-0" value="12">');
    call('show', 'sec-report');
    // the game holds no realm for an account that isn't signed in, as the database's function finds it
    ordersWorld.realms.splice(0, Infinity);
    for (const fn of ['doSaveOrders', 'doSubmitOrders', 'reviseOrders']) {
      theBrowser.keepsTheSession = false;
      theElement('orders-msg').innerHTML = '';
      await call(fn);
      expect(textOf('orders-msg'), fn).toBe('You were signed out. Please sign in again.');
      expect(theElement('sec-report').classList.contains('section-active'), `${fn}: still on the form`).toBe(true);
      expect(doc.getElementById('po-target-h1-0')?.getAttribute('value'), fn).toBe('12');
      expect(stage('currentGamePlayer.orders'), fn).toBe('old');
      theBrowser.keepsTheSession = true;
      await call(fn);
      expect(textOf('orders-msg'), `${fn}: still signed in, the database's words`).toMatch(/^Error: /);
    }
  });
  test("Submit on a form whose turn has moved on is refused in the function's words; with no seat it asks nothing; each rebuilds the button", async () => {
    stage(`currentReport = ${JSON.stringify({ _liveTurn: 3, characters: [] })};`);
    stage('currentGamePlayer = { id: "R1", game_id: "G1" };');
    form('');
    ordersWorld.games.splice(0, 1, { ...theGame(), turn: 4 });
    await call('doSubmitOrders');
    expect(theGameAndTurnAsked('submit'), "the form's turn, not the game's").toEqual([['G1', 3]]);
    expect(textOf('orders-msg')).toBe(`Error: ${REFUSED.theTurn(3, 4)}`);
    expect(textOf('orders-submit-wrap')).toContain('Submit Orders for Turn 3');
    expect(theRealmNow()).toMatchObject({ orders: null, orders_submitted: false });
    stage('currentGamePlayer = { game_id: "G1" };');
    await call('doSubmitOrders');
    expect(textOf('orders-msg')).toBe('Session error — please reload the page.');
    stage('currentGamePlayer = null;');
    await call('doSubmitOrders');
    expect(textOf('orders-msg')).toBe('Session error — please reload the page.');
    expect(textOf('orders-submit-wrap')).toContain('Submit Orders for Turn 3');
    expect(theAsked('submit')).toHaveLength(1);
  });
  test("Submit sends each hero's orders, the Spy's target by name, a lair's province, and the cards' orders", async () => {
    const spied = { id: 'v9', name: 'Mara' };
    stage(`currentReport = ${JSON.stringify({ turn: 3, characters: [hero], visibleChars: [spied, { id: 'v8' }] })};`);
    stage('currentGamePlayer = { id: "R1", game_id: "G1" };');
    form(`<select id="po-action-h1-0"><option value="Spy">Spy</option></select>
      <input id="po-target-h1-0" value="char:v9">
      <select id="po-action-h1-1"><option value="Spy">Spy</option></select>
      <input id="po-target-h1-1" value="char:v8">
      <select id="po-action-h1-2"><option value="Search Lair">Search Lair</option></select>
      <input id="po-target-h1-2" value="0">
      <select id="po-action-h1-3"><option value="Attack">Attack</option></select>
      <input id="po-target-h1-3" value="9">
      <div id="hired-hero-orders-a"><select id="po-action-hired_5-0"><option value="Rest">Rest</option></select></div>
      <input type="hidden" id="ep-tactics-hired_5" value="">
      <input type="hidden" id="ep-preschool-hired_5" value="Ice">
      <select id="ep-evilmode-hired_5"><option value="loot">loot</option></select>
      <div id="hired-hero-orders-b"></div>
      <div id="hired-hero-orders-c"><select id="po-action-hired_8-0"><option value="Rest">Rest</option></select></div>
      <input type="hidden" id="ep-tactics-hired_8" value="DF">
      <div id="resurrect-orders-a"><select id="po-action-resurrect_6-0"><option value="">none</option></select></div>
      <input type="hidden" id="ep-tactics-resurrect_6" value="AR">
      <input id="ep-notes-resurrect_6" value="rise">
      <div id="resurrect-orders-b"></div>
      <div id="charm-orders-a"><select id="po-action-charm_7-0"><option value="Explore">Explore</option></select></div>
      <input type="hidden" id="ep-tactics-charm_7" value="">
      <select id="ep-duel-charm_7"><option value="accept">accept</option></select>
      <div id="charm-orders-b"></div>`);
    await call('doSubmitOrders');
    const sent = theSaved('submit');
    expect(theGameAndTurnAsked('submit')).toEqual([['G1', 3]]);
    expect(theRealmNow()).toMatchObject({ orders: JSON.stringify(sent), orders_submitted: true });
    const orders = sent['orders'] as Record<string, Record<string, unknown>[]>;
    expect(orders['h1']?.map((o) => o['desc'])).toEqual([
      'Spy — on Mara',
      'Spy',
      'Search Lair — 0',
      'Attack — 9',
      'Defend',
    ]);
    expect(orders['h1']?.[2]?.['prov']).toBe(7);
    expect(orders['hired_5']?.map((o) => o['action'])).toEqual(['Rest', 'Defend', 'Defend', 'Defend', 'Defend']);
    expect(orders['resurrect_6']?.[0]).toEqual({ action: 'Defend', target: '', extra: '', desc: '' });
    expect(orders['charm_7']?.[0]?.['action']).toBe('Explore');
    // an old page's doctrine select (ep-evilmode-…) is not read: the encounter plan carries no conquest doctrine
    expect(sent['encounterPlans']).toEqual({
      hired_5: { tactics: ['ME', 'CS:ice'], notes: '', duelStance: 'refuse' },
      hired_8: { tactics: ['DF'], notes: '', duelStance: 'refuse' },
      resurrect_6: { tactics: ['AR'], notes: 'rise', duelStance: 'refuse' },
      charm_7: { tactics: ['ME'], notes: '', duelStance: 'accept' },
    });
    expect(sent['forTurn']).toBe(3);
    expect(textOf('orders-msg')).toBe('');
    expect(textOf('orders-submit-wrap')).toContain('Orders submitted successfully!');
    expect(stage('currentGamePlayer.orders')).toBe(JSON.stringify(sent));
    expect(stage('currentGamePlayer.orders_submitted')).toBe(true);
  });
  test("Submit after the deadline is refused in the function's words; Cancel empties the message and rebuilds the button", async () => {
    stage(`currentReport = ${JSON.stringify({ turn: 3, characters: [] })};`);
    stage('currentGamePlayer = { id: "R1", game_id: "G1" };');
    form('');
    ordersWorld.games.splice(0, 1, { ...theGame(), meta: A_PASSED_DEADLINE });
    await call('doSubmitOrders');
    expect(textOf('orders-msg')).toBe(`Error: ${REFUSED.late}`);
    expect(theRealmNow()).toMatchObject({ orders: null, orders_submitted: false });
    expect(textOf('orders-submit-wrap')).toContain('Submit Orders for Turn 3');
    call('cancelSubmit');
    expect(textOf('orders-msg')).toBe('');
    stage('currentReport = null;');
    call('cancelSubmit');
    expect(textOf('orders-submit-wrap')).toContain('Submit Orders for Turn 1');
  });
  test('Submit marks its button as saving while it asks, and a report with no turn sends turn 1', async () => {
    stage(`currentReport = ${JSON.stringify({ characters: [] })};`);
    stage('currentGamePlayer = { id: "R1", game_id: "G1" };');
    form('');
    call('cancelSubmit');
    let seen: unknown[] = [];
    whileSaving['submit'] = () => {
      const btn = theElement('submit-btn');
      seen = [Reflect.get(btn, 'disabled'), btn.textContent];
    };
    ordersWorld.games.splice(0, 1, { ...theGame(), turn: 1 });
    await call('doSubmitOrders');
    expect(seen).toEqual([true, 'Saving…']);
    expect(theSaved('submit')['forTurn']).toBe(1);
  });
  test("Revise opens the submitted orders again through the database's function, for the form's turn, the orders kept", async () => {
    ordersWorld.realms.splice(0, 1, { ...theRealmNow(), orders: '{"forTurn":3}', orders_submitted: true });
    stage(`currentReport = ${JSON.stringify({ _liveTurn: 3, turn: 2, characters: [] })};`);
    stage(`currentGamePlayer = { id: "R1", game_id: "G1", orders: '{"forTurn":3}', orders_submitted: true };`);
    await call('reviseOrders');
    expect(theAsked('revise')).toEqual([['G1', 3]]);
    expect(theRealmNow()).toMatchObject({ orders: '{"forTurn":3}', orders_submitted: false });
    expect(textOf('orders-msg')).toContain('Revising orders');
    expect(textOf('report-status-pill')).toBe('⏳ Orders needed');
  });
  test("Revise refused, its turn moved on or its deadline passed, says why in the function's words; the orders stay submitted", async () => {
    ordersWorld.realms.splice(0, 1, { ...theRealmNow(), orders: '{"forTurn":3}', orders_submitted: true });
    stage(`currentReport = ${JSON.stringify({ _liveTurn: 3, characters: [] })};`);
    stage(`currentGamePlayer = { id: "R1", game_id: "G1", orders: '{"forTurn":3}', orders_submitted: true };`);
    ordersWorld.games.splice(0, 1, { ...theGame(), turn: 4 });
    await call('reviseOrders');
    expect(theAsked('revise')).toEqual([['G1', 3]]);
    expect(textOf('orders-msg')).toBe(`Error: ${REFUSED.theTurn(3, 4)}`);
    ordersWorld.games.splice(0, 1, { ...theGame(), turn: 3, meta: A_PASSED_DEADLINE });
    await call('reviseOrders');
    expect(textOf('orders-msg')).toBe(`Error: ${REFUSED.late}`);
    expect(theRealmNow().orders_submitted).toBe(true);
  });
});
