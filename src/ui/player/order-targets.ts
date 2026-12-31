import { kcArg, kcHtml, type KcSafeHtml } from '../shared/kc-safe.ts';
import {
  actionSpellsAHeroMayCastInASchoolEachTurn,
  aHeroMayGiveTheAlignmentOrderAsKingOrNot,
  alignDistP,
  ALL_SKILLS,
  aRealmOfThisCreedMayGiveTheAlignmentOrder,
  anItemIsTheMithrilSuitGrantedToItsWearer,
  CREATURE_ARMIES,
  heroHireWage,
  isLegendaryItem,
  itemSlot,
  itemUsableBy,
  MONSTER_ARMIES,
  theActionSpells,
  theActionSpellsNoMasteryLevelGates,
  aProvinceBesideTheSeaIsACoastAVoyageCharts,
  theHexNextToAProvinceInADirection,
  theShareAVoyageChartsOfEachCoastBesideTheSea,
  theShareOfAProvinceAMarchIntoItMaps,
  theShareOfAProvinceAnExploreOrderMaps,
  theSpellCostsItsCasterNoCastingSlot,
  whyAHeroMayNotConsecrateAProvince,
  aBloodOfferingMayTakeTheCompany,
  theCompaniesABloodOfferingGivesAndRaises,
  theCompaniesBindTheBonesRaises,
  whyAHeroMayNotBlightAProvince,
  whyAHeroMayNotGrowTheWild,
  THE_GROUNDS_THE_WILD_GROWS,
  whyAHeroMayNotMakeATradePact,
  theAlignmentARealmReadsAs,
  theCompaniesTheNamesOfAHandOverOrADisbandTake,
  theVowsStillFreeAmong,
  theVowWhoseBondForbidsAHeroToLeadCompanies,
  theVowWhoseBondForbidsASkillToRise,
  theWildHuntSourceAnOrderBindsFrom,
  isAProvinceOnTheCoast,
  theChanceASpyReadsAHeroBesideHim,
  theSharesARealmsDiscoveriesAddToASpyOnAHero,
  normaliseEquipment,
  theExplorationTheMoversItemsAdd,
  theItemsAHeroUses,
  aHeroACharmSeizesWillNotHuntThisQuarry,
  THE_MARK_OF_A_MARCH_ORDERED_ONLY_IF_WON,
  isAMarchOrderedOnlyIfWon,
} from '../../shared/the-engines-rules-the-player-portal-shares.ts';
import { KC_HEX_DIRS, KC_SKILLS, KC_SKILL_LABELS } from '../../content/kingdoms-call-data.ts';
import {
  ALIGNMENT_ABILITIES,
  THE_NAME_OF_EACH_VOW,
} from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { MAGIC_ITEM_EFFECTS_THE_REGISTRY_HOLDS } from '../../content/magic-item-effects-their-names-numbers-and-words.ts';
import { L79_ORDERS } from './l79-orders.ts';
import {
  CONSECRATED_GROUND_IN_THE_CONSECRATE_HINT,
  doesAHostOnDefendOfThisCreedAnswerItsAllysLand,
  theProvincesAHostOnDefendRidesOutAcrossByItsCreed,
} from './the-words-the-player-portal-writes-of-an-alignments-rule-read-from-its-rows.ts';
import {
  DIRECTIONS,
  gdHintFor,
  ITEM_SLOT_CAP_P,
  ITEM_SLOT_LABEL_P,
  ITEM_SLOT_ORDER_P,
  ITEM_TIER_NAME_P,
  itemTierTagP,
  orderTargetCharsP,
  preOrderTagP,
  realmNameP,
  SEASONS,
  unseenSuffixP,
  provDirectionLabel,
} from './items-and-heroes.ts';
import { spellSecondaryHtml } from './titles.ts';
import { SPELLS_BY_SCHOOL, SPELL_REQ_LEVEL, SPELL_TO_SCHOOL, castChanceNote, unitEmoji } from './order-chances.ts';
import {
  lastMoveDirOf,
  refreshAllMoveModeNotes,
  theMoveModeNoteToward,
  theNoteOfAMarchExpectedToBeTurnedBack,
  theProvinceAMarchsFieldNames,
} from './move-analysis.ts';
import { capitalise, armyLabel } from './skills-and-projections.ts';
import { heroFameTextP, realmOptStyleP } from './map-symbols.ts';
import {
  aPickUpTakesTheGarrisonOf,
  effSkillP,
  inWords,
  PO_SEA_TYPES,
  type ACompanyAsTheFormCarriesIt,
  type AnItemAHeroCarries,
} from './the-order-forms-forecast-where-a-hero-stands-what-he-carries-and-leads.ts';
import {
  getOrderTarget,
  orderChanceNote,
  predictedItems,
  predictedItemsAsHeActs,
  predictedLocation,
  theHeroesActingBeforeHim,
  theHeroesOutOfReachOfAHire,
  theHeroesSeenWhomAnOrderMayStillName,
  projectedGarrison,
  projectedLedArmies,
  projectedMagicLevels,
  projectedMoveHost,
  theValueOfAField,
} from './the-orders-the-form-holds-handed-to-its-forecasts.ts';
import {
  ALIGN_ACTIONS,
  RUMOUR_COST_BY_POWER_P,
  SKILL_LABELS,
  effMagicLvl,
  heroHireWageOfP,
  rawMagicLvl,
  masteryLvlP,
  rawSkillLvl,
  skillsUnseenP,
  theHireListsWordsForAHerosPriceAndWage,
  whatMakesHisSpyCertain,
  type AHeroAsTheOrderFormReadsHim,
} from './the-order-forms-ledger-practice-note-order-list-and-magic-levels-on-the-orders-handed-them.ts';
import type { TheReportAsTheMapDrawsIt } from './map.ts';
import { theField, thisOrElse } from '../shared/a-value-of-any-kind-read-as-javascript-reads-it.ts';

/** A hero as the target fields read him: the order form's hero, with his realm, his titles' names and the share his
 *  worn items add to a march in. */
export interface AHeroAsTheTargetFieldsReadHim extends AHeroAsTheOrderFormReadsHim {
  readonly player?: number | null | undefined;
  /** A hero whose command a Charm seizes this turn: the realm of the lord he still serves (the Charm order's card). */
  readonly theRealmACharmSeizedHimFrom?: unknown;
  readonly minorHeld?:
    readonly ({ readonly key?: unknown; readonly name?: string | undefined } | null | undefined)[] | null | undefined;
}
/** The ledger's part of a province's order data. */
type AProvincesOrderDataAsTheLedgerReadsIt = NonNullable<
  NonNullable<TheReportAsTheMapDrawsIt['provinceOrderData']>[string]
>;
/** A lair the report's order data lists in a province, as the Search Lair and Hunting Rumours fields read it. */
interface ALairTheTargetFieldsList {
  readonly idx?: unknown;
  readonly name?: string | undefined;
  readonly ritualSite?: unknown;
  /** A woken ritual site: the realm it is sacred to, and its name (R-370). */
  readonly sacredTo?: number | null | undefined;
  readonly sacredToRealmName?: string | null | undefined;
  readonly barrow?: unknown;
  readonly monster?: unknown;
  readonly monsterCat?: string | null | undefined;
  readonly monsterPower?: string | undefined;
}
/** A hero for hire in a province, as the Broker and Hire Hero fields read him. */
type AHeroForHireAsTheTargetFieldsReadHim = NonNullable<
  AProvincesOrderDataAsTheLedgerReadsIt['availableHeroes']
>[number] &
  NonNullable<Parameters<typeof heroFameTextP>[0]> & {
    readonly name?: string | undefined;
    readonly race?: string | null | undefined;
    readonly locationName?: string | undefined;
  };
/** A unit's move in the realm, as the report hands it to the Recruit Armies list (R-245): led by no hero, and how it
 *  moves. None in a report from before R-245, whose list shows the price alone. */
interface AUnitsMoveAsTheRecruitListShowsIt {
  readonly moveRate?: number | null | undefined;
  readonly moveKind?: string | null | undefined;
}
/** A unit's move as the Recruit Armies list writes it (R-245): after its price, inside the brackets (", move 3"), and
 *  how it moves after them (" (air)", " (sea)"; nothing on land). Nothing at all for a report from before R-245. */
function theMoveTheRecruitListWrites(u: AUnitsMoveAsTheRecruitListShowsIt): { inside: string; after: string } {
  if (typeof u.moveRate !== 'number') return { inside: '', after: '' };
  const after = u.moveKind === 'air' ? ' (air)' : u.moveKind === 'sea' ? ' (sea)' : '';
  return { inside: `, move ${String(u.moveRate)}`, after };
}
/** A province's part of the report's order data, as the target fields read it. */
interface AProvincesOrderDataAsTheTargetFieldsReadIt extends AProvincesOrderDataAsTheLedgerReadsIt {
  readonly name?: string | undefined;
  readonly terrain?: string | null | undefined;
  readonly explored?: number | null | undefined;
  readonly race?: string | null | undefined;
  readonly tax?: number | null | undefined;
  readonly owner?: number | null | undefined;
  /** Whether it is a realm's home province, whoever holds it (Trade Pact, R-397). */
  readonly isAFoundingCapital?: boolean | undefined;
  /** The realm holds it. */
  readonly isOwned?: unknown;
  readonly canRecruit?: unknown;
  /** Blighted for good (R-338): it raises no living company; none where it isn't. */
  readonly blighted?: unknown;
  readonly armyTypes?:
    | readonly ({
        readonly type: string;
        readonly cost?: number | null | undefined;
        readonly maxPerTurn: number;
      } & AUnitsMoveAsTheRecruitListShowsIt)[]
    | null
    | undefined;
  readonly features?: readonly ALairTheTargetFieldsList[] | null | undefined;
  readonly availableHeroes?: readonly AHeroForHireAsTheTargetFieldsReadHim[] | null | undefined;
}
/** A hero the Encounter Character field lists (the report's encounterTargets). */
interface AHeroTheEncounterFieldLists {
  readonly id?: unknown;
  readonly name?: string | undefined;
  readonly player?: unknown;
  readonly isKing?: unknown;
  readonly untargetable?: string | null | undefined;
  readonly locationName?: string | undefined;
  readonly leadsArmy?: unknown;
}
/** The report as the target fields read it: the map's report, with the realm's explore multipliers, its discoveries'
 *  words, the heroes it may hunt, the fields of study, where the bands roam, and its kingdom's home, consecrations,
 *  Wild Hunt and Cathedral. */
export interface TheReportAsTheTargetFieldsReadIt extends TheReportAsTheMapDrawsIt {
  readonly characters?: readonly AHeroAsTheTargetFieldsReadHim[] | null | undefined;
  readonly exploreDiscMult?: Readonly<Partial<Record<string, number | null>>> | null | undefined;
  readonly discoveries?:
    readonly ({ readonly id?: unknown; readonly desc?: string | undefined } | null | undefined)[] | null | undefined;
  readonly encounterTargets?: readonly AHeroTheEncounterFieldLists[] | null | undefined;
  readonly researchCategories?:
    | readonly { readonly name?: string | undefined; readonly known: number; readonly total: number }[]
    | null
    | undefined;
  readonly mercIntel?:
    | readonly (NonNullable<TheReportAsTheMapDrawsIt['mercIntel']>[number] & {
        readonly locationId?: unknown;
      } & AUnitsMoveAsTheRecruitListShowsIt)[]
    | null
    | undefined;
  readonly provinceOrderData?:
    Readonly<Partial<Record<string, AProvincesOrderDataAsTheTargetFieldsReadIt>>> | null | undefined;
  readonly kingdom?:
    | (NonNullable<TheReportAsTheMapDrawsIt['kingdom']> & {
        readonly homeProvinceId?: number | null | undefined;
        readonly crusades?: readonly { readonly against: number; readonly since: number }[] | null | undefined;
        readonly theTurnsAWildHuntServesBeyondThisOne?: number | null | undefined;
        readonly itsGrandCathedralStands?: unknown;
        /** A Pagan realm's: whether a woken ritual site its report knows is sacred to it (R-377). */
        readonly theRitesAreOpen?: boolean | undefined;
        /** A Pagan realm's: the provinces whose ritual sites the Rite of the Ley reaches (R-380). */
        readonly theRitualSitesTheLeyReaches?:
          readonly { readonly id: number; readonly name?: string | undefined }[] | null | undefined;
      })
    | null
    | undefined;
}
/** An item a hero carries. */
type AnItem = NonNullable<AnItemAHeroCarries>;
/** A saved order of a phase, as the target field reads it. */
interface ASavedOrder {
  readonly action?: unknown;
  readonly target?: unknown;
  readonly extra?: unknown;
}
/** Whether the saved choice `saved` is the option's value `value`, as `saved == value` compares them (a saved id as words
 *  against a province's or a hero's number). */
/** A share of a price in the books' words: a half as "half", any other as a percentage (a row's 'as a fraction'). */
function aShareInWords(theShare: number): string {
  return theShare === 0.5 ? 'half' : `${String(Math.round(theShare * 100))}%`;
}
function isTheSavedChoice(saved: unknown, value: unknown): boolean {
  return saved == value;
}
/** A value the code reads a field of: itself, or for none the TypeError the read threw. */
function thereOrTheTypeError<T>(x: T | null | undefined, what: string): T {
  if (x === null || x === undefined) throw new TypeError(`Cannot read properties of ${String(x)} (reading ${what})`);
  return x;
}
/** `value?.[key]`: none for none, else the field as JavaScript reads it. */
function fieldIfThere(value: unknown, key: string): unknown {
  return value === null || value === undefined ? undefined : theField(value, key);
}
/** A value the code splits, trims or tests the start of: words, handed back as they are; any other value throws the
 *  TypeError `.split` throws on it. */
function theWordsToSplit(value: unknown): string {
  if (typeof value === 'string') return value;
  throw new TypeError(`${typeof value} has no split: not words`);
}
/** An alignment order's row (ALIGN_ACTIONS' by its name): none throws the TypeError reading it threw. */
function theAlignmentOrdersRow(name: string): NonNullable<(typeof ALIGN_ACTIONS)[string]> {
  return thereOrTheTypeError(ALIGN_ACTIONS[name], `the row of ${name}`);
}
/** The number `what` of an alignment order's row, as `row.theNumbers[what].value` read it (a grade is words): one the
 *  row doesn't state throws the TypeError that read threw. */
function theRowsNumber(row: NonNullable<(typeof ALIGN_ACTIONS)[string]>, what: string): number | string {
  return thereOrTheTypeError(row.theNumbers[what], "'value'").value;
}
/** A province's neighbours as the consecration's checks read them: the numbers among them (the checks only ask whether
 *  a province's number is one of them, which no other value is). */
function theNumbersAmong(list: readonly unknown[]): number[] {
  return list.filter((x): x is number => typeof x === 'number');
}
/** Where a hero will stand, as the consecration's checks read its id: a forecast with none reads as NaN, which matches
 *  no province (the checks compare it with the provinces' numbers, as `undefined` did). */
function theIdOrNoProvince(id: number | null | undefined): number {
  return id ?? NaN;
}
/** The value of the page's field with the id `id` (`document.getElementById(id)?.value`): none where no element has the
 *  id, or the element holds no value. */
function theValueOfTheField(id: string): unknown {
  const el = document.getElementById(id);
  return el ? theValueOfAField(el) : undefined;
}

// projected exploration gain for ONE Explore order: the engine's own rule (theShareOfAProvinceAnExploreOrderMaps, through
// src/shared/), fed what the report gives: the hero's Explorer (skillEff), his Trailblazer title and
// his realm's explore discoveries' factor on the ground. R-125: the Loremaster adds nothing, as in the turn.
export function exploreGainFor(c: AHeroAsTheTargetFieldsReadHim, terr: string | null): number {
  const report = currentReport ?? {};
  const disc = report.discoveries ?? [];
  const explorerSkill = effSkillP(c, 'explorer');
  // The GM ships the realm's per-terrain explore multiplier (every `explore` discovery, terrain-scoped ones
  // included), for every ground. A report built before it holds none, and falls back to reading the discoveries'
  // words: kept while a game's latest report may be one of those (a game not played since cannot be ruled out here).
  let discMult = 1;
  const theMultOnTheGround = report.exploreDiscMult?.[String(terr)];
  if (theMultOnTheGround != null) discMult = theMultOnTheGround;
  else
    disc.forEach((d) => {
      const theWords = thereOrTheTypeError(d, "'desc'").desc;
      const m = /map(?:s)? (\d+)% more/i.exec(theWords ?? '');
      if (m && (!/mountain/i.test(String(theWords)) || terr === 'mountain')) discMult *= 1 + parseInt(m[1] ?? '') / 100;
    });
  const hasTrail = (c.minorHeld ?? []).some((t) => thereOrTheTypeError(t, "'key'").key === 'trailblazer');
  return theShareOfAProvinceAnExploreOrderMaps(terr, explorerSkill, hasTrail, discMult);
}
// The ground of the province `provId` as the Explore note reads it: the order data's, else the map's (a province the
// map shows that the order data doesn't hold: two marches beyond the realm's land, R-446), else none (unknown).
function theGroundTheExploreNoteReads(provId: number | null | undefined): string | null {
  const report = currentReport ?? {};
  const pd = report.provinceOrderData?.[String(provId)];
  const wm = (report.worldMeta?.provinces ?? []).find((x) => x.id === provId);
  return (pd?.terrain ?? '') || (wm?.terrain ?? '') || null;
}
// Sum of exploration already queued for a province by EARLIER Explore orders (this hero's earlier
// phases, every other hero's, and those of this phase given by the heroes who act before him in it, in the turn's
// order).
export function exploreQueuedBefore(charId: unknown, ph: number, provId: number | null | undefined): number {
  let sum = 0;
  const chars: readonly (AHeroAsTheTargetFieldsReadHim | null | undefined)[] = currentReport?.characters ?? [];
  const theyActBeforeHim = new Set(theHeroesActingBeforeHim(charId, ph).map((x) => String(x.id)));
  chars.forEach((o) => {
    if (!o || o.alive === false) return;
    // (his own of this phase is the one the note is under)
    const upTo = theyActBeforeHim.has(String(o.id)) ? ph : ph - 1;
    for (let p = 0; p <= upTo; p++) {
      const act = theValueOfTheField(`po-action-${String(o.id)}-${String(p)}`);
      if (act !== 'Explore') continue;
      const loc = predictedLocation(o.id, p);
      if (!loc || loc.id !== provId) continue;
      sum += exploreGainFor(o, theGroundTheExploreNoteReads(provId));
    }
  });
  return sum;
}
// Exploration a character gains simply by MARCHING INTO a province: the turn grants it on every move in, before any
// Explore order resolves. The forecast (R-128) asks the turn's own rules (src/shared/): 10%, 5% a level
// of his Explorer as it counts (to 5), the share the items he wears as he marches add (every Traveller's Cloak by its
// effect: his items as he acts, after an Equip Items order earlier in the turn and what is handed him that phase before
// he marches, R-446), and at March 6 or more
// 2% a company he leads (those he leads as he marches in, after the earlier phases' orders and this phase's recruits and hand-overs: the Move note's
// column, as the turn counts them: R-169; its earlier phases' guesses, such as the graves a Skeletal Armies is expected
// to raise, and not the summons the Move note names as uncounted: a forecast limit); and sailing into a sea next to
// `provId` at Naval 6 leading ships (those he leads as he sails: the Move note's column too), the 5% of each coast
// beside it the voyage charts. Returns 0 if they do not move in during `upTo` phases.
/** The share of a province the items the hero `c` wears add to his march into it in the phase `p`, as the turn reads
 *  them (activeItems: put in order, then those he uses) through the items' own runner (src/shared/): his items as he
 *  acts, the forecasts' replay (an Equip Items order earlier in the turn put on or took off; a comrade who acts before
 *  him that phase hands over), on copies. */
