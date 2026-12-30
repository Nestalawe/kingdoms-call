import {
  KC_A_COMMANDERS_MARCH_AND_NAVAL_MASTERY_ON_THE_GROUND_AND_AT_SEA,
  KC_HEX_DIRS,
  KC_UNIT_CLASS,
} from '../../content/kingdoms-call-data.ts';
import {
  aHandOverOnOpenWaterIsRefusedOnTheAccountOf,
  aColumnIsTurnedBackAtANeutralRealmsBorder,
  aColumnIsTurnedBackWhereANeutralRealmsHostStands,
  aColumnLeadingShipsMayNotStepFromLandToLand,
  aMercenaryBandIsNotHiredIntoAFullColumn,
  aProvinceIsSafePassageForARealmsColumn,
  canEnterTerrain,
  normaliseAction,
  seaLiftOfAColumn,
  takesHalfAHullAboard,
  theAlignmentOrdersByTheNameTheFormWrites,
  theCompaniesALeaderTakesAboardOnOpenWater,
  theCompaniesALeaderTakesUpToHisBeastCommandsRoom,
  theFirstStepOfAShortestRouteAColumnMayTake,
  theGarrisonPlacesAPickUpTakes,
  theHeroesWhoMustActFirstInAPhase,
  theHexNextToAProvinceInADirection,
  theItemsASendItemOrderHandsOver,
  theMasteryTierATrainedLevelGives,
  theMovePointsAPoolHasLeftOnceItsMaximumChanges,
  theMovePoolAStepSpends,
  theMovePoolsOfAColumn,
  theOrderTheHeroesActInAPhase,
  theRisenDeadFollowAHandOverTo,
  theMostBeastsALeaderLeads,
  theRoomALeadersBeastCommandLeaves,
  theStepAColumnTakesTowardAFarProvince,
  whatAMarchsOrderNames,
  theCompanyANameOfAHandOverOrADisbandTakes,
  whereAHandOversRisenDeadGo,
  whereARecruitedCompanyMusters,
  doesADeclarationOfWarStandFromTheFirstPhase,
  theCompaniesABloodOfferingGivesAndRaises,
  itemSlot,
  theWildHuntSourceAnOrderBindsFrom,
  doesTheOrderNameTheRiteOfTheLey,
  theProvinceALeyOrderNames,
  normaliseEquipment,
  putOnTheItemsAnEquipItemsOrderNames,
  settleTheItemsGainedAmongThoseHeCarries,
  anItemIsAPhilosophersStone,
  thePhilosophersStoneFindsACompanyToRaise,
  theVowWhoseBondForbidsAHeroToLeadCompanies,
} from '../../shared/the-engines-rules-the-player-portal-shares.ts';

// The order form's forecasts: where a hero will stand, what he will carry and what he will lead, and what a
// province's garrison will hold, after the orders the form holds for the phases before. They read only
// what they are handed: the report, and the orders the form holds (`orders`, the page's snapshot of its fields as a
// forecast is asked: the-orders-the-form-holds-handed-to-its-forecasts.ts). They read no field of the page.

/** A company as the report shows it and the forecasts carry it: its type, quality, name and race, the marks the turn's
 *  rules read, and the forecasts' own marks (a band hired, a company an earlier order makes). */
export interface ACompanyAsTheFormCarriesIt {
  readonly type: string;
  readonly quality?: string | undefined;
  readonly unitName?: string | undefined;
  readonly race?: string | null | undefined;
  readonly skeletal?: boolean | undefined;
  readonly temporary?: boolean | undefined;
  readonly wildHunt?: boolean | undefined;
  readonly wildHuntUntil?: unknown;
  /** its pace and how it moves, as the report gives them: a led company's under its leader, an unled one's own */
  readonly moveRate?: number | null | undefined;
  readonly moveKind?: string | undefined;
  /** its pace with no leader (the realm's roads counted), which it keeps whoever leads it; none where the report gives
   *  none */
  readonly itsPaceUnled?: number | null | undefined;
  readonly _merc?: boolean | undefined;
  readonly _projected?: boolean | undefined;
}
/** A hero's levels by skill as the report gives them. */
export type TheLevelsBySkill = Readonly<Partial<Record<string, number>>>;
/** A hero's effective levels by skill as the report gives them (skillEff): the total, and the items' bonus and the
 *  aura it counts. */
export type TheEffectiveLevelsBySkill = Readonly<
  Partial<
    Record<
      string,
      {
        readonly total?: unknown;
        readonly items?: number | undefined;
        readonly aura?: number | undefined;
        /** The levels his realm's alignment's rules add (R-261); none in a report from before them. */
        readonly rules?: number | undefined;
      }
    >
  >
>;
/** A hero as the skill readers read him: his levels and his effective levels. */
export interface AHerosSkillsAsTheFormReadsThem {
  readonly skills?: TheLevelsBySkill | null | undefined;
  readonly skillEff?: TheEffectiveLevelsBySkill | null | undefined;
}
/** An item a hero carries, as the Send Item order names it and the order form's item fields read it (the rules' item: a
 *  report's item always has its name), or none. */
export type AnItemAHeroCarries =
  | (NonNullable<Parameters<typeof theItemsASendItemOrderHandsOver>[0][number]> &
      NonNullable<Parameters<typeof itemSlot>[0]> & {
        readonly equipped?: boolean | undefined;
        readonly desc?: string | undefined;
        readonly effect?:
          { readonly stat?: string | undefined; readonly spell?: string | undefined } | null | undefined;
      })
  | null
  | undefined;
/** What a hero adds to the pace of a column he leads: his March to each land company that doesn't fly, his Naval to each
 *  ship, and his minor titles' move points to his land and his sea pool. */
export interface WhatAHeroAddsToAPace {
  readonly toALandCompany: number;
  readonly toAShip: number;
  readonly toHisLandPool: number;
  readonly toHisSeaPool: number;
}
/** A hero as the forecasts read him from the report (a pre-order card's id is words: 'hired_77_via_1_ph0'). */
export interface AHeroAsTheFormsForecastsReadHim extends AHerosSkillsAsTheFormReadsThem {
  readonly id: number | string;
  readonly name?: string | undefined;
  readonly alive?: boolean | undefined;
  readonly alignment?: string | null | undefined;
  readonly race?: string | null | undefined;
  /** the vow he holds (a Good hero's: one may forbid him to lead companies) */
  readonly vow?: string | null | undefined;
  readonly hiredInPhase?: number | null | undefined;
  readonly effectiveSpeed?: unknown;
  readonly effectiveSeaSpeed?: unknown;
  /** What he adds to the pace of a column he leads (none in a report from before it, or on a pre-order card). */
  readonly whatHeAddsToAPace?: WhatAHeroAddsToAPace | null | undefined;
  readonly locationId?: number | null | undefined;
  readonly locationName?: string | undefined;
  readonly armies?: readonly ACompanyAsTheFormCarriesIt[] | null | undefined;
  readonly items?: readonly AnItemAHeroCarries[] | null | undefined;
  /** his levels and his pack hidden from the realm: a hero charmed into its service (he spends none of his items) */
  readonly _hiddenSkills?: unknown;
}
/** A province of the report's map as the march forecast reads it: its place, ground and owner, the heroes seen
 *  there, and whether the realm knows of defenders holding it with no commander (R-521). */
interface AProvinceOfTheReportsMap {
  readonly id: number;
  readonly row: number;
  readonly col: number;
  readonly terrain: string;
  readonly name?: string | undefined;
  readonly owner?: number | null | undefined;
  readonly defendersWithNoCommander?: unknown;
  readonly characters?:
    | readonly ({
        readonly isWanderer?: unknown;
        readonly isNeutralGuard?: unknown;
        readonly isOwn?: unknown;
        readonly ownerName?: string | null | undefined;
        readonly armyBand?: unknown;
      } | null)[]
    | null
    | undefined;
}
/** A realm the report knows, and its relation with the reader's. */
interface ARealmTheReportKnows {
  readonly index?: unknown;
  readonly name?: string | null | undefined;
  readonly relation?: string | null | undefined;
}
/** A province's part of the report's order data, as the forecasts read it. */
/** A wild province a Wild Hunt at a ritual site may bind from (R-379), as the report lists it: its id and name,
 *  the beast it gives and the price of one. */
export interface AWildHuntSourceTheReportLists {
  readonly id: number;
  readonly name?: string | undefined;
  readonly type: string;
  readonly cost: number;
}
export interface AProvincesOrderData {
  readonly wildHuntSources?: readonly AWildHuntSourceTheReportLists[] | null | undefined;
  readonly garrisonArmies?: readonly ACompanyAsTheFormCarriesIt[] | null | undefined;
  /** The companies it raises, each with its pace unled. */
  readonly armyTypes?:
    | readonly ({ readonly type?: unknown; readonly moveRate?: number | null | undefined } | null | undefined)[]
    | null
    | undefined;
}
/** A mercenary band the report shows roaming a province (mercIntel). */
export interface AMercenaryBandTheReportShows {
  readonly id: number | string;
  readonly type: string;
  readonly quality?: string | undefined;
  readonly unitName?: string | undefined;
  readonly race?: string | null | undefined;
  readonly moveRate?: number | null | undefined;
}
/** The report as the forecasts read it: every part optional, as an older report (or none, read as `{}`) may lack it. */
export interface TheReportAsTheFormsForecastsReadIt {
  readonly playerIndex?: number | null | undefined;
  readonly characters?: readonly AHeroAsTheFormsForecastsReadHim[] | null | undefined;
  readonly mercIntel?: readonly AMercenaryBandTheReportShows[] | null | undefined;
  readonly ownedProvinces?: readonly { readonly id: unknown }[] | null | undefined;
  readonly kingdom?: { readonly alignment?: string | null | undefined } | null | undefined;
  readonly diplomacy?:
    { readonly known?: readonly (ARealmTheReportKnows | null)[] | null | undefined } | null | undefined;
  readonly worldMeta?:
    | { readonly provinces: readonly AProvinceOfTheReportsMap[]; readonly cols: number; readonly rows: number }
    | null
    | undefined;
  readonly provinceOrderData?: Readonly<Partial<Record<string, AProvincesOrderData>>> | null | undefined;
}
/** One phase's order of a hero as the page's snapshot holds it (the-orders-the-form-holds-handed-to-its-forecasts.ts):
 *  each part the form shows a field for, the field's value, and a Recruit's boxes. */
interface AnOrderAsTheFormsForecastsReadIt {
  readonly action?: unknown;
  readonly target?: unknown;
  readonly extra?: unknown;
  readonly recruit?: { readonly musterTo: unknown; readonly ticked: readonly unknown[] } | undefined;
}
/** The orders the form holds, as the forecasts read them (theOrderField, theRecruitBoxesOf). */
export interface TheOrdersAsTheFormsForecastsReadThem {
  readonly byHero?:
    | Readonly<Partial<Record<string, readonly (AnOrderAsTheFormsForecastsReadIt | null | undefined)[]>>>
    | null
    | undefined;
  readonly declarations?: unknown;
  /** The captives whose ransom the form pays (Pay the Ransom), by id. */
  readonly ransoms?: readonly string[] | undefined;
}
/** Where a hero will stand: the province's id (the report's, so none where it gives none) and its name. */
export interface WhereAHeroStands {
  readonly id: number | null | undefined;
  readonly name: string | undefined;
}
/** A company the phase's orders add to a garrison, with the hero who adds it. */
interface WhatAHeroAddsToAGarrison {
  readonly hero: AHeroAsTheFormsForecastsReadHim;
  readonly units: readonly ACompanyAsTheFormCarriesIt[];
}
/** The companies a hero's order of a phase puts in a comrade's column, as the replay's walk gives them: recruited under
 *  his banner, or handed over (the Move note names them). */
interface ACompanysWayToAComrade {
  readonly from: AHeroAsTheFormsForecastsReadHim;
  readonly to: AHeroAsTheFormsForecastsReadHim;
  readonly how: 'recruited for him' | 'handed over';
  readonly companies: readonly ACompanyAsTheFormCarriesIt[];
}

/** A field's value as the page holds it, read for its words where the code splits or trims it, or hands it to a rule
 *  that does: words (an input's or a select's value is), handed back as they are; any other value throws the TypeError
 *  `.split`, `.trim` or `.startsWith` throws on it. */
export function theWordsAFieldHolds(value: unknown): string {
  if (typeof value === 'string') return value;
  throw new TypeError(`an order's field holds ${typeof value}, not words`);
}
/** A field's value as `|| ''` read it: the value, or no words where it is falsy (typed as any value, as the field's is). */
export function theFieldOrNoWords(value: unknown): unknown {
  if (value) return value;
  return '';
}
/** Any value in words, as String writes it (a field's value, a hero's id as the form holds it). */
export function inWords(value: unknown): string {
  return String(value);
}
/** The element of `list` at `i`, a place the code has just made sure of; none throws the TypeError reading a field of
 *  it threw. */
