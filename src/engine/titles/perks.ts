import { KC_MAGIC_SCHOOLS, KC_THE_RECKONINGS_NUMBERS, KC_UNIT_CLASS } from '../../content/kingdoms-call-data.ts';
import { SKILL_MAX } from '../army-tables.ts';
import {
  theMasteryTierATrainedLevelGives,
  theTrainedLevelOfASkill,
} from '../rules-on-plain-values/the-quality-a-commanders-druid-8-or-necromancy-6-lifts-a-unit-to-and-the-minor-titles-army-perks.ts';
import type { Character, Item } from '../../schemas/saved-game-state.ts';
import type { AnActOfEspionageTheSpymastersLedgerNotes } from '../rules/the-imperial-titles/the-boards-of-the-titles-that-read-each-realms-heroes-lore-the-fallen-and-the-spies-and-the-facts-their-lines-record.ts';
import { theDruidAMasteryReads } from '../rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import {
  theLevelAHerosMasteriesCount,
  theTrainedLevelAHeroCounts,
  type AHeroAsTheKingsArmReadsHim,
} from '../rules-on-plain-values/the-kings-arm-the-trained-level-a-hero-counts-while-it-is-lent.ts';

// A hero's title-merit counters (TM, below).
type TitleMeritCounters = NonNullable<Character['tm']>;

// ── BUILD PLAYER TURN REPORT ────
// ══ VICTORY & TITLES (KC Reckoning system) — see KC-design-victory-and-titles.md ════
// Per-character merit accumulators, ensured lazily so existing saves upgrade cleanly.
// `TM` is ensured LAZILY, so a character from an older save may have
// a `tm` object without the newer keys \u2014 every read therefore uses `||0` rather than
// trusting the shape, and every write uses `=(x||0)+n`. Do not "tidy" those into bare `+=`.
export function TM(c: Pick<Character, 'tm'>): TitleMeritCounters {
  c.tm ??= {
    marshal: 0,
    sea: 0,
    monster: 0,
    holyCasts: 0,
    darkCasts: 0,
    featuresFound: 0,
    discoveries: 0,
    spyActions: 0,
    explored: 0,
    monsterHost: 0,
    wildHost: 0,
  };
  return c.tm;
}