function theShareTheItemsAHeroWearsAddToAMarchIn(c: AHeroAsTheTargetFieldsReadHim, p: number): number {
  const copies = predictedItemsAsHeActs(c.id, p).map((it) => (it ? { ...it } : it));
  const asHeMarches = { race: c.race, alignment: c.alignment, items: copies };
  normaliseEquipment(asHeMarches);
  return theExplorationTheMoversItemsAdd(theItemsAHeroUses(copies, asHeMarches));
}
// (exploreMoveGainBefore: the share one hero's own marches map, as above)
export function exploreMoveGainBefore(
  c: AHeroAsTheTargetFieldsReadHim,
  upToPhaseExclusive: number,
  provId: number | null | undefined,
): number {
  const worldMeta = currentReport?.worldMeta ?? null;
  const provinces = worldMeta?.provinces ?? [];
  const theCoast = provinces.find((p) => p.id === provId);
  let gain = 0;
  for (let p = 0; p < upToPhaseExclusive; p++) {
    const act = theValueOfTheField(`po-action-${String(c.id)}-${String(p)}`);
    // a Forced March IS a move in the engine (`_fmSlip=true; action='move'`), so it grants the same
    // move-in exploration. The projection has to count it or the forecast undershoots.
    if (act !== 'Move' && act !== 'Forced March') continue;
    const dest = predictedLocation(c.id, p + 1); // where this move LANDS them
    const from = predictedLocation(c.id, p);
    if (!dest || !from || dest.id === from.id) continue;
    if (dest.id === provId) {
      gain += theShareOfAProvinceAMarchIntoItMaps(
        Math.min(5, effSkillP(c, 'explorer')),
        theShareTheItemsAHeroWearsAddToAMarchIn(c, p),
        Number(c.skills?.['march']) >= 6,
        projectedMoveHost(c.id, p).armies.length,
      );
      continue;
    }
    // Naval 6, charting the coast: the province `provId` beside the sea he sails into
    const theSea = provinces.find((x) => x.id === dest.id);
    if (!worldMeta || !theSea || !theCoast || !aProvinceBesideTheSeaIsACoastAVoyageCharts(theCoast.terrain)) continue;
    const besideIt = KC_HEX_DIRS.some(
      (d) => theHexNextToAProvinceInADirection(theSea, d, worldMeta.cols, worldMeta.rows) === provId,
    );
    if (!besideIt) continue;
    gain += theShareAVoyageChartsOfEachCoastBesideTheSea(
      theSea.terrain,
      Number(c.skills?.['naval']) >= 6,
      // (the ships he leads as he sails, after the earlier phases' orders and this phase's recruits and hand-overs:
      // the Move note's column, as the turn counts them, R-169)
      projectedMoveHost(c.id, p).armies.some((a) => PO_SEA_TYPES.has(a.type)),
    );
  }
  return gain;
}
// The share of the province `provId` the realm's heroes map marching into it before an Explore order of the phase
// `ph` (R-446): every living hero's marches of the seasons before it, each by his own Explorer, worn items, column and
// Naval (exploreMoveGainBefore), as exploreQueuedBefore walks every hero's Explore orders. A march of the same season
// comes after the Explore: the turn has the orders that stay put act before the marches.
export function exploreMarchesInBefore(ph: number, provId: number | null | undefined): number {
  const chars: readonly (AHeroAsTheTargetFieldsReadHim | null | undefined)[] = currentReport?.characters ?? [];
  let sum = 0;
  chars.forEach((o) => {
    if (!o || o.alive === false) return;
    sum += exploreMoveGainBefore(o, ph, provId);
  });
  return sum;
}
export function exploreProjectionNote(c: AHeroAsTheTargetFieldsReadHim, ph: number): KcSafeHtml {
  const loc = predictedLocation(c.id, ph);
  const report = currentReport ?? {};
  const pd = loc ? report.provinceOrderData?.[String(loc.id)] : null;
  const wm = loc ? (report.worldMeta?.provinces ?? []).find((x) => x.id === loc.id) : null;
  const terr = loc ? theGroundTheExploreNoteReads(loc.id) : null;
  if (!loc) return kcHtml`🧭 Explores the province ${c.name} stands in.`;
  // skillsUnseenP covers a CHARMED hero too, not only an unjoined one: the real note below, computed from
  // Explorer 0, would tell the charmer exactly what the hero has not got.
  if (skillsUnseenP(c))
    return kcHtml`🧭 Explores ${loc.name}. The gain depends on an Explorer level ${c._unknownSkills ? `not known until ${String(c.name)} has joined` : `hidden from you`}.`;
  if (!terr)
    return kcHtml`🧭 Explores ${(loc.name ?? '') || 'the province'} — its ground is still unknown to you, so how much it will yield cannot be judged from here.`;
  const gain = exploreGainFor(c, terr);
  // Everything already mapped, or that WILL be mapped before this order resolves:
  // known — what this realm has charted of the province so far
  // moved — what marching in this turn adds on arrival, this hero's and every other's in the seasons before
  // queued — earlier Explore orders this turn, this hero's and every other's
  // test pd.explored, NOT pd. The old ternary keyed on whether the order-data entry existed at all,
  // so whenever it did (owned/visited/adjacent — i.e. almost always) it read pd.explored and never
  // fell through to the map's figure. Reports snapshotted before the GM portal began emitting
  // pd.explored therefore showed "0% mapped" in the orders section while the map pop-up showed the
  // truth. Keying on the value itself makes old reports fall back to worldMeta.
  const known = Math.min(100, Number(pd?.explored ?? wm?.explored) || 0);
  const moved = exploreMarchesInBefore(ph, loc.id);
  const queued = exploreQueuedBefore(c.id, ph, loc.id);
  const before = Math.min(100, known + moved + queued);
  const after = Math.min(100, before + gain);
  const priorBits: string[] = [];
  if (moved > 0) priorBits.push(`+${String(moved)}% from marching in`);
  if (queued > 0) priorBits.push(`+${String(queued)}% from earlier Explore orders this turn`);
  const prior = priorBits.length ? ` (${String(known)}% mapped now, ${priorBits.join(', ')})` : '';
  if (before >= 100)
    return kcHtml`🧭 ${loc.name} is already fully mapped${prior ? ` ${prior}` : ''} — this Explore order would add nothing.`;
  return kcHtml`🧭 ${loc.name} (${capitalise(terr)}) is <strong>${before}%</strong> mapped; this order adds about <strong>+${gain}%</strong> → <strong>${after}%</strong>${after >= 100 ? ' — fully explored' : ''}${prior}.`;
}
export function refreshExploreNotes(): void {
  const chars: readonly (AHeroAsTheTargetFieldsReadHim | null | undefined)[] = currentReport?.characters ?? [];
  chars.forEach((c) => {
    if (!c || c.alive === false) return;
    for (let p = 0; p <= 4; p++) {
      const el = document.getElementById(`po-explore-note-${String(c.id)}-${String(p)}`);
      if (el) el.innerHTML = String(exploreProjectionNote(c, p));
    }
  });
}

export function getAlreadyRecruitedThisTurn(
  charId: unknown,
  upToPhaseExclusive: number,
): Partial<Record<string, number>> {
  // The recruit cap is PER PROVINCE per unit type (the GM engine keys it `provId:type`), so this
  // tally must be keyed the same way — otherwise recruiting a type in one province wrongly zeroes
  // it out in every OTHER province this character musters in this turn. Returns counts keyed
  // `${provId}:${type}`.
  const recruited: Partial<Record<string, number>> = {};
  const savedOrders = currentGamePlayer?.orders;
  let parsedOrders: unknown = {};
  if (savedOrders) {
    try {
      const raw: unknown = typeof savedOrders === 'string' ? JSON.parse(savedOrders) : savedOrders;
      parsedOrders = thisOrElse(theField(thisOrElse(theField(raw, 'orders'), raw), String(charId)), []);
    } catch {
      // (a draft that doesn't parse counts nothing)
    }
  }
  for (let ph = 0; ph < upToPhaseExclusive; ph++) {
    // Check DOM first, fall back to saved
    const domAction = theValueOfTheField(`po-action-${String(charId)}-${String(ph)}`);
    const theSavedPhase = theField(parsedOrders, String(ph));
    const action = thisOrElse(thisOrElse(domAction, fieldIfThere(theSavedPhase, 'action')), '');
    if (action !== 'Recruit Armies') continue;
    const tgt = domAction ? getOrderTarget(charId, ph) : thisOrElse(fieldIfThere(theSavedPhase, 'target'), '');
    if (!tgt) continue;
    // The province is wherever the character stands in THIS phase (recruit happens at its
    // location).
    const loc = predictedLocation(charId, ph);
    const provKey = loc ? String(loc.id) : 'unknown' + String(ph); // keep unknown-location phases from cross-counting
    theWordsToSplit(tgt)
      .split(',')
      .forEach((sel) => {
        const s = sel.trim();
        if (s.startsWith('merc:')) return; // mercenary hire — not a native recruit, no per-turn cap
        if (s.startsWith('to:')) return; // muster-destination selector, not a unit type
        const parts = s.split('|');
        if (parts[0]) {
          const key = `${provKey}:${parts[0].trim()}`;
          recruited[key] = (recruited[key] ?? 0) + 1;
        }
      });
  }
  return recruited;
}

// Skill another of this realm's characters is practising in phase `ph` in the province `c` is
// predicted to be in that phase (mirrors the engine's co-trainer rule: same realm, same province,
// same phase). Reads the live order form, so it reflects what the player has entered so far. If
// several companions drill different skills, the most common one wins (first seen on a tie).
// ONE way to read what any character is ordered to do in any phase. The
// live form (DOM) wins; before the form exists — the very first paint — the saved draft is
// consulted, so "default to what a companion is doing" works on load as well as after a change.
// A declared global: one binding the page's files and its tests share (ui/player/globals.ts says why).
globalThis._draftOrdersSnapshot = {};
export function draftOrderAt(charId: unknown, ph: number): { action: unknown; target: unknown } {
  const actEl = document.getElementById(`po-action-${String(charId)}-${String(ph)}`);
  if (actEl) return { action: thisOrElse(theValueOfAField(actEl), ''), target: getOrderTarget(charId, ph) };
  const sv = theField(fieldIfThere(_draftOrdersSnapshot, String(charId)) ?? [], String(ph)) ?? {};
  return {
    action: thisOrElse(theField(sv, 'action'), ''),
    target: thisOrElse(theField(sv, 'target'), ''),
  };
}
export const LAIR_POWER_RANK = { Weak: 0, Moderate: 1, Powerful: 2, Legendary: 3 };
/** The skills' names, read by any skill; the tables the item fields read by any slot or tier; a mastery spell's level,
 *  read by any spell; a rumour's price, by any grade. */
