// Perform Rite: a Pagan hero's rite at a ritual site (the Rites of Awakening, Supplanting, the Wild Hunt, Blood and
// the Ley), one rite a province a turn (R-008). Who may give it (the creed alone) is the alignment abilities'
// registry's, at "orderValidity: who may give an alignment order"; the rest is the order's own. Its dice in their
// place: the Wild Hunt's beasts' names, drawn in its loop.
import { hasARealmFoundTheFeatureAtAPlace } from '../../world/the-barrows-and-ritual-sites-a-realm-has-found.ts';
import { THE_RACE_OF_THE_WILD } from '../../../content/kingdoms-call-data.ts';
import { THE_ALIGNMENT_ORDERS } from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { QUALITY_TIERS } from '../../army-tables.ts';
import { WILD_HUNT_UNITS, theTurnsAWildHuntServesBeyondThisOne, wildHuntPrice } from '../../items/tiers-and-hoards.ts';
import { recordBattleGraves } from '../../graves.ts';
import { armyUnitName } from '../../dice-and-army-names.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../../turn/events-and-their-audiences.ts';
import { refreshMovePool } from '../../units/movement-pools.ts';
import { aHeroMayRaiseNoCompaniesHere, resolveUnitGainInProvince } from '../../battle/hosts-gained-in-a-province.ts';
import { asItsGuardReadsIt } from '../../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { theCompaniesABloodOfferingGivesAndRaises } from '../../rules-on-plain-values/the-company-a-call-to-arms-musters-a-blood-offerings-companies-and-a-consecrations-checks.ts';
import { unitAsItsRealmSeesIt } from '../../rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { servesARealm } from '../spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import {
  theNameDrawn,
  theProvinceIsHanded,
  theRealmIsHanded,
} from '../recruit-and-hire-orders-companies-mercenaries-and-heroes.ts';
import type { ABeastBoundAsTheLineNamesIt } from '../the-facts-the-explore-and-search-orders-lines-record.ts';
import type { Army, Character, Province, Realm } from '../../../schemas/saved-game-state.ts';
import type { TurnContext } from '../../turn/context.ts';
import { theCheckAnAlignmentOrderRefusesAHeroOn } from '../../rules/the-registry-of-alignment-abilities.ts';
import {
  doesTheOrderNameTheRiteOfAwakening,
  doesTheOrderNameTheRiteOfSupplanting,
  doesTheOrderNameTheRiteOfTheLey,
  theProvinceALeyOrderNames,
  theRitualSitesTheLeyReaches,
  theWildHuntSourceAnOrderBindsFrom,
  theRitesAreOpenToARealm,
  theBlightedLandAWildHuntOrderCannotBindFrom,
  theWildProvincesAWildHuntMayBindFrom,
  whyAHeroMayNotPerformARiteAtARitualSite,
  whyAHeroMayNotSupplantARitualSite,
  whyAHeroMayNotWakeARitualSite,
  type ARiteAtAWokenRitualSite,
} from '../../rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts';
import { getNeighborsP } from '../../world/map-helpers.ts';
import { resolveMoveOrder } from '../move-order-marches-voyages-and-battles-on-arrival.ts';
import { areAllied } from '../../realms/relations-and-captures.ts';
import { isBlighted } from '../../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { discoverFeat } from '../../sight/heroes-in-sight-features-discovered-and-army-size-bands.ts';
import type { TheFactOfTheExploreAndSearchOrdersLine } from '../the-facts-the-explore-and-search-orders-lines-record.ts';
import { noteTheStepAlongTheLeyAHeroTook } from '../../world/the-steps-along-the-ley-a-realms-heroes-took-in-the-turn-just-played.ts';

/** The Rite of Supplanting (R-371): the hero takes over the woken ritual site of the province he stands in,
 *  his realm's, sacred to another Pagan realm that is not its ally, for the row's price; the site is then sacred to his
 *  realm, and the province's one rite is spent (R-008). The realm that loses it is told. A refusal leaves the site, the
 *  treasury and the province's rite as they were. */
