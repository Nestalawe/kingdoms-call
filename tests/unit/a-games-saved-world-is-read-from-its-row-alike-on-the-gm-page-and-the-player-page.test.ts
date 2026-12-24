// A game's saved world is read from its row alike on the GM page and the player page (R-509): one reader, in
// src/ui/shared/, parses the row's world for both, and tells whether the game is archived. A world that JSON holds as
// an empty or falsy value (`null`, `0`, `false`: only a damaged row holds one) comes through as it is, so the screen
// that reads it shows its plain error (R-295), never a blank world; a row with no world, or words that aren't JSON,
// reads as `{}`. Before this reader, the GM page read an empty world as `{}` and the player page let it through (KD-892).
// Level 1 (unit): two plain functions of a row; a page test would boot a whole page to hand one row to them.
import { describe, expect, test } from 'vitest';
import {
  theSavedWorldOfTheGame,
  whetherTheGameIsArchived,
} from '../../src/ui/shared/a-games-saved-world-and-whether-it-is-archived-read-from-its-row.ts';

describe("a game's saved world, read from its row alike on both pages", () => {
  test('the words parsed, an object as it is, and an empty or falsy world as it is (R-509)', () => {
    expect(theSavedWorldOfTheGame({ game_state: '{"turnMode":{"mode":"auto"}}' })).toEqual({
      turnMode: { mode: 'auto' },
    });
    const held = { a: 1 };
    expect(theSavedWorldOfTheGame({ game_state: held })).toBe(held);
    expect(theSavedWorldOfTheGame({ game_state: '7' })).toBe(7);
    expect(theSavedWorldOfTheGame({ game_state: 'null' })).toBe(null);
    expect(theSavedWorldOfTheGame({ game_state: '0' })).toBe(0);
    expect(theSavedWorldOfTheGame({ game_state: 'false' })).toBe(false);
  });
  test('no row, no world, or words that are not JSON: {}', () => {
    expect(theSavedWorldOfTheGame(null)).toEqual({});
    expect(theSavedWorldOfTheGame(undefined)).toEqual({});
    expect(theSavedWorldOfTheGame({})).toEqual({});
    expect(theSavedWorldOfTheGame({ game_state: null })).toEqual({});
    expect(theSavedWorldOfTheGame({ game_state: '' })).toEqual({});
    expect(theSavedWorldOfTheGame({ game_state: '{bad' })).toEqual({});
  });
  test("archived: the settings' flag first, else the world's; an empty world throws as its read does", () => {
    expect(whetherTheGameIsArchived({ v: 1, archived: false }, { game_state: { archived: true } })).toBe(false);
    expect(whetherTheGameIsArchived({ v: 1, archived: 1 }, { game_state: 'null' })).toBe(true);
    expect(whetherTheGameIsArchived({ v: 1 }, { game_state: '{"archived":1}' })).toBe(true);
    expect(whetherTheGameIsArchived(null, { game_state: { archived: true } })).toBe(true);
    expect(whetherTheGameIsArchived(null, { game_state: null })).toBe(false);
    expect(whetherTheGameIsArchived(null, null)).toBe(false);
    expect(() => whetherTheGameIsArchived(null, { game_state: 'null' })).toThrow(TypeError);
  });
});
