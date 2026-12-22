// A crusade's conquests are consecrated at once, free, chain or not (B-09d item 9): a province a Divine realm's hero
// takes from the realm it crusades against (setProvinceOwner, src/engine/realms/relations-and-captures.ts) joins the
// realm's holy ground as it changes hands, though it borders neither the capital nor holy ground, and costs no gold;
// the realm is told so. A province taken from a realm it doesn't crusade against, one its crusade's foe is no longer at
// war with, one that changes hands with no hero taking it, and one taken by a realm of another creed holding a
// crusade's record are not.
// Level 1 (unit): setProvinceOwner is called on a context made in the test; nothing else of the turn runs. A whole
// turn would add only the battle before the capture, which tests/unit/a-divine-realms-hosts-in-battle-… covers.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { createTurnContext, type TurnContext } from '../../src/engine/turn/context.ts';
import { setProvinceOwner } from '../../src/engine/realms/relations-and-captures.ts';
import { theTurnsLinesInWords } from '../../src/views/prose/the-words-of-each-line.ts';

// The GM's log echoes each line on the console: quiet while the test writes lines.
const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

/** Realm 1 (Divine unless told, its capital province 5, holy ground nowhere near) takes province 0 from realm 0 (or
 *  realm 2 when told): a hero of its own takes it unless told, at war with both, crusading against realm 0 unless told. */
function aCapture(
  opts: { alignment?: string; from?: number; atPeace?: boolean; noCrusade?: boolean; noHero?: boolean } = {},
) {
  const from = opts.from ?? 0;
  const G = {
    turn: 4,
    players: [
      { name: 'the Iron March', alignment: 'Neutral', consecratedProvIds: [] as number[] },
      {
        name: 'Esterhold',
        alignment: opts.alignment ?? 'Divine',
        gold: 50,
        consecratedProvIds: [6],
        crusades: opts.noCrusade ? [] : [{ against: 0, since: 2 }],
      },
      { name: 'the Green Vale', alignment: 'Druidic', consecratedProvIds: [] as number[] },
    ],
    relations: opts.atPeace ? { '0-1': 'neutral', '1-2': 'enemy' } : { '0-1': 'enemy', '1-2': 'enemy' },
    world: {
      provinces: [
        { id: 0, name: 'Wendmeadow', owner: from },
        { id: 5, name: 'Highaltar', owner: 1 },
        { id: 6, name: 'Brightfold', owner: 1 },
      ],
    },
    characters: [],
  };
  const tc = createTurnContext(G, [], 4) as unknown as TurnContext;
  tc._logCtx = { charId: 7, phase: 1 };
  tc._currentPhase = 1;
  tc._tel = { pre: {}, orders: {}, factsInTheTurnsOrder: [] };
  const hero = opts.noHero ? null : { id: 7, name: 'Sir Aldo', player: 1, armies: [] };
  setProvinceOwner(tc, G.world.provinces[0], 1, hero, 1);
  return {
    holyGround: G.players[1]?.consecratedProvIds,
    gold: G.players[1]?.gold,
    lines: theTurnsLinesInWords(tc.turnLog)
      .gmLog.filter((l) => l.targets.includes(1))
      .map((l) => l.text),
  };
}

test("a Divine realm's hero takes a province from the realm it crusades against: it is holy ground at once, free, though far from the rest", () => {
  expect(aCapture()).toEqual({
    holyGround: [6, 0],
    gold: 50,
    lines: [expect.stringContaining('Wendmeadow is consecrated as it is won')],
  });
});

test('no consecration for a province taken from a realm it does not crusade against, nor once their war has ended', () => {
  expect(aCapture({ from: 2 }).holyGround).toEqual([6]);
  expect(aCapture({ noCrusade: true }).holyGround).toEqual([6]);
  expect(aCapture({ atPeace: true }).holyGround).toEqual([6]);
});

test('no consecration for a province that changes hands with no hero taking it, nor for a realm of another creed', () => {
  expect(aCapture({ noHero: true }).holyGround).toEqual([6]);
  expect(aCapture({ alignment: 'Good' }).holyGround).toEqual([6]);
});