function theOneAt<T>(list: readonly T[], i: number): T {
  const one = list[i];
  if (one === undefined) throw new TypeError(`no element at ${String(i)} of a list of ${String(list.length)}`);
  return one;
}
/** The companies the replay gives `char` (it gives every hero of the report a column); none throws the TypeError
 *  reading the list threw. */
function theColumnTheReplayGivesHim(
  armies: ReadonlyMap<AHeroAsTheFormsForecastsReadHim, ACompanyAsTheFormCarriesIt[]>,
  char: AHeroAsTheFormsForecastsReadHim,
): ACompanyAsTheFormCarriesIt[] {
  const column = armies.get(char);
  if (column === undefined) throw new TypeError(`the replay gives the hero ${String(char.id)} no column`);
  return column;
}
/** The numbers the form reads of an alignment order's row (`order`, ALIGN_ACTIONS' or theAlignmentOrdersByTheNameTheFormWrites'
 *  by its name), each read as it is asked: no row throws the TypeError reading its numbers threw, and a number the row
 *  doesn't state, or states as words, throws a TypeError (every row the form reads states it as a number); the Wild
 *  Hunt's grade, which the row states as words, throws one where the row states it as a number. */
export function theNumbersOfTheRow(
  order: ReturnType<typeof theAlignmentOrdersByTheNameTheFormWrites>[string] | undefined,
): {
  readonly theWildHuntsBeasts: { readonly value: number };
  readonly thePriceOfWordFromAProvince: { readonly value: number };
  readonly thePrice: { readonly value: number };
  readonly theWildHuntsGrade: { readonly value: string };
} {
  if (order === undefined) throw new TypeError('the form reads the numbers of an alignment order it has no row of');
  const theNumber = (what: string): { readonly value: number } => {
    const stated = order.theNumbers[what]?.value;
    if (typeof stated !== 'number') throw new TypeError(`the row of ${order.name} states no number ${what}`);
    return { value: stated };
  };
  return {
    get theWildHuntsBeasts() {
      return theNumber('theWildHuntsBeasts');
    },
    get thePriceOfWordFromAProvince() {
      return theNumber('thePriceOfWordFromAProvince');
    },
    get thePrice() {
      return theNumber('thePrice');
    },
    get theWildHuntsGrade() {
      const stated = order.theNumbers['theWildHuntsGrade']?.value;
      if (typeof stated !== 'string') throw new TypeError(`the row of ${order.name} states no grade theWildHuntsGrade`);
      return { value: stated };
    },
  };
}

// The orders the form holds, as the page hands them: `byHero`, by the hero's id (as a string), his order of each phase,
// with the part of each field the form shows (`action`, `target`, `extra`: the field's value as the page holds it; a part
// the form shows no field for is absent) and, for a Recruit's boxes, `recruit` ({ musterTo: its "Muster to" or null,
// ticked: each ticked box's value }); `declarations`, the declarations of war and treaties the form holds, by realm, or
// null. The field `part` of the hero `heroId`'s order of the phase `ph`, as the statements below read a field ({ value }),
// or null where the form shows none.
export function theOrderField(
  orders: TheOrdersAsTheFormsForecastsReadThem,
  part: 'action' | 'target' | 'extra',
  heroId: unknown,
  ph: number,
): { value: unknown } | null {
  const order = orders.byHero?.[String(heroId)]?.[ph];
  return order && part in order ? { value: order[part] } : null;
}
// The Recruit's boxes of the hero `heroId`'s order of the phase `ph` ({ dest: its "Muster to" as { value } or null,
// ticked: each ticked box as { value } }), or null where the form shows none.
function theRecruitBoxesOf(
  orders: TheOrdersAsTheFormsForecastsReadThem,
  heroId: unknown,
  ph: number,
): { dest: { value: unknown } | null; ticked: { value: unknown }[] } | null {
  const order = orders.byHero?.[String(heroId)]?.[ph];
  const boxes = order?.recruit;
  if (!boxes) return null;
  return {
    dest: boxes.musterTo === null ? null : { value: boxes.musterTo },
    ticked: boxes.ticked.map((value) => ({ value })),
  };
}

// the army list a character is LEADING at the start of a given phase, projected from the report by
// replaying every earlier-phase order that adds or removes armies — Recruit and Pick Up
// (add), Leave/Transfer and Disband (remove). This is what the Leave/Transfer and Disband forms show,
// so an army handed off or disbanded in an earlier phase does not appear, and one recruited or
// picked up earlier does. (predictedLocation already accounts for earlier moves / conquests, so the
// recipient and garrison-eligibility lists reflect where the character will actually be.) Armies
// TRANSFERRED to this character by ANOTHER of yours earlier this turn — a Leave/Transfer handed over, or
// a Recruit mustered "to:<this id>" — ARE projected in, through chains of any length (see projectedLedArmies).
// The units a Recruit order actually produces, in the ORDER the engine creates them: mercenary
// bands first (hired from the province's roaming bands, keeping their own name and quality), then
// native recruits at Average. Blood Offering, Leave/Transfer and Disband all address units by INDEX
// into the character's army list, so a projection that skipped mercenaries would both hide a band
// hired earlier in the turn and shift every index after it.
export const GARRISON_UNIT_TYPES_P = new Set(KC_UNIT_CLASS.garrison);
export function _projRecruitUnits(
  report: TheReportAsTheFormsForecastsReadIt | null | undefined,
  tokens: readonly unknown[] | null | undefined,
  provId?: unknown,
): ACompanyAsTheFormCarriesIt[] {
  const out: ACompanyAsTheFormCarriesIt[] = [];
  const mercs = report?.mercIntel ?? [];
  const toks = (tokens ?? []).map((t) => inWords(theFieldOrNoWords(t)).trim()).filter(Boolean);
  // The engine walks the PROVINCE'S band list and hires whichever are ticked, so bands join in that
  // list's order — not the order the boxes happen to be ticked in. Mirror that exactly.
  const _picked = new Set(toks.filter((t) => t.startsWith('merc:')));
  mercs.forEach((m) => {
    if (_picked.has(`merc:${String(m.id)}`))
      out.push({
        type: m.type,
        quality: (m.quality ?? '') || 'Average',
        unitName: m.unitName,
        race: (m.race ?? '') || null,
        itsPaceUnled: m.moveRate,
        _merc: true,
      });
  });
  const _known = new Set(mercs.map((m) => `merc:${String(m.id)}`));
  _picked.forEach((t) => {
    if (!_known.has(t)) out.push({ type: 'Mercenary band', quality: 'Average', unitName: 'a hired band', _merc: true });
  }); // band no longer in view — still occupies its slot
  toks.forEach((v) => {
    if (!v || v === 'all' || v.startsWith('to:') || v.startsWith('merc:')) return;
    // one recruit token = ONE unit (the `|n` suffix is not a quantity here).
    const bar = v.indexOf('|');
    const type = bar >= 0 ? v.slice(0, bar) : v;
    const raised = (report?.provinceOrderData?.[String(provId)]?.armyTypes ?? []).find((at) => at?.type === type);
    out.push({ type, quality: 'Average', itsPaceUnled: raised?.moveRate });
  });
  return out;
}

// ── THE COMPANIES A RECRUIT, A HAND-OVER AND A PICK UP MOVE (R-129) ────
// Where each goes is the turn's own rule (src/shared/), asked on the companies as the report shows them: their marks
// (skeletal, temporary, wildHunt: the names the rules read) carried with them through the replay.
const asTheReportShowsIt = (a: ACompanyAsTheFormCarriesIt) => a;
// A company as the forecasts carry it: its type, quality, name and race, and the marks the turn's rules read.
// `itsPaceUnled` its pace with no leader: the one it carries, or an unled company's own.
function theCompanyAsTheFormCarriesIt(a: ACompanyAsTheFormCarriesIt, withRace = true): ACompanyAsTheFormCarriesIt {
  const company: {
    type: string;
    quality: string | undefined;
    unitName: string | undefined;
    race?: string | null | undefined;
  } = { type: a.type, quality: a.quality, unitName: a.unitName };
  if (withRace) company.race = a.race;
  return {
    ...company,
    skeletal: a.skeletal,
    temporary: a.temporary,
    wildHunt: a.wildHunt,
    wildHuntUntil: a.wildHuntUntil,
    itsPaceUnled: a.itsPaceUnled ?? a.moveRate,
  };
}
// The pace with no leader of the company `a` the hero `leader` leads as the turn begins: the report's under him, without
// what he adds to it. None where the report doesn't say what he adds.
function thePaceUnledOfACompanyHeLeads(
  leader: AHeroAsTheFormsForecastsReadHim,
  a: ACompanyAsTheFormCarriesIt,
): number | undefined {
  const adds = leader.whatHeAddsToAPace;
  if (!adds || a.moveRate == null) return undefined;
  if (a.moveKind === 'sea') return a.moveRate - adds.toAShip - adds.toHisSeaPool;
  return a.moveRate - adds.toHisLandPool - (a.moveKind === 'air' ? 0 : adds.toALandCompany);
}
// The room the beast command of the hero `card` leaves, leading `column`: his Druid as the report counts it (a hero
// hired, charmed or raised this turn shows none: a forecast limit).
function theRoomHisBeastCommandLeaves(
  report: TheReportAsTheFormsForecastsReadIt,
  card: AHeroAsTheFormsForecastsReadHim,
  column: readonly ACompanyAsTheFormCarriesIt[] | null | undefined,
): number {
  return theRoomALeadersBeastCommandLeaves(
    theMostBeastsALeaderLeads(effSkillP(card, 'druid') | 0, report.kingdom?.alignment),
    column ?? [],
    asTheReportShowsIt,
  );
}
// Where the companies the Recruit Armies order of the hero `o` in the phase `ph` raises muster, as the turn musters them
// (whereARecruitedCompanyMusters, aMercenaryBandIsNotHiredIntoAFullColumn): the bands first, then the province's, each
// into the column it joins (his, or the comrade's "Muster to" names: `dest`), or into the garrison (a garrison company,
// the garrison named, or a beast past the column's beast command, in a province of his realm); a band of beasts for a
// full column with no garrison to take it is not hired. `ticks` are the order's boxes, `destTok` its "Muster to";
// `columnOf(card)` the companies a hero leads as the phase begins. The province is his realm's by the report (one
// taken this turn: a forecast limit).
function whereTheCompaniesARecruitRaisesMuster(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  o: AHeroAsTheFormsForecastsReadHim,
  ph: number,
  ticks: readonly unknown[],
  destTok: unknown,
  columnOf: (card: AHeroAsTheFormsForecastsReadHim) => readonly ACompanyAsTheFormCarriesIt[] | null | undefined,
): {
  dest: AHeroAsTheFormsForecastsReadHim;
  toTheColumn: ACompanyAsTheFormCarriesIt[];
  toTheGarrison: ACompanyAsTheFormCarriesIt[];
} {
  const loc = whereAHeroStandsAfterTheOrdersBefore(report, orders, o.id, ph);
  const inAProvinceOfHisRealm = !!loc && (report.ownedProvinces ?? []).some((p) => p.id === loc.id);
  const theOrderNamesTheGarrison = destTok === 'to:garrison' && inAProvinceOfHisRealm;
  const named =
    destTok && destTok !== 'to:self' && destTok !== 'to:garrison'
      ? (report.characters ?? []).find((x) => `to:${String(x.id)}` === destTok)
      : null;
  const dest = named ?? o;
  const column = (columnOf(dest) ?? []).slice();
  const out: {
    dest: AHeroAsTheFormsForecastsReadHim;
    toTheColumn: ACompanyAsTheFormCarriesIt[];
    toTheGarrison: ACompanyAsTheFormCarriesIt[];
  } = { dest, toTheColumn: [], toTheGarrison: [] };
  _projRecruitUnits(report, ticks, loc?.id).forEach((u) => {
    const facts = {
      theOrderNamesTheGarrison,
      inAProvinceOfHisRealm,
      theCompany: u,
      theRoomTheColumnsBeastCommandLeaves: theRoomHisBeastCommandLeaves(report, dest, column),
    };
    if (u._merc && aMercenaryBandIsNotHiredIntoAFullColumn(facts)) return;
    if (
      whereARecruitedCompanyMusters({ ...facts, itIsAGarrisonCompany: GARRISON_UNIT_TYPES_P.has(u.type) }) ===
      'the column'
    ) {
      column.push(u);
      out.toTheColumn.push(u);
    } else out.toTheGarrison.push(u);
  });
  return out;
}
// Where the companies the Recruit Armies order `ticks` of the hero `o` in the phase `ph` raises muster, as the turn
// musters them, each column as the replay gives it: the treasury ledger counts a company's wage by the column it joins
// (R-134).
export function whereTheCompaniesAHerosRecruitRaisesMusterOnTheseOrders(
  report: TheReportAsTheFormsForecastsReadIt | null | undefined,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  o: AHeroAsTheFormsForecastsReadHim,
  ph: number,
  ticks: readonly string[],
): ReturnType<typeof whereTheCompaniesARecruitRaisesMuster> {
  return whereTheCompaniesARecruitRaisesMuster(
    report ?? {},
    orders,
    o,
    ph,
    ticks,
    ticks.find((t) => t.startsWith('to:')) ?? 'to:self',
    (x) => whatAHeroLeadsAsAPhaseBegins(report, orders, x.id, ph),
  );
}
// What the hero `recipient`, leading `column` as the phase begins, takes of the companies `handed` him, as the turn
// hands them over: risen dead go to their graves unless he or his realm is Undead (theRisenDeadFollowAHandOverTo,
// whereAHandOversRisenDeadGo); the beasts past his beast command's room stay with the giver (`left`), the rest he takes
// (`taken`: theCompaniesALeaderTakesUpToHisBeastCommandsRoom).
function whatAComradeTakesOfAHandOver(
  report: TheReportAsTheFormsForecastsReadIt,
  recipient: AHeroAsTheFormsForecastsReadHim,
  column: readonly ACompanyAsTheFormCarriesIt[] | null | undefined,
  handed: readonly ACompanyAsTheFormCarriesIt[],
): { readonly taken: ACompanyAsTheFormCarriesIt[]; readonly left: ACompanyAsTheFormCarriesIt[] } {
  const theyFollow = theRisenDeadFollowAHandOverTo({
    alignment: recipient.alignment,
    hisRealmsAlignment: report.kingdom?.alignment,
  });
  const following = whereAHandOversRisenDeadGo(handed, theyFollow, asTheReportShowsIt).handed;
  return theCompaniesALeaderTakesUpToHisBeastCommandsRoom(
    following,
    theRoomHisBeastCommandLeaves(report, recipient, column),
    asTheReportShowsIt,
  );
}
// ── A HAND-OVER AND A PICK UP OUT ON OPEN WATER (R-171) ────
// Whether the hero `card` stands on open water as the phase `ph` begins: a sea on the report's map (a flood or a parted
// sea this turn: a forecast limit).
function heStandsOnOpenWater(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  card: AHeroAsTheFormsForecastsReadHim,
  ph: number,
): boolean {
  const loc = whereAHeroStandsAfterTheOrdersBefore(report, orders, card.id, ph);
  const prov = loc ? (report.worldMeta?.provinces ?? []).find((p) => p.id === loc.id) : undefined;
  return prov?.terrain === 'sea';
}
// The column `companies` of the hero `card` as the sea lift reads it: his hulls carry double from his Naval mastery's
// tier, as the turn counts it (hisHullsCarryDoubleByHisNavalMastery), on his level as the report gives it.
function hisColumnOnOpenWater(
  card: AHeroAsTheFormsForecastsReadHim,
  companies: readonly ACompanyAsTheFormCarriesIt[],
): { readonly companies: readonly ACompanyAsTheFormCarriesIt[]; readonly hullsCarryDouble: boolean } {
  return {
    companies,
    hullsCarryDouble:
      theMasteryTierATrainedLevelGives(Number(card.skills?.['naval']) || 0) >=
      KC_A_COMMANDERS_MARCH_AND_NAVAL_MASTERY_ON_THE_GROUND_AND_AT_SEA.theMasteryTierOfNavalThatWaivesTheSeasPenaltyAndDoublesHisBerths,
  };
}
// Whether the turn refuses, out on open water, the hand-over of `handed` by the hero `giver` (his column left behind:
// `left`) to the hero `recipient` (leading `column`), or to the garrison (no recipient): the turn's own rule
// (aHandOverOnOpenWaterIsRefusedOnTheAccountOf), asked where the giver stands as the phase `ph` begins.
function aHandOverTheTurnRefusesOnOpenWater(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  giver: AHeroAsTheFormsForecastsReadHim,
  ph: number,
  left: readonly ACompanyAsTheFormCarriesIt[],
  recipient: AHeroAsTheFormsForecastsReadHim | null | undefined,
  column: readonly ACompanyAsTheFormCarriesIt[] | null | undefined,
  handed: readonly ACompanyAsTheFormCarriesIt[],
): boolean {
  if (!heStandsOnOpenWater(report, orders, giver, ph)) return false;
  return (
    aHandOverOnOpenWaterIsRefusedOnTheAccountOf(
      hisColumnOnOpenWater(giver, left),
      recipient ? hisColumnOnOpenWater(recipient, [...(column ?? []), ...handed]) : null,
      takesHalfAHullAboardOrIsYetToBeRaised,
    ) !== null
  );
}

