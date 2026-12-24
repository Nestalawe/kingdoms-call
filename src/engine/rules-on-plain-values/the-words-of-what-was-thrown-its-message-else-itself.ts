// ── The words of what was thrown: its message, else itself ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can
// share them. The turn writes what a read of the save threw by it; the player page's Dispatches write what a database
// refusal or an error threw by it.

/** The words of what was thrown, as `${(e && e.message) || e}` wrote them: its message, else itself (an error of
 *  another realm's class too: a test's engine runs in a vm; a database's refusal, which is not an Error). */
export function theWordsOfWhatWasThrown(e: unknown): string {
  let words: unknown = e;
  if (e) {
    const message: unknown = Reflect.get(Object(e), 'message');
    if (message) words = message;
  }
  return String(words);
}
