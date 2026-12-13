// An Evil column casting down the altars raises one company drawn by lot (B-09f item 9, R-045's note): when an Evil
// realm's hero takes a consecrated province, one company of his column, drawn by lot from those that can rise (not an
// Elite, not a skeleton, not one dead, disbanded or a phantom), rises one quality tier, on one die; the line names it.
// A column with none that can rise draws no die. An Undead column's one company drawn by lot rises too (Desecrate,
// B-09h: R-349, which replaced R-045's Undead half).
// Level 1 (unit): breakConsecrationOnCapture called on a small staged world, the die fixed (kcRng.use). Not lower:
// it reads the conqueror's realm and writes the line. Not higher: a whole turn adds nothing the rule reads.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { createTurnContext, type TurnContext } from '../../src/engine/turn/context.ts';
import { theTurnsLinesInWords } from '../../src/views/prose/the-words-of-each-line.ts';
import { breakConsecrationOnCapture } from '../../src/engine/realms/relations-and-captures.ts';

type Obj = Record<string, unknown>;
/** A company of the column. */
interface ACompany {
  type: string;
  quality: string;
  unitName: string;
  _isSkeletal?: boolean;
  _died?: boolean;
}

const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

function aTurn(G: Obj): TurnContext {
  const tc = createTurnContext(G, [], 3) as unknown as TurnContext;
  Object.assign(tc, {
    _logCtx: { charId: null, phase: null },
    _currentPhase: null,
    _afterPhases: false,
    _tel: { pre: {}, orders: {}, factsInTheTurnsOrder: [] },
    SEASONS: ['Spring', 'Summer', 'Autumn', 'Late Autumn', 'Winter'],
    _intrusionAcc: new Map(),
  });
  return tc;
}

/** Captain Mord's column of a realm of `alignment` takes Fernwick's consecrated Brackmoor, the die fixed at `die`: each
 *  company's quality after, the dice drawn, and the line's words. */
function theAltarsCastDown(alignment: string, die: number, column: ACompany[]) {
  const tc = aTurn({
    turn: 3,
    relations: {},
    players: [
      { name: 'Fernwick', alignment: 'Divine', consecratedProvIds: [0] },
      { name: 'Grimholt', alignment, consecratedProvIds: [] },
    ],
    world: { provinces: [{ id: 0, name: 'Brackmoor', owner: 0, terrain: 'plain' }] },
    characters: [],
  });
  let draws = 0;
  const was = kcRng.use(() => {
    draws++;
    return die;
  });
  try {
    breakConsecrationOnCapture(
      tc,
      { id: 0, name: 'Brackmoor' },
      0,
      1,
      { id: 9, name: 'Captain Mord', armies: column },
      2,
    );
  } finally {
    kcRng.use(was);
  }
  return {
    qualities: column.map((u) => u.quality),
    draws,
    line: theTurnsLinesInWords(tc.turnLog).gmLog[1]?.text,
  };
}

const aColumn = (): ACompany[] => [
  { type: 'Orc Berserkers', quality: 'Green', unitName: 'the Old Guard' },
  { type: 'Orc Berserkers', quality: 'Elite', unitName: 'the Iron Few' },
  { type: 'Orc Berserkers', quality: 'Green', unitName: 'the Bone Wall', _isSkeletal: true },
  { type: 'Orc Berserkers', quality: 'Average', unitName: 'the Grey Spears' },
  { type: 'Orc Berserkers', quality: 'Green', unitName: 'the Fallen', _died: true },
];

describe('Casting down the altars', () => {
  test('an Evil column: the lot draws the second of the two that can rise; one die; the line names it', () => {
    expect(theAltarsCastDown('Evil', 0.6, aColumn())).toEqual({
      qualities: ['Green', 'Elite', 'Green', 'Veteran', 'Green'],
      draws: 1,
      line: "✨ Captain Mord's column casts down the altars of Brackmoor — the ground is holy no longer. Flushed with the deed, the Grey Spears (now Veteran) gains an experience level.",
    });
  });
  test('an Evil column: a low die draws the first', () => {
    expect(theAltarsCastDown('Evil', 0.1, aColumn()).qualities).toEqual([
      'Average',
      'Elite',
      'Green',
      'Average',
      'Green',
    ]);
  });
  test('an Evil column of an Elite and a skeleton: none is drawn, no die', () => {
    const column = aColumn().slice(1, 3);
    expect(theAltarsCastDown('Evil', 0, column)).toEqual({
      qualities: ['Elite', 'Green'],
      draws: 0,
      line: "✨ Captain Mord's column casts down the altars of Brackmoor — the ground is holy no longer. None of the troops is the better for it.",
    });
  });
  test('an Undead column: one company drawn by lot rises too, on one die (Desecrate, B-09h: R-349)', () => {
    expect(theAltarsCastDown('Undead', 0.99, aColumn())).toMatchObject({
      qualities: ['Green', 'Elite', 'Green', 'Veteran', 'Green'],
      draws: 1,
    });
  });
});
