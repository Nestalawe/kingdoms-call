// The league's outside seats (tools/the-league/the-leagues-outside-seats-the-scripted-realm-and-a-recorded-realm.ts):
// a seat is named as a bot version (a weights file, or newest), `scripted`, or "recording <file>"; the scripted realm
// holds realm 0 of every deal and a recording its own game's deal, each the same in both games of a deal while the
// versions swap on the other realms; a recorded order the changed game no longer allows is played as Defend and
// counted, and past its last turn the recorded realm Defends; the report gives the share refused beside its answer.
// Level 1 (unit): each part is a pure function of a staged report, a stand-in form's verdicts and made-up results. The
// booted form's own verdicts are
// tests/page/claudes-orders-file-refused-where-the-booted-form-would-refuse-it-the-rest-kept.test.ts's; a league with
// outside seats on real games hangs on the seeds, so no test asserts its verdict (the PR quotes a run).
import { describe, expect, test } from 'vitest';
import type { TheFormsVerdict } from '../../tools/claudes-turns/the-orders-the-booted-form-offers-a-realms-heroes.ts';
import type { AnOrdersFile } from '../../tools/claudes-turns/an-orders-file-checked-as-the-player-portals-form-would.ts';
import { matrix } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import {
  theDealOfARecording,
  theLeaguesGames,
  theLeaguesGamesInBrief,
  theSeatsOfALeagueGame,
  withTheScriptedRealmInEveryGame,
  playALeagueGame,
  type AnEngineALeagueGameIsPlayedOn,
  type ALeagueGamesResult,
} from '../../tools/the-league/the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';
import {
  aRecordedTurnAsTheChangedGameAllowsIt,
  DEFEND,
  theOrdersPastARecordingsLastTurn,
  theRecordedRealmsOrders,
  theSeatNamed,
} from '../../tools/the-league/the-leagues-outside-seats-the-scripted-realm-and-a-recorded-realm.ts';
import {
  theLeaguesReport,
  theLeaguesReportInMarkdown,
} from '../../tools/the-league/the-leagues-report-each-figure-judged-better-no-different-or-worse.ts';

describe('a seat of the league is named', () => {
  test('as a bot version, the scripted realm, or a recording with its file', () => {
    expect(theSeatNamed('newest')).toEqual({ kind: 'a bot version', named: 'newest' });
    expect(theSeatNamed('weights/a-tuned-version.json')).toEqual({
      kind: 'a bot version',
      named: 'weights/a-tuned-version.json',
    });
    expect(theSeatNamed('scripted')).toEqual({ kind: 'scripted' });
    expect(theSeatNamed('recording tests/fixtures/the-games-claudes-tools-recorded-turn-by-turn/a-game.json')).toEqual({
      kind: 'recording',
      file: 'tests/fixtures/the-games-claudes-tools-recorded-turn-by-turn/a-game.json',
    });
  });
  test('a recording with no file, or nothing at all, is refused', () => {
    expect(() => theSeatNamed('recording')).toThrow(/names its file/);
    expect(() => theSeatNamed('  ')).toThrow(/a seat is/);
  });
});

describe('an outside seat holds its realm in both games of a deal, the versions swapped on the others', () => {
  test('the scripted realm holds realm 0 of every deal, its game a scripted one', () => {
    const games = withTheScriptedRealmInEveryGame(theLeaguesGames('quick'));
    expect(games).toHaveLength(112);
    for (const g of games) {
      expect([g.group, g.versions[0], g.outside]).toEqual(['scripted', 'outside', { seat: 'scripted' }]);
      expect(g.versions.slice(1)).toEqual(
        g.versions.slice(1).map((_, i) => (((i + 1) % 2 === 0) === (g.side === 'as dealt') ? 'old' : 'new')),
      );
    }
    const [asDealt] = games;
    if (!asDealt) throw new Error('no games');
    // no weights are handed for the realm the scripted orders play
    expect(Object.keys(theSeatsOfALeagueGame(asDealt, { old: { weights: 1 }, new: { weights: 2 } }))).toEqual([
      '1',
      '2',
    ]);
  });
  test("a recording's deal is its own game on its own seed, played as dealt and mirrored", () => {
    const spec = matrix('A').find((g) => g.id === 'scripted-05');
    if (!spec) throw new Error('no scripted-05');
    const [a, b] = theDealOfARecording({ ...spec, seed: 1053 }, 0, 'a-game.json', 1);
    expect([a?.id, b?.id, a?.seed, b?.seed, a?.deal]).toEqual([
      'recording-01a',
      'recording-01b',
      1053,
      1053,
      'recording-01',
    ]);
    expect(a?.versions).toEqual(['outside', 'new', 'old', 'new']);
    expect(b?.versions).toEqual(['outside', 'old', 'new', 'old']);
    expect(a?.outside).toEqual({ seat: 'recording', file: 'a-game.json' });
  });
  test('a game an outside seat wins is won by neither version', () => {
    const won = (winner: number) =>
      ({ winner, ended: true, versions: ['outside', 'new', 'old'] }) as unknown as ALeagueGamesResult;
    expect(theLeaguesGamesInBrief([won(0), won(1), won(2)]).wonBy).toEqual({ old: 1, new: 1 });
  });
});

