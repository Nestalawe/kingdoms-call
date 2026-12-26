import {
  KC_A_CURSED_COMMANDERS_SKILL_IN_A_BATTLE,
  KC_HUMANOID_RACES,
  KC_TEMPERS,
  KC_THE_GOLD_A_LAIRS_HOARD_HOLDS_BY_ITS_GUARDIANS_POWER,
  KC_TERRAIN_COLORS,
  KC_UNIT_CLASS,
  KC_UNIT_TYPES_RAISED_TWO_A_TURN_BESIDE_THE_GARRISONS_AND_THE_HUMANOID_FLEETS,
  PROVINCE_ARMIES_P,
  TEMPER_TRAITS,
  THE_TEMPER_A_HERO_OF_NO_TEMPER_FIGHTS_WITH,
} from '../../content/kingdoms-call-data.ts';
import {
  THE_FLEETS_A_HUMANOID_RACE_BUILDS_ON_A_COAST,
  THE_HEARTLAND_OF_EACH_HUMANOID_RACE,
  THE_HUMANOID_FLEET_TYPES,
} from '../../content/the-worlds-making-its-name-pools-sea-features-wild-beasts-fleets-skill-pools-and-the-bots-realms.ts';
import {
  THE_HOMES,
  THE_PROVINCE_POOLS_AND_THEIR_CHANCES,
} from '../../content/the-worlds-making-its-numbers-by-stage-the-sea-the-capitals-the-taxes-the-lairs-the-seas-the-homes-and-the-heroes.ts';
import { kcRng } from '../rng.ts';
import { shuffleP } from '../battle/fortune.ts';
import { rollMagicItem } from '../items/equipment.ts';
import { LAIR_ITEM_ODDS, awardedEffectSet, itemEffectKey } from '../items/tiers-and-hoards.ts';
import { homeProvinceIdFor } from '../grand-design.ts';
import { discProvCoastal } from '../discoveries.ts';
import { effSkillOf } from '../heroes/skills-and-hp.ts';
import {
  countsAgainstBeastCommand,
  druidALeaderBringsToAUnit,
  druidLevelALeaderNeeds,
  druidShortfall,
  strengthLeftByADruidShortfall,
  theMostBeastsALeaderLeads,
  theRowThatLetsALeaderLeadMoreBeasts,
  theRoomALeadersBeastCommandLeaves,
  unitAsItsRealmSeesIt,
} from '../rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { theGoldALairsHoardHoldsOnADie } from '../rules-on-plain-values/the-gold-a-lairs-hoard-holds-drawn-from-its-guardians-band.ts';
import { doOpenRanksLeadACompanyOfThisRaceWithNoDruid } from '../rules-on-plain-values/the-strength-a-units-kin-and-a-rival-kins-leader-leave-it.ts';
import { isASiteWithNoGuardian } from '../rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts';

// Its types: each parameter typed as wide as the body's guards, so each guard stays. A table read by any string is
// read through a typed local inside its function.
/** A hero as his skill's level is read (effSkillOf's hero): his skills, curses and items, where he stands and whose he
 *  is. */
type AHeroAsHisSkillIsRead = NonNullable<Parameters<typeof effSkillOf>[0]>;
/** The heroes a skill's level is read beside (an aura's bearer among them), or none. */
type TheHeroesAsASkillIsReadBesideThem = Parameters<typeof effSkillOf>[2];
/** A unit as the beast command counts it: the engine's unit, as unitAsItsRealmSeesIt reads it. */
type AUnitAsTheBeastCommandCountsIt = Parameters<typeof unitAsItsRealmSeesIt>[0];
/** A hero as the beast command reads him: his skill's hero, whose he is, and the units he leads (a gap among them, or
 *  none). */
