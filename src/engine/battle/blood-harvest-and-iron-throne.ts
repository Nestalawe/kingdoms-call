import { THE_RACE_THE_RISEN_DEAD_ARE_MADE_AS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { KC_THE_WONDERS_FIGURES_IN_A_BATTLE } from '../../content/kingdoms-call-data.ts';
import { kcRng } from '../rng.ts';
import { armyUnitName } from '../dice-and-army-names.ts';
import {
  whereACompanyThatLeavesNoGraveReturns,
  type ACompanyAsTheGravelessTestReadsIt,
} from '../rules-on-plain-values/a-company-that-leaves-no-grave-a-summoned-elemental-a-groves-ents-or-a-wild-hunts-beast.ts';
import { theWonderServesTheRealm } from '../discoveries.ts';
import { whatARealmsDiscoveriesAddToABloodHarvest } from '../rules/the-registry-of-discovery-effects.ts';
import { whatARealmsAlignmentClaimsForEachFoeDestroyed } from '../rules/the-registry-of-alignment-abilities.ts';
import { QUALITY_TIERS } from '../army-tables.ts';
import { aBloodOfferingMayTakeTheCompany } from '../rules-on-plain-values/the-company-a-call-to-arms-musters-a-blood-offerings-companies-and-a-consecrations-checks.ts';
import { unitAsItsRealmSeesIt } from '../rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { narrate } from '../turn/events-and-their-audiences.ts';
import type { NarrativeLine } from '../turn/events-and-their-audiences.ts';
import type { TurnContext } from '../turn/context.ts';
import type { Army } from '../../schemas/saved-game-state.ts';
import type { TheLastRitesOfABattle } from '../graves.ts';

// Its types (plan P1-10b9): each parameter typed as wide as the body's guards (plan P1-10b's Decision 3), so each guard
// stays. A unit's type is any string, as the schema holds it (armyUnitName takes any, since plan P1-10b's later rows).
/** A victor: his realm and id, each guarded. */
interface AVictor {
  readonly id?: number | null | undefined;
  readonly player?: number | null | undefined;
}
/** A fallen unit as the Iron Throne reads it: its type, quality and name, and the marks that keep it from rising
 *  (skeletal already; summoned or bound, R-254). */
type AFallenUnit = Pick<Army, 'type' | 'quality' | 'unitName' | '_isSkeletal'> & ACompanyAsTheGravelessTestReadsIt;
/** A company of the victor's own host as Blood Harvest's rise reads it (R-375): its quality (which it may raise), its
 *  name, and the marks that keep it from rising (borrowed for a while: summoned or charmed; a bound beast; a skeleton). */
export type ACompanyABloodHarvestMayRaise = Pick<
  Army,
  'type' | 'quality' | 'unitName' | '_isSkeletal' | '_wildHuntUntilTurn' | '_phantom'
> & { readonly _temporary?: boolean | undefined };

/** Whether Blood Harvest may raise a company (R-375): one a Blood Offering may take (R-133's rule: not borrowed, bound
 *  or risen) and below the top tier. */
function mayTheHarvestRaiseIt(a: ACompanyABloodHarvestMayRaise): boolean {
  const theTier = QUALITY_TIERS.indexOf(a.quality);
  return aBloodOfferingMayTakeTheCompany(unitAsItsRealmSeesIt(a)) && theTier > -1 && theTier < QUALITY_TIERS.length - 1;
}

// ── BLOOD HARVEST AND THE IRON THRONE (plan P1-08c: lifted out of resolveTurn) ────
// What a victory gives back: a Pagan victor's gold from the fallen, and the rise of his own companies (B-09j, R-375),
// and an Evil realm's fallen foes rising as its skeletons (the Iron Throne of Skulls). Both take the turn's context
// first (src/engine/turn/context.ts). `theVictorsCompanies`: the victor's own host still standing (an ally's never
// rises), raised in place.
export function bloodHarvest(
  turnContext: Pick<TurnContext, 'G'>,
  winner: AVictor | null | undefined,
  destroyed: number,
  narrative: NarrativeLine[],
  theVictorsCompanies: readonly ACompanyABloodHarvestMayRaise[],
) {
  const { G } = turnContext;
  if (winner?.player == null || !(destroyed > 0)) return;
  // the Blood Harvest's gold for each foe (the alignment abilities' registry's since P1-19ax1: "fate: a realm's
  // alignment claims gold for each foe destroyed"), from its row
  const theClaim = whatARealmsAlignmentClaimsForEachFoeDestroyed(G.players[winner.player]?.alignment);
  if (theClaim === null) return;
  const _pl = G.players[winner.player];
  if (!_pl) return; // a Pagan realm: its alignment was read above
  // + ap09 Skull Tithe (the discoveries' registry's since plan P1-19af: "fate: a realm's discoveries add to a blood
  // harvest")
  const _take = destroyed * (theClaim.theGold + whatARealmsDiscoveriesAddToABloodHarvest(_pl));
  _pl.gold = (_pl.gold || 0) + _take;
  narrate(narrative, {
    kind: 'the blood harvest claims offerings from the fallen enemy units',
    fallenUnitCount: destroyed,
    offeringsGold: _take,
  });
  // the rise (R-375): for each foe destroyed, the row's chance that one company drawn among those that can rise rises a
  // tier (its chance die always drawn; the die that draws the company only when one can rise)
  const theRisen: ACompanyABloodHarvestMayRaise[] = [];
  for (let i = 0; i < destroyed; i++) {
    if (kcRng() >= theClaim.theChanceACompanyRises) continue;
    const theRisable = theVictorsCompanies.filter(mayTheHarvestRaiseIt);
    if (theRisable.length === 0) continue;
    const theCompany = theRisable[Math.floor(kcRng() * theRisable.length)];
    const theNextTier = theCompany ? QUALITY_TIERS[QUALITY_TIERS.indexOf(theCompany.quality) + 1] : undefined;
    if (!theCompany || theNextTier === undefined) continue; // (a die under 1 draws one of them, below the top tier)
    theCompany.quality = theNextTier;
    if (!theRisen.includes(theCompany)) theRisen.push(theCompany);
  }
  if (theRisen.length > 0)
    narrate(narrative, {
      kind: 'the blood harvest raises companies of the victor',
      theRisen: theRisen.map((a) => ({ unitName: a.unitName, quality: a.quality })),
    });
}
// GRAND DESIGN — Evil (Iron Throne of Skulls): enemy units that fall in a battle you WIN have a
// 20% chance to rise as your skeletons. Copies are pushed into the winner's WORKING array before
// its survivor-filter, so they carry through to the surviving force. Already-skeletal dead are
// left be, and so are a summoned elemental, a Grove's Ents and a Wild Hunt's beast (R-254). None rises from a battle
// whose Last Rites are said (`theLastRites`, the battle's own: its field was holy ground as it began, R-303), and no
// die is drawn (R-435).
export function ironThroneRaise(
  turnContext: Pick<TurnContext, 'G'>,
  winnerChar: AVictor | null | undefined,
  // not readonly: Array.isArray narrows a readonly list to any[]
  deadUnits: (AFallenUnit | null | undefined)[] | null | undefined,
  narrative: NarrativeLine[] | null | undefined,
  theLastRites: Pick<TheLastRitesOfABattle, 'areSaid'>,
) {
  const { G } = turnContext;
  if (winnerChar?.player == null || winnerChar.id == null || !Array.isArray(deadUnits)) return;
  if (theLastRites.areSaid) return;
  const _pl = G.players[winnerChar.player];
  if (!theWonderServesTheRealm(turnContext, winnerChar.player, 'iron-throne-of-skulls')) return;
  // Combat runs on shallow COPIES whose sync-back keeps only armies already on the real
  // character, so a freshly-raised skeleton pushed to the copy is dropped. Queue by the winner's
  // real id; flush at turn end.
  let _r = 0;
  deadUnits.forEach((u) => {
    // a summoned elemental, a Grove's Ents and a Wild Hunt's beast return where they came from: none rises (R-254),
    // and no die is drawn for one
    if (
      u &&
      !u._isSkeletal &&
      whereACompanyThatLeavesNoGraveReturns(u) === null &&
      kcRng() < KC_THE_WONDERS_FIGURES_IN_A_BATTLE.theChanceTheIronThroneRaisesEachSlainUnit
    ) {
      G._pendingRises ??= [];
      G._pendingRises.push({
        charId: winnerChar.id,
        unit: {
          type: u.type,
          quality: u.quality,
          race: THE_RACE_THE_RISEN_DEAD_ARE_MADE_AS,
          _isSkeletal: true,
          unitName: `${String(u.unitName || armyUnitName(u.type))} (Skeletal)`,
        },
      });
      _r++;
    }
  });
  if (_r > 0 && narrative)
    narrate(narrative, { kind: "the iron throne of skulls raises the enemy's fallen as skeletons", raisedCount: _r });
}
