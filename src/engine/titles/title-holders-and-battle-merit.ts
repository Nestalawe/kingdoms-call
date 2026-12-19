import {
  noteRealmBattle,
  noteTheBattleAHeroLed,
} from '../world/the-news-the-world-keeps-of-each-battle-between-two-realms.ts';
import { TM, creditBeastUnit } from './perks.ts';
import { theDeedsABattlesMeritIsCreditedTo } from '../rules-on-plain-values/the-merit-a-hero-or-the-figure-a-realm-holds-an-imperial-title-by-as-its-row-measures-it.ts';
import type { Character, MajorTitleKey, MinorTitleKey, Province } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from '../turn/context.ts';

// ── TITLE HOLDERS AND BATTLE MERIT (plan P1-08a: lifted out of resolveTurn) ────
// Who holds a Title or a minor title this turn (G._titleHolders and G._minorHolders, worked out once at the start of
// the turn: see "LIVE TITLE PERKS" in resolveTurn), and the merit a battle earns. Each takes the turn's context first
// (src/engine/turn/context.ts).
/** A side of a battle fought: the companies that marched in, those left after it, and its strength as it fought. */
interface ASideOfTheBattleFought {
  readonly companies: number;
  readonly left: number;
  readonly strength: number;
}
// ── TITLE MERIT: battles ── Grand Marshal (land) / Sea Lord (sea): the winner gains +1 per enemy
// unit destroyed; the loser loses 1 per own unit lost. Counted from the pooled battle copies,
// which still carry _died flags at the call site. 2026-09-16: credited for EVERY battle — a rival
// realm, a neutral province's chieftain and his guard, a leaderless neutral guard, or an enemy
// realm's bare garrison alike. The bucket is chosen off the province's terrain, so one helper
// pays the Grand Marshal ashore and the Sea Lord at sea: the count of deeds whose title's row counts the battles
// fought there (B-06n). 2026-09-12: reads
// combatVsChar/combatVsNPC's OWN casualty counts. A leaderless defence
// (an enemy realm's garrison) has no commander to debit, so only the attacker's merit moves; the
// attacker is still debited for their own dead when a garrison throws them back.
export function creditBattle(
  turnContext: TurnContext,
  atkChar: Character | null | undefined,
  defChar: Character | null | undefined,
  battle:
    | {
        won?: boolean | undefined;
        atkLost?: number | undefined;
        defLost?: number | undefined;
        theAttackersSide?: ASideOfTheBattleFought | undefined;
        theDefendersSide?: ASideOfTheBattleFought | undefined;
      }
    | null
    | undefined,
  prov: Province | null | undefined,
) {
  const { G } = turnContext;
  if (!atkChar || !battle || atkChar.player == null) return;
  // WAR ASSESSMENT news (2026-09-29): a battle between two realms is remembered a few turns. The defending realm is
  // the defending hero's; a hero who serves no realm names none (the province's holder never read of the battle); with
  // no defending hero (a garrison's battle) the province's holder.
  {
    const _dp = defChar ? defChar.player : prov && prov.owner != null ? prov.owner : null;
    if (_dp != null && _dp !== atkChar.player)
      noteRealmBattle(G, prov ? prov.id : null, atkChar.player, _dp, !!battle.won, battle.atkLost, battle.defLost);
  }
  // B-50g: each commander's realm keeps the battle he led for its next turn (a computer realm learns from it)
  if (prov)
    for (const { c, side, won, attacks } of [
      { c: atkChar, side: battle.theAttackersSide, won: !!battle.won, attacks: 1 },
      { c: defChar, side: battle.theDefendersSide, won: !battle.won, attacks: 0 },
    ])
      if (c?.player != null && side)
        noteTheBattleAHeroLed(G, c.player, {
          t: G.turn,
          p: prov.id,
          o: prov.owner,
          h: c.id,
          a: attacks,
          w: won ? 1 : 0,
          n: side.companies,
          l: Math.max(0, side.companies - side.left),
          s: side.strength,
        });
  // 2026-09-21: a commander killed in this battle's pre-battle duel earns nothing from it.
  // handleHeroDeath docks 25% of accumulated Title merit AT the moment of death, so anything
  // credited afterwards escapes that penalty entirely and can swing a Title race.
  if (atkChar.alive === false) return;
  const bucket = theDeedsABattlesMeritIsCreditedTo(prov && prov.terrain === 'sea' ? 'at sea' : 'on land');
  const atkLost = battle.atkLost || 0,
    defLost = battle.defLost || 0;
  const defCmdr = defChar && defChar.player != null ? defChar : null;
  if (battle.won) {
    TM(atkChar)[bucket] += defLost;
    if (defCmdr) TM(defCmdr)[bucket] -= defLost;
  } else {
    if (defCmdr) TM(defCmdr)[bucket] += atkLost;
    TM(atkChar)[bucket] -= atkLost;
  }
  // THE BEASTLORD AND THE WILDWARDEN. The WINNER is credited one point for every Monster- or
  // Creature-category unit still under their banner when the fighting stops. Counted from the
  // survivors on purpose: a commander who threw a dragon into the line and lost it has won the
  // field but not shown mastery of the beast. The loser is not debited \u2014 unlike the
  // Marshal's ledger these titles only ever rise, matching the Monster-Bane's shape.
  const victor = battle.won ? atkChar : defCmdr;
  if (victor && victor.alive !== false) (victor.armies || []).forEach((a) => creditBeastUnit(TM(victor), a, 1)); // a dead victor showed no mastery of the beast
}

export function charHoldsTitle(turnContext: TurnContext, c: Character | null | undefined, key: MajorTitleKey) {
  const { G } = turnContext;
  return !!(
    c &&
    G._titleHolders &&
    G._titleHolders[key] &&
    G._titleHolders[key].charId != null &&
    G._titleHolders[key].charId === c.id
  );
}
export function playerHoldsTitle(turnContext: TurnContext, pi: number | null | undefined, key: MajorTitleKey) {
  const { G } = turnContext;
  return !!(G._titleHolders && G._titleHolders[key] && G._titleHolders[key].playerIndex === pi);
}
/** A hero as his minor titles are read: his id (a Hunting Rumours copy's is a string no holder's id matches). */
interface AHeroAsHisMinorTitlesAreRead {
  readonly id: Character['id'] | string;
}
export function charMinor(
  turnContext: TurnContext,
  c: AHeroAsHisMinorTitlesAreRead | null | undefined,
  key: MinorTitleKey,
) {
  const { G } = turnContext;
  return !!(c && G._minorHolders && G._minorHolders[key] && G._minorHolders[key].charId === c.id);
}