interface AHeroAsTheBeastCommandReadsHim extends AHeroAsHisSkillIsRead {
  readonly armies?: readonly (AUnitAsTheBeastCommandCountsIt | null | undefined)[] | null | undefined;
}
/** A commander as the battle's Druid check reads him: his race and alignment, his Druid as his skill's level is read
 *  (his training, items, a Curse spell, an aura beside him), and the marks a battle's magic and a neutral guard leave
 *  on him. */
interface ACommanderAsTheDruidCheckReadsHim extends AHeroAsHisSkillIsRead {
  readonly _isNeutralGuard?: boolean | undefined;
  readonly _druidNegated?: boolean | undefined;
  readonly _curseHalveStat?: string | null | undefined;
}
/** A unit as the battle's Druid check reads it: its type and race, and whether it is a skeleton. */
interface AUnitAsTheDruidCheckReadsIt {
  readonly type: string;
  readonly race?: string | null | undefined;
  readonly _isSkeletal?: boolean | undefined;
  /** A beast the Wild Hunt binds: the last turn it serves (none: not bound). */
  readonly _wildHuntUntilTurn?: number | null | undefined;
}
/** A feature's treasure as a save holds it: gold as a number (version 2's step mends a sea feature's older `{ gold }`). */
type AFeaturesTreasure = number | null | undefined;
/** An item in a lair's hoard, as the hoard's stocking adds one it rolls. */
interface AnItemInAHoard {
  readonly name: string;
}
/** A lair as its hoard is stocked and its gold read: its guardian's power, its treasure, its hoard and the marks the
 *  stocking leaves (each optional: an older save holds none). */
interface ALairAsItsHoardIsStocked {
  readonly ritualSite?: boolean | undefined;
  readonly barrow?: boolean | undefined;
  readonly cleared?: boolean | undefined;
  readonly monster?: { readonly power?: string | undefined } | null | undefined;
  treasure?: AFeaturesTreasure;
  hoardItems?: AnItemInAHoard[] | null | undefined;
  _hoardV2?: boolean | undefined;
  _clearGold?: number | null | undefined;
  _hoardGoldOrig?: number | null | undefined;
}
/** The state as a lair's stocking reads it: the items handed out (by name) and the next item's id. */
interface TheStateAsTheStockingReadsIt {
  _awardedItems?: string[] | null | undefined;
  nextItemId?: number | undefined;
}
/** A realm as the home rosters' backfill reads it: its race, and its home as homeProvinceIdFor finds it. */
type ARealmAsTheBackfillReadsIt = NonNullable<
  NonNullable<NonNullable<Parameters<typeof homeProvinceIdFor>[0]>['players']>[number]
> & { readonly race?: string | null | undefined };
/** A province as the home rosters' backfill reads it: its ground and race, the units it offers, and its place on the
 *  map (discProvCoastal's). */
type AProvinceAsTheBackfillReadsIt = NonNullable<
  NonNullable<NonNullable<NonNullable<Parameters<typeof homeProvinceIdFor>[0]>['world']>['provinces']>[number]
> &
  NonNullable<NonNullable<NonNullable<Parameters<typeof discProvCoastal>[0]>['world']>['provinces'][number]> & {
    readonly race?: string | null | undefined;
  };
/** The state as the home rosters' backfill reads it: the realms and the map, each guarded as if it may be missing. */
interface TheStateAsTheBackfillReadsIt {
  readonly players?: readonly (ARealmAsTheBackfillReadsIt | null | undefined)[] | null | undefined;
  readonly world?:
    | (NonNullable<NonNullable<Parameters<typeof discProvCoastal>[0]>['world']> & {
        readonly provinces: readonly (AProvinceAsTheBackfillReadsIt | null | undefined)[];
      })
    | null;
}

// ── INLINE GAME GENERATION ENGINE ────
// Self-contained mini game engine for the portal
// (mirrors the logic in kingdoms-call-gm.html / game.js)

