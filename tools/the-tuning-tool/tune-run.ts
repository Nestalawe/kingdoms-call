// npm run tune -- --weights ENTRIES --seed N --candidates K [--alignment A] [--finalists F] [--spread S] [--today FILE]
// [--rounds N] [--jobs N] --out DIR: the tuning tool (BOT-W4,
// the-tuning-tool-a-seeded-search-of-the-weights-judged-by-the-league-the-aims-in-order.ts). From the seed it draws K
// candidates around today's values of the weights named, plays each in the quick league against today's weights, the
// best F (2 by default) in the full league, and writes into DIR the best one's weights file (proposed-weights.json, a
// version's file `npm run league` reads), its full league (league.json), the league's report with the competence bar
// (league-report.md and .json) and the search's record (the-search.json). The same options write the same files, byte
// for byte. It prints the minutes each league took, and exits as the league does (theTuningToolsExitCode, and the
// tool's README): 1, its files written, only when the proposal fails the competence bar in the full league or the full
// league's answer on it is "worse"; 2 when it is refused before any league game, 3 when it fails once begun. --alignment A
// ranks the candidates by the A bots' win share (else the seven alignments' average), after the bar and the league's
// answer.
//
// ENTRIES: a comma-separated list (or --weights more than once): `kind.name` for a weight of the version's own file,
// `Alignment:kind.name` for one alignment's overlay (only the kinds an overlay reaches, as the schema lists them), each with `=lo..hi` if
// its range isn't today's value less and more half of it (--spread S for another share). --today names today's version
// (`newest`, the default, or a version's file). Local only (a maintainer's answer of 2 December): no CI job runs it.
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { playTheLeaguesGamesInTheVm, theVersionFrom } from '../the-league/league-run.ts';
import { THE_FULL_LEAGUES_ROUNDS } from '../the-league/the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';
import {
  THE_SEARCHS_FINALISTS,
  THE_SEARCHS_SPREAD,
  searchTheWeights,
  theTuningToolsExitCode,
  theWeightsASearchMoves,
  writeTheSearchsFiles,
} from './the-tuning-tool-a-seeded-search-of-the-weights-judged-by-the-league-the-aims-in-order.ts';

const USAGE =
  'npm run tune -- --weights kind.name[,Alignment:kind.name[=lo..hi]] --seed N --candidates K [--alignment A] [--finalists F] [--spread S] [--today FILE] [--rounds N] [--jobs N] --out DIR';

/** A whole number of at least `least`, or none. */
function aWholeNumber(written: string | undefined, least: number): number | null {
  const n = Number(written);
  return written !== undefined && Number.isInteger(n) && n >= least ? n : null;
}

/** Set once a league of the search begins: an error before it is a refusal (an option it doesn't take, an alignment
 *  there isn't), and one after it a failure. */
let aLeagueHasBegun = false;

async function main(): Promise<number> {
  const { values } = parseArgs({
    options: {
      weights: { type: 'string', multiple: true },
      seed: { type: 'string' },
      candidates: { type: 'string' },
      alignment: { type: 'string' },
      finalists: { type: 'string' },
      spread: { type: 'string' },
      today: { type: 'string', default: 'newest' },
      rounds: { type: 'string' },
      jobs: { type: 'string' },
      out: { type: 'string' },
    },
  });
  const named = (values.weights ?? []).flatMap((w) => w.split(',')).filter((w) => w.trim() !== '');
  const seed = aWholeNumber(values.seed, 0);
  const candidates = aWholeNumber(values.candidates, 1);
  const finalists = values.finalists === undefined ? THE_SEARCHS_FINALISTS : aWholeNumber(values.finalists, 1);
  const rounds = values.rounds === undefined ? THE_FULL_LEAGUES_ROUNDS : aWholeNumber(values.rounds, 1);
  const spread = values.spread === undefined ? THE_SEARCHS_SPREAD : Number(values.spread);
  if (!named.length || seed === null || candidates === null || finalists === null || rounds === null || !values.out) {
    console.log(USAGE);
    return theTuningToolsExitCode('refused');
  }
  if (!(spread > 0 && spread < 1)) {
    console.log(`--spread takes a share between 0 and 1, not "${values.spread ?? ''}".`);
    return theTuningToolsExitCode('refused');
  }
  const jobs = Number(values.jobs) || os.availableParallelism();
  let today, moves;
  try {
    today = theVersionFrom(values.today);
    moves = theWeightsASearchMoves(named, today, spread);
  } catch (e: unknown) {
    console.log(e instanceof Error ? e.message : String(e));
    return theTuningToolsExitCode('refused');
  }
  const out = values.out;
  const t0 = performance.now();
  let failed: string[] = [];
  const outcome = await searchTheWeights(
    {
      today,
      todayNamed: values.today,
      moves,
      seed,
      candidates,
      finalists,
      alignment: values.alignment ?? null,
      fullRounds: rounds,
      told: (line) => {
        console.log(`${line} (${((performance.now() - t0) / 60_000).toFixed(1)} min in)`);
      },
    },
    async (games, versions, turns) => {
      aLeagueHasBegun = true;
      const played = await playTheLeaguesGamesInTheVm(games, versions, turns, jobs);
      if (played.ok) return played.results;
      failed = played.errors;
      throw new Error(`${String(played.errors.length)} league game(s) failed`);
    },
  ).catch((e: unknown) => {
    console.log([String(e), ...failed].join('\n'));
    return null;
  });
  if (!outcome) return theTuningToolsExitCode(aLeagueHasBegun ? 'failed' : 'refused');
  writeTheSearchsFiles(out, outcome.files);
  const best = outcome.full.find((s) => s.id === outcome.proposed?.id);
  console.log(
    [
      `The search: ${String(candidates)} candidates, ${String(Math.min(finalists, candidates))} in the full league, in ${((performance.now() - t0) / 60_000).toFixed(1)} min.`,
      outcome.proposed
        ? `Proposed: ${outcome.proposed.id} (${moves.map((m) => `${m.entry} ${String(m.today)} → ${String(outcome.proposed?.values[m.entry])}`).join('; ')}); the competence bar ${best?.bar ?? '-'} and the league's answer ${best?.answer ?? '-'} in the full league.`
        : 'No candidate reached the full league.',
      `Written to ${path.resolve(out)}: proposed-weights.json, league.json, league-report.md and .json, the-search.json.`,
    ].join('\n'),
  );
  return best ? theTuningToolsExitCode(best) : 0;
}

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) {
  main().then(
    (code) => (process.exitCode = code),
    (e: unknown) => {
      console.error(e);
      process.exitCode = theTuningToolsExitCode(aLeagueHasBegun ? 'failed' : 'refused');
    },
  );
}
