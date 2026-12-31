// The balance matrix's statistics (tools/the-seeded-games-their-setup-and-their-figures/stats.ts), from a small made-up
// game of two realms and two turns whose figures are worked out by hand. Level 1 (unit): a pure function on a fixture.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// The balance matrix's statistics from a small made-up game worked out by hand: battles counted once, the leading unit
// type, lairs (the grade beaten by turn 20), deaths, spells by caster, realms at turns 10 and 20 (a shorter game with
// its last turn), chases (the GM log's lines read by the kind each is stored with, not by their words); a missing slice
// is a zero only for counts per game; the scripted cases of a turn, each read from its own hero's lines, a waited chase
// once a turn. TypeScript, in `unit/`
import { describe, expect, test } from 'vitest';
import {
  aStoredLineOfOneOfTheKinds,
  gameStats,
  isShare,
  THE_KINDS_OF_LINE_THE_CHASE_FIGURES_ARE_READ_FROM,
  leadingUnit,
  theScriptedCasesOfATurn,
  valueOf,
  type Battle,
  type GameRecord,
  type TelemetryRow,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';

const battle = (b: Partial<Battle>): Battle => ({
  ph: 0,
  prov: 1,
  terrain: 'hills',
  kind: 'pvp',
  atkPi: 0,
  atkChar: 10,
  defPi: 1,
  defChar: 20,
  won: true,
  atkLost: 1,
  defLost: 2,
  side: 'atk',
  ...b,
});
const snap = (gold: number, chars: { id: number; units: string[] }[] = []) => ({
  gold,
  provinces: gold / 10,
  str: gold * 2,
  titles: gold > 25 ? ['throne'] : [],
  characters: chars.map((c) => ({ id: c.id, units: c.units.map((t) => ({ t })) })),
});
const row = (r: Partial<TelemetryRow> & { turn: number; player_index: number }): TelemetryRow => ({
  pre: snap(0),
  post: snap(0),
  outcomes: {
    battles: { list: [] },
    encounters: { list: [] },
    deaths: { list: [] },
    spells: { list: [] },
    delta: { items: 0 },
  },
  ...r,
});
const outcomes = (o: Partial<TelemetryRow['outcomes']>): TelemetryRow['outcomes'] => ({
  battles: { list: [] },
  encounters: { list: [] },
  deaths: { list: [] },
  spells: { list: [] },
  delta: { items: 0 },
  ...o,
});

// Turn 1: realm 0's archers attack realm 1 and win (a battle both rows list); a neutral guard attacks realm 1 and
// loses (only realm 1's row lists it). Realm 0's hero clears a Weak lair; realm 1's hero dies to it in a Moderate one
// (both rows list the death). Realm 0 casts two spells, one of them also listed in realm 1's row. Turn 2: realm 1 attacks a garrison in the forest and loses.
const pvp = battle({});
const game: GameRecord = {
  telemetry: [
    row({
      turn: 1,
      player_index: 0,
      pre: snap(10, [{ id: 10, units: ['Longbows', 'Pikes', 'Longbows'] }]),
      post: snap(20),
      orders: { chars: { '10': { ph: [{ a: 'encounter' }, null, { a: 'defend' }] } } },
      outcomes: outcomes({
        battles: { list: [pvp] },
        encounters: { list: [{ pi: 0, power: 'Weak', won: true, fled: false, killed: false }] },
        deaths: { list: [{ ph: 1, charId: 21, how: 'neutral' }] },
        spells: {
          list: [
            { pi: 0, school: 'white', ok: true },
            { pi: 0, school: 'white', ok: false },
          ],
        },
        delta: { items: 2 },
      }),
    }),
    row({
      turn: 1,
      player_index: 1,
      pre: snap(10, [{ id: 20, units: ['Guard'] }]),
      post: snap(30),
      orders: { chars: { '20': { ph: [{ a: 'pursue' }] } } },
      outcomes: outcomes({
        battles: {
          list: [
            { ...pvp, side: 'def' },
            battle({
              kind: 'neutral',
              atkPi: null,
              atkChar: 99,
              defChar: 20,
              won: false,
              side: 'def',
              terrain: 'plain',
            }),
          ],
        },
        encounters: { list: [{ pi: 1, power: 'Moderate', won: false, fled: false, killed: true }] },
        deaths: { list: [{ ph: 1, charId: 21, how: 'neutral' }] },
        spells: { list: [{ pi: 0, school: 'white', ok: true }] }, // realm 0's spell, seen from realm 1's row
        delta: { items: -1 },
      }),
    }),
    row({ turn: 2, player_index: 0, post: snap(40) }),
    row({
      turn: 2,
      player_index: 1,
      pre: snap(30, [{ id: 20, units: [] }]),
      post: snap(10),
      outcomes: outcomes({
        battles: {
          list: [battle({ kind: 'garrison', atkPi: 1, atkChar: 20, defPi: 0, won: false, terrain: 'forest' })],
        },
      }),
    }),
  ],
  gmLog: [
    {
      text: '📊 Pursuit — A (Spy 1) closing on B (Spy 0): 75% [roll 20 ✓]',
      kind: 'a chaser rolls to close on his quarry',
    },
    {
      text: '📊 Pursuit — A (Spy 1) closing on B (Spy 0): 75% [roll 90 ✗]',
      kind: 'a chaser rolls to close on his quarry',
    },
    {
      text: 'B slips away through the country around Fen — A keeps the trail but cannot close.',
      kind: "a chaser's quarry slips away",
    },
    {
      text: 'A has a battle on their hands in Fen this season — the chase after B must wait.',
      kind: 'a chaser with a battle on his hands holds the chase over',
    },
    {
      text: 'A closes on B in Fen, but the ground is already a battlefield this season — the reckoning must wait.',
      kind: 'a chaser closes on his quarry on ground already a battlefield',
    },
    { text: 3 },
  ],
  unresolved: [1, 0],
  gameOver: { turn: 2, byReckoning: true },
};
const s = gameStats(game);

describe('battles', () => {
  test('each is counted once: from the attacker, or the defender when the attacker is neutral', () => {
    expect(s['battles: fought']).toEqual([3, 1]);
    expect(s['battles: attacker won']).toEqual([1, 3]);
    expect(s['battles: attacker won | by kind: pvp']).toEqual([1, 1]);
    expect(s['battles: attacker won | by kind: neutral']).toEqual([0, 1]);
    expect(s['battles: attacker won | by terrain: forest']).toEqual([0, 1]);
    expect(s['battles: units lost by the attacker']).toEqual([3, 3]);
    expect(s['battles: units lost by the defender']).toEqual([6, 3]);
    expect(s['battles: provinces left unresolved']).toEqual([1, 1]);
  });

  test("by the realm side's leading unit type, from the start-of-turn army", () => {
    expect(s["battles: attacker won | by the realm's leading unit: Longbows"]).toEqual([1, 1]);
    expect(s["battles: attacker won | by the realm's leading unit: Guard"]).toEqual([0, 1]);
    expect(s["battles: attacker won | by the realm's leading unit: none"]).toEqual([0, 1]);
    expect(leadingUnit([{ t: 'A' }, { t: 'B' }, { t: 'B' }, { t: 'A' }])).toBe('A');
    expect(leadingUnit(undefined)).toBe('none');
  });
});

describe('lairs, heroes, spells, items and titles', () => {
  test('from each realm’s own row', () => {
    expect(s['lairs: attempts']).toEqual([2, 1]);
    expect(s['lairs: cleared']).toEqual([1, 2]);
    expect(s['lairs: cleared | by grade: Weak']).toEqual([1, 1]);
    expect(s['lairs: cleared | by grade: Moderate']).toEqual([0, 1]);
    expect(s['lairs: hero killed']).toEqual([1, 2]);
    expect(s['heroes: deaths']).toEqual([1, 1]);
    expect(s['heroes: deaths | by how: neutral']).toEqual([1, 1]);
    expect(s['spells: cast']).toEqual([2, 1]);
    expect(s['spells: succeeded | by school: white']).toEqual([1, 2]);
    expect(s['items: gained']).toEqual([2, 1]);
    expect(s['titles: held at the end']).toEqual([1, 1]);
  });
});

describe('realms and the game', () => {
  test('a game over before turn 10 or 20 counts with its last turn', () => {
    expect(s['realms: gold at turn 20']).toEqual([50, 2]);
    expect(s['realms: gold at turn 10']).toEqual([50, 2]);
    expect(s['realms: gold at the end']).toEqual([50, 2]);
    expect(s['realms: army strength at the end']).toEqual([100, 2]);
  });

  test('how and when it ended', () => {
    expect(s['game: ended']).toEqual([1, 1]);
    expect(s['game: length in turns']).toEqual([2, 1]);
    expect(s['game: ended | by: the Reckoning']).toEqual([1, 1]);
    expect(s['game: ended | by: elimination']).toEqual([0, 1]);
    const unfinished = gameStats({ ...game, gameOver: null });
    expect(unfinished['game: ended']).toEqual([0, 1]);
    expect(unfinished['game: length in turns']).toBeUndefined();
  });
});

describe('chases', () => {
  test('orders from the telemetry, catches and waits from the GM log', () => {
    expect(s['chases: Encounter orders']).toEqual([1, 1]);
    // B-31's sweep: no game gives a Pursue order (the bots never do, and the form offers none), so its figure read 0
    // in every game and couldn't move: the matrix counts none.
    expect(s['chases: Pursue orders']).toBeUndefined();
    expect(s['chases: caught']).toEqual([1, 2]);
    expect(s['chases: waited for a battle']).toEqual([2, 1]);
  });

  test("the GM log's lines are read by the kind each is stored with, not by their words", () => {
    // The fixture's chase lines with their words taken away, and a line in a chase's words stored with another kind
    // (or, as on a turn played before kinds were stored, with none): the same figures as the fixture's.
    const byKind = gameStats({
      ...game,
      gmLog: [
        ...game.gmLog.map((e) => ({ kind: e.kind })),
        { text: '📊 Pursuit — C (Spy 2) closing on D (Spy 0): 50% [roll 10 ✓]', kind: "a spy's roll to read a hero" },
        { text: 'C has a battle on their hands in Fen this season — the chase after D must wait.' },
      ],
    });
    expect(byKind['chases: caught']).toEqual([1, 2]);
    expect(byKind['chases: waited for a battle']).toEqual([2, 1]);
  });

  test("the scripted game's Encounter case is read by the kind of the hunter's setting out", () => {
    const { chaseStart } = THE_KINDS_OF_LINE_THE_CHASE_FIGURES_ARE_READ_FROM;
    expect(aStoredLineOfOneOfTheKinds({ kind: 'a hunter sets out to run down his quarry' }, chaseStart)).toBe(true);
    expect(
      aStoredLineOfOneOfTheKinds(
        { text: 'A sets out to run down B and will not turn aside until the matter is settled.' },
        chaseStart,
      ),
    ).toBe(false);
  });
});

// B-31's sweep: the scripted-case counter was a closure inside the matrix's game, reachable only by a whole game.
describe("the scripted cases of a turn, read from the scripted realm's heroes' lines", () => {
  const plan = { chaser: { heroId: 7 }, battleChases: [{ heroId: 8 }, { heroId: 9 }] };
  const sets = { charId: 7, kind: 'a hunter sets out to run down his quarry' };
  const waits = (charId: number) => ({ charId, kind: 'a chaser with a battle on his hands holds the chase over' });

  test("the chaser's setting out is an Encounter; each hero whose chase waited counts once, however many lines", () => {
    expect(theScriptedCasesOfATurn([sets, waits(8), waits(8), waits(9)], plan)).toEqual({
      encounter: 1,
      battleChase: 2,
    });
  });

  test("another hero's lines count for nothing", () => {
    expect(theScriptedCasesOfATurn([{ ...sets, charId: 3 }, waits(3)], plan)).toEqual({ encounter: 0, battleChase: 0 });
    expect(theScriptedCasesOfATurn([sets], { chaser: null, battleChases: [] })).toEqual({
      encounter: 0,
      battleChase: 0,
    });
  });
});

describe("the grade of guardian a realm's hero has beaten by turn 20, and the first turn one fell", () => {
  const fight = (power: string, won: boolean, pi = 0) => ({ pi, power, won, fled: false, killed: false });
  const climb = gameStats({
    telemetry: [
      row({ turn: 3, player_index: 0, outcomes: outcomes({ encounters: { list: [fight('Weak', true)] } }) }),
      // a fight lost is no guardian beaten; another realm's fight in this realm's row is counted from its own row
      row({
        turn: 19,
        player_index: 0,
        outcomes: outcomes({ encounters: { list: [fight('Legendary', false), fight('Powerful', true, 1)] } }),
      }),
      row({ turn: 20, player_index: 1, outcomes: outcomes({ encounters: { list: [fight('Moderate', true, 1)] } }) }),
      row({ turn: 21, player_index: 0, outcomes: outcomes({ encounters: { list: [fight('Legendary', true)] } }) }),
      row({ turn: 22, player_index: 0, outcomes: outcomes({ encounters: { list: [fight('Legendary', true)] } }) }),
    ],
    gmLog: [],
    unresolved: [],
    gameOver: null,
  });

  test('every game counts for each grade: a yes only for a win on or before turn 20', () => {
    expect(climb['lairs: a guardian beaten by turn 20 | by grade: Weak']).toEqual([1, 1]);
    expect(climb['lairs: a guardian beaten by turn 20 | by grade: Moderate']).toEqual([1, 1]);
    expect(climb['lairs: a guardian beaten by turn 20 | by grade: Powerful']).toEqual([0, 1]);
    expect(climb['lairs: a guardian beaten by turn 20 | by grade: Legendary']).toEqual([0, 1]);
    expect(isShare('lairs: a guardian beaten by turn 20 | by grade: Legendary')).toBe(true);
  });

  test('the first turn is a mean over the games in which one fell, and left out of the others', () => {
    expect(climb['lairs: the first turn a guardian was beaten | by grade: Weak']).toEqual([3, 1]);
    expect(climb['lairs: the first turn a guardian was beaten | by grade: Legendary']).toEqual([21, 1]);
    expect(valueOf(climb, 'lairs: the first turn a guardian was beaten | by grade: Powerful')).toEqual([0, 0]);
    expect(isShare('lairs: the first turn a guardian was beaten | by grade: Legendary')).toBe(false);
  });
});

describe('a statistic a game lacks', () => {
  test('is a zero for a count per game, and left out for anything else', () => {
    expect(valueOf(s, 'heroes: deaths | by how: character')).toEqual([0, 1]);
    expect(valueOf(s, 'lairs: cleared | by grade: Legendary')).toEqual([0, 0]);
  });

  test('shares are told apart from counts and means', () => {
    expect(isShare('battles: attacker won | by kind: pvp')).toBe(true);
    expect(isShare('battles: fought')).toBe(false);
    expect(isShare('realms: gold at turn 10')).toBe(false);
    expect(isShare('game: length in turns')).toBe(false);
  });
});
