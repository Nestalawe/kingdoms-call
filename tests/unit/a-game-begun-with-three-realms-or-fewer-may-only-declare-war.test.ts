// R-255: in a game begun with three realms or fewer (computer realms counted), a realm may declare war on a realm it has
// met, and nothing else: no peace and no alliance. A pair at war stays at war. The turn refuses any other declaration in
// such a game, whoever sends it. A game begun with four realms or more keeps its diplomacy, however many realms remain.
// Safe Start still refuses every declaration during its protected turns. A game already running when R-255 was built
// keeps its diplomacy: world generation marks every new game (`diplomacyWarOnly`), and a save made before holds no mark.
// What it checks: the mark a new world of three and of four realms is made with, and every save fixture made before it
// upgraded without one (a fixture made since keeps its mark); the resolution of the declarations (called directly, with the realms' declarations in the context, as the merge
// and the computer realms leave them) in a marked game of three, in a game of three begun before R-255 and in a game
// of four with a realm conceded; Safe Start's refusal through the merge of a realm's orders, in a marked game; the
// computer realms' declarations in a marked game (no Treat, whatever moves them to one; war still declared); and the
// report's Diplomacy card told whether the game may only declare war.
// Level 1 (unit): each is one function called on a staged world (world generation, the upgrade, the resolution, the
// merge, the bots' diplomacy, the report); scenario/a-game-begun-with-three-realms-or-fewer-may-only-declare-war plays
// the same rule through a whole turn, and page/the-player-portals-order-form-in-a-war-only-game-offers-only-declare-war
// the form.
import '../lib/the-whole-engine.ts';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import {
  board,
  botWorld,
  loadTheEngineOnItsModules,
  quietEngineLog,
  withCaseDice,
  type Board,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import {
  LANDS,
  concededBefore,
  relate,
  said,
  stageCase as stageADiplomacyCase,
} from '../lib/diplomacy-and-victory-cases.ts';
import {
  aggressive,
  assessed,
  claim,
  creed,
  declared,
  directCase,
  grudge,
  stageCase as stageABotCase,
  strength,
  type BotDiplomacyCase,
} from '../lib/bot-diplomacy-cases.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const engine = await loadTheEngineOnItsModules({ seed: SEED });
quietEngineLog(engine);
const worlds = { 3: botWorld(engine, 3, { cols: 10, rows: 8 }), 4: botWorld(engine, 4, { cols: 10, rows: 8 }) };
type Raw = Record<string, unknown>;
type Fn = (...a: unknown[]) => unknown;
const { diplomacyResolutionOverturesPeaceAlliancesWarAndWarFrontWarnings } =
  await import('../../src/engine/turn/diplomacy-resolution-and-victory-the-reckoning-elimination-concession-and-the-announcement.ts');
const { mergeOneRealmsSubmittedOrdersDeclarationsMessagesAndEncounterPlans } =
  await import('../../src/engine/turn/set-up-the-turns-start-repairs-and-the-merge-of-the-realms-orders.ts');
const { buildTurnReport } = await import('../../src/views/turn-report.ts');
const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
const diplomacy = diplomacyResolutionOverturesPeaceAlliancesWarAndWarFrontWarnings as Fn;

/** The three kinds of game R-255 tells apart: one made since it, of so few realms (marked war only); one made before
 *  it (no mark); one made since it, of four realms or more (marked, not war only). */
type AGame = 'begun since, war only' | 'begun before' | 'begun since, of four or more';
const markAs = (G: Raw, game: AGame) => {
  if (game === 'begun before') delete G['diplomacyWarOnly'];
  else G['diplomacyWarOnly'] = game === 'begun since, war only';
};
/** A board of `n` realms, every realm having met every other, staged as the diplomacy cases are, marked as `game`, with
 *  the relations `rel` (every other pair Neutral). */
const aGame = (n: 3 | 4, game: AGame, rel: Record<string, 'enemy' | 'allied'>) => {
  const b = board(engine, worlds[n], 4);
  stageADiplomacyCase(b, {
    name: 'R-255',
    stage: () => ({ orders: [], sends: {} }),
    check: () => ({ got: {}, want: {} }),
  });
  markAs(b.G as unknown as Raw, game);
  relate(b, rel);
  return b;
};
/** The realms' declarations put in the context, as the merge of their orders and the computer realms leave them, then
 *  diplomacy resolved as resolveTurn resolves it once the phases are over. */
const resolve = (b: Board, declarations: Record<number, Record<number, string>>) => {
  const tc = b.tc as unknown as Raw;
  tc['diploDeclarations'] = JSON.parse(JSON.stringify(declarations)) as unknown;
  tc['_currentPhase'] = null;
  tc['_afterPhases'] = true;
  b.tc._logCtx = { charId: null, phase: null };
  withCaseDice(engine, LANDS, () => diplomacy(b.tc));
  /** Each pair's relation (none on record: Neutral). */
  const relations = Object.fromEntries(
    ['0-1', '0-2', '1-2', ...(b.G.players.length > 3 ? ['0-3', '1-3', '2-3'] : [])].map((k) => [
      k,
      b.G.relations[k] ?? 'neutral',
    ]),
  );
  return {
    relations,
    said: said({ world: b.G, all: b.lines(), turn: b.G.turn }).map(([, t]) => t),
  };
};

describe('a new game is marked by how many realms it begins with; a game saved before R-255 holds no mark', () => {
  test('a new world of three realms may only declare war; one of four may make peace and alliances', () => {
    const mark = (n: 3 | 4) => (JSON.parse(worlds[n]) as Raw)['diplomacyWarOnly'];
    expect({ three: mark(3), four: mark(4) }).toEqual({ three: true, four: false });
  });
  // the fixtures of versions 0 to 2 were made before R-255; version 3's and later, since (a new world of three realms)
  const theFixturesMadeBeforeR255 = new Set(['version-0.json', 'version-1.json', 'version-2.json']);
  test.each(fs.readdirSync(path.join(import.meta.dirname, '../fixtures/saves')).sort())(
    'the save fixture %s (three realms) is upgraded keeping its diplomacy: no mark if made before R-255, its mark if since',
    (file) => {
      const save = JSON.parse(
        fs.readFileSync(path.join(import.meta.dirname, '../fixtures/saves', file), 'utf8'),
      ) as Parameters<typeof upgradeGameState>[0];
      upgradeGameState(save);
      expect({ realms: save.players.length, marked: 'diplomacyWarOnly' in save }).toEqual({
        realms: 3,
        marked: !theFixturesMadeBeforeR255.has(file),
      });
    },
  );
});

describe('the turn refuses every declaration but war in a game begun with three realms or fewer', () => {
  test('two realms at war who both send a Treat stay at war, and nobody is told of an overture', () => {
    const b = aGame(3, 'begun since, war only', { '1-2': 'enemy' });
    expect(resolve(b, { 1: { 2: 'treat' }, 2: { 1: 'treat' } })).toEqual({
      relations: { '0-1': 'neutral', '0-2': 'neutral', '1-2': 'enemy' },
      said: [],
    });
  });
  test('an overture of peace sent by one realm at war is dropped: the other is not courted, the sender not told', () => {
    const b = aGame(3, 'begun since, war only', { '0-1': 'enemy' });
    const r = resolve(b, { 0: { 1: 'treat' } });
    expect({ ...r, overtures: (b.G.players[1] as Raw | undefined)?.['_overturesIn'] }).toEqual({
      relations: { '0-1': 'enemy', '0-2': 'neutral', '1-2': 'neutral' },
      said: [],
      overtures: [],
    });
  });
  test('a declaration of war is kept: two Neutral realms go to war', () => {
    const b = aGame(3, 'begun since, war only', {});
    const r = resolve(b, { 0: { 2: 'enemy' } });
    expect(r.relations).toEqual({ '0-1': 'neutral', '0-2': 'enemy', '1-2': 'neutral' });
  });
  test('in a game of three begun before R-255, two realms at war who both send a Treat make peace', () => {
    const b = aGame(3, 'begun before', { '1-2': 'enemy' });
    expect(resolve(b, { 1: { 2: 'treat' }, 2: { 1: 'treat' } }).relations['1-2']).toBe('neutral');
  });
  test('in a game begun with four realms, one of them conceded, two realms at war still make peace', () => {
    const b = aGame(4, 'begun since, of four or more', { '1-2': 'enemy' });
    concededBefore(b, 3);
    expect(resolve(b, { 1: { 2: 'treat' }, 2: { 1: 'treat' } }).relations['1-2']).toBe('neutral');
  });
  test('in a game begun with four realms, one of them conceded, two Neutral realms still forge an alliance', () => {
    const b = aGame(4, 'begun since, of four or more', {});
    concededBefore(b, 3);
    expect(resolve(b, { 0: { 1: 'treat' }, 1: { 0: 'treat' } }).relations['0-1']).toBe('allied');
  });
});

describe('Safe Start still refuses every declaration in a game that may only declare war', () => {
  test('a war declared before Safe Start ends is set aside, and the realm told', () => {
    const b = aGame(3, 'begun since, war only', {});
    const G = b.G as unknown as Raw;
    G['safeStart'] = true;
    G['turn'] = 2;
    const tc = b.tc as unknown as Raw;
    tc['expectedTurnToRun'] = 2;
    tc['diploDeclarations'] = {};
    tc['safeStartRefused'] = [];
    (mergeOneRealmsSubmittedOrdersDeclarationsMessagesAndEncounterPlans as Fn)(b.tc, 0, {
      orders: {},
      encounterPlans: {},
      forTurn: 2,
      diplomacy: { 1: 'enemy' },
    });
    expect({ declared: tc['diploDeclarations'], refused: tc['safeStartRefused'] }).toEqual({
      declared: {},
      refused: [0],
    });
  });
});

/** A bot case staged as the bot-diplomacy cases are, in a game marked as `game`. */
const aBotCase = (name: string, game: AGame, stage: BotDiplomacyCase['stage']): BotDiplomacyCase => ({
  name,
  stage: (b) => {
    markAs(b.G as unknown as Raw, game);
    return stage(b);
  },
  check: () => ({ got: {}, want: {} }),
});
const theBotsDeclarations = (c: BotDiplomacyCase) => {
  const b = board(engine, worlds[3], 0);
  return declared(directCase(b, c, stageABotCase(b, c)).early, 1);
};

describe('a computer realm in a game that may only declare war sends no Treat', () => {
  test.each([
    [
      'a rival of its creed it is at war with (otherwise offered peace)',
      (b: Board) => {
        relate(b, { '0-1': 'enemy', '1-2': 'enemy' });
        return { bots: [1] };
      },
      { 0: 'treat', 2: 'treat' },
      {},
    ],
    [
      'a rival of its creed it is at peace with (otherwise offered an alliance)',
      (b: Board) => {
        relate(b, {});
        return { bots: [1] };
      },
      { 0: 'treat', 2: 'treat' },
      {},
    ],
    [
      'a foe it judges it should make peace with',
      (b: Board) => {
        relate(b, { '1-2': 'enemy' });
        creed(b, 2, 'Evil');
        return { bots: [1], instead: assessed({ 2: 'peace' }) };
      },
      { 0: 'treat', 2: 'treat' },
      {},
    ],
    [
      'a human realm it holds a grudge against, five times its strength',
      (b: Board) => {
        relate(b, { '1-2': 'enemy' });
        grudge(b, 1, 2);
        return { bots: [1], instead: strength(10, { 2: 50 }) };
      },
      { 0: 'treat', 2: 'treat' },
      {},
    ],
    [
      "a rival's claim to the throne: war on the claimant, and the rest no longer offered a Treat",
      (b: Board) => {
        relate(b, { '1-2': 'allied', '0-1': 'enemy' });
        creed(b, 2, 'Good');
        creed(b, 0, 'Undead');
        claim(b, 2, [2], b.G.turn + 2, 50);
        return { bots: [1] };
      },
      { 0: 'treat', 2: 'enemy' },
      { 2: 'enemy' },
    ],
    [
      'a foe of another creed it judges it should go to war with',
      (b: Board) => {
        relate(b, {});
        creed(b, 2, 'Druidic');
        return { bots: [1], instead: assessed({ 2: 'war' }) };
      },
      { 0: 'treat', 2: 'enemy' },
      { 2: 'enemy' },
    ],
    [
      'a human realm under Aggressive bot diplomacy',
      (b: Board) => {
        relate(b, {});
        aggressive(b);
        return { bots: [1] };
      },
      { 0: 'enemy', 2: 'enemy' },
      { 0: 'enemy', 2: 'enemy' },
    ],
  ] as const)('%s', (name, stage, begunBefore, warOnly) => {
    expect({
      'begun before': theBotsDeclarations(aBotCase(name, 'begun before', stage)),
      'begun since, war only': theBotsDeclarations(aBotCase(name, 'begun since, war only', stage)),
    }).toEqual({ 'begun before': begunBefore, 'begun since, war only': warOnly });
  });
});

describe("the report tells the realm's Diplomacy card whether the game may only declare war", () => {
  test.each([
    [3, 'begun since, war only', { warOnly: true, alliancesAllowed: false }],
    [3, 'begun before', { warOnly: false, alliancesAllowed: false }],
    [4, 'begun since, of four or more', { warOnly: false, alliancesAllowed: true }],
  ] as const)('a game of %i, %s', (n, game, told) => {
    const b = aGame(n, game, {});
    const report = buildTurnReport(playerView(b.G as never, 0)) as { diplomacy: Raw };
    expect({
      warOnly: report.diplomacy['warOnly'],
      alliancesAllowed: report.diplomacy['alliancesAllowed'],
    }).toEqual(told);
  });
});
