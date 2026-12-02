// npm run claude-turn -- --game <matrix id> [--seed N] --realm N --turn T --out <folder> (B-17aj, BOT-C1, BOT-C6)
//
// Shows a realm's turn as the realm reads it, for a person or Claude: a balance matrix game (its id; --seed gives the
// same set-up other dice) replayed from its seed in the engine's vm, no page, up to the turn before T; then, in the
// output folder:
//   report.json   the report the realm reads for its orders of turn T
//   view.json     what it may see of the world (playerView's output, src/views/what-each-realm-may-see-of-the-world.ts;
//                 BOT-V1 may change what a bot reads)
//   offered.json  each hero's orders by name and their targets, as the player portal's form offers them (booted)
//   bot.json      a bot realm only: the orders it gave on turn T, and what the bots kept of its choices (B-17b)
//   sheet.md      the digest, 15 KB at most: read it first
// Nothing else: the replay's saved state stays in memory (R-043). Local only: no database, no network, no CI job.
// The how-to: docs/architecture/claudes-turns-the-tools-and-the-skills.md.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { aRealmsTurnReplayed, theGameToReplay } from './a-realms-turn-replayed-from-its-seed-in-the-engines-vm.ts';
import { theBootedOrderForm } from './the-orders-the-booted-form-offers-a-realms-heroes.ts';
import { theSheetOfARealmsTurn } from './the-sheet-a-person-or-claude-reads-first-of-a-realms-turn.ts';

const { values } = parseArgs({
  options: {
    game: { type: 'string' },
    seed: { type: 'string' },
    realm: { type: 'string' },
    turn: { type: 'string' },
    out: { type: 'string' },
  },
});
const { game, seed, realm, turn, out } = values;
if (!game || realm === undefined || turn === undefined || !out) {
  console.error('usage: npm run claude-turn -- --game <matrix id> [--seed N] --realm N --turn T --out <folder>');
  process.exit(2);
}
/** Replays the game, judges the report on the booted form, and writes the files. */
async function main(asked: { game: string; seed: string | undefined; realm: string; turn: string; out: string }) {
  const { game, seed, realm, turn, out } = asked;
  const t0 = performance.now();
  const spec = theGameToReplay(game, seed === undefined ? undefined : Number(seed));
  const read = aRealmsTurnReplayed(spec, Number(realm), Number(turn));
  const t1 = performance.now();
  const form = await theBootedOrderForm();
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
  ];
  for (const [name, text] of files) fs.writeFileSync(path.join(out, name), text);
  const s = (ms: number) => (ms / 1000).toFixed(1);
  console.log(
    `${spec.id} (seed ${String(spec.seed)}), realm ${String(read.realm)}, turn ${String(read.turn)}: the replay ${s(t1 - t0)} s, the form ${s(t2 - t1)} s`,
  );
  for (const [name, text] of files) console.log(`  ${path.join(out, name)}  ${String(Buffer.byteLength(text))} bytes`);
}
main({ game, seed, realm, turn, out }).then(
  () => process.exit(0),
  (e: unknown) => {
    console.error(e instanceof Error ? e.message : String(e));
    process.exit(1);
  },
);
