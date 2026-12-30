import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { A_PROVINCES_FULL_MAP } from '../rules-on-plain-values/the-share-of-a-province-an-explore-order-maps.ts';
import { THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN } from '../rules-on-plain-values/the-chance-a-practice-alone-raises-a-skill-and-the-price-and-wage-a-druid-or-a-host-leader-cuts.ts';
import { TITLE_DEFS } from '../../content/kingdoms-call-data.ts';
import type {
  AHerosDeedsAnImperialTitleCounts,
  AnImperialTitleAsItsRowWritesIt,
} from '../../content/kingdoms-call-data.ts';
import { kcRng } from '../rng.ts';
import { activeItems } from '../items/equipment.ts';
import { theTemperAHerosItemsGiveHim } from '../rules/the-registry-of-magic-item-effects.ts';
import { GUARDIAN_POWER_RANK, SKILL_LABELS } from '../army-tables.ts';
import {
  BOT_HEX_DIRS,
  BOT_SEA_ALL,
  botBelief,
  botKnows,
  botKnownFeaturesAndTheirPlaces,
  botKnowsOfGravesHere,
  botScouted,
  botTheHeroesItSeesAsItsViewShowsThem,
  theRealmHasWordThatTheHeroFell,
  botVisibleCharsIn,
  botBelievedOwner,
  botSkillsFor,
  botMapAsKnown,
  theCompaniesOfAHostAsTheRealmSeesThem,
  botTheHolderAsItsMapShows,
  botTheWealthItKnowsOf,
  botTheMapShowsTheCapitalOf,
} from './intel.ts';
import { whetherTheRealmHasConceded } from '../rules-on-plain-values/whether-a-realm-has-conceded.ts';
import { BOT_SCHOOLS } from './schools.ts';
import {
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY,
  eachComputerRealmPlansFromItsInputInItsSeat,
  theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay,
} from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import { botPins } from './phase-one.ts';
import { _charTitleMerit } from '../titles/reckoning.ts';
import {
  botAssumedChar,
  botTheRivalAsItsNoteGivesHim,
  botDefenceNeed,
  botDrillOrder,
  botEnemyDefence,
  botEnemyIntel,
  botIsTeach,
  botNearbyThreat,
  botRaiseTargets,
  botRoleTrainSkill,
  botRumourFor,
  botSkillsUnknown,
  theCastsAHeroMayMakeAfterTheseOrders,
  theHeroesHeCastsAmongIn,
  theSchoolLevelAHeroCastsAtAfterTheseOrders,
  type TheOrdersBeforeACast,
} from './strategy.ts';
import { botPracticeSkill } from '../orders/the-skill-a-computer-realms-hero-practises-next-and-whether-drilling-his-troops-helps.ts';
import { theNameOfTheSpell } from './the-name-of-a-spell-by-its-slug.ts';
import { THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY } from './the-bots-valuation-of-each-alignment-ability-keyed-by-the-ability.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Army, Character } from '../../schemas/saved-game-state.ts';
import type {
  TheInputAComputerRealmPlansFrom,
  TheInputsOfTheComputerRealmsBySeat,
} from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import {
  THE_ORDERS_A_HERO_GIVES_IN_A_SEASON,
  THE_PHASES_OF_A_SEASON,
  aSeasonsPhasesWithNoOrderYet,
} from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import { botRelationRaw, botTurnCache, theCreedOfARealmAsTheComputerRealmKnowsIt } from './intel.ts';
import { botHasMetPlayers } from './strategy.ts';
import {
  aCopyOfAnOrderKeepingItsPaddingKind,
  aPaddingOrder,
} from './the-bots-record-of-their-choices-per-realm-per-turn-kept-outside-the-save.ts';
import {
  botTheNameOfAProvinceAsItsViewGivesIt,
  botTheNeighbourOnTheMap,
  botTheProvinceOnTheMap,
  botTheProvincesOnTheMap,
  theProvinceAsTheRealmSeesItNow,
} from './intel.ts';
import type {
  AFeatureAsTheBotsKnowIt,
  AProvinceTheBotsNameByItsId,
  AProvinceTheBotsNameByItsIdAndPlace,
} from './intel.ts';

const theCasts = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.spellcraftCasts;
const theDuelRating = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.spellcraftDuelRating;
const theRaids = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.spellcraftRaids;
const theHunts = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.spellcraftHunts;
const theCrossTraining = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.spellcraftCrossTraining;
const theGuardians = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.spellcraftGuardians;
const theFreePhases = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.spellcraftFreePhases;
const theSpyTargets = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.spellcraftSpyTargets;
const thePractice = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.strategyPractice;

// Its types: each parameter typed as wide as the body's guards, so each guard stays.
/** A phase's order as the passes read a plan: an order, or a gap the plan holds. */
type AnOrderAsThePassesReadIt = PhaseOrder | null | undefined;
/** The choices a cast plan takes: how many casts, a host about to fight, a siege's province, a host drawing near. */
interface TheCastPlansChoices {
  readonly max?: number | undefined;
  readonly fighting?: Character | null | undefined;
  readonly siege?: number | null | undefined;
  readonly threat?: boolean | undefined;
  /** The orders his plan holds before the casts: one that sends his items away takes their levels with it. */
  readonly theOrdersBefore?: TheOrdersBeforeACast | undefined;
}
/** A duel's forecast (the movement pass's `duelSim`): the odds of a kill and of being felled. */
interface ADuelsForecast {
  readonly win: number;
  readonly felled: number;
}
/** A quarry a hunter may stalk, with its score and, once weighed, its forecast and its bet. */
interface AQuarry {
  readonly e: Character;
  readonly d: number;
  readonly loc: number;
  readonly mem: boolean;
  /** A king, as the realm knows him: in sight, his crown now; out of it, as its note of him has it. */
  readonly king: boolean;
  readonly sc: number;
  forecast?: ADuelsForecast;
  bet?: number;
}
/** A hero's units, where the code guards them as if they may be missing. */
function theUnitsOf(c: Character): readonly Army[] {
  return asItsGuardReadsIt(c.armies) ?? [];
}
/** A hero's units, where the code also tests the list for a gap. */
function theUnitsWithGapsOf(c: Character): readonly (Army | null | undefined)[] {
  return asItsGuardReadsIt(c.armies) ?? [];
}
/** A hero's skills read by any name (a copy by a spread, as `c.skills || {}` read them: none for none). */
function theSkillsByName(c: Character): Readonly<Partial<Record<string, number | undefined>>> {
  const skills: Readonly<Partial<Record<string, number | undefined>>> = { ...asItsGuardReadsIt(c.skills) };
  return skills;
}
/** An order's target as words (`String`: a plan another pass wrote may hold its target as a number). */
function theTargetAsWords(o: { readonly target: unknown }): string {
  return String(o.target);
}
/** A skill's label, else its key (`SKILL_LABELS[sk] || sk`: a label of no words gives the key). */
function theLabelOf(sk: string): string {
  const labels: Readonly<Partial<Record<string, string>>> = SKILL_LABELS;
  return (labels[sk] ?? '') || sk;
}
/** One step back along a path just found, or none at its start (`prev` null): every other province reached holds the
 *  one before it and the way from it, so a missing step throws. */
function theStepBack(
  prev: Readonly<Partial<Record<number, number | null>>>,
  dirOf: Readonly<Partial<Record<number, number>>>,
  id: number,
): readonly [dir: number, back: number] | null {
  const back = prev[id];
  if (back === null) return null;
  const dir = dirOf[id];
  if (back === undefined || dir === undefined) throw new TypeError('A path found holds every step back to its start');
  return [dir, back];
}
/** The order of a plan at a place the loop's count makes sure of: for none, the TypeError its read would throw. */
function theOrderOfThePlan(plan: readonly PhaseOrder[], k: number): PhaseOrder {
  const o = plan[k];
  if (o === undefined) throw new TypeError("Cannot read properties of undefined (reading 'action')");
  return o;
}

