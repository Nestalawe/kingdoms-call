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
  const theNews = { t, p: provId, a: atk, d: def, w: won ? 1 : 0, al: Number(atkLost) || 0, dl: Number(defLost) || 0 };
  const kept = (H._battleNews ?? []).filter(
    (x) => x && t - x.t <= THE_TURNS_THE_WORLD_KEEPS_THE_NEWS_OF_A_BATTLE_BETWEEN_TWO_REALMS,
  );
  H._battleNews = kept;
  kept.push(theNews);
  // each realm that fought it reads it in its report, and keeps it for as many turns among the battles it fought (R-242)
  for (const pi of new Set([atk, def])) {
    const itsLog = theBattlesARealmFought(G, pi);
    if (!itsLog) continue;
    const stillKept = (itsLog._botBattlesItFought ?? []).filter(
      (x) => x && t - x.t <= THE_TURNS_THE_WORLD_KEEPS_THE_NEWS_OF_A_BATTLE_BETWEEN_TWO_REALMS,
    );
    stillKept.push({ ...theNews });
    itsLog._botBattlesItFought = stillKept;
  }
}
/** A realm's record, where the battles it fought are read and written (a battle's province may be none); none for a
 *  seat with no realm. */
function theBattlesARealmFought(
  G: GameState,
  pi: number,
): { _botBattlesItFought?: (ABattlesNews | null | undefined)[] | undefined } | undefined {
  const theRealms: readonly (GameState['players'][number] | null | undefined)[] = G.players;
  return theRealms[pi] ?? undefined;
}
/** A battle a realm's hero commanded, as his realm's report told it: the turn, the province and the realm that held it as
 *  the battle began (none for nobody's land), the hero, whether he attacked and whether he won, the companies on his side
 *  as it began (those who fought beside him too), how many of them are no longer with it, and that side's strength as it fought. */
export interface ABattleAHeroLed {
  readonly t: number;
  readonly p: number;
  readonly o: number | null;
  readonly h: number;
  readonly a: number;
  readonly w: number;
  readonly n: number;
  readonly l: number;
  readonly s: number;
}
/** B-50g: the battle joins those the hero's realm keeps of this turn, for a computer realm to plan its next turn from;
 *  the turns before this one are dropped. */
export function noteTheBattleAHeroLed(G: GameState, theRealm: number, theBattle: ABattleAHeroLed) {
  const theRealms: readonly (GameState['players'][number] | null | undefined)[] = G.players;
  const realm = theRealms[theRealm];
  if (!realm) return;
  realm._theBattlesItsHeroesLed = [
    ...(realm._theBattlesItsHeroesLed ?? []).filter((x) => x.t === theBattle.t),
    { ...theBattle },
  ];
}
/** The battles realm `realm`'s heroes led in turn `turn`. */
export function theBattlesItsHeroesLedIn(
  realm: { readonly _theBattlesItsHeroesLed?: readonly ABattleAHeroLed[] | undefined } | null | undefined,
  turn: number,
): readonly ABattleAHeroLed[] {
  return (realm?._theBattlesItsHeroesLed ?? []).filter((x) => x.t === turn);
}
/** The battles realm `realm` (a computer realm's own record) fought, as its reports told them and it keeps them
 *  (R-242). */
export function theBattlesTheRealmFought(
  realm: { readonly _botBattlesItFought?: readonly (ABattlesNews | null | undefined)[] | undefined } | null | undefined,
): readonly (ABattlesNews | null | undefined)[] {
  return realm?._botBattlesItFought ?? [];
}