// A staged report: the realm has Aldric (alive) and Bertram (fallen); hero 7 was the realm's in the recorded game only.
const REPORT = {
  playerIndex: 0,
  characters: [
    { id: 1, name: 'Aldric', alive: true },
    { id: 2, name: 'Bertram', alive: false },
    { id: 4, name: 'Corwin', alive: true },
  ],
};
const order = (action: string, target = '') => ({ action, target });
const sent = (action: string, target = '') => ({ action, target, extra: '', desc: action });
const RECORDED: { turn: number; chose: AnOrdersFile; sent: unknown } = {
  turn: 3,
  chose: {
    names: { '1': 'Aldric', '2': 'Bertram', '4': 'Dunstan', '7': 'Edric' },
    orders: {
      '1': [order('Move', '12'), order('Explore'), null, null, null],
      '2': [order('Rest'), null, null, null, null],
      '4': [order('Rest'), order('Rest'), null, null, null],
      '7': [order('Explore'), null, null, null, null],
      // a hero Aldric hires this turn, by the form's card id: the form judges his card as it judges a hero
      hired_9_via_1_ph0: [null, order('Explore'), null, null, null],
    },
    plans: {},
    heirPoints: {},
    discoveryChoices: {},
    diplomacy: {},
  },
  sent: {
    orders: {
      '1': [sent('Move', '12'), sent('Explore'), DEFEND, DEFEND, DEFEND],
      '2': [sent('Rest'), DEFEND, DEFEND, DEFEND, DEFEND],
      '4': [sent('Rest'), sent('Rest'), DEFEND, DEFEND, DEFEND],
      '7': [sent('Explore'), DEFEND, DEFEND, DEFEND, DEFEND],
      hired_9_via_1_ph0: [DEFEND, sent('Explore'), DEFEND, DEFEND, DEFEND],
    },
    encounterPlans: {
      '2': { tactics: ['ME'], notes: '', duelStance: 'accept' },
      '4': { tactics: ['FI'], notes: '', duelStance: 'refuse' },
    },
    forTurn: 3,
    diplomacy: {},
  },
};

