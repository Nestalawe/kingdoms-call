// Every named balance scenario (tests/balance/scenarios/, `npm run balance -- <scenario>`) can stage its scene and play
// its turn: none stops with "could not stage", and the page reports no error. A scenario that can't stage measures
// nothing, and only a session that runs it by name would find out (the required ones are played by every
// `npm run balance`; battle, encounter and lair by nobody else).
//
// Level 2 (scenario): the staging is checked against the real page's world and turn, so only a played turn shows it;
// unit/balance-scenario.test.ts checks each scenario's title, runs and labels without playing it. Run n is played as
// scenario-worker.ts plays it: seed n, the matrix's clock. A required scenario stages the same scene every run, so one
// run is enough; the others vary it by the run's number (encounter.ts takes its four Spy pairings in turn; its first,
// Spy 0 against 0, staged even while the other three could not), so their first four runs are played.
import { expect, test } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootScenario } from '../lib/scenario.ts';
import { timeLimitGivenAsANumber } from '../lib/time-limits.ts';
import { scenarioFile, scenarioNames, type Scenario } from '../../tools/balance/scenario.ts';
import { START } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';

const RUNS_OF_A_SCENE_THAT_VARIES = 4;

test.for(scenarioNames())(
  '%s stages its scene and plays its turn',
  // one run takes 1 to 4 s on a laptop, four of a varying scene about 4.5 s; a runner took five times that at worst
  timeLimitGivenAsANumber(60_000),
  async (name) => {
    const scenario = ((await import(scenarioFile(name))) as { default: Scenario }).default;
    const runs = scenario.requires ? 1 : RUNS_OF_A_SCENE_THAT_VARIES;
    for (let run = 1; run <= runs; run++) {
      const sc = await bootScenario({ seed: run, now: START, telemetry: true });
      try {
        const stats = await scenario.play(sc, run);
        expect(sc.errs, `run ${String(run)}: no page error`).toEqual([]);
        expect(
          scenario.figures.filter((f) => f in stats),
          `run ${String(run)} measures a figure`,
        ).not.toEqual([]);
      } finally {
        sc.W.close();
      }
    }
  },
);