// ── BEAST CATEGORIES FOR THE TWO NEW TITLES ────
// The engine already carries these two rosters in three separate places (the movement helper's
// local CREATURE_ARMIES/MONSTER_ARMIES at the top of the script, the bot's BOT_ copies, and the
// report builder's MON_REP). Title scoring gets ONE module-level pair rather than a fourth private
// copy, and every one of the four lists holds exactly the same members \u2014 if a new beast unit
// is ever added it must be added to all of them.
// Creature = the free beasts a realm persuades to fight beside it.
// Monster = the horrors a realm breaks to its will.
export const TITLE_CREATURE_ARMIES = new Set(KC_UNIT_CLASS.creature);
export const TITLE_MONSTER_ARMIES = new Set(KC_UNIT_CLASS.monster);
// file one entry in the Spymaster's ledger. The AGENT is recorded by id and by the name they
// carried at the time, not just their realm: the Spymaster's whole business is knowing WHO is in
// your country, and a realm name tells you nothing you could act on. The name is snapshotted
// because the agent may be dead, charmed or renamed by the time the intel line is written at end of
// turn, and a ledger that resolved ids late would print "undefined" for exactly the most
// interesting entries. `byPi` is kept alongside so the line can still say which crown the agent
// serves.
// One entry of the Spymaster's ledger as it is written: `byPi` is null for an agent who serves no realm; `kind` is the
// act's slug. The ledger lasts its turn: the turn clears it before the save (R-508).
interface EspionageNote {
  byPi: number | null;
  charId: number;
  charName: string;
  isKing: boolean;
  provId: number;
  kind: string;
}
export function noteEspionage(
  G: { _espionageLedger?: EspionageNote[] | undefined } | null | undefined,
  c:
    | {
        readonly player: number | null;
        readonly id: number;
        readonly name: string;
        readonly isKing?: boolean | undefined;
      }
    | null
    | undefined,
  provId: number | null | undefined,
  kind: AnActOfEspionageTheSpymastersLedgerNotes,
) {
  if (!G || !c || provId == null) return;
  try {
    (G._espionageLedger ??= []).push({
      byPi: c.player ?? null,
      charId: c.id,
      charName: c.name,
      isKing: !!c.isKing,
      provId,
      kind,
    });
  } catch (_e) {}
}
// TITLE MERIT: Cartographer. Banks the percentage points of ground a character's own marching and
// exploring actually ADDED \u2014 the delta after the 100% clamp, never the raw roll, so grinding
// Explore on a fully-charted province earns nothing. Raw points are stored; _charTitleMerit divides
// by 10.
export function creditMapped(
  c: Pick<Character, 'tm'>,
  before: number | null | undefined,
  after: number | null | undefined,
) {
  const d = (Number(after) || 0) - (Number(before) || 0);
  if (d > 0) TM(c).explored = (TM(c).explored || 0) + d;
}
// Credit a muster or a victory to whichever beast title the unit belongs to. Safe on any object.
export function creditBeastUnit(
  tmRec: Pick<TitleMeritCounters, 'monsterHost' | 'wildHost'> | null | undefined,
  unit: { readonly type: string } | null | undefined,
  n: number,
) {
  if (!tmRec || !unit) return;
  const t = unit.type;
  if (TITLE_MONSTER_ARMIES.has(t)) tmRec.monsterHost = (tmRec.monsterHost || 0) + (n || 1);
  else if (TITLE_CREATURE_ARMIES.has(t)) tmRec.wildHost = (tmRec.wildHost || 0) + (n || 1);
}
export const RELIC_PRIZE_EACH = KC_THE_RECKONINGS_NUMBERS.theLegacyEachLegendaryRelicIsWorth; // 1 point per LEGENDARY relic held. The legendary
// tier is two relics of each kind, so the relic pool
// is worth ~22 points against 100 points of Titles.
export const TITLES_PUBLIC_FROM_TURN = KC_THE_RECKONINGS_NUMBERS.theFirstTurnTheTitlesArePublic; // standings hidden turns 1–4 (clarification #10)
const TITLE_PERKS_ENABLED = true; // live perks while a Title is held (from turn 5)
/** Whether the title perks are live (the rule's switch, on today): the turn and the report's forecast read it
 *  through this, so a test can turn it off. */
export function theTitlePerksAreOn(): boolean {
  return TITLE_PERKS_ENABLED;
}

// Dominance threshold (share of world tax base) to Call the Reckoning — scales with player count
// (#1). THE WORLD TIRES OF WAR. If no Reckoning has been called by the END of turn 15,
// the bar drops 5 percentage points at the end of that turn and of every turn after, down to a
// floor of 25%. The decay is counted in STEPS held on the game state (`G.reckoningDecaySteps`), not
// derived from the turn number, because the clock FREEZES while a claim is live: a called Reckoning
// stops the erosion where it stands, and if the claim later collapses the erosion resumes from that
// same point rather than jumping to catch up with the turn. All of it in INTEGER percentage points
// — 0.40 - 0.05 in floats is 0.35000000000000003, and that class of drift has caused live bugs in
// this engine before.
// The numbers are the Reckoning's content row (KC_THE_RECKONINGS_NUMBERS), read here by the engine's names.
export const RECKONING_BASE_PCT: Readonly<Record<number, number | undefined>> =
  KC_THE_RECKONINGS_NUMBERS.theBarByTheNumberOfRealms;