export const TERRAIN_COLORS_P = { ...KC_TERRAIN_COLORS };
export const RACES_P = KC_HUMANOID_RACES.slice();
// The four playable humanoid races, as a Set, for world-gen membership tests (a province race is
// either one of these, null for open sea, or a 'Primal:<sub-race>' string).
export const HUMANOID_RACES_GEN = new Set(RACES_P);
export const LAND_TERRAINS_GEN = ['plain', 'desert', 'forest', 'jungle', 'mountain'];
// Each race's heartland, from content. Province race allocation is weighted towards these terrains, so most
// Human provinces are plains, most Elven ones forest, and so on — while any race can still turn up anywhere. See the
// allocation pass in generateNewGame.
export const SIGNATURE_TERRAIN_P = THE_HEARTLAND_OF_EACH_HUMANOID_RACE;
// How much more likely a race is to be placed in its signature terrain than in any other. 6 puts
// roughly two thirds of a terrain's provinces with its signature race while leaving every race
// genuinely possible everywhere.
export const SIGNATURE_WEIGHT_P = THE_PROVINCE_POOLS_AND_THEIR_CHANCES.theWeightOfARacesHeartland;
/** The fleet a home (or a re-raced neighbour) of a race offers, by any race's name: the first of content's fleets its
 *  race builds on a coast (THE_FLEETS_A_HUMANOID_RACE_BUILDS_ON_A_COAST), and none for a race content doesn't list.
 *  Asked by a running game's home rosters (backfillHomeRosters), a Naval king's home (S9) and the neutral races
 *  rebalanced (S11); it draws no die. */
export const theFleetAHomeOfItsRaceOffers = (theRace: string): string | undefined => {
  const fleetsByAnyRace: Readonly<Partial<Record<string, readonly string[]>>> =
    THE_FLEETS_A_HUMANOID_RACE_BUILDS_ON_A_COAST;
  return fleetsByAnyRace[theRace]?.[0];
};

