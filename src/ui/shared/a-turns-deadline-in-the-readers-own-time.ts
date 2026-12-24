// A turn's deadline in the reader's own time: the GM page's turn-mode panel and watcher, and the player page's game
// card, write it by this one function. A deadline of none reads "—" on both pages (the maintainers' answer, KD-148).
import { theDateOf } from './a-value-of-any-kind-read-as-javascript-reads-it.ts';

/** A deadline (a date's words or its number, as a game's turn mode holds it) as its day, date and time in the reader's
 *  own form; none reads "—", and a value no date is made of reads as its words. */
export function fmtDeadline(iso: unknown): string {
  if (!iso) return '—';
  try {
    return theDateOf(iso).toLocaleString(undefined, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    const shown: unknown = iso;
    return String(shown);
  }
}
