// THE KING'S HOST OF THE DEAD (R-566, the owner's words of 30 December 2026). A hero of a computer Undead realm who has
// raised skeletal companies brings them to his king: where the king stands, or where his plan has him stand later this
// turn, at the first phase the hero can be there; else he goes as far towards him as he can. He hands over all he leads.
// He raises what dead he can where he stands before he sets out. The commander of the second host keeps his own
// (R-567), and so do a hero who leads living companies as a general, the admiral and the flying general.
// He meets the king only on the realm's own land, or on land the king has already stood on for a phase: he never walks
// into a province the king's host is still to win.
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import { botTheProvinceOnTheMap } from './intel.ts';
import { botOnlySkeletal, botOrderLocs } from './missions.ts';
import { botPracticeFallback } from './spellcraft.ts';
import { botLandReach, botMoveOrder, botPathDirs, botRoles } from './strategy.ts';
import { isItsCreedTheOneOfTheDead } from './the-barrows-an-undead-realm-makes-for-first-and-looks-for-in-its-own-land.ts';
import { theNameOfTheSpell } from './the-name-of-a-spell-by-its-slug.ts';
import {
  givesWayToHisRealmsOwnOrder,
  isAMove,
  leadsNoCompanies,
  theHeroesItOrders,
  thePlanOfAHero,
  writeThePlanOfAHero,
  type APhase,
} from './the-plans-a-realms-heroes-have-written-read-phase-by-phase.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const raisesTheDead = (o: APhase): boolean =>
  o?.action === THE_HERO_ORDERS.cast_spell.key && o.target === theNameOfTheSpell('skeletal-armies');

/** The orders a hero gives where he stands before he sets out: his casts, his recruiting, all that gives no way. */
function whatHeDoesBeforeHeSetsOut(plan: readonly APhase[]): PhaseOrder[] {
  const hisFirstStep = plan.findIndex(isAMove);
  return plan
    .slice(0, hisFirstStep < 0 ? plan.length : hisFirstStep)
    .flatMap((o) => (o && !givesWayToHisRealmsOwnOrder(o) && o.action !== THE_HERO_ORDERS.leave_army.key ? [o] : []));
}

/** The steps of a hero who leads companies from where he stands to a province, or null with no way of so few. */
function theStepsOfHisColumn(input: TheInputAComputerRealmPlansFrom, c: Character, to: number): PhaseOrder[] | null {
  if (to === c.location) return [];
  const path = botPathDirs(input, input.seat, botTheProvinceOnTheMap(input, c.location), to, 99, false);
  if (!path?.length) return null;
  return path.flatMap((d) => (d === undefined ? [] : [botMoveOrder(d, 'Bring the dead to the king')]));
}

/** The way of a hero and the phase he hands his companies over in, at the first phase he and his king can both stand in
 *  one province; null when they can't meet this turn. */
function whereHeMeetsTheKing(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  thePlacesOfTheKing: readonly (number | null)[],
  thePhasesHeNeedsFirst: number,
): { readonly steps: PhaseOrder[]; readonly phase: number } | null {
  const theMostSteps = botLandReach(input, c);
  for (let p = thePhasesHeNeedsFirst; p < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; p++) {
    const at = thePlacesOfTheKing[p];
    if (at == null || (!input.view().sight.owned.has(at) && thePlacesOfTheKing[p - 1] !== at)) continue;
    const steps = theStepsOfHisColumn(input, c, at);
    if (steps && steps.length <= Math.min(theMostSteps, p - thePhasesHeNeedsFirst)) return { steps, phase: p };
  }
  return null;
}

/** Sends each hero with skeletal companies, or who raises some where he stands this turn, to his king with them. */
export function theDeadAreBroughtToTheKing(input: TheInputAComputerRealmPlansFrom): void {
  if (!isItsCreedTheOneOfTheDead(input)) return;
  const theHeroes = theHeroesItOrders(input);
  const king = theHeroes.find((c) => c.isKing);
  if (!king) return;
  const { theSecondId } = botRoles(input);
  const thePlacesOfTheKing = botOrderLocs(input, king, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON + 1);
  for (const c of theHeroes) {
    if (c.isKing || c.id === theSecondId || c._botRole === 'admiral' || c._botRole === 'skygeneral') continue;
    const plan = thePlanOfAHero(input, c);
    const first = whatHeDoesBeforeHeSetsOut(plan);
    const heRaisesSome = leadsNoCompanies(c) && first.some(raisesTheDead);
    if (!heRaisesSome && !botOnlySkeletal(c)) continue;
    const theMeeting = whereHeMeetsTheKing(input, c, thePlacesOfTheKing, first.length);
    const work = (): APhase => botPracticeFallback(input, c, { moving: true });
    const orders: APhase[] = [...first];
    if (theMeeting) {
      while (orders.length + theMeeting.steps.length < theMeeting.phase) orders.push(work());
      orders.push(...theMeeting.steps, {
        action: THE_HERO_ORDERS.leave_army.key,
        target: 'all',
        extra: String(king.id),
        desc: 'Hand the dead to ' + king.name,
      });
    } else {
      // as far as his column goes, towards where the king ends the turn, else where he stands now
      const theWay =
        theStepsOfHisColumn(input, c, thePlacesOfTheKing.at(-1) ?? king.location) ??
        theStepsOfHisColumn(input, c, king.location);
      if (!theWay?.length) continue;
      const theMost = Math.min(botLandReach(input, c), THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - orders.length);
      // the last step may lead into land the king is still to win: he stops short of it
      const steps = theWay.slice(0, Math.min(theMost, theWay.length - 1));
      if (!steps.length) continue;
      orders.push(...steps);
    }
    while (orders.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) orders.push(work());
    writeThePlanOfAHero(input, c, orders);
  }
}

/** Whether a hero carries only skeletal companies for his king: no general of his own host. */
export const doesHeCarryTheDeadToHisKing = (input: TheInputAComputerRealmPlansFrom, c: Character): boolean =>
  isItsCreedTheOneOfTheDead(input) && !c.isKing && (asItsGuardReadsIt(c.armies) ?? []).length > 0 && botOnlySkeletal(c);