function resolveTheRiteOfSupplanting(
  turnContext: TurnContext,
  c: Character & { player: number },
  prov: Province,
  player: Realm | undefined,
  theSite: NonNullable<Province['features']>[number],
) {
  const tell = (fact: TheFactOfTheExploreAndSearchOrdersLine) => {
    emit(turnContext, {
      type: 'system',
      fact,
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
  };
  theRealmIsHanded(player);
  const theAnswer = whyAHeroMayNotSupplantARitualSite({
    itIsHisRealms: prov.owner === c.player,
    theSite,
    hisRealm: c.player,
    isAnAlly: (other) => areAllied(turnContext, c.player, other),
    theTreasury: () => player.gold || 0,
  });
  switch (theAnswer.refused) {
    case 'it is not a province of his realm':
      tell({
        kind: 'a hero cannot supplant a ritual site his realm does not hold',
        heroName: c.name,
        siteName: theSite.name,
        provinceName: prov.name,
      });
      return;
    case 'its ritual site is not woken':
      tell({
        kind: 'a hero cannot supplant a ritual site that is not woken',
        heroName: c.name,
        siteName: theSite.name,
        provinceName: prov.name,
      });
      return;
    case 'its ritual site is sacred to his realm':
      tell({
        kind: 'the ritual site is already sacred to his realm',
        heroName: c.name,
        siteName: theSite.name,
        provinceName: prov.name,
      });
      return;
    case 'its ritual site is sacred to an ally':
      tell({
        kind: 'a hero cannot supplant a ritual site sacred to an ally',
        heroName: c.name,
        siteName: theSite.name,
        provinceName: prov.name,
      });
      return;
    case 'the treasury cannot pay':
      tell({ kind: 'a hero cannot afford the Rite of Supplanting', heroName: c.name, price: theAnswer.thePrice });
      return;
    case null:
      break;
  }
  const theFormerRealm = theSite.sacredTo;
  player.gold -= theAnswer.thePrice;
  prov._riteTurn = turnContext.G.turn; // the province's one rite this turn is spent
  theSite.sacredTo = c.player;
  discoverFeat(theSite, c.player);
  emit(turnContext, {
    type: 'explore',
    fact: {
      kind: 'a hero supplants a ritual site',
      heroName: c.name,
      siteName: theSite.name,
      provinceName: prov.name,
      realmName: player.name,
      formerRealmName: theFormerRealm != null ? (turnContext.G.players[theFormerRealm]?.name ?? '') : '',
      price: theAnswer.thePrice,
    },
    audience: {
      actor: c.player,
      realms: theFormerRealm != null ? [c.player, theFormerRealm] : [c.player],
      seen: 'there',
    },
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    province: prov.id,
  });
}

/** Whether the Wild Hunt or the Rite of Blood is refused at the ritual site where the hero stands (R-376 to
 *  R-378): his realm's rites are open (a woken site sacred to it anywhere); the site is woken and sacred to his
 *  realm or an ally; a realm holds the province; and, for the Wild Hunt, no company of a realm neither his nor his ally
 *  stands there, a garrison or a host (R-378). Tells the hero's realm why, and returns true, when refused. */
function isTheRiteRefusedAtTheRitualSite(
  turnContext: TurnContext,
  c: Character & { player: number },
  prov: Province,
  theSite: NonNullable<Province['features']>[number],
  theRite: ARiteAtAWokenRitualSite,
): boolean {
  const { G } = turnContext;
  const theAnswer = whyAHeroMayNotPerformARiteAtARitualSite({
    theRite,
    theRitesAreOpen: theRitesAreOpenToARealm(G.world.provinces, c.player),
    theSite,
    hisRealm: c.player,
    isAnAlly: (other) => areAllied(turnContext, c.player, other),
    isTheProvinceHeldByARealm: prov.owner != null,
    doesACompanyOfARealmNotHisAllyStandThere: () => {
      const isHisOrAllied = (other: number) => other === c.player || areAllied(turnContext, c.player, other);
      return (
        (prov.owner != null && !isHisOrAllied(prov.owner) && prov.garrisonArmies.length > 0) ||
        G.characters.some(
          (x) =>
            x.alive && x.location === prov.id && x.player != null && !isHisOrAllied(x.player) && x.armies.length > 0,
        )
      );
    },
  });
  const theWhere = { heroName: c.name, siteName: theSite.name, provinceName: prov.name };
  let fact: TheFactOfTheExploreAndSearchOrdersLine;
  switch (theAnswer.refused) {
    case null:
      return false;
    case 'the rites are not open to his realm':
      fact = { kind: 'the rites are not open to a realm with no woken ritual site', ...theWhere };
      break;
    case 'its ritual site is not woken':
      fact = { kind: 'a hero cannot perform a rite at a ritual site not woken', ...theWhere };
      break;
    case 'its ritual site is sacred to a realm not his ally':
      fact = { kind: 'a hero cannot perform a rite at a ritual site sacred to a realm not his ally', ...theWhere };
      break;
    case 'no realm holds the province':
      fact = { kind: 'a hero cannot perform a rite in a province no realm holds', ...theWhere };
      break;
    case 'a company of a realm not his ally stands there':
      fact = { kind: 'a company of a realm not his ally stands at the ritual site', ...theWhere };
      break;
  }
  emit(turnContext, {
    type: 'system',
    fact,
    audience: { actor: c.player, realms: [c.player] },
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    province: prov.id,
  });
  return true;
}

/** The province a hero stepped into this phase, as the march marks it (read again after the call that may mark it). */
const theProvinceHeSteppedInto = (c: Pick<Character, '_enteredProvThisPhase'>) => c._enteredProvThisPhase;
/** The Rite of the Ley (R-380, R-381): free; from a usable ritual site (the checks of every rite at a
 *  woken site, isTheRiteRefusedAtTheRitualSite), the hero and his host step to the province the order names, which
 *  holds another ritual site usable by his realm, whoever holds it. He arrives as a march would: the Move order's own
 *  arrival (resolveMoveOrder, handed the ley's end) turns his column back at a neutral realm's border or where a
 *  neutral realm's host stands, fights what stands in his way, and takes a province no realm or an enemy holds. Once
 *  he has stepped in, the rite is the province's one rite this turn (the one he left, R-008) and he marches no further
 *  this turn. A refusal leaves him, his host and the province's rite as they were. */
function resolveTheRiteOfTheLey(
  turnContext: TurnContext,
  c: Character & { player: number },
  ph: number,
  target: string,
  prov: Province,
  player: Realm | undefined,
  theSite: NonNullable<Province['features']>[number],
) {
  const { G } = turnContext;
  if (isTheRiteRefusedAtTheRitualSite(turnContext, c, prov, theSite, 'the Rite of the Ley')) return;
  const theEndsId = theProvinceALeyOrderNames(target);
  const theEnd =
    theEndsId !== null &&
    theRitualSitesTheLeyReaches(
      G.world.provinces,
      c.player,
      (other) => areAllied(turnContext, c.player, other),
      prov.id,
    ).includes(theEndsId)
      ? G.world.provinces[theEndsId]
      : undefined;
  if (!theEnd) {
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'the ley reaches no usable ritual site there',
        heroName: c.name,
        siteName: theSite.name,
        provinceName: prov.name,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
    return;
  }
  // the march's arrival marks the province he steps into: cleared first, so a step turned back leaves it unmarked
  const theMarkBefore = c._enteredProvThisPhase;
  delete c._enteredProvThisPhase;
  resolveMoveOrder(turnContext, c, ph, false, target, prov, player, theEnd);
  if (theProvinceHeSteppedInto(c) !== theEnd.id) {
    if (theMarkBefore !== undefined) c._enteredProvThisPhase = theMarkBefore;
    return; // turned back: the march told him why
  }
  prov._riteTurn = G.turn; // the province's one rite this turn is spent: the one he left
  turnContext.movePoints[c.id] = 0; // he marches no further this turn
  turnContext.seaMovePoints[c.id] = 0;
  // his realm keeps the step it was told of, for a computer realm to plan its next turn from (R-462)
  noteTheStepAlongTheLeyAHeroTook(G, c.player, { t: G.turn, h: c.id, p: theEnd.id });
  const theEndsSite = (asItsGuardReadsIt(theEnd.features) ?? []).find((f) => f.ritualSite);
  emit(turnContext, {
    type: 'move',
    fact: {
      kind: 'a hero steps along the ley',
      heroName: c.name,
      siteName: theSite.name,
      provinceName: prov.name,
      toSiteName: theEndsSite?.name ?? '',
      toProvinceName: theEnd.name,
    },
    audience: { actor: c.player, realms: [c.player], seen: 'there' },
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    province: theEnd.id,
  });
}

/** The Rite of Awakening (R-366 to R-368): the hero wakes the ritual site of the province he stands in,
 *  his realm's (a site his realm has found, R-532), for the row's price; the site is then sacred to his realm, woken once (R-368), and
 *  the province's one rite is spent (R-008). A refusal leaves the site, the treasury and the province's rite as they
 *  were. */
function resolveTheRiteOfAwakening(
  turnContext: TurnContext,
  c: Character & { player: number },
  prov: Province,
  player: Realm | undefined,
  theSite: NonNullable<Province['features']>[number],
) {
  const tell = (fact: TheFactOfTheExploreAndSearchOrdersLine) => {
    emit(turnContext, {
      type: 'system',
      fact,
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
  };
  theRealmIsHanded(player);
  const theAnswer = whyAHeroMayNotWakeARitualSite({
    itIsHisRealms: prov.owner === c.player,
    theSite,
    theTreasury: () => player.gold || 0,
  });
  if (theAnswer.refused === 'it is not a province of his realm') {
    tell({
      kind: 'a hero cannot wake a ritual site his realm does not hold',
      heroName: c.name,
      siteName: theSite.name,
      provinceName: prov.name,
    });
    return;
  }
  if (theAnswer.refused === 'its ritual site is already woken') {
    tell({
      kind: 'the ritual site is already woken',
      heroName: c.name,
      siteName: theSite.name,
      provinceName: prov.name,
    });
    return;
  }
  if (theAnswer.refused === 'the treasury cannot pay') {
    tell({ kind: 'a hero cannot afford the Rite of Awakening', heroName: c.name, price: theAnswer.thePrice });
    return;
  }
  player.gold -= theAnswer.thePrice;
  prov._riteTurn = turnContext.G.turn; // the province's one rite this turn is spent
  theSite.sacredTo = c.player;
  discoverFeat(theSite, c.player); // his realm knows the site it woke, wherever its province goes
  emit(turnContext, {
    type: 'explore',
    fact: {
      kind: 'a hero wakes a ritual site',
      heroName: c.name,
      siteName: theSite.name,
      provinceName: prov.name,
      price: theAnswer.thePrice,
    },
    audience: { actor: c.player, realms: [c.player], seen: 'there' },
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    province: prov.id,
  });
}
/** A company as the Blood Offering reads it: a hero's, and whether it is borrowed for a while (summoned, charmed). */
type ACompanyAsTheBloodOfferingReadsIt = Army & { readonly _temporary?: boolean | undefined };
// Perform Rite (Pagan realms, at a ritual site): the Rite of the Wild Hunt, or the Blood Offering.
export function resolvePerformRiteOrder(
  turnContext: TurnContext,
  c: Character,
  ph: number,
  target: string,
  extra: string,
  prov: Province | undefined,
  player: Realm | undefined,
) {
  const { G } = turnContext;
  // Only a hero of a realm acts in a phase, and processOrder hands him his realm and the province he stands in (as for
  // an Explore); for none, a TypeError.
  if (!servesARealm(c)) throw new TypeError('a hero who serves no realm performs a rite');
  // ── PAGAN: Perform Rite ── Only Pagan realms; only at a DISCOVERED ritual site.
  const whoMayGiveIt = theCheckAnAlignmentOrderRefusesAHeroOn(THE_ALIGNMENT_ORDERS['perform-rite'], {
    isHeTheKing: c.isKing,
    theAlignmentOfHisRealm: G.players[c.player]?.alignment,
  });
  if (whoMayGiveIt === 'his realm is not of its creed') {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'a hero who does not keep the old faith cannot perform rites', heroName: c.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  // the site must be one his realm has found, in its own province too (R-532): holding the land shows no site, so an
  // order at an unfound one is answered as where there is none
  theProvinceIsHanded(prov);
  const _riteSite = (asItsGuardReadsIt(prov.features) ?? []).find(
    (f, itsPlace) => f.ritualSite && hasARealmFoundTheFeatureAtAPlace(prov, itsPlace, c.player),
  );
  if (!_riteSite) {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'a hero finds no ritual site for a rite', heroName: c.name, provinceName: prov.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  // ONE RITE PER PROVINCE PER TURN (2026-09-19, the owner): once any realm's rite has been
  // performed here this turn, every later attempt in the province fails, whoever makes it.
  // Stamped with the turn number (prov._riteTurn) rather than a per-turn scratch flag, so there
  // is nothing to clear. Only a rite that actually HAPPENS stamps it — one that fails for want
  // of gold, creatures or units leaves the ritual site free for someone else.
  if (prov._riteTurn === G.turn) {
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'the ritual site has already answered a rite this turn',
        heroName: c.name,
        siteName: _riteSite.name,
        provinceName: prov.name,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
    return;
  }
  if (doesTheOrderNameTheRiteOfSupplanting(target)) {
    resolveTheRiteOfSupplanting(turnContext, c, prov, player, _riteSite);
    return;
  }
  if (doesTheOrderNameTheRiteOfAwakening(target)) {
    resolveTheRiteOfAwakening(turnContext, c, prov, player, _riteSite);
    return;
  }
  if (doesTheOrderNameTheRiteOfTheLey(target)) {
    resolveTheRiteOfTheLey(turnContext, c, ph, target, prov, player, _riteSite);
    return;
  }
  const _rite = (target || '').toLowerCase();
  if (_rite.startsWith('wild')) {
    // ── Rite of the Wild Hunt ── At a usable woken ritual site (R-376 to R-378), bind the beasts of the site's
    // own province if it is wild, or of a wild province next to it, the one the order names (R-379; none named: the
    // first of them; never blighted land, R-550), for this turn and WILD_HUNT_TURNS more. They need no Druid while bound (R-214).
    if (isTheRiteRefusedAtTheRitualSite(turnContext, c, prov, _riteSite, 'the Wild Hunt')) return;
    const asTheHuntReadsIt = (p: Province) => ({
      id: p.id,
      armyTypes: p.armyTypes,
      blighted: isBlighted(G.world, p.id),
    });
    const theSitesOwn = asTheHuntReadsIt(prov);
    const thoseBesideIt = getNeighborsP(prov, G.world.cols, G.world.rows, G.world.provinces).map(asTheHuntReadsIt);
    const theSources = theWildProvincesAWildHuntMayBindFrom(theSitesOwn, thoseBesideIt);
    const theSource = theWildHuntSourceAnOrderBindsFrom(theSources, target);
    const _wildType = theSource?.theBeast;
    const theWildProvince = theSource ? G.world.provinces[theSource.id] : undefined;
    if (!_wildType) {
      const theBlightedLand = theBlightedLandAWildHuntOrderCannotBindFrom(theSitesOwn, thoseBesideIt, target);
      const itsProvince = theBlightedLand === undefined ? undefined : G.world.provinces[theBlightedLand];
      emit(turnContext, {
        type: 'system',
        fact: itsProvince
          ? {
              kind: 'no beast answers the Wild Hunt from blighted land',
              heroName: c.name,
              siteName: _riteSite.name,
              provinceName: itsProvince.name,
            }
          : {
              kind: 'nothing wild answers the Wild Hunt',
              heroName: c.name,
              siteName: _riteSite.name,
              provinceName: prov.name,
            },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
      return;
    }
    if (aHeroMayRaiseNoCompaniesHere(turnContext, c, prov)) return; // R-250 (b): a neutral realm's host stands here
    const _huntCost = wildHuntPrice(_wildType);
    theRealmIsHanded(player);
    if ((player.gold || 0) < _huntCost) {
      emit(turnContext, {
        type: 'system',
        fact: { kind: 'a hero cannot afford the Wild Hunt offerings', heroName: c.name, price: _huntCost },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
      return;
    }
    player.gold -= _huntCost;
    prov._riteTurn = G.turn; // the province's one rite this turn is spent
    c.armies = asItsGuardReadsIt(c.armies) ?? [];
    const _bound: ABeastBoundAsTheLineNamesIt[] = [];
    for (let wi = 0; wi < WILD_HUNT_UNITS; wi++) {
      // the bound beasts are of its row's grade (Veteran). _wildHuntUntilTurn is the LAST turn they serve
      // (released by the end-of-turn sweep once G.turn has advanced PAST it).
      const _u: Army = {
        type: _wildType,
        quality: THE_ALIGNMENT_ORDERS['perform-rite'].theNumbers.theWildHuntsGrade.value,
        race: (theWildProvince?.race ?? '') || THE_RACE_OF_THE_WILD,
        unitName: theNameDrawn(armyUnitName(_wildType)),
        _wildHuntUntilTurn: G.turn + theTurnsAWildHuntServesBeyondThisOne(G.players[c.player]),
      };
      c.armies.push(_u);
      _bound.push({ unitName: _u.unitName, type: _wildType });
    }
    emit(turnContext, {
      type: 'combat',
      fact: {
        kind: 'a hero performs the Rite of the Wild Hunt',
        heroName: c.name,
        siteName: _riteSite.name,
        price: _huntCost,
        beasts: _bound,
      },
      audience: { actor: c.player, realms: [c.player], seen: 'battle' },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
    // Gaining a force in a province you don't own is resolved like any other unit gain:
    // defenders present means a battle, none means the character takes control.
    resolveUnitGainInProvince(turnContext, c, prov, ph);
    return;
  }
  // ── Blood Offering (default; "the Rite of Blood" in what players read) ── At a usable woken ritual site (R-376
  // to R-378; another realm's company there doesn't stop it). The player names units to SACRIFICE and an EQUAL
  // number of
  // units to EMPOWER; each empowered unit gains TWO experience tiers (capped at Elite). Some
  // units are given up to make others stronger. Encoded in the order's `extra` as
  // "S:i,j|E:a,b" — indices into the character's army. Borrowed/temporary/skeletal units can
  // be neither offered nor raised.
  if (isTheRiteRefusedAtTheRitualSite(turnContext, c, prov, _riteSite, 'the Rite of Blood')) return;
  const _tiers = QUALITY_TIERS.slice();
  const _army: ACompanyAsTheBloodOfferingReadsIt[] = asItsGuardReadsIt(c.armies) ?? [];
  // a company the offering names, by an index the rite may take (so there is one); for none, a TypeError
  const theCompanyNamed = (i: number) => {
    const a = _army[i];
    if (!a) throw new TypeError('a company the Blood Offering names is none');
    return a;
  };
  // the companies it gives and raises, on plain values
  const theMarked = theCompaniesABloodOfferingGivesAndRaises(_army, extra, unitAsItsRealmSeesIt);
  if (!theMarked) {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'a hero makes no Blood Offering', heroName: c.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  const _bn = theMarked.given.length; // each sacrifice funds exactly one empowerment
  const _sac = theMarked.given.map(theCompanyNamed);
  const _ben = theMarked.raised.map(theCompanyNamed);
  prov._riteTurn = G.turn; // the province's one rite this turn is spent
  c.armies = _army.filter((a) => !_sac.includes(a));
  recordBattleGraves(turnContext, prov, _sac);
  _ben.forEach((b) => {
    const cur = _tiers.indexOf(b.quality);
    if (cur > -1) {
      // its row's tiers up (two), Elite at most: a tier of the five
      const risen =
        _tiers[Math.min(4, cur + THE_ALIGNMENT_ORDERS['perform-rite'].theNumbers.theBloodOfferingsGrades.value)];
      if (risen === undefined) throw new TypeError('a quality two tiers up is none');
      b.quality = risen;
    }
  });
  refreshMovePool(turnContext, c); // the host is smaller now — pace may change
  emit(turnContext, {
    type: 'combat',
    fact: {
      kind: 'a hero makes a Blood Offering',
      heroName: c.name,
      siteName: _riteSite.name,
      offered: _sac.map((a) => a.unitName || a.type),
      count: _bn,
      empowered: _ben.map((a) => ({ name: a.unitName || a.type, quality: a.quality })),
    },
    audience: { actor: c.player, realms: [c.player], seen: 'battle' },
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    province: prov.id,
  });
  return;
}
