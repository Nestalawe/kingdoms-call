// ── A HERO LEAVES HIS REALM'S SERVICE AND WANDERS ────
// What every way out of a realm's service but Release Hero's own order writes: a captive released (Ransom, R-405,
// R-407), and the heroes of a realm that concedes (R-576). He leaves the realm's list, which stays in his service
// history, his wage is a wanderer's, and what tied him to that realm goes with his service. He keeps his items, his
// skills and his health, and may be hired from the next turn, as a hero released by Release Hero may.
import { KC_A_HEROS_WAGE_IN_SERVICE } from '../../content/kingdoms-call-data.ts';
import { theWageOfAHeroInService } from '../rules-on-plain-values/alignments-and-a-wandering-heros-hire-wage.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { noteServedRealm } from './charms-and-neutrals.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from '../turn/context.ts';

/** A hero leaves the realm he serves, where he stands: a wandering hero of no realm's. */
export function aHeroLeavesHisRealmsServiceAndWanders(turnContext: Pick<TurnContext, 'G'>, hero: Character): void {
  const { G } = turnContext;
  const hisRealm = hero.player;
  const itsRecord = hisRealm == null ? undefined : G.players[hisRealm];
  if (itsRecord) itsRecord.heroes = (asItsGuardReadsIt(itsRecord.heroes) ?? []).filter((id) => id !== hero.id);
  noteServedRealm(hero, hisRealm);
  delete hero.captive;
  hero.player = null;
  hero._isNeutralGuard = false;
  delete hero._isHeir;
  delete hero.hiredInPhase;
  hero._releasedTurn = G.turn;
  if (hisRealm != null) hero._releasedBy = hisRealm;
  delete hero._hireAlignWage;
  delete hero._paysDoubleTo; // the double wage of a realm that slew him ends with his service to it (R-486)
  hero.pay = theWageOfAHeroInService(KC_A_HEROS_WAGE_IN_SERVICE.theAllegianceOfAHeroNeverHired, hero);
}