// ── A MARCH THE TURN REFUSES (R-128) ────
// The turn turns a march back before it takes a step, and the hero stays where he is for his later orders (and his
// Search Lair names the lair where he stands: doSubmitOrders sends predictedLocation's province). Asked here in the
// turn's order, by the engine's own rules (src/shared/), on the column the Move note counts (projectedMoveHost: the
// companies he will lead as the march sets out, this phase's hand-overs among them):
//   0. his pace: the turn checks his move pools first. They are the paces the report gives (his land and sea
//      pace: the turn's pools as the turn begins), changed as the turn changes them once his orders or a comrade's
//      change the companies he leads (hisPoolsFollowHisColumn), and each step spends one point of the pool the turn's rule names
//      (theMovePoolAStepSpends: the sea pool to put to sea or land from it, the land pool from land to land); a step
//      whose pool is spent is refused;
//   1. a neutral realm's border: a province of a realm his own is neither allied with nor at war with, and he leads
//      companies (a lone hero passes). The relation is the report's; a war his realm declares on the form this turn
//      stands from the first phase only for an Evil or Undead realm on a realm no ally of it (war without warning:
//      the turn's step before the first phase; R-305), every other declaration from next turn;
//   2. the sea, with too little lift to put to sea (hulls and flyers: the note's sea lift);
//   3. ships over land: a column leading any fleet or sea-beast steps from land only to the sea.
// Forecast limits, left to the turn: an owner the report can't show (a province he hasn't
// seen: no border is forecast), a terrain an Illusory Terrain hides, a war a rival declares, a blockade, a flood, and
// his pools as a skill he rises in, an item he puts on, companies he loses in a battle or its win point
// change them, and a column holding a company whose pace the report doesn't give (one a spell or a rite raises); a hero who joins this
// turn (hired, charmed or raised: the report shows no pace of his) marches at no pace.
interface AHerosMovePools {
  /** The points each pool has left. */
  readonly left: { land: number; sea: number };
  /** Each pool's most, for the column he leads. */
  most: { readonly land: number; readonly sea: number };
}
function hisMovePoolsAsTheReportGivesThem(char: AHeroAsTheFormsForecastsReadHim): AHerosMovePools | null {
  if (Number(char.hiredInPhase) >= 0) return null;
  const pace = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) ? n : Infinity);
  const most = { land: pace(char.effectiveSpeed), sea: pace(char.effectiveSeaSpeed) };
  return { left: { ...most }, most };
}
// The pace on land and at sea of the hero `char` leading `column`: the turn's own rule (theMovePoolsOfAColumn), on each
// company's pace unled (its realm's roads counted) and what the report says he adds. None where the report doesn't give
// one of them.
function hisPaceLeading(
  char: AHeroAsTheFormsForecastsReadHim,
  column: readonly ACompanyAsTheFormCarriesIt[],
): { land: number; sea: number } | null {
  const adds = char.whatHeAddsToAPace;
  if (!adds) return null;
  // (a column marches at its slowest company's pace: of two companies of a type, the slower one's)
  const theSpeedOfEachType: Partial<Record<string, number>> = {};
  for (const a of column) {
    if (a.itsPaceUnled == null) return null;
    theSpeedOfEachType[a.type] = Math.min(theSpeedOfEachType[a.type] ?? Infinity, a.itsPaceUnled);
  }
  const { land, sea } = theMovePoolsOfAColumn({
    companies: column,
    theSpeedOfEachType,
    whatHisMarchAddsOnLand: adds.toALandCompany,
    whatHisNavalAddsToAShipOfTheSpeed: () => adds.toAShip,
    whatHisRealmsDiscoveriesAddTo: null, // (counted in each company's pace unled)
    theMovePointsHisTitlesAddOnLand: adds.toHisLandPool,
    theMovePointsHisTitlesAddAtSea: adds.toHisSeaPool,
  });
  return { land, sea };
}
// Whether the pace worked out from the companies the report shows him leading is the pace it gives: only then do his
// pools follow his column (a report from before what he adds was in it keeps the pace it gives all turn).
function thePaceTheReportGivesIsHisColumns(
  report: TheReportAsTheFormsForecastsReadIt,
  char: AHeroAsTheFormsForecastsReadHim,
) {
  const his = hisPaceLeading(char, whatAHeroLeadsAsAPhaseBegins(report, {}, char.id, 0));
  return his !== null && his.land === char.effectiveSpeed && his.sea === char.effectiveSeaSpeed;
}
// The pools `pools` of the hero `char`, once he leads the column he marches with in the phase `ph`: the turn's own rule for
// a pool whose most changes (theMovePointsAPoolHasLeftOnceItsMaximumChanges).
function hisPoolsFollowHisColumn(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  char: AHeroAsTheFormsForecastsReadHim,
  ph: number,
  pools: AHerosMovePools,
): void {
  const now = hisPaceLeading(char, theColumnAHeroMarchesWithInAPhase(report, orders, char.id, ph).armies);
  if (!now) return;
  for (const pool of ['land', 'sea'] as const)
    pools.left[pool] = theMovePointsAPoolHasLeftOnceItsMaximumChanges(pools.most[pool], pools.left[pool], now[pool]);
  pools.most = now;
}
function theRelationAMarchMeetsAtTheBorderOf(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  owner: number,
): string {
  if (owner === report.playerIndex) return 'self';
  const known = (report.diplomacy?.known ?? []).find((k) => k?.index === owner);
  const now = (known?.relation ?? '') || 'neutral';
  const declared: unknown = known && orders.declarations ? Reflect.get(Object(orders.declarations), owner) : null;
  // the turn's start's rule (R-305): a war without warning, on a realm no ally of his
  const atOnce = doesADeclarationOfWarStandFromTheFirstPhase(report.kingdom?.alignment, now);
  return declared === 'enemy' && atOnce ? 'enemy' : now;
}
// R-250: the realms whose hosts the report shows in a province, as the relation his realm stands in with each: another
// realm's hero seen there at the end of the last turn leading any company (R-110: his realm's name and rough size are
// always shown), his realm found by its name among the realms the report knows (one it doesn't know is one his realm
// has never met: neutral). Forecast limit, left to the turn: a host out of sight, or one that has moved since.
function theRelationsWithTheHostsTheReportShowsIn(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  p: AProvinceOfTheReportsMap,
): string[] {
  return (p.characters ?? []).flatMap((x) => {
    if (!x || x.isWanderer || x.isOwn || typeof x.armyBand !== 'string' || x.armyBand === 'no armies') return [];
    const known = (report.diplomacy?.known ?? []).find((k) => !!k?.name && k.name === x.ownerName);
    const index = known?.index;
    return [typeof index === 'number' ? theRelationAMarchMeetsAtTheBorderOf(report, orders, index) : 'neutral'];
  });
}
/** Whether the turn turns his column back at the border of the province it steps into, as a march's (the engine's two
 *  border rules): a realm his own is neutral with holds it, or such a realm's host stands there. The Rite of the Ley's
 *  step asks this alone (R-381); a march asks the ground and the sea after it. */
function aStepIsTurnedBackAtABorder(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  char: AHeroAsTheFormsForecastsReadHim,
  ph: number,
  to: AProvinceOfTheReportsMap,
): boolean {
  const column = theColumnAHeroMarchesWithInAPhase(report, orders, char.id, ph).armies;
  const theRelation = to.owner == null ? 'neutral' : theRelationAMarchMeetsAtTheBorderOf(report, orders, to.owner);
  return (
    aColumnIsTurnedBackAtANeutralRealmsBorder(report.playerIndex, to.owner, column.length, theRelation) ||
    aColumnIsTurnedBackWhereANeutralRealmsHostStands(
      report.playerIndex,
      to.owner,
      column.length,
      theRelation,
      theRelationsWithTheHostsTheReportShowsIn(report, orders, to),
    )
  );
}
/** Why the turn is expected to turn a march back, by the check of it that does (theStepAMarchTakes). */
export type WhyAMarchIsTurnedBack =
  | 'no route reaches it'
  | 'his pace is spent'
  | "a neutral realm's border"
  | 'too little lift to put to sea'
  | 'ships cannot cross land';