const theSkillsLabels: Readonly<Partial<Record<string, string>>> = SKILL_LABELS;
const theSlotsCaps: Readonly<Partial<Record<string, number>>> = ITEM_SLOT_CAP_P;
const theSlotsLabels: Readonly<Partial<Record<string, string>>> = ITEM_SLOT_LABEL_P;
const theTiersNames: Readonly<Partial<Record<string, string>>> = ITEM_TIER_NAME_P;
const theLevelsTheMasterySpellsNeed: Readonly<Partial<Record<string, number>>> = SPELL_REQ_LEVEL;
const theSchoolsOfTheSpells: Readonly<Partial<Record<string, string>>> = SPELL_TO_SCHOOL;
const theRumoursPrices: Readonly<Partial<Record<string, number>>> = RUMOUR_COST_BY_POWER_P;
/** The lairs' ranks, read by any grade. */
const theLairsRanks: Readonly<Partial<Record<string, number>>> = LAIR_POWER_RANK;
/** The heroes the report lists, each as the code's guard reads it (`report.characters || []`). */
function theHeroesOrNone(
  report: TheReportAsTheTargetFieldsReadIt | null | undefined,
): readonly (AHeroAsTheTargetFieldsReadHim | null | undefined)[] {
  return report?.characters ?? [];
}
// the default Search Lair target is the LOWEST-power lair known in the province the character will
// stand in, skipping any lair already chosen by an earlier Search Lair order — this character's
// earlier phases, or any other of the realm's characters in any phase (same province, same lair).
export function defaultLairTarget(
  c: Pick<AHeroAsTheTargetFieldsReadHim, 'id'>,
  ph: number,
  provId: unknown,
  feats: readonly ALairTheTargetFieldsList[] | null | undefined,
): string {
  const taken = new Set<string>();
  theHeroesOrNone(currentReport).forEach((o) => {
    if (!o || o.alive === false) return;
    for (let q = 0; q < SEASONS.length; q++) {
      if (o.id === c.id && q >= ph) continue; // own later phases don't count
      const d = draftOrderAt(o.id, q);
      if (d.action !== 'Search Lair' && d.action !== 'Search Feature') continue;
      if (d.target === '') continue;
      const loc = predictedLocation(o.id, q);
      if ((loc ? loc.id : o.locationId) !== provId) continue;
      taken.add(String(d.target));
    }
  });
  const ranked = (feats ?? [])
    .filter((f) => !f.ritualSite && !f.barrow && !taken.has(String(f.idx)))
    .sort(
      (a, b) =>
        (a.ritualSite ? 9 : (theLairsRanks[String(a.monsterPower)] ?? 5)) -
          (b.ritualSite ? 9 : (theLairsRanks[String(b.monsterPower)] ?? 5)) || Number(a.idx) - Number(b.idx),
    );
  const theFirst = ranked[0];
  return theFirst ? String(theFirst.idx) : '';
}
// Research defaults to the field a companion is researching in the SAME province and phase, else
// this character's own earlier Research this turn, else any other character's Research this turn.
export function defaultResearchField(c: AHeroAsTheTargetFieldsReadHim, ph: number): unknown {
  const here = predictedLocation(c.id, ph);
  const hereId = here ? here.id : c.locationId;
  const chars = theHeroesOrNone(currentReport).filter(
    (o): o is AHeroAsTheTargetFieldsReadHim => !!o && o.alive !== false,
  );
  const counts: Partial<Record<string, number>> = {};
  let best: unknown = '',
    bestN = 0;
  chars.forEach((o) => {
    if (o.id === c.id) return;
    const d = draftOrderAt(o.id, ph);
    if (d.action !== 'Research' || !d.target) return;
    const loc = predictedLocation(o.id, ph);
    if ((loc ? loc.id : o.locationId) !== hereId) return;
    const theTopic = inWords(d.target);
    const theCount = (counts[theTopic] ?? 0) + 1;
    counts[theTopic] = theCount;
    if (theCount > bestN) {
      bestN = theCount;
      best = d.target;
    }
  });
  if (best) return best;
  for (let q = ph - 1; q >= 0; q--) {
    const d = draftOrderAt(c.id, q);
    if (d.action === 'Research' && d.target) return d.target;
  }
  for (const o of chars) {
    if (o.id === c.id) continue;
    for (let q = 0; q < SEASONS.length; q++) {
      const d = draftOrderAt(o.id, q);
      if (d.action === 'Research' && d.target) return d.target;
    }
  }
  return '';
}
// Both Practice Skill defaults go through `draftOrderAt`, as the Search Lair and Research defaults
// do. `draftOrderAt` reads the live form when there is one and falls back to `_draftOrdersSnapshot`
// (this turn's saved draft) when there is not, so the group-drill default survives a first paint,
// a reload and a reopened report.
export function practiceCompanionSkill(c: AHeroAsTheTargetFieldsReadHim, ph: number): string {
  const report = currentReport ?? {};
  const here = predictedLocation(c.id, ph);
  const hereId = here ? here.id : c.locationId;
  const counts: Partial<Record<string, number>> = {};
  let best = '',
    bestN = 0;
  theHeroesOrNone(report).forEach((o) => {
    if (!o || o.id === c.id || o.alive === false) return;
    const d = draftOrderAt(o.id, ph);
    if (d.action !== 'Practice Skill') return;
    const sk = d.target;
    if (typeof sk !== 'string' || !sk || !ALL_SKILLS.includes(sk)) return;
    const loc = predictedLocation(o.id, ph);
    if ((loc ? loc.id : o.locationId) !== hereId) return;
    const theCount = (counts[sk] ?? 0) + 1;
    counts[sk] = theCount;
    if (theCount > bestN) {
      bestN = theCount;
      best = sk;
    }
  });
  return best;
}
export function practiceOwnEarlierSkill(c: Pick<AHeroAsTheTargetFieldsReadHim, 'id'>, ph: number): string {
  for (let q = ph - 1; q >= 0; q--) {
    const d = draftOrderAt(c.id, q);
    if (d.action !== 'Practice Skill') continue;
    const sk = d.target;
    if (typeof sk === 'string' && sk && ALL_SKILLS.includes(sk)) return sk;
  }
  return '';
}
// ── THE BLOOD OFFERING'S HINT (R-133) ────
// The words under a Blood Offering's rows, and their colour: what the turn gives and raises from the companies `army`
// the hero leads that phase, marked to sacrifice (`sac`) and to empower (`ben`) by their places in the column. The
// companies are the turn's own answer (src/shared/): with a side left empty it ignores the marks, gives the first
// company it may take and raises the next; with fewer than two it may take, it makes no offering.
export function theBloodOfferingsHint(
  army: readonly ACompanyAsTheFormCarriesIt[],
  sac: readonly number[],
  ben: readonly number[],
): { words: string; colour: string } {
  const grades = theRowsNumber(theAlignmentOrdersRow('Perform Rite'), 'theBloodOfferingsGrades'); // its row's
  const offered = theCompaniesABloodOfferingGivesAndRaises(army, `S:${sac.join(',')}|E:${ben.join(',')}`, (a) => a);
  if (!offered)
    return {
      words: `⚠ No offering will be made: the rite needs two companies it can take.`,
      colour: '#b04a4a',
    };
  const names = (places: readonly number[]) =>
    places.map((i) => String(armyLabel(thereOrTheTypeError(army[i], "'unitName'"), { short: true }))).join(', ');
  const what = `sacrifice ${names(offered.given)} to empower ${names(offered.raised)} by +${String(grades)} tiers`;
  if (sac.length === 0 && ben.length === 0)
    return {
      words: `Nothing marked: the turn will ${what} (the first two companies the rite can take). Mark units to choose others.`,
      colour: '#7a4a00',
    };
  if (sac.length === 0 || ben.length === 0)
    return {
      words: `⚠ A side is left empty, so the turn ignores the marks: it will ${what} (the first two companies the rite can take).`,
      colour: '#b04a4a',
    };
  if (sac.length !== ben.length)
    return {
      words: `⚠ The sides don't match (${String(sac.length)} and ${String(ben.length)}): each sacrifice funds one empowerment, so the turn will ${what}.`,
      colour: '#b04a4a',
    };
  return { words: `✓ The turn will ${what}.`, colour: '#2d6a2d' };
}
// The Move field's directions for the hero `c` in the phase `ph` (buildTargetField's: it calls this for any order but a
// mastery order, with `action` and `target` as saved, on the report `report`): each legal direction's option, and
// whether the icy wastes bar a way north or south (the note under the field); with the provinces and the one he stands
// in, which the field reads after.
export function theMoveFieldsDirectionsFromWhereAHeroStandsInAPhase(
  c: Pick<AHeroAsTheTargetFieldsReadHim, 'id'>,
  ph: number,
  action: unknown,
  target: unknown,
  report: TheReportAsTheTargetFieldsReadIt,
) {
  // Build direction options with adjacent province names where known
  const worldMeta_ = report.worldMeta;
  const wCols = (worldMeta_?.cols ?? 0) || 20;
  const wRows = (worldMeta_?.rows ?? 0) || 10;
  const wProvs = worldMeta_?.provinces ?? [];

  // Find character's current predicted location
  const curLocObj = predictedLocation(c.id, ph);
  const curProv_ = curLocObj ? wProvs.find((p) => p.id === curLocObj.id) : null;

  // Build direction options, but ONLY for legal moves. The world wraps east-west, so W/E always
  // lead somewhere; north-south do not wrap — beyond the top and bottom rows lie the impassable icy
  // wastelands. Those off-map directions are omitted from the dropdown, and a note explains why.
  let blockedNorth = false,
    blockedSouth = false;
  // With nothing saved for this phase, open on the direction this character last moved in earlier
  // this turn instead of always North West.
  const _defaultDir = action === 'Move' && !target ? lastMoveDirOf(c.id, ph) : null;
  const dirOpts = Object.entries(DIRECTIONS)
    .map(([v, l]) => {
      let provLabel = '',
        offMap = false;
      // the place of the hex one step that way (null past the top or bottom row)
      const nidOut = curProv_ ? theHexNextToAProvinceInADirection(curProv_, v, wCols, wRows) : null;
      if (curProv_) {
        if (nidOut !== null) {
          const nbProv = wProvs.find((p) => p.id === nidOut);
          if (nbProv?.name) provLabel = ` (${nbProv.name})`;
          else if (!nbProv) offMap = true;
        } else {
          offMap = true; // beyond the north or south edge of the world
          if (v === 'NW' || v === 'NE') blockedNorth = true;
          else blockedSouth = true;
        }
      }
      if (offMap) return null; // legal moves only
      // Emit the ABSOLUTE province id (prov:<id>) rather than the compass direction, so if the
      // character is displaced earlier in the turn (retreat after a lost battle) the engine still
      // heads for the province the player actually chose, not "one hex east of wherever they ended
      // up". Legacy dir: orders still parse, so a previously-saved direction is shown as selected
      // too.
      const valOut = nidOut != null ? `prov:${String(nidOut)}` : `dir:${v}`;
      const selOut =
        target === valOut || target === 'dir:' + v ? 'selected' : !target && _defaultDir === v ? 'selected' : '';
      return kcHtml`<option value="${valOut}" ${selOut}>${l}${provLabel}</option>`;
    })
    .filter((o): o is KcSafeHtml => Boolean(o));
  return { wProvs, curProv_, blockedNorth, blockedSouth, dirOpts };
}
// The value of the option a field of `options` opens on: the one marked selected, else the first ('' for none).
function theOptionAFieldOpensOn(options: readonly (KcSafeHtml | string)[]): string {
  const markup = String(kcHtml`${options}`);
  const opens = /<option value="([^"]+)" selected>/.exec(markup) ?? /<option value="([^"]+)"/.exec(markup);
  return opens?.[1] ?? '';
}
// The place under a march's field for the line that says why the turn is expected to refuse it, filled for the province
// the field opens on (refreshMoveModeNote fills it again as the orders change).
function theRefusedMarchsNote(
  charId: unknown,
  ph: number,
  opensOn: string,
  itsWords = theNoteOfAMarchExpectedToBeTurnedBack(charId, ph, theProvinceAMarchsFieldNames(opensOn)),
): KcSafeHtml {
  return kcHtml`<div id="po-march-refused-${charId}-${ph}">${itsWords}</div>`;
}
// The place under a march's field for the "update me" line, shown once the province it sets out from has changed.
const theUpdateMeNote = (charId: unknown, ph: number): KcSafeHtml =>
  kcHtml`<div id="po-move-note-${charId}-${ph}" style="display:none;font-size:.72rem;color:#8a4a00;background:#fff3e0;border:1px solid #e0b070;border-radius:2px;padding:3px 6px;margin-top:3px"></div>`;
// The spells the Cast Spell field offers the hero `c` in the phase `ph` on the report `report` (buildTargetField's, for
// a hero whose skills the report shows): each spell's row (its spell, whether its school's limit is reached, its
// label), with the schools he practises, the casts each school allows and those the earlier phases spend, which the
// field reads after.
export function theSpellsTheCastSpellFieldOffersAHeroInAPhase(
  c: AHeroAsTheTargetFieldsReadHim | null | undefined,
  ph: number,
  report: TheReportAsTheTargetFieldsReadIt,
) {
  // Only show spells that are usable as phase orders
  const PHASE_SPELLS = theActionSpells();

  // Also include schools being practised in an earlier phase this turn. The practice may or may
  // not succeed, but the player should be able to pre-order a cast in case it does. If the
  // skill is still 0 when the phase resolves, the cast will simply fail with a clear message.
  // Each earlier Practice order on a school is assumed to succeed, so
  // the casting limit quoted (and enforced in the dropdown) is the one the hero may have reached
  // by this phase. The engine counts the limit from the level at the moment of casting, so a
  // practice that lands does raise it.
  const { practising: practisingSchools, projected: _projLvl, trained: _trainedLvl } = projectedMagicLevels(c, ph);
  // R-123: the Warlock (the minor title the report lists in his minorHeld) casts one more spell of his best school
  // a turn, read from the levels he may have trained by this phase, as the turn reads them at the cast.
  const _warlock = (c?.minorHeld ?? []).some((t) => t?.key === 'warlock');
  const _castsAllowed = (school: string) =>
    actionSpellsAHeroMayCastInASchoolEachTurn(
      { skills: { ...(c?.skills ?? {}), ..._trainedLvl } },
      school,
      // (a school the levels don't name: as `undefined`, NaN meets no level)
      Number(_projLvl[school]),
      _warlock,
    );

  // R-124: while the realm's Grand Cathedral stands (its report's kingdom says so), Bless Province costs no slot: the
  // turn never counts it among a school's casts, nor ever blocks it.
  const _cathedral = Boolean(report.kingdom?.itsGrandCathedralStands);
  // (a field's value that isn't words names no spell's row, so it costs a slot, as the rule says of a name with none)
  const _costsNoSlot = (spell: unknown) =>
    typeof spell === 'string' && theSpellCostsItsCasterNoCastingSlot(spell, _cathedral);

  // Count how many Cast Spell orders from each school already exist in earlier phases
  const schoolCastCount: Partial<Record<string, number>> = {};
  for (let prevPh = 0; prevPh < ph; prevPh++) {
    const hisId = thereOrTheTypeError(c, "'id'").id;
    const prevAction = thisOrElse(theValueOfTheField(`po-action-${String(hisId)}-${String(prevPh)}`), '');
    if (prevAction !== 'Cast Spell') continue;
    const prevSpell = getOrderTarget(hisId, prevPh);
    if (prevSpell && _costsNoSlot(prevSpell)) continue;
    const prevSchool = prevSpell ? theSchoolsOfTheSpells[inWords(prevSpell)] : null;
    if (prevSchool) schoolCastCount[prevSchool] = (schoolCastCount[prevSchool] ?? 0) + 1;
  }

  // ── THE DROPDOWN AND THE TARGET FIELD ARE DECIDED FROM ONE LIST ──
  // The <option> markup and the secondary target field (province vs character) must name the same
  // spell. The BROWSER, per the HTML spec, selects the first NON-DISABLED option, and an earlier
  // phase may have spent a school's casting limit, or a saved spell may not be offered (a level
  // lost, a mastery spell gated). So the rows are built ONCE as
  // data, the selection is resolved against them (saved spell if it is still offered and
  // castable, else the first castable one), and that single answer both marks `selected` and
  // builds the target field — so the two cannot disagree.
  const _spellRows = Object.entries(SPELLS_BY_SCHOOL)
    .filter(([school]) => effMagicLvl(c, school) >= 1 || practisingSchools.has(school))
    .flatMap(([school, list]) =>
      list
        .filter((s) => {
          const theLevelItNeeds = theLevelsTheMasterySpellsNeed[s];
          return PHASE_SPELLS.has(s) && (!theLevelItNeeds || rawMagicLvl(c, school) >= theLevelItNeeds);
        })
        .map((s) => {
          const currentLvl = effMagicLvl(c, school);
          const projLvl = _projLvl[school];
          const isPractising = practisingSchools.has(school) && currentLvl === 0;
          const limit = _castsAllowed(school);
          const used = schoolCastCount[school] ?? 0;
          const atLimit = used >= limit && !_costsNoSlot(s);
          const lvlTxt =
            projLvl !== undefined && projLvl > currentLvl
              ? `Lv${String(currentLvl)}→${String(projLvl)} if practice succeeds`
              : `Lv${String(currentLvl)}`;
          const theSchoolsName = String(theSkillsLabels[school]);
          const usedOfLimit = `${String(used)}/${String(limit)}`;
          let label: string;
          if (isPractising && !atLimit) {
            label = `${s} (${theSchoolsName} — practising, may unlock: Lv${String(projLvl)}, ${usedOfLimit} used)`;
          } else if (atLimit) {
            label = `${s} (${theSchoolsName} ${lvlTxt} — limit reached: ${usedOfLimit} this turn)`;
          } else {
            label = `${s} (${theSchoolsName} ${lvlTxt} — ${usedOfLimit} used)`;
          }
          return { spell: s, atLimit, label };
        }),
    );
  return { practisingSchools, _castsAllowed, schoolCastCount, _spellRows };
}
/** A hero's name as a target field lists him: a wandering hero's with " (wandering)" once. The turn writes it into
 *  some wanderers' names (a guard turned wanderer) and not others, so it is cut, then added. */
function aHerosNameMarkedWanderingOnce(name: string | undefined, wandering: boolean): string {
  const bare = (name ?? '').replace(/ \(wandering\)$/, '');
  return wandering ? `${bare} (wandering)` : (name ?? '');
}

/** The tick-box "Only if I won the battle before it" of a Move's field and a Forced March's (R-582). It is the order's
 *  extra choice (the mark the turn reads), sent only while it is ticked; `extra` is what the order held before. */
function theBoxOfAMarchOrderedOnlyIfWon(c: AHeroAsTheTargetFieldsReadHim, ph: number, extra: unknown): KcSafeHtml {
  return kcHtml`<label style="display:flex;align-items:center;gap:6px;padding:2px 0;margin-top:3px;font-size:.72rem;cursor:pointer" title="If ${c.name} lost the last battle fought this turn, this march is called off and ${c.name} holds the ground instead. With no battle before it, or a battle won, the march goes ahead."><input type="checkbox" id="po-extra-${c.id}-${ph}" value="${THE_MARK_OF_A_MARCH_ORDERED_ONLY_IF_WON}" ${isAMarchOrderedOnlyIfWon(inWords(extra)) ? 'checked' : ''} style="width:auto;margin:0"> Only if I won the battle before it</label>`;
}

export function buildTargetField(c: AHeroAsTheTargetFieldsReadHim, ph: number, saved: ASavedOrder): KcSafeHtml {
  const action = saved.action ?? '';
  const target = thisOrElse(saved.target, '');
  const extra = thisOrElse(saved.extra, '');
  const report = currentReport ?? {};
  const provOrderData = report.provinceOrderData ?? {};

  // ── L7/L9 MASTERY ORDERS — generic target field by declared target type ──
  const cfg = L79_ORDERS[inWords(action)];
  if (cfg) {
    // Every mastery-order branch appends hintHtml, so folding the odds in here covers them all at
    // once — Assassinate, Blockade, Grand Heist and any future one. orderChanceNote returns '' for
    // an order with no roll behind it, so the deterministic masteries are unaffected.
    const hintHtml = kcHtml`<div style="font-size:.68rem;color:var(--stone);margin-top:2px">${action === 'Grand Design' ? gdHintFor(report) : cfg.hint}</div>${orderChanceNote(c, action, ph)}`;
    if (cfg.target === 'none') {
      return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="${action} — no target needed" readonly>${hintHtml}`;
    }
    if (cfg.target === 'province') {
      const wmProvs = report.worldMeta?.provinces ?? [];
      if (cfg.provKind === 'move_adjacent') {
        const curLoc = predictedLocation(c.id, ph);
        const curId = curLoc ? curLoc.id : c.locationId;
        const curP = wmProvs.find((p) => p.id === curId);
        const candIds = curP?.neighbors ?? [];
        const opts = candIds
          .map((pid) => {
            const p = wmProvs.find((x) => x.id === pid);
            if (!p) return '';
            return kcHtml`<option value="${pid}" ${isTheSavedChoice(target, pid) ? 'selected' : ''}>${(p.name ?? '') || 'Unknown province (' + ((provDirectionLabel(curId, pid, wmProvs, report.worldMeta?.cols) ?? '') || '?') + ')'}${p.ownerName ? ` — ${p.ownerName}` : ''}</option>`;
          })
          .filter(Boolean);
        return opts.length
          ? kcHtml`<select id="po-target-${c.id}-${ph}" onchange="onMoveEdited(${kcArg(String(c.id))},${kcArg(ph)})">${opts}</select>${theBoxOfAMarchOrderedOnlyIfWon(c, ph, extra)}${theRefusedMarchsNote(c.id, ph, theOptionAFieldOpensOn(opts))}${theUpdateMeNote(c.id, ph)}${hintHtml}`
          : kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="No adjacent province to march into" disabled>${hintHtml}`;
      }
      if (cfg.provKind === 'sea_adjacent') {
        const curLoc = predictedLocation(c.id, ph);
        const curId = curLoc ? curLoc.id : c.locationId;
        const curP = wmProvs.find((p) => p.id === curId);
        const candIds = [curId, ...(curP?.neighbors ?? [])];
        const opts = candIds
          .map((pid) => {
            const p = wmProvs.find((x) => x.id === pid);
            if (p?.terrain !== 'sea') return '';
            return kcHtml`<option value="${pid}" ${isTheSavedChoice(target, pid) ? 'selected' : ''}>${(p.name ?? '') || 'Sea (' + String(pid) + ')'}${pid === curId ? ' (here)' : ''}</option>`;
          })
          .filter(Boolean);
        return opts.length
          ? kcHtml`<select id="po-target-${c.id}-${ph}">${opts}</select>${hintHtml}`
          : kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="No sea province here or adjacent to seal" disabled>${hintHtml}`;
      }
      const seen = wmProvs.filter(
        (p) => p.name && p.terrain && p.terrain !== 'sea' && p.owner != null && p.owner !== c.player,
      );
      const opts = seen.map(
        (p) =>
          kcHtml`<option value="${p.id}" ${isTheSavedChoice(target, p.id) ? 'selected' : ''}>${p.name}${p.ownerName ? ` — ${p.ownerName}` : ''}</option>`,
      );
      return opts.length
        ? kcHtml`<select id="po-target-${c.id}-${ph}">${opts}</select>${hintHtml}`
        : kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="No enemy province in view to strike" disabled>${hintHtml}`;
    }
    // ── 'here_or_adjacent' — this province or one bordering it (Chart the Unknown). ──
    if (cfg.target === 'here_or_adjacent') {
      const here = predictedLocation(c.id, ph)?.id ?? c.locationId;
      const wm = report.worldMeta?.provinces ?? [];
      const hp = wm.find((p) => p.id === here);
      const ids = [here, ...(hp?.neighbors ?? [])];
      const opts = ids.map((pid) => {
        const p = wm.find((x) => x.id === pid);
        const nm =
          (p?.name ?? '') ||
          (pid === here
            ? 'this province'
            : `Unknown province (${(provDirectionLabel(here, pid, wm, report.worldMeta?.cols) ?? '') || '?'})`);
        const sel = String(target) === String(pid) || (!target && pid === here) ? 'selected' : '';
        return kcHtml`<option value="${pid}" ${sel}>${nm}${pid === here ? ' (here)' : ''}${p?.explored != null ? ` — ${String(Math.min(100, p.explored))}% mapped` : ''}</option>`;
      });
      return kcHtml`<select id="po-target-${c.id}-${ph}">${opts}</select>${hintHtml}`;
    }
    // ── 'lair_tier' — name a class of lair (Discover Lost Ruin). ──
    if (cfg.target === 'lair_tier') {
      const TIERS = [
        ['Weak', 'Weak lairs'],
        ['Moderate', 'Moderate lairs'],
        ['Powerful', 'Powerful lairs'],
        ['Legendary', 'Legendary lairs'],
        ['Ritual', 'Ritual sites'],
        ['Barrow', 'Barrows'],
      ];
      const opts = TIERS.map(
        ([v, lbl]) =>
          kcHtml`<option value="${v}" ${target === v || (!target && v === 'Weak') ? 'selected' : ''}>${lbl}</option>`,
      );
      return kcHtml`<select id="po-target-${c.id}-${ph}">${opts}</select>${hintHtml}`;
    }
    // ── 'here' — the order acts on the province this character stands in (Grand Heist). No target
    // is chosen; the field simply reports whether this ground can be robbed and why.
    if (cfg.target === 'here') {
      const here = predictedLocation(c.id, ph)?.id ?? c.locationId;
      const wm = report.worldMeta?.provinces ?? [];
      const hp = wm.find((p) => p.id === here);
      const atWar = (pi: unknown) =>
        (report.diplomacy?.known ?? []).some((k) => k.index === pi && k.relation === 'enemy');
      const owner = hp ? hp.owner : null;
      const rich = !!hp && (hp.wealth === 'Rich' || (hp.tax != null && hp.tax >= 7));
      const home = Boolean(hp?.isHomeCapitalOfOwner);
      const no = (why: string) =>
        kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="${why}" disabled>${hintHtml}`;
      // (no province here has no owner: the same answer)
      if (!hp || owner == null || owner === c.player)
        return no('A Grand Heist needs enemy ground — this province is not held by a rival realm');
      if (!atWar(owner))
        return no(`You are not at war with ${(hp.ownerName ?? '') || 'this realm'} — declare war first`);
      if (!rich && !home)
        return no(
          `${(hp.name ?? '') || 'This province'} is not worth robbing — a heist needs their capital or rich country (tax 7+)`,
        );
      return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="${hp.name} — ${(hp.ownerName ?? '') || 'the enemy realm'}" readonly>
        <div style="font-size:.68rem;color:var(--stone);margin-top:2px">🏦 You will crack the vaults of <strong>${hp.name}</strong> — ${home ? `${(hp.ownerName ?? '') || 'the enemy'}'s home capital` : 'rich country'}.</div>${hintHtml}`;
    }
    if (cfg.target === 'character') {
      const here = predictedLocation(c.id, ph)?.id ?? c.locationId;
      const foes = theHeroesSeenWhomAnOrderMayStillName(report.visibleChars, c.id, ph).filter(
        (x) => x.locationId === here && (x.player === null || x.player !== c.player),
      );
      const opts = foes.map(
        (x) =>
          kcHtml`<option value="${x.id}"${realmOptStyleP(x.player, report)} ${isTheSavedChoice(target, x.id) ? 'selected' : ''}>${aHerosNameMarkedWanderingOnce(x.name, x.player === null)}${x.isKing ? ' 👑' : ''}${x.player === null ? '' : ` ⚔ (${String(realmNameP(x.player, report))})`} —${(x.locationName ?? '') || '?'}</option>`,
      );
      return opts.length
        ? kcHtml`<select id="po-target-${c.id}-${ph}">${opts}</select>${hintHtml}`
        : kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="No enemy hero in your province this phase" disabled>${hintHtml}`;
    }
  }

  const { wProvs, curProv_, blockedNorth, blockedSouth, dirOpts } = theMoveFieldsDirectionsFromWhereAHeroStandsInAPhase(
    c,
    ph,
    action,
    target,
    report,
  );
  // the character's OWN province is offered as a move target too. Orders are written before the
  // turn resolves, so a character can be displaced mid-turn — thrown back by a lost battle, routed
  // by Terror — and land somewhere the player never chose. Naming the province they expected to be
  // standing in lets a later phase march straight back into it. If they were NOT displaced the
  // engine simply logs "already in X — the move order is moot" and spends no movement, so it is
  // safe either way.
  const stayOpt = curProv_
    ? kcHtml`<option value="prov:${curProv_.id}" ${target === `prov:${String(curProv_.id)}` ? 'selected' : ''}>Stay in ${(curProv_.name ?? '') || 'this province'} (return here if displaced)</option>`
    : '';

  switch (action) {
    // ── MOVE ──
    case 'Move': {
      const edgeNote =
        blockedNorth || blockedSouth
          ? kcHtml`<div style="font-size:.72rem;color:var(--stone);margin-top:3px">\u2744 The impassable icy wastelands to the ${blockedNorth && blockedSouth ? 'north and south' : blockedNorth ? 'north' : 'south'} bar any further movement in that direction — the world does not extend beyond them.</div>`
          : '';
      // editing THIS move changes where the character stands for every later phase, so onMoveEdited
      // re-renders the character's later Move orders (their direction labels update relative to the
      // new path) and flags each with an "update me" note to re-check.
      // ── MOVE ANALYSIS ── the notice under the dropdown says whether this
      // is a land march, a voyage or a flight, and warns when the column is being sent to sea with
      // too little lift. Built here for whichever option opens selected, and recomputed by
      // refreshMoveModeNote whenever the player changes it.
      const _initSel = theOptionAFieldOpensOn([...dirOpts, stayOpt]);
      const _initDest = (() => {
        if (!_initSel.startsWith('prov:')) return null;
        const id = parseInt(_initSel.slice(5));
        return isNaN(id) ? null : (wProvs.find((p) => p.id === id) ?? null);
      })();
      // (one notice: where the turn is expected to refuse the move, the note of that stands alone)
      const refusal = theNoteOfAMarchExpectedToBeTurnedBack(c.id, ph, theProvinceAMarchsFieldNames(_initSel));
      return kcHtml`<select id="po-target-${c.id}-${ph}" onchange="onMoveEdited(${kcArg(String(c.id))},${kcArg(ph)})">${dirOpts}${stayOpt}</select>${edgeNote}
        ${theBoxOfAMarchOrderedOnlyIfWon(c, ph, extra)}
        ${theRefusedMarchsNote(c.id, ph, _initSel, refusal)}
        <div id="po-move-mode-${c.id}-${ph}">${refusal ? '' : theMoveModeNoteToward(c, _initDest, ph)}</div>
        ${theUpdateMeNote(c.id, ph)}`;
    }

    // ── EVIL: NIGHT ATTACK (R-314) ── the king's host marches by night into a neighbouring province, as a Move
    case 'Night Attack': {
      const theOrder = ALIGNMENT_ABILITIES['night-attack'];
      if (!aRealmOfThisCreedMayGiveTheAlignmentOrder(theOrder, theAlignmentARealmReadsAs(report.kingdom?.alignment)))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the king of an ${theOrder.alignment} realm strikes by night" disabled>`;
      if (!aHeroMayGiveTheAlignmentOrderAsKingOrNot(theOrder, c.isKing))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the KING leads a ${theOrder.name}" disabled>`;
      return kcHtml`<select id="po-target-${c.id}-${ph}" onchange="onMoveEdited(${kcArg(String(c.id))},${kcArg(ph)})">${dirOpts}</select>${theRefusedMarchsNote(c.id, ph, theOptionAFieldOpensOn(dirOpts))}${theUpdateMeNote(c.id, ph)}
        <div style="font-size:.68rem;color:var(--stone);margin-top:2px">🌙 Your king leads his host into the province next door by night: its defenders loose no volley before the battle, no host on watch rides out to them, and their commander's Tactical counts for less in the dark. Once a turn.</div>`;
    }

    // ── UNDEAD: BLIGHT THE LAND (R-338) ── the turn's checks on the report's facts where the hero will stand, and
    // the treasury as the turn begins (the form can't know what the phases before change: a forecast limit, R-134)
    case 'Blight the Land': {
      const theOrder = ALIGNMENT_ABILITIES['blight-the-land'];
      if (!aRealmOfThisCreedMayGiveTheAlignmentOrder(theOrder, theAlignmentARealmReadsAs(report.kingdom?.alignment)))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the heroes of an ${theOrder.alignment} realm blight the land" disabled>`;
      const loc = predictedLocation(c.id, ph);
      const curP = loc ? (report.worldMeta?.provinces ?? []).find((p) => p.id === loc.id) : null;
      // the turn checks who holds the province only when the order resolves (batch 2026-12-26, item 7): of a province
      // not his realm's yet, the field gives what would refuse the order even then, and that a refusal spends no gold
      const itIsHisRealmsNow = curP?.tier === 'owned';
      const theAnswer = curP
        ? whyAHeroMayNotBlightAProvince({
            itIsHisRealms: true,
            isItACapital: () => !!curP.isAFoundingCapital,
            isItSea: () => curP.terrain === 'sea',
            isItBlightedAlready: () => !!curP.blighted,
            theTreasury: () => report.kingdom?.gold ?? Infinity,
          })
        : null;
      const thePrice = theOrder.theNumbers.thePrice.value;
      const theName = loc?.name ?? 'his province';
      // of a province not his realm's yet, the turn's first answer comes first (it refuses the order unless his realm
      // holds the province by then), and what would refuse it even then follows
      const notYetAndEvenThen = (theReason: string) =>
        itIsHisRealmsNow
          ? `⚠ ${theReason}`
          : `⚠ ${theName} is not yours yet: the order is refused, and no gold is spent, unless your realm holds it when the order resolves. Even then: ${theReason}`;
      const theForecast =
        theAnswer === null
          ? '⚠ Province unknown this phase.'
          : theAnswer.refused === 'it is a capital'
            ? notYetAndEvenThen(`${theName} is a capital, and a capital is never blighted.`)
            : theAnswer.refused === 'it is the sea'
              ? notYetAndEvenThen(`${theName} is open sea, and the sea is never blighted.`)
              : theAnswer.refused === 'it is blighted already'
                ? notYetAndEvenThen(`${theName} is blighted already.`)
                : theAnswer.refused === 'the treasury cannot pay'
                  ? notYetAndEvenThen(`The treasury cannot pay ${String(thePrice)}g.`)
                  : itIsHisRealmsNow
                    ? `Blights ${theName} for good, for ${String(thePrice)}g.`
                    : `${theName} is not yours yet. If your realm holds it when this order resolves, it is blighted for good, for ${String(thePrice)}g; if not, the order is refused and no gold is spent.`;
      return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="${theForecast}" readonly>
        <div style="font-size:.68rem;color:var(--stone);margin-top:2px">💀 Blights the province ${c.name} stands in, for good, for ${String(thePrice)}g: it pays ${String(theOrder.theNumbers.theTaxOfBlightedLand.value)} tax to whoever holds it, raises no living companies, and can never be made holy. Any hero of yours, the king too; any land province you hold, a people's or the wild's, never the sea or a capital.</div>`;
    }

    // ── DRUIDIC: HIDDEN PATHS (R-361, R-362) ── the king's host is hidden in forest and jungle from the sight of
    // a realm's border and from the watch-fires, until the next turn's orders; free, once a turn
    case 'Hidden Paths': {
      const theOrder = ALIGNMENT_ABILITIES['hidden-paths'];
      if (!aRealmOfThisCreedMayGiveTheAlignmentOrder(theOrder, theAlignmentARealmReadsAs(report.kingdom?.alignment)))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the king of a ${theOrder.alignment} realm walks the hidden paths" disabled>`;
      if (!aHeroMayGiveTheAlignmentOrderAsKingOrNot(theOrder, c.isKing))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the KING walks the hidden paths" disabled>`;
      return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Your host is hidden in forest and jungle until the next turn's orders." readonly>
        <div style="font-size:.68rem;color:var(--stone);margin-top:2px">🌿 Until the next turn's orders, whenever your king's host stands in forest or jungle, no realm sees it from its border or by its watch-fires. A realm still sees it in a province it holds, beside its own hero, or by a spell. Free; once a turn.</div>`;
    }

    // ── PAGAN: CALL THE MIST (R-382, R-383) ── every host and garrison at and beside the ritual sites sacred to the realm is
    // hidden from realms not its allies, and their Defend doesn't ride out there, to the turn's end; free, once a turn
    case 'Call the Mist': {
      const theOrder = ALIGNMENT_ABILITIES['call-the-mist'];
      if (!aRealmOfThisCreedMayGiveTheAlignmentOrder(theOrder, theAlignmentARealmReadsAs(report.kingdom?.alignment)))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the king of a ${theOrder.alignment} realm calls the mist" disabled>`;
      if (!aHeroMayGiveTheAlignmentOrderAsKingOrNot(theOrder, c.isKing))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the KING calls the mist" disabled>`;
      return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="A mist lies over the ritual sites sacred to your realm's gods until the turn's end." readonly>
        <div style="font-size:.68rem;color:var(--stone);margin-top:2px">\u{1F32B} From this order to the turn's end, a mist lies over each woken ritual site sacred to your realm's gods, whoever holds it, and the provinces beside it. Every hero, host and garrison there is hidden from realms that are not your allies, even from a hero or a Spy of theirs there and from the sight their allies share, though Clairvoyance still sees through and each still sees its own land; and their Defend does not ride out there. Free; once a turn.</div>`;
    }

    // ── NEUTRAL: TRADE PACT (R-398) ── no target: the province he will stand in; the forecast is the turn's checks
    // on the report's facts there, and the treasury as the turn begins (the form can't know what the phases before
    // change: a forecast limit, R-134)
    case 'Trade Pact': {
      const theOrder = ALIGNMENT_ABILITIES['trade-pact'];
      const theCreed = theAlignmentARealmReadsAs(report.kingdom?.alignment);
      if (!aRealmOfThisCreedMayGiveTheAlignmentOrder(theOrder, theCreed))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the heroes of a ${theOrder.alignment} realm make a ${theOrder.name}" disabled>`;
      const loc = predictedLocation(c.id, ph);
      const pdT = loc ? provOrderData[String(loc.id)] : null;
      const theAnswer = pdT
        ? whyAHeroMayNotMakeATradePact({
            theOwner: pdT.owner ?? null,
            hisRealm: report.playerIndex ?? -1,
            itIsSea: pdT.terrain === 'sea',
            theRace: pdT.race,
            theTax: Number(pdT.tax) || 0,
            isItAHomeProvince: () => !!pdT.isAFoundingCapital,
            // the form can't see every company there: the turn checks it, and the words below say so
            doTheHoldersCompaniesStandThere: () => false,
            theTreasury: () => report.kingdom?.gold ?? Infinity,
          })
        : null;
      const theName = loc?.name ?? 'his province';
      const theForecast =
        theAnswer === null
          ? '⚠ Province unknown this phase.'
          : theAnswer.refused === 'it is his own realm’s'
            ? `⚠ ${theName} is yours already.`
            : theAnswer.refused === 'its people are not humanoid'
              ? `⚠ The people of ${theName} are not Human, Elven, Dwarven or Orcish.`
              : theAnswer.refused === 'it is a home province'
                ? `⚠ ${theName} is a realm's home province.`
                : theAnswer.refused === 'a battle there is unresolved'
                  ? `⚠ A battle in ${theName} is not yet decided.`
                  : theAnswer.refused === 'its holder’s companies stand there'
                    ? `⚠ The companies of the realm that holds ${theName} stand there.`
                    : theAnswer.refused === 'the treasury cannot pay'
                      ? `⚠ The treasury cannot pay ${String(theAnswer.thePrice)}g.`
                      : `${theName} becomes yours for ${String(theAnswer.thePrice)}g, with no battle${theAnswer.theHoldersShare > 0 ? ` (its holder gets ${String(theAnswer.theHoldersShare)}g), unless that realm's companies stand there` : ''}.`;
      return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="The province ${c.name} stands in" readonly>
        <div style="font-size:.68rem;color:var(--forest);margin-top:2px">${theForecast}</div>
        <div style="font-size:.68rem;color:var(--stone);margin-top:2px">⚖ ${c.name} buys the province he stands in, if its people are Human, Elven, Dwarven or Orcish, for ${String(theOrder.theNumbers.thePriceOfAPointOfTaxOfUnclaimedLand.value)}g for each point of its tax, or ${String(theOrder.theNumbers.thePriceOfAPointOfTaxOfHeldLand.value)}g if another realm holds it (that realm gets ${aShareInWords(theOrder.theNumbers.theShareTheHolderGets.value)}, and none of its companies may stand there; never a realm's home province; an ally's too, and no war starts). No battle: a chieftain wanders there, and his companies become mercenary bands there. Any hero of yours, the king too.</div>`;
    }

    // ── DRUIDIC: GROW THE WILD (R-363, R-364) ── the player picks forest or jungle (the target); the forecast is
    // the turn's checks on the report's facts where the hero will stand, and the treasury as the turn begins (the form
    // can't know what the phases before change: a forecast limit, R-134)
    case 'Grow the Wild': {
      const theOrder = ALIGNMENT_ABILITIES['grow-the-wild'];
      const theCreed = theAlignmentARealmReadsAs(report.kingdom?.alignment);
      if (!aRealmOfThisCreedMayGiveTheAlignmentOrder(theOrder, theCreed))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the heroes of a ${theOrder.alignment} realm grow the wild" disabled>`;
      const loc = predictedLocation(c.id, ph);
      const pdG = loc ? provOrderData[String(loc.id)] : null;
      const theGround = THE_GROUNDS_THE_WILD_GROWS.find((g) => g === target) ?? 'forest';
      const theAnswer = pdG
        ? whyAHeroMayNotGrowTheWild({
            whatTheOrderNames: theGround,
            itIsHisRealms: pdG.owner != null && pdG.owner === c.player,
            theGroundBeneath: () => pdG.terrain ?? '',
            theDruidHeCounts: () => masteryLvlP(c, 'druid', theCreed),
            theTreasury: () => report.kingdom?.gold ?? Infinity,
          })
        : null;
      const thePrice = theOrder.theNumbers.thePrice.value;
      const theName = loc?.name ?? 'his province';
      const theForecast =
        theAnswer === null
          ? '⚠ Province unknown this phase.'
          : theAnswer.refused === 'it is not a province of his realm'
            ? `⚠ ${theName} is not yours this phase — the wild grows only on land you hold.`
            : theAnswer.refused === 'it is not plains or desert'
              ? `⚠ ${theName} is not plains or desert.`
              : theAnswer.refused === 'he lacks the Druid'
                ? `⚠ ${c.name ?? 'He'} needs Druid ${String(theAnswer.theLeastDruid)} or more, as it counts.`
                : theAnswer.refused === 'the treasury cannot pay'
                  ? `⚠ The treasury cannot pay ${String(thePrice)}g.`
                  : theAnswer.refused === null
                    ? `${theName} becomes ${theGround} for good, for ${String(thePrice)}g.`
                    : '';
      return kcHtml`<select id="po-target-${c.id}-${ph}">
          ${THE_GROUNDS_THE_WILD_GROWS.map((g) => kcHtml`<option value="${g}" ${theGround === g ? 'selected' : ''}>${g}</option>`)}
        </select>
        <div style="font-size:.68rem;color:var(--forest);margin-top:2px">${theForecast}</div>
        <div style="font-size:.68rem;color:var(--stone);margin-top:2px">🌿 The plains or desert province ${c.name} stands in, which you hold, becomes forest or jungle, as you choose, for good, for ${String(thePrice)}g. Any hero of yours with Druid ${String(theOrder.theNumbers.theLeastDruid.value)} or more, the king too. Only the ground changes.</div>`;
    }

    // ── UNDEAD: BIND THE BONES (R-327) ── the skeletal companies with the king rise a tier each, strongest first
    // while the gold lasts; the forecast reads the companies the report shows where he stands, as the turn begins (the
    // form can't know what the phases before change: a forecast limit, R-134)
    case 'Bind the Bones': {
      const theOrder = ALIGNMENT_ABILITIES['bind-the-bones'];
      if (!aRealmOfThisCreedMayGiveTheAlignmentOrder(theOrder, theAlignmentARealmReadsAs(report.kingdom?.alignment)))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the king of an ${theOrder.alignment} realm binds the bones" disabled>`;
      if (!aHeroMayGiveTheAlignmentOrderAsKingOrNot(theOrder, c.isKing))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the KING binds the bones" disabled>`;
      const loc = predictedLocation(c.id, ph);
      const pdB = loc ? provOrderData[String(loc.id)] : null;
      const theOthers = (report.characters ?? []).filter(
        (x) => x.id !== c.id && x.player === c.player && loc != null && predictedLocation(x.id, ph)?.id === loc.id,
      );
      const theCompanies = [
        ...(c.armies ?? []),
        ...(pdB?.owner != null && pdB.owner === c.player ? (pdB.garrisonArmies ?? []) : []),
        ...theOthers.flatMap((x) => x.armies ?? []),
      ].map((a) => ({ type: a.type, quality: a.quality ?? 'Average', isItSkeletal: !!a.skeletal }));
      const theAnswer = theCompaniesBindTheBonesRaises(theCompanies, report.kingdom?.gold ?? 0);
      const thePrice = theOrder.theNumbers.thePriceOfACompany.value;
      const theForecast =
        theAnswer.thoseThatMayRise === 0
          ? `⚠ No skeletal company with him in ${loc?.name ?? 'his province'} can rise: the order would be refused.`
          : theAnswer.theRising.length === 0
            ? `⚠ The treasury cannot pay ${String(thePrice)}g for even one company.`
            : `${String(theAnswer.theRising.length)} of ${String(theAnswer.thoseThatMayRise)} skeletal companies rise a tier, for ${String(theAnswer.thePrice)}g.`;
      return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="${theForecast}" readonly>
        <div style="font-size:.68rem;color:var(--stone);margin-top:2px">💀 Each skeletal company with your king (his host, your garrison there, your other heroes' hosts there) rises one quality tier, up to ${theOrder.theNumbers.theHighestTier.value}, for ${String(thePrice)}g a company; the strongest first while the gold lasts. Refused, and not spent, when none can rise. Once a turn.</div>`;
    }

    // ── EXPLORE ── show how much of the province this order will map: the projection
    // also counts every EARLIER Explore order in the same
    // province — this hero's own earlier phases and other heroes' orders — so the "→ after" figure is
    // the province's exploration once this order resolves. Recomputed live by
    // refreshExploreNotes().
    case 'Explore': {
      return kcHtml`<input type="hidden" id="po-target-${c.id}-${ph}" value="">
        <div id="po-explore-note-${c.id}-${ph}" style="font-size:.72rem;color:var(--forest)">${exploreProjectionNote(c, ph)}</div>
        <div style="font-size:.68rem;color:var(--stone);margin-top:2px">Higher Explorer skill and better terrain reveal more each time; lairs surface as the map fills.</div>`;
    }

    // ── SPY / REST ──
    case 'Spy': {
      // spy on the PROVINCE (target '') or on a non-own CHARACTER you can see standing
      // in the same province (target 'char:<id>').
      const here = predictedLocation(c.id, ph);
      const hereId = here ? here.id : c.locationId;
      const foes = theHeroesSeenWhomAnOrderMayStillName(report.visibleChars, c.id, ph).filter(
        (x) => x.id !== c.id && x.locationId === hereId && (x.player === null || x.player !== c.player),
      );
      const spyLvl = effSkillP(c, 'spy');
      // R-167: the turn's figure, with the realm's spying discoveries that reach the province where he will spy (its
      // ground and its coast, as the report's map shows them; no spying discovery is scoped to a home)
      const wmSpy = report.worldMeta?.provinces ?? [];
      const whereHeSpies = wmSpy.find((p) => p.id === hereId);
      const theGroundsBesideIt = (whereHeSpies?.neighbors ?? []).map((id) => wmSpy.find((p) => p.id === id)?.terrain);
      const theChanceIfItsCoastIs = (coastal: boolean) => {
        const theShares = theSharesARealmsDiscoveriesAddToASpyOnAHero(report.discoveries, {
          theGround: whereHeSpies?.terrain,
          isItCoastal: () => coastal,
          isItTheRealmsHome: () => false,
        });
        return {
          pct: theChanceASpyReadsAHeroBesideHim(spyLvl, theShares.toASpysChance, theShares.toSpyingOnAHero),
          theDiscoveriesAdd: theShares.toASpysChance + theShares.toSpyingOnAHero > 0,
        };
      };
      // A neighbour the realm never saw has no ground on the map, so the form can't tell whether the province is on
      // the coast: where the coast would raise the figure, the field says "at least" the lower one (the maintainer's
      // answer of 22 December 2026; R-167 keeps the coast off the report)
      const onTheCoast = isAProvinceOnTheCoast(whereHeSpies?.terrain, theGroundsBesideIt);
      const theCoastIsUnknown =
        !onTheCoast && whereHeSpies?.terrain !== 'sea' && (!whereHeSpies || theGroundsBesideIt.some((t) => t == null));
      const { pct: charPct, theDiscoveriesAdd } = theChanceIfItsCoastIs(onTheCoast);
      const atLeast = theCoastIsUnknown && theChanceIfItsCoastIs(true).pct > charPct;
      // These option labels quote 25% +10% per Spy level, so a hired hero's card would read "~25%" and
      // give away that he has no Spy training. Drop the figure until he has joined; the note below carries
      // the formula.
      const _spHide = skillsUnseenP(c);
      // R-167: a Master Spy or the Crystal Orb makes a Spy on a hero certain, as on a province (the report's own figure)
      const _spSure = whatMakesHisSpyCertain(c);
      const opts = foes.map(
        (x) =>
          kcHtml`<option value="char:${x.id}"${realmOptStyleP(x.player, report)} ${target === `char:${String(x.id)}` ? 'selected' : ''}>Spy on ${aHerosNameMarkedWanderingOnce(x.name, x.isWandering === true)}${x.isKing ? ' 👑 (king)' : ''}${x.isWandering ? '' : x.player != null ? ` ⚔ (${String(realmNameP(x.player, report))})` : ''}${_spHide ? ' — learns their skills, items and army' : _spSure ? ' — certain to learn their skills, items and army' : ` — ${atLeast ? 'at least ' : '~'}${String(charPct)}% to learn their skills, items and army`}</option>`,
      );
      return kcHtml`<select id="po-target-${c.id}-${ph}" onchange="rebuildTargetWrap(${kcArg(String(c.id))},${kcArg(ph)})"><option value="" ${!target ? 'selected' : ''}>Spy on the province (${here ? here.name : 'here'})</option>${opts}</select>
        ${
          _spHide
            ? kcHtml`<div style="font-size:.72rem;color:var(--stone);margin-top:3px">Success: 25% +10% per Spy level — ${unseenSuffixP(c)}.</div>`
            : inWords(thisOrElse(target, '')).startsWith('char:')
              ? kcHtml`<div style="font-size:.72rem;color:var(--stone);margin-top:3px">${_spSure ? kcHtml`Success is <strong>certain</strong> — ${_spSure} never fails` : kcHtml`Success: ${atLeast ? 'at least ' : ''}<strong>${charPct}%</strong> (25% +10% per Spy level${theDiscoveriesAdd ? `, and your realm's spying discoveries here` : ''})`} — reveals every skill level, magic item and army unit. Win or lose, you may be <strong>caught</strong>: 20% +10% per level of their Spy, −10% per level of yours, +15% in their realm's land, −15% in yours. A caught spy is brought to a personal fight unless the target's Encounter Plan is set to Refuse — put <strong>Flee</strong> at the head of your plan if you would rather not fight.</div>`
              : orderChanceNote(c, 'Spy', ph)
        }`;
    }
    case 'Rest':
      return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="(acts in current province)" disabled>`;

    // ── DEFEND (AK [3.15]) ── A general on Defend keeps watch for the REST of the turn over the
    // province he stands in and the provinces of his realm adjacent to it, reacting to enemy
    // incursions — a column marching in, or a host raised/summoned/seized inside one.
    case 'Defend': {
      if ((c.armies ?? []).length === 0) {
        return kcHtml`<input type="hidden" id="po-target-${c.id}-${ph}" value="">
          <div style="font-size:.72rem;color:var(--forest)">🗡 Lies in wait around ${curProv_ ? curProv_.name : 'the province they stand in'} and its neighbours.</div>
          <div style="font-size:.7rem;color:var(--stone);margin-top:3px">With no column at their back they cannot bar a road, but they will try to <em>ambush</em> any enemy character who marches into their province or one adjacent — springing a personal battle. Their <strong>Spy</strong> skill decides the odds of catching them (harder against a commander leading an army). A crowned king cannot be ambushed this way unless the ambusher is also a king. Done once an ambush is sprung (a Defend order in a later season sets a new watch); cancelled by a later Move or Encounter order.</div>`;
      }
      // Defend takes no target — it always guards the province the character stands in.
      // The engine reads no target for Defend; a hidden field keeps the order shape consistent.
      // Shield of the Realm (R-264): the reach of a host whose realm's creed lengthens the ride-out, from its row
      const theCreed = theAlignmentARealmReadsAs(report.kingdom?.alignment);
      const theReach = theProvincesAHostOnDefendRidesOutAcrossByItsCreed(theCreed);
      // R-277: a Good realm's host answers its ally's land as its own
      const ofYours = doesAHostOnDefendOfThisCreedAnswerItsAllysLand(theCreed)
        ? 'of yours or of your ally'
        : 'of yours';
      const theLongerRideOut =
        theReach === null
          ? ''
          : kcHtml` Your realm's host also answers an enemy army marching into a province ${ofYours}, or raised or summoned inside one, as far as <strong>${theReach}</strong> provinces away: a march of a movement point a province, never through a province where an enemy host stands.`;
      return kcHtml`<input type="hidden" id="po-target-${c.id}-${ph}" value="">
        <div style="font-size:.72rem;color:var(--forest)">🛡 Guards ${curProv_ ? curProv_.name : 'the province they stand in'} and its neighbours.</div>
        <div style="font-size:.7rem;color:var(--stone);margin-top:3px">Keeps watch for the rest of the turn, starting this phase. If an enemy army marches into a neighbouring province <em>${ofYours}</em> — or an enemy hero <strong>raises, summons or seizes troops</strong> inside one — they march there at once (1 movement point) and are in the line <em>before</em> the enemy can take it, fighting as the <strong>defender</strong> with the garrison at their side, however strong the foe.${theLongerRideOut} A column with ships or sea-beasts in it can only answer by sea — it never rides overland from one land province to another. One ride-out per phase; if their own province is attacked they hold it instead. The watch then carries on from wherever they stand — until it brings them to a battle: win or lose, the Defend order is then done, and only a Defend order in a <em>later</em> season sets a new watch. Also ended by a later Move or Encounter order.</div>
        <div style="font-size:.7rem;color:var(--stone);margin-top:3px">They ride out only <em>after</em> every non-moving order of the phase has resolved — so a spell cast on them, a column handed over or an item passed to them <strong>in the same phase</strong> reaches them first, and they still arrive before any invader marches in. Only support ordered for a phase <em>after</em> they have gone misses them: a spell on them is then never worked (no casting slot lost), a transfer is refused with the troops kept, and a Send Item follows by courier.</div>`;
    }

    // ── PURSUE (AK [3.16]) ── ── ENCOUNTER CHARACTER ──
    case 'Encounter Character': {
      // Target any enemy character you can SEE — one standing in a province you own, a province
      // where you have a character, or a province you spied. Your hero then CHASES them wherever
      // they go and forces the meeting when he catches them (report.encounterTargets carries
      // exactly these). only a king may run down an enemy king, so a common hero never sees enemy
      // kings here
      // (the engine enforces the same rule server-side). Own-side characters are never in this list.
      // The list is exactly what the map shows. A hero you can SEE but cannot
      // hunt is still listed — greyed out with the reason — so the dropdown never silently
      // disagrees with the map.
      const allSeen = theHeroesSeenWhomAnOrderMayStillName(report.encounterTargets, c.id, ph).filter(
        (x) => x.id !== c.id,
      );
      const reasonOf = (x: AHeroTheEncounterFieldLists) =>
        x.untargetable === 'faceless'
          ? 'no face anyone can remember — cannot be hunted'
          : x.untargetable === 'captive'
            ? 'held captive — cannot be hunted'
            : // (the turn's own rule, src/shared/: a hero a Charm seizes will not hunt his lord's heroes, R-446)
              aHeroACharmSeizesWillNotHuntThisQuarry(c.theRealmACharmSeizedHimFrom, x.player)
              ? "his own lord's hero: he will not hunt him"
              : x.isKing && !c.isKing
                ? 'only your king may hunt a king'
                : null;
      const targets = allSeen.filter((x) => !reasonOf(x));
      if (allSeen.length === 0)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="No enemy characters in sight (own / occupied / spied provinces)" disabled>`;
      const opts = allSeen.map((x) => {
        const why = reasonOf(x);
        return kcHtml`<option value="${why ? '' : x.id}"${realmOptStyleP(x.player, report)} ${why ? 'disabled' : ''} ${!why && isTheSavedChoice(target, x.id) ? 'selected' : ''}>${aHerosNameMarkedWanderingOnce(x.name, x.player === null)}${x.isKing ? ' 👑 (king)' : ''}${x.player === null ? '' : ` ⚔ (${String(realmNameP(x.player, report))})`} — ${(x.locationName ?? '') || '?'}${x.leadsArmy ? ' (leads troops)' : ''}${why ? ` — ${why}` : ''}</option>`;
      });
      if (targets.length === 0)
        return kcHtml`<select id="po-target-${c.id}-${ph}"><option value="" selected>— No character here can be hunted by ${c.name} —</option>${opts}</select>`;
      return kcHtml`<select id="po-target-${c.id}-${ph}"><option value="">— Choose character to hunt down —</option>${opts}</select>
        <div style="font-size:.72rem;color:var(--stone);margin-top:3px">Your hero sets out after this character and chases them across provinces — one province per phase, a movement point each (the chase stalls if they run out of movement). Once you share a province, the chance to corner them each phase is 70%, +5% per level of your Spy, −5% per level of theirs (5–100%); a Divine realm's hero on crusade adds ${ALIGNMENT_ABILITIES['hounds-of-god'].theNumbers.theChanceMoreToCatch.value}% against a hero of the realm crusaded against. When they catch up: two columns give battle; otherwise it is a personal duel — but to reach a quarry leading troops your hero must first slip through their camp: 60% less 8% per unit they lead, plus 5% per level of your Spy, less 5% per level of their Tactical (5–95%). Turned away by the sentries, the chase ends. Talk/Steal/Scout tactics don't apply — only combat tactics.</div>`;
    }

    // ── STEAL ──
    case 'Steal': {
      // Thief revision: a thief may lift a MAGIC ITEM, skim 5% of the target realm's TREASURY, or
      // rob the province's garrison paymaster (1g per garrison unit). The choice of prize rides in
      // `extra` ('item' | 'gold'); 'garrison' is a target value of its own.
      const thiefLvl = effSkillP(c, 'thief');
      const loc = predictedLocation(c.id, ph);
      // only characters standing where the thief will BE this phase are offered. The engine (`case
      // 'steal'`) requires `victim.location===c.location` and never chases — a target in another
      // province would waste the phase with "finds no suitable target".
      const _allVisEnemy = theHeroesSeenWhomAnOrderMayStillName(report.visibleChars, c.id, ph).filter(
        (x) => x.player !== null && x.player !== c.player,
      );
      const visibleEnemyChars = loc ? _allVisEnemy.filter((x) => x.locationId === loc.id) : [];
      const _elsewhere = _allVisEnemy.length - visibleEnemyChars.length;
      const pdS = loc ? provOrderData[String(loc.id)] : null;
      const garrN = pdS?.owner != null && pdS.owner !== c.player ? (pdS.garrisonArmies ?? []).length : 0;
      if (visibleEnemyChars.length === 0 && garrN === 0)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Nothing to steal from in ${loc ? loc.name : 'this province'}${_elsewhere > 0 ? ` (${String(_elsewhere)} rival${_elsewhere !== 1 ? 's' : ''} in sight elsewhere — a thief must stand in the same province; move there first)` : ' — you need a rival character or an enemy garrison'}" disabled>`;
      const base = 50 + 10 * Math.min(thiefLvl, 5);
      // The per-target "~N% chance" is 50% +10% per Thief level, so a hired hero's placeholder card
      // (skills:{} → thiefLvl 0) would quote a flat ~50% and tell the player the hero has no Thief
      // training. Print the formula instead until they have joined. Same treatment
      // as the Spy / Research / Explore notes.
      const _stHide = skillsUnseenP(c);
      const _stPct = (halved: boolean) =>
        _stHide ? '' : ` — ~${String(halved ? Math.floor(base / 2) : base)}% chance`;
      // the target's pack is NEVER described — the thief takes a random magic item if one can be
      // lifted (weighted toward the lesser ones), or gold if there is none.
      const opts = visibleEnemyChars.map((x) => {
        return kcHtml`<option value="${x.id}"${realmOptStyleP(x.player, report)} ${isTheSavedChoice(target, x.id) ? 'selected' : ''}>${x.name}${x.isKing ? ' 👑' : ''} ⚔ (${realmNameP(x.player, report)})${Number(x.armies) > 0 ? ' — leads troops (halved)' : ''}${_stPct(Number(x.armies) > 0)}</option>`;
      });
      const garrOpt =
        garrN > 0
          ? kcHtml`<option value="garrison" ${target === 'garrison' ? 'selected' : ''}>The garrison paymaster of ${(pdS?.name ?? '') || 'this province'} (${garrN} unit${garrN !== 1 ? 's' : ''})${_stPct(true)}</option>`
          : '';
      const _stNote = _stHide
        ? kcHtml`<div style="font-size:.72rem;color:var(--stone);margin-top:3px">Success: 50% +10% per Thief level (halved if the mark leads troops or the paymaster is guarded) — ${unseenSuffixP(c)}, and without Thief training the attempt fails.</div>`
        : '';
      return kcHtml`<select id="po-target-${c.id}-${ph}"><option value="">— Choose target —</option>${opts}${garrOpt}</select>
        <div style="font-size:.72rem;color:var(--stone);margin-top:3px">Only characters in ${loc ? loc.name : 'the same province'} are listed — a thief never chases; move there in an earlier phase first.${_elsewhere > 0 ? ` (${String(_elsewhere)} other rival${_elsewhere !== 1 ? 's' : ''} in sight elsewhere.)` : ''} You cannot tell what a rival carries: a successful theft lifts one of their magic items at random (the lesser trinkets come to hand far more readily than a legendary relic), or 5% of their realm's treasury if they carry no magic. <strong>If you fail and are spotted, the victim draws steel</strong> — put <strong>Flee</strong> at the head of this character's Encounter Plan if you would rather not fight.</div>${_stNote}${orderChanceNote(c, 'Steal', ph)}`;
    }

    // ── SEARCH LAIR ──
    case 'Search Feature': // legacy label (pre-Lair rename) — falls through
    case 'Search Lair': {
      // Use the character's projected province for THIS phase (accounting for earlier-phase moves),
      // and list every feature known there — including ones discovered by another of your
      // characters.
      const loc = predictedLocation(c.id, ph);
      const pd = (loc ? provOrderData[String(loc.id)] : null) ?? provOrderData[String(c.locationId)] ?? null;
      const _provId = loc ? loc.id : c.locationId;
      //no saved target → the weakest lair not already chosen by another Search Lair order here.
      const _lairSel =
        target !== '' && target != null ? inWords(target) : defaultLairTarget(c, ph, _provId, pd?.features ?? []);
      // the dropdown names the guardian and its KIND as well as the grade, so a player choosing
      // which lair to send a hero to can see they are picking a fight with an undead thing (White
      // Magic doubles) rather than a beast, without opening the Known Lairs card.
      const feats = (pd?.features ?? [])
        .filter((f) => !f.ritualSite && !f.barrow)
        .map((f) => {
          const diff = f.ritualSite ? 'Ritual Site' : (f.monsterPower ?? '');
          /* ritual sites cannot be searched — only a Pagan's Perform Rite uses them */ const _g = f.ritualSite
            ? ''
            : [f.monster, f.monsterCat ? f.monsterCat.toLowerCase() : ''].filter(Boolean).join(', ');
          return kcHtml`<option value="${f.idx}" ${_lairSel === String(f.idx) ? 'selected' : ''}>${f.name}${diff ? ` (${diff})` : ''}${_g ? ` — ${_g}` : ''}</option>`;
        });
      return feats.length
        ? kcHtml`<select id="po-target-${c.id}-${ph}">${feats}</select>`
        : kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="No known lairs in current province" disabled>`;
    }

    // ── HUNTING RUMOURS ── Tick any of the known lairs in the
    // province the character will stand in; target = comma-separated feature idx (the same idx
    // Search Lair uses). Each lair costs gold by grade — Weak 1, Moderate 2, Powerful 3, Legendary
    // 4 — and for each one paid for, three facts are learned (no roll): the guardian's
    // weakness, its hoard, and this hero's own odds of beating it (measured by the engine fighting
    // the lair in the background).
    case 'Hunting Rumours': {
      const loc = predictedLocation(c.id, ph);
      const pd = (loc ? provOrderData[String(loc.id)] : null) ?? provOrderData[String(c.locationId)] ?? null;
      const feats = (pd?.features ?? []).filter((f) => !f.ritualSite && f.monster);
      if (!feats.length)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="No known lairs in ${loc ? loc.name : 'this province'} to ask about — explore, or move to a province with a known lair" disabled>`;
      const chosen = new Set(
        inWords(thisOrElse(target, ''))
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      );
      const gold = report.kingdom?.gold ?? null;
      const rows = feats.map((f) => {
        const price = (theRumoursPrices[String(f.monsterPower)] ?? 0) || 1;
        const kind = [f.monster, f.monsterCat ? f.monsterCat.toLowerCase() : ''].filter(Boolean).join(', ');
        return kcHtml`<label style="display:flex;align-items:center;gap:6px;padding:2px 0;font-size:.78rem;cursor:pointer"><input type="checkbox" value="${f.idx}" ${chosen.has(String(f.idx)) ? 'checked' : ''} onchange="updateRumourTarget(${kcArg(String(c.id))},${kcArg(ph)})"> <span>${f.name} <span style="color:var(--stone)">(${(f.monsterPower ?? '') || '?'})</span> — ${kind} — <strong>${price}g</strong></span></label>`;
      });
      const total = [...chosen].reduce((s, ix) => {
        const f = feats.find((x) => String(x.idx) === ix);
        return s + (f ? (theRumoursPrices[String(f.monsterPower)] ?? 0) || 1 : 0);
      }, 0);
      return kcHtml`<div id="po-rumour-wrap-${c.id}-${ph}" style="background:#fdf8ee;border:1px solid var(--stone);border-radius:2px;padding:4px 6px">${rows}
        <div id="po-rumour-total-${c.id}-${ph}" style="font-size:.72rem;color:var(--stone);margin-top:3px">Cost of the ticked lairs: <strong>${total}g</strong>${gold != null ? ` (treasury ${String(gold)}g)` : ''} — paid per lair, in the order listed, until the purse runs dry.</div>
        <div style="font-size:.72rem;color:var(--stone);margin-top:3px">For every lair paid for, ${c.name} learns all three: the guardian's <strong>weakness</strong> (marked on your Known Lairs for good), its <strong>hoard</strong> (exact gold and the magic that lies there), and <strong>your own odds</strong> of defeating it as you stand today — told as one of five bands, from no chance to almost certain.</div>
        <input type="hidden" id="po-target-${c.id}-${ph}" value="${[...chosen].join(',')}"></div>`;
    }

    // ── USE ITEM (active magic items only) ──
    case 'Equip Items': {
      // one select per slot (two for rings) listing the slot items this character will hold at this
      // phase; target = comma-separated chosen item names. Unlisted slot items are unequipped; a
      // slot left on '— none —' is auto-filled by the engine with the first item held for it.
      const held = predictedItems(c.id, ph).filter((it): it is AnItem =>
        Boolean(it && itemSlot(it) && itemUsableBy(it, c)),
      ); // bound items you can't use aren't offered
      // A card whose sheet you cannot read carries `items:[]` — an ABSENCE of information, not an
      // empty pack. Read as fact, "Nothing to wear or wield" would tell the player something definite
      // about a pack they have no right to see (and is very likely false — a wandering hero of any
      // standing is carrying something).
      if (held.length === 0)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="${skillsUnseenP(c) ? `What ${String(c.name)} carries is not yours to see — they wear and wield their own gear as they see fit` : 'Nothing to wear or wield (no weapon, armour, shield, cloak, helm, ring, amulet or combat items)'}" disabled>`;
      const chosen = theWordsToSplit(thisOrElse(target, ''))
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const rows = ITEM_SLOT_ORDER_P.map((sl) => {
        const opts = held.filter((it) => itemSlot(it) === sl);
        if (opts.length === 0) return '';
        // (a slot with no cap: as `undefined`, no field)
        const cap = theSlotsCaps[sl] ?? 0;
        const pre = chosen.length
          ? chosen.filter((n) => opts.some((o) => o.name === n))
          : opts.filter((o) => o.equipped !== false).map((o) => o.name);
        const sels = Array.from(
          { length: cap },
          (_, k) =>
            kcHtml`<select data-slot="${sl}" onchange="updateEquipTarget(${kcArg(String(c.id))},${kcArg(ph)})" style="font-size:.75rem;flex:1"><option value="">— none —</option>${opts.map((o) => kcHtml`<option value="${o.name}" ${pre[k] === o.name ? 'selected' : ''}>${o.name}${isLegendaryItem(o) ? '✨ ' : ''}</option>`)}</select>`,
        );
        return kcHtml`<div style="display:flex;align-items:center;gap:6px;padding:2px 0"><span style="font-family:'Cinzel',serif;font-size:.68rem;color:var(--stone);min-width:110px">${theSlotsLabels[sl]}</span>${sels}</div>`;
      });
      const init = chosen.length ? chosen : held.filter((o) => o.equipped !== false).map((o) => o.name);
      return kcHtml`<div id="po-equip-wrap-${c.id}-${ph}" style="background:#fdf8ee;border:1px solid var(--stone);border-radius:2px;padding:4px 6px">${rows}
        <div style="font-size:.68rem;color:#2f281c;margin-top:3px">Only equipped items in these slots give their bonus; everything else you carry is always active. Equipped items can still be sent to other characters.</div>
        <input type="hidden" id="po-target-${c.id}-${ph}" value="${init.join(',')}"></div>`;
    }
    case 'Use Item': {
      // the powers a Use Item order works, by the names their content rows give them
      const ACTIVE_ITEM_STATS = new Set<string | undefined>([
        MAGIC_ITEM_EFFECTS_THE_REGISTRY_HOLDS['philosophers-stone'].carriedAs.stat,
        MAGIC_ITEM_EFFECTS_THE_REGISTRY_HOLDS['a-spell-charm'].carriedAs.stat,
      ]);
      // Items received via Send Item in an earlier phase are usable here too.
      const active = predictedItems(c.id, ph).filter((it): it is AnItem =>
        Boolean(it?.effect && ACTIVE_ITEM_STATS.has(it.effect.stat)),
      );
      // Same reasoning as Equip Items above: "No usable items" is a claim about a pack the player
      // cannot see. A charmed hero will use their own tricks or not; you do not get to inventory them.
      if (active.length === 0)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="${skillsUnseenP(c) ? `Whatever ${String(c.name)} carries is hidden from you — you cannot order the use of an item you cannot see` : 'No usable (active) items — most items are passive'}" disabled>`;
      const opts = active.map(
        (it) =>
          kcHtml`<option value="${it.id}" ${isTheSavedChoice(target, it.id) ? 'selected' : ''}>${isLegendaryItem(it) ? '✨ Legendary — ' : String(theTiersNames[String((it.tier ?? 0) || 1)]) + ' — '}${it.name} — ${it.desc}</option>`,
      );
      // a spell item needs the spell's own target (province / character) — same field as Cast
      // Spell.
      const selIt = active.find((it) => String(it.id) === String(target)) ?? active[0];
      // (the spell an item casts, as its name is read as a key: none reads as 'undefined', which names no spell)
      const theItemsSpell = String(selIt?.effect?.spell);
      const sec =
        selIt?.effect?.stat === 'castSpell'
          ? kcHtml`${castChanceNote(c, theItemsSpell, { itemCast: true })}${spellSecondaryHtml(report, c, ph, theItemsSpell, extra, { byAnItem: true })}`
          : '';
      return kcHtml`<select id="po-target-${c.id}-${ph}" onchange="onSpellChange(${kcArg(String(c.id))},${kcArg(ph)},this.value)">${opts}</select>${sec}`;
    }

    // ── CAST SPELL ── ── DIVINE: CONSECRATE ──
    case 'Consecrate': {
      if (!aRealmOfThisCreedMayGiveTheAlignmentOrder(theAlignmentOrdersRow('Consecrate'), report.kingdom?.alignment))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only Divine realms may consecrate" disabled>`;
      const loc = predictedLocation(c.id, ph);
      const wmP = report.worldMeta?.provinces ?? [];
      const curP = loc ? wmP.find((p) => p.id === loc.id) : null;
      const ownedHere = curP?.tier === 'owned';
      // the turn's checks (whyAHeroMayNotConsecrateAProvince; R-131), on the report's facts: the realm's capital
      // (its founding capital, while the map shows it the realm's own: R-283), its own consecrated provinces, his White
      // Magic as the report counts it (his items and his realm's alignment skill: effSkillP), and the treasury as the
      // turn begins (the form can't know what the phases before spend: a forecast limit, R-134). A report older than
      // the home's field knows the capital only by its crown marker while the realm holds it.
      const homeId =
        report.kingdom?.homeProvinceId ?? wmP.find((p) => p.tier === 'owned' && p.isHomeCapitalOfOwner)?.id ?? null;
      const theCapital = homeId != null && wmP.find((p) => p.id === homeId)?.tier === 'owned' ? homeId : null;
      // Only YOUR OWN consecrated provinces grow holy ground. Enemy holy ground is visible on the map too, so it must be
      // excluded here or it would wrongly allow your placements.
      const consecIds = wmP.filter((p) => p.consecrated && p.tier === 'owned').map((p) => p.id);
      const nbrs = theNumbersAmong(curP?.neighbors ?? []);
      const theAnswer = loc
        ? whyAHeroMayNotConsecrateAProvince({
            theProvinceId: theIdOrNoProvince(loc.id),
            // the turn checks who holds the province only when the order resolves (batch 2026-12-26, item 7): of a
            // province not his realm's yet, the field gives what would refuse the order even then
            itIsHisRealms: true,
            theCapital: () => theCapital,
            isItBlighted: () => !!curP?.blighted,
            isItDesecrated: () => !!curP?.desecrated,
            theConsecrated: () => consecIds,
            theProvincesBesideIt: () => nbrs,
            hisWhiteAsItCounts: () => effSkillP(c, 'white'),
            theTreasury: () => report.kingdom?.gold ?? Infinity,
          })
        : null;
      const thePrice = theRowsNumber(theAlignmentOrdersRow('Consecrate'), 'thePrice'); // its row's
      const theLeast = theRowsNumber(theAlignmentOrdersRow('Consecrate'), 'theLeastWhiteMagic');
      let warn = '';
      if (!loc || !theAnswer) warn = 'Province unknown this phase.';
      else if (theAnswer.refused === 'it is the capital')
        warn = `${String(loc.name)} is your capital, where holy ground begins — consecrate a province beside it.`;
      else if (theAnswer.refused === 'it is desecrated')
        warn = `${String(loc.name)} was desecrated by an Undead realm — it can never be made holy again.`;
      else if (theAnswer.refused === 'it is blighted')
        warn = `${String(loc.name)} is blighted — blighted land can never be made holy.`;
      else if (theAnswer.refused === 'it is consecrated already') warn = `${String(loc.name)} is already consecrated.`;
      else if (theAnswer.refused === 'it borders neither the capital nor holy ground')
        warn = `${String(loc.name)} borders neither your capital nor your consecrated ground — holy ground grows one province at a time.`;
      else if (theAnswer.refused === 'his White Magic is too low')
        warn = `Consecration flows from the White arts — a hero must count White Magic ${String(theAnswer.theLeast)} or more.`;
      else if (theAnswer.refused === 'the treasury cannot pay')
        warn = `The treasury holds ${String(report.kingdom?.gold ?? 0)}g; a consecration costs ${String(theAnswer.thePrice)}g.`;
      // of a province not his realm's yet, the turn's first answer comes first, and what would refuse it even then
      // follows
      if (warn && loc && theAnswer && !ownedHere)
        warn = `${String(loc.name)} is not yours yet: the order is refused, and no gold is spent, unless your realm holds it when the order resolves. Even then: ${warn}`;
      const okMsg = ownedHere
        ? `Consecrates ${loc ? String(loc.name) : 'current province'} for ${String(thePrice)}g — holy ground (${String(consecIds.length)} held).`
        : `${loc ? String(loc.name) : 'This province'} is not yours yet. If your realm holds it when this order resolves, it is consecrated for ${String(thePrice)}g; if not, the order is refused and no gold is spent.`;
      const inputBox = warn
        ? kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="⚠ ${warn}" readonly style="border-color:var(--crimson);color:var(--crimson)">`
        : kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="${okMsg}" readonly>`;
      return kcHtml`${inputBox}
        <div style="font-size:.68rem;color:var(--stone);margin-top:2px">Sanctifies the province ${c.name} stands in, for ${String(thePrice)}g: ${CONSECRATED_GROUND_IN_THE_CONSECRATE_HINT}. Your fallen characters can ONLY be restored on consecrated ground — they rise in the nearest consecrated province, which then loses its consecration. Rules: any hero of yours whose White Magic counts <strong>${String(theLeast)} or more</strong> may consecrate; it must be a province you own that borders your <strong>capital</strong> (while you hold it) or a province you have <strong>already consecrated</strong>, never the capital itself. There is no limit. A consecrated province that changes hands loses its consecration at once (an Undead conqueror's units each gain an experience level for the sacrilege; an Evil conqueror's have a 50% chance; other realms gain nothing).</div>`;
    }
    // ── NEUTRAL: BROKER ──
    case 'Broker': {
      if (!aRealmOfThisCreedMayGiveTheAlignmentOrder(theAlignmentOrdersRow('Broker'), report.kingdom?.alignment))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only Neutral realms keep brokers" disabled>`;
      if (!aHeroMayGiveTheAlignmentOrderAsKingOrNot(theAlignmentOrdersRow('Broker'), c.isKing))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the KING commands the brokers" disabled>`;
      const thePriceOfWord = theRowsNumber(theAlignmentOrdersRow('Broker'), 'thePriceOfWordFromAProvince'); // its row's
      // the turn's reach (R-190): a wanderer in a province the realm holds or has visited; word from one it holds, has
      // visited or has explored
      const heldOrVisited: ReadonlySet<string> = new Set(
        [...(report.ownedProvinces ?? []).map((p) => p.id), ...(report.visitedProvinceIds ?? [])].map(String),
      );
      const outOfReach = theHeroesOutOfReachOfAHire(c.id, ph); // (hired by the realm's earlier orders)
      const hireOpts = Object.entries(provOrderData)
        .filter(([provId]) => heldOrVisited.has(provId))
        .flatMap(([, pd]) => thereOrTheTypeError(pd, "'availableHeroes'").availableHeroes ?? [])
        .filter((h) => !outOfReach.has(String(h.id)))
        .map((h) => {
          const w = heroHireWageOfP(h, report);
          if (w == null) return '';
          return kcHtml`<option value="hire:${h.id}" ${target === 'hire:' + String(h.id) ? 'selected' : ''}>🤝 Hire remotely: ${h.name} (${h.race}/${h.alignment}) in ${h.locationName} — ${heroFameTextP(h)} — ${theHireListsWordsForAHerosPriceAndWage(h, w, report)}</option>`;
        })
        .filter(Boolean);
      const spyOpts = (report.worldMeta?.provinces ?? [])
        .filter((p) => p.name && p.terrain && (heldOrVisited.has(String(p.id)) || Number(p.explored) > 0))
        .map(
          (p) =>
            kcHtml`<option value="spy:${p.id}" ${target === 'spy:' + String(p.id) ? 'selected' : ''}>🕵 Buy word from ${p.name} (${thePriceOfWord}g — full Spy result)</option>`,
        );
      if (!hireOpts.length && !spyOpts.length)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Your brokers have nothing within reach" disabled>`;
      // An explicit "choose" placeholder, so the browser does not silently pre-select the FIRST hire
      // option (popping that hero's future-orders card unasked), and the card re-synced on change, to
      // another hero or to a Spy purchase, as Hire Hero does.
      const _bHasPick = typeof target === 'string' && (target.startsWith('hire:') || target.startsWith('spy:'));
      const _bPh = kcHtml`<option value="" ${_bHasPick ? '' : 'selected'}>— choose what the brokers are to buy —</option>`;
      return kcHtml`<select id="po-target-${c.id}-${ph}" onchange="syncHiredHeroCard(${kcArg(String(c.id))},${kcArg(ph)})">${_bPh}${hireOpts}${spyOpts}</select>
        <div style="font-size:.68rem;color:var(--stone);margin-top:2px">Money moves what armies cannot: hire any wandering hero in a province your realm holds or has visited (they stay where they are and act next phase), or buy a guaranteed Spy report on any province it holds, has visited or has explored — ${thePriceOfWord}g.</div>`;
    }
    // ── GOOD: SWEAR A VOW ── one of the five vows, of those no other living hero of the realm holds; sworn in a
    // province the realm holds, kept until he dies
    case 'Swear a Vow': {
      const theOrder = ALIGNMENT_ABILITIES['swear-a-vow'];
      if (!aRealmOfThisCreedMayGiveTheAlignmentOrder(theOrder, theAlignmentARealmReadsAs(report.kingdom?.alignment)))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the heroes of a ${theOrder.alignment} realm swear vows" disabled>`;
      const free = theVowsStillFreeAmong((report.characters ?? []).filter((h) => String(h.id) !== String(c.id)));
      if (!free.length)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Every vow is held by another hero of your realm" disabled>`;
      return kcHtml`<select id="po-target-${c.id}-${ph}">
        ${free.map((vow) => kcHtml`<option value="${vow}" ${target === vow ? 'selected' : ''}>${THE_NAME_OF_EACH_VOW[vow]}</option>`)}
      </select>
      <div style="font-size:.68rem;color:var(--stone);margin-top:2px">Sworn in a province your realm holds, and kept until ${c.name ?? 'he'} dies. Its boon is what the vow grants him; its bond is what it forbids, and the turn refuses an order that breaks it.</div>`;
    }
    // ── NEUTRAL: EMBARGO (R-391, R-392) ── the king names a realm his crown has met (the report's known
    // realms), not his own, for its row's price
    case 'Embargo': {
      const theOrder = ALIGNMENT_ABILITIES.embargo;
      if (!aRealmOfThisCreedMayGiveTheAlignmentOrder(theOrder, theAlignmentARealmReadsAs(report.kingdom?.alignment)))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the king of a ${theOrder.alignment} realm lays an Embargo" disabled>`;
      if (!aHeroMayGiveTheAlignmentOrderAsKingOrNot(theOrder, c.isKing))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the KING lays an Embargo" disabled>`;
      const theRealms = (report.diplomacy?.known ?? []).filter((k) => !k.eliminated);
      if (!theRealms.length)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Your crown has met no realm to lay an Embargo on" disabled>`;
      const n = theOrder.theNumbers;
      const opts = theRealms.map(
        (k) =>
          kcHtml`<option value="${k.index}" ${isTheSavedChoice(target, k.index) ? 'selected' : ''}>${k.name ?? 'A realm'}${k.embargoedUntil != null ? ` (under an Embargo until turn ${String(k.embargoedUntil)})` : ''}</option>`,
      );
      return kcHtml`<select id="po-target-${c.id}-${ph}">${opts}</select>
        <div style="font-size:.68rem;color:var(--stone);margin-top:2px">${String(n.thePrice.value)}g. For ${String(n.theTurns.value)} turns (this turn's Early Winter and the next ${String(n.theTurns.value - 1)}) the realm collects ${String(n.theShareOfTheTax.value)}% less of its province tax, and its Creature and Monster companies cost ×${String(n.theFactorOnABeastsPrice.value)} to recruit (not their wages). A new Embargo on a realm already under one starts the turns again; two never add up. It is your king's order this phase, and he gives it once a turn.</div>`;
    }
    // ── GOOD: LEND THE KING'S ARM (R-272, R-473) ── the king names a hero of his realm and a skill he holds a
    // level in: to the turn's end the hero counts the king's trained level in it, and the king counts none
    case "Lend the King's Arm": {
      const theOrder = ALIGNMENT_ABILITIES['lend-the-kings-arm'];
      if (!aRealmOfThisCreedMayGiveTheAlignmentOrder(theOrder, theAlignmentARealmReadsAs(report.kingdom?.alignment)))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the king of a ${theOrder.alignment} realm lends his arm" disabled>`;
      if (!aHeroMayGiveTheAlignmentOrderAsKingOrNot(theOrder, c.isKing))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the KING lends his arm" disabled>`;
      const heroes = orderTargetCharsP(report, ph).filter(
        (x) => x.id !== c.id && x.player === c.player && !x._hiddenSkills && !x._unknownSkills,
      );
      const skills = KC_SKILLS.filter((sk) => rawSkillLvl(c, sk) >= 1);
      if (!heroes.length)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="No other hero of your realm to lend your arm to" disabled>`;
      if (!skills.length)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Your king holds no skill to lend" disabled>`;
      const heroOpts = heroes.map(
        (x) =>
          kcHtml`<option value="${x.id}" ${isTheSavedChoice(target, x.id) ? 'selected' : ''}>${x.name}${preOrderTagP(x)}</option>`,
      );
      const skillOpts = skills.map(
        (sk) =>
          kcHtml`<option value="${sk}" ${extra === sk ? 'selected' : ''}>${KC_SKILL_LABELS[sk]} ${rawSkillLvl(c, sk)}</option>`,
      );
      return kcHtml`<select id="po-target-${c.id}-${ph}">${heroOpts}</select>
        <select id="po-extra-${c.id}-${ph}" style="margin-top:4px">${skillOpts}</select>
        <div style="font-size:.68rem;color:var(--stone);margin-top:2px">Free, but it is your king's order this phase, and he gives it once a turn. From this phase to the turn's end the hero counts your king's trained level in the skill in place of his own, even if his own is higher, and your king counts none. Neither learns or loses a level, so it opens no mastery.</div>`;
    }
    // ── DIVINE: PROCLAIM CRUSADE and END CRUSADE (R-285 to R-287) ── the king names a realm: one his realm is at
    // war with and doesn't crusade against yet, for its price (the report's, as the turn takes it); or one it crusades
    // against, to end it
    case 'Proclaim Crusade':
    case 'End Crusade': {
      const proclaiming = action === 'Proclaim Crusade';
      const theOrder = ALIGNMENT_ABILITIES[proclaiming ? 'proclaim-crusade' : 'end-crusade'];
      if (!aRealmOfThisCreedMayGiveTheAlignmentOrder(theOrder, theAlignmentARealmReadsAs(report.kingdom?.alignment)))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the king of a ${theOrder.alignment} realm proclaims or ends a crusade" disabled>`;
      if (!aHeroMayGiveTheAlignmentOrderAsKingOrNot(theOrder, c.isKing))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only the KING proclaims or ends a crusade" disabled>`;
      const theCrusades = report.kingdom?.crusades ?? [];
      const known = report.diplomacy?.known ?? [];
      const theRealms = proclaiming
        ? known.filter((k) => k.relation === 'enemy' && !theCrusades.some((x) => x.against === k.index))
        : known.filter((k) => theCrusades.some((x) => x.against === k.index));
      if (!theRealms.length)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="${proclaiming ? 'No realm at war with yours to crusade against' : 'Your realm crusades against no realm'}" disabled>`;
      const thePrice = report.orderPrices?.crusade ?? 0;
      const theFactor = ALIGNMENT_ABILITIES['a-divine-realms-hosts-on-crusade'].theNumbers.theStrengthOnCrusade.value;
      const opts = theRealms.map(
        (k) =>
          kcHtml`<option value="${k.index}" ${isTheSavedChoice(target, k.index) ? 'selected' : ''}>${k.name ?? 'A realm'}</option>`,
      );
      return kcHtml`<select id="po-target-${c.id}-${ph}">${opts}</select>
        <div style="font-size:.68rem;color:var(--stone);margin-top:2px">${proclaiming ? `${String(thePrice)}g now, and its price again at each Early Winter while it lasts (each crusade paid apart). Your armies fight the realm's forces at ×${String(theFactor)} while it lasts and you are at war (against an Evil or Undead realm, only the better of this and Smite the Unholy counts). A province your hero takes from that realm is holy ground at once, free. It ends by itself at the next Early Winter once the war has ended in peace or alliance or the realm has fallen, and at an Early Winter your treasury can't pay it.` : 'The crusade ends at once, and is paid for no more.'} It is your king's order this phase, and he gives it once a turn.</div>`;
    }
    case 'Perform Rite': {
      // PAGAN only — rites are performed at a ritual site the realm knows, in the province the character
      // will be standing in this phase.
      if (
        !aRealmOfThisCreedMayGiveTheAlignmentOrder(
          theAlignmentOrdersRow('Perform Rite'),
          theAlignmentARealmReadsAs(report.kingdom?.alignment),
        )
      )
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Only ${ALIGNMENT_ABILITIES['perform-rite'].alignment} realms keep the old rites" disabled>`;
      const loc = predictedLocation(c.id, ph);
      const pd = loc ? report.provinceOrderData?.[String(loc.id)] : null;
      const site = (pd?.features ?? []).find((f) => f.ritualSite);
      if (!site)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="${loc ? `No known ritual site in ${String(loc.name)} — Explore to find one` : 'Province unknown'}" disabled>`;
      // The Wild Hunt (R-376 to R-379): offered while a woken ritual site is sacred to the realm (its report's),
      // at a site woken and sacred to it or to an ally, once for each wild province it may bind from (the site's own,
      // then those next to it). The report names the beast the engine will bind and its price (the cost of ONE beast,
      // however many answer), so this form never re-derives it. The turn checks the rest (a realm holds the province,
      // with no company there of a realm neither its own nor allied).
      const isAnAlly = (k: number) =>
        (report.diplomacy?.known ?? []).some((x) => x.index === k && x.relation === 'allied');
      const isTheSiteUsable =
        site.sacredTo != null && (site.sacredTo === report.playerIndex || isAnAlly(site.sacredTo));
      // the Wild Hunt and the Rite of Blood: only while the realm's rites are open, at a site woken for it or an ally
      const theRitesAreUsableHere = !!report.kingdom?.theRitesAreOpen && isTheSiteUsable;
      const theHuntSources = theRitesAreUsableHere ? (pd?.wildHuntSources ?? []) : [];
      const theSavedRite = inWords(thisOrElse(target, ''));
      const theHuntChosen = /^wild/i.test(theSavedRite)
        ? theWildHuntSourceAnOrderBindsFrom(theHuntSources, theSavedRite)
        : undefined;
      const theRitesRow = theAlignmentOrdersRow('Perform Rite'); // its row's: the beasts the Wild Hunt binds and their grade, the tiers a Blood Offering raises
      // the turns its beasts serve beyond this one as the turn counts them (The Long Hunt's too: the report's), else
      // its row's (R-132)
      const huntTurns =
        report.kingdom?.theTurnsAWildHuntServesBeyondThisOne ?? theRowsNumber(theRitesRow, 'theWildHuntsTurnsMore');
      const huntUntil =
        huntTurns === 1
          ? 'NEXT turn'
          : huntTurns === 2
            ? 'the turn after next'
            : `${String(huntTurns)} turns after this one`;
      // list the armies this character will be LEADING at this phase — start-of- turn units plus
      // anything recruited, picked up, transferred in or otherwise gained earlier in the turn (the
      // engine resolves the S:/E: indices against the actual army list at that phase, which is
      // built in the same order: existing units first, gains appended in phase order).
      const _boArmy = projectedLedArmies(c.id, ph);
      // Pre-select from any saved order (extra encodes "S:i,j|E:a,b").
      const _boSaved = { S: new Set<number>(), E: new Set<number>() };
      {
        const m = /S:([0-9,]*)\|E:([0-9,]*)/.exec(inWords(thisOrElse(extra, '')));
        // (a group that matched always holds words)
        if (m) {
          (m[1] ?? '')
            .split(',')
            .filter(Boolean)
            .forEach((x) => _boSaved.S.add(+x));
          (m[2] ?? '')
            .split(',')
            .filter(Boolean)
            .forEach((x) => _boSaved.E.add(+x));
        }
      }
      // a company the rite never takes (the turn's rule: bound by the Wild Hunt, summoned or charmed, risen dead) is
      // shown and locked, its saved mark dropped as the turn drops it (R-133)
      const _boLocked = (i: number) => !aBloodOfferingMayTakeTheCompany(thereOrTheTypeError(_boArmy[i], "'temporary'"));
      const _boMarked = (side: 'S' | 'E') =>
        _boArmy.map((a, i) => i).filter((i) => !_boLocked(i) && _boSaved[side].has(i));
      const _boHint = theBloodOfferingsHint(_boArmy, _boMarked('S'), _boMarked('E'));
      const _boRows = _boArmy.length
        ? _boArmy.map((a, i) =>
            _boLocked(i)
              ? kcHtml`<div style="display:flex;align-items:center;gap:6px;font-size:.72rem;padding:1px 0;opacity:.6">
            <span style="flex:1">${unitEmoji(a.type)} ${armyLabel(a)}</span>
            <select class="bo-sel" data-cid="${c.id}" data-ph="${ph}" data-idx="${i}" disabled title="The old gods take no ${a.wildHunt ? 'beast bound by the Wild Hunt' : a.skeletal ? 'risen dead' : 'summoned or charmed company'}" style="font-size:.7rem">
              <option value="K" selected>Keep (the rite can't take it)</option>
            </select></div>`
              : kcHtml`<div style="display:flex;align-items:center;gap:6px;font-size:.72rem;padding:1px 0">
            <span style="flex:1">${unitEmoji(a.type)} ${armyLabel(a)}</span>
            <select class="bo-sel" data-cid="${c.id}" data-ph="${ph}" data-idx="${i}" onchange="updateBloodOffering(${kcArg(String(c.id))},${kcArg(ph)})" style="font-size:.7rem">
              <option value="K" ${!_boSaved.S.has(i) && !_boSaved.E.has(i) ? 'selected' : ''}>Keep</option>
              <option value="S" ${_boSaved.S.has(i) ? 'selected' : ''}>Sacrifice ✝</option>
              <option value="E" ${_boSaved.E.has(i) ? 'selected' : ''}>Empower +${theRowsNumber(theRitesRow, 'theBloodOfferingsGrades')}</option>
            </select></div>`,
          )
        : kcHtml`<div style="font-size:.72rem;color:var(--stone)">This character leads no army units to offer.</div>`;
      // the Rite of Awakening (R-367, R-368): offered at a site not yet woken in a province the realm holds
      const canWake = !!pd?.isOwned && site.sacredTo == null;
      const theWakingPrice = ALIGNMENT_ABILITIES['the-rite-of-awakening'].theNumbers.thePrice.value; // its row's
      // the Rite of Supplanting (R-371): offered at a site sacred to another realm, not an ally, in a
      // province the realm holds
      const theirs = site.sacredTo;
      const canSupplant = !!pd?.isOwned && theirs != null && theirs !== report.playerIndex && !isAnAlly(theirs);
      const theSupplantingPrice = ALIGNMENT_ABILITIES['the-rite-of-supplanting'].theNumbers.thePrice.value; // its row's
      // the Rite of the Ley (R-380, R-381): free, from a usable site to each other usable site the report
      // lists, whoever holds it; the turn turns his column back where a march would be
      const theLeysEnds = theRitesAreUsableHere
        ? (report.kingdom.theRitualSitesTheLeyReaches ?? []).filter((e) => e.id !== loc?.id)
        : [];
      if (!canSupplant && !canWake && !theRitesAreUsableHere)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="${report.kingdom?.theRitesAreOpen ? `The ${site.name ?? 'ritual site'} is not woken for your realm or an ally: no rite here` : 'Your rites open once a woken ritual site is sacred to your realm'}" disabled>`;
      return kcHtml`<select id="po-target-${c.id}-${ph}" onchange="updateBloodOffering(${kcArg(String(c.id))},${kcArg(ph)})">
        ${canSupplant ? kcHtml`<option value="Supplanting" ${target === 'Supplanting' ? 'selected' : ''}>\u{1F319} Rite of Supplanting — take the ritual site from ${site.sacredToRealmName ?? ''}'s gods, sacred to your realm from now on (${String(theSupplantingPrice)}g)</option>` : ''}
        ${canWake ? kcHtml`<option value="Awakening" ${target === 'Awakening' ? 'selected' : ''}>\u{1F319} Rite of Awakening — wake the ritual site, sacred to your realm from now on (${String(theWakingPrice)}g)</option>` : ''}
        ${theLeysEnds.map((e) => kcHtml`<option value="Ley:${String(e.id)}" ${target === `Ley:${String(e.id)}` ? 'selected' : ''}>\u{1F319} Rite of the Ley — step with your host to the ritual site in ${e.name ?? ''} (free; you march no further this turn)</option>`)}
        ${theHuntSources.map((s) => kcHtml`<option value="Wild Hunt:${String(s.id)}" ${s === theHuntChosen ? 'selected' : ''}>\u{1F525} Rite of the Wild Hunt — bind ${theRowsNumber(theRitesRow, 'theWildHuntsBeasts')} ${String(theRowsNumber(theRitesRow, 'theWildHuntsGrade')).toUpperCase()} ${s.type} of ${s.name ?? ''} (${String(s.cost)}g — the price of one, no wages, serve until end of ${huntUntil})</option>`)}
        ${theRitesAreUsableHere ? kcHtml`<option value="Blood Offering" ${target === 'Blood Offering' || !target ? 'selected' : ''}>\u{1FA78} Rite of Blood — sacrifice units to empower others (+${theRowsNumber(theRitesRow, 'theBloodOfferingsGrades')} tiers each)</option>` : ''}
      </select>
      <input id="po-extra-${c.id}-${ph}" type="hidden" value="${thisOrElse(extra, '')}">
      <div id="bo-block-${c.id}-${ph}" style="${theRitesAreUsableHere ? '' : 'display:none;'}margin-top:5px;border:1px solid var(--parchment-dark);border-radius:3px;padding:6px;background:#fdf5e0">
        <div style="font-size:.7rem;font-weight:600;color:#7a4a00;margin-bottom:3px">Rite of Blood — mark units to Sacrifice, and an equal number to Empower (+${theRowsNumber(theRitesRow, 'theBloodOfferingsGrades')} quality tiers each, max Elite):</div>
        ${_boRows}
        ${_boArmy.some((a, i) => _boLocked(i)) ? kcHtml`<div style="font-size:.68rem;color:var(--stone);margin-top:2px">Bound beasts, summoned or charmed companies and risen dead can be neither sacrificed nor empowered.</div>` : ''}
        <div id="bo-hint-${c.id}-${ph}" style="font-size:.7rem;color:${_boHint.colour};margin-top:3px">${_boHint.words}</div>
      </div>
      <div style="font-size:.68rem;color:#7a4a00;margin-top:3px">At the ${site.name}${site.sacredToRealmName ? `, woken: sacred to ${site.sacredToRealmName}'s gods` : ''}. The old gods always take payment.</div>
      <div style="font-size:.68rem;color:var(--stone);margin-top:2px">Only one rite per province per turn — if anyone (your own characters included) performs a rite here earlier in the turn, this one fails.</div>`;
    }
    case 'Cast Spell': {
      // a charmed hero's schools and levels are hidden — offer every core phase spell without
      // levels. Every BASE spell (levels 1-5) that can be a phase order is listed,
      // whatever the school; L7/L9 mastery spells (SPELL_REQ_LEVEL) are not. Combat-only spells
      // (Lightning Bolt, Fireball, Spiritwrack, Mirror Image, Hand of Death) are never phase orders.
      // Holy Symbol has an action form (cleanses the caster's province of its graves). A spell the hero has not learned simply fails.
      if (skillsUnseenP(c)) {
        const _hsPhase = theActionSpellsNoMasteryLevelGates();
        const _hsList = Object.entries(SPELLS_BY_SCHOOL).flatMap(([school, list]) =>
          list
            .filter((sp) => _hsPhase.has(sp) && !theLevelsTheMasterySpellsNeed[sp])
            .map((sp): [string, string] => [sp, school]),
        );
        // same one-list rule as the visible-skills branch below: the option marked `selected` and
        // the spell the target field is built for must be the same one, even when the saved spell
        // is no longer in the list.
        // (the saved spell where the list holds it: the one it finds is the saved spell itself)
        const _hsSel = (target ? _hsList.find(([sp]) => sp === target)?.[0] : undefined) ?? _hsList[0]?.[0] ?? '';
        return kcHtml`<select id="po-target-${c.id}-${ph}" onchange="onSpellChange(${kcArg(String(c.id))},${kcArg(ph)},this.value)">${_hsList.map(([sp, school]) => kcHtml`<option value="${sp}" ${sp === _hsSel ? 'selected' : ''}>${sp} (${theSkillsLabels[school]})</option>`)}</select>
          <div style="font-size:.7rem;color:var(--stone)">${c._unknownSkills ? `${String(c.name)}'s training is unknown until they have joined — every base spell is offered; one from a school they have not learned simply fails.` : `You cannot see this hero's skills — a spell from a school they have not learned simply fails.`}</div>${spellSecondaryHtml(report, c, ph, _hsSel, _hsSel === target ? extra : '')}`;
      }
      const { practisingSchools, _castsAllowed, schoolCastCount, _spellRows } =
        theSpellsTheCastSpellFieldOffersAHeroInAPhase(c, ph, report);
      const _castable = _spellRows.filter((r) => !r.atLimit);
      // (the saved spell where a castable row holds it: the one it finds is the saved spell itself)
      const _selSpell =
        (target ? _castable.find((r) => r.spell === target)?.spell : undefined) ??
        ((_castable[0]?.spell ?? '') || (_spellRows[0]?.spell ?? ''));
      const spells = _spellRows.map(
        (r) =>
          kcHtml`<option value="${r.spell}" ${r.spell === _selSpell ? 'selected' : ''} ${r.atLimit ? 'disabled' : ''} style="${r.atLimit ? 'color:#aaa;' : ''}">  ${r.label}</option>`,
      );

      // Check if ALL spells from known AND practising schools are at limit Note: [].every() returns
      // true in JS (vacuous truth) — guard against empty set
      const knownOrPractisingSchools = Object.entries(SPELLS_BY_SCHOOL).filter(
        ([school]) => effMagicLvl(c, school) >= 1 || practisingSchools.has(school),
      );
      // (a spell that costs no slot is still offered when every school is at its limit)
      const allAtLimit =
        knownOrPractisingSchools.length > 0 &&
        knownOrPractisingSchools.every(([school]) => (schoolCastCount[school] ?? 0) >= _castsAllowed(school)) &&
        _spellRows.every((r) => r.atLimit);

      if (!spells.length)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="No spells known — need a magic skill ≥ 1, or practise one earlier this turn" disabled>`;
      if (allAtLimit)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="All magic school casting limits reached for this turn" disabled>`;

      // The secondary target field is built for the SAME spell the dropdown will show — see the
      // note above _spellRows. `extra` (the saved target) is only meaningful for the saved spell,
      // so it is dropped when the selection has fallen back to a different one.
      const selSpell = _selSpell;
      const secondaryHtml = spellSecondaryHtml(report, c, ph, selSpell, selSpell === target ? extra : '');
      return kcHtml`<select id="po-target-${c.id}-${ph}" onchange="onSpellChange(${kcArg(String(c.id))},${kcArg(ph)},this.value)">${spells}</select>${castChanceNote(c, selSpell)}${secondaryHtml}`;
    }

    // ── PRACTICE SKILL ──
    case 'Practice Skill': {
      // Default: when no skill is saved yet, pre-select whatever another of this realm's characters
      // is already practising in the SAME province (predicted for this phase) in the SAME phase -
      // the engine's co-trainer rule - so a group drill takes one click to line up. All skills stay
      // listed; an explicitly saved target always wins. Item 4: failing a companion, default to
      // whatever THIS character practised in an earlier phase this turn (the latest one), so a
      // training week takes one click per phase.
      let defaultSk = target;
      if (defaultSk === '') defaultSk = practiceCompanionSkill(c, ph) || practiceOwnEarlierSkill(c, ph) || '';
      // the Vow of the Lore's bond: a skill his vow lets no rise is not offered, as the turn refuses its practice
      const skillOpts = ALL_SKILLS.filter((sk) => theVowWhoseBondForbidsASkillToRise(c, sk) === null).map(
        (sk) =>
          kcHtml`<option value="${sk}" ${defaultSk === sk ? 'selected' : ''}>${theSkillsLabels[sk]}${skillsUnseenP(c) ? '' : ` (Lv ${String(Number(c.skills?.[sk]) || 0)})`}</option>`,
      );
      if (skillsUnseenP(c))
        return kcHtml`<select id="po-target-${c.id}-${ph}">${skillOpts}</select><div style="font-size:.7rem;color:var(--stone)">${c._unknownSkills ? `${String(c.name)}'s skill levels are not known until they have joined.` : `A charmed hero's skill levels are hidden from you.`}</div>`; // item 7 · 2026-09-24 item 8
      return kcHtml`<select id="po-target-${c.id}-${ph}" onchange="rebuildTargetWrap(${kcArg(String(c.id))},${kcArg(ph)})">${skillOpts}</select>${orderChanceNote(c, 'Practice Skill', ph)}`;
    }

    // ── RESEARCH (Sage 1+) ── the discovery roll, split out of Practice Sage.
    case 'Research': {
      // R-446: the report's own odds (its Sage, the Loreseeker's level and the realm's discoveries, as the turn adds
      // them); not a field's own-creed discovery, nor the rise after an earlier failed Research this turn, which the
      // report can't know. A report without them: the Sage level's 5% alone.
      const theReportsOdds = c.orderChance?.research;
      const sg = theReportsOdds?.level ?? Math.min(5, effSkillP(c, 'sage'));
      const chance = theReportsOdds?.chance ?? sg * 5;
      // choose a FIELD of study. Categories with every discovery already made are greyed out.
      const cats = report.researchCategories ?? [];
      //no saved field → what a companion researches here this phase, else this
      // character's earlier Research this turn, else any other character's. An open field (all
      // found) is never defaulted.
      let _rsel = target;
      if (_rsel === '') _rsel = defaultResearchField(c, ph);
      if (_rsel && cats.some((k) => k.name === _rsel && k.known >= k.total)) _rsel = '';
      const catOpts = [
        kcHtml`<option value="" ${!_rsel ? 'selected' : ''}>Any field of study</option>`,
        ...cats.map((k) => {
          const done = k.known >= k.total;
          return kcHtml`<option value="${k.name}" ${done ? 'disabled' : ''} ${_rsel === k.name ? 'selected' : ''}>${k.name} (${k.known}/${k.total} found${done ? ' — all discoveries in this field have been found' : ''})</option>`;
        }),
      ];
      return kcHtml`<select id="po-target-${c.id}-${ph}">${catOpts}</select>
        <div style="font-size:.72rem;color:var(--forest)">📜 ${skillsUnseenP(c) ? `Rolls for a Sage discovery: 5% per Sage level — ${unseenSuffixP(c)}; without Sage training the search fails.` : kcHtml`Rolls for a Sage discovery: about <strong>${chance}%</strong> (Sage ${sg}).`}</div>
        <div style="font-size:.68rem;color:var(--stone);margin-top:2px">Discoveries are permanent realm-wide upgrades. A successful roll turns up <strong>two</strong> discoveries in the field; in next turn's orders you keep one and the other is forgotten for good. Research trains Sage only when it makes a discovery — use Practice Skill to train it reliably. A scholar sometimes turns up a find from a field you never chose; when that happens it is the discovery you make this season <em>instead</em> of an ordinary one, not as well as it.</div>${orderChanceNote(c, 'Research', ph)}`;
    }

    // ── RECRUIT ARMIES ──
    case 'Recruit Armies': {
      const loc = predictedLocation(c.id, ph);
      const pd = loc ? provOrderData[String(loc.id)] : null;
      // Also show mercenaries available in this province
      const mercsAvail = (report.mercIntel ?? []).filter((m) => m.locationId === loc?.id);
      // conditional recruit in a NON-owned province. Normally recruiting is limited to provinces
      // you control. But if (a) you already knew this province's recruitable units at the start of
      // this turn (its army types are present in your intel below) AND (b) this character moved in
      // with an army during an earlier phase — potentially seizing control — then offer the recruit
      // here. The GM engine still enforces that you actually took control before the recruit
      // resolves; if you didn't, the order is skipped at resolution. a recruit order can be ENTERED
      // for any seen-but-not-yet-owned province whose recruitable units you already know
      // (owned/visited/adjacent), so you can PLAN a muster you intend to take. Not gated on a
      // pre-planned move-in — the GM engine re-checks that you actually control the province
      // (prov.owner===player) when the order resolves; if you don't, the recruit is simply skipped.
      // A ⚑ notice makes the conditional nature clear.
      // (blighted land raises no living company, for anyone, held or taken: R-338)
      const conditionalRecruit = !!(pd && !pd.canRecruit && !pd.blighted && (pd.armyTypes ?? []).length > 0 && loc);
      // Mercenary bands answer to gold, not to borders: they can be hired in ANY province this
      // character occupies, owned or not, and are never subject to the native per-turn recruit cap.
      // They are therefore listed independently of every gate below.
      const savedSelsM = theWordsToSplit(thisOrElse(target, '')).split(',').filter(Boolean);
      const mercRows = mercsAvail.map((m) => {
        const val = `merc:${String(m.id)}`;
        const mv = theMoveTheRecruitListWrites(m);
        return kcHtml`<label style="display:flex;align-items:center;gap:6px;padding:2px 4px;font-size:.8rem;cursor:pointer;background:#fbeeee;border-radius:2px">
          <input type="checkbox" value="${val}" ${savedSelsM.includes(val) ? 'checked' : ''} onchange="updateRecruitTarget(${kcArg(String(c.id))},${kcArg(ph)})" style="width:auto;margin:0">
          \u2694 ${(m.unitName ?? '') || m.type} (${m.quality} ${m.type}, ${m.cost ?? '?'}g${mv.inside})${mv.after} <span style="color:#701010;font-size:.72rem">[mercenary]</span>
        </label>`;
      });
      // ── Recruit destination ── self (default), a friendly character standing in this province
      // this phase, or (in a controlled province) straight into the garrison.
      const _destSaved =
        theWordsToSplit(thisOrElse(target, ''))
          .split(',')
          .map((t) => t.trim())
          .find((t) => t.startsWith('to:')) ?? 'to:self';
      const _destAllies = orderTargetCharsP(report, ph).filter(
        (x) => x.id !== c.id && (predictedLocation(x.id, ph)?.id ?? x.locationId) === (loc ? loc.id : loc),
      );
      // the Vow of Mercy's bond: a hero whose vow forbids him to lead companies musters none to himself, as the
      // turn refuses; he may still muster them into the garrison or for a comrade beside him
      const _leadsNone = theVowWhoseBondForbidsAHeroToLeadCompanies(c) !== null;
      const _destRow = (
        allowGarrison: boolean,
      ) => kcHtml`<div style="display:flex;align-items:center;gap:5px;margin-bottom:4px;font-size:.75rem">
          <span style="color:var(--stone)">Muster to:</span>
          <select class="po-recruit-dest" onchange="updateRecruitTarget(${kcArg(String(c.id))},${kcArg(ph)})" style="flex:1;font-size:.75rem;padding:1px 3px">
            ${_leadsNone ? '' : kcHtml`<option value="to:self" ${_destSaved === 'to:self' ? 'selected' : ''}>${c.name} (this character)</option>`}
            ${_destAllies.map((x) => kcHtml`<option value="to:${x.id}" ${_destSaved === 'to:' + String(x.id) ? 'selected' : ''}>${x.name} (also here this phase${preOrderTagP(x)})</option>`)}
            ${allowGarrison ? kcHtml`<option value="to:garrison" ${_destSaved === 'to:garrison' ? 'selected' : ''}>Province garrison (defends ${loc ? loc.name : 'the province'})</option>` : ''}
          </select>
        </div>${allowGarrison ? kcHtml`<div style="font-size:.68rem;color:var(--stone);margin:-2px 0 4px;line-height:1.35">Garrison units always muster straight into the province garrison, whoever is named above.</div>` : ''}${_leadsNone ? kcHtml`<div style="font-size:.68rem;color:#6a3030;margin:-2px 0 4px;line-height:1.35">${c.name}'s vow forbids him to lead companies: muster them into the garrison or for a comrade beside him.</div>` : ''}`;
      const mercWrap = (
        inner: unknown,
      ) => kcHtml`<div id="po-target-wrap-inner-${c.id}-${ph}" style="max-height:160px;overflow-y:auto;background:#fdf8ee;border:1px solid var(--stone);border-radius:2px;padding:4px">
        ${_destRow(false)}
        ${inner}
        <input type="hidden" id="po-target-${c.id}-${ph}" value="${thisOrElse(target, '')}">
      </div>`;
      if (pd?.blighted) {
        // blighted land raises no living company (R-338), as the turn refuses it; its mercenaries are hired
        const theName = String(thereOrTheTypeError(loc, "'name'").name);
        if (mercRows.length)
          return mercWrap(
            kcHtml`<div style="font-size:.68rem;color:#6a3030;margin-bottom:4px;line-height:1.35">${theName} is blighted: no living companies are raised there, but mercenaries can be hired.</div>${mercRows}`,
          );
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="${theName} is blighted — no living companies are raised there" disabled>`;
      }
      if (!pd || (!pd.canRecruit && !conditionalRecruit)) {
        // No native recruitment here — but if mercenaries are roaming the province, offer those.
        if (mercRows.length)
          return mercWrap(
            kcHtml`<div style="font-size:.68rem;color:#6a3030;margin-bottom:4px;line-height:1.35">Mercenaries can be hired anywhere. Native troops need control of the province.</div>${mercRows}`,
          );
        // (order data for a province means the hero stands somewhere: pd is read only where loc is)
        const why = !pd
          ? 'Province unknown'
          : (pd.armyTypes ?? []).length === 0
            ? `${String(thereOrTheTypeError(loc, "'name'").name)} is not your territory — cannot recruit here`
            : `${String(thereOrTheTypeError(loc, "'name'").name)} is not yours yet — move in with an army in an earlier phase to recruit here if you take control`;
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="${why}" disabled>`;
      }
      const alreadyRecruited = getAlreadyRecruitedThisTurn(c.id, ph);
      // (order data for a province means the hero stands somewhere: pd is read only where loc is)
      const theLoc = thereOrTheTypeError(loc, "'id'");
      // Show the recruit list whenever the province has army types with capacity left this turn.
      // (Don't hard-block on current gold — gold can change across phases and affordability is
      // enforced when the turn resolves.
      const anyRecruitable = (pd.armyTypes ?? []).some(
        (at) => at.maxPerTurn - (alreadyRecruited[`${String(theLoc.id)}:${at.type}`] ?? 0) > 0,
      );
      if (!anyRecruitable) {
        if (mercRows.length) return mercWrap(mercRows);
        const why =
          (pd.armyTypes ?? []).length === 0
            ? `No native recruitable armies in ${String(pd.name)}`
            : `Already recruited the maximum in ${String(pd.name)} this turn`;
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="${why}" disabled>`;
      }
      // Multi-select: use checkboxes rendered as a scrollable list
      const savedSels = theWordsToSplit(thisOrElse(target, '')).split(',').filter(Boolean);
      return kcHtml`<div id="po-target-wrap-inner-${c.id}-${ph}" style="max-height:160px;overflow-y:auto;background:#fdf8ee;border:1px solid var(--stone);border-radius:2px;padding:4px">
        ${conditionalRecruit ? kcHtml`<div style="font-size:.68rem;color:#6a3030;background:#f7ece0;border-radius:2px;padding:3px 5px;margin-bottom:4px;line-height:1.35">⚑ ${theLoc.name} is not yours yet — plan freely. This recruit only takes effect if you <strong>control the province</strong> when the order resolves (e.g. this character seizes it in an earlier phase); otherwise it is skipped.</div>` : ''}
        ${
          /* once you conquer a province earlier in the turn it is yours when the
 recruit resolves, so the garrison is a valid muster target — offer it here too. The engine
 re-checks ownership at resolution (prov.owner===player) before mustering into the garrison. */ ''
        }
        ${_destRow(true)}
        ${mercRows}
        ${(pd.armyTypes ?? []).flatMap((at) => {
          const done = alreadyRecruited[`${String(theLoc.id)}:${at.type}`] ?? 0;
          const remaining = at.maxPerTurn - done;
          if (remaining <= 0) return [];
          const costEach = (at.cost ?? 0) || 2;
          const mv = theMoveTheRecruitListWrites(at);
          // Every checkbox is ONE unit, so every token is `type|1`: the GM engine (and projectedLedArmies)
          // reads the number after `|` as a QUANTITY. The k-th
          // box is checked when the saved order holds at least k tokens of this type (legacy
          // `type|n` tokens count as one each).
          // (a split always gives a first part)
          const _savedOfType = savedSels.filter((v) => (v.split('|')[0] ?? '').trim() === at.type).length;
          return Array.from({ length: remaining }, (_, i) => {
            const val = `${at.type}|1`;
            const chk = _savedOfType > i ? 'checked' : '';
            return kcHtml`<label style="display:flex;align-items:center;gap:6px;padding:2px 4px;font-size:.8rem;cursor:pointer">
              <input type="checkbox" value="${val}" ${chk} onchange="updateRecruitTarget(${kcArg(String(c.id))},${kcArg(ph)})" style="width:auto;margin:0">
              1× ${at.type} (${costEach}g${mv.inside})${mv.after}${
                CREATURE_ARMIES.has(at.type)
                  ? kcHtml` <span style="color:#1d5a1d;font-size:.72rem">[Creature]</span>`
                  : MONSTER_ARMIES.has(at.type)
                    ? kcHtml` <span style="color:#701010;font-size:.72rem">[Monster]</span>`
                    : ''
              }
            </label>`;
          });
        })}
        <input type="hidden" id="po-target-${c.id}-${ph}" value="${thisOrElse(target, '')}">
      </div>`;
    }

    // ── HIRE HERO ──
    case 'Hire Hero': {
      const loc = predictedLocation(c.id, ph);
      const pd = loc ? provOrderData[String(loc.id)] : null;
      // not himself (a hero hired this turn, on his own card), nor one the realm's earlier orders hire already
      const outOfReach = theHeroesOutOfReachOfAHire(c.id, ph);
      const heroesHere = pd?.availableHeroes ?? [];
      const heroes = heroesHere.filter((h) => !outOfReach.has(String(h.id)));
      if (heroes.length === 0) {
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="${loc ? `No ${heroesHere.length ? 'other hero to hire' : 'wandering heroes'} in ${String(loc.name)}` : 'No heroes available'}" disabled>`;
      }
      const opts = heroes.map((h) => {
        // the hero's best skill is DESCRIBED, exactly as the Intelligence report describes it —
        // "legendary for Tactical" — never given as a bare level number.
        const topSkill = heroFameTextP(h);
        // Alignment-distance pricing: wage = 2g +1g per 2 spectrum steps between the hero's
        // alignment and YOUR KINGDOM's. Divine and Undead crowns cannot hire one another
        // (Diplomatic Protocols discovery waives the ban — the GM engine handles that at resolution).
        const kAlign = theAlignmentARealmReadsAs(report.kingdom?.alignment);
        const wage = heroHireWageOfP(h, report);
        if (wage == null)
          return kcHtml`<option value="" disabled>${h.name} (${h.race}/${h.alignment}) — will NOT serve a ${kAlign} crown</option>`;
        // (an alignment the report doesn't give, as its words: no alignment's name)
        const d = alignDistP(kAlign, String(h.alignment));
        const _base = heroHireWage(kAlign, String(h.alignment)),
          _prem = _base != null && wage > _base ? wage - _base : 0;
        const costNote =
          (d <= 1 ? '(kindred outlook' : `(${String(d)} steps from ${kAlign}`) +
          (_prem ? `, +${String(_prem)}g for proven skill)` : d <= 1 ? ' — base rate)' : ')');
        return kcHtml`<option value="${h.id}" ${isTheSavedChoice(target, h.id) ? 'selected' : ''}>${h.name} (${h.race}/${h.alignment}) — best: ${topSkill} — ${theHireListsWordsForAHerosPriceAndWage(h, wage, report)} ${costNote}</option>`;
      });
      // never let the browser silently pre-select the FIRST hero. If the saved target is not one of
      // the heroes listed here (e.g. an earlier-phase move was changed and this character's
      // predicted province — and its heroes — changed with it), show an explicit "choose"
      // placeholder so the player picks again rather than hiring someone they never chose.
      const _hasPick = heroes.some((h) => String(h.id) === String(target) && heroHireWageOfP(h, report) != null);
      const _ph = kcHtml`<option value="" ${_hasPick ? '' : 'selected'}>— choose a hero to hire —</option>`;
      return kcHtml`<select id="po-target-${c.id}-${ph}" onchange="syncHiredHeroCard(${kcArg(String(c.id))},${kcArg(ph)})">${_ph}${opts}</select>`;
    }

    // ── SEND ITEM ──
    case 'Send Item': {
      // A charmed hero sends nothing: `actionsFor` does not offer them Send Item, so this case is
      // unreachable for them, and the engine refuses it outright as well.
      // Predicted item list: starts from the report, then applies every earlier phase's Send Item
      // orders — so an item HANDED TO this character in an earlier phase can be given onward here,
      // and an item already given away no longer appears. Indices match GM resolution order. hand
      // over MORE THAN ONE item at once — tick each item (or "All items") and choose a single
      // recipient. Item ticks write "all" or a comma-separated list of item indices to the hidden
      // po-target field (reusing the shared checkbox helpers).
      const items = predictedItems(c.id, ph);
      const startNames = new Set((c.items ?? []).map((it) => (it ? it.name : it)));
      // A HIRED hero reaches this branch with predictedItems → [], and "none held" would be a claim
      // about a pack the player has not seen. A charmed hero never gets here.
      if (items.length === 0)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="${skillsUnseenP(c) ? `What ${String(c.name)} carries is not known to you until they have joined — you can only send on something you handed them yourself this turn` : 'No items to give (none held, or all given away earlier this turn)'}" disabled>`;
      // ── ADDRESS BY NAME WHEN POSITION CANNOT BE TRUSTED ──────────────────────
      // The tick values are normally indices into the engine's own item list, which is only safe while
      // this form's list and the engine's `c.items` are the same list in the same order. For a hero
      // being HIRED they are not: `predictedItems` can only show what the player handed them this turn,
      // while at resolution that sits at the end of a real pack the player has never seen — so index 0
      // here is a different item there. Those cards tick item NAMES instead (the engine's give_item
      // resolves an id-or-name token), and lose the "All items" box, which would otherwise sweep up the
      // hidden pack the player cannot see and never chose.
      const _giByName = skillsUnseenP(c);
      const _giSaved = theWordsToSplit(thisOrElse(target, '')).split(',').filter(Boolean);
      const _giAll = !_giByName && _giSaved.includes('all');
      const _giBoxes = items.map((it, i) => {
        // A granted Mithril suit is forged to its wearer and cannot be sent on (the turn's own check, src/shared/; the
        // forecasts' replay keeps it on him with "all", R-129). The row still has
        // to be RENDERED — when the tick values are indices into the engine's own item list — so it is
        // shown greyed and disabled rather than dropped, which would slide every later index by
        // one.
        const _bound = anItemIsTheMithrilSuitGrantedToItsWearer(it);
        // (no item throws the TypeError reading its name threw)
        const theItem = thereOrTheTypeError(it, "'name'");
        const _val = _giByName ? theItem.name || '' : String(i);
        const chk = !_bound && (_giAll || _giSaved.includes(_val)) ? 'checked' : '';
        return kcHtml`<label style="display:flex;align-items:center;gap:6px;padding:2px 4px;font-size:.8rem;cursor:${_bound ? 'not-allowed' : 'pointer'};${_bound ? 'opacity:.55' : ''}">
          <input type="checkbox" value="${_val}" ${chk} ${_bound ? 'disabled' : ''} onchange="updateLeaveTarget(${kcArg(String(c.id))},${kcArg(ph)})" style="width:auto;margin:0">
          🔮 ${theItem.name}${itemTierTagP(theItem)}${_bound ? kcHtml` <span style="color:var(--stone)">— bound to its wearer, cannot be sent</span>` : startNames.has(theItem.name) ? '' : ' (received earlier this turn)'}
        </label>`;
      });
      const _giWrap = kcHtml`<div style="background:#fdf8ee;border:1px solid var(--stone);border-radius:2px;padding:4px;max-height:120px;overflow-y:auto">
        ${
          _giByName
            ? kcHtml`<div style="font-size:.68rem;color:var(--stone);padding:2px 4px;border-bottom:1px solid var(--parchment-dark);margin-bottom:2px">Only what you handed ${c.name} this turn is listed — the rest of their pack is not yours to see, or to send on.</div>`
            : kcHtml`<label style="display:flex;align-items:center;gap:6px;padding:2px 4px;font-size:.8rem;cursor:pointer;border-bottom:1px solid var(--parchment-dark);margin-bottom:2px">
          <input type="checkbox" value="all" id="po-leave-all-${c.id}-${ph}" ${_giAll ? 'checked' : ''} onchange="leaveToggleAll(${kcArg(String(c.id))},${kcArg(ph)},this.checked)" style="width:auto;margin:0">
          <strong>All items (${items.length})</strong>
        </label>`
        }
        ${_giBoxes}
        <input type="hidden" id="po-target-${c.id}-${ph}" value="${thisOrElse(target, '')}">
      </div>`;
      // Send Item can reach ANY of your living characters, wherever they stand. A recipient in
      // the SAME province gets the item at once (usable later this turn); one ELSEWHERE receives it
      // at the END of the turn — a courier carries it — ready to use from next turn.
      const loc4 = predictedLocation(c.id, ph);
      // A CHARMED hero is not a valid recipient — you may not hand items to a mind
      // you have merely borrowed. (`_hiddenSkills` is the charm placeholder; the engine refuses the
      // real hero as a recipient too, so a stale draft naming one cannot slip an item across.)
      const chars = orderTargetCharsP(report, ph).filter(
        (x) => x.id !== c.id && x.player === c.player && !x._hiddenSkills,
      );
      if (chars.length === 0)
        return kcHtml`${_giWrap}
        <input id="po-extra-${c.id}-${ph}" type="text" value="" placeholder="No other characters to send to" disabled>`;
      const recipOpts = chars.map((x) => {
        // Name the province each recipient is in at this phase (projected from
        // earlier-phase moves) instead of a bare "elsewhere".
        const _xl = predictedLocation(x.id, ph),
          _xn = (_xl?.name ?? '') || 'unknown province';
        const _same = _xl?.id === loc4?.id;
        const _where = _same ? `here in ${_xn} — at once` : `in ${_xn} — arrives end of turn`;
        return kcHtml`<option value="${x.id}" ${isTheSavedChoice(extra, x.id) ? 'selected' : ''}>${x.name} (${_where}${preOrderTagP(x)})</option>`;
      });
      return kcHtml`${_giWrap}
        <select id="po-extra-${c.id}-${ph}" style="margin-top:4px">${recipOpts}</select>`;
    }

    // ── LEAVE / TRANSFER ARMY ──
    case 'Leave/Transfer Army': {
      // the list of armies this character LEADS at this phase — projected from earlier-phase
      // Recruit / Pick Up (added) and Leave/Transfer / Disband (removed) orders, so an army handed
      // off or disbanded earlier no longer shows, and one gained earlier does.
      const baseArmies = projectedLedArmies(c.id, ph);
      const savedTgts = theWordsToSplit(thisOrElse(target, '')).split(',').filter(Boolean);
      // Where is this character predicted to be at this phase (accounting for earlier-phase moves)?
      const cLoc = predictedLocation(c.id, ph);
      const cLocId = cLoc ? cLoc.id : null;
      const ownedIds = new Set((report.ownedProvinces ?? []).map((p) => p.id));
      // Garrison recipient: allowed outright in a province you OWN now, and ALSO offered
      // CONDITIONALLY in a province you don't yet own — you may seize it earlier this turn. The GM
      // engine re-checks ownership (prov.owner===player) when the order resolves and simply skips
      // the garrison if you don't control the province by then (the troops stay under command).
      const ownsHere = cLocId != null && ownedIds.has(cLocId);
      const canGarrison = cLocId != null; // offer garrison wherever this character stands this phase
      // Recipients: only the player's OWN characters predicted to be in the SAME province this
      // phase.
      // (orderTargetCharsP drops anyone who fell — report.characters still carries a hero killed
      // this turn so the Chronicle can print their last section; neutral and enemy characters are
      // never in report.characters at all.)
      const othersHere = orderTargetCharsP(report, ph).filter((x) => {
        if (x.id === c.id) return false;
        const xl = predictedLocation(x.id, ph);
        return xl && cLocId != null && xl.id === cLocId;
      });
      const recipParts: KcSafeHtml[] = [];
      if (canGarrison) {
        // (a hero who stands somewhere has a place: cLocId is read only where cLoc is)
        const theName = (thereOrTheTypeError(cLoc, "'name'").name ?? '') || 'province';
        recipParts.push(
          kcHtml`<option value="-1" ${extra === '-1' || !extra ? 'selected' : ''}>${ownsHere ? `Garrison in ${theName}` : `Garrison in ${theName} \u2691 (only if you control it when this resolves)`}</option>`,
        );
      }
      othersHere.forEach((x) =>
        recipParts.push(
          kcHtml`<option value="${x.id}" ${isTheSavedChoice(extra, x.id) ? 'selected' : ''}>${x.name}${preOrderTagP(x)}</option>`,
        ),
      );
      if (recipParts.length === 0)
        recipParts.push(
          kcHtml`<option value="" disabled selected>No valid recipient here — place another of your characters here first</option>`,
        );
      const recipOpts = recipParts;
      const allChk = savedTgts.includes('all') ? 'checked' : '';
      // ALWAYS offer an "All armies" option, even when the projected army list is empty. A
      // character may gain armies earlier in this SAME phase in ways the order form can't foresee
      // (e.g. a successful Skeletal Armies cast, Elemental Summon, Control Undead, or mercenary hire).
      // The GM resolves "all" against the character's ACTUAL armies at that phase, so it correctly
      // moves whatever they hold when the order fires — nothing if they gained none.
      if (baseArmies.length === 0) {
        return kcHtml`<div style="background:#fdf8ee;border:1px solid var(--stone);border-radius:2px;padding:4px">
          <div style="font-size:.68rem;color:#6a3030;margin-bottom:4px;line-height:1.35">No armies to leave right now, but you can still queue <strong>All armies</strong> in case this character gains a force earlier this phase (e.g. Skeletal Armies).</div>
          <label style="display:flex;align-items:center;gap:6px;padding:2px 4px;font-size:.8rem;cursor:pointer">
            <input type="checkbox" value="all" id="po-leave-all-${c.id}-${ph}" ${allChk} onchange="leaveToggleAll(${kcArg(String(c.id))},${kcArg(ph)},this.checked)" style="width:auto;margin:0">
            <strong>All armies</strong>
          </label>
          <input type="hidden" id="po-target-${c.id}-${ph}" value="${thisOrElse(target, '')}">
        </div>
        <select id="po-extra-${c.id}-${ph}" style="margin-top:4px" onchange="setTimeout(refreshAllMoveModeNotes,0)">${recipOpts}</select>`;
      }
      const ticks = theBoxesAHandOverOrADisbandTicks(baseArmies, savedTgts);
      const checkboxes = baseArmies.map((a, i) => {
        const val = (a.unitName ?? '') || a.type;
        const chk = ticks.has(i) ? 'checked' : '';
        return kcHtml`<label style="display:flex;align-items:center;gap:6px;padding:2px 4px;font-size:.8rem;cursor:pointer">
          <input type="checkbox" value="${val}" data-kind="${a.type}" data-name="${a.unitName ?? ''}" ${chk} onchange="updateLeaveTarget(${kcArg(String(c.id))},${kcArg(ph)})" style="width:auto;margin:0">
          ${armyLabel(a)}
        </label>`;
      });
      return kcHtml`<div style="background:#fdf8ee;border:1px solid var(--stone);border-radius:2px;padding:4px;max-height:120px;overflow-y:auto">
        <label style="display:flex;align-items:center;gap:6px;padding:2px 4px;font-size:.8rem;cursor:pointer;border-bottom:1px solid var(--parchment-dark);margin-bottom:2px">
          <input type="checkbox" value="all" id="po-leave-all-${c.id}-${ph}" ${allChk} onchange="leaveToggleAll(${kcArg(String(c.id))},${kcArg(ph)},this.checked)" style="width:auto;margin:0">
          <strong>All armies</strong>
        </label>
        ${checkboxes}
        <input type="hidden" id="po-target-${c.id}-${ph}" value="${thisOrElse(target, '')}">
      </div>
      <select id="po-extra-${c.id}-${ph}" style="margin-top:4px" onchange="setTimeout(refreshAllMoveModeNotes,0)">${recipOpts}</select>`;
    }

    // ── DISBAND ARMY ── ── RELEASE HERO ── dismiss this hero from your service; they become a
    // wandering hero (keeping every magic item they carry) and take no further orders this turn.
    // Refused if they lead any army at that phase — hand the troops off or disband them first.
    case 'Release Hero': {
      if (c.isKing)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="A king cannot release himself" disabled>`;
      const led = projectedLedArmies(c.id, ph);
      const warn = led.length
        ? kcHtml`<div style="font-size:.72rem;color:#a33;margin-top:2px">⚠ ${c.name} is still leading ${led.length} unit${led.length !== 1 ? 's' : ''} at this phase — the release will be refused unless they are handed off (Leave/Transfer Army) or disbanded in an earlier phase.</div>`
        : '';
      return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Releases ${c.name} from your service — no wage from next turn" readonly>
        <div style="font-size:.72rem;color:var(--stone);margin-top:2px">${c.name} becomes a wandering hero, keeping their magic items, and cannot be re-hired this turn. Later phases' orders for them are dropped.</div>${warn}`;
    }
    case 'Disband Army': {
      // Item 7/11: the armies this character LEADS at this phase — including any PICKED UP or
      // RECRUITED earlier this turn, and minus any handed off or disbanded earlier this turn.
      const armies = projectedLedArmies(c.id, ph);
      if (armies.length === 0)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="No armies to disband" disabled>`;
      const savedTgts = theWordsToSplit(thisOrElse(target, '')).split(',').filter(Boolean);
      const ticks = theBoxesAHandOverOrADisbandTicks(armies, savedTgts);
      const checkboxes = armies.map((a, i) => {
        const val = (a.unitName ?? '') || a.type;
        const chk = ticks.has(i) ? 'checked' : '';
        return kcHtml`<label style="display:flex;align-items:center;gap:6px;padding:2px 4px;font-size:.8rem;cursor:pointer">
          <input type="checkbox" value="${val}" data-kind="${a.type}" data-name="${a.unitName ?? ''}" ${chk} onchange="updateLeaveTarget(${kcArg(String(c.id))},${kcArg(ph)})" style="width:auto;margin:0">
          ${armyLabel(a)}
        </label>`;
      });
      const allChk = savedTgts.includes('all') ? 'checked' : '';
      return kcHtml`<div style="background:#fff0f0;border:1px solid #c84a4a;border-radius:2px;padding:4px">
        <div style="font-size:.72rem;color:#701010;margin-bottom:4px">⚠ Disbanded armies become wandering mercenaries — they may move away or retire (25% chance/turn). On land they walk toward the nearest capital a Neutral realm holds, and wait there.</div>
        <label style="display:flex;align-items:center;gap:6px;padding:2px 4px;font-size:.8rem;cursor:pointer;border-bottom:1px solid #f0c0c0;margin-bottom:2px">
          <input type="checkbox" value="all" id="po-leave-all-${c.id}-${ph}" ${allChk} onchange="leaveToggleAll(${kcArg(String(c.id))},${kcArg(ph)},this.checked)" style="width:auto;margin:0">
          <strong>All armies</strong>
        </label>
        ${checkboxes}
        <input type="hidden" id="po-target-${c.id}-${ph}" value="${thisOrElse(target, '')}">
      </div>`;
    }

    // ── PICK UP ARMY ──
    case 'Pick Up Army': {
      // pick up unled GARRISON units the same way Leave/Transfer lists armies — tick "All", or tick
      // a selection. The hidden field carries "all" or a comma-separated list of garrison indices
      // (g:0,g:2,…). Reuses updateLeaveTarget / leaveToggleAll (shared checkbox helpers) via the
      // same po-leave-all-… id. Mercenaries are still hired through Recruit Armies; armies led by
      // another of your characters move via Leave/Transfer Army.
      const loc2 = predictedLocation(c.id, ph);
      // the garrison as it will stand at THIS phase — armies left to the garrison in an earlier
      // phase (or by another of your characters in this very phase) are offered for pick-up.
      // R-180: only the garrison of a province his realm holds, as the turn takes up none other
      if (loc2 && !aPickUpTakesTheGarrisonOf(report, loc2.id))
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="Pick Up Army takes only the garrison of a province your realm holds, and your realm does not hold ${loc2.name}" disabled>`;
      const garrArr = loc2 ? projectedGarrison(loc2.id, ph, true, c.id) : [];
      if (garrArr.length === 0)
        return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="" placeholder="No garrison armies here to pick up (hire mercenaries via Recruit Armies)" disabled>`;
      const savedTgts = theWordsToSplit(thisOrElse(target, '')).split(',').filter(Boolean);
      const allSel = savedTgts.includes('all');
      const checkboxes = garrArr.map((a, i) => {
        const val = `g:${String(i)}`;
        const chk = allSel || savedTgts.includes(val) ? 'checked' : '';
        return kcHtml`<label style="display:flex;align-items:center;gap:6px;padding:2px 4px;font-size:.8rem;cursor:pointer">
          <input type="checkbox" value="${val}" ${chk} onchange="updateLeaveTarget(${kcArg(String(c.id))},${kcArg(ph)})" style="width:auto;margin:0">
          ${armyLabel(a)} — garrison
        </label>`;
      });
      return kcHtml`<div style="background:#fdf8ee;border:1px solid var(--stone);border-radius:2px;padding:4px;max-height:120px;overflow-y:auto">
        <label style="display:flex;align-items:center;gap:6px;padding:2px 4px;font-size:.8rem;cursor:pointer;border-bottom:1px solid var(--parchment-dark);margin-bottom:2px">
          <input type="checkbox" value="all" id="po-leave-all-${c.id}-${ph}" ${allSel ? 'checked' : ''} onchange="leaveToggleAll(${kcArg(String(c.id))},${kcArg(ph)},this.checked)" style="width:auto;margin:0">
          <strong>All garrison armies (${garrArr.length})</strong>
        </label>
        ${checkboxes}
        <input type="hidden" id="po-target-${c.id}-${ph}" value="${thisOrElse(target, '')}">
      </div>`;
    }

    default:
      return kcHtml`<input id="po-target-${c.id}-${ph}" type="text" value="${thisOrElse(target, '')}" placeholder="Details / notes">`;
  }
}

// Helper: update hidden leave target from checkboxes
export function updateLeaveTarget(charId: unknown, ph: unknown): void {
  const wrap = document.querySelector(`#po-target-${String(charId)}-${String(ph)}`)?.parentElement;
  if (!wrap) return;
  const allChk = document.getElementById(`po-leave-all-${String(charId)}-${String(ph)}`);
  if (allChk instanceof HTMLInputElement) allChk.checked = false; // deselect 'all' when individual checked
  const checked = [...wrap.querySelectorAll('input[type=checkbox]:not([value=all]):checked')]
    .filter((cb) => cb instanceof HTMLInputElement)
    .map((cb) => cb.value);
  const hidden = document.getElementById(`po-target-${String(charId)}-${String(ph)}`);
  if (hidden instanceof HTMLInputElement) hidden.value = checked.join(',');
  // a hand-over's or a Disband's boxes (each carries its company's kind and name) then tick the companies the turn
  // moves on those names (R-170): ticking a nameless company of a kind ticks the first company of that kind
  const boxes = [...wrap.querySelectorAll('input[type=checkbox][data-kind]')].filter(
    (cb) => cb instanceof HTMLInputElement,
  );
  if (boxes.length) {
    const ticks = theBoxesAHandOverOrADisbandTicks(
      boxes.map((cb) => {
        const name = cb.getAttribute('data-name');
        return { type: cb.getAttribute('data-kind'), unitName: name === '' ? null : name };
      }),
      checked,
    );
    boxes.forEach((cb, i) => {
      cb.checked = ticks.has(i);
    });
  }
  setTimeout(refreshAllMoveModeNotes, 0); // the host a later move sets out with has changed
}
// The boxes of a hand-over's or a Disband's companies (`column`, as he leads them at the phase) its names tick: the
// companies the turn moves, the first company of each name or kind (R-170: the turn's own rule); "all" ticks every box.
function theBoxesAHandOverOrADisbandTicks(
  column: readonly { readonly type?: string | null | undefined; readonly unitName?: string | null | undefined }[],
  names: readonly string[],
): ReadonlySet<number> {
  const theNames = names.map((n) => n.trim()).filter(Boolean);
  if (theNames.includes('all')) return new Set(column.map((_, i) => i));
  return new Set(theCompaniesTheNamesOfAHandOverOrADisbandTake(column, theNames));
}
export function leaveToggleAll(charId: unknown, ph: unknown, checked: unknown): void {
  const wrap = document.querySelector(`#po-target-${String(charId)}-${String(ph)}`)?.parentElement;
  if (!wrap) return;
  wrap.querySelectorAll('input[type=checkbox]:not([value=all])').forEach((cb) => {
    if (cb instanceof HTMLInputElement) cb.checked = false;
  });
  const hidden = document.getElementById(`po-target-${String(charId)}-${String(ph)}`);
  if (hidden instanceof HTMLInputElement) hidden.value = checked ? 'all' : '';
  setTimeout(refreshAllMoveModeNotes, 0); // the host a later move sets out with has changed
}

// Helper: update hidden recruit target from checkboxes
export function updateRecruitTarget(charId: unknown, ph: unknown): void {
  const wrap = document.getElementById(`po-target-wrap-inner-${String(charId)}-${String(ph)}`);
  if (!wrap) return;
  const checked = [...wrap.querySelectorAll('input[type=checkbox]:checked')]
    .filter((cb) => cb instanceof HTMLInputElement)
    .map((cb) => cb.value);
  // Destination token: only written when a non-default destination is chosen.
  const destSel = wrap.querySelector('.po-recruit-dest');
  if (destSel instanceof HTMLSelectElement && destSel.value && destSel.value !== 'to:self') checked.push(destSel.value);
  const hidden = document.getElementById(`po-target-${String(charId)}-${String(ph)}`);
  if (hidden instanceof HTMLInputElement) hidden.value = checked.join(',');
  setTimeout(refreshAllMoveModeNotes, 0); // recruits change what a later move has to carry
}