// Every humanoid province offers 2 or 3 recruitable land types PLUS its racial garrison (and, on a
// coast, its race's fleet). 2026-10-14 (a maintainer's decision): two three times in four, three one time in
// four (provincePoolSize), chosen at random from the units of the province's race that suit its
// terrain — its PROVINCE_ARMIES_P cell, never a unit from another terrain. A cell with only two land
// units (Human forest, Elven desert and mountain, Dwarven forest) always gives both.
// 2026-09-12: there were too many humanoid flyers in play. Half the provinces that would have
// offered one now offer another ground unit of the same cell instead, where the cell has one to
// spare; where it has none, the flyer stays (nothing is borrowed from another terrain).
// The king's home province is dealt its own way: three types of its race's whole land list (theLandTypesAHomeOffers).
export function provincePoolSize(rnd: (() => number) | null | undefined) {
  const theUnitTypes = THE_PROVINCE_POOLS_AND_THEIR_CHANCES.theUnitTypesAHumanoidProvinceOffers;
  return (rnd ?? kcRng)() < theUnitTypes.theChanceOfTheFewer ? theUnitTypes.theFewer : theUnitTypes.theMore;
}
export const GEN_FLYER_TYPES = new Set(KC_UNIT_CLASS.flying);
export const FLYER_PROVINCE_KEEP = THE_PROVINCE_POOLS_AND_THEIR_CHANCES.theShareOfFlyerOffersThatSurvive; // share of would-be flyer offers that survive
export function buildHumanoidPool(terrain: string, race: string, count: number, rnd: () => number) {
  // the cells read by any terrain's and race's name
  const cells: Readonly<Partial<Record<string, Readonly<Partial<Record<string, readonly string[]>>>>>> =
    PROVINCE_ARMIES_P;
  // (read in two steps: a race read on no cell reads the empty object's field, as it always did)
  const cell = cells[terrain] ?? {};
  const full = cell[race] ?? ['Shieldwall Levies'];
  const garrison = full.filter((t) => t.toLowerCase().includes('garrison'));
  const local = full.filter((t) => !t.toLowerCase().includes('garrison') && !SEA_TYPES_GEN.has(t));
  const shuffled = shuffleP(local, rnd);
  const types = shuffled.slice(0, count);
  // Ground units this province could offer instead of a flyer: only its own terrain's (item 15:
  // every unit offered suits the province). A cell with nothing to spare keeps its flyer.
  const localSpare = shuffled.slice(count).filter((t) => !GEN_FLYER_TYPES.has(t));
  // the flyers looked up by a pick that may be missing
  const flyers: ReadonlySet<string | undefined> = GEN_FLYER_TYPES;
  for (let i = 0; i < types.length; i++) {
    if (!flyers.has(types[i])) continue;
    if (rnd() < FLYER_PROVINCE_KEEP) continue; // this one keeps its flyers
    let sub: string | null = null;
    while (localSpare.length && !sub) {
      const t = localSpare.shift();
      // (the list was just found not empty, so t is one of its units)
      if (t !== undefined && !types.includes(t)) sub = t;
    }
    if (sub) types[i] = sub; // otherwise nothing to swap to — keep the flyer
  }
  return { types, garrison };
}
// Every land unit of a race, whatever the terrain: the list a home's three types are drawn from
// (theLandTypesAHomeOffers), and what a home of a world made before R-513 offers whole. Union of the race's
// PROVINCE_ARMIES_P cells across all land terrains, non-garrison types first (in table order), the racial
// garrison last. Fleets are never listed here: a coastal home earns its racial fleet through the coastal /
// Naval-skill rules.
export function fullRaceLandRoster(race: string) {
  // the cells read by any terrain's and race's name
  const cells: Readonly<Partial<Record<string, Readonly<Partial<Record<string, readonly string[]>>>>>> =
    PROVINCE_ARMIES_P;
  const seen = new Set<string>(),
    types: string[] = [],
    garrison: string[] = [];
  LAND_TERRAINS_GEN.forEach((t) => {
    const cell = cells[t] ?? {};
    (cell[race] ?? []).forEach((u) => {
      if (seen.has(u) || SEA_TYPES_GEN.has(u)) return;
      seen.add(u);
      (u.toLowerCase().includes('garrison') ? garrison : types).push(u);
    });
  });
  return [...types, ...garrison];
}
/** The land types a new world's home offers (R-513): three of its race's whole land list but its flyer (R-514: no
 *  home offers a flying unit), drawn with the dice handed in, whatever the home's terrain, then the race's garrison. The three come in the order drawn: the king's two
 *  starting companies are of the first two (S9). A race with three types or fewer offers them all. */
