import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { theStateThePairsEntryHolds } from '../rules-on-plain-values/how-two-realms-stand-the-key-of-the-pair-and-the-state-its-entry-holds.ts';
import {
  TERROR_MAX_STACKS,
  TERROR_PCT_PER_STACK,
  theTerrorsFigureShown,
} from '../rules-on-plain-values/the-terror-an-evil-victory-leaves-its-share-a-stack-and-its-most-stacks.ts';
import { getNeighborsP } from '../world/map-helpers.ts';
import {
  everyStackOfTerrorOnAProvinceStartsItsTurnsAgain,
  layATerrorStackOnAProvince,
  liftTheTerrorFromAProvinceItsRealmHolds,
  terrorLingersOnAProvince,
} from '../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { whatARealmsDiscoveriesAddToTheTerrorAVictoryLeaves } from '../rules/the-registry-of-discovery-effects.ts';
import { doesARealmsAlignmentLayTerrorAfterItsVictory } from '../rules/the-registry-of-alignment-abilities.ts';
import type { Army, Province } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from '../turn/context.ts';
import type { NarrativeLine } from '../turn/events-and-their-audiences.ts';
import { narrate } from '../turn/events-and-their-audiences.ts';

// ── EVIL TERROR, IN STACKS ────
// Terror after an Evil victory: its spread to the battle province and its neighbours (spreadTerror), its stack where an
// Evil realm's hero slays a hero (layTerrorWhereAnEvilRealmsHeroSlaysAHero), and its toll on the defenders there
// (weakenTheDefendersByTheTerrorThere). Each takes the turn's context first (src/engine/turn/context.ts). The mark
// itself (its stacks laid and lifted, and whose it is) is the marks' module's (src/engine/world/the-marks-on-a-province-…).
// ── EVIL TERROR EFFECT ────
// Every battle an Evil realm's host wins, attacking or defending, at any margin, terrorises the battle province AND
// every adjacent province but the victor's own (R-307: a realm's Terror on its own ground
// is never felt, and a capture wipes it). Each stack lasts three turns (R-530), and all go when the province changes hands: no battle spends it.
// It weakens the defenders there only when the attacker is the realm whose Terror it is, or that realm's ally
// (−10% strength per stack, at most 3 stacks: −30%); a save already holding more is read as 3. The two figures,
// TERROR_PCT_PER_STACK and TERROR_MAX_STACKS, are on plain values
// (src/engine/rules-on-plain-values/the-terror-an-evil-victory-leaves-its-share-a-stack-and-its-most-stacks.ts) because
// buildTurnReport reads them too (terrorReadingOf).

/** A realm's share a stack: the base tenth, and what its discoveries add (ae03 Reign of Terror: the discoveries'
 *  registry's: "fate: a realm's discoveries add to the terror a victory leaves"). */
function theShareAStackOfARealmsTerror(turnContext: TurnContext, byPlayer: number): number {
  return TERROR_PCT_PER_STACK + whatARealmsDiscoveriesAddToTheTerrorAVictoryLeaves(turnContext.G.players[byPlayer]);
}

export function spreadTerror(
  turnContext: TurnContext,
  battleProv: Province,
  byPlayer: number,
  narrative: NarrativeLine[] | null | undefined,
) {
  const { G } = turnContext;
  const around = getNeighborsP(battleProv, G.world.cols, G.world.rows, G.world.provinces);
  const seen = new Set<number>();
  const theShare = theShareAStackOfARealmsTerror(turnContext, byPlayer);
  [battleProv, ...around].forEach((tp) => {
    if (seen.has(tp.id)) return;
    seen.add(tp.id);
    if (tp.owner === byPlayer) return; // never on the victor's own ground (the builder's reading, R-307)
    layATerrorStackOnAProvince(tp, G.turn, byPlayer, theShare);
  });
  if (narrative) {
    const adjNames = around
      .filter((n) => n.owner !== byPlayer)
      .map((n) => n.name)
      .filter(Boolean);
    narrate(narrative, {
      kind: 'terror radiates from a province after an evil victory',
      realm: byPlayer,
      realmName: G.players[byPlayer]?.name ?? '',
      provName: battleProv.name,
      onTheFieldItself: battleProv.owner !== byPlayer,
      surroundingLands: adjNames,
      terrorPctPerStack: theTerrorsFigureShown(theShare),
    });
  }
}

