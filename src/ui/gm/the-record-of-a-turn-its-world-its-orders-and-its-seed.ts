// The record of a turn, which the turn's shell hands the database to keep (P2-01): what the engine plays the turn again
// from, exactly. What it holds, who opens it and how it replays:
// docs/architecture/every-turn-kept-what-a-record-holds-who-opens-it-and-how-it-replays.md.
import type { AGame, ARealmAsTheTurnRunsIt, ATurnKept } from '../../db/the-db-interface-and-its-areas.ts';

/** What a turn is played from, but its seed: the world and the realms' orders, each as JSON text. */
type WhatATurnIsPlayedFrom = Pick<ATurnKept, 'state' | 'slots'>;

/** What the turn is played from, to be taken before it is played: the world `world` word for word as the database held
 *  it (its fields' order is part of the play), and the realms `realms` in the order loaded, each with its number,
 *  whether the computer plays it, and its orders: no account and no name. */
export function whatThisTurnIsPlayedFrom(
  world: AGame['game_state'],
  realms: readonly Pick<ARealmAsTheTurnRunsIt, 'player_index' | 'user_id' | 'orders'>[],
): WhatATurnIsPlayedFrom {
  return {
    state: typeof world === 'string' ? world : JSON.stringify(world),
    slots: JSON.stringify(
      realms.map((realm) => ({ player_index: realm.player_index, bot: !realm.user_id, orders: realm.orders })),
    ),
  };
}

/** The SHA-256 of `text` (as UTF-8), in hex; null where the browser can't make one: a record without it is still a
 *  record, and nothing about keeping a turn may stop the turn. */
async function theHashOf(text: string): Promise<string | null> {
  try {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
  } catch {
    return null;
  }
}

/** The record of a turn played from `from` and the seed `seed` by the page's build `build`, which made the world
 *  `theWorldItMade` (the engine's words, before the shell stamps the run's time on them). */
export async function theRecordOfThisTurn(
  from: WhatATurnIsPlayedFrom,
  seed: number,
  build: ATurnKept['build'],
  theWorldItMade: string,
): Promise<ATurnKept> {
  return { ...from, seed, build, resultHash: await theHashOf(theWorldItMade) };
}
