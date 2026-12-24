// A game's saved world, and whether the game is archived, read from its row: one reader for the GM page and the player
// page, so the two read a row alike. The world held as words is parsed, and a world that JSON holds as an empty or
// falsy value (`null`, `0`, `false`) comes through as it is: only a damaged row holds one, and the screen that reads it
// shows its plain error, never a blank world (R-509, R-295). A row with no world (a game not yet set up), none at all,
// or words that aren't JSON read as `{}`. Whether a game is archived: its settings' flag (its `meta` column, read by the
// caller with gameMetaOf, the engine's), else its world's.
import { theField, thisOrElse } from './a-value-of-any-kind-read-as-javascript-reads-it.ts';

/** A games row as this reader reads one: its world (JSON words, or already parsed). */
export interface AGamesRowWithItsWorld {
  readonly game_state?: unknown;
}

/** A game's saved world, parsed from its row: any value JSON holds, `{}` for no row, no world or words that aren't
 *  JSON. */
export function theSavedWorldOfTheGame(game: AGamesRowWithItsWorld | null | undefined): unknown {
  if (!game) return {};
  try {
    if (typeof game.game_state !== 'string') return thisOrElse(game.game_state, {});
    const parsed: unknown = JSON.parse(game.game_state);
    return parsed;
  } catch {
    return {};
  }
}

/** Whether a game is archived: its settings' flag where they hold one, else its world's (read by theSavedWorldOfTheGame:
 *  a world JSON holds as `null` throws the TypeError its read throws). */
export function whetherTheGameIsArchived(
  settings: Readonly<Record<string, unknown>> | null,
  game: AGamesRowWithItsWorld | null | undefined,
): boolean {
  if (settings?.['archived'] !== undefined) return !!settings['archived'];
  return !!theField(theSavedWorldOfTheGame(game), 'archived');
}
