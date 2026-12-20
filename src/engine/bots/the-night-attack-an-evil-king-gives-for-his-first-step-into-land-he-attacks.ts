// THE NIGHT ATTACK OF A COMPUTER EVIL REALM'S KING (R-464, the maintainer's answer of 20 December 2026). Once the march is
// planned, the first step of the king's turn into a neighbouring province held by a realm at war with his, or by no
// realm, is given as a Night Attack in place of its Move: the same target, by compass. The order is free and once a turn
// (R-256, R-314) and costs the march nothing; the battle it opens is fought by night (battle/a-battle-fought-by-night.ts).
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { aRealmOfThisCreedMayGiveTheAlignmentOrder } from '../rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts';
import { hexDistP } from '../world/map-helpers.ts';
import { botTheProvinceOnTheMap, theMapsColumnsAndRows } from './intel.ts';
import {
  isAMove,
  theHeroesItOrders,
  theLandItsHostsMarchInto,
  thePlanOfAHero,
  writeThePlanOfAHero,
} from './the-plans-a-realms-heroes-have-written-read-phase-by-phase.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

/** The king's first step into land his host attacks, a neighbour's, given as a Night Attack (R-464). */
export function theNightAttackOnceTheMarchIsPlanned(input: TheInputAComputerRealmPlansFrom): void {
  const theOrder = THE_ALIGNMENT_ORDERS['night-attack'];
  if (!aRealmOfThisCreedMayGiveTheAlignmentOrder(theOrder, input.realm()?.alignment)) return;
  const king = theHeroesItOrders(input).find((c) => c.isKing);
  if (!king) return;
  const { cols } = theMapsColumnsAndRows(input);
  const orders = thePlanOfAHero(input, king);
  const theStep = theLandItsHostsMarchInto(input)
    .filter((m) => m.c.id === king.id)
    .sort((x, y) => x.p - y.p)
    .find((m) => {
      const was = botTheProvinceOnTheMap(input, m.was);
      const at = botTheProvinceOnTheMap(input, m.at);
      return !!was && !!at && hexDistP(was, at, cols) === 1;
    });
  const theMove = theStep && orders[theStep.p];
  if (!theStep || !theMove || !isAMove(theMove) || !theMove.target.startsWith('dir:')) return;
  orders[theStep.p] = { ...theMove, action: theOrder.key, desc: `${theOrder.name}: ${theMove.desc}` };
  writeThePlanOfAHero(input, king, orders);
}