// ══ BOT SPELLCRAFT (Sept 2026 self-play batch) ════
// botCastPlan builds an ORDERED list of action-phase casts
// (up to `max`) from a given standing province, honouring the engine's per-school per-turn cap (1
// at L1-2, 2 at L3, 3 at L4+) and each spell's real range: character spells (Curse, Psychic Blast,
// Telekinetic Storm, Charm, Oratory, Phantasmal Armies, Resurrect) need the target IN the caster's
// province; province spells
// (Plague, Flood, Earthquake, Bless, Illusory Terrain) reach the province or a neighbour. (The old planner
// aimed Curse / Psychic Blast at ADJACENT enemies, which the engine rejects — a wasted phase every
// time.) Offence first when an enemy is in reach, then buffs for a host about to fight, then
// economy.
// botCastLimit (the casts a hero may make in a school this turn, the Cast Spell order's rule) is in bots/strategy.ts.
export function botCastPlan(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  where: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  opts: TheCastPlansChoices | null | undefined,
) {
  const pi = input.seat;
  const choices = opts ?? {};
  const max = (choices.max ?? 0) || THE_ORDERS_A_HERO_GIVES_IN_A_SEASON;
  const out: PhaseOrder[] = [];
  const used: Partial<Record<string, number>> = {};
  if (!where) return out;
  // each province as the realm sees it: its land, wealth and name as its view gives them
  const prov = aProvinceAsTheCasterSeesIt(input, where);
  // a school at the level he casts it at once the orders before are done: his items' levels too, while he has them, and
  // a comrade's aura only where he casts beside him
  const theOrdersBefore = choices.theOrdersBefore ?? [];
  const beside = theHeroesHeCastsAmongIn(input, c, where.id);
  const lvl = (s: string) => theSchoolLevelAHeroCastsAtAfterTheseOrders(input, c, s, theOrdersBefore, beside);
  const can = (s: string) =>
    lvl(s) >= 1 && (used[s] ?? 0) < theCastsAHeroMayMakeAfterTheseOrders(input, c, s, theOrdersBefore, beside);
  const push = (school: string, spell: string, extra: string | number | null | undefined, desc: string) => {
    if (out.length >= max || !can(school)) return false;
    used[school] = (used[school] ?? 0) + 1;
    out.push({ action: 'cast_spell', target: spell, extra: extra == null ? '' : String(extra), desc });
    return true;
  };
  const enemyRel = (j: number | null | undefined) =>
    j != null && j !== pi && botRelationRaw(input, pi, j) === THE_STATES_TWO_REALMS_STAND_IN.atWar;
  // targets are drawn from what this realm can see. charsIn goes through botVisibleCharsIn (so a
  // cloaked or unspotted hero is not picked as a target at all, rather than being targeted and
  // fizzling), and a neighbouring province is only a spell target if the realm has at least scouted
  // it — ownership on the border tier is public, the host standing there is not.
  // which heroes it sees: from its view (last turn's Clairvoyance target and its own war of this turn too);
  // their companies as the report shows them
  const charsIn = (P: AProvinceTheBotsNameByItsId) => botVisibleCharsIn(input, pi, P);
  // a province of its own as its view shows it
  const view = input.view();
  const itsOwn = (P: AProvinceAsTheCasterSeesIt) => view.sight.owned.has(P.id);
  const hereEnemies = charsIn(prov).filter((e) => e.player != null && enemyRel(e.player));
  const near: AProvinceAsTheCasterSeesIt[] = [prov];
  for (let i = 0; i < 6; i++) {
    const N = botTheNeighbourOnTheMap(input, where, i);
    if (N && botScouted(input, pi, N.id)) near.push(aProvinceAsTheCasterSeesIt(input, N));
  }
  // a nearby rival's holding as its map shows the holder, seen now or as last seen; its true land as the view
  // gives it (an illusion fools only the map)
  const holderOf = (N: AProvinceTheBotsNameByItsId) => botTheHolderAsItsMapShows(input, N);
  const enemyProvs = near.filter((N) => {
    const holder = holderOf(N);
    return holder != null && enemyRel(holder) && N.terrain !== 'sea';
  });
  // a rival host's strength as the realm's report shows it, which botEnemyDefence asks; it asks the holder only
  // of a province in sight, where the view gives it (as botTargetDefence does)
  const armiesIn = (N: AProvinceAsTheCasterSeesIt) => botEnemyDefence(input, N, holderOf(N) ?? null, pi); // judged on what this realm can see
  // R-043: a rival hero's skills as this realm's spies last told them, else the assumed profile
  const skillTotal = (e: Character) =>
    Object.values(botSkillsFor(input, pi, e)).reduce((a: number, b) => a + (Number(b) || 0), 0);
  // ── OFFENCE: enemies standing WITH the caster ──
  const theCompaniesItSees = (e: Character) => theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e).length;
  const armyLeader = [...hereEnemies]
    .filter((e) => theCompaniesItSees(e) >= theCasts.theUnitsAnEnemyHeroLeadsFromWhichHeIsTheHostLeaderToCastAStormOn)
    .sort((a, b) => theCompaniesItSees(b) - theCompaniesItSees(a))[0];
  if (armyLeader)
    push(
      'psychic',
      theNameOfTheSpell('telekinetic-storm'),
      armyLeader.id,
      'Cast Telekinetic Storm on ' + armyLeader.name,
    );
  const juiciest = [...hereEnemies].sort(
    (a, b) =>
      (b.isKing ? theCasts.theWorthOfAnEnemyKingWhenTheEnemyToCastAtIsPicked : 0) +
      skillTotal(b) -
      ((a.isKing ? theCasts.theWorthOfAnEnemyKingWhenTheEnemyToCastAtIsPicked : 0) + skillTotal(a)),
  )[0];
  // 2026-09-29 (a maintainer): CURSE THE GENERAL — every skill halved for the rest of the turn, Tactical included, so a
  // host whose commander is cursed in Spring fights the rest of the year at a fraction of its battle multiplier.
  // An enemy KING here takes it first (a cursed king is a king who can fall); else the enemy leading the
  // biggest host here; else the most valuable hero.
  if (juiciest) {
    push('psychic', theNameOfTheSpell('psychic-blast'), juiciest.id, 'Cast Psychic Blast on ' + juiciest.name);
    const _cz = juiciest.isKing ? juiciest : (armyLeader ?? juiciest);
    push(
      'necromancy',
      theNameOfTheSpell('curse'),
      _cz.id,
      'Cast Curse on ' + _cz.name + (_cz === armyLeader ? ' (break the general before the battle)' : ''),
    );
  }
  // ── OFFENCE: enemy provinces in reach ──
  const withArmies = enemyProvs.filter((N) => armiesIn(N) > 0).sort((a, b) => armiesIn(b) - armiesIn(a));
  // FLOOD (2026-09-29): pins — Floods that strand an enemy host we cannot meet — are chosen centrally
  // (botPins) and written into the caster's Spring by the phase-one pass. What remains here is the old
  // harassing Flood on an enemy province holding forces: never where a host of ours stands, never on a
  // pinned province (its caster is already on it), never the siege target.
  {
    const oursThere = (N: AProvinceTheBotsNameByItsId) =>
      input.heroes().some((x) => x.alive && x.player === pi && x.location === N.id && theUnitsOf(x).length > 0);
    const _pins = botPins(input);
    const fl = withArmies.find((N) => N.id !== choices.siege && !oursThere(N) && !_pins.has(N.id));
    if (fl) push('elemental', theNameOfTheSpell('flood'), fl.id, 'Cast Flood on ' + fl.name);
  }
  const plagueT = withArmies[0];
  if (plagueT) push('necromancy', theNameOfTheSpell('plague'), plagueT.id, 'Cast Plague on ' + plagueT.name);
  // its wealth as the realm's picture of it holds it, seen now or as last seen
  const wealthOf = (N: AProvinceTheBotsNameByItsIdAndPlace) => botTheWealthItKnowsOf(input, N);
  const rich = [...enemyProvs].sort((a, b) => wealthOf(b) - wealthOf(a))[0];
  if (rich && wealthOf(rich) >= theCasts.theTaxFromWhichAnEnemyProvinceIsWorthAnEarthquake)
    push('elemental', theNameOfTheSpell('earthquake'), rich.id, 'Cast Earthquake on ' + rich.name);
  // ── CHARM: a wandering hero here is a free hire; a lone enemy hero can be turned for the turn ──
  const wanderer = charsIn(prov).find(
    (h) => h.player === null && !h._isNeutralGuard && !h._justDefeated && !h.isKing && !theUnitsOf(h).length,
  );
  if (wanderer) push('psychic', theNameOfTheSpell('charm'), wanderer.id, 'Charm ' + wanderer.name);
  else {
    // loyal hearts: never a hero whose realm's creed, as the bot knows it, shields him from Charm
    const lone = hereEnemies.find(
      (e) =>
        !e.isKing &&
        !theUnitsOf(e).length &&
        !THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY['loyal-hearts'].theRunner(
          theCreedOfARealmAsTheComputerRealmKnowsIt(input, e.player),
        ),
    );
    if (lone) push('psychic', theNameOfTheSpell('charm'), lone.id, 'Charm ' + lone.name);
  }
  // ── BUFFS for a host about to fight (opts.fighting: the caster or a co-located friendly leader
  // attacks this turn) ──
  if (choices.fighting) {
    const host = choices.fighting;
    push('psychic', theNameOfTheSpell('oratory'), host.id === c.id ? '' : host.id, 'Oratory for ' + host.name);
    if (host.id === c.id) push('elemental', theNameOfTheSpell('elemental-summon'), '', 'Summon an elemental');
    push(
      'illusory',
      theNameOfTheSpell('phantasmal-armies'),
      host.id === c.id ? '' : host.id,
      'Phantasmal Armies for ' + host.name,
    );
  }
  // ── SIEGE MAGIC (2026-09-26, a maintainer's ideas 2 / 4): opts.siege is the enemy province a friendly host attacks
  // this turn, when it lies in this caster's reach. Illusory Terrain there makes the defenders fight at 80%; Plague
  // thins their units before the host arrives. (No Earthquake — that would only cost us the tax of a province
  // we are about to take; no Flood — it would strand our own assault.)
  if (choices.siege != null) {
    // the province on the realm's map, named as its view gives it
    const S = botTheProvinceOnTheMap(input, choices.siege);
    if (S && near.some((N) => N.id === S.id)) {
      const itsName = botTheNameOfAProvinceAsItsViewGivesIt(input, S.id) ?? '';
      push('illusory', theNameOfTheSpell('illusory-terrain'), S.id, 'Illusory Terrain over ' + itsName + ' (siege)');
      push('necromancy', theNameOfTheSpell('plague'), S.id, 'Plague on ' + itsName + ' (siege)');
    }
  }
  // ── DEFENCE: false terrain over an owned province an enemy host stands beside — and (idea 2) over the
  // caster's own ground the moment a hostile host is seen within two hexes (opts.threat) ──
  if (lvl('illusory') >= 1) {
    const threatened = near
      .filter((N) => itsOwn(N) && N.terrain !== 'sea' && botDefenceNeed(input, N) > 0)
      .sort((a, b) => (b.tax || 0) - (a.tax || 0))[0];
    if (threatened)
      push(
        'illusory',
        theNameOfTheSpell('illusory-terrain'),
        threatened.id,
        'Cast Illusory Terrain on ' + threatened.name,
      );
    else if (choices.threat && itsOwn(prov) && prov.terrain !== 'sea')
      push(
        'illusory',
        theNameOfTheSpell('illusory-terrain'),
        prov.id,
        'Cast Illusory Terrain on ' + prov.name + ' (a host draws near)',
      );
  }
  // ── RESURRECT a known fallen hero lying here, of any realm or none, whose wage it can afford (R-488) ──
  if (lvl('white') >= 1) {
    // 2026-09-28: the same bodies the errand pass raises (botRaiseTargets)
    const grave = botRaiseTargets(input).find((x) => x.loc === prov.id);
    if (grave) push('white', theNameOfTheSpell('resurrect'), grave.g.id, 'Resurrect ' + String(grave.g.name));
  }
  // ── ECONOMY ──
  if (lvl('white') >= 1) {
    const own = near.filter((N) => itsOwn(N) && N.terrain !== 'sea').sort((a, b) => (b.tax || 0) - (a.tax || 0))[0];
    // (a hero leaves no Bless to a Divine king beside him: every caster's Bless yields the same)
    if (own) push('white', theNameOfTheSpell('bless-province'), own.id, 'Cast Bless Province on ' + own.name);
  }
  // Skeletal Armies: the caster is STANDING here, so he feels the dead underfoot if he has the
  // Necromancy to feel them — but the realm's own grave lore is the record, not prov.battleGraves.
  // R-043: only the graves its lore knows, as the report shows them, not those in sight beyond it
  if (lvl('necromancy') >= 1 && botKnowsOfGravesHere(input, where))
    push('necromancy', theNameOfTheSpell('skeletal-armies'), '', 'Cast Skeletal Armies');
  return out;
}
/** A province as a caster's plan reads it: by its id and place, its land, holder and wealth as the realm sees it now
 *  (theProvinceAsTheRealmSeesItNow), and its name as its view gives it (the cast's words name it). */
