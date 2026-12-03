// A played game, recorded turn by turn and replayed exactly (B-17ak2, BOT-C5). A recording names a balance matrix
// game, its seed, the realm a person plays (realm 0 of a scripted game) and the engine's commit it was made on; then,
// turn by turn from turn 1, what that realm sent (the orders as the player portal sends them), the choices they were
// built from with each hero's name beside his id, and a line saying why. It ends with the saved game's hash after its
// last turn. Replayed, the game is made again from its seed, the realm sends the recorded orders and the bots play as
// they do: on the same engine the replay ends on the same hash, with nobody choosing.
//
// The hash moves with play: an engine change that changes any seeded game changes it too, as it changes the matrix's
// baselines, and `npm run balance:update` refreshes it with them (Claude's tools' fork 2, option 1). The orders
// themselves are kept as they were sent; a hero whose recorded name is not his name in the replayed game is reported
// as a misfit (a drifted game: his id may be another man's).
import fs from 'node:fs';
import { z } from 'zod';
import { OrdersARealmSubmitsSchema } from '../../src/schemas/orders-a-realm-submits.ts';
import {
  aReplayedGame,
  theGameToReplay,
  type ARecordedTurn,
} from './a-realms-turn-replayed-from-its-seed-in-the-engines-vm.ts';
import { AnOrdersFileSchema } from './an-orders-file-checked-as-the-player-portals-form-would.ts';

/** What the first line of every recording says it is. */
export const WHAT_A_RECORDING_IS =
  "A Kingdoms Call game recorded turn by turn for Claude's tools (docs/architecture/claudes-turns-the-tools-and-the-skills.md)";

const ARecordedTurnSchema = z
  .object({
    turn: z.number().int().min(1),
    reason: z.string(),
    chose: AnOrdersFileSchema,
    // kept as sent, key for key, so the replay sends the same orders; it must still be a realm's orders
    sent: z.unknown().refine((sent) => OrdersARealmSubmitsSchema.safeParse(sent).success, {
      error: 'not the orders a realm submits (src/schemas/orders-a-realm-submits.ts)',
    }),
  })
  .strict();

/** A recording, as its file holds it. Its turns run from 1 without a gap. */
export const ARecordingSchema = z
  .object({
    about: z.literal(WHAT_A_RECORDING_IS),
    game: z.string(),
    seed: z.number().int(),
    realm: z.number().int(),
    engineCommit: z.string(),
    turns: z
      .array(ARecordedTurnSchema)
      .min(1)
      .refine((turns) => turns.every((t, i) => t.turn === i + 1), {
        error: 'the turns must run 1, 2, 3 … with no gap',
      }),
    savedGameHash: z.string(),
  })
  .strict();
export type ARecording = z.infer<typeof ARecordingSchema>;

/** A recording read from its file, checked. */
export function theRecordingIn(file: string): ARecording {
  return ARecordingSchema.parse(JSON.parse(fs.readFileSync(file, 'utf8')));
}

/** A recording as its file holds it: one line a turn, so a diff shows the turns that changed. */
export function theRecordingAsText(recording: ARecording): string {
  const { turns, ...rest } = recording;
  const lines = Object.entries(rest).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
  const turnLines = turns.map((t) => '  ' + JSON.stringify(t)).join(',\n');
  lines.splice(lines.length - 1, 0, ` "turns": [\n${turnLines}\n ]`);
  return `{\n${lines.join(',\n')}\n}\n`;
}

/** A new recording of `game` (its seed `seed`), realm `realm`, from the turns played and the hash after the last. */
export function aRecording(
  at: { game: string; seed: number; realm: number; engineCommit: string },
  turns: ARecordedTurn[],
  savedGameHash: string,
): ARecording {
  return ARecordingSchema.parse({ about: WHAT_A_RECORDING_IS, ...at, turns, savedGameHash });
}

/** `recording` replayed: the saved game's hash after its last turn, each misfit (a recorded hero's name not his name
 *  in the replayed game), and the replay's milliseconds. */
export function theRecordingReplayed(recording: ARecording): { savedGameHash: string; misfits: string[]; ms: number } {
  const t0 = performance.now();
  const spec = theGameToReplay(recording.game, recording.seed);
  const { savedGameHash, misfits } = aReplayedGame(spec, recording.realm, recording.turns.length + 1, recording.turns);
  return { savedGameHash, misfits, ms: Math.round(performance.now() - t0) };
}
