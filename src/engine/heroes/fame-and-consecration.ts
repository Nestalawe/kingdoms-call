import { theSkillsAHeroCounts } from '../rules-on-plain-values/the-kings-arm-the-trained-level-a-hero-counts-while-it-is-lent.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_FIGURES_OF_THE_ROLL_TO_SPOT_AN_ENEMY_HERO_IN_AN_OWNED_PROVINCE } from '../../content/the-sight-rules-numbers-an-armys-size-band-spotting-an-enemy-in-an-owned-province-and-a-spys-success.ts';
import { theStateThePairsEntryHolds } from '../rules-on-plain-values/how-two-realms-stand-the-key-of-the-pair-and-the-state-its-entry-holds.ts';
import { homeFounderOf } from '../grand-design.ts';
import { hexDistP } from '../world/map-helpers.ts';
import {
  consecratedIds,
  type ARealmAsConsecrationReadsIt,
} from '../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { perkTier } from '../titles/perks.ts';
import { discProvCoastal } from '../discoveries.ts';
import {
  whatARealmsDiscoveriesAddToSpottingALurker,
  type ARealmAsTheDiscoveriesReadIt,
} from '../rules/the-registry-of-discovery-effects.ts';
import { theReturnARealmsAlignmentGivesItsFallen } from '../rules/the-registry-of-alignment-abilities.ts';
import type { TheReturnARealmsAlignmentGivesItsFallen } from '../rules/the-registry-of-content-effects.ts';
import { theTurnAReturnIsCountedFrom } from '../rules-on-plain-values/the-soul-is-taken-a-divine-hero-an-undead-hero-slays-is-bound-until-the-undead-king-falls.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { GameState, Grave, Province, SkillLevels } from '../../schemas/saved-game-state.ts';

// Its types (plan P1-10b9): each parameter typed as wide as the body's guards (plan P1-10b's Decision 3), so each guard
// stays, though a state the turn hands always holds what it guards. Ids are plain numbers (the schema brands them).
/** A province as consecration and spotting read it. */
interface AProvinceAsTheseRead {
  readonly id: number;
  readonly owner?: number | null | undefined;
  readonly tax: number;
  readonly row: number;
  readonly col: number;
  readonly terrain: string;
  readonly characters?: readonly number[] | null | undefined;
}
/** A hero as the names' safety nets read it (a guard, a wanderer, a crown's hero). */
interface AHeroAsTheNamesRead {
  name?: string | null | undefined;
  _isNeutralGuard?: boolean | undefined;
  readonly player?: number | null | undefined;
  readonly alive?: boolean | undefined;
  readonly location: number;
  readonly armies?: readonly unknown[] | null | undefined;
}
/** A hero as spotting reads it: a lurker's id and skills, a watcher's realm and skills (and, for the Wonders' home,
 *  where a king stands). */
type AHeroAsSpottingReadsIt = NonNullable<NonNullable<Parameters<typeof homeFounderOf>[0]>['characters']>[number] & {
  readonly id: number;
  readonly alive: boolean;
  readonly skills?: Partial<SkillLevels> | null | undefined;
};
/** The state as these read it: the realms, the heroes (by id), the relations, the turn and the map. */
interface TheStateAsTheseReadIt<TheProvince extends AProvinceAsTheseRead = AProvinceAsTheseRead> {
  readonly players?: readonly (ARealmAsConsecrationReadsIt & ARealmAsTheDiscoveriesReadIt)[] | null | undefined;
  readonly characters: readonly AHeroAsSpottingReadsIt[];
  readonly relations?: Readonly<Partial<Record<string, string>>> | null | undefined;
  readonly turn: number;
  readonly world: Pick<GameState['world'], 'cols' | 'rows'> & {
    readonly provinces: readonly (TheProvince | null | undefined)[];
  };
}

