// A value of any kind as JSON writes it: the one reader that types what the GM page builds and writes as JSON (a game's
// meta, the Hall of Fame's, the statistics' and the turns' logs' JSON columns) as the database's `Json`, without an
// `as`. supabase-js sends a row as `JSON.stringify` writes it, so the reader hands on the value itself where it is
// JSON already, and otherwise what `JSON.stringify` writes of it, read back: the database is sent the same JSON either
// way.
import type { Json } from './database.types.ts';

/**
 * `value` as `JSON.stringify` writes it, typed as JSON: the value itself where it is JSON already (words, a finite
 * number, a flag, none, and lists and plain objects of them), else a copy as `JSON.parse(JSON.stringify(value))`
 * reads it back (a list's nothing as none, an object's nothing left out, a date as its words, a number JSON can't
 * write as none). A value `JSON.stringify` writes nothing of (nothing, a function) reads as none, as in a list; one it
 * can't write (a loop, a big number) throws the error it throws.
 */
export function theValueAsJsonWritesIt(value: unknown): Json {
  if (isJson(value)) return value;
  // `JSON.stringify` answers nothing (not words) for a value it writes nothing of, though its type says words
  const written: unknown = JSON.stringify(value);
  if (typeof written !== 'string') return null;
  const readBack: unknown = JSON.parse(written);
  if (isJson(readBack)) return readBack;
  throw new TypeError('JSON read back is not JSON');
}

/** A list or an object (a turn's log, its column taking no none) as `JSON.stringify` writes it, as
 *  `theValueAsJsonWritesIt` reads it. One that `JSON.stringify` writes as none or nothing (its own `toJSON` says so)
 *  throws, as the column would refuse it. */
export function theListOrObjectAsJsonWritesIt(value: object): NonNullable<Json> {
  const read = theValueAsJsonWritesIt(value);
  if (read === null) throw new TypeError('a list or an object JSON writes as none');
  return read;
}

/** Whether every part of `value` is JSON as it stands: words, a finite number, a flag, none, or a list or a plain
 *  object of them (an object's field may be nothing: `JSON.stringify` leaves it out). A list or an object that holds
 *  itself (`within`: the ones it lies in) is not: `JSON.stringify` throws on it. */
function isJson(value: unknown, within: readonly object[] = []): value is Json {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value !== 'object' || within.includes(value)) return false;
  const inside = [...within, value];
  if (Array.isArray(value)) return value.every((element) => isJson(element, inside));
  const kind: unknown = Object.getPrototypeOf(value);
  if (kind !== Object.prototype && kind !== null) return false;
  if ('toJSON' in value) return false;
  return Object.values(value).every((field) => field === undefined || isJson(field, inside));
}
