// How many test files npm test runs at once (Vitest's maxWorkers), chosen in vitest.config.mts. Its own .mts file, with
// no import, so vitest.config.mts can load it as an ES module without Node's warning (as
// tests/lib/the-coverage-runs-ceiling.mts is); tests/unit/npm-test-runs-two-fewer-files-than-the-cores-at-once-and-
// three-at-most-on-windows.test.ts checks the choice.

/** The computer a run is on: its cores (os.availableParallelism()), its system (process.platform), and KC_JOBS. */
interface TheComputer {
  cores: number;
  platform: string;
  kcJobs: string | undefined;
}

/** The test files run at once: KC_JOBS when it is a number above 0; else two fewer than the cores, at least 2 (no more
 *  than the cores) and at most 8, or at most 3 on Windows (win32). The measures behind each: vitest.config.mts. */
export const testFilesAtOnce = ({ cores, platform, kcJobs }: TheComputer): number => {
  const asked = Number(kcJobs);
  if (asked > 0) return asked;
  const most = platform === 'win32' ? 3 : 8;
  return Math.min(most, Math.max(2, cores - 2), cores);
};