export function theLandTypesAHomeOffers(race: string, rnd: () => number = kcRng): string[] {
  const whole = fullRaceLandRoster(race);
  const isAGarrison = (t: string) => t.toLowerCase().includes('garrison');
  const drawn = shuffleP(
    whole.filter((t) => !isAGarrison(t) && !GEN_FLYER_TYPES.has(t)),
    rnd,
  ).slice(0, THE_HOMES.theLandUnitTypesAHomeOffers);
  return [...drawn, ...whole.filter(isAGarrison)];
}
// Each turn's start, in a running game: a home keeps the land types it holds (R-513: the three it was made with, or
// the whole list of a world made before; no type is added, so a unit added to the game later reaches new worlds
// only). A coastal home with no fleet is given its race's. Safe to repeat.
export function backfillHomeRosters(gs: TheStateAsTheBackfillReadsIt | null | undefined) {
  (gs?.players ?? []).forEach((pl, pi) => {
    if (!pl) return;
    const hid = homeProvinceIdFor(gs, pi);
    const h = hid != null ? (gs?.world?.provinces ?? [])[hid] : null;
    if (!h || h.terrain === 'sea' || !pl.race || h.race !== pl.race) return;
    if (!Array.isArray(h.armyTypes)) h.armyTypes = [];
    // 2026-09-25 (a maintainer's decision): a coastal capital always offers its racial fleet — add it to any running
    // game whose home rolled without one.
    const fleet = theFleetAHomeOfItsRaceOffers(pl.race);
    if (fleet && !h.armyTypes.includes(fleet) && typeof discProvCoastal === 'function' && discProvCoastal(gs, h))
      h.armyTypes.push(fleet);
  });
}
// ── WORLD-GEN TUNING ── Share of LAND provinces that are Primal (wild Creature / Monster country).
// The remainder is shared as evenly as the map allows between the four humanoid races (R-018).
export const PRIMAL_LAND_CHANCE = THE_PROVINCE_POOLS_AND_THEIR_CHANCES.theShareOfLandThatIsWild;
// Share of coastal HUMANOID provinces that also offer their race's naval unit, on top of their 2-3
// land types and their garrison. Primal and raceless coasts never offer one.
export const COASTAL_NAVAL_CHANCE = THE_PROVINCE_POOLS_AND_THEIR_CHANCES.theShareOfCoastsThatOfferAFleet;
// Recruitable naval/fleet unit types (used during map generation, e.g. to keep them out of a king's
// starting land armies). Mirrors SEA_TYPES used in the resolution engine. 2026-09-17: a humanoid
// shipyard province turns out TWO hulls a season, not one. Every province offering one of these
// five types raises its per-turn recruit cap for that type from 1 to 2, the same allowance
// garrisons have had. Fleets are the slowest thing in the game to accumulate (one race, one hull
// type, only on a coast) and a navy was taking twice as long to build as an army. Read through
// twoATurn below.
export const HUMANOID_FLEET_TYPES = new Set(THE_HUMANOID_FLEET_TYPES);
// The types a province raises TWO of in a turn: garrison units, the humanoid fleets, and — by a maintainer's
// decision of 11 October 2026 (the army roster) — the Goblin Horde wherever it is offered (the horde's numbers are
// its point: content's KC_UNIT_TYPES_RAISED_TWO_A_TURN_BESIDE_THE_GARRISONS_AND_THE_HUMANOID_FLEETS).
// Everything else is one a turn outside the founder's own capital, which turns out two of anything. Read by getRecruitLimit (the engine's gate) and by the order form's `maxPerTurn` payload
// (buildTurnReport); tests/lib/recruit-hire-and-realm-works-order-cases.ts (its Goblin Hordes case) and
// tests/unit/the-order-form-offers-two-goblin-hordes-a-turn-and-one-of-the-orc-berserkers hold the two together.
const UNIT_TYPES_RAISED_TWO_A_TURN_BESIDE_THE_GARRISONS_AND_THE_HUMANOID_FLEETS: ReadonlySet<string> = new Set(
  KC_UNIT_TYPES_RAISED_TWO_A_TURN_BESIDE_THE_GARRISONS_AND_THE_HUMANOID_FLEETS,
);
export function twoATurn(armyType: string | null | undefined) {
  const t = armyType ?? '';
  return (
    t.toLowerCase().includes('garrison') ||
    HUMANOID_FLEET_TYPES.has(t) ||
    UNIT_TYPES_RAISED_TWO_A_TURN_BESIDE_THE_GARRISONS_AND_THE_HUMANOID_FLEETS.has(t)
  );
}
/** The most companies of a type a province raises in a turn: two of a type raised two a turn (twoATurn), or of any
 *  type in the realm's founding capital while its founder holds it (a maintainer's decision of 24 September 2026);
 *  else one. The turn's gate (getRecruitLimit) and the computer realms' muster ask it. */
export function theMostOfATypeAProvinceRaisesInATurn(
  armyType: string | null | undefined,
  itIsTheFoundersCapitalHeHolds: boolean,
): number {
  return twoATurn(armyType) || itIsTheFoundersCapitalHeHolds ? 2 : 1;
}
export const SEA_TYPES_GEN = new Set(KC_UNIT_CLASS.sea);

