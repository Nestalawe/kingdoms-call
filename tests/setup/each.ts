// Loaded into every test file. A test fails if it is set to be retried or repeated (a retry hides a test that
// passes only on a lucky run: make it deterministic instead), or if it logs an error with console.error, or leaves
// a promise rejected with nobody handling it, unless it says it expects that. A test that expects console.error
// spies on it (vi.spyOn(console, 'error')); what the spy receives is the test's to check. What is logged outside a
// test fails too: in a beforeAll hook or the file's own code, the test after it; in an afterAll hook, the file.
//
// It also fixes the default locale at en-US on Windows. tests/setup/fixed.mts sets LANG and LC_ALL, which pick the
// locale on macOS and Linux, but Node on Windows takes it from Windows' own region setting: a computer set to the UK
// writes 1 October as 1/10/2026, not 10/1/2026. So a date or a number written with no locale named is written in en-US.
import { afterAll, afterEach, beforeEach, vi } from 'vitest';

const LOCALE = 'en-US';
const FIXED_LOCALE = Symbol.for('kc.fixed-locale');
if (new Intl.DateTimeFormat().resolvedOptions().locale !== LOCALE && !Reflect.has(globalThis, FIXED_LOCALE)) {
  Reflect.set(globalThis, FIXED_LOCALE, true);
  // No locale named: undefined, or an empty list ([]), as the pages write it.
  const orFixed = (locales?: Intl.LocalesArgument) =>
    locales === undefined || (Array.isArray(locales) && !locales.length) ? LOCALE : locales;
  const methods = [
    [Date.prototype, 'toLocaleString'],
    [Date.prototype, 'toLocaleDateString'],
    [Date.prototype, 'toLocaleTimeString'],
    [Number.prototype, 'toLocaleString'],
  ] as const;
  for (const [proto, name] of methods) {
    const written: unknown = Reflect.get(proto, name);
    if (typeof written !== 'function') continue;
    Reflect.set(proto, name, function (this: unknown, locales?: Intl.LocalesArgument, options?: object): unknown {
      const text: unknown = Reflect.apply(written, this, [orFixed(locales), options]);
      return text;
    });
  }
}

const problems: string[] = [];
const original = console.error.bind(console);

console.error = (...args: unknown[]) => {
  // Called through a test's own spy: expected, and the test checks it.
  if (!vi.isMockFunction(console.error)) problems.push('console.error: ' + args.map(String).join(' '));
  original(...args);
};

process.on('unhandledRejection', (reason) => {
  problems.push('unhandled rejection: ' + String(reason instanceof Error ? reason.stack : reason));
});

/** What was logged, and how the test that expects it says so; `where` says when it was logged. */
const theProblemsLogged = (where: string) =>
  new Error(
    `${where}${problems.splice(0).join('\n')}\nA test that expects this says so: vi.spyOn(console, 'error'), or ` +
      'handles the rejection.',
  );

beforeEach(({ task }) => {
  // Logged before this test, after the last one ended: in a beforeAll hook or the file's own code.
  if (problems.length) throw theProblemsLogged('Logged before this test (a beforeAll hook or the file itself):\n');
  const retry = typeof task.retry === 'number' ? task.retry : (task.retry?.count ?? 0);
  const repeats = task.repeats ?? 0;
  if (retry > 0 || repeats > 0) {
    throw new Error(
      `This test is set to be retried (${String(retry)}) or repeated (${String(repeats)}). A test must pass first ` +
        'time: restructure it so its outcome does not depend on luck (tests/README.md).',
    );
  }
});

afterEach(() => {
  if (problems.length) throw theProblemsLogged('');
});

// Registered first, so it runs after the file's own afterAll hooks: what they logged fails the file.
afterAll(() => {
  if (problems.length) throw theProblemsLogged('Logged after the last test (an afterAll hook):\n');
});
