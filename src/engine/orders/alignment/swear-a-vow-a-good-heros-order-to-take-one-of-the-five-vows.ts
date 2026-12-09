// Swear a Vow (B-09b): a hero of a Good realm (R-260: every hero serving one) takes one of the five vows (THE_VOWS),
// standing in any province his realm holds, and keeps it until he dies (handleHeroDeath clears it then). Free. One vow
// a hero, and each vow held by one living hero of the realm at a time: a fallen hero's vow is free to swear again. Who
// may give it (the creed alone) is the alignment abilities' registry's, at "orderValidity: who may give an alignment
// order"; the bond each vow lays on him is asked by processOrder before any order of his runs (the registry's "a sworn
// hero's bond forbids an order"), and a vow whose bond forbids him companies (the Vow of Mercy) is not sworn while he
// leads any. Each refusal and the oath are told in a line. No die.
import { THE_ALIGNMENT_ORDERS } from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../../turn/events-and-their-audiences.ts';
import { asItsGuardReadsIt } from '../../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import {
  theLivingHeroWhoHoldsTheVow,
  theVowAHeroHolds,
  theVowWhoseBondForbidsAHeroToLeadCompanies,
} from '../../rules-on-plain-values/the-vow-a-hero-holds-and-the-vows-still-free-among-his-realms-heroes.ts';
import { servesARealm } from '../spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import { theProvinceIsHanded } from '../recruit-and-hire-orders-companies-mercenaries-and-heroes.ts';
import { theCheckAnAlignmentOrderRefusesAHeroOn } from '../../rules/the-registry-of-alignment-abilities.ts';
import type { TheFactOfTheRealmWorksOrdersLine } from '../the-facts-the-realm-works-orders-lines-record.ts';
import type { Character, Province } from '../../../schemas/saved-game-state.ts';
import type { TurnContext } from '../../turn/context.ts';

/** Swear a Vow: the hero `c` takes the vow `target` names (its key: 'quest', 'banner', 'champion', 'mercy' or 'lore'),
 *  in the province he stands in (`prov`), or is refused with a line. */
export function resolveSwearAVowOrder(
  turnContext: TurnContext,
  c: Character,
  target: string,
  prov: Province | undefined,
): void {
  const { G } = turnContext;
  // Only a hero of a realm acts in a phase, and processOrder hands him the province he stands in; for none, a TypeError.
  if (!servesARealm(c)) throw new TypeError('a hero who serves no realm swears a vow');
  const tell = (fact: TheFactOfTheRealmWorksOrdersLine) => {
    emit(turnContext, {
      type: 'system',
      fact,
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  };
  const whoMayGiveIt = theCheckAnAlignmentOrderRefusesAHeroOn(THE_ALIGNMENT_ORDERS['swear-a-vow'], {
    isHeTheKing: c.isKing,
    theAlignmentOfHisRealm: G.players[c.player]?.alignment,
  });
  if (whoMayGiveIt !== null) {
    tell({ kind: 'a hero whose realm keeps no vows cannot swear one', heroName: c.name });
    return;
  }
  const hisVow = theVowAHeroHolds(c);
  if (hisVow !== null) {
    tell({ kind: 'a hero who has sworn a vow swears no other', heroName: c.name, vow: hisVow });
    return;
  }
  const theVow = theVowAHeroHolds({ vow: target.trim().toLowerCase() });
  if (theVow === null) {
    tell({ kind: 'a Swear a Vow order names no vow', heroName: c.name });
    return;
  }
  theProvinceIsHanded(prov);
  if (prov.owner !== c.player) {
    tell({ kind: 'a vow is sworn only in a province of the realm', heroName: c.name, provinceName: prov.name });
    return;
  }
  const theHeroesOfHisRealm = (asItsGuardReadsIt(G.characters) ?? []).filter(
    (h) => h.id !== c.id && h.player === c.player,
  );
  const theHolder = theLivingHeroWhoHoldsTheVow(theHeroesOfHisRealm, theVow);
  if (theHolder !== undefined) {
    tell({
      kind: 'another living hero of the realm holds the vow',
      heroName: c.name,
      vow: theVow,
      holderName: theHolder.name,
    });
    return;
  }
  // a vow whose bond forbids him companies (the Vow of Mercy) is not sworn while he leads any
  if (
    theVowWhoseBondForbidsAHeroToLeadCompanies({ vow: theVow }) !== null &&
    (asItsGuardReadsIt(c.armies) ?? []).length > 0
  ) {
    tell({
      kind: 'a hero who leads companies cannot swear a vow whose bond forbids them',
      heroName: c.name,
      vow: theVow,
    });
    return;
  }
  c.vow = theVow;
  tell({ kind: 'a hero swears a vow', heroName: c.name, vow: theVow, provinceName: prov.name });
}
