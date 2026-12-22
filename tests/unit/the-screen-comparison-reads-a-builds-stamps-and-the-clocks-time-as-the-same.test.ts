// The screen comparison run by hand (tests/tools/same-dom.ts) reads what a build or the clock writes as the same on two
// builds, so a screen differs only for what a change did (tests/tools/same-dom-stamps.ts):
// - a build stamp, and a footer's build line, with a commit or "unknown";
// - the GM page's Hall of Fame and telemetry build field ("GM <commit> lb3", "GM <commit> tel2") and the build its
//   Hall of Fame tab names ("<commit> lb3"), a commit against "unknown" (B-31's sweep);
// - the clock time the GM watcher's paused game retries at, a minute apart (B-31's sweep);
// - the text around each is kept, and another seven letters are not read as a build.
// Level 1 (unit): plain text through one function. Static can't: it runs code.
import { describe, expect, test } from 'vitest';
import { unstamped } from '../tools/same-dom-stamps.ts';

/** Whether two texts read the same once unstamped. */
const same = (a: string, b: string) => unstamped(a) === unstamped(b);

describe("a build's stamps", () => {
  test('a build stamp, and a footer build line with a commit or "unknown"', () => {
    expect(same('GM Portal v2026.10.16-1200', 'GM Portal 2026.11.02-0915')).toBe(true);
    expect(same('GM Portal · build 3f2a9c1 · 22 Oct 2026, 10:15', 'GM Portal · build unknown')).toBe(true);
  });

  test("the Hall of Fame's and telemetry's build field, a commit against unknown", () => {
    expect(same('build: GM 3f2a9c1 lb3', 'build: GM unknown lb3')).toBe(true);
    expect(same('"build":"GM 3f2a9c1 tel2"', '"build":"GM 0be41d7 tel2"')).toBe(true);
    expect(same('built by 3f2a9c1 lb3', 'built by unknown lb3')).toBe(true);
  });

  test('the text around a stamp is kept: another version or wording still differs', () => {
    expect(same('build: GM 3f2a9c1 lb3', 'build: GM 3f2a9c1 lb4')).toBe(false);
    expect(same('build: GM 3f2a9c1 lb3', 'build: GM 3f2a9c1 tel3')).toBe(false);
    expect(same('Recorded by Defaced lb3', 'Recorded by unknown lb3')).toBe(false);
  });
});

describe("the clock's time", () => {
  const paused = (at: string) => `Northmarch: Turn 3 — paused after a failed run, retrying ${at}`;

  test("the GM watcher's retry time, a minute apart", () => {
    expect(same(paused('Sat, Nov 7, 01:42 PM'), paused('Sat, Nov 7, 01:43 PM'))).toBe(true);
  });

  test('the game and its turn are kept', () => {
    expect(same(paused('Sat, Nov 7, 01:42 PM'), paused('Sat, Nov 7, 01:42 PM').replace('Turn 3', 'Turn 4'))).toBe(
      false,
    );
  });
});