describe('a recorded order the changed game no longer allows', () => {
  test('is played as Defend, and counted', async () => {
    const asked: string[] = [];
    // the stand-in form: Aldric may no longer Explore in his second phase (the Move took him somewhere else)
    const form = {
      judge: (_r: Record<string, unknown>, turn: number, orders: AnOrdersFile['orders']) => {
        asked.push(`turn ${String(turn)}: ${Object.keys(orders).join(',')}`);
        const verdicts: Record<string, TheFormsVerdict[]> = {};
        for (const id of Object.keys(orders))
          verdicts[id] =
            id === '1'
              ? ['taken', 'not in his orders', 'taken', 'taken', 'taken']
              : ['taken', 'taken', 'taken', 'taken', 'taken'];
        return Promise.resolve(verdicts);
      },
    };
    const played = await aRecordedTurnAsTheChangedGameAllowsIt(form, REPORT, RECORDED);
    // only the heroes still the realm's, alive and so named are asked of the form, and the hero hired this turn
    expect(asked).toEqual(['turn 3: 1,hired_9_via_1_ph0']);
    expect(played.sent.orders['1']).toEqual([sent('Move', '12'), DEFEND, DEFEND, DEFEND, DEFEND]);
    // Bertram has fallen, and hero 7 is not the realm's: neither is sent, nor Bertram's plan
    expect(Object.keys(played.sent.orders).sort()).toEqual(['1', '4', 'hired_9_via_1_ph0']);
    // hero 4 is now Corwin, not the recorded Dunstan: his id is another man's, so he Defends, keeping the plan sent
    expect(played.sent.orders['4']).toEqual([DEFEND, DEFEND, DEFEND, DEFEND, DEFEND]);
    expect(played.sent.encounterPlans).toEqual({ '4': { tactics: ['FI'], notes: '', duelStance: 'refuse' } });
    // the form takes the hired hero's order here: it goes as recorded
    expect(played.sent.orders['hired_9_via_1_ph0']).toEqual([DEFEND, sent('Explore'), DEFEND, DEFEND, DEFEND]);
    // 7 orders recorded: Aldric's Explore, Bertram's Rest, Dunstan's two and Edric's Explore refused
    expect([played.orders, played.refusedOrders, played.refused.length]).toEqual([7, 5, 4]);
    // the recording itself is left as it was
    expect((RECORDED.sent as { orders: Record<string, unknown> }).orders['7']).toBeDefined();
  });
  test("a hired hero's order the form refuses (no order this turn hires him) is played as Defend, and counted", async () => {
    const form = {
      judge: (_r: Record<string, unknown>, _turn: number, orders: AnOrdersFile['orders']) => {
        const verdicts: Record<string, TheFormsVerdict[]> = {};
        for (const id of Object.keys(orders))
          verdicts[id] = id.startsWith('hired_')
            ? ['taken', 'no card in the form', 'taken', 'taken', 'taken']
            : ['taken', 'taken', 'taken', 'taken', 'taken'];
        return Promise.resolve(verdicts);
      },
    };
    const played = await aRecordedTurnAsTheChangedGameAllowsIt(form, REPORT, RECORDED);
    expect(played.sent.orders['hired_9_via_1_ph0']).toEqual([DEFEND, DEFEND, DEFEND, DEFEND, DEFEND]);
    expect(played.refused.at(-1)).toMatchObject({ hero: 'hired_9_via_1_ph0', phase: 1 });
    // Bertram's Rest, Dunstan's two and Edric's Explore refused whole, and the hired hero's Explore
    expect([played.orders, played.refusedOrders, played.refused.length]).toEqual([7, 5, 4]);
  });
  test('past its last turn the recorded realm Defends with each living hero', () => {
    expect(theOrdersPastARecordingsLastTurn(REPORT, 9)).toEqual({
      orders: { '1': Array(5).fill(DEFEND), '4': Array(5).fill(DEFEND) },
      encounterPlans: {},
      forTurn: 9,
      diplomacy: {},
    });
  });
});

/** A stand-in form that takes every order, counting the turns it is asked to judge. */
function aFormThatTakesEveryOrder() {
  const judged: number[] = [];
  const form = {
    judge: (_r: Record<string, unknown>, turn: number, orders: AnOrdersFile['orders']) => {
      judged.push(turn);
      const verdicts: Record<string, TheFormsVerdict[]> = {};
      for (const id of Object.keys(orders)) verdicts[id] = ['taken', 'taken', 'taken', 'taken', 'taken'];
      return Promise.resolve(verdicts);
    },
  };
  return { judged, theForm: () => Promise.resolve(form) };
}

