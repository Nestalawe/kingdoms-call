import {
  TERROR_MAX_STACKS,
  theTurnAtWhoseStartAStackOfTerrorFades,
} from '../rules-on-plain-values/the-terror-an-evil-victory-leaves-its-share-a-stack-and-its-most-stacks.ts';
import {
  theBlightedProvincesARealmHolds,
  type AProvinceAsGraveGoodsReadIt,
} from '../rules-on-plain-values/grave-goods-an-undead-realms-gold-from-the-blighted-land-it-holds.ts';
import type { Province } from '../../schemas/saved-game-state.ts';

// ── THE MARKS ON A PROVINCE ────
// The marks a realm's alignment leaves on a province, each laid, lifted and faded here, and each with its own
// wipe: consecrated ground (a Divine realm's, laid by its heroes: player.consecratedProvIds), wiped when its province
// changes hands or passes from the realm, and spent by a Divine return; Terror (an Evil victory's, on the province:
// _terrorStacks, _terrorTurn, _terrorisedBy, _terrorPct, and the turn each stack was laid on, _terrorLaidOnTurns),
// which no battle spends: each stack fades at the start of the third turn after the one it was laid in (R-530), and
// all go when the province changes hands or a Vow of Mercy lifts them (R-307); and Enslave (an older save's Evil conquest's, on the
// province: _enslavedUntil), which fades with the turns; and the blight (an Undead hero's, on the world:
// world.blightedProvIds), which nothing wipes (R-340).
// Most reads of a mark are here too, but Terror's stacks are also read where they act: the battle's weakening
// (src/engine/battle/evil-terror.ts), the tribute of fear (src/engine/rules-on-plain-values/an-evil-realms-tribute-…),
// the bots' choice of where to lay it (src/engine/bots/missions.ts and bots/the-terror-an-evil-realms-lone-heroes-…)
// and the report's reading (terrorReadingOf, src/views/turn-report.ts).
// The fields stay where the save keeps them. This module writes state, so it is not in src/engine/rules/; the rows that
// say how much each mark gives are the alignment abilities' (src/content/alignment-abilities-…).

// ── CONSECRATED GROUND ──
/** A realm as consecration reads it: its alignment, and its consecrated provinces (an older save's single one the
 *  save's upgrade folds into the list first). */
export interface ARealmAsConsecrationReadsIt {
  readonly alignment?: string | undefined;
  consecratedProvIds?: number[] | undefined;
}
// a Divine realm may hold as many consecrated provinces as its heroes lay (no limit). Consecration is stored as a LIST (player.consecratedProvIds); this helper returns it (the save's upgrade folds a
// legacy single `consecratedProvId` into the list). A read: a realm that holds no list (a new game's, until its first
// consecration) reads none, and is left as it was.
export function consecratedIds(pl: ARealmAsConsecrationReadsIt | null | undefined): readonly number[] {
  return pl && Array.isArray(pl.consecratedProvIds) ? pl.consecratedProvIds : [];
}
export function isConsecrated(pl: ARealmAsConsecrationReadsIt | null | undefined, provId: number) {
  return consecratedIds(pl).includes(provId);
}
// consecration is holy ground anyone can SEE (altars, standing stones), not a private fact of the
// owner. This tells us whether a province is consecrated by its CURRENT owner, so the map can mark
// it for every player who can see the province — not only the Divine king who blessed it.
export function provinceConsecrated(
  gs: { readonly players?: readonly ARealmAsConsecrationReadsIt[] | null | undefined } | null | undefined,
  prov: { readonly id: number; readonly owner?: number | null | undefined } | null | undefined,
) {
  if (prov?.owner == null) return false;
  const owner = gs?.players?.[prov.owner];
  return !!owner && isConsecrated(owner, prov.id);
}
/** Lays consecrated ground: the province joins the list its realm holds (Consecrate's outcome, its checks passed); a
 *  realm that holds none yet is given its list here, the one place a list is begun. */
export function layConsecratedGround(pl: ARealmAsConsecrationReadsIt, provId: number) {
  if (Array.isArray(pl.consecratedProvIds)) pl.consecratedProvIds.push(provId);
  else pl.consecratedProvIds = [provId];
}
/** Lifts one consecrated province from a realm's list (its capture, or a Divine return spending it). Whether it was
 *  there. */