interface AProvinceAsTheCasterSeesIt extends AProvinceTheBotsNameByItsIdAndPlace {
  readonly terrain: string | null;
  /** Its holder as the realm sees it now (theProvinceAsTheRealmSeesItNow). */
  readonly owner: number | null | undefined;
  readonly tax: number;
  readonly name: string;
}
function aProvinceAsTheCasterSeesIt(
  input: TheInputAComputerRealmPlansFrom,
  P: AProvinceTheBotsNameByItsIdAndPlace,
): AProvinceAsTheCasterSeesIt {
  const seen = theProvinceAsTheRealmSeesItNow(input, input.seat, P);
  return {
    id: P.id,
    row: P.row,
    col: P.col,
    terrain: seen.terrain,
    owner: seen.owner,
    tax: seen.tax,
    name: botTheNameOfAProvinceAsItsViewGivesIt(input, P.id) ?? '',
  };
}
// The enemy province a character's written plan attacks this turn (first Move tagged Attack / Assault /
// Lightning strike), or null. Used to aim siege magic (idea 4).
export function botPlannedAttackTarget(input: TheInputAComputerRealmPlansFrom, l: Character) {
  const lo = input.door.theOrdersOf(l.id) ?? [];
  // its places on the map as its view lists them
  let cur = botTheProvinceOnTheMap(input, l.location);
  if (!cur) return null;
  for (const o of lo) {
    if (o?.action !== THE_HERO_ORDERS.move.key) continue;
    let N: AProvinceTheBotsNameByItsIdAndPlace | null | undefined;
    if (theTargetAsWords(o).startsWith('dir:')) {
      const d = BOT_HEX_DIRS.indexOf(theTargetAsWords(o).slice(4));
      N = botTheNeighbourOnTheMap(input, cur, d);
    } else N = botTheProvinceOnTheMap(input, +o.target);
    if (!N) return null;
    if (/^(Attack|Assault|Lightning strike)/.test(o.desc || '')) return N.id;
    cur = N;
  }
  return null;
}
// Which schools make a character a RAIDER (offensive action magic worth carrying into enemy land), each at the level he
// casts it at after the orders his plan already holds: his items' levels too, and the
// auras of the heroes he stands among there.
export function botOffensiveMagic(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  theOrdersBefore: TheOrdersBeforeACast,
  beside: readonly Character[] = input.heroes(),
) {
  return ['elemental', 'necromancy', 'psychic'].reduce(
    (sum, school) => sum + theSchoolLevelAHeroCastsAtAfterTheseOrders(input, c, school, theOrdersBefore, beside),
    0,
  );
}
/** A hero's worth in a duel by his temper, as the weights of the seat in play weigh it (their `temper`), by the
 *  temper's name: a temper none of these names, or none, adds nothing. */
const THE_DUEL_WORTH_OF_A_HERO_BY_HIS_TEMPER: Readonly<Partial<Record<string, number>>> = {
  get Berserk() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.temper.theDuelWorthOfABerserkHero;
  },
  get Brave() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.temper.theDuelWorthOfABraveHero;
  },
  get Cautious() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.temper.theDuelWorthOfACautiousHero;
  },
  get Cowardly() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.temper.theDuelWorthOfACowardlyHero;
  },
};
// Personal-combat rating for hunter/quarry comparisons.
export function botDuelRating(c: Character) {
  const s = asItsGuardReadsIt(c.skills) ?? {};
  const bm = (Number(s.elemental) || 0) + (Number(s.necromancy) || 0) + (Number(s.psychic) || 0);
  // the temper his items give him where they give one, as he fights in personal combat (effTemper), else his
  // own; a rival's the realm doesn't know (none) adds nothing, where effTemper would read none as Brave
  const t = theTemperAHerosItemsGiveHim(activeItems(c)) ?? asItsGuardReadsIt(c.temper) ?? '';
  const tb = Object.hasOwn(THE_DUEL_WORTH_OF_A_HERO_BY_HIS_TEMPER, t)
    ? (THE_DUEL_WORTH_OF_A_HERO_BY_HIS_TEMPER[t] ?? 0)
    : 0;
  const hp = asItsGuardReadsIt(c.hp) ?? c.maxHp;
  return (
    hp +
    (Number(s.melee) || 0) * theDuelRating.whatEachLevelOfMeleeAddsToAHerosDuelRating +
    (Number(s.archery) || 0) * theDuelRating.whatEachLevelOfArcheryAddsToAHerosDuelRating +
    bm * theDuelRating.whatEachLevelOfElementalNecromancyAndPsychicAddsToAHerosDuelRating +
    tb +
    (asItsGuardReadsIt(c.items) ?? []).length * theDuelRating.whatEachItemAHeroCarriesAddsToHisDuelRating
  );
}
// Nearest at-war enemy province worth raiding (rich, or holding enemy characters/armies) within
// `maxD` hops for an UNARMED character (who may cross anyone's land). Returns {P, d} or null.
export function botRaidTarget(
  input: TheInputAComputerRealmPlansFrom,
  from: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  maxD: number,
): { P: AProvinceATargetNames; d: number; sc: number } | null {
  const pi = input.seat;
  // only ground this realm has seen, valued on the owner and wealth it BELIEVES are there plus
  // whatever characters it can actually see standing in it; each province as its view lists it
  let best: { P: AProvinceTheBotsNameByItsIdAndPlace; d: number; sc: number } | null = null;
  botTheProvincesOnTheMap(input).forEach((P) => {
    if (theProvinceAsTheRealmSeesItNow(input, pi, P).terrain === 'sea') return;
    if (!botKnows(input, P.id)) return;
    const b = botBelief(input, pi, P);
    if (
      b?.owner == null ||
      b.owner === pi ||
      botRelationRaw(input, pi, b.owner) !== THE_STATES_TWO_REALMS_STAND_IN.atWar
    )
      return;
    const chars = botVisibleCharsIn(input, pi, P).filter((x) => x.player === b.owner);
    const value =
      (b.tax || 0) +
      chars.reduce(
        (s, e) =>
          s +
          (e.isKing
            ? theRaids.theWorthOfAnEnemyKingStandingInAProvinceToRaid
            : theRaids.theWorthOfAnEnemyHeroWhoIsNotAKingStandingInAProvinceToRaid) +
          theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e).length *
            theRaids.theWorthEachUnitOfAnEnemyHeroAddsToAProvinceToRaid, // as its report shows them
        0,
      );
    if (value < theRaids.theLeastWorthOfAProvinceToRaid) return;
    const d = botPathLenAny(input, from, P.id, maxD);
    if (d == null) return;
    const sc = value - d * theRaids.theWorthEachHopOfTheWayTakesOffAProvinceToRaid;
    if (!best || sc > best.sc) best = { P, d, sc };
  });
  return theRaidNamed(input, best);
}
/** The raid chosen (none: none), its province named. */
function theRaidNamed(
  input: TheInputAComputerRealmPlansFrom,
  best: { P: AProvinceTheBotsNameByItsIdAndPlace; d: number; sc: number } | null,
) {
  return best ? { ...best, P: aProvinceATargetNames(input, best.P) } : null;
}
/** The spy's errand chosen (none: none), its province named. */
function theSpysErrandNamed(
  input: TheInputAComputerRealmPlansFrom,
  best: { X: AProvinceTheBotsNameByItsIdAndPlace; d: number; sc: number } | null,
) {
  return best ? { ...best, X: aProvinceATargetNames(input, best.X) } : null;
}
/** A province a raid or a spy's errand is sent to: its id and place, and its name as the realm's view gives it (the
 *  order's words name it). */
