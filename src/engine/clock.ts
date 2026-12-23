// ── kcClock: the engine's clock (P1-07) ────
// The engine and its views (src/engine/, src/views/) read the time only through kcClock(), never through Date (lint
// refuses Date there: eslint.config.js, its cases planted in tests/static/harness.test.ts). It reads Date.now() at the
// moment it is called, so a test's pinned Date (bootJsdom's opts.now) pins it too. The page's own screens (deadlines,
// "x minutes ago", the auto-turn watcher) read Date as before. Nothing in the engine or its views reads it any more
// (P1-18b, P1-18d): the turn's shell does, to stamp when the turn ran.
//   kcClock()        now, in ms since 1970
//   kcClock.date()   now, as a Date (one reading of the clock, as new Date() is)
export function kcClock() {
  return Date.now();
}
kcClock.date = function () {
  return new Date(kcClock());
};