export function liftConsecratedGround(pl: ARealmAsConsecrationReadsIt | null | undefined, provId: number) {
  const list = pl?.consecratedProvIds;
  if (!Array.isArray(list)) return false;
  const at = list.indexOf(provId);
  if (at < 0) return false;
  list.splice(at, 1);
  return true;
}
/** Fades the consecrated ground a realm no longer holds: its list becomes the provinces it keeps (as the season
 *  closes). */
export function keepOnlyTheConsecratedGroundARealmHolds(pl: ARealmAsConsecrationReadsIt, kept: number[]) {
  pl.consecratedProvIds = kept;
}

// ── DESECRATION ──
/** The world as desecration reads it: the provinces an Undead realm took while holy (R-349), kept whoever
 *  holds them. */
export interface AWorldAsTheDesecrationReadsIt {
  desecratedProvIds?: number[] | undefined;
}
/** Whether a province is desecrated: never consecrated again, by any route (R-349). */
export function isDesecrated(world: AWorldAsTheDesecrationReadsIt | null | undefined, provId: number) {
  return (world?.desecratedProvIds ?? []).includes(provId);
}
/** Desecrates a province, for good (an Undead realm takes it while consecrated); once. */
export function layDesecration(world: AWorldAsTheDesecrationReadsIt, provId: number) {
  const theList = (world.desecratedProvIds ??= []);
  if (!theList.includes(provId)) theList.push(provId);
}

// ── BLIGHT ──
/** The world as the blight reads it: the provinces blighted (R-338), kept whoever holds them. */
export interface AWorldAsTheBlightReadsIt {
  blightedProvIds?: number[] | undefined;
}
/** Whether a province is blighted (Blight the Land's mark: for good, R-340). */
export function isBlighted(world: AWorldAsTheBlightReadsIt | null | undefined, provId: number) {
  return (world?.blightedProvIds ?? []).includes(provId);
}
/** Lays the blight on a province, for good (Blight the Land's outcome, its checks passed). */
export function layBlight(world: AWorldAsTheBlightReadsIt, provId: number) {
  (world.blightedProvIds ??= []).push(provId);
}
/** The blighted provinces a realm holds in the world (Grave Goods and the dead fear nothing read it). */
export function theBlightedProvincesARealmHoldsInTheWorld(
  world: (AWorldAsTheBlightReadsIt & { readonly provinces: readonly AProvinceAsGraveGoodsReadIt[] }) | null | undefined,
  theRealm: number | null | undefined,
): number {
  return theBlightedProvincesARealmHolds(theRealm, world?.provinces ?? [], (id) => isBlighted(world, id));
}

// ── TERROR ──
/** A province as Terror reads and writes it. */
type AProvinceAsTerrorMarksIt = Pick<
  Province,
  '_terrorStacks' | '_terrorTurn' | '_terrorisedBy' | '_terrorPct' | '_terrorLaidOnTurns'
>;
/** The turn each stack of Terror on a province was laid on, the oldest first (R-530): the save's list; or, for a
 *  running game's Terror saved before each stack kept its turn, the turn the last was laid on for every stack (so all
 *  fade together, three turns after it), a count above the most read as the most. None where no Terror lingers. */
export function theTurnsEachStackOfTerrorWasLaidOn(prov: AProvinceAsTerrorMarksIt): number[] {
  if (!prov._terrorStacks || prov._terrorTurn === undefined) return [];
  if (prov._terrorLaidOnTurns) return [...prov._terrorLaidOnTurns];
  return Array.from({ length: Math.min(TERROR_MAX_STACKS, prov._terrorStacks) }, () => prov._terrorTurn ?? 0);
}
/** The turn at whose start each stack of Terror on a province fades, the first to go first (R-530). */
export function theTurnsAtWhoseStartEachStackOfTerrorFades(prov: AProvinceAsTerrorMarksIt): number[] {
  return theTurnsEachStackOfTerrorWasLaidOn(prov).map(theTurnAtWhoseStartAStackOfTerrorFades);
}
/** At the start of a turn, the stacks of Terror on a province past their turns fade (R-530); the others stay as they
 *  are, and when the last goes every field of the Terror goes with it. How many faded. A province whose Terror is
 *  all still in its turns is left untouched: a running game's keeps the shape it was saved in. */
