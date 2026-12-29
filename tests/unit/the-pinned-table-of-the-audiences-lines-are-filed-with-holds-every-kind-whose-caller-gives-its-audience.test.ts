// Would a new kind of line whose caller gives its audience come in with no one having said who reads it? Each kind of
// line has its audience written once, in its area's table, and the leak check reads the kinds that are one realm's alone
// from it (tests/lib/report-leaks.ts). A kind whose audience is "its event's" is read by whoever its caller names: the
// tables say nothing more of it, so a new one written for the world to see, that was one realm's business, passed
// every check. The pinned table (tests/lib/the-form-of-the-audience-a-line-is-filed-with.ts) holds each such kind with
// the forms its audience takes, and this test holds the table to the engine's kinds: a new
// kind fails here until it is pinned, where a reviewer reads who it is filed for.
//
// Level 1 (unit): the engine's list of kinds and the table are plain values, and a form is a function of an audience;
// a static test could read the table but not the engine's list, which is made from every area's table. The forms the
// games show are the simulation's (tests/simulation/each-kind-of-line-whose-caller-gives-its-audience-is-filed-with-a-
// pinned-form-in-whole-bot-games.test.ts).
//
// Its checks: the table's kinds are the engine's kinds whose audience is their event's, each once, in the alphabet's
// order, each with a form pinned (a kind no game files too: a person reads its form in its callers); each pinned form is a form an audience can take, each once a kind, in order; and a form names an audience's
// grants (told, actor, seen, except) in that order, an audience with none being the GM's alone.
import { describe, expect, test } from 'vitest';
import '../lib/the-whole-engine.ts';
import { THE_KINDS_WHOSE_AUDIENCE_IS_THEIR_EVENTS } from '../../src/engine/turn/events-and-their-audiences.ts';
import {
  EVERY_FORM_OF_AN_AUDIENCE,
  THE_GMS_ALONE,
  THE_PINNED_TABLES_FILE,
  theFormOfTheAudience,
  thePinnedFormsOfEachKind,
} from '../lib/the-form-of-the-audience-a-line-is-filed-with.ts';

const inOrder = (words: readonly string[]) => [...words].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

describe('the form of an audience', () => {
  test('names its grants in a fixed order, and an audience with none is the GM’s alone', () => {
    expect(theFormOfTheAudience({})).toBe(THE_GMS_ALONE);
    expect(theFormOfTheAudience({ realms: [], actor: null, except: [] })).toBe(THE_GMS_ALONE);
    // a hero who serves no realm is told as null: no realm is told
    expect(theFormOfTheAudience({ realms: [null] })).toBe(THE_GMS_ALONE);
    expect(theFormOfTheAudience({ realms: [2] })).toBe('told');
    expect(theFormOfTheAudience({ actor: 0 })).toBe('actor');
    expect(theFormOfTheAudience({ realms: [null, 1], actor: 1 })).toBe('told+actor');
    expect(theFormOfTheAudience({ seen: 'world' })).toBe('seen:world');
    expect(theFormOfTheAudience({ seen: 'there', except: [3] })).toBe('seen:there+except');
    expect(theFormOfTheAudience({ except: [3], seen: 'battle', actor: 0, realms: [0, 4] })).toBe(
      'told+actor+seen:battle+except',
    );
  });

  test('every form is one of 32, each different', () => {
    expect(EVERY_FORM_OF_AN_AUDIENCE).toHaveLength(32);
    expect(new Set(EVERY_FORM_OF_AN_AUDIENCE).size).toBe(32);
  });
});

describe(`the pinned table (${THE_PINNED_TABLES_FILE})`, () => {
  const pinned = thePinnedFormsOfEachKind();

  test('holds each kind whose audience is its event’s, and no other: a new kind is pinned before it merges', () => {
    const theEngines = inOrder(THE_KINDS_WHOSE_AUDIENCE_IS_THEIR_EVENTS);
    expect(theEngines.length, 'the engine has kinds whose caller gives their audience').toBeGreaterThan(0);
    expect(
      theEngines.filter((kind) => !(kind in pinned)),
      'kinds the table doesn’t hold yet: add each with the form its callers file it with',
    ).toEqual([]);
    expect(
      Object.keys(pinned).filter((kind) => !theEngines.includes(kind)),
      'kinds the table holds that the engine no longer files by its event’s audience: take each out',
    ).toEqual([]);
    expect(Object.keys(pinned), 'the kinds, in the alphabet’s order').toEqual(theEngines);
  });

  test('pins a form for each kind', () => {
    expect(
      Object.keys(pinned).filter((kind) => pinned[kind]?.length === 0),
      'kinds with no form pinned: read who their callers file them for, and pin that',
    ).toEqual([]);
  });

  test('pins only forms an audience can take, each once a kind and in order', () => {
    const wrong = Object.entries(pinned).flatMap(([kind, forms]) => [
      ...forms.filter((form) => !EVERY_FORM_OF_AN_AUDIENCE.includes(form)).map((form) => `${kind}: ${form}`),
      ...(JSON.stringify(forms) === JSON.stringify(inOrder([...new Set(forms)])) ? [] : [`${kind}: not in order`]),
    ]);
    expect(wrong).toEqual([]);
  });
});