export const RECKONING_DEFAULT_PCT = KC_THE_RECKONINGS_NUMBERS.theBarWithSixRealmsOrMore; // 6 or more realms
// the first END-of-turn at which the bar may erode
export const RECKONING_DECAY_FROM_TURN = KC_THE_RECKONINGS_NUMBERS.theFirstTurnAtWhoseEndTheBarMayWearAway;
export const RECKONING_DECAY_STEP_PCT = KC_THE_RECKONINGS_NUMBERS.thePointsTheBarWearsAwayEachTurn; // percentage points shed per eroding turn
export const RECKONING_FLOOR_PCT = KC_THE_RECKONINGS_NUMBERS.theFloorTheBarNeverFallsBelow; // and it never falls below this
// NO PASSENGERS AT THE THRONE. An allied bloc can still push a realm over the Reckoning bar, but
// the realm that LODGES the claim must be a real contributor to it: its OWN tax base must be at
// least this fraction of the threshold. Without this, every member of a bloc that cleared the bar
// could Call the Reckoning — including an ally holding 3% of the world, who would then be the named
// claimant. Solo claimants are unaffected (their own share IS the bloc share).
export const RECKONING_CALLER_MIN_FRAC = KC_THE_RECKONINGS_NUMBERS.theShareOfTheBarAClaimantMustHoldInHisOwnRight;
// AN ALLY RAISES THE BAR. A flat threshold would make an alliance the cheapest route to the throne:
// measured over 30,000 random mature worlds, the realm that could call it on an alliance's strength
// held on average only 0.71–0.82 of the share a SOLO claimant would have needed, and the discount
// widened the more realms were on the table. Each ally in the claimant's bloc adds
// RECKONING_ALLY_STEP_PCT points to the bar. The step is half of ONE realm's fair share of the
// world (50/n), which is what makes the rule scale: at that setting the ally-carried claimant holds
// 0.98–1.03 of the solo bar at every player count, so joining a bloc buys a route to the endgame
// but never a cheaper one. Ceiling at RECKONING_CAP_PCT so a large bloc is not locked out forever —
// and the war-weariness decay still erodes the base underneath it.
export const RECKONING_CAP_PCT = KC_THE_RECKONINGS_NUMBERS.theCeilingNoBlocsBarPasses; // no bloc ever needs more than this
export function reckoningAllyStepPct(nPlayers: number) {
  return Math.round(
    KC_THE_RECKONINGS_NUMBERS.thePointsOverTheNumberOfRealmsThatMakeEachAllysStep / Math.max(2, nPlayers | 0),
  );
}
// no claim before this turn, whatever anyone's share. Titles go public at turn 5; the throne cannot
// be claimed for another five turns after that, so an early runaway start cannot end the game
// before the other realms have had a chance to build.
export const RECKONING_MIN_TURN = KC_THE_RECKONINGS_NUMBERS.theFirstTurnAClaimMayBeLodged;
// the turns of grace a lodged claim stands before it is judged: called on turn T, judged at the end of turn T + 2.
export const RECKONING_GRACE_TURNS = KC_THE_RECKONINGS_NUMBERS.theTurnsOfGraceBeforeAClaimIsJudged;
export function reckoningBasePct(nPlayers: number) {
  return RECKONING_BASE_PCT[nPlayers] ?? RECKONING_DEFAULT_PCT;
}
// INTEGER percentage points throughout (see the note above RECKONING_BASE_PCT). `blocSize` is the
// number of realms in the claimant's bloc, 1 for a solo claim; it defaults to 1 so an older caller
// that has not been taught about blocs still gets the solo bar rather than NaN.
export function reckoningThresholdPct(nPlayers: number, decaySteps?: number | null, blocSize?: number | null) {
  const steps = Math.max(0, Number(decaySteps) | 0);
  const k = Math.max(1, Number(blocSize) | 0 || 1);
  const base = Math.max(RECKONING_FLOOR_PCT, reckoningBasePct(nPlayers) - RECKONING_DECAY_STEP_PCT * steps);
  return Math.min(RECKONING_CAP_PCT, base + reckoningAllyStepPct(nPlayers) * (k - 1));
}
// Fraction form, for the share comparisons. `decaySteps` defaults to 0, so any caller that has not
// been taught about the decay still gets the undecayed base rather than NaN.
export function reckoningThreshold(nPlayers: number, decaySteps?: number | null, blocSize?: number | null) {
  return reckoningThresholdPct(nPlayers, decaySteps, blocSize) / 100;
}
// Steps read off a game state, wherever the state is called `G` or `gameState` or `state`.
export function reckoningDecayOf(state: { reckoningDecaySteps?: number | undefined } | null | undefined) {
  return Number(state?.reckoningDecaySteps) | 0;
}
// NO ALIGNMENT TITLE BOOST. Every alignment competes for every Imperial Title on exactly the same
// terms. A maintainer's ruling: "all alignments should be the same." A boost to a title's merit by
// alignment would be a large thumb on the scale for something a player never chose for that reason,
// and would make two characters with identical deeds and skills score differently.
//
// Alignments keep every one of their other distinctions (zeal, hiring costs, signature actions, the
// starting skill nudge); what they don't get is a discount on the throne.
export const _MAGIC_SCHOOLS = KC_MAGIC_SCHOOLS.slice();
// Skill LEVEL (base proficiency, 0–9) for perk unlocks; perkTier = levels past 5 (0–4).
// ── WHAT WAS GAINED THIS TURN (a maintainer's decision of 26 September 2026) ────
// A hero's item list says nothing about WHEN each piece was won, so a relic taken from a lair this
// turn reads exactly like one carried for ten. Rather than stamp every one of the dozen sites that
// can hand a character an item (lair hoards, a killer's spoils, Send Item, a mercy price, a
// pre-order card, inheritance…), the whole pack is photographed once at the top of the turn; the
// report then marks anything in a pack at the END of the turn that was not in that photograph.
// Keyed by item id where there is one (ids are unique and never reused) and by name otherwise, so
// items in older saves without an id still resolve.
// A character created DURING the turn has no photograph; its items are treated as already held, so
// a newly hired hero's own kit is never mislabelled.
// an item as these read it: a saved one, or one from an older save without an id
type ItemAsTheseRead = Partial<Pick<Item, 'id' | 'name'>>;
export function itemKeyOf(it: ItemAsTheseRead | null | undefined) {
  return it?.id != null ? '#' + String(it.id) : '@' + (it?.name ?? '');
}
// a hero as the photograph reads him: his pack may be missing, or hold a gap
type HeroWithAPack = Pick<Character, '_itemsAtTurnStart'> & {
  readonly items?: readonly (ItemAsTheseRead | null | undefined)[] | null | undefined;
};
const isAnItem = (it: ItemAsTheseRead | null | undefined): it is ItemAsTheseRead => Boolean(it);
export function snapshotHeldItems(
  gs: { readonly characters?: readonly (HeroWithAPack | null | undefined)[] | null | undefined } | null | undefined,
) {
  (gs?.characters ?? []).forEach((c) => {
    if (c) c._itemsAtTurnStart = (c.items ?? []).filter(isAnItem).map(itemKeyOf);
  });
}
// True when this character's photograph exists and does NOT contain the item.
export function itemAcquiredThisTurn(
  c: Pick<Character, '_itemsAtTurnStart'> | null | undefined,
  it: ItemAsTheseRead | null | undefined,
) {
  if (!c || !it || !Array.isArray(c._itemsAtTurnStart)) return false;
  return !c._itemsAtTurnStart.includes(itemKeyOf(it));
}