/** One stack of an Evil realm's Terror on the province where its hero slays a hero (R-308), unless the slayer's
 *  own realm holds it (R-317, R-321: another Evil realm's province takes the stack). Whether it was laid. */
export function layTerrorWhereAnEvilRealmsHeroSlaysAHero(
  turnContext: TurnContext,
  prov: Province | null | undefined,
  theSlayersRealm: number | null | undefined,
): boolean {
  const { G } = turnContext;
  if (!prov || theSlayersRealm == null) return false;
  if (!doesARealmsAlignmentLayTerrorAfterItsVictory(G.players[theSlayersRealm]?.alignment)) return false;
  if (prov.owner === theSlayersRealm) return false;
  layATerrorStackOnAProvince(
    prov,
    G.turn,
    theSlayersRealm,
    theShareAStackOfARealmsTerror(turnContext, theSlayersRealm),
  );
  return true;
}

/** Spread Dread on the province where a realm's hero stands: one stack of its Terror where none lies; where Terror
 *  already grips it, whoever's it is, no stack is added and every stack there starts its three turns again (R-534).
 *  The stacks it renewed, or 'a stack is laid'. */
export function spreadDreadWhereAHeroStands(
  turnContext: TurnContext,
  prov: Province,
  byPlayer: number,
): 'a stack is laid' | { theStacksRenewed: number } {
  if (terrorLingersOnAProvince(prov))
    return { theStacksRenewed: everyStackOfTerrorOnAProvinceStartsItsTurnsAgain(prov, turnContext.G.turn) };
  layATerrorStackOnAProvince(prov, turnContext.G.turn, byPlayer, theShareAStackOfARealmsTerror(turnContext, byPlayer));
  return 'a stack is laid';
}

/** Whether a host of this realm feels the Terror on a province: the realm whose Terror it is, or its ally (R-309). */
function doesTheAttackerFeelTheTerror(turnContext: TurnContext, theTerrorsRealm: number, theAttackersRealm: number) {
  return (
    theAttackersRealm === theTerrorsRealm ||
    theStateThePairsEntryHolds(turnContext.G.relations, theTerrorsRealm, theAttackersRealm) ===
      THE_STATES_TWO_REALMS_STAND_IN.allied
  );
}

// The Terror lingering in a province at the start of a battle weakens its defenders, when the attacker is its realm or
// that realm's ally: returns true if applied. Never spent (R-309).
export function weakenTheDefendersByTheTerrorThere(
  turnContext: TurnContext,
  prov: Province,
  defenders: Army[] | null | undefined,
  theAttackersRealm: number | null | undefined,
  narrative: NarrativeLine[] | null | undefined,
) {
  if (!terrorLingersOnAProvince(prov)) return false;
  const theTerrorsRealm = prov._terrorisedBy;
  if (theTerrorsRealm === undefined || theTerrorsRealm === null) return false;
  // Terror never demoralises the forces of the very Evil realm that laid it: an older save's Terror on a province its
  // realm now holds is lifted (no realm lays Terror on its own ground, and a capture wipes it).
  if (prov.owner === theTerrorsRealm) {
    liftTheTerrorFromAProvinceItsRealmHolds(prov);
    return false;
  }
  if (theAttackersRealm == null || !doesTheAttackerFeelTheTerror(turnContext, theTerrorsRealm, theAttackersRealm))
    return false;
  const stacks = Math.min(TERROR_MAX_STACKS, prov._terrorStacks);
  const _tp = prov._terrorPct || TERROR_PCT_PER_STACK;
  const frac = Math.min(_tp * stacks, _tp * TERROR_MAX_STACKS);
  (defenders || []).forEach((d) => {
    d._terrorMult = Math.max(0, 1 - frac);
  }); // 2026-09-24: a modifier (armStr), not pre-battle damage
  if (narrative)
    narrate(narrative, {
      kind: 'terror lingers in a province and its defenders fight demoralised',
      realm: theTerrorsRealm,
      realmName: turnContext.G.players[theTerrorsRealm]?.name ?? '',
      provName: prov.name,
      terrorPct: theTerrorsFigureShown(frac),
      terrorStacks: stacks,
    });
  return true;
}