type AProvinceATargetNames = AProvinceTheBotsNameByItsIdAndPlace & { readonly name: string };
function aProvinceATargetNames(
  input: TheInputAComputerRealmPlansFrom,
  P: AProvinceTheBotsNameByItsIdAndPlace,
): AProvinceATargetNames {
  return { id: P.id, row: P.row, col: P.col, name: botTheNameOfAProvinceAsItsViewGivesIt(input, P.id) ?? '' };
}
// BFS over ALL land provinces (an unarmed character's world), capped at maxD, on the realm's own map (R-043): a
// province it has never seen is not crossed (the destination may be one).
export function botPathAny(
  input: TheInputAComputerRealmPlansFrom,
  from: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  toId: number | null | undefined,
  maxD: number,
): number[] | null {
  const pi = input.seat;
  if (!from || toId == null) return null;
  if (from.id === toId) return [];
  const prev: Partial<Record<number, number | null>> = {};
  prev[from.id] = null;
  const dirOf: Partial<Record<number, number>> = {};
  const theMap = botMapAsKnown(input, pi);
  let q: AProvinceTheBotsNameByItsIdAndPlace[] = [from],
    depth = 0;
  while (q.length && depth < maxD) {
    const next: AProvinceTheBotsNameByItsIdAndPlace[] = [];
    depth++;
    let found = false;
    for (const cur of q) {
      for (let i = 0; i < 6; i++) {
        const N = botTheNeighbourOnTheMap(input, cur, i);
        if (!N || prev[N.id] !== undefined) continue;
        const land = theMap[N.id]?.terrain;
        if (land === 'sea' || (N.id !== toId && land == null)) continue;
        prev[N.id] = cur.id;
        dirOf[N.id] = i;
        if (N.id === toId) {
          found = true;
          break;
        }
        next.push(N);
      }
      if (found) break;
    }
    if (found) break;
    q = next;
  }
  if (prev[toId] === undefined) return null;
  const dirs: number[] = [];
  let id = toId;
  for (let step = theStepBack(prev, dirOf, id); step !== null; step = theStepBack(prev, dirOf, id)) {
    dirs.unshift(step[0]);
    id = step[1];
  }
  return dirs;
}
export function botPathLenAny(
  input: TheInputAComputerRealmPlansFrom,
  from: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  toId: number | null | undefined,
  maxD: number,
) {
  const p = botPathAny(input, from, toId, maxD);
  return p ? p.length : null;
}
// A beatable enemy hero (not a king unless the hunter is one) within `maxD` hops, or null.
export function botHuntTarget(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  maxD: number,
  duelSim:
    ((hunter: Character, quarry: Character, rounds: number) => ADuelsForecast | null | undefined) | null | undefined,
) {
  const pi = input.seat;
  if (!(
    Number(asItsGuardReadsIt(c.skills)?.melee) >= theHunts.theLevelOfMeleeOrArcheryFromWhichAHeroHuntsEnemyHeroes ||
    Number(asItsGuardReadsIt(c.skills)?.archery) >= theHunts.theLevelOfMeleeOrArcheryFromWhichAHeroHuntsEnemyHeroes
  ))
    return null;
  const mine = botDuelRating(c);
  // where the hunter stands, on the realm's map
  const from = botTheProvinceOnTheMap(input, c.location);
  if (!from) return null;
  const cands: AQuarry[] = [];
  const I = botEnemyIntel(input);
  // R-043: the heroes it sees, as its view shows them, then those its notes place out of its sight, as its
  // notes give them (R-243: a rival realm's hero of no race, of his realm's creed as its card shows it)
  const theSeen = botTheHeroesItSeesAsItsViewShowsThem(input, pi);
  const theIdsSeen = new Set<number>(theSeen.map((e) => e.id));
  const theNoted = Object.keys(I.heroes)
    .map(Number)
    .filter((id) => !theIdsSeen.has(id))
    .flatMap((id) => botTheRivalAsItsNoteGivesHim(input, id) ?? []);
  [...theSeen, ...theNoted].forEach((e) => {
    if (theRealmHasWordThatTheHeroFell(input, e.id)) return; // fallen only as the realm has word (R-043)
    // a quarry must be one this realm can SEE right now — the same rule that builds a human's
    // Encounter Character dropdown (enemyCharVisibleTo). Bots were hunting heroes across the map by
    // reading their true position out of the game state.
    // Sept 2026 (a maintainer: track down enemy heroes): an unarmed hero placed lately (the hunts' weight of turns) is
    // stalked to the province of that placing — the hunter walks there and lies in wait.
    const seen = theIdsSeen.has(e.id);
    const sighting = I.heroes[e.id];
    const mem =
      !seen &&
      sighting &&
      (input.turn || 0) - sighting.turn <= theHunts.theTurnsAnEnemyHerosLastPlacingDrawsAHunterToItsProvince
        ? sighting
        : null;
    if (!seen && !mem) return;
    // R-043: a quarry out of sight by the realm and crown its note of him gives, as last seen, not as now
    const hisRealm = seen ? e.player : mem?.player;
    const king = seen ? e.isKing : !!mem?.isKing;
    if (!(
      hisRealm != null &&
      hisRealm !== pi &&
      botRelationRaw(input, pi, hisRealm) === THE_STATES_TWO_REALMS_STAND_IN.atWar
    ))
      return;
    if (mem?.provId === from.id) return; // the note's hero led no host (an armed one is a general's note)
    if (king && !c.isKing) return;
    if (
      mine <
      botDuelRating(botAssumedChar(input, e)) * theHunts.theMarginOfRatingAHunterNeedsOverAnEnemyHeroToConsiderHim
    )
      return; // cheap pre-filter, on the assumed skills only
    const loc = mem ? mem.provId : e.location; // mem is null for a quarry in sight, and there for one out of it
    const d = botPathLenAny(input, from, loc, maxD);
    if (d == null) return;
    cands.push({
      e,
      d,
      loc,
      mem: !!mem,
      king,
      sc:
        (king ? theHunts.theWorthOfAnEnemyKingAsAQuarry : theHunts.theWorthOfAnEnemyHeroWhoIsNotAKingAsAQuarry) +
        Object.values(botSkillsFor(input, pi, e)).reduce((a: number, b) => a + (Number(b) || 0), 0) - // as spied, or assumed
        d * theHunts.theWorthEachHopAwayTakesOffAQuarry -
        (mem ? theHunts.theWorthAQuarryFollowedByTrailTakesOffItsRank : 0),
    });
  });
  cands.sort((a, b) => b.sc - a.sc);
  // Forecast the top few on the engine's duel model and take the best bet: a kill is the prize, a
  // quarry that flees costs nothing, being felled is what we refuse (a weight). Without a forecaster
  // (module-level callers) fall back to a stiff rating margin.
  let best: AQuarry | null = null;
  for (const cand of cands.slice(0, theHunts.theMostQuarriesAHunterForecastsADuelWith)) {
    if (typeof duelSim === 'function') {
      const f = duelSim(c, botAssumedChar(input, cand.e), theHunts.theRoundsAHuntersDuelIsForecastOver);
      if (
        !f ||
        f.felled > theHunts.theMostChanceOfBeingFelledAHunterAcceptsInAForecastDuel ||
        f.win < theHunts.theLeastChanceOfWinningAHunterAcceptsInAForecastDuel
      )
        continue;
      cand.forecast = f; // Sept 2026 (review II A3): the felled share's limit is a tenth, not a fifth (a weight)
      cand.bet =
        f.win * theHunts.whatAWinningChanceOfOneAddsToAHuntsBet -
        f.felled * theHunts.whatAFelledChanceOfOneTakesOffAHuntsBet +
        (cand.king ? theHunts.whatAnEnemyKingAddsToAHuntsBet : 0) -
        cand.d;
    } else {
      if (mine < botDuelRating(botAssumedChar(input, cand.e)) * theHunts.theMarginOfRatingAHunterNeedsWithoutAForecast)
        continue;
      cand.bet = cand.sc;
    }
    if (!best || cand.bet > Number(best.bet)) best = cand; // a quarry kept holds its bet
  }
  return best;
}
// CROSS-TRAINING. Co-located allies drill faster together: the engine gives a character a
// GUARANTEED skill gain when a higher-level co-trainer practises the same skill (mentor rule), and
// a group bonus among equals. So instead of each bot character grinding its own skill alone, a
// cluster converges on one "mentor skill" — the strongest teachable skill present — and the
// laggards (including freshly-hired heroes standing with the king) level up quickly. Deterministic
// from skills, so every member of the cluster independently picks the same focus and they all
// co-train.
/** The orders that leave a bot hero free to train beside a comrade, when every phase of his plan is one or none
 *  (the orders' rows' keys, the bots' own set): a Defend, a Practice, a Research, a Hire, a Recruit and a Leave
 *  Army. */
