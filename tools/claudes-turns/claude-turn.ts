// npm run claude-turn -- --game <matrix id> [--seed N] --realm N --turn T [--orders <file>] [--record <file>] --out <folder>
// npm run claude-turn -- --replay <recording> [--update]
// (B-17aj, BOT-C1, BOT-C6; --orders: B-17ak1, BOT-C2; --record and --replay: B-17ak2, BOT-C5)
//
// Shows a realm's turn as the realm reads it, for a person or Claude: a balance matrix game (its id; --seed gives the
// same set-up other dice) replayed from its seed in the engine's vm, no page, up to the turn before T; then, in the
// output folder:
//   report.json   the report the realm reads for its orders of turn T
//   view.json     what it may see of the world (playerView's output, src/engine/sight/what-each-realm-may-see-of-the-world.ts;
//                 BOT-V1 may change what a bot reads)
//   offered.json  each hero's orders by name and their targets, as the player portal's form offers them (booted)
//   bot.json      a bot realm only: the orders it gave on turn T, and what the bots kept of its choices (B-17b)
//   sheet.md      the digest, 15 KB at most: read it first
// With --orders (realm 0 of a scripted game only, the one a person plays): the orders file is checked on the booted
// form as the player would give it, each order it would refuse refused with its reason, the rest played as turn T;
// the folder then holds turn T+1's files (the same five, the realm's view after the turn), and beside them:
//   refused.json  each refusal: the hero, the phase (none: all his orders), the order, and why
//   sent.json     the orders the player portal's booted form sent for the choices left, which the turn played
// With --record (realm 0 of a scripted game): the game is recorded turn by turn in that file, from turn 1 to the last
// turn played (T with --orders, else T - 1): each turn's orders as sent, the choices, each hero's name, and a line why
// (the orders file's `reason`; the matrix's scripted orders for the turns nobody gave), then the saved game's hash. A
// file that is there already is a recording of turns 1 to T - 1: the replay sends its orders, and turn T joins it.
// --replay plays a recording again from its seed and says whether it ends on its hash; --update rewrites the hash, but
// not when a recorded hero's name no longer fits the game (a misfit)
// (npm run balance:update runs it on the committed recording: tools/balance/run.ts's RECORDING).
// Nothing else: the replay's saved state stays in memory (R-043). Local only: no database, no network, no CI job.
// The how-to: docs/architecture/claudes-turns-the-tools-and-the-skills.md.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import {
  aRecording,
  theRecordingAsText,
  theRecordingIn,
  theRecordingReplayed,
  type ARecording,
} from './a-played-game-recorded-turn-by-turn-and-replayed-exactly.ts';
import { aReplayedGame, theGameToReplay } from './a-realms-turn-replayed-from-its-seed-in-the-engines-vm.ts';
import { AnOrdersFileSchema, theOrdersFileChecked } from './an-orders-file-checked-as-the-player-portals-form-would.ts';
import { theBootedOrderForm } from './the-orders-the-booted-form-offers-a-realms-heroes.ts';
import { theSheetOfARealmsTurn } from './the-sheet-a-person-or-claude-reads-first-of-a-realms-turn.ts';

const { values } = parseArgs({
  options: {
    game: { type: 'string' },
    seed: { type: 'string' },
    realm: { type: 'string' },
    turn: { type: 'string' },
    orders: { type: 'string' },
    record: { type: 'string' },
    replay: { type: 'string' },
    update: { type: 'boolean', default: false },
    out: { type: 'string' },
  },
});
const { game, seed, realm, turn, orders, record, replay, update, out } = values;

/** The engine's commit this checkout is on, and whether src/ has edits not committed. */
function theEnginesCommit(): string {
  const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();
  const commit = git('rev-parse', '--short=12', 'HEAD');
  return git('status', '--porcelain', '--', 'src') ? `${commit} with edits to src/ not committed` : commit;
}

/** --replay: the recording played again; with --update its hash rewritten. 0 when it ends on its hash (or is
 *  rewritten), 1 when not. */
function replayed(file: string, rewrite: boolean): number {
  const recording = theRecordingIn(file);
  const { savedGameHash, misfits, ms } = theRecordingReplayed(recording);
  const turns = `${recording.game} (seed ${String(recording.seed)}), realm ${String(recording.realm)}, turns 1 to ${String(recording.turns.length)}`;
  console.log(`${file}: ${turns} replayed in ${(ms / 1000).toFixed(1)} s`);
  for (const m of misfits) console.log(`  a misfit: ${m}`);
  if (savedGameHash === recording.savedGameHash) {
    console.log(`  the same end: ${savedGameHash}`);
    return 0;
  }
  if (rewrite && misfits.length) {
    console.log(
      `  a different end (${savedGameHash}), and not rewritten: the recording no longer fits the game (the misfits above), so a new hash would hide it`,
    );
    return 1;
  }
  if (rewrite) {
    fs.writeFileSync(file, theRecordingAsText({ ...recording, savedGameHash }));
    console.log(`  its hash rewritten: ${recording.savedGameHash} -> ${savedGameHash}`);
    return 0;
  }
  console.log(`  a different end: the recording says ${recording.savedGameHash}, the replay ${savedGameHash}`);
  return 1;
}

