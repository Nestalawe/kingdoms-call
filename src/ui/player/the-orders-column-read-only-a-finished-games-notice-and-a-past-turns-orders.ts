// The orders column when no orders can be given (batch "the report and the map"): once the game is over the live
// order form is gone and the column says so (R-513). It is drawn in a container of its own, `#orders-read-only`,
// beside the live form's card and never inside it, so the live form's fields and anything typed into them are left as
// they were.
import { kcHtml, type KcSafeHtml } from '../shared/kc-safe.ts';
import { theElementWithTheId } from '../shared/the-pages-element-with-the-id.ts';
import { refreshOrdersVisibility } from './dispatches.ts';

/** Whether the report now open is a finished game's: set as a report opens, read on coming back from a past turn. */
let theOpenGameIsOver = false;
export function theOpenGameIsOverNow(over: boolean) {
  theOpenGameIsOver = over;
}

/** The orders column shows the live order form. */
function theOrdersColumnShowsTheLiveForm() {
  theElementWithTheId('orders-read-only', HTMLElement).style.display = 'none';
  theElementWithTheId('orders-card', HTMLElement).style.display = 'block';
  refreshOrdersVisibility(true); // live turn: orders available; on desktop the desk tab decides display
}

/** The orders column shows `view`, read only, in place of the live form (which is hidden, not emptied). */
function theOrdersColumnShowsReadOnly(view: KcSafeHtml) {
  theElementWithTheId('orders-card', HTMLElement).style.display = 'none';
  const readOnly = theElementWithTheId('orders-read-only', HTMLElement);
  readOnly.innerHTML = String(view);
  readOnly.style.display = 'block';
  refreshOrdersVisibility(true); // the Orders tab stays: it has something to read
}

/** The orders column for the live turn: the order form, or, once the game is over, the notice that it is (R-513). */
export function theOrdersColumnShowsTheLiveTurn() {
  if (!theOpenGameIsOver) {
    theOrdersColumnShowsTheLiveForm();
    return;
  }
  theOrdersColumnShowsReadOnly(kcHtml`<h2 style="margin:0;padding:8px 0">⚜ Orders</h2>
    <div class="msg-info"><strong>The game is over.</strong> No more orders can be sent. Past turns' orders stay readable: choose a turn above.</div>`);
}
