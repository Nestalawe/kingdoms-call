// How many test files npm test runs at once (tests/lib/the-test-files-at-once.mts, read by vitest.config.mts): two
// fewer than the cores, from 2 up to 8, and 3 at most on Windows; KC_JOBS sets the count on any computer.
// - Windows: on a 16-core Windows laptop with virus scanning excluded from the clone and %TEMP%, 8 files at once failed
//   a planted-fault test of engine-purity.test.ts at its 5 s limit in three runs of three (5.4 s to 6.0 s); 4 at once
//   passed, but its nearest test reached 4.9 s of 5 s on a busy run; 3 at once never passed 2.9 s of 5 s in three runs
//   (the figures: vitest.config.mts's comment).
// - Elsewhere: P1-01d's measures (8 on a 14-core laptop, 2 on CI's 4-core runners) stand.
// Level 1 (unit): a pure function on made-up computers; no file, no run.
import { describe, expect, test } from 'vitest';
import { testFilesAtOnce } from '../lib/the-test-files-at-once.mts';

const on = (platform: string, cores: number, kcJobs?: string) => testFilesAtOnce({ cores, platform, kcJobs });

describe('the test files run at once', () => {
  test('on a Mac or Linux: two fewer than the cores, at least 2 (no more than the cores) and at most 8', () => {
    for (const platform of ['darwin', 'linux']) {
      // 1 core, 2, 4 (CI's runners), 6, 14 (the laptop P1-01d measured), 16, 32.
      expect(
        [1, 2, 4, 6, 14, 16, 32].map((cores) => on(platform, cores)),
        platform,
      ).toEqual([1, 2, 2, 4, 8, 8, 8]);
    }
  });

  test('on Windows: the same rule, but 3 at most', () => {
    expect([1, 2, 4, 6, 14, 16, 32].map((cores) => on('win32', cores))).toEqual([1, 2, 2, 3, 3, 3, 3]);
  });

  test('KC_JOBS sets the count on any computer; empty, 0 or not a number leaves the rule', () => {
    for (const platform of ['darwin', 'linux', 'win32']) {
      expect(on(platform, 16, '1'), platform).toBe(1);
      expect(on(platform, 16, '8'), platform).toBe(8);
      expect(on(platform, 4, '12'), platform).toBe(12);
      for (const kcJobs of ['', '0', 'many']) expect(on(platform, 4, kcJobs), `${platform} ${kcJobs}`).toBe(2);
    }
  });
});
