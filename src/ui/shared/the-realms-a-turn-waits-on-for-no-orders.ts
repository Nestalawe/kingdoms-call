// The realms a turn waits on for no orders: a realm that has conceded or been extinguished, or holds neither a province
// nor a living hero. The GM page's readiness pill and watcher, and the player page's "orders in" tally, count the
// realms the turn waits on by this one test, so the two pages' counts agree. A games row's settings (its `meta`
// column, read by the caller with gameMetaOf, the engine's) list the realms at their last save; a row without them is
// read from its world, parsed by the reader the caller hands in (both pages hand in the one they share, which lets a
// world of `null` through to its screen's plain error: R-509, R-295).
import { isAList, theField, theListToSearch, thisOrElse } from './a-value-of-any-kind-read-as-javascript-reads-it.ts';

/** Whether the realm at `idx` of the world `G` (a game's state as parsed: any value, `{}` for none) is waited on for
 *  no orders. */
export function realmExemptFromOrders(G: unknown, idx: number) {
  const pl = theField(thisOrElse(G ? theField(G, 'players') : G, []), idx);
  if (!pl) return false;
  if (theField(pl, 'conceded') || theField(pl, '_eliminated')) return true;
  const hasProv = Number(theField(thisOrElse(theField(pl, 'provinces'), []), 'length')) > 0;
  const hasChar = theListToSearch(thisOrElse(G ? theField(G, 'characters') : G, [])).some(
    (c) => Boolean(c) && Boolean(theField(c, 'alive')) && theField(c, 'player') === idx,
  );
  return !hasProv && !hasChar;
}
/** The same test from a games row: its settings' list where they hold one, else its world, as `theWorld` parses it. */
export function realmExemptInTheRow(
  settings: Readonly<Record<string, unknown>> | null,
  theWorld: () => unknown,
  idx: number,
) {
  const exempt = settings ? settings['exempt'] : undefined;
  if (isAList(exempt)) return exempt.includes(idx);
  return realmExemptFromOrders(theWorld(), idx);
}