function whyTheTurnRefusesAMarch(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  char: AHeroAsTheFormsForecastsReadHim,
  ph: number,
  from: AProvinceOfTheReportsMap,
  to: AProvinceOfTheReportsMap,
): WhyAMarchIsTurnedBack | null {
  if (aStepIsTurnedBackAtABorder(report, orders, char, ph, to)) return "a neutral realm's border";
  const column = theColumnAHeroMarchesWithInAPhase(report, orders, char.id, ph).armies;
  const lift = poSeaAnalysis(column, Number(char.skills?.['naval']) || 0).cap;
  if (to.terrain === 'sea')
    return canEnterTerrain({ armies: column }, 'sea', lift) ? null : 'too little lift to put to sea';
  if (from.terrain === 'sea') return null; // a landing: the turn asks only his sea points
  // (the turn's own check of the ground after it, that a column of ships alone may not stand on land, can't refuse a
  // march this one lets through: such a column leads ships)
  const theColumnAsItsGuardReadsIt: readonly (ACompanyAsTheFormCarriesIt | null | undefined)[] = column;
  const leadsShips = theColumnAsItsGuardReadsIt.some((a) => a && PO_SEA_TYPES.has(a.type));
  return aColumnLeadingShipsMayNotStepFromLandToLand(leadsShips, from.terrain, to.terrain)
    ? 'ships cannot cross land'
    : null;
}
// ── ONE STEP TOWARD A FAR PROVINCE (R-128) ────
// The turn marches a column ordered to a province not next door one step toward it, and the step is then a march like
// any other (his pace, a border, the sea, ships over land: whyTheTurnRefusesAMarch). The step is the turn's own (src/shared/):
// the first step of a shortest route the column may take (the ground its lift lets it enter; ships never from land to
// land; the last step may land from the sea on the target, ships alone too, as next door: R-174), but of a route as
// short over safe passage (his realm's own ground, an ally's, or ground no realm holds where no armed neutral guard
// stands, nor defenders with no commander that the realm knows of), that one's; where no route reaches it, he stays. Asked on the report's map, with the
// column the Move note counts and the relation the report gives. Forecast limits, left to the turn: ground the report
// shows as unknown (read as land no realm holds), a guard out of sight, an owner or ground as last seen, an alliance or
// war changed this turn.
function theStepTowardAFarProvinceTheTurnTakes(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  char: AHeroAsTheFormsForecastsReadHim,
  ph: number,
  from: AProvinceOfTheReportsMap,
  toId: number,
): AProvinceOfTheReportsMap | null {
  const worldMeta = report.worldMeta;
  // (its one caller asks it only on a report that gives the map: none throws the TypeError the route's read threw)
  if (!worldMeta) throw new TypeError('the march forecast steps over a map the report gives none of');
  const column = theColumnAHeroMarchesWithInAPhase(report, orders, char.id, ph).armies;
  const seaCap = poSeaAnalysis(column, Number(char.skills?.['naval']) || 0).cap;
  const theColumnAsItsGuardReadsIt: readonly (ACompanyAsTheFormCarriesIt | null | undefined)[] = column;
  const leadsShips = theColumnAsItsGuardReadsIt.some((a) => a && PO_SEA_TYPES.has(a.type));
  const route = (extraFilter?: (p: AProvinceOfTheReportsMap) => boolean) =>
    theFirstStepOfAShortestRouteAColumnMayTake(
      { armies: column },
      seaCap,
      leadsShips,
      worldMeta,
      from,
      toId,
      extraFilter,
      true,
    );
  const known = (owner: number | null | undefined) => (report.diplomacy?.known ?? []).find((k) => k?.index === owner);
  // (a guard the report shows: a hero of no realm sworn to the province, leading any company; or defenders the realm
  // knows hold it with no commander: a sea's, the wild's, a fallen guard's, R-521)
  const anArmedGuardIsSeen = (p: AProvinceOfTheReportsMap) =>
    p.defendersWithNoCommander === true ||
    (p.characters ?? []).some((x) => x?.isWanderer && x.isNeutralGuard && x.armyBand && x.armyBand !== 'no armies');
  const isSafePassage = (p: AProvinceOfTheReportsMap) =>
    aProvinceIsSafePassageForARealmsColumn(
      report.playerIndex,
      p.owner,
      () => (known(p.owner)?.relation ?? '') || 'neutral',
      () => anArmedGuardIsSeen(p),
      () => theRelationsWithTheHostsTheReportShowsIn(report, orders, p).includes('neutral'),
    );
  return theStepAColumnTakesTowardAFarProvince(route, toId, true, isSafePassage);
}
// The province the first step of the hero `charId`'s march of the phase `ph` toward the far province `toId` takes, as the
// turn takes it (theStepTowardAFarProvinceTheTurnTakes), from where he stands as the phase begins: the Move note's
// verdict for a column leading ships (R-446). None where no route reaches it, or the report shows no map, no such hero or
// no province he stands in.
export function theFirstStepOfAMarchTowardAFarProvince(
  theReport: TheReportAsTheFormsForecastsReadIt | null | undefined,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  charId: unknown,
  ph: number,
  toId: number,
): AProvinceOfTheReportsMap | null {
  const report = theReport ?? {};
  const worldMeta = report.worldMeta;
  const char = (report.characters ?? []).find((x) => String(x.id) === String(charId));
  if (!worldMeta || !char) return null;
  const loc = whereAHeroStandsAfterTheOrdersBefore(report, orders, char.id, ph);
  const from = loc ? worldMeta.provinces.find((x) => x.id === loc.id) : undefined;
  return from ? theStepTowardAFarProvinceTheTurnTakes(report, orders, char, ph, from, toId) : null;
}
// ── ONE ANSWER A REFRESH ────
// A march's refusal reads the column he will lead, and that column reads where he and his comrades stand in the
// phases before (projectedMoveHost, projectedLedArmies), so every phase's answer would be worked out again for each
// later one. Each answer is kept while what it was worked out from stands: the report and every order field the
// forecasts read (each hero's action, target and extra, a Recruit's boxes and muster) of the phases before it, and the
// war the form declares. A field changed is a new key, so no answer outlives the orders it was worked out from.
let theForecastsReport: unknown = null;
const theForecastsAnswers = new Map<string, WhereAHeroStands | null>();
function whatTheForecastOfThePhasesBeforeReads(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  upToPhaseExclusive: number,
): string {
  const parts: string[] = [orders.declarations ? JSON.stringify(orders.declarations) : ''];
  const value = (part: 'action' | 'target' | 'extra', heroId: unknown, ph: number) => {
    const el = theOrderField(orders, part, heroId, ph);
    return el ? inWords(el.value ?? '') : '';
  };
  (report.characters ?? []).forEach((o) => {
    for (let ph = 0; ph < upToPhaseExclusive; ph++) {
      parts.push(value('action', o.id, ph), value('target', o.id, ph), value('extra', o.id, ph));
      const wrap = theRecruitBoxesOf(orders, o.id, ph);
      if (!wrap) continue;
      const dest = wrap.dest;
      const ticked = wrap.ticked.map((x) => x.value);
      parts.push(dest ? String(dest.value) : '', ticked.join(','));
    }
  });
  return JSON.stringify(parts);
}
// The step the march of the phase `ph` toward the province `toId` takes from `from`, as the turn takes it: a province next
// door, or one step toward a far one; or why the turn is expected to turn it back.
function theStepAMarchTakes(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  char: AHeroAsTheFormsForecastsReadHim,
  ph: number,
  from: AProvinceOfTheReportsMap,
  toId: number,
  pools: AHerosMovePools | null,
): { to: AProvinceOfTheReportsMap; spends: 'land' | 'sea' } | { why: WhyAMarchIsTurnedBack; spends?: 'land' | 'sea' } {
  const provinces = report.worldMeta?.provinces ?? [];
  const to = aProvinceIsNextDoor(report, from, toId)
    ? provinces.find((p) => p.id === toId)
    : theStepTowardAFarProvinceTheTurnTakes(report, orders, char, ph, from, toId);
  if (!to) return { why: 'no route reaches it' };
  const spends = theMovePoolAStepSpends(from.terrain, to.terrain);
  if (pools && pools.left[spends] <= 0) return { why: 'his pace is spent', spends };
  const why = whyTheTurnRefusesAMarch(report, orders, char, ph, from, to);
  return why ? { why } : { to, spends };
}
/** Whether the province `toId` is next door to `from` on the report's map. */
function aProvinceIsNextDoor(
  report: TheReportAsTheFormsForecastsReadIt,
  from: AProvinceOfTheReportsMap,
  toId: number,
): boolean {
  const worldMeta = report.worldMeta;
  return (
    !!worldMeta &&
    KC_HEX_DIRS.some((d) => theHexNextToAProvinceInADirection(from, d, worldMeta.cols, worldMeta.rows) === toId)
  );
}
/** The orders that march a hero as a Move does: a Forced March is one that may slip past a battle, a Night Attack
 *  (R-314) one by night, into a province next door alone. */
const THE_ORDERS_THAT_MARCH: ReadonlySet<unknown> = new Set(['Move', 'Forced March', 'Night Attack']);
/** Whether an order's name, as the form holds it, marches the hero (THE_ORDERS_THAT_MARCH). */
export function doesAnOrderMarch(action: unknown): boolean {
  return THE_ORDERS_THAT_MARCH.has(action);
}
export function whereAHeroStandsAfterTheOrdersBefore(
  report: TheReportAsTheFormsForecastsReadIt | null | undefined,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  charId: unknown,
  upToPhaseExclusive: number,
): WhereAHeroStands | null {
  if (!report) return null;
  if (theForecastsReport !== report || theForecastsAnswers.size > 5000) {
    theForecastsReport = report;
    theForecastsAnswers.clear();
  }
  const key = `${String(charId)}|${String(upToPhaseExclusive)}|${whatTheForecastOfThePhasesBeforeReads(report, orders, upToPhaseExclusive)}`;
  // (an answer kept is a place or null, never undefined: none kept is a miss, as `has` read it)
  const kept = theForecastsAnswers.get(key);
  if (kept !== undefined) {
    return kept ? { ...kept } : kept;
  }
  const char = (report.characters ?? []).find((c) => c.id === charId);
  const answer = char ? theWalkOfAHerosOrders(report, orders, char, upToPhaseExclusive).stands : null;
  theForecastsAnswers.set(key, answer ? { ...answer } : answer);
  return answer;
}
// Where the hero `char` stands once the orders of the phases before `upToPhaseExclusive` are carried out, and the move
// points he has left (right only where `hisPoolsAreAsked`, or he marches).
function theWalkOfAHerosOrders(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  char: AHeroAsTheFormsForecastsReadHim,
  upToPhaseExclusive: number,
  hisPoolsAreAsked = false,
): { stands: WhereAHeroStands; pools: AHerosMovePools | null } {
  const charId = char.id;
  let locId = char.locationId;
  const worldMeta = report.worldMeta;
  const pools = hisMovePoolsAsTheReportGivesThem(char);
  if (!worldMeta) return { stands: { id: locId, name: char.locationName }, pools };
  // (his pace is worked out again only for a march to spend it)
  const marches = () =>
    Array.from({ length: upToPhaseExclusive }, (_, ph) => theOrderField(orders, 'action', charId, ph)?.value).some(
      doesAnOrderMarch,
    );
  const hisPaceFollows =
    pools !== null && (hisPoolsAreAsked || marches()) && thePaceTheReportGivesIsHisColumns(report, char);
  for (let ph = 0; ph < upToPhaseExclusive; ph++) {
    if (pools && hisPaceFollows) hisPoolsFollowHisColumn(report, orders, char, ph, pools);
    const action = theOrderField(orders, 'action', charId, ph)?.value;
    // A FORCED MARCH and a NIGHT ATTACK are Moves in the turn (doesAnOrderMarch), so later phases' forms follow them as
    // they follow a Move. All read their target as the turn does (R-128: the engine's whatAMarchsOrderNames, through
    // src/shared/): `dir:<compass>` a step that way, `prov:<id>` or the province's bare number (as the Forced March's
    // field writes it) a province.
    // The RITE OF THE LEY (R-380, R-381): the hero steps to the province it names, however far, unless
    // a march's border turns his column back; he marches no further this turn. (The rest, the sites the ley reaches,
    // is the form's choice: it offers only those; a rite the turn refuses at the site is the turn's to tell.)
    const theTarget = theWordsAFieldHolds(theFieldOrNoWords(theOrderField(orders, 'target', charId, ph)?.value));
    if (action === 'Perform Rite' && doesTheOrderNameTheRiteOfTheLey(theTarget)) {
      const theEnd = worldMeta.provinces.find((p) => p.id === theProvinceALeyOrderNames(theTarget));
      if (theEnd && theEnd.id !== locId && !aStepIsTurnedBackAtABorder(report, orders, char, ph, theEnd)) {
        locId = theEnd.id;
        if (pools) {
          pools.left.land = 0;
          pools.left.sea = 0;
        }
      }
      continue;
    }
    if (!doesAnOrderMarch(action)) continue;
    const named = whatAMarchsOrderNames(
      theWordsAFieldHolds(theFieldOrNoWords(theOrderField(orders, 'target', charId, ph)?.value)),
    );
    const curProv = worldMeta.provinces.find((p) => p.id === locId);
    let toId: number | null = null;
    if (named.by === 'province') {
      if (worldMeta.provinces.some((p) => p.id === named.provinceId)) toId = named.provinceId;
    } else if (curProv) {
      const nid = theHexNextToAProvinceInADirection(curProv, named.direction, worldMeta.cols, worldMeta.rows);
      if (nid !== null && worldMeta.provinces.some((p) => p.id === nid)) toId = nid;
    }
    if (toId === null || toId === locId) continue;
    if (!curProv) {
      locId = toId;
      continue;
    }
    if (action === 'Night Attack' && !aProvinceIsNextDoor(report, curProv, toId)) continue;
    const step = theStepAMarchTakes(report, orders, char, ph, curProv, toId, pools);
    if (!('to' in step)) continue; // turned back: he stays
    if (pools) pools.left[step.spends] -= 1;
    locId = step.to.id;
  }
  const prov = worldMeta.provinces.find((p) => p.id === locId);
  return { stands: { id: locId, name: (prov?.name ?? '') || 'Unknown' }, pools };
}
/** Why the turn is expected to turn back the march of the hero `charId` in the phase `ph` toward the province `toId`, on
 *  the orders of the phases before; with where he then stays, and for a pace spent, which of his paces and its most. None
 *  where it is expected to march, or the report can't say. */
