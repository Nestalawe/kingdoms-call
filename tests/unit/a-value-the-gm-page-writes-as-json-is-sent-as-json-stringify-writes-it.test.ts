// A value the GM page writes as JSON (a game's meta, the Hall of Fame's, the statistics' and the turns' logs' JSON
// columns) is typed as JSON by one reader (src/db/a-value-as-json-writes-it.ts, KD-131 and KD-391), and the database
// must be sent the same JSON as before the reader: supabase-js writes a row with `JSON.stringify`, so for each kind of
// value the reader's answer must write exactly as the value did, and a value that is JSON already must be handed on
// itself (no copy, so nothing the page holds changes). Level 1 (unit): the reader is a plain function on plain values,
// imported in Node; no page or database is needed to compare two JSON texts.
import { describe, expect, test } from 'vitest';
import { theListOrObjectAsJsonWritesIt, theValueAsJsonWritesIt } from '../../src/db/a-value-as-json-writes-it.ts';

/** A plain object with no prototype, as `Object.create(null)` makes one. */
const aBareObject = (): object => {
  const bare = { turn: 3 };
  Object.setPrototypeOf(bare, null);
  return bare;
};

describe('a value that is JSON already is handed on itself', () => {
  test.for([
    ['words', 'the Glass Coast'],
    ['a number', 12.5],
    ['a flag', false],
    ['none', null],
    ['a list', [1, 'two', null, [true]]],
    ['an object', { v: 1, turnMode: { mode: 'auto' }, exempt: [0, 2] }],
    ['an object with a field of nothing', { v: 1, archivedAt: undefined }],
  ] as const)('%s', ([, value]) => {
    expect(theValueAsJsonWritesIt(value)).toBe(value);
  });
  test('an object with no prototype', () => {
    const bare = aBareObject();
    expect(theValueAsJsonWritesIt(bare)).toBe(bare);
  });
});

describe('any other value is read back as JSON writes it, and writes the same JSON', () => {
  test.for([
    ['a list holding nothing', [1, undefined, 3]],
    ['a list holding a function', [1, () => 2]],
    ['a number JSON cannot write', Number.NaN],
    ['an endless number in an object', { score: Number.POSITIVE_INFINITY }],
    ['a date', new Date(Date.UTC(2026, 11, 24))],
    ['an object holding a date', { at: new Date(Date.UTC(2026, 11, 24)) }],
    ['an object holding a function', { v: 1, f: () => 1 }],
    [
      'an object of a class',
      new (class Realm {
        name = 'Northmarch';
      })(),
    ],
    ['a value with its own JSON', { toJSON: () => ({ kept: 'only this' }) }],
    ['a map', new Map([[1, 2]])],
    [
      'a plain object with its own JSON, unseen by its fields',
      Object.defineProperty({ kept: 'not this' }, 'toJSON', { value: () => 'only this', enumerable: false }),
    ],
  ] as const)('%s', ([, value]) => {
    const read = theValueAsJsonWritesIt(value);
    expect(read).not.toBe(value);
    expect(JSON.stringify(read)).toBe(JSON.stringify(value));
  });
  test.for([
    ['nothing', undefined],
    ['a function', () => 1],
    ['a symbol', Symbol('mark')],
    ['a value whose own JSON is nothing', { toJSON: () => undefined }],
  ] as const)('%s, which JSON writes nothing of, reads as none, as in a list', ([, value]) => {
    expect(theValueAsJsonWritesIt(value)).toBeNull();
    expect(JSON.stringify([theValueAsJsonWritesIt(value)])).toBe(JSON.stringify([value]));
  });
  test("a turn's log, a list or an object, reads as the reader reads it, and one JSON writes as none throws", () => {
    const report = { playerIndex: 0, lastTurnLog: [{ text: 'Rain on the Glass Coast' }] };
    expect(theListOrObjectAsJsonWritesIt(report)).toBe(report);
    const log = [{ text: 'A line' }, undefined];
    expect(JSON.stringify(theListOrObjectAsJsonWritesIt(log))).toBe(JSON.stringify(log));
    expect(() => theListOrObjectAsJsonWritesIt(new Date(Number.NaN))).toThrow(TypeError);
  });
  test('a value JSON cannot write throws the error it throws', () => {
    const loop: Record<string, unknown> = {};
    loop['self'] = loop;
    expect(() => theValueAsJsonWritesIt(loop)).toThrow(TypeError);
    expect(() => theValueAsJsonWritesIt({ big: 1n })).toThrow(TypeError);
  });
});
