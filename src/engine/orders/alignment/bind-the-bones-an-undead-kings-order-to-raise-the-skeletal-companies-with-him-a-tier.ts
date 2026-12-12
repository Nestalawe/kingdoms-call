// Bind the Bones (B-09g item 5; R-327, R-328): an Undead realm's king's order, the king's order for its phase and given
// once a turn (R-256). Each skeletal company in the province he stands in (his own host, his realm's garrison there,
// the hosts of his realm's other heroes there) rises one quality tier, up to its row's highest, for its row's price a
// company; the strongest first while the gold lasts (rules-on-plain-values/bind-the-bones-…ts). When none may rise, or
// the treasury can't pay for one, it is refused with a line, nothing is paid and the king's order is not spent: so
// the once-a-turn record is written only once a company will rise (R-327; R-256's other orders count once given). Who
// may give it (the creed, then the king) is the alignment abilities' registry's, at "orderValidity: who may give an
// alignment order". Each refusal, and the binding, are told in a line. No die.
import { THE_ALIGNMENT_ORDERS } from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../../turn/events-and-their-audiences.ts';
import { servesARealm } from '../spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import { theRealmIsHanded } from '../recruit-and-hire-orders-companies-mercenaries-and-heroes.ts';
import { theCheckAnAlignmentOrderRefusesAHeroOn } from '../../rules/the-registry-of-alignment-abilities.ts';
import { aKingsOrderGivenAlreadyThisTurnIsRefused } from './each-kind-of-kings-order-is-given-once-a-turn.ts';
import {
  theCompaniesBindTheBonesRaises,
  theTierACompanyRisesTo,
} from '../../rules-on-plain-values/bind-the-bones-the-skeletal-companies-with-the-king-that-rise-strongest-first.ts';
import type { TheFactOfTheRealmWorksOrdersLine } from '../the-facts-the-realm-works-orders-lines-record.ts';
import type { Army, Character, Province, Realm } from '../../../schemas/saved-game-state.ts';
import type { TurnContext } from '../../turn/context.ts';

/** Bind the Bones: the king `c` raises the skeletal companies with him in `prov` a tier each, or is refused with a
 *  line. */
export function resolveBindTheBonesOrder(
  turnContext: TurnContext,
  c: Character,
  prov: Province | undefined,
  player: Realm | undefined,
): void {
  const { G } = turnContext;
  // Only a hero of a realm acts in a phase, and processOrder hands him his realm; for none, a TypeError.
  if (!servesARealm(c)) throw new TypeError('a hero who serves no realm binds the bones');
  theRealmIsHanded(player);
  const tell = (fact: TheFactOfTheRealmWorksOrdersLine) => {
    emit(turnContext, {
      type: 'system',
      fact,
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  };
  const theOrder = THE_ALIGNMENT_ORDERS['bind-the-bones'];
  const whoMayGiveIt = theCheckAnAlignmentOrderRefusesAHeroOn(theOrder, {
    isHeTheKing: c.isKing,
    theAlignmentOfHisRealm: G.players[c.player]?.alignment,
  });
  if (whoMayGiveIt === 'his realm is not of its creed') {
    tell({ kind: 'only an Undead crown binds the bones', heroName: c.name });
    return;
  }
  if (whoMayGiveIt === 'he is not the king') {
    tell({ kind: 'only the king binds the bones', heroName: c.name });
    return;
  }
  // the companies with him, in the order the strongest-first rule breaks its last ties by: his host, his realm's
  // garrison there, his realm's other heroes' hosts there (in the world's order of heroes)
  const theOthers = G.characters.filter(
    (h) => h.alive && h.id !== c.id && h.player === c.player && h.location === prov?.id,
  );
  const theCompanies: readonly Army[] = [
    ...c.armies,
    ...(prov?.owner === c.player ? prov.garrisonArmies : []),
    ...theOthers.flatMap((h) => h.armies),
  ];
  const theAnswer = theCompaniesBindTheBonesRaises(
    theCompanies.map((company) => ({
      company,
      type: company.type,
      quality: company.quality,
      isItSkeletal: !!company._isSkeletal,
    })),
    player.gold || 0,
  );
  if (theAnswer.thoseThatMayRise === 0) {
    tell({ kind: 'no skeletal company with the king can rise', heroName: c.name });
    return;
  }
  if (theAnswer.theRising.length === 0) {
    tell({
      kind: 'the treasury cannot pay to bind the bones',
      heroName: c.name,
      cost: theOrder.theNumbers.thePriceOfACompany.value,
    });
    return;
  }
  if (aKingsOrderGivenAlreadyThisTurnIsRefused(turnContext, c, player, theOrder)) return;
  player.gold = (player.gold || 0) - theAnswer.thePrice;
  const theRisen = theAnswer.theRising.map(({ company }) => {
    company.quality = theTierACompanyRisesTo(company.quality);
    return { unitName: company.unitName, quality: company.quality };
  });
  tell({
    kind: 'the king binds the bones',
    realm: c.player,
    heroName: c.name,
    provinceName: prov?.name ?? '',
    theRisen,
    cost: theAnswer.thePrice,
  });
}
