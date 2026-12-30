// Spread Dread (R-311): an Evil realm's hero's order, free and not once a turn (any hero, in any phase):
// the province he stands in gains one stack of his realm's Terror; where Terror already grips it, no stack is added and
// every stack there starts its three turns again (R-534). It is refused in a
// province his realm holds (R-311): a realm's Terror on its own ground is never felt. Who may give it (the creed alone)
// is the alignment abilities' registry's, at "orderValidity: who may give an alignment order"; the stack itself is
// battle/evil-terror.ts's (spreadDreadWhereAHeroStands), as every other Terror laid.
import { THE_ALIGNMENT_ORDERS } from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../../turn/events-and-their-audiences.ts';
import { theProvinceIsHanded, theRealmIsHanded } from '../recruit-and-hire-orders-companies-mercenaries-and-heroes.ts';
import { servesARealm } from '../spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import { spreadDreadWhereAHeroStands } from '../../battle/evil-terror.ts';
import type { Character, Province, Realm } from '../../../schemas/saved-game-state.ts';
import type { TurnContext } from '../../turn/context.ts';
import { theCheckAnAlignmentOrderRefusesAHeroOn } from '../../rules/the-registry-of-alignment-abilities.ts';

export function resolveSpreadDreadOrder(
  turnContext: TurnContext,
  c: Character,
  prov: Province | undefined,
  player: Realm | undefined,
) {
  const { G } = turnContext;
  // Only a hero of a realm acts in a phase, and processOrder hands him his realm; for none, a TypeError.
  if (!servesARealm(c)) throw new TypeError('a hero who serves no realm spreads dread');
  theRealmIsHanded(player);
  const whoMayGiveIt = theCheckAnAlignmentOrderRefusesAHeroOn(THE_ALIGNMENT_ORDERS['spread-dread'], {
    isHeTheKing: c.isKing,
    theAlignmentOfHisRealm: G.players[c.player]?.alignment,
  });
  if (whoMayGiveIt === 'his realm is not of its creed') {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'only an Evil realm spreads dread', heroName: c.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  theProvinceIsHanded(prov); // the province he stands in (processOrder's: there is one)
  if (prov.owner === c.player) {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'dread is spread only beyond the realm', heroName: c.name, provinceName: prov.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  const whatItDid = spreadDreadWhereAHeroStands(turnContext, prov, c.player);
  if (whatItDid !== 'a stack is laid') {
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'a hero spreads dread anew where Terror grips',
        heroName: c.name,
        provinceName: prov.name,
        stacks: whatItDid.theStacksRenewed,
        theTerrorIsHisRealms: prov._terrorisedBy === c.player,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
    return;
  }
  emit(turnContext, {
    type: 'system',
    fact: {
      kind: 'a hero spreads dread',
      realm: c.player,
      realmName: player.name,
      heroName: c.name,
      provinceName: prov.name,
    },
    audience: { actor: c.player, realms: [c.player] },
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    province: prov.id,
  });
}
