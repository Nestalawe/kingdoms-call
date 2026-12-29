import { d100 } from '../dice-and-army-names.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { whatARealmsDiscoveriesAddToConvergingColumnsChanceToUnite } from '../rules/the-registry-of-discovery-effects.ts';
import { commandHandoverLine, pickBattleCommander, relocateChar, syncLeaderCopy } from '../battle/best-commander.ts';
import { theCommanderPicked } from '../battle/hosts-gained-in-a-province.ts';
import { landingPartyFlags } from '../battle/raid-the-coast-and-landing-parties.ts';
import { effStat } from '../heroes/effective-skills-and-hidden-heroes.ts';
import { creditBattle } from '../titles/title-holders-and-battle-merit.ts';
import {
  emit,
  notifyTarget,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../turn/events-and-their-audiences.ts';
import { hisOrderIsAMove, intendedDestination } from '../turn/phase-intents-and-dependency-ordering.ts';
import { contingentUnifyChance } from '../units/movement-pools.ts';
import {
  aFriendStepsIntoAnAssault,
  theMovePointsAFriendsStepIntoAnAssaultSpends,
} from '../units/a-friend-joins-an-assault-only-where-his-own-move-could-take-him.ts';
import { provDistance } from '../world/routes-and-distances.ts';
import type { ArmyInABattle, HeroInABattle } from '../army-tables.ts';
import type { Character, GameState, Province } from '../../schemas/saved-game-state.ts';
import type { TurnContext, TurnOrder } from '../turn/context.ts';

// ── A HERO'S FRIENDS JOIN HIS ASSAULT ON A PROVINCE'S DEFENDERS, AND FIGHT AS ONE HOST ────
// A hero marches on a province its defenders hold with no hero of a realm to lead them: unclaimed land, under a chieftain
// or no commander at all (R-524), or a rival realm's garrison (R-558).
// Each hero of his realm ordered there this phase rolls to join him, and those who do fight in his one battle, under
// the best commander among them. The Move order calls these for all three kinds of defenders. (Its battle against a rival's
// hero has its own join, with its own lines.)

/** A hero of a realm: only one marches (the Move order turns any other away). */
type AHeroOnTheMarch = Character & { player: number };
/** A hero's order as a join marks it: the turn's order, and the hero whose battle he joined this phase (the dispatch then
 *  supersedes the order). */
type AnOrderAsAJoinMarksIt = TurnOrder & { _unifiedWith?: number };
/** The state as a join reads it: the heroes' orders for the turn, by hero (or none), then by phase (or none). */
type TheStateAsAJoinReadsIt = Omit<GameState, 'turnOrders'> & {
  turnOrders: Record<string, (AnOrderAsAJoinMarksIt | null | undefined)[] | undefined>;
};
/** The heroes who fight as one host, the one who commands it, and the copy of him, leading every company, that the
 *  battle is fought on. */
interface TheOneHost {
  readonly party: readonly Character[];
  readonly commander: HeroInABattle;
  readonly inTheBattle: HeroInABattle;
}

/** Whether a friend has already stepped into a province or fought a battle this phase: his own march has
 *  resolved (the mark it leaves, wiped as each phase begins), he has joined another assault, or he has fought an
 *  ordinary, a stalled or a chase battle in it. Such a friend joins no assault: that would be a second step or battle. */
export function hasAlreadySteppedOrFoughtThisPhase(
  turnContext: Pick<TurnContext, 'fieldBattlePhase'>,
  friend: Pick<Character, 'id' | '_enteredProvThisPhase' | '_foughtStalledBattlePhase'>,
  ph: number,
): boolean {
  return (
    friend._enteredProvThisPhase != null ||
    friend._foughtStalledBattlePhase === ph ||
    turnContext.fieldBattlePhase[friend.id] === ph
  );
}

/** The heroes of the marching hero's realm who join his assault on a province's defenders: each ordered to march there
 *  this phase, who hasn't stepped or fought yet and whose own Move could take him there, rolls against the marching
 *  hero's March and the distance between the two. One who joins steps in, and his own order is spent. */
export function theFriendsWhoJoinAnAssaultOnDefenders(
  turnContext: TurnContext,
  c: AHeroOnTheMarch,
  from: Province,
  toProv: Province,
  ph: number,
): Character[] {
  const { G }: { readonly G: TheStateAsAJoinReadsIt } = turnContext;
  const phOrders = asItsGuardReadsIt(G.turnOrders) ?? {};
  const theFriends: Character[] = [];
  G.characters.forEach((ally) => {
    if (!ally.alive || ally.id === c.id || ally.player !== c.player) return;
    if ((asItsGuardReadsIt(ally.armies) ?? []).length === 0) return;
    const allyOrder = phOrders[ally.id]?.[ph];
    // Same normalisation trap as the casting limit: the player portal saves "Move" with a
    // "prov:<id>" target, the bots save "move" with a bare id. The raw comparison matched
    // only the bots, so allied contingents of a HUMAN realm never unified.
    if (!allyOrder || !hisOrderIsAMove(turnContext, ally, allyOrder)) return;
    const allyDest = intendedDestination(turnContext, ally, allyOrder);
    if (allyDest?.id !== toProv.id) return;
    if (hasAlreadySteppedOrFoughtThisPhase(turnContext, ally, ph)) return; // Before the roll
    // nor does one his own Move could not take there now (R-549)
    const thePointsHeSpends = theMovePointsAFriendsStepIntoAnAssaultSpends(turnContext, ally, toProv, ph);
    if (!thePointsHeSpends) return;
    // Roll contingent unify chance based on March skill and distance
    const marchLvl = effStat(turnContext, c, 'march');
    // AK [4.1.2]: the unify chance depends on how far apart the two contingents started — 0
    // = both set out from the same province, 1 = adjacent, 2+ = converging from opposite
    // directions.
    const unifyDist = Math.min(2, Number(provDistance(turnContext, ally.location, from.id)));
    // + sd04 Signal Fires (the discoveries' registry's: "movementCost: a realm's discoveries help
    // converging columns unite")
    const _discUnify = whatARealmsDiscoveriesAddToConvergingColumnsChanceToUnite(G.players[c.player]);
    const unifyChancePct = Math.min(100, contingentUnifyChance(marchLvl, unifyDist) + _discUnify); // sd04 Signal Fires is a `unify` effect
    const unifyRoll = d100();
    if (unifyRoll <= unifyChancePct) {
      theFriends.push(ally);
      emit(turnContext, {
        type: 'combat',
        fact: {
          kind: "a contingent joins a hero's assault on a guarded province",
          allyName: ally.name,
          heroName: c.name,
          provinceName: toProv.name,
          marchLevel: marchLvl,
          chance: unifyChancePct,
          roll: unifyRoll,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: toProv.id,
      });
      aFriendStepsIntoAnAssault(turnContext, ally, toProv, thePointsHeSpends);
      // Prevent ally from processing their own move this phase (mark as spent)
      const theAllysId = ally.id;
      G.turnOrders[theAllysId] ??= [];
      G.turnOrders[theAllysId][ph] = { ...allyOrder, _unifiedWith: c.id }; // allyOrder: the order read there above
    } else {
      emit(turnContext, {
        type: 'combat',
        fact: {
          kind: 'a contingent cannot link up in time against a guarded province',
          allyName: ally.name,
          heroName: c.name,
          provinceName: toProv.name,
          marchLevel: marchLvl,
          chance: unifyChancePct,
          roll: unifyRoll,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
    }
  });
  return theFriends;
}

/** The name of a hero who joins a side's host: pickBattleCommander hands back the heroes it was handed but the one it
 *  picks (the march hands it the contingents it found, none missing), so there is one; for none, the TypeError the
 *  read of his name threw. */
function theNameOfAHeroWhoJoins(h: { readonly name: string } | null | undefined): string {
  if (!h) throw new TypeError("Cannot read properties of undefined (reading 'name')");
  return h.name;
}

/** The marching hero and the friends who joined him, made one host: every company in one line, under the BEST commander
 *  present, not simply the mover. */
export function theOneHostTheyFightAs(
  turnContext: TurnContext,
  c: AHeroOnTheMarch,
  theFriends: readonly Character[],
  toProv: Province,
): TheOneHost {
  const theirCompanies = [
    ...(asItsGuardReadsIt(c.armies) ?? []),
    ...theFriends.flatMap((a) => asItsGuardReadsIt(a.armies) ?? []),
  ];
  const thePick = pickBattleCommander(turnContext, c, theFriends, theirCompanies, toProv, true);
  const commander = theCommanderPicked(thePick.leader),
    party = [c, ...theFriends];
  const inTheBattle: HeroInABattle & { _reinforcedBy: string[] } = {
    ...commander,
    armies: theirCompanies,
    _reinforcedBy: thePick.others.map(theNameOfAHeroWhoJoins),
    ...landingPartyFlags(turnContext, party, toProv),
  }; // Reaver Crews (2026-09-23e) and Raid the Coast (2026-09-23f) stay with the landed troops whoever commands
  if (theFriends.length > 0) {
    if (thePick.changed)
      emit(turnContext, {
        type: 'combat',
        fact: commandHandoverLine(commander, c, toProv.name),
        audience: { actor: c.player, realms: [c.player], seen: 'battle' },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: toProv.id,
      });
    emit(turnContext, {
      type: 'combat',
      fact: {
        kind: 'a combined force goes into battle against a guarded province',
        leaderName: commander.name,
        units: theirCompanies.length,
        reinforcedBy: thePick.others.map(theNameOfAHeroWhoJoins),
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: toProv.id,
    });
  }
  return { party, commander, inTheBattle };
}

/** After the battle, which was fought on a copy of the commander: each hero keeps his own companies that lived, what the
 *  battle wrote on the copy (wounds, items spent, skill gains) goes onto the commander, his merit is credited, and a
 *  host that fell back falls back together. It runs for a lone hero too: the copy's company list is a copy of his, so
 *  without it his fallen companies would still stand. */
export function theHostGoesBackToItsHeroes(
  turnContext: TurnContext,
  { party, commander, inTheBattle }: TheOneHost,
  battle: Parameters<typeof creditBattle>[3],
  toProv: Province,
): void {
  const theLiving = (asItsGuardReadsIt(inTheBattle.armies) ?? []).filter(
    (a: ArmyInABattle) => !a._died && !a._disbanded,
  );
  // each company keeps its identity by reference
  party.forEach((m) => {
    m.armies = (asItsGuardReadsIt(m.armies) ?? []).filter((a) => theLiving.includes(a));
  });
  syncLeaderCopy(turnContext, commander, inTheBattle);
  // a battle against a province's defenders pays Grand Marshal / Sea Lord merit exactly as a war with a rival
  // realm does. `creditBattle` picks the bucket off the province's terrain, so a neutral SEA province pays the Sea
  // Lord, and a neutral commander (player==null) is never debited — only the attacker's own losses count against
  // them. Credited AFTER the copy is synced back, so the sync can never write a pre-battle snapshot of `tm` over the
  // merit just earned.
  creditBattle(turnContext, commander, null, battle, toProv);
  if (party.some((m) => m.location !== inTheBattle.location))
    party.forEach((m) => {
      relocateChar(turnContext, m, inTheBattle.location);
    });
}

/** 2026-10-09 (the owner): a hero pulled into another's assault marched and fought, but the battle's lines are filed
 *  under the hero who marched, so his own season would be blank. Point him at it. */
export function tellEachFriendWhoseHostHeMarchedIn(
  turnContext: TurnContext,
  c: Character,
  theFriends: readonly Character[],
  toProv: Province,
  ph: number,
): void {
  theFriends.forEach((r) => {
    notifyTarget(
      turnContext,
      r,
      {
        kind: "a hero marches in another hero's host against a province",
        heroName: r.name,
        commanderName: c.name,
        provinceName: toProv.name,
        fellThere: asItsGuardReadsIt(r.alive) === false,
      },
      ph,
      'combat',
    );
  });
}
