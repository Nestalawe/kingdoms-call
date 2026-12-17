// A SECOND HOST (B-50i, R-414, a maintainer's answers of 17 December 2026): once a computer realm's king leads six
// companies, its best free commander raises a second host (botRoles names him: theSecondId). Until the two hosts are as
// large as each other, every new company goes to the smaller: the larger waits (doesHisHostWaitForTheOther). While the
// capital is threatened the king raises companies as before, and so he does while no hero is free to command, or the
// one who is has no land to raise a host in. A host in contact with an enemy's raises companies as before too: the
// muster of hosts in contact (bots/phase-one.ts) doesn't ask.
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import { botTheProvinceOnTheMap, whetherTheProvinceIsItsOwnAsItsViewShows } from './intel.ts';
import { botNearestOf } from './missions.ts';
import { botHomeThreat } from './specialists.ts';
import { botMoveOrder, botPathDirs, botRoles } from './strategy.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const howManyHeLeads = (c: Character): number => (asItsGuardReadsIt(c.armies) ?? []).filter((a) => !a._phantom).length;

/** The nearest land of the realm's own that raises companies for the field, by a hero's path to it. */
export function theNearestLandThatRaisesCompanies(input: TheInputAComputerRealmPlansFrom, c: Character) {
  return botNearestOf(
    input,
    c,
    input
      .view()
      .provinces.filter(
        (X) =>
          X.terrain !== 'sea' &&
          whetherTheProvinceIsItsOwnAsItsViewShows(input, X) &&
          (asItsGuardReadsIt(X.armyTypes) ?? []).some((type) => !/garrison/i.test(type)),
      ),
    howManyHeLeads(c) === 0,
  );
}

/** Whether no new company joins this hero's host now: his is the larger of the king's and the second. */
export function doesHisHostWaitForTheOther(input: TheInputAComputerRealmPlansFrom, c: Character): boolean {
  const { theSecondId } = botRoles(input);
  if (theSecondId === undefined || (!c.isKing && c.id !== theSecondId)) return false;
  const theOther = input.heroes().find((h) => h.alive && (c.isKing ? h.id === theSecondId : h.isKing));
  if (!theOther || howManyHeLeads(c) <= howManyHeLeads(theOther) || botHomeThreat(input)) return false;
  return howManyHeLeads(theOther) > 0 || theNearestLandThatRaisesCompanies(input, theOther) !== null;
}

/** The way of the second host's commander, while he leads no companies, to the nearest land that raises them: no steps
 *  when he stands there, null when there is none he can reach. */
export function theWayToRaiseTheSecondHost(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  theMostHops: number,
): PhaseOrder[] | null {
  if (c.id !== botRoles(input).theSecondId || howManyHeLeads(c)) return null;
  const theLand = theNearestLandThatRaisesCompanies(input, c);
  if (!theLand) return null;
  const hops = Math.min(theMostHops, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1);
  return (
    botPathDirs(input, input.seat, botTheProvinceOnTheMap(input, c.location), theLand.X.id, hops, true) ?? []
  ).flatMap((d) => (d === undefined ? [] : [botMoveOrder(d, 'To raise a second host at ' + (theLand.X.name ?? ''))]));
}
