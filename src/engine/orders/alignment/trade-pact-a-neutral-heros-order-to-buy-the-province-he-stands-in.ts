// Trade Pact (B-09l items 2-3, R-395..R-398): a Neutral realm's hero's order, any hero's, the king's too: he buys the
// province he stands in, with no battle, for its price, paid at once from his realm's treasury. Who may give it (the
// creed alone) is the alignment abilities' registry's, at "orderValidity: who may give an alignment order"; the checks
// are the shared ones on plain values (whyAHeroMayNotMakeATradePact): not his realm's, its people humanoid, no realm's
// home province (R-397), none of its holder's companies there, the treasury holds the row's gold for each point of its
// tax (more for land a realm holds). Any realm's land, an ally's too; no war starts and no alliance breaks (R-395). The
// holder gets its share of the price, rounded down; the League pays it all (R-396). The province is his realm's as a
// capture makes it (setProvinceOwner: its Terror lifted, its holiness broken), and the holder reads the pact's line alone; the pact meets the two realms (R-046). Its chieftain (the neutral guard) becomes a wandering hero there, and his companies (or the province's
// leaderless ones) mercenary bands there, of their own quality, for any realm to hire; a skeletal company never becomes
// one (R-215). No limit but gold and his one order a phase (R-398). It draws no die and wins no merit.
import { KC_UNIT_CLASS } from '../../../content/kingdoms-call-data.ts';
import { THE_ALIGNMENT_ORDERS } from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../../turn/events-and-their-audiences.ts';
import { theProvinceIsHanded, theRealmIsHanded } from '../recruit-and-hire-orders-companies-mercenaries-and-heroes.ts';
import { whyAHeroMayNotMakeATradePact } from '../../rules-on-plain-values/trade-pact-its-checks.ts';
import { servesARealm } from '../spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import { demoteGuardToWanderer } from '../../heroes/fame-and-consecration.ts';
import { setProvinceOwner } from '../../realms/relations-and-captures.ts';
import { newMercId } from '../../turn/mercenary-ids-and-battle-records.ts';
import { homeProvinceIdFor } from '../../grand-design.ts';
import type { Army, Character, Province, Realm } from '../../../schemas/saved-game-state.ts';
import type { TurnContext } from '../../turn/context.ts';
import type { TheFactOfTheRealmWorksOrdersLine } from '../the-facts-the-realm-works-orders-lines-record.ts';
import { theCheckAnAlignmentOrderRefusesAHeroOn } from '../../rules/the-registry-of-alignment-abilities.ts';