// Returns the effective quality after druid shortfall penalty shortfall of N = -N quality tiers
// (each missing level = 20% str penalty)
// ── BEAST COMMAND (a maintainer, 2026-10-12) ── A hero may lead only as many Creature and Monster units as his Druid
// level. Which units count is countsAgainstBeastCommand's, and the room his command leaves is
// theRoomALeadersBeastCommandLeaves (engine/rules-on-plain-values/, which the player portal shares), on a unit as its
// realm sees it: the engine hands it its own unit in the realm's names.
export function beastCommandCount(a: AUnitAsTheBeastCommandCountsIt | null | undefined) {
  return !!a && countsAgainstBeastCommand(unitAsItsRealmSeesIt(a));
}
export function beastsLed(c: AHeroAsTheBeastCommandReadsHim | null | undefined) {
  return (c?.armies ?? []).filter(beastCommandCount).length;
}
export function beastCommandRoom(
  c: AHeroAsTheBeastCommandReadsHim | null | undefined,
  chars: TheHeroesAsASkillIsReadBesideThem,
  theAlignmentOfHisRealm: string | null | undefined,
) {
  if (c?.player == null) return Infinity;
  return theRoomALeadersBeastCommandLeaves(
    theMostBeastsALeaderLeads(
      Number(effSkillOf(c, 'druid', chars ?? [], theAlignmentOfHisRealm)) | 0,
      theAlignmentOfHisRealm,
    ),
    c.armies ?? [],
    (a) => a && unitAsItsRealmSeesIt(a),
  );
}
// A commander's beast command, as a line tells it: his name and his Druid as it counts, copied as the
// line is told. The Recruit and Hire orders' and the army orders' facts hold it, and the views write its words
// (theWordsOfABeastCommand, src/views/prose/the-words-of-the-army-orders-lines.ts).
/** A commander's beast command, as a line tells it: his name, his Druid level, and the most beasts he leads (his Druid
 *  level, or more for Beast-masters: theMostBeastsALeaderLeads). */
export interface ABeastCommandAsALineTellsIt {
  readonly commanderName: string;
  readonly druid: number;
  /** (none in a line an older save holds: his Druid level) */
  readonly theMost?: number | undefined;
  /** The row that lets him lead more than his Druid (Beast-masters or Beast-friend), or none (none in a line an older
   *  save holds, written when Beast-masters was the only such row). */
  readonly theRowThatLetsHimLeadMore?: ReturnType<typeof theRowThatLetsALeaderLeadMoreBeasts> | undefined;
}
export function theBeastCommandAsALineTellsIt(
  c: AHeroAsHisSkillIsRead & { readonly name: string },
  chars: TheHeroesAsASkillIsReadBesideThem,
  theAlignmentOfHisRealm: string | null | undefined,
): ABeastCommandAsALineTellsIt {
  const druid = Number(effSkillOf(c, 'druid', chars ?? [], theAlignmentOfHisRealm)) | 0;
  return {
    commanderName: c.name,
    druid,
    theMost: theMostBeastsALeaderLeads(druid, theAlignmentOfHisRealm),
    theRowThatLetsHimLeadMore: theRowThatLetsALeaderLeadMoreBeasts(theAlignmentOfHisRealm),
  };
}
/** A commander's Druid as a battle counts it, in its Druid check and his Druid mastery alike: his Druid as every rule
 *  counts it (effStat's level: his training, his items, a Curse spell's halving and a Crown of Command's aura beside
 *  him; R-120, R-121), none where Psychic Blast (battle magic) or his fall in the duel (R-161) has negated it for the
 *  battle, and his whole Druid halved, rounded down, where a Curse cast in the battle withered it (R-159). `chars` are
 *  the heroes beside whom it is read (the state's, as effStat reads them); `theAlignmentOfHisRealm`, the realm he serves
 *  (R-260). */
