// The form of the audience a line is filed with, and the pinned table of the forms each kind of line whose caller gives
// its audience is filed with (tests/fixtures/the-audiences-lines-are-filed-with/…json).
//
// A kind of line whose audience is "its event's" (src/engine/turn/events-and-their-audiences.ts,
// THE_KINDS_WHOSE_AUDIENCE_IS_THEIR_EVENTS) is read by whoever its caller names, so nothing in the engine's tables says
// whether it is one realm's own business. The pinned table says it instead: for each such kind, each form its audience
// takes. Whole pinned games are held to it (tests/simulation/each-kind-of-line-whose-caller-gives-its-audience-is-filed-with-a-pinned-
// form-in-whole-bot-games.test.ts), and so is the callers' code (tests/static/each-audience-a-caller-writes-beside-its-
// lines-fact-is-of-a-form-pinned-for-its-kind.test.ts), so a line told to its realm that a change files for the world to
// see shows as a form that isn't pinned. A kind no pinned game files has the forms a person read in its callers.
//
// A form names the grants of an audience (LineAudience), in this order, joined by "+": "told" (it names a realm to
// tell), "actor" (it names the realm whose deed it is), "seen:world", "seen:there" or "seen:battle", and "except" (it
// names a realm that never reads it). An audience with no grant is "the GM's alone".
import fs from 'node:fs';
import path from 'node:path';
import type { LineAudience } from '../../src/engine/turn/events-and-their-audiences.ts';

/** The form of an audience with no grant: only the GM reads the line. */
export const THE_GMS_ALONE = "the GM's alone";

/** The form of `audience`: its grants, in a fixed order (see the header). */
export function theFormOfTheAudience(audience: LineAudience): string {
  const grants = [
    ...((audience.realms ?? []).some((realm) => realm !== null) ? ['told'] : []),
    ...(audience.actor !== null && audience.actor !== undefined ? ['actor'] : []),
    ...(audience.seen !== undefined ? [`seen:${audience.seen}`] : []),
    ...((audience.except ?? []).length > 0 ? ['except'] : []),
  ];
  return grants.length > 0 ? grants.join('+') : THE_GMS_ALONE;
}

/** Every form theFormOfTheAudience can give: each choice of its four grants. */
export const EVERY_FORM_OF_AN_AUDIENCE: readonly string[] = [[], [0]].flatMap((realms) =>
  [null, 0].flatMap((actor) =>
    ([undefined, 'world', 'there', 'battle'] as const).flatMap((seen) =>
      [[], [1]].map((except) => theFormOfTheAudience({ realms, actor, seen, except })),
    ),
  ),
);

/** Where the pinned table is, from the repository's root. */
export const THE_PINNED_TABLES_FILE =
  'tests/fixtures/the-audiences-lines-are-filed-with/the-forms-each-kind-of-line-whose-caller-gives-its-audience-is-filed-with.json';

/** The pinned table: each kind whose audience is its event's, and the forms its audience takes. */
export function thePinnedFormsOfEachKind(): Record<string, string[]> {
  const table: unknown = JSON.parse(fs.readFileSync(path.resolve(THE_PINNED_TABLES_FILE), 'utf8'));
  if (table === null || typeof table !== 'object' || Array.isArray(table))
    throw new Error(`${THE_PINNED_TABLES_FILE} is not a table of kinds`);
  const forms: Record<string, string[]> = {};
  for (const [kind, pinned] of Object.entries(table)) {
    if (!Array.isArray(pinned) || !pinned.every((form): form is string => typeof form === 'string'))
      throw new Error(`${THE_PINNED_TABLES_FILE}: ${kind} doesn't hold a list of forms`);
    forms[kind] = pinned;
  }
  return forms;
}