export function whyAMarchIsExpectedToBeTurnedBack(
  theReport: TheReportAsTheFormsForecastsReadIt | null | undefined,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  charId: unknown,
  ph: number,
  toId: number,
): { why: WhyAMarchIsTurnedBack; staysIn: string; pace?: { on: 'land' | 'sea'; most: number } } | null {
  const report = theReport ?? {};
  const char = (report.characters ?? []).find((x) => String(x.id) === String(charId));
  if (!char) return null;
  const { stands, pools } = theWalkOfAHerosOrders(report, orders, char, ph, true);
  const from = (report.worldMeta?.provinces ?? []).find((p) => p.id === stands.id);
  if (!from || from.id === toId) return null;
  if (pools && thePaceTheReportGivesIsHisColumns(report, char))
    hisPoolsFollowHisColumn(report, orders, char, ph, pools);
  const step = theStepAMarchTakes(report, orders, char, ph, from, toId, pools);
  if (!('why' in step)) return null;
  return {
    why: step.why,
    staysIn: (from.name ?? '') || 'his province',
    ...(step.spends && pools ? { pace: { on: step.spends, most: pools.most[step.spends] } } : {}),
  };
}

// ══ MOVE ANALYSIS ════════════════════════════════════════════════════════════════════════════
// Before a Move order is submitted, tell the player what KIND of move it is — a land march, a
// voyage, or a flight — and warn them when they are ordering a column into the sea that their
// hulls and flyers cannot carry. Whether the hulls and flyers can carry the column, and the figures the note explains
// itself by (its berths, its land units, the units left ashore), are the engine's own seaLiftOfAColumn (src/shared/;
// the engine's getSeaCapability asks it too). The sets below only sort the column for the note's words.
export const PO_SEA_TYPES = new Set(KC_UNIT_CLASS.sea);
export const PO_CARRIER_TYPES = new Set(KC_UNIT_CLASS.carrier);
export const PO_AERIAL_TYPES = new Set(KC_UNIT_CLASS.aerial);
// The stand-in type for a unit an earlier order will produce whose TYPE cannot be known in advance
// (a grave raised by Skeletal Armies). It belongs to no aerial, sea, creature
// or monster set, so isAirCarriable treats it as humanoid foot, and poSeaAnalysis has it take half
// a hull, as light foot do — the commonest case by far for a raised unit.
export const PO_PROJECTED_FOOT = '__projected foot__';
const takesHalfAHullAboardOrIsYetToBeRaised = (a: ACompanyAsTheFormCarriesIt) =>
  a.type === PO_PROJECTED_FOOT || takesHalfAHullAboard(a); // a unit the player has ordered raised or summoned earlier this turn — counted as light foot
// The engine's sea lift, with the figures the note needs to explain itself.
// cap: 'all' (nothing to carry), 'sea' (hulls and flyers lift the lot), 'land' (cannot put to sea).
export function poSeaAnalysis(
  armies: readonly (ACompanyAsTheFormCarriesIt | null | undefined)[] | null | undefined,
  navalRaw: number | null | undefined,
) {
  const A = (armies ?? []).filter((a): a is ACompanyAsTheFormCarriesIt => Boolean(a));
  // NAVAL L8: one hull carries what once needed two (his Naval mastery at its row's tier)
  const navalL8 =
    theMasteryTierATrainedLevelGives(navalRaw ?? 0) >=
    KC_A_COMMANDERS_MARCH_AND_NAVAL_MASTERY_ON_THE_GROUND_AND_AT_SEA.theMasteryTierOfNavalThatWaivesTheSeasPenaltyAndDoublesHisBerths;
  const lift = seaLiftOfAColumn(A, navalL8, takesHalfAHullAboardOrIsYetToBeRaised);
  return {
    cap: lift.answer,
    hulls: lift.berths, // berths, as the engine counts them: a turtle's Island Back offers two
    seaBeasts: A.filter((a) => PO_SEA_TYPES.has(a.type) && !PO_CARRIER_TYPES.has(a.type)).length,
    flyers: lift.humanoidFlyers,
    aerial: A.filter((a) => PO_AERIAL_TYPES.has(a.type)).length,
    landCount: lift.landUnits,
    hullCap: lift.berthsUnderItsLeader,
    navalL8,
    lifted: lift.flyersLiftTheWholeColumn,
    allAerial: A.length > 0 && A.every((a) => PO_AERIAL_TYPES.has(a.type)),
    allSea: A.length > 0 && A.every((a) => PO_SEA_TYPES.has(a.type)),
    total: A.length,
    mustSail: lift.unitsThatMustSail,
    short: lift.unitsLeftAshore.length, // the units left ashore: the ship-only ones without a berth, the heaviest first, or those no flyer is left to lift
    shortNames: lift.unitsLeftAshore.map((a) => (a.unitName ?? '') || a.type),
  };
}
// ── THE HOST AS IT WILL STAND AT THIS PHASE ────
// The notice below reads the host the hero will actually be leading when the move resolves, not the
// units he leads RIGHT NOW, so a column that recruits three hulls in Spring and sails in Early Summer
// has its lift.
// projectedLedArmies already folds in every order that hands units about — this hero's own Recruit,
// Pick Up, Leave/Transfer and Disband, AND other characters' Recruit "mustered to" this hero and
// Leave/Transfer handed to this hero, each resolved at the phase it fires. On top of that, the
// orders below CREATE units, and are added here:
//   · Perform Rite/Wild Hunt — its row's beasts (two) of its row's grade (Veteran), of the province's own wild type
//   · Elemental Summon       — one elemental (it walks; the engine does not count it as winged)
//   · Skeletal Armies        — one to three raised graves (by the caster's Necromancy)
// A raised grave's TYPE cannot be known in advance, so it is counted as humanoid foot
// (PO_PROJECTED_FOOT) — the commonest case, and the one the lift maths cares about.
// A Blood Offering's sacrifices are taken back OUT of the host.
// Orders whose units can be neither typed nor counted in advance (Awaken Grove, Wild Calling,
// Control Undead, Raise Wraiths, Death's Dominion) are listed in `uncounted` and named in the note
// rather than guessed at.
export const PO_UNCOUNTABLE_ACTIONS = new Set(['Awaken Grove', 'Wild Calling']);
export const PO_UNCOUNTABLE_SPELLS = new Set(['Control Undead', 'Raise Wraiths', "Death's Dominion", 'Phantom Host']);
export function theColumnAHeroMarchesWithInAPhase(
  theReport: TheReportAsTheFormsForecastsReadIt | null | undefined,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  charId: unknown,
  ph: number,
): {
  armies: ACompanyAsTheFormCarriesIt[];
  uncounted: string[];
  gained: number;
  base: number;
  sameFrom?: string[];
} {
  const report = theReport ?? {};
  const ch = (report.characters ?? []).find((x) => String(x.id) === String(charId));
  const out: {
    armies: ACompanyAsTheFormCarriesIt[];
    uncounted: string[];
    gained: number;
    base: number;
    sameFrom?: string[];
  } = { armies: [], uncounted: [], gained: 0, base: 0 };
  if (!ch) return out;
  // (whatAHeroLeadsAsAPhaseBegins and the forecasts below are this file's own functions: a test of their type, from when
  // the page's files were scripts, always held)
  out.armies = whatAHeroLeadsAsAPhaseBegins(report, orders, ch.id, ph);
  out.base = (ch.armies ?? []).length;
  const sameFrom: string[] = [];
  out.sameFrom = sameFrom;
  const pod = report.provinceOrderData ?? {};
  const theUncountableActions: ReadonlySet<unknown> = PO_UNCOUNTABLE_ACTIONS;
  const anUncountableAction = (act: unknown): act is string => theUncountableActions.has(act);
  const add = (a: ACompanyAsTheFormCarriesIt) => {
    out.armies.push(a);
    out.gained++;
  };
  // ── SAME-PHASE HAND-OVERS ────
  // The engine resolves every non-moving order of a phase (Leave/Transfer, Recruit, casting …) BEFORE
  // any Move in that phase, and a transfer to a hero who is about to march is ordered ahead of his
  // move. So troops another of your characters hands to this hero — or recruits straight into his
  // column — in the SAME phase as the move really do march with him. projectedLedArmies only counts
  // other characters' orders from strictly earlier phases, so those are added here: the replay's own walk (R-446)
  // of the phase, its heroes in the turn's order, each giver's column as he acts (a comrade hands on what he was handed
  // first), each company where the turn's rules send it (R-129). Both sides must be standing in the same province at the
  // start of the phase (the engine refuses the hand-over otherwise).
  {
    const myLoc = whereAHeroStandsAfterTheOrdersBefore(report, orders, ch.id, ph);
    const replay = theFormsReplayOfThePhasesBefore(report, orders, ph);
    const ways: ACompanysWayToAComrade[] = [];
    theCompaniesEachHeroLeadsAfterAPhase(
      report,
      orders,
      report.characters ?? [],
      replay.armies,
      replay.garrisons,
      ph,
      new Map(),
      ways,
      false,
    );
    ways
      .filter((way) => {
        if (way.to !== ch || !way.companies.length) return false;
        const theirLoc = whereAHeroStandsAfterTheOrdersBefore(report, orders, way.from.id, ph);
        return Boolean(myLoc && theirLoc && theirLoc.id === myLoc.id);
      })
      .forEach((way) => {
        way.companies.forEach((u) => {
          add({ ...u, _projected: true });
        });
        const n = way.companies.length;
        sameFrom.push(`${String(n)} unit${n !== 1 ? 's' : ''} ${way.how} by ${String(way.from.name)}`);
      });
  }
  for (let p = 0; p < ph; p++) {
    const act = theFieldOrNoWords(theOrderField(orders, 'action', charId, p)?.value);
    if (!act) continue;
    const tgt = String(theFieldOrNoWords(theOrderField(orders, 'target', charId, p)?.value)).trim();
    if (act === 'Perform Rite') {
      if (/^wild/i.test(tgt)) {
        const loc = whereAHeroStandsAfterTheOrdersBefore(report, orders, charId, p);
        // the wild province the order binds from, as the turn picks it (R-379)
        const wt = loc ? theWildHuntSourceAnOrderBindsFrom(pod[String(loc.id)]?.wildHuntSources, tgt)?.type : null;
        if (wt) {
          const theRitesNumbers = theNumbersOfTheRow(theAlignmentOrdersByTheNameTheFormWrites()['Perform Rite']);
          const theBeasts = theRitesNumbers.theWildHuntsBeasts.value; // its row's
          const theGrade = theRitesNumbers.theWildHuntsGrade.value; // its row's
          for (let bound = 0; bound < theBeasts; bound++)
            add({ type: wt, quality: theGrade, unitName: `${wt} (bound by the Wild Hunt)`, _projected: true });
        } else out.uncounted.push('the Wild Hunt');
      } else if (tgt === 'Awakening' || tgt === 'Supplanting' || doesTheOrderNameTheRiteOfTheLey(tgt)) {
        // the Rites of Awakening, Supplanting and the Ley change no company the hero leads
      } else {
        // Blood Offering — the sacrificed units are gone by the time the column marches: those the turn gives (its own
        // rule: with a side left empty, the first company it may take; R-133).
        const ex = String(theFieldOrNoWords(theOrderField(orders, 'extra', charId, p)?.value));
        const atThen = whatAHeroLeadsAsAPhaseBegins(report, orders, charId, p);
        const offered = theCompaniesABloodOfferingGivesAndRaises(atThen, ex, asTheReportShowsIt);
        (offered ? offered.given : []).forEach((i) => {
          const a = atThen[i];
          if (!a) return;
          const j = out.armies.findIndex((x) => ((x.unitName ?? '') || x.type) === ((a.unitName ?? '') || a.type));
          if (j >= 0) {
            out.armies.splice(j, 1);
          }
        });
      }
      continue;
    }
    if (act === 'Cast Spell') {
      if (tgt === 'Elemental Summon') {
        add({
          type: 'Air Elemental',
          quality: 'Veteran',
          unitName: 'the elemental you expect to summon',
          _projected: true,
        });
        continue;
      }
      if (tgt === 'Skeletal Armies') {
        const lv = Math.max(0, Math.min(5, Math.round(effSkillP(ch, 'necromancy') || 0)));
        const n = lv >= 5 ? 3 : lv >= 3 ? 2 : 1;
        for (let k = 0; k < n; k++)
          add({
            type: PO_PROJECTED_FOOT,
            quality: 'Average',
            unitName: 'a grave you expect to raise this turn',
            _projected: true,
          });
        continue;
      }
      if (PO_UNCOUNTABLE_SPELLS.has(tgt)) out.uncounted.push(tgt);
      continue;
    }
    if (anUncountableAction(act)) out.uncounted.push(act);
  }
  out.uncounted = [...new Set(out.uncounted)];
  return out;
}
// The EFFECTIVE level of a skill as the engine will use it — base plus items, aura and any Curse,
// straight from the breakdown the GM shipped. Every success-chance preview in the order forms reads
// this, so a "+2 Thief" blade shows in the odds the player is quoted. Falls back to the raw level
// for an older report.
export function effSkillP(c: AHerosSkillsAsTheFormReadsThem | null | undefined, k: string): number {
  const e = c?.skillEff?.[k];
  if (typeof e?.total === 'number') return e.total;
  const levels = c?.skills ?? {};
  return (levels[k] ?? 0) || 0;
}