export function theDruidACommanderLeadsWithInABattle(
  heroChar: ACommanderAsTheDruidCheckReadsHim,
  chars: TheHeroesAsASkillIsReadBesideThem,
  theAlignmentOfHisRealm: string | null | undefined,
): number {
  if (heroChar._druidNegated) return 0;
  const druid = Number(effSkillOf(heroChar, 'druid', chars, theAlignmentOfHisRealm)) || 0;
  return heroChar._curseHalveStat === 'druid'
    ? Math.floor(druid / KC_A_CURSED_COMMANDERS_SKILL_IN_A_BATTLE.theNumberItIsDividedBy)
    : druid;
}
export function druIdPenaltyMult(
  heroChar: ACommanderAsTheDruidCheckReadsHim,
  army: AUnitAsTheDruidCheckReadsIt,
  playerAlignment: string | null | undefined,
  tamed: boolean,
  chars: TheHeroesAsASkillIsReadBesideThem,
) {
  // Skeletal armies never suffer Druid penalties — they are already dead
  if (army._isSkeletal) return 1.0;
  // A beast the Wild Hunt binds needs no Druid while the rite holds it (R-214); its commander's mastery still counts
  // from its own need (R-239: the mastery reads druidLevelALeaderNeeds, which waives nothing for it)
  if (army._wildHuntUntilTurn != null) return 1.0;
  // Neutral guard heroes natively command their province's armies — no Druid penalty (no commander at all throws
  // here, as it did on his race's read below)
  if (heroChar._isNeutralGuard) return 1.0;
  // Open ranks (R-387): a realm whose alignment holds them leads any humanoid company with no Druid
  if (
    heroChar.player != null &&
    doOpenRanksLeadACompanyOfThisRaceWithNoDruid({ alignment: playerAlignment }, army.race, army.type)
  )
    return 1.0;
  const armyType = army.type;
  const heroRace = heroChar.race;

  const armyRace = army.race;
  // ── SAME-RACE RULE ── (druidALeaderBringsToAUnit, engine/rules-on-plain-values/) a commander leads troops of his
  // OWN race as if he had at least Druid 1. A unit's race is the race of the province it was raised in.
  const sameRace = !!(armyRace && armyRace === heroRace);

  // The one waiver (druidLevelALeaderNeeds): sd40 Dragon Taming's winged beasts; no creed waives the need (R-304,
  // R-351). `tamed` is the caller's: the caller (inside runTurn, where G is visible) passes tamed=true when the
  // commander's realm holds the discovery and the army is a winged beast.
  const required = druidLevelALeaderNeeds(armyType, tamed);
  if (required === 0) return 1.0;

  // His Druid as the battle counts it, as his Druid mastery does (theDruidACommanderLeadsWithInABattle: a battle's
  // Curse halves his whole Druid, R-159).
  const rawDruid = theDruidACommanderLeadsWithInABattle(heroChar, chars, playerAlignment);
  // Same-race troops are led as if the commander had at least Druid 1 for that race
  // (but a negated commander loses even that — their bond is severed).
  const herodruid = druidALeaderBringsToAUnit(rawDruid, sameRace && !heroChar._druidNegated);
  const shortfall = druidShortfall(required, herodruid);
  return strengthLeftByADruidShortfall(shortfall);
}
export const TEMPERS_P = KC_TEMPERS.slice();
/** A temper's traits as the fights read them: a row of TEMPER_TRAITS, its rage the [min, max] extra hit points the
 *  table's notes give it, or null (no row has one today). temperOf's return type, written for its typed callers
 *  and checked: every row reads as it. */
