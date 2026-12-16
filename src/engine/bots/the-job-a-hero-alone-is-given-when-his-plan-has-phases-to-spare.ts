// A JOB FOR A HERO ALONE (B-50h, the maintainer's answers of 17 December 2026). A computer realm's heroes who lead no
// companies already buy or claim land, hunt an enemy's lone hero and clear a lair sure to be won, each where the march
// (bots/movement.ts) finds the work. This pass, the last before the order check, gives work to those with phases still to
// spare, in this order: cast for a host beside him that is about to fight; leave a rival's land he has no order in;
// walk to practise beside a better hero of his realm, when he can arrive with a phase left; then practise, explore or
// research where he stands. It writes over an order only where it is padding or practice. It leaves alone the king, a
// hero posted to defend (he keeps his watch), one who is handed companies this turn, and a spy or a thief at his wait; and
// a hero keeps the Defends he has while a host he fears is near, since a lone Defend can waylay another lone hero.
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { isAHeroHeldCaptive } from '../rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import { whetherTheRealmHasConceded } from '../rules-on-plain-values/whether-a-realm-has-conceded.ts';
import { botPracticeSkill } from '../orders/the-skill-a-computer-realms-hero-practises-next-and-whether-drilling-his-troops-helps.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import { botRelationRaw, botTheProvinceOnTheMap, whetherTheProvinceIsItsOwnAsItsViewShows } from './intel.ts';
import { BOT_SPECIALIST_ROLES, botMoveOrder, botNearbyThreat, botPathDirs, botPathLen, botRoles } from './strategy.ts';
import { botNearestOf } from './missions.ts';
import { botIsTeach } from './strategy.ts';
import { botCastPlan, botFillOrders, botPlannedAttackTarget, botPracticeFallback } from './spellcraft.ts';
import { theNameOfTheSpell } from './the-name-of-a-spell-by-its-slug.ts';
import {
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY,
  eachComputerRealmPlansFromItsInputInItsSeat,
} from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type {
  TheInputAComputerRealmPlansFrom,
  TheInputsOfTheComputerRealmsBySeat,
} from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

type APhase = PhaseOrder | null | undefined;

const theLevelIn = (c: Character, skill: string): number => {
  const skills: Readonly<Partial<Record<string, number>>> = asItsGuardReadsIt(c.skills) ?? {};
  return Number(skills[skill]) || 0;
};
const leadsNoCompanies = (c: Character) => (asItsGuardReadsIt(c.armies) ?? []).length === 0;
const isADefend = (o: APhase) => !o || o.action === THE_HERO_ORDERS.defend.key;
/** A wait that is itself the job: a watch, or lying in wait. */
const isAWait = (o: APhase) => o?.action === THE_HERO_ORDERS.defend.key && /^(Watch|Lie )/.test(o.desc || '');
const isAPractice = (o: APhase) => o?.action === THE_HERO_ORDERS.practice.key;
/** A phase that gives way to a job: none, a plain Defend, or a practice that teaches nobody. */
const isToSpare = (o: APhase) => (isADefend(o) && !isAWait(o)) || (isAPractice(o) && !botIsTeach(o));
const isAMove = (o: APhase) => o?.action === THE_HERO_ORDERS.move.key;

/** CAST FOR A HOST ABOUT TO FIGHT: the host of his realm beside him that attacks this turn, with nobody casting for it
 *  yet; his casts go in the phases to spare no later than the one it sets out in, as a general's companion's do. */
function heCastsForAHostAboutToFight(input: TheInputAComputerRealmPlansFrom, c: Character, plan: APhase[]): void {
  const ordersOf = (x: Character): readonly APhase[] => input.door.theOrdersOf(x.id) ?? [];
  if (plan.some((o) => o?.action === THE_HERO_ORDERS.cast_spell.key)) return;
  const theCourt = input.heroes().filter((x) => x.alive && x.player === input.seat && x.id !== c.id);
  const host = theCourt.find(
    (x) =>
      x.location === c.location &&
      !leadsNoCompanies(x) &&
      botPlannedAttackTarget(input, x) !== null &&
      !theCourt.some((y) =>
        ordersOf(y).some((o) => o?.action === THE_HERO_ORDERS.cast_spell.key && o.extra === String(x.id)),
      ),
  );
  if (!host) return;
  const itSetsOut = ordersOf(host).findIndex(isAMove);
  const heLeaves = plan.findIndex(isAMove);
  const phases = plan.flatMap((o, p) => (p <= itSetsOut && (heLeaves < 0 || p < heLeaves) && isToSpare(o) ? [p] : []));
  if (!phases.length) return;
  botCastPlan(input, c, botTheProvinceOnTheMap(input, c.location), {
    max: Math.min(
      phases.length,
      THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.movementCompanions.theMostCastsACompanionPlansForHisGeneralInOneSeason,
    ),
    fighting: host,
    siege: botPlannedAttackTarget(input, host),
    threat: botNearbyThreat(input, c),
  })
    .filter((o) => o.target !== theNameOfTheSpell('flood')) // it would strand the assault
    .forEach((o, i) => {
      const p = phases[i];
      if (p !== undefined) plan[p] = o;
    });
}

