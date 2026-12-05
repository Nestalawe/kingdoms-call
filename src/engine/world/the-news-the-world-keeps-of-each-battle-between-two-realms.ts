// The news the world keeps of each battle between two realms (B-17ct: the rule the battle's merit writes, in
// creditBattle, which the bots read; it was in src/engine/bots/war.ts).
import type { GameState } from '../../schemas/saved-game-state.ts';

/** A battle between two realms as the war's news holds it: its province is none where the battle's merit is counted
 *  with no province. */
export interface ABattlesNews {
  readonly t: number;
  readonly p: number | null;
  readonly a: number;
  readonly d: number;
  readonly w: number;
  readonly al: number;
  readonly dl: number;
}
/** The world, where the war's news is read and written (a battle's province may be none). */
export function theNewsHolder(G: GameState): { _battleNews?: (ABattlesNews | null | undefined)[] | undefined } {
  return G;
}
// Battles between two realms, kept a few turns so bots can read recent fortunes (GM creditBattle).
/** The world keeps the news of a battle between two realms this many turns: the rule (#956), which the bots read, not a
 *  weight of theirs. */
export const THE_TURNS_THE_WORLD_KEEPS_THE_NEWS_OF_A_BATTLE_BETWEEN_TWO_REALMS = 4;
export function noteRealmBattle(
  G: GameState,
  provId: number | null,
  atk: number,
  def: number,
  won: boolean,
  atkLost: number | undefined,
  defLost: number | undefined,
) {
  const t = G.turn || 0;
  const H = theNewsHolder(G);
  const kept = (H._battleNews ?? []).filter(
    (x) => x && t - x.t <= THE_TURNS_THE_WORLD_KEEPS_THE_NEWS_OF_A_BATTLE_BETWEEN_TWO_REALMS,
  );
  H._battleNews = kept;
  kept.push({ t, p: provId, a: atk, d: def, w: won ? 1 : 0, al: Number(atkLost) || 0, dl: Number(defLost) || 0 });
}
