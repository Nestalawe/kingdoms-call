// NECROMANCY FIRST (R-564, the owner's words of 30 December 2026). Every hero of a computer Undead realm but its king
// practises Necromancy until he has trained it to the level the weights name, from none; then he goes back to the skill
// he would have practised. This runs once every other pass has written its orders, before the order check, which finds
// each a teacher where a better necromancer stands beside him: so whichever pass asked for a practice, the skill is the
// one the realm needs. A practice that teaches another hero stays.
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import { botIsTeach } from './strategy.ts';
import { isItsCreedTheOneOfTheDead } from './the-barrows-an-undead-realm-makes-for-first-and-looks-for-in-its-own-land.ts';
import {
  theHeroesItOrders,
  thePlanOfAHero,
  writeThePlanOfAHero,
} from './the-plans-a-realms-heroes-have-written-read-phase-by-phase.ts';
import {
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY,
  eachComputerRealmPlansFromItsInputInItsSeat,
} from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type {
  TheInputAComputerRealmPlansFrom,
  TheInputsOfTheComputerRealmsBySeat,
} from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

/** Whether this hero has Necromancy still to practise before any other skill. */
const isHisNecromancyStillToTrain = (input: TheInputAComputerRealmPlansFrom, c: Character): boolean =>
  isItsCreedTheOneOfTheDead(input) &&
  !c.isKing &&
  (Number(asItsGuardReadsIt(c.skills)?.necromancy) || 0) <
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders.theNecromancyAnUndeadRealmsHeroesPractiseTo;

/** Turns each practice of an Undead realm's heroes into Necromancy, until they have trained it far enough. */
export function anUndeadRealmsHeroesPractiseNecromancyFirst(theInputs: TheInputsOfTheComputerRealmsBySeat): void {
  eachComputerRealmPlansFromItsInputInItsSeat(theInputs, (input) => {
    for (const c of theHeroesItOrders(input)) {
      if (!isHisNecromancyStillToTrain(input, c)) continue;
      const plan = thePlanOfAHero(input, c);
      if (!plan.some((o) => o?.action === THE_HERO_ORDERS.practice.key && !botIsTeach(o))) continue;
      writeThePlanOfAHero(
        input,
        c,
        plan.map((o) =>
          o?.action === THE_HERO_ORDERS.practice.key && !botIsTeach(o)
            ? { action: THE_HERO_ORDERS.practice.key, target: 'necromancy', extra: '', desc: 'Practice Necromancy' }
            : o,
        ),
      );
    }
  });
}
