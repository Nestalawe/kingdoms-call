import { kcHtml } from '../shared/kc-safe.ts';
import { ensureMobileDefault, setupDeskLayout, teardownDeskLayout } from './layout.ts';
import { _closeMapTip } from './map.ts';
import { saveMessageReads, stopMessagePolling } from './dispatches.ts';

// ── PLAYER-TO-PLAYER DISPATCHES (compose) ────
// Realms write to each other in the ✉ Dispatches tab: real threads, sent and read at once, no waiting for a turn
// to resolve. The orders form has no message composer.
//
// What is deliberately KEPT:
//  · `collectMessages()` always returns [], so the submit payload keeps its shape and a GM build reading
//    `orders.messages` still parses it.
//  · The engine's delivery code and the Chronicle's "Dispatches" section, so dispatch lines written into past
//    turn reports still render when a player browses their history.
export function collectMessages() {
  return [];
}
// Declared globals: one binding the page's files and its tests share (ui/player/globals.ts says why).
globalThis.currentGamePlayerId = null; // last game_player row opened — lets UI actions re-render the report
// The report currently shown on the map (current turn, or a past-turn snapshot when browsing
// history)
globalThis.viewingReport = null;
// Which past turn the player is currently viewing (null = the current/latest turn). See
// refreshTurnNavHighlight().
globalThis.viewedTurn = null;
// Restyle the turn-nav buttons: the current turn is full crimson; the past turn currently being
// viewed (if any) is a LIGHTER crimson; all others are the plain outlined style. Buttons carry
// their turn number in data-turn and the navigator stores the resolved turn in data-resolved, so
// this can be re-run on its own whenever the viewed turn changes without rebuilding the buttons.
// ── TURN NUMBERING, PLAYER-FACING (a maintainer's decision of 27 September) ──────────────────────
// ONE number everywhere: the turn the realm is living through — games.turn. That is what the GM
// portal, the player's game list, the turn-mode/deadline line, the Orders card, the report header and the
// history buttons all show.
// The per-turn snapshots in turn_logs are KEYED by the resolved turn (turn_logs.turn =
// games.turn − 1 at the moment the row was written). That key lives in the database and is NOT
// renumbered — snapshotTurnLabel() converts it to the turn the player knew it as: the report
// written when turn N finished is the briefing acted on during turn N+1, and the founding
// snapshot (key 0) is the Turn 1 briefing.
export function snapshotTurnLabel(key: unknown) {
  return (parseInt(String(key)) || 0) + 1;
}
export function refreshTurnNavHighlight() {
  const navEl = document.getElementById('turn-nav-btns');
  if (!navEl) return;
  const resolved = parseInt(navEl.dataset['resolved'] ?? '-1');
  // every child is a button the navigator writes
  [...navEl.children]
    .filter((child) => child instanceof HTMLElement)
    .forEach((btn) => {
      const d = parseInt(String(btn.dataset['turn']));
      const isCurrent = d === resolved;
      const isViewed = viewedTurn != null && d === viewedTurn && !isCurrent;
      let bg = 'transparent',
        border = 'var(--stone)',
        color = 'var(--stone)';
      if (isCurrent) {
        bg = 'var(--crimson)';
        border = 'var(--crimson)';
        color = '#fff';
      } else if (isViewed) {
        bg = '#b34a4a';
        border = 'var(--crimson)';
        color = '#fff';
      } // lighter crimson = the turn on screen
      btn.style.cssText = `font-size:.68rem;padding:2px 8px;border:1px solid ${border};background:${bg};color:${color};cursor:pointer;border-radius:2px`;
    });
}

// scroll the report column to one of its main sections, keeping the target heading clear of the
// sticky jump-bar. On desktop the middle column is its own scroll container; on a phone
// (single-column view) the page scrolls, so fall back to scrollIntoView there.
export function jumpToReportSection(id: string) {
  const tgt = document.getElementById(id);
  if (!tgt) return;
  if (tgt.style.display === 'none') return;
  const col = document.getElementById('rp-report-col');
  const bar = document.getElementById('report-jumpbar');
  const barH = bar ? bar.offsetHeight : 0;
  if (col && col.scrollHeight > col.clientHeight && getComputedStyle(col).overflowY !== 'visible') {
    const top = col.scrollTop + tgt.getBoundingClientRect().top - col.getBoundingClientRect().top - barH;
    col.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  } else {
    tgt.style.scrollMarginTop = `${String(barH)}px`;
    tgt.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
export function show(id: string) {
  try {
    _closeMapTip();
  } catch {
    // dismiss any province popup when leaving/entering a section
  }
  // leaving the report drops the "#game=…" address, so a refresh from any other screen does not
  // bounce back into a report.
  if (id !== 'sec-report' && (location.hash || '').startsWith('#game=')) {
    try {
      history.replaceState(null, '', location.pathname + location.search);
    } catch {
      // the address stays as it is
    }
  }
  if (id !== 'sec-report') {
    try {
      stopMessagePolling();
      void saveMessageReads();
    } catch {
      // the dispatches' state may not be declared yet
    }
  } // no dispatch poll off the report screen
  document.querySelectorAll('section').forEach((s) => {
    s.classList.remove('section-active');
  });
  document.getElementById(id)?.classList.add('section-active');
  // On a phone, default the report screen to the Report view the first time it's shown.
  if (id === 'sec-report') {
    ensureMobileDefault();
    if (window.innerWidth < 821) teardownDeskLayout();
    else setupDeskLayout();
  }
}

/** The sign-in screen, its message saying `words` in plain language: a player signed out mid-load (R-294), or an
 *  account the portal can't show (R-293). */
export function theSignInScreenSaying(words: string) {
  show('sec-auth');
  const msg = document.getElementById('auth-msg');
  if (msg) msg.innerHTML = String(kcHtml`<div class="msg-error">${words}</div>`);
}
/** What a player signed out mid-load reads (R-294). */
export const SIGNED_OUT_MID_LOAD = 'You were signed out. Please sign in again.';