// ── The forecasts' replay ────────────────────────────────────────────────────────────────────────────
// What each hero will carry and lead, and what each province's garrison will hold unled, as a phase begins: ONE forward
// replay of the realm's orders, a phase at a time from the report (each phase: the items handed over, hero by hero in
// the turn's order of the phase's heroes; then what the phase's orders add to each garrison, from what each
// hero leads as he acts, and what each hero will lead, in one walk of the phase's heroes in the turn's order (R-446);
// then what the phase's Pick Ups take from each garrison). predictedItems, projectedLedArmies and projectedGarrison each
// read it.
// The replay is worked out afresh for each call, from the fields as they stand, so it never serves an answer the
// player has since changed.
function theFormsReplayOfThePhasesBefore(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  upToPhaseExclusive: number,
): {
  items: Map<string, AnItemAHeroCarries[]>;
  armies: Map<AHeroAsTheFormsForecastsReadHim, ACompanyAsTheFormCarriesIt[]>;
  garrisons: Map<unknown, ACompanyAsTheFormCarriesIt[]>;
} {
  const characters = report.characters ?? [];
  // ── keyed by String(id) throughout ──────────────────────────────────────────────────────
  // `parseInt` is NaN for a PRE-ORDER card's synthetic id ('hired_77_via_1_ph0', 'charm_88_via_1_ph0',
  // 'resurrect_…'), so a numeric key would lose an item SENT to a hero being hired, raised or charmed
  // this turn, and the card's own row. The GM resolves the send — `orderCharRef` maps the synthetic
  // id to the real hero and same-province delivery is immediate — so the item is in that hero's hands
  // from the phase after the hand-over, and the form lets the player order him to equip or use it.
  // The Map is local to the replay, so re-keying it is contained; `predictedLocation` still needs
  // the character's REAL id (it compares with ===), hence the byKey lookup rather than passing the
  // select's string value straight through.
  const items = new Map<string, AnItemAHeroCarries[]>();
  const byKey = new Map<string, AHeroAsTheFormsForecastsReadHim>();
  characters.forEach((x) => {
    items.set(String(x.id), [...(x.items ?? [])]);
    byKey.set(String(x.id), x);
  });
  // the companies each hero leads, by his card (with the marks the report gives them: R-129)
  let armies = new Map<AHeroAsTheFormsForecastsReadHim, ACompanyAsTheFormCarriesIt[]>();
  characters.forEach((x) => {
    armies.set(
      x,
      (x.armies ?? []).map((a) => ({
        ...theCompanyAsTheFormCarriesIt(a),
        itsPaceUnled: thePaceUnledOfACompanyHeLeads(x, a),
      })),
    );
  });
  // the garrison of each province an order has touched, by the province's id as predictedLocation gives it
  const garrisons = new Map<unknown, ACompanyAsTheFormCarriesIt[]>();
  for (let p = 0; p < upToPhaseExclusive; p++) {
    const theRealmsCompanies = theCompaniesTheRealmHoldsIn(report, armies, garrisons);
    theItemsAPhasesOrdersHandOver(report, orders, characters, items, byKey, p, theRealmsCompanies);
    // the beasts the phase's Pick Ups take past a leader's beast command, which go back to the garrison
    const goBack = new Map<unknown, ACompanyAsTheFormCarriesIt[]>();
    const { columns, added } = theCompaniesEachHeroLeadsAfterAPhase(
      report,
      orders,
      characters,
      armies,
      garrisons,
      p,
      goBack,
    );
    theGarrisonsAfterAPhase(report, orders, garrisons, added, p, goBack);
    armies = columns;
  }
  return { items, armies, garrisons };
}

// The realm's companies as the replay holds them when a phase begins, which a Philosopher's Stone used reads: those its
// heroes lead and those its provinces hold unled.
function theCompaniesTheRealmHoldsIn(
  report: TheReportAsTheFormsForecastsReadIt,
  armies: ReadonlyMap<AHeroAsTheFormsForecastsReadHim, readonly ACompanyAsTheFormCarriesIt[]>,
  garrisons: ReadonlyMap<unknown, readonly ACompanyAsTheFormCarriesIt[]>,
): () => readonly ACompanyAsTheFormCarriesIt[] {
  return () => [
    ...[...armies.values()].flat(),
    ...(report.ownedProvinces ?? []).flatMap((x) => garrisons.get(x.id) ?? theGarrisonTheReportShows(report, x.id)),
  ];
}

// The realm's heroes who act in the phase `p`, in the order the turn has them act (R-129): the turn's
// own rules (src/shared/), on each hero's order of the phase as the form holds it (its kind as the turn reads its name),
// his skills as the report gives them, where he stands as the phase begins and where his march takes him. Initiative in
// tiers (an order that stays put, then a march, then a Defend), and who must act first: a hero handing an item or
// companies to a comrade beside him before that comrade, a comrade marching in to take them before the giver, a Pick Up
// after the leaves of its province. A hero who joins this turn acts from the phase after (his levels hidden, so his
// initiative a forecast limit, as is a hero of the realm the report gives no id: he acts after the rest on a tie).
// Forecast limits, left to the turn: a pursuit under way, a march the interlocks cancel, a rival's hero.
// `theMarchesRead` false: where each march of the phase takes him is not read (the Move note asks the order inside the
// column a march of the phase leads, which where it takes him reads): only a comrade marching in to take a hand-over
// before the giver goes unseen, which moves none of the companies of the province the march leaves.
function theHeroesInTheOrderTheTurnHasThemActInAPhase(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  characters: readonly AHeroAsTheFormsForecastsReadHim[],
  p: number,
  theMarchesRead = true,
): AHeroAsTheFormsForecastsReadHim[] {
  const field = (part: 'action' | 'target' | 'extra', x: AHeroAsTheFormsForecastsReadHim) =>
    String(theFieldOrNoWords(theOrderField(orders, part, x.id, p)?.value));
  const theHeroesAsTheirGuardReadsThem: readonly (AHeroAsTheFormsForecastsReadHim | null | undefined)[] = characters;
  const acting = theHeroesAsTheirGuardReadsThem.filter((x): x is AHeroAsTheFormsForecastsReadHim =>
    Boolean(x && x.alive !== false && !(Number(x.hiredInPhase) >= 0 && p <= Number(x.hiredInPhase))),
  );
  const plainIds = new Map<AHeroAsTheFormsForecastsReadHim, number>(
    acting.map((x, i) => [x, typeof x.id === 'number' ? x.id : 1_000_000 + i]),
  );
  // (every acting hero has one)
  const thePlainIdOf = (x: AHeroAsTheFormsForecastsReadHim): number => {
    const id = plainIds.get(x);
    if (id === undefined) throw new TypeError(`no plain id for the hero ${String(x.id)}`);
    return id;
  };
  const heroes = acting.map((x) => {
    const kind = normaliseAction({ action: field('action', x) });
    // a Forced March is a Move in every way, as the turn reads it (R-429; the form offers it from March 7)
    return { id: thePlainIdOf(x), action: kind === 'forced_march' ? 'move' : kind, skills: x.skills, hero: x };
  });
  const intents = new Map(
    heroes.map(
      (
        h,
      ): [
        number,
        Parameters<typeof theHeroesWhoMustActFirstInAPhase>[0] extends ReadonlyMap<number, infer I> ? I : never,
      ] => {
        const from = whereAHeroStandsAfterTheOrdersBefore(report, orders, h.hero.id, p);
        const to =
          h.action === 'move' && theMarchesRead
            ? whereAHeroStandsAfterTheOrdersBefore(report, orders, h.hero.id, p + 1)
            : null;
        const handsTo =
          h.action === 'give_item' || h.action === 'leave_army'
            ? acting.find((x) => String(x.id) === field('extra', h.hero))
            : null;
        return [
          h.id,
          {
            id: h.id,
            player: report.playerIndex ?? null,
            action: h.action,
            fromId: from ? from.id : null,
            toId: to && from && to.id !== from.id ? to.id : null,
            order: { target: field('target', h.hero), extra: field('extra', h.hero) },
            theHeroHisOrderHandsTo: handsTo ? thePlainIdOf(handsTo) : null,
            theHeroHePursues: null,
          },
        ];
      },
    ),
  );
  return theOrderTheHeroesActInAPhase(heroes, theHeroesWhoMustActFirstInAPhase(intents)).map((h) => h.hero);
}

/** The realm's heroes who act before the hero `charId` in the phase `p`, in the turn's order of the phase; every one who
 *  acts in it, where that order doesn't name him. */
export function theHeroesWhoActBeforeHimInAPhase(
  theReport: TheReportAsTheFormsForecastsReadIt | null | undefined,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  charId: unknown,
  p: number,
): AHeroAsTheFormsForecastsReadHim[] {
  const report = theReport ?? {};
  const inOrder = theHeroesInTheOrderTheTurnHasThemActInAPhase(report, orders, report.characters ?? [], p);
  const his = inOrder.findIndex((x) => String(x.id) === String(charId));
  return his < 0 ? inOrder : inOrder.slice(0, his);
}