// ── MITHRIL ARMOUR ── A GRANTED (never lair-rolled) relic worn by Dwarven characters of a Dwarven
// realm. Kept out of ALL_MAGIC_ITEMS_P so rollMagicItem never awards it and every qualifying dwarf
// can hold their own copy. Effect stat 'mithrilArmour' reduces melee damage dealt to the wearer by
// 2 (applied per-hit in pcMeleeDamage; non-stacking — one suit is enough).
export const MITHRIL_ARMOUR = {
  name: 'Mithril Armour',
  slot: 'armour',
  desc: 'Melee and arrow attacks against the wearer deal 2 less damage',
  lore: "A suit of the dwarves' own mithril, light as linen and harder than steel; granted to every dwarven character of a dwarven realm and never found in a lair. Every melee blow or arrow that lands on the wearer deals 2 less damage (never below 1).",
  effect: { stat: 'mithrilArmour', bonus: 2 },
  tier: 2, // the armour floor the save's upgrade gives an item with no row in the treasury
};
// duplicate items of the SAME type (same name) do NOT stack — a character may hold several, but
// only ONE of each name has any effect. Every place that sums item effects runs the item list
// through this first. (Different items that happen to share a stat still stack normally.) Consecration itself (its list,
// whether a province is consecrated, laid, lifted and faded) is the marks' module's (src/engine/world/the-marks-on-a-
// province-…, plan P1-19ay2).
// DIVINE RETURN needs holy ground. The consecrated provinces a realm still OWNS — the only places a
// fallen Divine character can be restored. `nearestConsecratedProv` picks the one closest (hex
// distance, ties → the richer) to where the body lies. Each hands back the provinces of the state it is handed
// (generic in their type, plan P1-10b38: the Divine return writes to the one it is handed).
export function ownedConsecratedProvs<TheProvince extends AProvinceAsTheseRead>(
  state: TheStateAsTheseReadIt<TheProvince>,
  pi: number,
) {
  const pl = (state.players ?? [])[pi];
  if (!pl) return [];
  return consecratedIds(pl)
    .map((id) => state.world.provinces[id])
    .filter((pv): pv is TheProvince => pv?.owner === pi);
}
export function nearestConsecratedProv<TheProvince extends AProvinceAsTheseRead>(
  state: TheStateAsTheseReadIt<TheProvince>,
  pi: number,
  fromProvId: number | null | undefined,
): TheProvince | null | undefined {
  const list = ownedConsecratedProvs(state, pi);
  if (!list.length) return null;
  const from = fromProvId != null ? state.world.provinces[fromProvId] : null;
  if (!from) return list[0];
  let best: TheProvince | null = null,
    bd = Infinity;
  list.forEach((pv) => {
    const d = hexDistP(from, pv, state.world.cols);
    if (d < bd || (d === bd && (pv.tax || 0) > (Number(best?.tax) || 0))) {
      bd = d;
      best = pv;
    }
  });
  return best;
}
/** A grave of a realm Divine Grace serves. */
type ADivineRealmsGrave = Grave & { player: NonNullable<Grave['player']> };
/** Whether Divine Grace waits to return the hero of this grave (the turn's start, 7d, and his realm's report read it):
 *  his realm's alignment raises its fallen, no Undead realm holds his soul bound (R-345), and a fallen monarch only as
 *  the king it promised a return, or freed (R-348). One whose grace was lost may still be in it: `_divineLost`. */
export function doesDivineGraceAwaitThisGrave(
  state: Pick<GameState, 'players' | 'characters'>,
  g: Grave,
): g is ADivineRealmsGrave {
  return (
    g.player !== null &&
    theReturnARealmsAlignmentGivesItsFallen(state.players[g.player]?.alignment) !== null && // Divine grace (its row)
    g._soulBoundBy == null &&
    (!g._monarch || g._soulFreedOnTurn != null || state.characters.some((h) => h.id === g.id && h._divineReturn))
  );
}
/** The turn at whose start Divine Grace returns the hero of a grave it awaits (R-491, R-492): counted from the turn he
 *  fell, or a freed soul from the turn he was freed; a hero at the turn after next, the king it promised a return at the
 *  next. */