export function resolveTradePactOrder(
  turnContext: TurnContext,
  c: Character,
  _target: string,
  prov: Province | undefined,
  player: Realm | undefined,
) {
  const { G } = turnContext;
  // Only a hero of a realm acts in a phase, and processOrder hands him his realm; for none, a TypeError.
  if (!servesARealm(c)) throw new TypeError('a hero who serves no realm makes a trade pact');
  const tell = (fact: TheFactOfTheRealmWorksOrdersLine) => {
    emit(turnContext, {
      type: 'system',
      fact,
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  };
  const whoMayGiveIt = theCheckAnAlignmentOrderRefusesAHeroOn(THE_ALIGNMENT_ORDERS['trade-pact'], {
    isHeTheKing: c.isKing,
    theAlignmentOfHisRealm: G.players[c.player]?.alignment,
  });
  if (whoMayGiveIt !== null) {
    tell({ kind: 'only a Neutral realm makes a trade pact', heroName: c.name });
    return;
  }
  theRealmIsHanded(player);
  theProvinceIsHanded(prov);
  const theAnswer = whyAHeroMayNotMakeATradePact({
    theOwner: prov.owner,
    hisRealm: c.player,
    itIsSea: prov.terrain === 'sea',
    theRace: prov.race,
    theTax: prov.tax || 0,
    isItAHomeProvince: () => G.players.some((_, pi) => homeProvinceIdFor(G, pi) === prov.id),
    isABattleUnresolvedThere: () => prov._battleUnresolved === true,
    doTheHoldersCompaniesStandThere: () =>
      prov.garrisonArmies.length > 0 ||
      G.characters.some((h) => h.alive && h.player === prov.owner && h.location === prov.id && h.armies.length > 0),
    theTreasury: () => player.gold || 0,
  });
  if (theAnswer.refused === 'it is his own realm’s') {
    tell({ kind: 'a trade pact buys no land of his own realm', heroName: c.name, provinceName: prov.name });
    return;
  }
  if (theAnswer.refused === 'its people are not humanoid') {
    tell({ kind: 'a trade pact buys only humanoid land', heroName: c.name, provinceName: prov.name });
    return;
  }
  if (theAnswer.refused === 'it is a home province') {
    tell({ kind: 'a trade pact buys no realm’s home province', heroName: c.name, provinceName: prov.name });
    return;
  }
  if (theAnswer.refused === 'a battle there is unresolved') {
    tell({ kind: 'a trade pact buys no land where a battle is unresolved', heroName: c.name, provinceName: prov.name });
    return;
  }
  if (theAnswer.refused === 'its holder’s companies stand there') {
    tell({
      kind: 'a trade pact buys no land its holder’s companies stand in',
      heroName: c.name,
      provinceName: prov.name,
    });
    return;
  }
  if (theAnswer.refused === 'the treasury cannot pay') {
    tell({ kind: 'the treasury cannot pay for a trade pact', heroName: c.name, cost: theAnswer.thePrice });
    return;
  }
  player.gold -= theAnswer.thePrice;
  // the realm that held it gets its share, and the province leaves its list (R-396)
  const theSeller = prov.owner;
  const theSellersRealm = theSeller === null ? null : (G.players[theSeller] ?? null);
  if (theSellersRealm) {
    theSellersRealm.gold = (theSellersRealm.gold || 0) + theAnswer.theHoldersShare;
    theSellersRealm.provinces = theSellersRealm.provinces.filter((id) => id !== prov.id);
  }
  // its chieftain wanders there, and his companies (or the province's leaderless ones) are bands there
  const theGuard = G.characters.find((h) => h.alive && h._isNeutralGuard === true && h.location === prov.id) ?? null;
  const theCompanies: readonly Army[] = theGuard
    ? theGuard.armies
    : prov._leaderlessDefenders === true
      ? prov.neutralDefenders
      : [];
  const theShipsTypes: ReadonlySet<string> = new Set(KC_UNIT_CLASS.sea);
  let theBands = 0;
  for (const theCompany of theCompanies) {
    if (theCompany._isSkeletal) continue;
    G.mercenaries.push({
      type: theCompany.type,
      quality: theCompany.quality,
      race: theCompany.race || 'Unknown',
      unitName: theCompany.unitName,
      location: prov.id,
      isSea: theShipsTypes.has(theCompany.type),
      id: newMercId(turnContext),
    });
    theBands++;
  }
  if (theGuard) {
    theGuard.armies = [];
    demoteGuardToWanderer(theGuard);
  }
  prov.neutralDefenders = [];
  prov.npcArmies = 0;
  delete prov._leaderlessDefenders;
  // the seller reads the pact's line alone, not also a capture's (B-09l review); and the pact meets the two realms, so
  // its line names no realm unmet (R-046)
  setProvinceOwner(turnContext, prov, c.player, c, turnContext._currentPhase, { theHolderIsToldByItsOwnLine: true });
  if (theSellersRealm && theSeller !== null) {
    for (const [it, theOther] of [
      [player, theSeller],
      [theSellersRealm, c.player],
    ] as const) {
      if (!it._encountered.includes(theOther)) it._encountered.push(theOther);
    }
  }
  if (!player.provinces.includes(prov.id)) player.provinces.push(prov.id);
  emit(turnContext, {
    type: 'system',
    fact: {
      kind: 'a hero makes a trade pact',
      realm: c.player,
      realmName: player.name,
      heroName: c.name,
      provinceName: prov.name,
      cost: theAnswer.thePrice,
      guardName: theGuard ? theGuard.name.replace(/\s*\(wandering\)/i, '') : null,
      bands: theBands,
      seller: theSellersRealm ? theSeller : null,
      sellerName: theSellersRealm ? theSellersRealm.name : null,
      sellersShare: theSellersRealm ? theAnswer.theHoldersShare : null,
    },
    audience: {
      actor: c.player,
      realms: theSellersRealm && theSeller !== null ? [c.player, theSeller] : [c.player],
      seen: 'there',
    },
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    province: prov.id,
  });
}