// Each character's item list through the phase `p`, by replaying its Send Item orders exactly as the GM engine resolves
// them (splice from giver, push to recipient — so item INDICES stay aligned with what the engine will see at resolution
// time). This lets a character who RECEIVES an item in an earlier phase pass it on in a later one. The heroes hand over
// in the turn's order, so a comrade who acts before the giver stands where the phase leaves him: a comrade
// marching in to take it has arrived, and is handed it at once. With `untilHeActs`, the walk stops as that hero acts.
function theItemsAPhasesOrdersHandOver(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  characters: readonly AHeroAsTheFormsForecastsReadHim[],
  items: Map<string, AnItemAHeroCarries[]>,
  byKey: ReadonlyMap<string, AHeroAsTheFormsForecastsReadHim>,
  p: number,
  theRealmsCompanies: () => readonly ACompanyAsTheFormCarriesIt[],
  untilHeActs?: string,
): void {
  const sends = (x: AHeroAsTheFormsForecastsReadHim) => theOrderField(orders, 'action', x.id, p)?.value === 'Send Item';
  // (R-446: an Equip Items order puts on and takes off as the turn does, in the same walk)
  const equips = (x: AHeroAsTheFormsForecastsReadHim) =>
    theOrderField(orders, 'action', x.id, p)?.value === 'Equip Items';
  // (R-129: a Philosopher's Stone used is destroyed as the turn destroys it)
  const uses = (x: AHeroAsTheFormsForecastsReadHim) => theOrderField(orders, 'action', x.id, p)?.value === 'Use Item';
  if (!characters.some((x) => sends(x) || equips(x) || uses(x))) return;
  const actedBefore = new Set<AHeroAsTheFormsForecastsReadHim>();
  const whereHeStandsAsTheGiverActs = (x: AHeroAsTheFormsForecastsReadHim) =>
    whereAHeroStandsAfterTheOrdersBefore(report, orders, x.id, actedBefore.has(x) ? p + 1 : p);
  for (const x of theHeroesInTheOrderTheTurnHasThemActInAPhase(report, orders, characters, p)) {
    if (String(x.id) === untilHeActs) return;
    if (sends(x)) theItemsAHeroHandsOver(report, orders, x, items, byKey, p, whereHeStandsAsTheGiverActs);
    if (equips(x)) theItemsAHeroPutsOn(orders, x, items, p);
    if (uses(x)) theStoneAHeroUses(orders, x, items, p, theRealmsCompanies);
    actedBefore.add(x);
  }
}
// The items the hero `x` wears once his Equip Items order of the phase `p` is carried out, by the turn's own rule
// (src/shared/: putOnTheItemsAnEquipItemsOrderNames), on copies of his items (the report's are never written).
function theItemsAHeroPutsOn(
  orders: TheOrdersAsTheFormsForecastsReadThem,
  x: AHeroAsTheFormsForecastsReadHim,
  items: Map<string, AnItemAHeroCarries[]>,
  p: number,
): void {
  const copies = (items.get(String(x.id)) ?? []).map((it) => (it ? { ...it } : it));
  putOnTheItemsAnEquipItemsOrderNames(
    { race: x.race, alignment: x.alignment, items: copies },
    theWordsAFieldHolds(theFieldOrNoWords(theOrderField(orders, 'target', x.id, p)?.value)),
  );
  items.set(String(x.id), copies);
}
// The items the hero `x` carries once his Use Item order of the phase `p` is carried out: a Philosopher's Stone is
// destroyed once it finds a company of the realm to raise (the turn's own rule, src/shared/:
// thePhilosophersStoneFindsACompanyToRaise, on the realm's companies as the phase begins); a charmed hero spends none of
// his items, and keeps it. Forecast limit: a company the phase's orders raise or bring before he acts.
function theStoneAHeroUses(
  orders: TheOrdersAsTheFormsForecastsReadThem,
  x: AHeroAsTheFormsForecastsReadHim,
  items: Map<string, AnItemAHeroCarries[]>,
  p: number,
  theRealmsCompanies: () => readonly ACompanyAsTheFormCarriesIt[],
): void {
  if (x._hiddenSkills) return;
  const target = theWordsAFieldHolds(theFieldOrNoWords(theOrderField(orders, 'target', x.id, p)?.value));
  const pack = items.get(String(x.id)) ?? [];
  const stone = pack.find((it) => it && (String(it.id) === target || it.name === target));
  if (!stone || !anItemIsAPhilosophersStone(stone)) return;
  const companies = theRealmsCompanies().map((a) => ({ quality: a.quality, skeletal: !!a.skeletal }));
  if (!thePhilosophersStoneFindsACompanyToRaise(companies)) return;
  items.set(
    String(x.id),
    pack.filter((it) => it !== stone && String(it?.id) !== String(stone.id)),
  );
}
// The items the hero `x` hands over in the phase `p` (his Send Item), as he acts; `whereHeStandsAsTheGiverActs` is where
// his comrade stands then. Both packs are settled by the turn's own rules, on copies (the report's items are never
// written): the giver puts on what he still holds, and the comrade wears what he is handed only where its slot has room.
function theItemsAHeroHandsOver(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  x: AHeroAsTheFormsForecastsReadHim,
  items: Map<string, AnItemAHeroCarries[]>,
  byKey: ReadonlyMap<string, AHeroAsTheFormsForecastsReadHim>,
  p: number,
  whereHeStandsAsTheGiverActs: (x: AHeroAsTheFormsForecastsReadHim) => WhereAHeroStands | null,
): void {
  // a Send Item order can hand over MULTIPLE items (comma-separated indices, or
  // "all"). Splice high→low so earlier removals don't shift the indices still to be moved.
  const recipKey = String(theFieldOrNoWords(theOrderField(orders, 'extra', x.id, p)?.value)).trim();
  const copiesOf = (key: string) => (items.get(key) ?? []).map((it) => (it ? { ...it } : it));
  const arr = copiesOf(String(x.id));
  if (!recipKey || !items.has(recipKey)) return;
  const recipCh = byKey.get(recipKey);
  if (!recipCh) return;
  // The items the turn hands over, by its own rule (src/shared/): "all", or each token a place (a plain whole number
  // in the pack's range) or an item's id or name, highest first; a granted Mithril suit stays on its wearer (R-129).
  // A CHARMED sender writes target='auto' — the engine picks the item and the player never sees which, so nothing can
  // be projected into the recipient's pack: 'auto' names no item, which is the right outcome; noted so it is not
  // later "fixed".
  const rawT = theWordsAFieldHolds(theFieldOrNoWords(theOrderField(orders, 'target', x.id, p)?.value)).trim();
  const uniq = theItemsASendItemOrderHandsOver(arr, rawT).places;
  // only DELIVER into the recipient's list this turn if they are co-located as he acts; a
  // cross-province send leaves the giver now but arrives with the recipient only at turn's end.
  const _same =
    whereAHeroStandsAfterTheOrdersBefore(report, orders, x.id, p)?.id === whereHeStandsAsTheGiverActs(recipCh)?.id;
  if (!uniq.length) return;
  const given = uniq.flatMap((i) => arr.splice(i, 1));
  normaliseEquipment({ race: x.race, alignment: x.alignment, items: arr });
  items.set(String(x.id), arr);
  if (!_same) return;
  const theirs = [...copiesOf(recipKey), ...given];
  settleTheItemsGainedAmongThoseHeCarries({ race: recipCh.race, alignment: recipCh.alignment, items: theirs }, given);
  items.set(recipKey, theirs);
}

// The unled GARRISON of a province, replayed from this player's orders in the SAME order the GM engine resolves them —
// Leave/Transfer-to-garrison and Recruit "to:garrison" APPEND (in army/checkbox order), Pick Up REMOVES (by index,
// highest first). The engine makes a Pick Up wait for any Leave in the same province in the same phase, so a Pick Up
// sees the leaves of its own phase by OTHER characters (projectedGarrison's includeSamePhase, the Pick Up form);
// pick-ups are only replayed for strictly earlier phases. This keeps the `g:i` indices the form emits aligned with the
// engine's live garrison. Rival/neutral changes to the garrison can't be foreseen.
// The garrison a province holds as the replay begins, from the report.
function theGarrisonTheReportShows(
  report: TheReportAsTheFormsForecastsReadIt,
  provId: unknown,
): ACompanyAsTheFormCarriesIt[] {
  const theOrderData = report.provinceOrderData ?? {};
  const pd = theOrderData[String(provId)];
  return (pd?.garrisonArmies ?? []).map((a) => theCompanyAsTheFormCarriesIt(a));
}
/** Whether a Pick Up takes up the garrison of the province `provId`: only where the report shows the realm holds it,
 *  as the turn takes it only in a province the hero's realm holds (R-180; the engine's
 *  aHeroMayGarrisonOrTakeUpTheGarrisonOf). It reads who holds the province from the report, so a province taken or lost
 *  earlier in the same turn is judged as it stood at the turn's start. */
export function aPickUpTakesTheGarrisonOf(report: TheReportAsTheFormsForecastsReadIt, provId: unknown): boolean {
  return (report.ownedProvinces ?? []).some((p) => p.id === provId);
}
// The garrison of the province `provId` as the phase begins (from `garrisons`, the replay's, or the report), with what
// the phase's orders add to it (`added`) but those of the hero `excludeCharId`.
function theGarrisonAPickUpOfThePhaseSees(
  report: TheReportAsTheFormsForecastsReadIt,
  garrisons: ReadonlyMap<unknown, readonly ACompanyAsTheFormCarriesIt[]>,
  added: ReadonlyMap<unknown, readonly WhatAHeroAddsToAGarrison[]>,
  provId: unknown,
  excludeCharId: unknown,
): ACompanyAsTheFormCarriesIt[] {
  // (a garrison the replay holds is a list, never undefined: none held is a miss, as `has` read it)
  const garr = (garrisons.get(provId) ?? theGarrisonTheReportShows(report, provId)).slice();
  (added.get(provId) ?? []).forEach((by) => {
    if (String(by.hero.id) === String(excludeCharId)) return;
    by.units.forEach((a) => garr.push(a));
  });
  return garr;
}
// Each garrison once the phase `ph` is over: what its orders add (`added`), then what its Pick Ups take — only strictly
// earlier phases' pick-ups are replayed into a later phase (same-phase pick-ups race on initiative).
// The beasts a Pick Up takes past the leader's beast command go back to the end of the garrison (`goBack`, by province).
function theGarrisonsAfterAPhase(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  garrisons: Map<unknown, ACompanyAsTheFormCarriesIt[]>,
  added: ReadonlyMap<unknown, readonly WhatAHeroAddsToAGarrison[]>,
  ph: number,
  goBack: ReadonlyMap<unknown, readonly ACompanyAsTheFormCarriesIt[]>,
): void {
  // (a garrison held keeps its place in the map: set again, the same list)
  const garrisonOf = (provId: unknown) => {
    const held = garrisons.get(provId) ?? theGarrisonTheReportShows(report, provId);
    garrisons.set(provId, held);
    return held;
  };
  added.forEach((bys, provId) => {
    const garr = garrisonOf(provId);
    bys.forEach((by) => {
      by.units.forEach((a) => garr.push(a));
    });
  });
  const theHeroesAsTheirGuardReadsThem: readonly (AHeroAsTheFormsForecastsReadHim | null | undefined)[] =
    report.characters ?? [];
  theHeroesAsTheirGuardReadsThem
    .filter((x): x is AHeroAsTheFormsForecastsReadHim => Boolean(x && x.alive !== false))
    .forEach((o) => {
      const act = theFieldOrNoWords(theOrderField(orders, 'action', o.id, ph)?.value);
      if (act !== 'Pick Up Army') return;
      const loc = whereAHeroStandsAfterTheOrdersBefore(report, orders, o.id, ph);
      if (!loc || !aPickUpTakesTheGarrisonOf(report, loc.id)) return;
      const tgt = theFieldOrNoWords(theOrderField(orders, 'target', o.id, ph)?.value);
      // the places the turn takes ("all", or each `g:N`), the last first (R-129)
      const garr = garrisonOf(loc.id);
      // (its target, `|| ''`: words, or a value String reads as the rule's toString does)
      theGarrisonPlacesAPickUpTakes(String(tgt), garr.length).forEach((i) => garr.splice(i, 1));
    });
  goBack.forEach((beasts, provId) => {
    const garr = garrisonOf(provId);
    beasts.forEach((a) => garr.push(a));
  });
}