export function theTurnDivineGraceReturnsHim(
  state: Pick<GameState, 'characters'>,
  grave: Grave,
  theReturn: TheReturnARealmsAlignmentGivesItsFallen,
): number {
  const theKingItPromised = !!grave._monarch && state.characters.some((h) => h.id === grave.id && h._divineReturn);
  return (
    theTurnAReturnIsCountedFrom(grave.killedOnTurn || 0, grave._soulFreedOnTurn) +
    (theKingItPromised ? theReturn.theTurnsUntilAKingsReturn : theReturn.theTurnsUntilTheReturn)
  );
}
/** A fallen hero of a realm Divine Grace waits to return, as his realm's report foresees it (R-493). */
interface ADivineReturnForeseen {
  readonly id: number;
  /** The turn at whose start he returns: the turn he is due, and never before the next turn's start. */
  readonly theTurnHeReturns: number;
  /** The holy province the return would raise him on if the turn began now (none: no holy ground left for him). */
  readonly theProvinceHeWouldRiseOn: Province | null;
  /** With none left for him, whether the realm holds holy ground all the same, which heroes who fell before him take
   *  first. */
  readonly theHolyGroundGoesToTheEarlierFallen: boolean;
}
/** Each fallen hero of realm `pi` Divine Grace waits to return, the longest dead first, with the turn he returns and
 *  the holy province the return would raise him on if the turn began now: as the turn's start (7d) chooses, the
 *  nearest consecrated province the realm holds to where the body lies, each taking one, so the next goes to the next
 *  nearest (R-493). It writes nothing: the realm's list is read, never spent. */