if (replay) process.exit(replayed(replay, update));
if (!game || realm === undefined || turn === undefined || !out) {
  console.error(
    'usage: npm run claude-turn -- --game <matrix id> [--seed N] --realm N --turn T [--orders <file>] [--record <file>] --out <folder>\n' +
      '       npm run claude-turn -- --replay <recording> [--update]',
  );
  process.exit(2);
}
/** Replays the game, judges the report on the booted form, and writes the files. */
async function main(asked: {
  game: string;
  seed: string | undefined;
  realm: string;
  turn: string;
  orders: string | undefined;
  record: string | undefined;
  out: string;
}) {
  const { game, seed, realm, turn, orders, record, out } = asked;
  const t0 = performance.now();
  const spec = theGameToReplay(game, seed === undefined ? undefined : Number(seed));
  const file = orders === undefined ? null : AnOrdersFileSchema.parse(JSON.parse(fs.readFileSync(orders, 'utf8')));
  const before: ARecording | null = record && fs.existsSync(record) ? theRecordingIn(record) : null;
  if (before && (before.game !== spec.id || before.seed !== spec.seed || before.realm !== Number(realm)))
    throw new Error(
      `${String(record)} records ${before.game} (seed ${String(before.seed)}), realm ${String(before.realm)}: not this game`,
    );
  if (before && before.turns.length !== Number(turn) - 1)
    throw new Error(
      `${String(record)} holds turns 1 to ${String(before.turns.length)}: the next is --turn ${String(before.turns.length + 1)}`,
    );
  const replayed = aReplayedGame(spec, Number(realm), Number(turn), before?.turns);
  if (record && replayed.read.isBot)
    throw new Error(`realm ${realm} of ${spec.id} is a bot's: only realm 0 of a scripted game is recorded`);
  for (const m of replayed.misfits) console.log(`a misfit in ${record ?? ''}: ${m}`);
  const turns = [...replayed.played];
  let savedGameHash = replayed.savedGameHash;
  const t1 = performance.now();
  const form = await theBootedOrderForm();
  let read = replayed.read;
  const after: [string, string][] = [];
  if (file) {
    const { refused, sent } = await theOrdersFileChecked(form, read.report, read.turn, file);
    const played = replayed.playTheTurn(sent);
    const { payload, next } = played;
    read = next;
    const { reason, ...chose } = file;
    turns.push({ turn: Number(turn), reason: reason ?? 'given by hand, with no reason written', chose, sent: payload });
    savedGameHash = played.savedGameHash;
    after.push(['refused.json', JSON.stringify(refused, null, 1)], ['sent.json', JSON.stringify(payload, null, 1)]);
    console.log(`turn ${turn} played; ${String(refused.length)} refused:`);
    for (const r of refused) console.log(`  ${r.why}`);
  }
  const offered = await form.offers(read.report, read.turn);
  form.close();
  const t2 = performance.now();
  const sheet = theSheetOfARealmsTurn({ ...read, offered });
  fs.mkdirSync(out, { recursive: true });
  const files: [string, string][] = [
    ['report.json', JSON.stringify(read.report, null, 1)],
    ['view.json', JSON.stringify(read.view, null, 1)],
    ['offered.json', JSON.stringify(offered, null, 1)],
    ...(read.isBot
      ? [
          [
            'bot.json',
            JSON.stringify({ theOrdersItGave: read.theOrdersTheBotGave, theBotsRecord: read.theBotsRecord }, null, 1),
          ] satisfies [string, string],
        ]
      : []),
    ['sheet.md', sheet],
    ...after,
  ];
  for (const [name, text] of files) fs.writeFileSync(path.join(out, name), text);
  const s = (ms: number) => (ms / 1000).toFixed(1);
  console.log(
    `${spec.id} (seed ${String(spec.seed)}), realm ${String(read.realm)}, turn ${String(read.turn)}: the replay ${s(t1 - t0)} s, the form${file ? ' and the turn' : ''} ${s(t2 - t1)} s`,
  );
  for (const [name, text] of files) console.log(`  ${path.join(out, name)}  ${String(Buffer.byteLength(text))} bytes`);
  if (record) {
    const text = theRecordingAsText(
      aRecording(
        { game: spec.id, seed: spec.seed, realm: Number(realm), engineCommit: theEnginesCommit() },
        turns,
        savedGameHash,
      ),
    );
    fs.writeFileSync(record, text);
    console.log(
      `  ${record}  turns 1 to ${String(turns.length)}, ${String(Buffer.byteLength(text))} bytes, ends on ${savedGameHash}`,
    );
  }
}
main({ game, seed, realm, turn, orders, record, out }).then(
  () => process.exit(0),
  (e: unknown) => {
    console.error(e instanceof Error ? e.message : String(e));
    process.exit(1);
  },
);