// ── TRANSFER CHAINS ─────────────────────────────────────────────────────────────────────────
// A transfer reads the giver's companies with a STRICTLY SMALLER phase bound, so no cycle is possible and no depth
// cap is needed: king → Bryn in Spring, Bryn → Cara in Early Summer and Cara → Dain in Late Summer all project, and
// Dain can be ordered to act with the troops he will be leading. The replay carries each column from phase to phase,
// so a chain of any length projects; and a chain within one phase too (R-129), as below.
// The army list each character is LEADING once the phase `prevPh` is over, from what each hero led as it began
// (`armies`): every order that adds or removes armies — Recruit and Pick Up (add), Leave/Transfer and Disband (remove).
// This is what the Leave/Transfer and Disband forms show, so an army handed off or disbanded in an earlier phase does
// not appear, and one recruited or picked up earlier does. (predictedLocation already accounts for earlier moves /
// conquests, so the recipient and garrison-eligibility lists reflect where the character will actually be.) Armies
// TRANSFERRED to a character by ANOTHER of yours earlier this turn — a Leave/Transfer handed over, or a Recruit
// mustered "to:<this id>" — ARE projected in, through chains of any length.
// The heroes act in the turn's order of the phase (R-129: theHeroesInTheOrderTheTurnHasThemActInAPhase, as
// the items hand over), each on the columns as the heroes before him have left them: a comrade handed companies hands
// them on in the same phase, and a beast command's room is counted on the column as he acts. A hero the turn's order
// doesn't name (one who joins this turn, until the phase after, or has fallen) gives no order, as in the turn.
// Each company moves where the turn's rules send it (R-129): a recruit, a hand-over and a Pick Up's beasts
// past a beast command, a garrison company or band, risen dead; the beasts his Pick Up can't take go into `goBack`.
// What the phase's orders add to each garrison (`added`, by the province's id: each hero who adds any and what he adds)
// is worked out in the same walk, from each column as its hero acts (R-446: a comrade leaves what he was handed, and a
// beast past his command, the room counted as he acts, musters into the garrison); a Pick Up sees what the heroes before
// him added (the turn makes it wait for the leaves of its province). The companies a hero puts in a comrade's column
// are written in `ways`, if handed one (the Move note names them).
function theCompaniesEachHeroLeadsAfterAPhase(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  characters: readonly AHeroAsTheFormsForecastsReadHim[],
  armies: ReadonlyMap<AHeroAsTheFormsForecastsReadHim, ACompanyAsTheFormCarriesIt[]>,
  garrisons: ReadonlyMap<unknown, readonly ACompanyAsTheFormCarriesIt[]>,
  prevPh: number,
  goBack: Map<unknown, ACompanyAsTheFormCarriesIt[]>,
  ways: ACompanysWayToAComrade[] = [],
  theMarchesRead = true,
): {
  columns: Map<AHeroAsTheFormsForecastsReadHim, ACompanyAsTheFormCarriesIt[]>;
  added: Map<unknown, WhatAHeroAddsToAGarrison[]>;
} {
  const columns = new Map<AHeroAsTheFormsForecastsReadHim, ACompanyAsTheFormCarriesIt[]>();
  characters.forEach((x) => {
    columns.set(x, (armies.get(x) ?? []).slice());
  });
  const added = new Map<unknown, WhatAHeroAddsToAGarrison[]>();
  const theArmyOrders: readonly unknown[] = ['Recruit Armies', 'Pick Up Army', 'Leave/Transfer Army', 'Disband Army'];
  const givesAnArmyOrder = (x: AHeroAsTheFormsForecastsReadHim) =>
    theArmyOrders.includes(theFieldOrNoWords(theOrderField(orders, 'action', x.id, prevPh)?.value));
  if (!characters.some(givesAnArmyOrder)) return { columns, added };
  const actedBefore = new Set<AHeroAsTheFormsForecastsReadHim>();
  // (a comrade who acts before the giver stands where the phase leaves him; where the marches aren't read, where it finds
  // him)
  const whereHeStandsAsTheGiverActs = (x: AHeroAsTheFormsForecastsReadHim) =>
    whereAHeroStandsAfterTheOrdersBefore(
      report,
      orders,
      x.id,
      theMarchesRead && actedBefore.has(x) ? prevPh + 1 : prevPh,
    );
  theHeroesInTheOrderTheTurnHasThemActInAPhase(report, orders, characters, prevPh, theMarchesRead).forEach((x) => {
    theCompaniesAHeroMovesAsHeActs(
      report,
      orders,
      columns,
      garrisons,
      added,
      x,
      prevPh,
      goBack,
      ways,
      whereHeStandsAsTheGiverActs,
    );
    actedBefore.add(x);
  });
  return { columns, added };
}
// The companies the hero `char` adds to the garrison of the province he stands in as he acts in the phase `ph` (in
// `added`, after those of the heroes before him).
function theGarrisonIsAddedTo(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  added: Map<unknown, WhatAHeroAddsToAGarrison[]>,
  char: AHeroAsTheFormsForecastsReadHim,
  ph: number,
  units: readonly ACompanyAsTheFormCarriesIt[],
): void {
  const loc = whereAHeroStandsAfterTheOrdersBefore(report, orders, char.id, ph);
  if (!loc) return;
  const here = added.get(loc.id) ?? [];
  added.set(loc.id, here);
  here.push({ hero: char, units });
}
// What the order of the hero `char` in the phase `prevPh` does to the columns (`columns`, each as the heroes who acted
// before him have left it): a Recruit musters into his column or the comrade's it names, a Leave/Transfer or a Disband
// takes from his, a hand-over gives the comrade what he takes of it (the rest stays with the giver; all of it, where the
// turn refuses the comrade), a Pick Up takes from the garrison.
function theCompaniesAHeroMovesAsHeActs(
  report: TheReportAsTheFormsForecastsReadIt,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  columns: Map<AHeroAsTheFormsForecastsReadHim, ACompanyAsTheFormCarriesIt[]>,
  garrisons: ReadonlyMap<unknown, readonly ACompanyAsTheFormCarriesIt[]>,
  added: Map<unknown, WhatAHeroAddsToAGarrison[]>,
  char: AHeroAsTheFormsForecastsReadHim,
  prevPh: number,
  goBack: Map<unknown, ACompanyAsTheFormCarriesIt[]>,
  ways: ACompanysWayToAComrade[],
  whereHeStandsAsTheGiverActs: (x: AHeroAsTheFormsForecastsReadHim) => WhereAHeroStands | null,
): void {
  const charId = char.id;
  const columnOf = (x: AHeroAsTheFormsForecastsReadHim) => theColumnTheReplayGivesHim(columns, x);
  // (each column as he acts: a beast command's room is counted on it)
  const asHeActs = (x: AHeroAsTheFormsForecastsReadHim) => columns.get(x);
  const prevAction = theFieldOrNoWords(theOrderField(orders, 'action', charId, prevPh)?.value);
  const prevTarget = theFieldOrNoWords(theOrderField(orders, 'target', charId, prevPh)?.value);
  if (prevAction === 'Recruit Armies') {
    // A Recruit mustered "to:<a comrade's id>" joins that comrade's column. The engine hires MERCENARIES first and
    // appends native recruits after, so the projection must use the same order or the Blood Offering S:/E: indices
    // would point at the wrong units.
    const toks = theWordsAFieldHolds(prevTarget)
      .split(',')
      .map((t) => t.trim());
    // (both worked out on the columns as he acts, before either moves a company)
    const toAComrade = whereTheCompaniesARecruitRaisesMuster(
      report,
      orders,
      char,
      prevPh,
      toks,
      toks.find((t) => t.startsWith('to:')) ?? 'to:self',
      asHeActs,
    );
    const wrap = theRecruitBoxesOf(orders, charId, prevPh);
    // the default muster destination is still THIS character, but recruits sent to the province
    // garrison ("to:garrison") or handed to a friendly hero ("to:<id>") do NOT join this
    // character — so they must not show in this hero's projected led-army preview (that stale
    // display was what made garrison-bound units look as though they marched off with the
    // hero).
    const musters = wrap
      ? whereTheCompaniesARecruitRaisesMuster(
          report,
          orders,
          char,
          prevPh,
          wrap.ticked.map((cb) => theFieldOrNoWords(cb.value)),
          wrap.dest ? wrap.dest.value : 'to:self',
          asHeActs,
        )
      : null;
    if (toAComrade.dest !== char) {
      const comrades = columns.get(toAComrade.dest);
      if (comrades) toAComrade.toTheColumn.forEach((u) => comrades.push(u));
      ways.push({ from: char, to: toAComrade.dest, how: 'recruited for him', companies: toAComrade.toTheColumn });
    }
    if (musters) {
      const led = columnOf(char);
      if (musters.dest === char) musters.toTheColumn.forEach((u) => led.push(u));
      // garrison companies, and beasts past the column's beast command, muster into the garrison (R-129)
      theGarrisonIsAddedTo(report, orders, added, char, prevPh, musters.toTheGarrison);
    }
  } else if (prevAction === 'Pick Up Army') {
    const led = columnOf(char);
    const ploc = whereAHeroStandsAfterTheOrdersBefore(report, orders, charId, prevPh);
    // the garrison as it stands at THAT phase, where his realm holds the province (R-180)
    const pgarr =
      ploc && aPickUpTakesTheGarrisonOf(report, ploc.id)
        ? theGarrisonAPickUpOfThePhaseSees(report, garrisons, added, ploc.id, charId)
        : [];
    // the places the turn takes, the last first, and the beasts past his beast command back to the garrison
    // (its target, `|| ''`: words, or a value String reads as the rule's toString does; each place one of the garrison's)
    const takenUp = theGarrisonPlacesAPickUpTakes(String(prevTarget), pgarr.length).map((i) =>
      theCompanyAsTheFormCarriesIt(theOneAt(pgarr, i), false),
    );
    const { taken, left } = theCompaniesALeaderTakesUpToHisBeastCommandsRoom(
      takenUp,
      theRoomHisBeastCommandLeaves(report, char, led),
      asTheReportShowsIt,
    );
    // out on open water he takes aboard only what his ships can carry, the rest back to the garrison (R-171)
    const { aboard, back } = heStandsOnOpenWater(report, orders, char, prevPh)
      ? theCompaniesALeaderTakesAboardOnOpenWater(
          hisColumnOnOpenWater(char, led),
          taken,
          takesHalfAHullAboardOrIsYetToBeRaised,
        )
      : { aboard: taken, back: [] };
    aboard.forEach((a) => led.push(a));
    // (a company is taken up only where he stands: `left` and `back` hold none where `ploc` is none)
    if ((left.length || back.length) && ploc) goBack.set(ploc.id, [...(goBack.get(ploc.id) ?? []), ...left, ...back]);
  } else if (prevAction === 'Leave/Transfer Army' || prevAction === 'Disband Army') {
    // handed to a comrade: he takes what the turn gives him, and the beasts past his beast command stay with the giver,
    // at the end of his column
    const extra = prevAction === 'Leave/Transfer Army' ? theOrderField(orders, 'extra', charId, prevPh)?.value : '';
    const recipient =
      extra !== '' && extra != null && inWords(extra) !== '-1'
        ? (report.characters ?? []).find((x) => String(x.id) === inWords(extra))
        : null;
    // the turn hands companies only to a comrade standing beside the giver as he acts, and to none whose vow forbids him
    // to lead them: the companies stay where they are
    if (
      recipient &&
      (whereAHeroStandsAfterTheOrdersBefore(report, orders, charId, prevPh)?.id !==
        whereHeStandsAsTheGiverActs(recipient)?.id ||
        theVowWhoseBondForbidsAHeroToLeadCompanies(recipient) !== null)
    )
      return;
    const led = columnOf(char);
    const ledBefore = led.slice();
    let removed: ACompanyAsTheFormCarriesIt[] = [];
    if (prevTarget === 'all') removed = led.splice(0, led.length);
    else
      theWordsAFieldHolds(prevTarget)
        .split(',')
        .filter(Boolean)
        .forEach((val) => {
          val = val.trim();
          // (by its type or its name, as the turn takes it: R-129, R-170)
          const idx = theCompanyANameOfAHandOverOrADisbandTakes(led, val);
          if (idx >= 0) removed.push(...led.splice(idx, 1));
        });
    const comrades = recipient ? columns.get(recipient) : undefined;
    // out on open water the turn refuses a hand-over either column's ships couldn't carry: both stay as they were (R-171)
    if (
      prevAction === 'Leave/Transfer Army' &&
      removed.length &&
      aHandOverTheTurnRefusesOnOpenWater(report, orders, char, prevPh, led, recipient, comrades, removed)
    ) {
      led.splice(0, led.length, ...ledBefore);
      return;
    }
    if (recipient && comrades) {
      const { taken, left } = whatAComradeTakesOfAHandOver(report, recipient, comrades, removed);
      taken.forEach((a) => comrades.push(a));
      left.forEach((a) => led.push(a));
      ways.push({ from: char, to: recipient, how: 'handed over', companies: taken });
    }
    // left in the garrison: no comrade named (R-129)
    if (prevAction === 'Leave/Transfer Army' && !(extra !== '' && extra != null && inWords(extra) !== '-1'))
      theGarrisonIsAddedTo(report, orders, added, char, prevPh, removed);
  }
}

// Predict each character's item list at the given phase: the replay's (theItemsAPhasesOrdersHandOver).
export function whatAHeroCarriesAsAPhaseBegins(
  report: TheReportAsTheFormsForecastsReadIt | null | undefined,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  charId: unknown,
  upToPhaseExclusive: number,
): AnItemAHeroCarries[] {
  if (!report) return [];
  return theFormsReplayOfThePhasesBefore(report, orders, upToPhaseExclusive).items.get(String(charId)) ?? [];
}

/** The items the hero `charId` carries as he acts in the phase `p`: the replay's as the phase begins, with what the
 *  heroes who act before him in it have handed over. */
export function whatAHeroCarriesAsHeActsInAPhase(
  report: TheReportAsTheFormsForecastsReadIt | null | undefined,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  charId: unknown,
  p: number,
): AnItemAHeroCarries[] {
  if (!report) return [];
  const characters = report.characters ?? [];
  const { items, armies, garrisons } = theFormsReplayOfThePhasesBefore(report, orders, p);
  const byKey = new Map(characters.map((x) => [String(x.id), x]));
  const theRealmsCompanies = theCompaniesTheRealmHoldsIn(report, armies, garrisons);
  theItemsAPhasesOrdersHandOver(report, orders, characters, items, byKey, p, theRealmsCompanies, String(charId));
  return items.get(String(charId)) ?? [];
}

// the unled GARRISON of a province at a given phase: the replay's as the phase begins (theGarrisonsAfterAPhase), with,
// when includeSamePhase is set (the Pick Up form), the leaves at `phase` itself by OTHER characters than excludeCharId.
export function whatAGarrisonHoldsAsAPhaseBegins(
  theReport: TheReportAsTheFormsForecastsReadIt | null | undefined,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  provId: unknown,
  phase: number,
  includeSamePhase: boolean | undefined,
  excludeCharId: unknown,
): ACompanyAsTheFormCarriesIt[] {
  const report = theReport ?? {};
  const replay = theFormsReplayOfThePhasesBefore(report, orders, phase);
  if (!includeSamePhase) {
    // (a garrison the replay holds is a list, never undefined: none held is a miss, as `has` read it)
    return (replay.garrisons.get(provId) ?? theGarrisonTheReportShows(report, provId)).slice();
  }
  // (what the phase's orders add to the garrison, the replay's walk of the phase: R-446)
  const { added } = theCompaniesEachHeroLeadsAfterAPhase(
    report,
    orders,
    report.characters ?? [],
    replay.armies,
    replay.garrisons,
    phase,
    new Map(),
  );
  return theGarrisonAPickUpOfThePhaseSees(report, replay.garrisons, added, provId, excludeCharId);
}

// the army list a character is LEADING at the start of a given phase: the replay's (theCompaniesAHeroLeadsAfterAPhase).
export function whatAHeroLeadsAsAPhaseBegins(
  theReport: TheReportAsTheFormsForecastsReadIt | null | undefined,
  orders: TheOrdersAsTheFormsForecastsReadThem,
  charId: unknown,
  upToPhaseExclusive: number,
): ACompanyAsTheFormCarriesIt[] {
  const report = theReport ?? {};
  const char = (report.characters ?? []).find((x) => x.id === charId);
  if (!char) return [];
  return theColumnTheReplayGivesHim(
    theFormsReplayOfThePhasesBefore(report, orders, upToPhaseExclusive).armies,
    char,
  ).slice();
}