export function theStacksOfTerrorPastTheirLastTurnFade(prov: AProvinceAsTerrorMarksIt, turn: number): number {
  const theTurns = theTurnsEachStackOfTerrorWasLaidOn(prov);
  const theStacksLeft = theTurns.filter((laidOn) => theTurnAtWhoseStartAStackOfTerrorFades(laidOn) > turn);
  const faded = theTurns.length - theStacksLeft.length;
  if (faded === 0) return 0;
  if (theStacksLeft.length === 0) {
    liftEveryStackOfTerrorFromAProvince(prov);
    return faded;
  }
  prov._terrorLaidOnTurns = theStacksLeft;
  prov._terrorStacks = theStacksLeft.length;
  return faded;
}
/** Whether Terror lingers on a province (each stack for its three turns, R-530; until the province changes hands). */
export function terrorLingersOnAProvince<TheProvince extends AProvinceAsTerrorMarksIt>(
  prov: TheProvince,
): prov is TheProvince & { _terrorStacks: number; _terrorTurn: number } {
  return !(!prov._terrorStacks || prov._terrorTurn === undefined);
}
/** Lays a stack of Terror on a province, by a realm, this turn, at its share a stack. Each stack keeps the turn it was
 *  laid on, so a new one never renews the older ones; where TERROR_MAX_STACKS already lie, the new one replaces the
 *  oldest (R-530). The first realm to lay Terror where none lies owns it, at its share a stack; a later realm's stack
 *  only adds to the count (R-310). */
export function layATerrorStackOnAProvince(
  tp: AProvinceAsTerrorMarksIt,
  turn: number,
  byPlayer: number,
  theShareAStack: number,
) {
  const someLies = (tp._terrorStacks ?? 0) > 0 && tp._terrorisedBy !== undefined;
  const theTurns = [...theTurnsEachStackOfTerrorWasLaidOn(tp), turn].slice(-TERROR_MAX_STACKS);
  tp._terrorLaidOnTurns = theTurns;
  tp._terrorStacks = theTurns.length;
  tp._terrorTurn = turn;
  if (someLies) return;
  tp._terrorisedBy = byPlayer;
  tp._terrorPct = theShareAStack;
}
/** Every stack of Terror on a province starts its three turns again, as one laid this turn; the count, the realm whose
 *  Terror it is and its share a stack stay (R-534: Spread Dread where Terror already grips). How many stacks. */
export function everyStackOfTerrorOnAProvinceStartsItsTurnsAgain(prov: AProvinceAsTerrorMarksIt, turn: number): number {
  const theStacks = theTurnsEachStackOfTerrorWasLaidOn(prov).length;
  prov._terrorLaidOnTurns = Array.from({ length: theStacks }, () => turn);
  prov._terrorTurn = turn;
  return theStacks;
}
/** Lifts the Terror from a province its own realm holds (an older save's: no realm lays Terror on its own ground),
 *  every field of it, its share a stack too. */
export function liftTheTerrorFromAProvinceItsRealmHolds(prov: AProvinceAsTerrorMarksIt) {
  liftEveryStackOfTerrorFromAProvince(prov);
}

/** Lifts every stack of Terror from a province, whoever laid it (the Vow of Mercy's boon at the turn's end;
 *  a change of hands, R-307). Whether any lay there. */
export function liftEveryStackOfTerrorFromAProvince(prov: AProvinceAsTerrorMarksIt): boolean {
  const thereWasTerror = (prov._terrorStacks ?? 0) > 0;
  delete prov._terrorStacks;
  delete prov._terrorTurn;
  delete prov._terrorisedBy;
  delete prov._terrorPct;
  delete prov._terrorLaidOnTurns;
  return thereWasTerror;
}

// ── ENSLAVE ──
/** Whether Enslave still holds a province on a turn (it fades once that turn is past its last). */
export function theEnslavedProvinceStillPaysLess(
  pv: { readonly _enslavedUntil?: number | null | undefined },
  turn: number,
) {
  return pv._enslavedUntil != null && pv._enslavedUntil >= turn;
}