export function theDivineReturnsARealmAwaits(state: GameState, pi: number): ADivineReturnForeseen[] {
  const theRealm = state.players[pi];
  const theReturn = theReturnARealmsAlignmentGivesItsFallen(theRealm?.alignment);
  if (!theRealm || theReturn === null) return [];
  let theHolyGroundLeft: number[] = [...(asItsGuardReadsIt(theRealm.consecratedProvIds) ?? [])];
  // whether the realm holds any holy ground at all, as the return reads it, before any is spent
  let itHoldsHolyGround: boolean | undefined;
  return (asItsGuardReadsIt(state.heroGraveyard) ?? [])
    .filter((g) => g.player === pi && doesDivineGraceAwaitThisGrave(state, g) && !g._divineLost)
    .sort((a, b) => (a.killedOnTurn || 0) - (b.killedOnTurn || 0))
    .flatMap((grave) => {
      const hero = state.characters.find((h) => h.id === grave.id);
      if (!hero) return [];
      const asItWouldBe = {
        ...state,
        players: state.players.map((p, i) => (i === pi ? { ...p, consecratedProvIds: theHolyGroundLeft } : p)),
      };
      const whereHeLies = asItsGuardReadsIt(grave.location) ?? hero.location;
      itHoldsHolyGround ??= nearestConsecratedProv(state, pi, whereHeLies) != null;
      const there = nearestConsecratedProv(asItWouldBe, pi, whereHeLies) ?? null;
      if (there) theHolyGroundLeft = theHolyGroundLeft.filter((id) => id !== there.id);
      return [
        {
          id: grave.id,
          theTurnHeReturns: Math.max(theTurnDivineGraceReturnsHim(state, grave, theReturn), (state.turn || 1) + 1),
          theProvinceHeWouldRiseOn: there,
          theHolyGroundGoesToTheEarlierFallen: there === null && itHoldsHolyGround,
        },
      ];
    });
}
// a neutral province guard becomes an ordinary wandering hero (hireable, listed under Wandering
// Heroes, labelled "(wandering)"). Used when a guard survives the loss of his last unit, and by the
// turn-start / pre-report safety net for any guard left troopless or standing in a player's land.
export function demoteGuardToWanderer(h: AHeroAsTheNamesRead | null | undefined) {
  if (!h) return;
  h._isNeutralGuard = false; // (armies are left as they are — the combat site has already emptied them)
  const base = (h.name ?? '').replace(/\s*\(wandering\)/gi, '').trim();
  h.name = base + ' (wandering)';
}
// the inverse of demoteGuardToWanderer. The ' (wandering)' suffix is baked into the NAME, so EVERY
// path that puts a masterless hero into a realm's service must take it off again — the Hire order
// did, but Charm's permanent join and Resurrect did not, leaving heroes called "Marigold the Bright
// (wandering)" serving a crown. One helper, used by all of them.
export function claimWandererName(h: Pick<AHeroAsTheNamesRead, 'name'> | null | undefined) {
  if (!h) return;
  h.name = (h.name ?? '').replace(/\s*\(wandering\)/gi, '').trim();
}
// Safety net for saves already carrying the bug (and for any future path that forgets): no
// character who serves a crown may wear the wandering tag. Run at turn start. Returns the number
// repaired.
export function normaliseOwnedNames(gs: {
  readonly characters?: readonly (AHeroAsTheNamesRead | null | undefined)[] | null | undefined;
}) {
  let n = 0;
  (gs.characters ?? []).forEach((c) => {
    if (c?.player == null) return;
    if (/\(wandering\)/i.test(c.name ?? '')) {
      claimWandererName(c);
      n++;
    }
  });
  return n;
}
// Safety net: every living neutral "guard" who leads no troops, or who stands in a province a
// player now owns, is really a wanderer — normalise them. Returns the number repaired.
export function normaliseStrandedGuards(gs: {
  readonly characters?: readonly (AHeroAsTheNamesRead | null | undefined)[] | null | undefined;
  readonly world?:
    | { readonly provinces?: readonly (Pick<Province, 'owner'> | null | undefined)[] | null | undefined }
    | null
    | undefined;
}) {
  let n = 0;
  (gs.characters ?? []).forEach((c) => {
    if (c?.player !== null || !c.alive || !c._isNeutralGuard) return;
    const pv = (gs.world?.provinces ?? [])[c.location];
    if ((c.armies ?? []).length === 0 || pv?.owner != null) {
      demoteGuardToWanderer(c);
      n++;
    }
  });
  return n;
}
// relation lookup usable at MODULE level (buildTurnReport can't reach the runTurn-nested
// areEnemies/relationBetween). Relations live in gs.relations keyed "min-max".
export function relOfReport(
  gs: Pick<TheStateAsTheseReadIt, 'relations'>,
  a: number | null | undefined,
  b: number | null | undefined,
) {
  if (a == null || b == null || a === b) return THE_STATES_TWO_REALMS_STAND_IN.neutral;
  return theStateThePairsEntryHolds(gs.relations, a, b);
}
// Deterministic 0..1 roll so the same (turn, viewer, enemy, province) always resolves the same way
// — the map is built once, but this keeps a GM preview and the saved report identical, and re-rolls
// each turn.
export function detRoll(turn: number, viewerPi: number, charId: number, provId: number) {
  let h = 2166136261 >>> 0;
  const s = `${String(turn)}|${String(viewerPi)}|${String(charId)}|${String(provId)}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return (h >>> 0) / 4294967296;
}
// Detection of an ENEMY character lurking in a province you OWN but have no character standing in.
// Chance = your exploration% of the province, −20%/enemy Spy level (cap L5), +10%/highest friendly
// (own or allied) Spy level present (cap L5), clamped 5–95%. Replaces the flat _unspottedTurn cloak
// for owned provinces. Kings roll exactly as heroes do. Returns true if spotted.
export function spotEnemyInOwnedProvince(
  gs: TheStateAsTheseReadIt,
  viewerPi: number,
  prov: AProvinceAsTheseRead,
  enemyChar: Pick<AHeroAsSpottingReadsIt, 'id' | 'skills'>,
  turn?: number | null,
) {
  // turn: the report's turn (default gs.turn)
  // 2026-09-21 — A PROVINCE YOU HOLD IS GROUND YOU KNOW.
  // This read `exploredBy[viewerPi]`, and NOTHING writes that on conquest — only marching in does,
  // at +10% (+5%/Explorer) a visit. So a province taken by the sword sat at 10–20% "explored" for
  // its new owner forever, and the sum below fell straight through the 5% floor against any hero
  // with a single point of Spy. The result: the surviving heroes of a realm whose lands had all
  // been overrun could stand still in the conqueror's own province and be invisible ~95% of turns
  // — never in a sighting, never on the map, never in the Encounter list, so no one could get at
  // them at all. This function is ONLY ever called for a province the viewer owns (see
  // enemyCharVisibleTo), so the owner's knowledge of the ground is full by definition: his
  // tax-collectors, garrison and villagers walk it every day, whatever share of it his explorers
  // happened to chart. The contest that remains is the one that was always meant to be here — the
  // lurker's Spy against the watchers'.
  // Its figures are content's row (THE_FIGURES_OF_THE_ROLL_TO_SPOT_AN_ENEMY_HERO_IN_AN_OWNED_PROVINCE, B-06bv).
  const figures = THE_FIGURES_OF_THE_ROLL_TO_SPOT_AN_ENEMY_HERO_IN_AN_OWNED_PROVINCE;
  const explored = figures.theShareOfHisOwnGroundTheOwnerKnows;
  const enemySpy = Math.min(
    figures.theHighestLevelOfTheEnemysSpyCounted,
    Number(theSkillsAHeroCounts(enemyChar).spy) || 0,
  );
  let friendlySpy = 0;
  (prov.characters ?? []).forEach((cid) => {
    const f = gs.characters[cid];
    if (!f || !f.alive || f.player == null) return;
    const friendly =
      f.player === viewerPi || relOfReport(gs, viewerPi, f.player) === THE_STATES_TWO_REALMS_STAND_IN.allied;
    if (friendly) friendlySpy = Math.max(friendlySpy, Number(theSkillsAHeroCounts(f).spy) || 0);
  });
  friendlySpy = Math.min(figures.theHighestLevelOfTheFriendlySpyCounted, friendlySpy);
  // …and no one hides in another realm's land indefinitely. The floor is 25%, not 5%: a Spy-5 hero
  // squatting in a province you hold is now found roughly every fourth turn instead of every
  // twentieth, so a hunt can always eventually be brought to him. Shimmer still halves it.
  let chance = Math.max(
    figures.theLeast,
    Math.min(
      figures.theMost,
      explored -
        figures.theFallEachLevelOfTheEnemysSpyGives * enemySpy +
        figures.theRiseEachLevelOfTheBestFriendlySpyGives * friendlySpy +
        whatARealmsDiscoveriesAddToSpottingALurker(gs.players?.[viewerPi], {
          theGround: prov.terrain,
          isItTheRealmsHome: () => homeFounderOf(gs, prov.id) === viewerPi,
          isItCoastal: () => discProvCoastal(gs, prov),
        }),
    ),
  ); // + spotLurker discoveries (sd60 Watch Houses; the discoveries' registry's since plan P1-19ad: "visibility: a
  // realm's discoveries spot a hero lurking in its province", the home and the coast asked only by an effect for them)
  if (perkTier(enemyChar, 'illusory') >= figures.theTierOfTheIllusoryPerkThatHalvesIt)
    chance = Math.max(figures.theLeastUnderTheIllusoryPerk, chance * figures.theShareOfItTheIllusoryPerkLeaves); // ILLUSORY L6 (Shimmer): half as likely to be found
  return detRoll(turn ?? gs.turn, viewerPi, enemyChar.id, prov.id) * figures.theScaleTheRollIsReadOn < chance;
}