// a hero's skill levels as these read them, by any skill's name
type SkillsAsTheseRead =
  | ({ skills?: Readonly<Record<string, number | undefined>> | null | undefined } & AHeroAsTheKingsArmReadsHim)
  | null
  | undefined;
/** A hero's trained level in a skill as its effect reads it (up to 9): the level a lent King's Arm leaves him (R-473:
 *  his own and the king's in a skill lent him, up to 9, 0 in one he lent), else the save's. */
export function skillLevel(c: SkillsAsTheseRead, stat: string) {
  return c ? theTrainedLevelOfASkill(theTrainedLevelAHeroCounts(c, stat)) : 0;
}
/** A hero's level in a skill as a passive mastery perk reads it (up to 9): his trained level, and a lent King's Arm's
 *  added in the skill lent him (R-261, R-474). A mastery order reads theTrainedLevelTheSaveHolds instead. */
export function theTrainedLevelAMasteryReads(c: SkillsAsTheseRead, stat: string) {
  return c ? theTrainedLevelOfASkill(theLevelAHerosMasteriesCount(c, stat)) : 0;
}
/** A hero's trained level in a skill as the save holds it (up to 9), which a lent King's Arm never changes: what a
 *  mastery order's level is checked against (THE_MASTERY_ORDERS: Challenge, Assassinate, Forced March…), and what a
 *  skill's rise is measured on. */