type TheTraitsOfATemper = Omit<(typeof TEMPER_TRAITS)['Brave'], 'rageHp'> & {
  readonly rageHp: readonly [min: number, max: number] | null;
};
/** A temper's row by its name, or none: a name no row has (read where a name no row has takes no temper's figure). */
export function theRowOfATemperByItsName(t: string | null | undefined): TheTraitsOfATemper | undefined {
  // the rows read by any temper's name
  const rows: Readonly<Partial<Record<string, TheTraitsOfATemper>>> = TEMPER_TRAITS;
  return rows[String(t)];
}
/** A temper's row by its name; a name no row has reads as the temper a hero of no temper fights with. */
export function temperOf(t: string | null | undefined): TheTraitsOfATemper {
  return theRowOfATemperByItsName(t) ?? TEMPER_TRAITS[THE_TEMPER_A_HERO_OF_NO_TEMPER_FIGHTS_WITH];
}
// A feature's steal-able treasure as a plain number.
export function featureTreasure(f: { readonly treasure?: AFeaturesTreasure } | null | undefined) {
  if (!f) return 0;
  const t = f.treasure;
  if (t == null) return 0;
  return Math.max(0, t || 0);
}
export function setFeatureTreasure(f: { treasure?: AFeaturesTreasure } | null | undefined, v: number) {
  v = Math.max(0, Math.round(v));
  if (f) f.treasure = v;
}
// the gold a hero collects for CLEARING a feature guardian is a tier-band roll. We roll it ONCE and
// cache it on the feature, so a Scout can report the EXACT figure a clearer will receive and the
// victory branch pays out that same amount (rolled here if the site was never scouted).
// The bands and the roll are content's and a rule's (theGoldALairsHoardHoldsOnADie).
export const ENCOUNTER_CLEAR_GOLD_BANDS = KC_THE_GOLD_A_LAIRS_HOARD_HOLDS_BY_ITS_GUARDIANS_POWER;
export function encounterClearGold(feat: ALairAsItsHoardIsStocked | null | undefined): number {
  if (!feat) return 0;
  if (feat._hoardV2) return featureTreasure(feat); // the one hoard figure
  // rolled once, the first time it is asked (a scout or a clear)
  feat._clearGold ??= theGoldALairsHoardHoldsOnADie((feat.monster?.power ?? '') || 'Weak', kcRng());
  return feat._clearGold;
}
export function ensureLairHoard(
  f: ALairAsItsHoardIsStocked | null | undefined,
  gs: TheStateAsTheStockingReadsIt | null | undefined,
  opts?: { readonly noItems?: boolean | undefined },
): void {
  if (!f || isASiteWithNoGuardian(f)) return;
  const _noItems = !!opts?.noItems; // balanced stocking (ensureAllLairHoards) fills items itself
  // the hoard, the same list each push below fills
  const hoardItems = Array.isArray(f.hoardItems) ? f.hoardItems : [];
  f.hoardItems = hoardItems;
  if (f._hoardV2) return;
  f._hoardV2 = true;
  const power = (f.monster?.power ?? '') || 'Weak';
  // the odds read by any power's name
  const odds: Readonly<Partial<Record<string, (typeof LAIR_ITEM_ODDS)['Weak']>>> = LAIR_ITEM_ODDS;
  const gold = f._clearGold ?? theGoldALairsHoardHoldsOnADie(power, kcRng());
  delete f._clearGold;
  setFeatureTreasure(f, gold);
  // A thief's cut: remember the hoard as it stood at generation — a thief's cut is a share of the
  // ORIGINAL pile, so each successive theft takes a like amount until it runs dry.
  f._hoardGoldOrig ??= gold;
  if (f.cleared || !gs || _noItems) return;
  if (!Array.isArray(gs._awardedItems)) gs._awardedItems = [];
  // the names handed out, the same list each roll below adds to
  const awarded = gs._awardedItems;
  const taken = new Set(awarded);
  const takenEff = awardedEffectSet(gs);
  const T = odds[power] ?? LAIR_ITEM_ODDS.Weak;
  const roll = () => {
    const base = rollMagicItem(power, taken, takenEff);
    if (!base) return;
    taken.add(base.name);
    takenEff.add(itemEffectKey(base));
    awarded.push(base.name);
    const id = Number(gs.nextItemId) || 0;
    gs.nextItemId = id + 1;
    const item = { ...base, effect: { ...base.effect }, id };
    hoardItems.push(item);
  };
  if (kcRng() < T.itemChance) roll();
  if (kcRng() < T.bonusItem) roll();
  if (kcRng() < (T.thirdItem || 0)) roll();
}