describe("a recording's realm, turn by turn in a league game", () => {
  const TURN_1 = { ...RECORDED, turn: 1, sent: { ...(RECORDED.sent as object), forTurn: 1 } };
  const TURN_2 = { ...RECORDED, turn: 2 };
  test('turn 1 goes as recorded, unjudged; then the form judges each turn; past the last, every hero Defends', async () => {
    const { judged, theForm } = aFormThatTakesEveryOrder();
    const realm = theRecordedRealmsOrders({ realm: 0, turns: [TURN_1, TURN_2] }, 'a-game.json', theForm);
    expect(await realm.ordersFor(1, null)).toBe(TURN_1.sent);
    expect(judged).toEqual([]);
    const second = (await realm.ordersFor(2, REPORT)) as { orders: Record<string, unknown> };
    expect(judged).toEqual([2]);
    expect(Object.keys(second.orders).sort()).toEqual(['1', '4', 'hired_9_via_1_ph0']);
    expect(await realm.ordersFor(3, REPORT)).toEqual(theOrdersPastARecordingsLastTurn(REPORT, 3));
    expect(realm.whatItDid()).toEqual({
      seat: 'recording',
      realm: 0,
      file: 'a-game.json',
      orders: 14,
      // the form takes every order here: only the heroes refused whole (Bertram's 1, Dunstan's 2, Edric's 1)
      refusedOrders: 4,
      turnsPastItsLast: 1,
    });
  });
  test('from turn 2 a turn with no report for the realm is refused', async () => {
    const realm = theRecordedRealmsOrders(
      { realm: 0, turns: [TURN_1, TURN_2] },
      'a-game.json',
      aFormThatTakesEveryOrder().theForm,
    );
    await expect(realm.ordersFor(2, null)).rejects.toThrow(/no report for turn 2/);
  });
  test("the league's loop hands it no report on turn 1, then the report its realm read after each turn", async () => {
    const [game] = withTheScriptedRealmInEveryGame(theLeaguesGames('quick'));
    if (!game) throw new Error('no games');
    const realms = [{ alignment: 'Divine' }, { alignment: 'Good' }, { alignment: 'Druidic' }];
    const world = { provinces: [0, 1, 2].map((owner) => ({ owner, terrain: 'plain' })) };
    const characters = [0, 1, 2].map((player) => ({ player, alive: true }));
    const engine: AnEngineALeagueGameIsPlayedOn = {
      newWorld: () => JSON.stringify({ turn: 1, players: realms, world, characters }),
      play(state) {
        const { turn } = JSON.parse(state) as { turn: number };
        const gameOver = turn === 3 ? { turn, byReckoning: true, winner: 1, standings: [] } : undefined;
        return {
          S2: { turn: turn + 1, players: realms, world, characters, ...(gameOver ? { gameOver } : {}) },
          reports: { 0: { after: turn }, 1: { after: -turn } },
        };
      },
    };
    const handed: unknown[] = [];
    const recorded = {
      realm: 0,
      ordersFor: (_turn: number, report: Record<string, unknown> | null) => {
        handed.push(report);
        return Promise.resolve({});
      },
      whatItDid: () => ({ seat: 'recording' as const, realm: 0 }),
    };
    const old = { weights: { a: 1 } };
    const r = await playALeagueGame(engine, game, { old, new: old }, 30, recorded);
    expect(r.turns).toBe(3);
    expect(handed).toEqual([null, { after: 1 }, { after: 2 }]);
  });
});

describe("the league's report gives each outside seat beside its answer", () => {
  const aGame = (side: 'as dealt' | 'mirrored', outside: ALeagueGamesResult['outside']): ALeagueGamesResult => ({
    id: `recording-01${side === 'as dealt' ? 'a' : 'b'}`,
    deal: 'recording-01',
    side,
    seed: 1053,
    realms: 4,
    mode: 'normal',
    versions: ['outside', 'new', 'old', 'new'],
    ...(outside ? { outside } : {}),
    turns: 20,
    ended: false,
    winner: null,
    stats: { old: {}, new: {} },
  });
  test("a recording's share of orders refused, and the scripted realm's note that it reads the whole game", () => {
    const results = [
      aGame('as dealt', {
        seat: 'recording',
        realm: 0,
        file: 'a-game.json',
        orders: 20,
        refusedOrders: 3,
        turnsPastItsLast: 14,
      }),
      aGame('mirrored', {
        seat: 'recording',
        realm: 0,
        file: 'a-game.json',
        orders: 20,
        refusedOrders: 2,
        turnsPastItsLast: 14,
      }),
      aGame('as dealt', { seat: 'scripted', realm: 0 }),
    ];
    const markdown = theLeaguesReportInMarkdown(theLeaguesReport(results));
    const answer = markdown.slice(0, markdown.indexOf('## Each figure'));
    expect(answer).toContain(
      'The recording a-game.json held its realm in 2 games, playing 40 recorded orders in all (each game plays them afresh): the changed game no longer allowed 5 (13 in 100), each played as Defend; past its last turn it Defended for 28 turns.',
    );
    expect(answer).toContain(
      'The scripted realm held realm 0 in 1 games. It reads the whole saved game, not only what its realm may see',
    );
  });
  test('a league with no outside seat says nothing of one', () => {
    const markdown = theLeaguesReportInMarkdown(theLeaguesReport([aGame('as dealt', undefined)]));
    expect(markdown).not.toMatch(/recording|scripted realm/);
  });
});
