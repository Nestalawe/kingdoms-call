// A CHAINED MARCH THAT OUTLASTS A FIGHT. A battle whose losers rally is fought on in the next phase, and the order
// given for that phase is not carried out. A march written as compass steps then goes wrong: the step behind the
// fight is lost, and each later step is taken from the wrong province. So, once every pass has planned, a hero whose
// plan marches on behind a step into land that is not his realm's has each later step named by its province (a
// province named is marched towards from wherever he stands, the Move order's own rule), and the last one, when it is a
// Move, ordered again in the phases he has to spare, as many times as the weight says. The first step stays a compass step: nothing
// comes before it. With the weight at 0 the plan is left as it was written.
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { BOT_HEX_DIRS, botTheNeighbourOnTheMap, botTheProvinceOnTheMap } from './intel.ts';
import {
  type APhase,
  isAMove,
  isToSpare,
  theHeroesItOrders,
  thePlanOfAHero,
  writeThePlanOfAHero,
} from './the-plans-a-realms-heroes-have-written-read-phase-by-phase.ts';
import { THE_WEIGHTS_OF_THE_SEAT_IN_PLAY } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

/** A step of a march: a Move, or the Night Attack an Evil king gives in its place (R-464). */
const isAStep = (o: APhase): boolean => isAMove(o) || o?.action === THE_ALIGNMENT_ORDERS['night-attack'].key;

/** Each hero's march behind a step into land not his realm's: its later steps named by province, the last ordered again. */
export function theChainedMarchesNameTheirProvincesAndOrderTheLastStepAgain(
  input: TheInputAComputerRealmPlansFrom,
): void {
  const again = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.tuning.theTimesAMarchsLastStepIsOrderedAgainBehindAFightThatMayRunOn;
  if (again <= 0) return;
  const itsOwn = input.view().sight.owned;
  for (const c of theHeroesItOrders(input)) {
    const plan = thePlanOfAHero(input, c);
    // where each step leads, walked by compass from where he stands; a plan with a step named any other way is left
    const theSteps: { readonly p: number; readonly to: number }[] = [];
    let cur = botTheProvinceOnTheMap(input, c.location);
    let isItPlain = true;
    for (const [p, o] of plan.entries()) {
      if (!o || !isAStep(o)) continue;
      const next = o.target.startsWith('dir:')
        ? cur && botTheNeighbourOnTheMap(input, cur, BOT_HEX_DIRS.indexOf(o.target.slice(4)))
        : null;
      if (!next) {
        isItPlain = false;
        break;
      }
      theSteps.push({ p, to: next.id });
      cur = next;
    }
    const last = theSteps.at(-1);
    if (!isItPlain || theSteps.length < 2 || !last) continue;
    // a fight may run on only where the land entered is not his realm's
    if (!theSteps.slice(0, -1).some((s) => !itsOwn.has(s.to))) continue;
    const theLastOrder = plan[last.p];
    if (!theLastOrder) continue;
    for (const s of theSteps.slice(1)) {
      const o = plan[s.p];
      if (o && isAMove(o)) plan[s.p] = { ...o, target: String(s.to) };
    }
    // only a Move takes a province by name: a Night Attack is not ordered again
    let left = isAMove(theLastOrder) ? again : 0;
    for (let p = last.p + 1; p < plan.length && left > 0; p++) {
      if (!isToSpare(plan[p])) break;
      plan[p] = { ...theLastOrder, target: String(last.to), desc: theLastOrder.desc + ' (ordered again)' };
      left--;
    }
    writeThePlanOfAHero(input, c, plan);
  }
}
