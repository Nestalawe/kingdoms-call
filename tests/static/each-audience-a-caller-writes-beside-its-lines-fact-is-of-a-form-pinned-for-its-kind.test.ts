// Would a line that was one realm's business, filed by a change for the world to see, pass every check when no pinned
// game files it? The pinned table (tests/lib/the-form-of-the-audience-a-line-is-filed-with.ts) says who each kind of
// line whose caller gives its audience is filed for, and whole pinned games are held to it (tests/simulation/each-kind-
// of-line-whose-caller-gives-its-audience-is-filed-with-a-pinned-form-in-whole-bot-games.test.ts); but they file under
// half the kinds: a computer realm never gives some orders. So the callers' code is held to the table too: each audience
// an event in src/engine/ writes beside its line's fact is of a form pinned for its kind.
//
// Level 0 (static): the callers' code against a table; nothing runs. The simulation can't show them, for no game reaches
// them, and a staged turn for each would be hundreds of turns to say what the code says.
//
// What it can't see: a line whose fact goes one way and its audience another (handed to a helper such as notifyTarget or
// logSplit, or to a fight's narrative; tests/lib/the-audiences-the-engines-callers-write-beside-a-lines-fact.ts). Its pin
// is what a person read in its callers, which only a game that files it checks. Which realms are told is not in a form:
// one realm told in place of another is the leak check's (tests/lib/report-leaks.ts).
//
// Its checks: no form a caller writes is missing from its kind's pins (each is named, with its place); and the reader
// finds the forms of most kinds, each of the three ways it knows among them, so it can't pass by reading nothing.
import { expect, test } from 'vitest';
import {
  THE_PINNED_TABLES_FILE,
  thePinnedFormsOfEachKind,
} from '../lib/the-form-of-the-audience-a-line-is-filed-with.ts';
import { theFormsTheCallersWrite } from '../lib/the-audiences-the-engines-callers-write-beside-a-lines-fact.ts';

const pinned = thePinnedFormsOfEachKind();
const written = theFormsTheCallersWrite(new Set(Object.keys(pinned)));

test('each audience a caller writes beside its line’s fact is of a form pinned for its kind', () => {
  expect(
    written
      .filter(({ kind, form }) => !(pinned[kind] ?? []).includes(form))
      .map(({ kind, form, where }) => `${kind}: ${form} (${where})`),
    'each caller here files its line for readers its kind has no pin for. If that is who should read it, add the form ' +
      `to its kind in ${THE_PINNED_TABLES_FILE}; if it is one realm's business shown to others, it is a leak`,
  ).toEqual([]);
});

test('the reader finds the forms of most kinds, by each way a caller writes an audience', () => {
  const kindsRead = new Set(written.map(({ kind }) => kind));
  expect(kindsRead.size, 'kinds read, of all the table’s').toBeGreaterThan(Object.keys(pinned).length / 2);
  const formsOf = (kind: string) => written.filter((w) => w.kind === kind).map((w) => w.form);
  // written out as an object
  expect(formsOf("a spy's agents sabotage a province")).toEqual(['told+actor']);
  // by seenThereInItsProvinceElseByTheWorld
  expect(formsOf('the blow meant for a vanished hero passes through shadow')).toEqual(['told+actor+seen:battle']);
  // seen on a condition: both ways
  expect(formsOf('a chaser finally corners his quarry')).toEqual(['told+actor+seen:battle', 'told+actor']);
});