/** HOME FROM A RIVAL'S LAND: his way to the nearest land of his own, when he stands on another realm's that is no ally's. */
function theWayOutOfARivalsLand(input: TheInputAComputerRealmPlansFrom, c: Character): PhaseOrder[] {
  const here = input.view().provinces[c.location];
  if (here?.owner == null || here.owner === input.seat) return [];
  if (botRelationRaw(input, input.seat, here.owner) === THE_STATES_TWO_REALMS_STAND_IN.allied) return [];
  const home = botNearestOf(
    input,
    c,
    input.view().provinces.filter((X) => X.terrain !== 'sea' && whetherTheProvinceIsItsOwnAsItsViewShows(input, X)),
    true,
  );
  return home ? theWay(input, c, home.X.id, "Out of a rival's land") : [];
}
const theWay = (input: TheInputAComputerRealmPlansFrom, c: Character, to: number, desc: string): PhaseOrder[] =>
  (
    botPathDirs(
      input,
      input.seat,
      botTheProvinceOnTheMap(input, c.location),
      to,
      THE_ORDERS_A_HERO_GIVES_IN_A_SEASON,
      true,
    ) ?? []
  ).flatMap((d) => (d === undefined ? [] : [botMoveOrder(d, desc)]));

/** PRACTISE BESIDE A BETTER HERO: his way to the nearest hero of his realm better than he is at the skill he would
 *  practise, who stays where he is and has a phase to teach in once he arrives; then the practice. None when a better one
 *  stands beside him already, or one he could teach himself does. */
function heGoesToPractiseBesideABetterHero(input: TheInputAComputerRealmPlansFrom, c: Character): PhaseOrder[] {
  const skill = botPracticeSkill(c);
  if (skill === null) return [];
  const level = theLevelIn(c, skill);
  const from = botTheProvinceOnTheMap(input, c.location);
  const others = input
    .heroes()
    .filter((x) => x.alive && x.player === input.seat && x.id !== c.id && !x._isHeir && !isAHeroHeldCaptive(x));
  if (others.some((x) => x.location === c.location && theLevelIn(x, skill) !== level)) return [];
  const [best] = others
    .flatMap((x) => {
      const itsPlan: readonly APhase[] = input.door.theOrdersOf(x.id) ?? [];
      if (theLevelIn(x, skill) <= level || itsPlan.some(isAMove)) return [];
      const d = botPathLen(input, input.seat, from, x.location, true);
      if (d === null || d >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) return [];
      const mayTeach = itsPlan.slice(d).some((o) => !o || isToSpare(o));
      return mayTeach || !itsPlan.length ? [{ x, d }] : [];
    })
    .sort((a, b) => a.d - b.d || theLevelIn(b.x, skill) - theLevelIn(a.x, skill));
  if (!best) return [];
  const way = theWay(input, c, best.x.location, 'To practise with ' + best.x.name);
  if (way.length !== best.d) return [];
  return [
    ...way,
    ...Array.from({ length: THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - way.length }, () => ({
      action: THE_HERO_ORDERS.practice.key,
      target: skill,
      extra: '',
      desc: 'Practice with ' + best.x.name,
    })),
  ];
}

/** The work a hero alone does in a free phase where he stands: practise or explore, else research, or null for none. */
function theWorkOfAHeroAloneWhereHeStands(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  moving: boolean,
): PhaseOrder | null {
  return (
    botPracticeFallback(input, c, { moving }) ??
    (theLevelIn(c, 'sage') >= 1
      ? { action: THE_HERO_ORDERS.research.key, target: '', extra: '', desc: 'Research' }
      : null)
  );
}

/** Gives each computer realm's heroes alone a job for the phases their plans have to spare. */
export function theHeroesAloneAreGivenAJob(theInputs: TheInputsOfTheComputerRealmsBySeat): void {
  eachComputerRealmPlansFromItsInputInItsSeat(theInputs, (input, pi) => {
    if (whetherTheRealmHasConceded(input.realm())) return;
    const theDefenders = new Set(botRoles(input).defenders);
    const handedCompanies = new Set(
      input
        .heroes()
        .flatMap((x) =>
          (input.door.theOrdersOf(x.id) ?? []).flatMap((o) =>
            o?.action === THE_HERO_ORDERS.leave_army.key ? [o.extra] : [],
          ),
        ),
    );
    for (const c of input.heroes()) {
      if (!c.alive || c.player !== pi || c.isKing || c._isHeir || isAHeroHeldCaptive(c) || !leadsNoCompanies(c))
        continue;
      if (theDefenders.has(c.id) || handedCompanies.has(String(c.id))) continue;
      if (c._botRole === 'spy' || c._botRole === 'thief') continue;
      const orders = input.door.theOrdersOf(c.id) ?? [];
      let plan: APhase[] = Array.from({ length: THE_ORDERS_A_HERO_GIVES_IN_A_SEASON }, (_, p) => orders[p]);
      heCastsForAHostAboutToFight(input, c, plan);
      if (plan.every(isToSpare)) {
        const out = theWayOutOfARivalsLand(input, c);
        // a specialist trains on his own ladder, and an admiral or a flying general at his mustering ground
        const itsOwnSchool =
          c._botRole !== undefined &&
          (BOT_SPECIALIST_ROLES.has(c._botRole) || c._botRole === 'admiral' || c._botRole === 'skygeneral');
        if (out.length) plan = botFillOrders(input, c, [], out);
        else if (!itsOwnSchool) {
          const toPractise = heGoesToPractiseBesideABetterHero(input, c);
          if (toPractise.length) plan = toPractise;
        }
      }
      if (plan.some((o) => isADefend(o) && !isAWait(o)) && !botNearbyThreat(input, c)) {
        const work = theWorkOfAHeroAloneWhereHeStands(input, c, plan.some(isAMove));
        if (work) plan = plan.map((o) => (isADefend(o) && !isAWait(o) ? { ...work } : o));
      }
      input.door.writeTheOrdersOf(
        c.id,
        plan.map((o) => o ?? null),
      );
    }
  });
}