const theOrdersThatLeaveABotHeroFreeToCrossTrain: readonly string[] = [
  THE_HERO_ORDERS.defend.key,
  THE_HERO_ORDERS.practice.key,
  THE_HERO_ORDERS.research.key,
  THE_HERO_ORDERS.hire.key,
  THE_HERO_ORDERS.recruit.key,
  THE_HERO_ORDERS.leave_army.key,
];
export function botCrossTrainSkill(input: TheInputAComputerRealmPlansFrom, c: Character) {
  const pi = input.seat;
  const partners = input.heroes().filter(
    (x): x is Character =>
      x.alive &&
      x.player === pi &&
      x.location === c.location &&
      x.id !== c.id &&
      (() => {
        const o = input.door.theOrdersOf(x.id);
        return !o || o.every((y) => y == null || theOrdersThatLeaveABotHeroFreeToCrossTrain.includes(y.action));
      })(),
  );
  if (partners.length === 0) return null; // need a training partner
  const group = [c, ...partners];
  // NOT a copy of KC_MAGIC_SCHOOLS/KC_SKILLS: this ORDER is the tie-break priority. Leave it hand-kept (2026-09-27).
  const SKILLS = [
    'melee',
    'tactical',
    'march',
    'archery',
    'naval',
    'white',
    'psychic',
    'illusory',
    'elemental',
    'necromancy',
    'spy',
    'thief',
    'sage',
    'druid',
    'explorer',
  ];
  let bestSkill: string | null = null,
    bestLvl = 0;
  // Sept 2026 (a maintainer): the realm's thin craft skills (Sage first, then Spy / Thief / Explorer) outrank a
  // strong fighting mentor while too few characters hold them (both counts are weights), so a court cross-trains
  // Sage rather than converging on Melee every year. Deterministic from realm state, so every member
  // of the cluster still picks the same focus.
  const NEED_SKILLS: Readonly<Record<string, number>> = {
    sage: theCrossTraining.whatAThinSageSkillAddsToACrossTrainingFocus,
    spy: theCrossTraining.whatAThinSpySkillAddsToACrossTrainingFocus,
    thief: theCrossTraining.whatAThinThiefSkillAddsToACrossTrainingFocus,
    explorer: theCrossTraining.whatAThinExplorerSkillAddsToACrossTrainingFocus,
  };
  const need: Partial<Record<string, number | undefined>> = {};
  Object.keys(NEED_SKILLS).forEach((k) => {
    const n = input
      .heroes()
      .filter(
        (x) =>
          x.alive &&
          x.player === pi &&
          (Number(theSkillsByName(x)[k]) || 0) >= theCrossTraining.theLevelOfACraftAtWhichAHeroHoldsItForTheCourt,
      ).length;
    need[k] = n < theCrossTraining.theHoldersOfACraftFromWhichTheCourtWantsNoMore ? NEED_SKILLS[k] : 0;
  });
  for (const sk of SKILLS) {
    let mx = 0,
      mn = 99;
    group.forEach((x) => {
      const l = Number(theSkillsByName(x)[sk]) || 0;
      if (l > mx) mx = l;
      if (l < mn) mn = l;
    });
    // A worthwhile focus: someone can teach it (mx≥1) and someone below can still learn (mn<mx,
    // mn<5).
    const score = mx + (need[sk] ?? 0) + (BOT_SCHOOLS.includes(sk) ? 1 : 0); // 2026-09-28 (a maintainer: especially magic) — a school outranks a craft or weapon of the same level
    if (mx >= 1 && mn < mx && mn < THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN && score > bestLvl) {
      bestLvl = score;
      bestSkill = sk;
    }
  }
  return bestSkill;
}
// ── The bots' reading of an Imperial Title's row (the bots' worth of a title) ──
// The rule says what, the bot says how much (docs/decisions/README.md): each title's row says what its holder is
// measured by (`howTheHolderIsFound`), and the bots' first version says which of its court's skills it trains towards
// the title by that measure, and what a level of them and the title are worth to it (its weights' `title`). A title
// none of these ways reads is chased from the standings alone.
/** How an Imperial Title's holder is found, as its row writes it. */
type HowAnImperialTitlesHolderIsFound = AnImperialTitleAsItsRowWritesIt['howTheHolderIsFound'];
/** The name of one of the bots' weights of a title. */
type AWeightOfATitle = keyof (typeof THE_WEIGHTS_OF_THE_SEAT_IN_PLAY)['title'];
/** A way the bots train their court towards an Imperial Title, by what the title's row measures. */
interface AWayTheBotsTrainTowardsAnImperialTitle {
  /** Whether a title's row measures its holder in the way this one trains towards. */
  readonly itTrainsTowards: (how: HowAnImperialTitlesHolderIsFound) => boolean;
  /** The skills it trains, in the order a tie between two of a hero's levels goes (to the first). */
  readonly theSkills: readonly string[];
  /** What each level of them its court holds is worth, and what the title is worth before any level (none: nothing). */
  readonly eachLevelIsWorth: AWeightOfATitle;
  readonly theTitleIsWorthBeforeAnyLevel: AWeightOfATitle | null;
}
/** The fighting skills the bots train towards a title won by fighting, in the order a tie goes. */
const THE_FIGHTING_SKILLS_THE_BOTS_TRAIN_TOWARDS_A_TITLE: readonly string[] = ['melee', 'tactical', 'march', 'archery'];
/** The magic schools the bots train towards a title of the schools, in the order a tie goes (deliberately not
 *  KC_MAGIC_SCHOOLS). */
const THE_MAGIC_SCHOOLS_THE_BOTS_TRAIN_TOWARDS_A_TITLE: readonly string[] = [
  'elemental',
  'necromancy',
  'psychic',
  'white',
  'illusory',
];
/** The skills a title may measure with its holder's deeds that the bots train towards it, in the order they weigh
 *  those titles. */
const THE_SKILLS_A_TITLE_MEASURES_THAT_THE_BOTS_TRAIN_TOWARDS_IT: readonly string[] = [
  'sage',
  'naval',
  'spy',
  'explorer',
];
/** The deeds of an Imperial Title (its row's `theDeeds`) each specialist's work earns: the slayer's the guardians' hit
 *  points he slays, the scholar's his discoveries, the spy's his acts of espionage, the scout's the ground he maps. */
export const THE_DEEDS_OF_A_TITLE_EACH_SPECIALISTS_WORK_EARNS = {
  slayer: 'monster',
  scholar: 'discoveries',
  spy: 'spyActions',
  scout: 'explored',
} satisfies Readonly<Record<string, AHerosDeedsAnImperialTitleCounts>>;
/** A specialist's role whose work earns an Imperial Title's deeds. */
type ARoleWhoseWorkEarnsATitlesDeeds = keyof typeof THE_DEEDS_OF_A_TITLE_EACH_SPECIALISTS_WORK_EARNS;
/** The ways the bots' first version trains its court towards an Imperial Title, in the order it weighs the titles (a
 *  tie to the first): a title won by battles on land and one won by slaying guardians, each by the fighting skills; a
 *  title of the magic schools, by the schools; and a title of each skill it trains towards, by that skill. */
const THE_WAYS_THE_BOTS_TRAIN_TOWARDS_AN_IMPERIAL_TITLE: readonly AWayTheBotsTrainTowardsAnImperialTitle[] = [
  {
    itTrainsTowards: (how) =>
      how.theHolder === 'a hero' &&
      how.theMeasure === 'his level of a skill and his deeds' &&
      how.theBattlesItsDeedsCount === 'on land',
    theSkills: THE_FIGHTING_SKILLS_THE_BOTS_TRAIN_TOWARDS_A_TITLE,
    eachLevelIsWorth: 'theWorthOfEachLevelOfAFightingSkillTowardsATitleWonByFighting',
    theTitleIsWorthBeforeAnyLevel: 'theWorthOfATitleWonByBattlesOnLandBeforeAnyLevel',
  },
  {
    itTrainsTowards: (how) =>
      how.theHolder === 'a hero' &&
      how.theMeasure === 'his deeds' &&
      how.theDeeds === THE_DEEDS_OF_A_TITLE_EACH_SPECIALISTS_WORK_EARNS.slayer,
    theSkills: THE_FIGHTING_SKILLS_THE_BOTS_TRAIN_TOWARDS_A_TITLE,
    eachLevelIsWorth: 'theWorthOfEachLevelOfAFightingSkillTowardsATitleWonByFighting',
    theTitleIsWorthBeforeAnyLevel: 'theWorthOfATitleWonBySlayingGuardiansBeforeAnyLevel',
  },
  {
    itTrainsTowards: (how) =>
      how.theHolder === 'a hero' &&
      how.theMeasure === 'his levels in the magic schools and the items he uses that raise one',
    theSkills: THE_MAGIC_SCHOOLS_THE_BOTS_TRAIN_TOWARDS_A_TITLE,
    eachLevelIsWorth: 'theWorthOfEachLevelOfTheSkillsATitleMeasures',
    theTitleIsWorthBeforeAnyLevel: null,
  },
  ...THE_SKILLS_A_TITLE_MEASURES_THAT_THE_BOTS_TRAIN_TOWARDS_IT.map(
    (theSkill): AWayTheBotsTrainTowardsAnImperialTitle => ({
      itTrainsTowards: (how) =>
        how.theHolder === 'a hero' &&
        how.theMeasure === 'his level of a skill and his deeds' &&
        how.theSkill === theSkill,
      theSkills: [theSkill],
      eachLevelIsWorth: 'theWorthOfEachLevelOfTheSkillsATitleMeasures',
      theTitleIsWorthBeforeAnyLevel: null,
    }),
  ),
];
/** How the title of the key given measures its holder, as its row writes it (none for a key with no row: a saved
 *  choice can hold one). */