export function theTrainedLevelTheSaveHolds(c: SkillsAsTheseRead, stat: string) {
  return theTrainedLevelOfASkill(c?.skills?.[stat]);
}
/** The mastery tier of a hero's passive perks in a skill (6 is tier 1, 9 tier 4), his level read as
 *  theTrainedLevelAMasteryReads reads it. */
export function perkTier(c: SkillsAsTheseRead, stat: string) {
  return theMasteryTierATrainedLevelGives(theTrainedLevelAMasteryReads(c, stat));
}
/** A hero's Druid as a mastery reads it (R-356: Druid 6's half price and wage, Druid 8's tier, Awaken Grove,
 *  Wild Calling): his trained level (theTrainedLevelAMasteryReads) and the levels his realm's alignment skill adds
 *  (Druidic's), to 9; nothing from items. */
export function theDruidAMasteryReadsOf(c: SkillsAsTheseRead, theAlignmentOfHisRealm: string | null | undefined) {
  return theDruidAMasteryReads(theTrainedLevelAMasteryReads(c, 'druid'), theAlignmentOfHisRealm);
}
/** A hero's Druid as a mastery order's level is checked against it (Awaken Grove, Wild Calling: R-356): his trained
 *  level as the save holds it (theTrainedLevelTheSaveHolds) and the levels his realm's alignment skill adds, to 9. */
export function theDruidAMasteryOrderReadsOf(c: SkillsAsTheseRead, theAlignmentOfHisRealm: string | null | undefined) {
  return theDruidAMasteryReads(theTrainedLevelTheSaveHolds(c, 'druid'), theAlignmentOfHisRealm);
}
/** The Druid mastery tier a hero holds (Druid 6 is tier 1, Druid 8 tier 3), his Druid read as theDruidAMasteryReadsOf. */
export function theDruidMasteryTierOf(c: SkillsAsTheseRead, theAlignmentOfHisRealm: string | null | undefined) {
  return theMasteryTierATrainedLevelGives(theDruidAMasteryReadsOf(c, theAlignmentOfHisRealm));
}
// The personal-combat ceiling (a maintainer's decision of 26 September 2026). SKILL_MAX is the highest any skill can
// reach, however it is reached — training, items, the Crown aura, minor titles, discoveries. Every
// figure that feeds a duel's hit chance or damage roll passes through here, so no stack of bonuses
// can print (or fight at) "Melee 11".
export function pcSkillCap(v: number | null | undefined) {
  return Math.max(0, Math.min(SKILL_MAX, Math.round(Number(v) || 0)));
}

// ── THE KIND OF FOE A PERSONAL FIGHT IS AGAINST ── It reads no turn state.
export function pcFoeCat(foe: {
  readonly cat?: string | null | undefined;
  readonly kind?: string | undefined;
  readonly isUndead?: boolean | undefined;
}) {
  const cat = foe.cat ?? '';
  return cat || (foe.kind === 'character' ? (foe.isUndead ? 'undead' : 'humanoid') : 'beast');
}