function howTheHolderOfTheTitleIsFound(theKey: string): HowAnImperialTitlesHolderIsFound | undefined {
  return TITLE_DEFS.find((t) => t.key === theKey)?.howTheHolderIsFound;
}
/** The way the bots train towards the title of the key given, if they train towards it. */
function theWayTheBotsTrainTowardsTheTitle(theKey: string): AWayTheBotsTrainTowardsAnImperialTitle | undefined {
  const how = howTheHolderOfTheTitleIsFound(theKey);
  return how && THE_WAYS_THE_BOTS_TRAIN_TOWARDS_AN_IMPERIAL_TITLE.find((way) => way.itTrainsTowards(how));
}
/** Whether a title the realm chases counts the deeds the work of the role given earns (botSpecialistRoles: it wants one
 *  more of the role). */
export function aTitleTheRealmChasesCountsTheDeedsOfTheRole(
  titles: readonly string[],
  theRole: ARoleWhoseWorkEarnsATitlesDeeds,
): boolean {
  const theDeeds = THE_DEEDS_OF_A_TITLE_EACH_SPECIALISTS_WORK_EARNS[theRole];
  return titles.some((theKey) => {
    const how = howTheHolderOfTheTitleIsFound(theKey);
    return how?.theHolder === 'a hero' && 'theDeeds' in how && how.theDeeds === theDeeds;
  });
}
// TITLE STRATEGY. The throne (winning) is pursued by runBotReckoning; on top of that each bot picks
// 2-3 MAIN titles to chase, drawn from its roster's aptitudes, and biases which skills it drills
// toward them. Most of the merit already flows from the aggressive play elsewhere (fighting → Grand
// Marshal, lair-raiding → Monster-Bane, exploring → Loremaster, casting → Archmage); this just points a
// bot's *training* at its chosen prizes so it leans into them. Decided once and cached for
// stability.
export function botTargetTitles(input: TheInputAComputerRealmPlansFrom): string[] {
  const pi = input.seat;
  const p = input.realm();
  if (!p) return [];
  // Sept 2026 (review II A6): recomputed every turn from the standings the reports publish — a title we hold is
  // defended, a title whose holder's merit our best character already reaches 60% of is chased; only the
  // skill-based fallback below remains for a realm with no standings yet. Roles read the picks (botSpecialistRoles).
  const W = theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay('title', p.alignment);
  const cache = botTurnCache(input);
  cache.titles ??= {};
  const held = cache.titles[pi];
  if (held) return held;
  // R-043: the standings (every holder's merit) are public from TITLES_PUBLIC_FROM_TURN, or once the game is
  // over, as the Titles card shows them; before, the skill-based choice below
  // the standings as its view's Titles card shows them
  const view = input.view();
  if (view.titles.public) {
    try {
      const st = asItsGuardReadsIt(view.titles.holders) ?? {};
      // its own heroes' merit, read as they stand
      const mine = input.heroes().filter((c): c is Character => c.alive && c.player === pi);
      const picks: [string, number][] = [];
      TITLE_DEFS.forEach((t) => {
        if (t.kingdomLevel) return;
        const h = st[t.key];
        if (!h) return;
        if (h.playerIndex === pi) {
          picks.push([t.key, W.theWorthOfATitleTheRealmHolds]);
          return;
        }
        let best = 0;
        mine.forEach((c) => {
          try {
            const merits: Readonly<Partial<Record<string, number>>> = _charTitleMerit(c);
            const m = Number(merits[t.key]) || 0;
            if (m > best) best = m;
          } catch {
            // a hero whose merit can't be counted counts for none
          }
        });
        const ratio = h.merit > 0 ? best / h.merit : best > 0 ? 1 : 0;
        if (ratio >= W.theShareOfItsHoldersMeritThatMakesATitleWorthChasing) picks.push([t.key, ratio]);
      });
      if (picks.length) {
        const out = picks
          .sort((a, b) => b[1] - a[1])
          .slice(0, W.theMostTitlesARealmChases)
          .map((x) => x[0]);
        cache.titles[pi] = out;
        p._botTitles = out;
        return out;
      }
    } catch {
      // standings that can't be counted leave the skill-based choice below
    }
  }
  if (p._botTitles) {
    cache.titles[pi] = p._botTitles;
    return p._botTitles;
  }
  // With none worth chasing in the standings: each title the bots train towards, in their order, worth its court's
  // levels in the skills they train towards it (every hero of the realm's, the fallen too) and what it is worth before
  // any level. The titles of the beasts' deeds are not chased by training, so no way reads them.
  const theCourt = [...input.heroes(), ...input.theFallenHeroes()];
  const theCourtsLevelsIn = (skills: readonly string[]) =>
    theCourt.reduce((n, c) => {
      const s: Readonly<Partial<Record<string, number>>> = asItsGuardReadsIt(c.skills) ?? {};
      return n + skills.reduce((m, k) => m + (Number(s[k]) || 0), 0);
    }, 0);
  const cand: [string, number][] = THE_WAYS_THE_BOTS_TRAIN_TOWARDS_AN_IMPERIAL_TITLE.flatMap((way) =>
    TITLE_DEFS.filter((t) => way.itTrainsTowards(t.howTheHolderIsFound)).map((t): [string, number] => [
      t.key,
      theCourtsLevelsIn(way.theSkills) * W[way.eachLevelIsWorth] +
        (way.theTitleIsWorthBeforeAnyLevel === null ? 0 : W[way.theTitleIsWorthBeforeAnyLevel]),
    ]),
  );
  const theFirstInTheBotsOrder = cand.slice(0, W.theTitlesARealmChasesWhenNoneIsWorthAPoint).map((x) => x[0]);
  cand.sort((a, b) => b[1] - a[1]);
  const picks = cand
    .filter((x) => x[1] > 0)
    .slice(0, W.theMostTitlesARealmChases)
    .map((x) => x[0]);
  p._botTitles = picks.length ? picks : theFirstInTheBotsOrder;
  return p._botTitles;
}
export function botTitleFocusSkill(c: Character, titles: readonly string[] | null | undefined) {
  const sk = theSkillsByName(c);
  // Re-bias among skills the character ALREADY has (≥1, still trainable) toward a target title —
  // never starts a new skill from scratch (that stays with botPracticeSkill's own fallback), so a
  // maxed or non-matching character simply returns null and the normal practice/explore order is
  // preserved.
  const pickHighest = (list: readonly string[]) => {
    let best: string | null = null,
      bl = 0;
    for (const k of list) {
      const v = Number(sk[k]) || 0;
      if (v >= 1 && v < THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN && v > bl) {
        bl = v;
        best = k;
      }
    }
    return best;
  };
  // the skills the bots train towards each title, by what its row measures (none for a title they don't train towards)
  for (const t of titles ?? []) {
    const way = theWayTheBotsTrainTowardsTheTitle(t);
    if (way) {
      const m = pickHighest(way.theSkills);
      if (m) return m;
    }
  }
  return null;
}
// LAIR RAIDING. A lair's guardian is a personal-combat monster ({hp, power}); clearing it yields
// its gold hoard and Monster-Bane merit and toughens the hero — but a hero can DIE, so bots need a
// real winnability gate (prior sessions staged Search for exactly this reason). botCanBeatGuardian
// asks for the hunting rumour he bought of his odds, in a band at least as good as a weight sets.
// botBeatableLair returns the richest beatable, uncleared, non-ritual lair standing in the hero's own province.
export function botCanBeatGuardian(
  c: Character,
  m: AFeatureAsTheBotsKnowIt['monster'] | undefined,
  input: TheInputAComputerRealmPlansFrom,
  pi: number | null | undefined,
  f: AFeatureAsTheBotsKnowIt,
) {
  if (!m) return true; // no guardian: trivially clearable
  // Sept 2026 (a maintainer): a lair is entered on a bought rumour rating the hero in a high enough band (a weight),
  // never on a skill heuristic alone.
  const r = botRumourFor(input, pi, c, f);
  return Number(r?.band) >= theGuardians.theRumourBandFromWhichAHeroIsTakenToBeatAGuardianOnARumour;
}
export function botBeatableLair(input: TheInputAComputerRealmPlansFrom, c: Character) {
  return botBeatableLairIn(input, c, input.view().provinces[c.location]); // where he stands, as its view lists it
}
// only lairs on this realm's map are candidates (those it discovered and those its exploring revealed, as its view
// lists them), and they are ranked by the guardian's danger
// rather than by the hoard inside — the size of a hoard is not something a player knows before
// opening the chest, and bots were sorting the world's treasure by value. The index returned is
// still the index into prov.features, which is what the Search order expects.
export function botBeatableLairIn(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  prov: AProvinceTheBotsNameByItsId | null | undefined,
) {
  if (!prov) return -1;
  const pi = asItsGuardReadsIt(c)?.player ?? null;
  // the features on this realm's map, as its view lists them (botKnownFeaturesAndTheirPlaces); for a hero of no realm
  // (no bots' hero), those on the planning realm's map, with no odds told him (the rumours tell a realm's own heroes)
  const features =
    pi != null
      ? botKnownFeaturesAndTheirPlaces(input, pi, prov)
      : botKnownFeaturesAndTheirPlaces(input, input.seat, prov).map((k) => ({
          ...k,
          f: { ...k.f, rumourOdds: null },
        }));
  let bestIdx = -1,
    bestRating = -1;
  features.forEach(({ f, li: idx }) => {
    if (f.cleared || f.ritualSite || f.barrow) return;
    if (!botCanBeatGuardian(c, f.monster, input, pi, f)) return; // no rumour yet in the band the weight asks
    const POWER_RANK: Readonly<Partial<Record<string, number>>> = { ...GUARDIAN_POWER_RANK };
    const rating = POWER_RANK[f.monster?.power ?? ''] ?? 0; // the guardian's power band IS public once discovered
    if (rating > bestRating) {
      bestRating = rating;
      bestIdx = idx;
    }
  });
  return bestIdx;
}
export function runBotActions(theInputs: TheInputsOfTheComputerRealmsBySeat) {
  if (!theInputs.size) return;
  // Sept 2026 (bot strategy): a character is "fillable" if it is not marching this turn — its
  // remaining Hold phases (after any phase-0 hire / recruit / garrison / hand-over muster orders)
  // get real work.
  const MUSTER: ReadonlySet<string> = new Set([
    THE_HERO_ORDERS.hire.key,
    THE_HERO_ORDERS.recruit.key,
    THE_HERO_ORDERS.leave_army.key,
  ]);
  const isFillable = (input: TheInputAComputerRealmPlansFrom, c: Character) => {
    const o = input.door.theOrdersOf(c.id);
    return (
      !o ||
      o.every((x) => x == null || x.action === THE_HERO_ORDERS.defend.key || MUSTER.has(x.action) || botIsTeach(x))
    );
  }; // teaching phases kept (overlay only fills null / Hold)
  // Overlay a 5-phase plan onto the free (null / Hold) phases, in order, keeping muster orders in
  // place.
  const overlay = (input: TheInputAComputerRealmPlansFrom, cid: number, plan: readonly PhaseOrder[]) => {
    const o = input.door.theOrdersOf(cid) ?? aSeasonsPhasesWithNoOrderYet();
    let k = 0;
    for (let p = 0; p < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON && k < plan.length; p++) {
      const held = o[p];
      if (held == null || held.action === THE_HERO_ORDERS.defend.key) {
        o[p] = aCopyOfAnOrderKeepingItsPaddingKind(input, theOrderOfThePlan(plan, k++));
      }
    }
    input.door.writeTheOrdersOf(cid, o);
  };
  const fill = (input: TheInputAComputerRealmPlansFrom, cid: number, order: PhaseOrder) => {
    overlay(
      input,
      cid,
      THE_PHASES_OF_A_SEASON.map(() => aCopyOfAnOrderKeepingItsPaddingKind(input, order)),
    );
  };
  eachComputerRealmPlansFromItsInputInItsSeat(theInputs, (input, pi) => {
    if (whetherTheRealmHasConceded(input.realm())) return; // a realm that has conceded leaves the world this turn (R-576)
    // the ground under its heroes as its view shows it; the heroes themselves as they stand, their orders
    // written this turn
    input
      .heroes()
      .filter((c): c is Character => c.alive && c.player === pi && !c._isHeir && isFillable(input, c))
      .forEach((c) => {
        const maxHp = c.maxHp,
          hp = asItsGuardReadsIt(c.hp) ?? maxHp;
        if (hp < maxHp * theFreePhases.theShareOfHisHitPointsBelowWhichAHeroRestsInHisFreePhases) {
          fill(input, c.id, { action: 'rest', target: '', extra: '', desc: 'Rest & heal' });
          return;
        }
        // a commander of a host (enough land/air units) always drills it: Practice Tactical raises the
        // skill AND promotes unit quality (and at Tactical 5 still drills). fewer units: drill too
        // unless the co-located cross-training group is converging on a different skill (mentor gains
        // are guaranteed).
        const _landUnits = theUnitsWithGapsOf(c).filter(
          (a) => a != null && !BOT_SEA_ALL.has(a.type) && !a._isSkeletal,
        ).length;
        const _drillPick =
          _landUnits >= theFreePhases.theLandUnitsFromWhichACommanderAlwaysDrillsTheHost
            ? 'tactical'
            : _landUnits >= thePractice.theLandUnitsFromWhichACommanderDrillsTactical &&
                (Number(asItsGuardReadsIt(c.skills)?.tactical) || 0) < THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN
              ? 'tactical'
              : null;
        // Action-phase spells: the full ordered cast plan (offence, buffs, defence, resurrection,
        // economy) fills the free phases; whatever remains is practice / research / exploration.
        const _castPlan = botCastPlan(input, c, botTheProvinceOnTheMap(input, c.location), {
          max: THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1,
        });
        const castOrder = _castPlan[0] ?? null;
        const OFFENSIVE_CAST = new Set([
          theNameOfTheSpell('curse'),
          theNameOfTheSpell('psychic-blast'),
          theNameOfTheSpell('earthquake'),
          theNameOfTheSpell('plague'),
          theNameOfTheSpell('flood'),
          theNameOfTheSpell('telekinetic-storm'),
          theNameOfTheSpell('charm'),
        ]);
        // Sept 2026: discoveries now come from the Research order, not Practice Sage. A bot scholar
        // (Sage 1+) whose pick is Sage researches instead — always once Sage is maxed at 5, otherwise
        // at a weight's chance, so the skill still grows.
        const botSageOrResearch = (sk: string | null | undefined): PhaseOrder => {
          const sg = Number(asItsGuardReadsIt(c.skills)?.sage) || 0;
          if (
            sk === 'sage' &&
            sg >= 1 &&
            (sg >= THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN ||
              kcRng() < theFreePhases.theChanceAScholarWithSageToGrowResearchesInsteadOfPractising)
          )
            return { action: 'research', target: '', extra: '', desc: 'Research' };
          return sk
            ? { action: 'practice', target: sk, extra: '', desc: 'Practice ' + theLabelOf(sk) }
            : aPaddingOrder(input, 'hold', { action: 'defend', target: '', extra: '', desc: 'Hold' });
        };
        // 2026-09-26 (a maintainer's item 1): unmapped ground under a character who is standing still is explored
        // before any practice — Practice is the last resort, not the default (a host's commander still drills it).
        // the ground as its view shows it (R-043): its land, its holder and how far the realm has explored it
        const _here = input.view().provinces[c.location];
        const _exploreHere =
          _landUnits < thePractice.theLandUnitsFromWhichACommanderDrillsTactical &&
          !botRoleTrainSkill(c) &&
          _here &&
          _here.terrain !== 'sea' &&
          // a province where a hero of its own stands is always seen, so a missing holder there means nobody's
          (input.view().sight.owned.has(_here.id) || _here.owner == null) &&
          (Number(_here.explored) || 0) < A_PROVINCES_FULL_MAP
            ? { action: 'explore', target: '', extra: '', desc: 'Explore ' + (_here.name ?? '') }
            : null;
        const practiceTail = () => {
          if (_exploreHere) return { ..._exploreHere };
          const sk =
            ((_landUnits >= theFreePhases.theLandUnitsFromWhichACommanderAlwaysDrillsTheHost ? 'tactical' : null) ??
              '') ||
            (botRoleTrainSkill(c) ?? '') ||
            (botCrossTrainSkill(input, c) ?? '') ||
            (_drillPick ?? '') ||
            (botTitleFocusSkill(c, botTargetTitles(input)) ?? '') ||
            botPracticeSkill(c);
          return botSageOrResearch(sk);
        };
        // Offensive casts fire first — hexing a nearby enemy beats anything peaceful.
        if (castOrder && OFFENSIVE_CAST.has(castOrder.target)) {
          const tail = practiceTail();
          overlay(
            input,
            c.id,
            [
              ..._castPlan,
              aCopyOfAnOrderKeepingItsPaddingKind(input, tail),
              aCopyOfAnOrderKeepingItsPaddingKind(input, tail),
              aCopyOfAnOrderKeepingItsPaddingKind(input, tail),
              aCopyOfAnOrderKeepingItsPaddingKind(input, tail),
            ].slice(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON),
          );
          return;
        }
        // the commander of a HOST (enough land/air units) drills it every spare phase.
        if (_landUnits >= theFreePhases.theLandUnitsFromWhichACommanderAlwaysDrillsTheHost) {
          fill(input, c.id, {
            action: 'practice',
            target: 'tactical',
            extra: '',
            desc: 'Practice Tactical (drill the host)',
          });
          return;
        }
        // raid a beatable lair standing here (hoard + permanent strength) before low-value
        // self-buffs.
        // the lairs as its view lists them: only those on its map count, and Search takes the province's own index
        const li = botBeatableLair(input, c);
        if (li >= 0) {
          const tail = practiceTail();
          overlay(input, c.id, [
            { action: 'search', target: String(li), extra: '', desc: 'Search Lair', prov: c.location },
            aCopyOfAnOrderKeepingItsPaddingKind(input, tail),
            aCopyOfAnOrderKeepingItsPaddingKind(input, tail),
            aCopyOfAnOrderKeepingItsPaddingKind(input, tail),
            aCopyOfAnOrderKeepingItsPaddingKind(input, tail),
          ]);
          return;
        }
        if (castOrder) {
          const tail = practiceTail();
          overlay(
            input,
            c.id,
            [
              ..._castPlan,
              aCopyOfAnOrderKeepingItsPaddingKind(input, tail),
              aCopyOfAnOrderKeepingItsPaddingKind(input, tail),
              aCopyOfAnOrderKeepingItsPaddingKind(input, tail),
              aCopyOfAnOrderKeepingItsPaddingKind(input, tail),
            ].slice(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON),
          );
          return;
        }
        if (_exploreHere) {
          fill(input, c.id, _exploreHere);
          return;
        }
        const skill =
          (botRoleTrainSkill(c) ?? '') ||
          (botCrossTrainSkill(input, c) ?? '') ||
          (_drillPick ?? '') ||
          (botTitleFocusSkill(c, botTargetTitles(input)) ?? '') ||
          botPracticeSkill(c);
        if (skill) {
          fill(input, c.id, botSageOrResearch(skill));
          return;
        }
        // how far the realm has explored the ground, as its view shows its own record (R-043)
        const prov = input.view().provinces[c.location];
        const mapped = Number(prov?.explored) || 0;
        if (prov && mapped < A_PROVINCES_FULL_MAP) {
          fill(input, c.id, { action: 'explore', target: '', extra: '', desc: 'Explore' });
          return;
        }
        // else: nothing worthwhile — leave the character to the default-to-Defend pass.
      });
  });
}
// ══ SHARED BY THE BOTS' PASSES: a spy's target and a character's five phases ════
// Kept here, below every pass that calls them: war, missions, economy, specialists and movement.
// SPY — a rival's province the realm has seen, within reach; prefer capitals, wealth, war enemies and
// ground not spied lately. `mayItBeSpied` leaves out a province the order can't reach. Memo of spied provinces lives on the player record (p._botSpyMemo).
export function botSpyTarget(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  maxD: number,
  mayItBeSpied: (provId: number) => boolean = () => true,
): { X: AProvinceATargetNames; d: number; sc: number } | null {
  const pi = input.seat;
  // each province as its view lists it
  const from = botTheProvinceOnTheMap(input, c.location);
  if (!from) return null;
  const memo = input.realm()?._botSpyMemo ?? {};
  let best: { X: AProvinceTheBotsNameByItsIdAndPlace; d: number; sc: number } | null = null;
  botTheProvincesOnTheMap(input).forEach((X) => {
    if (theProvinceAsTheRealmSeesItNow(input, pi, X).terrain === 'sea' || !botKnows(input, X.id)) return;
    if (!mayItBeSpied(X.id)) return;
    const bo = botBelievedOwner(input, X);
    if (bo == null || bo === pi || botRelationRaw(input, pi, bo) === THE_STATES_TWO_REALMS_STAND_IN.allied) return;
    const d = X.id === from.id ? 0 : botPathLenAny(input, from, X.id, maxD);
    if (d == null) return;
    const b = botBelief(input, pi, X);
    // its capital as its map shows it, now or as last seen (R-043): no report names a realm's founding capital
    const home = botTheMapShowsTheCapitalOf(input, bo, X.id);
    const staleness = Math.min(
      theSpyTargets.theMostTurnsSinceASpyLastCalledThatAddToAProvincesWorth,
      (input.turn || 0) - (Number(memo[X.id]) || -99),
    );
    let gen = 0;
    {
      const I = botEnemyIntel(input);
      Object.values(I.generals).forEach((r) => {
        if (
          botRelationRaw(input, pi, r.player) !== THE_STATES_TWO_REALMS_STAND_IN.atWar ||
          (input.turn || 0) - r.turn > theSpyTargets.theTurnsAnEnemyGeneralsPlacingCountsForASpy
        )
          return;
        if (r.provId === X.id) gen += theSpyTargets.whatAnEnemyGeneralPlacedInAProvinceAddsToItsWorthForASpy;
        else
          for (let i = 0; i < 6; i++) {
            const N = botTheNeighbourOnTheMap(input, X, i);
            if (N?.id === r.provId) {
              gen += theSpyTargets.whatAnEnemyGeneralPlacedInABorderingProvinceAddsToAProvincesWorthForASpy;
              break;
            }
          }
      });
    }
    let unknown = 0;
    const inSight: readonly (Character | null | undefined)[] = botVisibleCharsIn(input, pi, X);
    inSight.forEach((e) => {
      if (e?.player != null && e.player !== pi && botSkillsUnknown(input, e))
        unknown += theUnitsOf(e).length
          ? theSpyTargets.whatAnEnemyHeroWithUnitsAndNoFigureForHisSkillsAddsToAProvincesWorthForASpy
          : theSpyTargets.whatAnEnemyHeroWithNoUnitsAndNoFigureForHisSkillsAddsToAProvincesWorthForASpy;
    });
    const sc =
      (Number(b?.tax) || 0) +
      (home ? theSpyTargets.whatARivalsHomeProvinceAddsToItsWorthForASpy : 0) +
      (botRelationRaw(input, pi, bo) === THE_STATES_TWO_REALMS_STAND_IN.atWar
        ? theSpyTargets.whatAProvinceOfAnEnemyAtWarAddsToItsWorthForASpy
        : 0) +
      staleness * theSpyTargets.whatEachTurnSinceASpyLastCalledAddsToAProvincesWorth -
      d * theSpyTargets.theWorthEachHopAwayTakesOffAProvinceForASpy +
      gen +
      unknown; // Sept 2026: scout where the enemy's hosts were last seen; learn the skills of whoever stands there
    if (!best || sc > best.sc) best = { X, d, sc };
  });
  return theSpysErrandNamed(input, best);
}
// Fill a 5-phase order list: pre-orders, then moves, then a Defend watch if a phase is spare, then
// the character's practice fallback — drilling a host, else the skill most worth training (with
// co-located partners when possible, toward the drill cap of 5). Practice is always secondary: it
// only ever fills phases nothing else claimed.
export function botPracticeFallback(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  opts?: { readonly moving?: boolean } | null,
) {
  const pi = input.seat;
  const drill = botDrillOrder(input, c);
  if (drill) return drill;
  {
    const rs = botRoleTrainSkill(c);
    if (rs)
      return {
        action: 'practice',
        target: rs,
        extra: '',
        desc: 'Practice ' + theLabelOf(rs) + ' (' + (c._botRole === 'admiral' ? 'admiral' : 'flying general') + ')',
      };
  }
  // 2026-09-26 (a maintainer's item 1): Practice is the LAST resort, not the default. Ground under the character's
  // feet that the realm has not fully mapped is explored first (lairs, features and wanderers come of it).
  // Only for a character standing still this turn — an Explore after a march would land on other ground.
  // the ground as its view shows it (R-043): its land, its holder and how far the realm has explored it
  const P = input.view().provinces[c.location];
  if (
    !opts?.moving &&
    P &&
    P.terrain !== 'sea' &&
    (P.owner === pi || P.owner == null) &&
    (Number(P.explored) || 0) < A_PROVINCES_FULL_MAP
  )
    return { action: 'explore', target: '', extra: '', desc: 'Explore ' + (P.name ?? '') };
  const sk =
    (botCrossTrainSkill(input, c) ?? '') ||
    (botTitleFocusSkill(c, botTargetTitles(input)) ?? '') ||
    botPracticeSkill(c);
  if (!sk) return null;
  const sg = Number(asItsGuardReadsIt(c.skills)?.sage) || 0;
  if (
    sk === 'sage' &&
    sg >= 1 &&
    (sg >= THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN ||
      kcRng() < theFreePhases.theChanceAScholarWithSageToGrowResearchesInsteadOfPractising)
  )
    return { action: 'research', target: '', extra: '', desc: 'Research' };
  return { action: 'practice', target: sk, extra: '', desc: 'Practice ' + theLabelOf(sk) };
}
// Fill a 5-phase order list. A maintainer, 2026-09-10: a Defend watch is set EARLY (phase 0) and only when
// it is needed — other crowns met and a hostile host within reach — so the general answers an
// incursion at the top of the year and still marches to his attacks afterwards (the engine drops a
// watch the moment a later phase holds a Move). A general with no moves keeps the watch all turn.
// Before this a Defend was tacked on AFTER the moves, and reacting to a neighbour's skirmish
// routinely dragged the main host off its advance.
export function botFillOrders(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
  moves: readonly AnOrderAsThePassesReadIt[],
) {
  const armed = theUnitsOf(c).length > 0,
    met = botHasMetPlayers(input);
  const watch =
    armed && met && botNearbyThreat(input, c) ? [{ action: 'defend', target: '', extra: '', desc: 'Watch' }] : [];
  const out: AnOrderAsThePassesReadIt[] = (
    moves.length
      ? [...watch, ...pre, ...moves]
      : [
          ...pre,
          ...(met ? [aPaddingOrder(input, 'hold', { action: 'defend', target: '', extra: '', desc: 'Hold' })] : []),
        ]
  ).slice(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON);
  const tail = botPracticeFallback(input, c, {
    moving: out.some((o) => o && (o.action === THE_HERO_ORDERS.move.key || o.action === THE_HERO_ORDERS.encounter.key)),
  });
  while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
    out.push(
      tail
        ? aCopyOfAnOrderKeepingItsPaddingKind(input, tail)
        : aPaddingOrder(input, 'hold', { action: 'defend', target: '', extra: '', desc: 'Hold' }),
    );
  return out;
}
