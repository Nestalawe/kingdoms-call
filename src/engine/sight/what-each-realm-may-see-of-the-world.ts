import {
  isAHeroHeldCaptive,
  theLastTurnARansomMayBePaidIn,
  theRansomOfACaptive,
} from '../rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
// ── WHAT EACH REALM MAY SEE OF THE WORLD ────
// playerView(state, realm, itsLines) is what one realm may see of the world once the turn is over, worked out in one
// place with the sight rules (src/engine/sight/) applied: the realm itself (me: whole, with its memory), the map's grid
// and centre, the province sets each sight rule gives, the hero it watches by Clairvoyance, and every province as this
// realm sees it: how (its own, a hero of its own there at the turn's end, spied, next to a spied one, next to its own
// land, once visited, next to one it owns or visited, remembered), what of it that sight shows, the features it knows
// and the heroes it sees there. The report's sections of the map and the provinces read only this
// (src/views/turn-report.ts: ownedProvinces, intel's lines of the provinces, knownFeatures, visitedProvinceIds,
// worldMeta, provinceOrderData and availableHeroesByProv; and buildReports' battle markers, provinceCharIntel and
// provinceEvents). It holds the rest of the heroes and the realms too, so buildTurnReport takes no state.
//
// Each fact of a province is here only when some section of the report shows it, under that section's sight (said
// above each), so the view holds no more of the world than the report does. The values are the world's own, copied as
// they are (no default put in: the sections keep the defaults they always had); where a fact comes from an engine
// helper TypeScript doesn't check yet, its type here is unknown. A record is read as a saved state may hold
// it (AsSaved: any field missing or null), so each guard the report's code had is kept.
//
// A province it once visited names its owner only once the realm has met them (R-046), and its own provinces list only the heroes its
// sight rule shows there, as its map does.
//
// It writes nothing and draws no dice (tests/unit/the-reports-are-built-on-a-world-that-cannot-be-written.test.ts).
// The cases of each sight rule: tests/unit/what-each-realm-may-see-of-the-world.test.ts.
import { theShareOfAProvinceExploredAtWhichAFeatureShows } from '../rules-on-plain-values/the-share-of-a-province-an-explore-order-maps.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { discTaxAdd, realmBaseTax, taxBonusCap, theWonderServesTheRealm } from '../discoveries.ts';
import { gdActiveFor, homeFounderOf, homeProvinceIdFor, mapCentreColFor } from '../grand-design.ts';
import { graveIntelFor } from '../graves.ts';
import { theDivineReturnsARealmAwaits } from '../heroes/fame-and-consecration.ts';
import {
  isBlighted,
  isDesecrated,
  provinceConsecrated,
  terrorLingersOnAProvince,
} from '../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { activeItems } from '../items/equipment.ts';
import { theHerosItemsHideHisFace } from '../rules/the-registry-of-magic-item-effects.ts';
import { monsterCatLabel } from '../rules-on-plain-values/a-guardians-kind-and-the-label-a-player-reads-it-by.ts';
import { TITLES_PUBLIC_FROM_TURN } from '../titles/perks.ts';
import {
  THE_BOARD_AN_IMPERIAL_TITLE_OF_THE_REALM_SHOWS_ITS_HOLDER,
  THE_TITLE_WHOSE_BOARD_TELLS_ITS_HOLDER_EACH_RIVALS_TREASURY,
} from '../rules/the-imperial-titles/the-boards-of-the-titles-that-read-each-rival-realm-and-the-facts-their-lines-record.ts';
import { KC_HEX_DIRS } from '../../content/kingdoms-call-data.ts';
import {
  THE_PARTS_OF_THE_VIEW_ONLY_SOME_CREEDS_READ,
  type APartOfTheViewOnlySomeCreedsReadsSlug,
} from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  computeMinorTitles,
  computeStandings,
  extraSkillBonuses,
  reckoningBlocShare,
  reckoningCallEligibility,
  reckoningShareOfTheseRealms,
  theBlocAClaimStillCounts,
  titleRaceFor,
} from '../titles/reckoning.ts';
import type { ARealmsStanding } from '../titles/reckoning.ts';
import { topSkillOf } from '../rules-on-plain-values/skills-in-order-and-a-heros-fame-in-words.ts';
import { heroHireWage } from '../rules-on-plain-values/alignments-and-a-wandering-heros-hire-wage.ts';
import { theHexNextToAProvinceInADirection } from '../rules-on-plain-values/the-hexes-next-to-a-province-on-a-map-that-wraps-east-to-west.ts';
import { theAlignmentARealmReadsAs } from '../rules-on-plain-values/the-alignment-a-realm-reads-as-its-own-or-the-one-a-realm-of-none-reads-as.ts';
import { doARealmsDiscoveriesWaiveTheHiringBan } from '../rules/the-registry-of-discovery-effects.ts';
import {
  armySizeBand,
  encounterUntargetableReason,
  enemyCharVisibleTo,
  featDiscovered,
  theProvincesTheWatchFiresReach,
  theWatchFiresShowHim,
} from './heroes-in-sight-features-discovered-and-army-size-bands.ts';
import type { SightContext } from './heroes-in-sight-features-discovered-and-army-size-bands.ts';
import {
  theProvincesAnAllysSightReaches,
  theProvincesARealmHasVisited,
  theProvincesInSightNow,
  theSightContextOfARealm,
} from './the-provinces-a-realm-has-in-sight-now-and-those-it-has-visited.ts';
import { theProvincesTheAncestorsWatch } from './the-ancestors-watch-a-pagan-realm-keeps-where-its-heroes-fell.ts';
import { theMistHidesWhatStandsThereFrom } from './the-mist-a-pagan-king-calls-over-the-ritual-sites-sacred-to-his-realm.ts';
import { theAlliesWhoseSightARealmShares } from '../rules-on-plain-values/a-good-realm-and-its-ally-share-their-sight-of-the-realms-both-are-at-war-with-and-have-met.ts';
import { garrisonMoveRate } from '../units/movement.ts';
import { isASiteWithNoGuardian } from '../rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts';
import type {
  Army,
  Character,
  GameState,
  Grave,
  MinorTitleHolder,
  Province,
  Realm,
} from '../../schemas/saved-game-state.ts';

/** A record as a saved state may hold it: any field missing or null (an older save). */
type AsSaved<T> = { readonly [K in keyof T]?: T[K] | null | undefined };
const asSaved = <T>(x: T): AsSaved<T> => x;
/** A hero's skills as topSkillOf takes them: the levels he holds (one left undefined is skipped, as topSkillOf skips a
 *  level that isn't above 0). */
const skillsOf = (c: Character) => ({
  skills: Object.fromEntries(
    Object.entries(asSaved(c).skills ?? {}).filter((e): e is [string, number] => e[1] !== undefined),
  ),
});
/** A value of the world as it is: possibly missing or null. */
type AsItIs<T> = T | null | undefined;

/** What the realm's lines of the turn show (playerEvents, src/views/every-realms-report-and-the-lines-each-realm-
 *  reads.ts): the provinces it spied, and from which phase; the provinces whose battle it read a line of or stood on at
 *  some phase; and the province events it reads (env lines, before they are given their province's name). */
export interface WhatItsLinesShow {
  spiedProvincesAndTheirFirstPhase: Readonly<Record<string, number>>;
  provincesWithABattleLineItRead: ReadonlySet<unknown>;
  provincesItStoodOnAtSomePhase: ReadonlySet<unknown>;
  provinceEvents: readonly { provinceId: unknown }[];
}

/** A unit of an army as the realm sees it. Race, skeleton and the Wild Hunt's term: only where the report shows them
 *  (its own garrisons and the garrisons of provinces it has visited). */
export interface ArmyAsSeen {
  type: AsItIs<string>;
  quality: AsItIs<string>;
  unitName: AsItIs<string>;
  race?: AsItIs<string>;
  _isSkeletal?: AsItIs<boolean>;
  _wildHuntUntilTurn?: AsItIs<number>;
  /** How far and how an unled unit of its own moves (garrisonMoveRate): its own garrisons only. */
  movement?: ReturnType<typeof garrisonMoveRate>;
}

/** A hero as the realm sees him where he stands. */
export interface HeroAsSeen {
  id: AsItIs<number>;
  name: AsItIs<string>;
  isKing: AsItIs<boolean>;
  /** The realm he serves (null: none). */
  player: AsItIs<number>;
  isNeutralGuard: boolean;
  /** The name and colour of the realm he serves, as his banner shows them (undefined: he serves none). */
  realmName: AsItIs<string>;
  realmColor: AsItIs<string>;
  /** How many units he leads: for a hero of its own only. */
  armyCount: number | null;
  /** The rough size of his force at a glance (armySizeBand): for anyone else's hero, in its own provinces too (R-110,
   *  R-507). */
  armyBand: string | null;
  /** The units he leads: in the province intelligence only, for a hero of its own or one in a province it spied. */
  armies?: ArmyAsSeen[] | null;
}

/** Another realm's hero, or one who serves no realm, as this realm sees him where he stands: in the list of
 *  the heroes it sees (the map's sight rule: the hero sightings and the Encounter list) or of those beside its own heroes
 *  (the sight rule as that list has always asked it: no Spy's next-door glance; the Charm order's list). */
export interface OtherHeroAsSeen {
  id: AsItIs<number>;
  name: AsItIs<string>;
  isKing: AsItIs<boolean>;
  location: number;
  /** The realm he serves (null: none). */
  player: AsItIs<number>;
  isNeutralGuard: boolean;
  /** The name and colour of the realm he serves, as his banner shows them (undefined: he serves none). */
  realmName: AsItIs<string>;
  realmColor: AsItIs<string>;
  /** Whether he leads units, and their rough number at a glance (armySizeBand): never the exact count. */
  leadsArmies: boolean;
  armyBand: string;
  /** A hero who serves no realm: his race and alignment (public, as the Hire list shows them). */
  race?: AsItIs<string>;
  alignment?: AsItIs<string>;
  /** In the list of the heroes it sees, a hero who serves no realm: his temper, his fame (his best skill, topSkillOf)
   *  and what hiring him costs this realm (heroHireWage; null: he won't serve it, or he guards the province). A hero of
   *  a realm its watch-fires show (R-274): his fame alone. */
  temper?: AsItIs<string>;
  topSkill?: { skill: string; level: number } | null;
  hireWage?: number | null;
  /** In the list of the heroes it sees, a hero of a realm: why he can't be encountered (encounterUntargetableReason),
   *  or null. */
  untargetable?: unknown;
  /** Held captive (Ransom): no order names him (the order forms and the bots pass him by). */
  heldCaptive?: boolean;
  /** In the list of the heroes it sees, a local chieftain it sees only because he leads his host next to its land
   *  (R-477): his name and his host's rough size alone, no race, creed, temper or fame. */
  seenOnlyLeadingAHostNextToItsLand?: true;
  /** Beside its own: charmed last turn, so closed to Charm this turn. */
  charmImmune?: boolean;
  /** Beside its own, an unarmed hero who serves no realm and isn't a king: his skills, hit points and pay (the Charm
   *  order's card). */
  skills?: AsItIs<Character['skills']>;
  hp?: AsItIs<number>;
  maxHp?: AsItIs<number>;
  pay?: AsItIs<number>;
}

/** A fallen hero this realm knows of: its own, one whose fall it saw this turn, one it has ever known of, or
 *  one whose body lies where it sees now (its own land, a hero of its own there, spied). As the graveyard records him,
 *  with the name of the province he lies in and whether this realm's hero ever slew him (R-486: raised by it, he serves at
 *  double wages). Another realm's kills are never shown. */
export interface GraveAsKnown {
  id: AsItIs<number>;
  name: AsItIs<string>;
  player: AsItIs<number>;
  killedOnTurn: AsItIs<number>;
  race: AsItIs<string>;
  alignment: AsItIs<string>;
  temper: AsItIs<string>;
  skills: AsItIs<Grave['skills']>;
  isKing: AsItIs<boolean>;
  _monarch: AsItIs<boolean>;
  location: AsItIs<number>;
  locationName: AsItIs<string>;
  /** Whether a hero of this realm ever slew him (R-486), never whether another realm did. */
  slainByItsRealm: boolean;
  /** Whether an Undead realm's hero holds his soul bound, beyond Resurrect (R-345). */
  soulBound: boolean;
  /** Its own fallen only, whom Divine Grace waits to return (R-493): the turn he returns at whose start, and the holy
   *  province he would rise on if the turn began now (none: no holy ground left for him; then, set, the realm holds
   *  holy ground that heroes who fell before him take first). */
  divineReturn?: {
    onTurn: number;
    atProvinceId: number | null;
    atProvinceName: string | null;
    theHolyGroundGoesToTheEarlierFallen?: true;
  };
}

/** Another realm as this realm knows it. */
export interface RealmAsSeen {
  index: number;
  /** It has met the realm: itself, a realm it has encountered, or every realm once the game is over. */
  met: boolean;
  /** Its name and colour, once met (null before). */
  name: AsItIs<string>;
  color: AsItIs<string>;
  /** What its diplomacy card shows of a realm it has encountered (not itself): its alignment, whether it has conceded
   *  (and when) or been eliminated, and the relation between the two (undefined: none recorded, neutral). */
  alignment?: AsItIs<string>;
  conceded?: AsItIs<boolean>;
  concededTurn?: AsItIs<number>;
  eliminated?: AsItIs<boolean>;
  relation?: AsItIs<string>;
  /** The first turn of its alliance with the realm, while they are allied (R-278; none: no alliance recorded). */
  theFirstTurnOfItsAlliance?: AsItIs<number>;
  /** The realms of the two that declared the war between it and the realm, while it lasts (R-279; none: no war, or a
   *  war of no declarer recorded). Each was told of the war as it began; a realm that declared it reads only itself,
   *  since nothing tells it whether the other declared too. */
  theRealmsThatDeclaredItsWar?: AsItIs<readonly number[]>;
  /** The last turn whose Early Winter an Embargo on it covers (none: no Embargo laid): an Embargo is open
   *  trade, so every realm that has met it sees it. */
  embargoedUntil?: AsItIs<number>;
}

/** A wandering hero this realm could hire, where it sees him (the hiring list's sight: no Spy's next-door glance). */
export interface WandererAsSeen {
  id: AsItIs<number>;
  name: AsItIs<string>;
  race: AsItIs<string>;
  alignment: AsItIs<string>;
  temper: AsItIs<string>;
  /** His fame: his best skill (topSkillOf), never the whole list. */
  topSkill: { skill: string; level: number } | null;
  pay: AsItIs<number>;
  /** What hiring him costs this realm (heroHireWage; null: he won't serve it). */
  hireWage: number | null;
}

/** A feature of a province (a lair, a ruin, a ritual site) the realm knows: it has discovered it, explored the
 *  province far enough to see it (the feature's share of 100%), or it is a ritual site or a barrow in the realm's own land. */
export interface FeatureAsKnown {
  /** Its place among the province's features (the order forms and the lair rumours name it by this). */
  index: number;
  name: AsItIs<string>;
  cleared: AsItIs<boolean>;
  ritualSite: AsItIs<boolean>;
  /** A woken ritual site (R-370): the realm it is sacred to, and its name, for every realm that knows the site; none:
   *  not woken. */
  sacredTo?: number;
  /** Its name, or "an unknown realm" until this realm has met it (R-046). */
  sacredToRealmName?: string;
  /** A barrow (R-333): a site with no guardian its province's holder always knows. */
  barrow: AsItIs<boolean>;
  monsterName: AsItIs<string>;
  monsterPower: AsItIs<string>;
  tier: AsItIs<string>;
  monsterCat: unknown;
  /** Its treasure: once discovered (null before). */
  treasure: AsItIs<number>;
  /** Discovered by this realm (featDiscovered). */
  discovered: boolean;
  /** This realm has explored the province far enough to see it. */
  revealedByExploring: boolean;
  /** A guardian holds it (the lair list names his kind and power). */
  guarded: boolean;
  /** The odds Hunting Rumours last told this realm of a hero of its own against its guardian, as its report told them:
   *  the turn, the hero, the band, and his rating then (its own record; null: none). */
  rumourOddsItWasTold: { turn: number; charId: number; band: number; rating: number } | null;
  /** This realm has picked its hoard clean (its own record). */
  pickedCleanByItsRealm: boolean;
}

/** The terror that grips a province (terrorReadingOf reads it): for an Evil realm, every province's; for any other
 *  realm, that of a province it holds (R-531). The seat of the Terror's realm is an Evil realm's to see alone; its
 *  name is given once the viewer has met it. */
export interface TerrorAsSeen {
  _terrorStacks: AsItIs<number>;
  _terrorTurn: AsItIs<number>;
  _terrorPct: AsItIs<number>;
  /** The turn each stack was laid on, the oldest first (a save from before R-530 has none). */
  _terrorLaidOnTurns: AsItIs<readonly number[]>;
  _terrorisedBy?: AsItIs<number>;
  /** The name of the Terror's realm, once the viewer has met it (itself too); null before. */
  itsRealmsName: string | null;
}

/** How the realm sees a province. */
export interface HowSeen {
  /** Its own (the realm's list of provinces). */
  owned: boolean;
  /** One of its heroes has set foot in it, this turn or any before (visitedBy). */
  visited: boolean;
  /** Next to a province it owns or has visited, and neither itself. */
  nextToOwnedOrVisited: boolean;
  /** A hero of its own, alive, stands in it as the turn ends. */
  heroThere: boolean;
  /** It spied the province this turn (the realm's record). */
  spied: boolean;
  /** It spied the province this turn, by the lines it reads (its Spy's lines). */
  spiedByItsLines: boolean;
  /** Next to a province it spied this turn (seen as if a hero of its own stood there). */
  nextToSpied: boolean;
  /** Next to a province it owns, and not its own. */
  nextToOwned: boolean;
  /** For a realm whose creed reads the watch-fires (its part 'the-watch-fires'; for any other, none): whether they
   *  reach it (R-274: within 2 of its land, not its own, and remembered), where it sees each hero of a realm at
   *  war with it who leads companies. */
  withinTheWatchFires?: boolean;
  /** For a realm that shares an ally's sight (R-276; for any other, none): whether that sight reaches it (the
   *  ally's land, its heroes' provinces, its spies', those next to them and its watch-fires'), where the realm sees each
   *  hero of a realm both are at war with and have met that the ally sees. */
  withinItsAlliesSight?: boolean;
  /** For a realm that shares an ally's sight (R-276; for any other, none): whether that ally sees the garrison here, of
   *  a realm both are at war with and have met (a province the ally visited, or where a hero of its own stands or it
   *  spied this turn). */
  itsAllySeesTheGarrison?: boolean;
  /** A Pagan realm's mist hides what stands here from it (R-382): its garrison and the heroes and hosts of other
   *  realms. Set only where it does: the view then hands no garrison, and the report shows none. */
  theMistHidesWhatStandsHere?: true;
  /** The hero it watches by Clairvoyance ends the turn here. */
  watchedHeroThere: boolean;
  /** A province event it reads happened here. */
  aProvinceEventItReadsHappenedHere: boolean;
  /** It witnessed a battle here this turn: it read a line of the battle, or a hero of its own stood here at some phase. */
  witnessedABattle: boolean;
}

/** One province as the realm sees it: its place on the map always; the rest when, and as far as, it sees it. */
export interface ProvinceAsSeen {
  id: number;
  row: number;
  col: number;
  /** The provinces next to it, as the map draws them (the hex grid, wrapping east to west). */
  neighbours: number[];
  seen: HowSeen;
  /** How it looked when one of its heroes last saw it (the realm's memory), or null. */
  remembered: NonNullable<Realm['_provMemory']>[string] | null;
  /** How far this realm has explored it (its own record). */
  explored: AsItIs<number>;
  /** A hero of its own leads an army here now. */
  ownArmyHere: boolean;
  /** A hero of its own fought in personal combat here this turn. */
  thisRealmFoughtHere: boolean;
  /** The features it knows here, in the province's order. */
  features: FeatureAsKnown[];
  /** The wandering heroes here it could hire. */
  wanderersItCouldHire: WandererAsSeen[];
  /** Its name: when the realm sees the province now, it is in its order forms, it spied it, a line it reads happened
   *  here, or it sees a hero here. */
  name?: AsItIs<string>;
  /** Its land as it is: its own, visited, next to either, or a hero of its own there (the order forms). Read only where
   *  the turn's own reckoning is mirrored (wages, fees, the yield of an Explore); every word and move forecast reads the
   *  land as it looks (R-141). */
  terrain?: AsItIs<string>;
  /** Its land as it looks to this realm (an Illusory Terrain cast by another realm shows its false land, R-141): on the
   *  map, in the Intelligence report and in the order forms, wherever its land is given. */
  terrainAsItLooks?: AsItIs<string>;
  /** Race, tax and the units it raises: on the map now, or in the order forms. */
  race?: AsItIs<string>;
  tax?: AsItIs<number>;
  armyTypes?: AsItIs<string[]>;
  /** Who holds it: on the map now, once visited (the province intelligence), or its ally sees the garrison (R-276). */
  owner?: AsItIs<number>;
  /** The name and colour of the realm that holds it, its capital's crown, its holy ground (Consecrate), its Wonder,
   *  and a battle left unresolved: on the map now. */
  ownerRealmName?: AsItIs<string>;
  ownerRealmColor?: AsItIs<string>;
  isHomeCapitalOfOwner?: boolean;
  /** The capital a realm founded, any realm's, whoever holds it now (R-338: never blighted): on the map now;
   *  none where it isn't. */
  isAFoundingCapital?: boolean;
  consecrated?: unknown;
  /** Blighted for good (R-338): on the map now, whoever holds it; none where it isn't. */
  blighted?: boolean;
  /** Desecrated for good (R-349): on the map now, whoever holds it; none where it isn't. */
  desecrated?: boolean;
  grandDesign?: { name: AsItIs<string>; ownerRealmName: AsItIs<string>; active: unknown } | null;
  battleUnresolved?: AsItIs<boolean>;
  /** A battle was fought here this turn: on the map now, or a battle it witnessed. */
  hadBattleThisTurn?: AsItIs<boolean>;
  /** Its population, and whether it is the capital this realm founded: its own provinces. */
  population?: AsItIs<number>;
  foundedByThisRealm?: boolean;
  /** The last turn of an Enslave's resentment and the tax an earthquake still takes: its own provinces (the tax
   *  forecast). */
  _enslavedUntil?: AsItIs<number>;
  _earthquakeTax?: AsItIs<number>;
  /** The units garrisoned here: its own, visited, a hero of its own there or spied, or its ally sees them (R-276), unless
   *  a Pagan realm's mist hides them from it (R-382) (race, skeleton and the Wild Hunt's term for its own and visited ones
   *  only). */
  garrison?: ArmyAsSeen[];
  /** The neutral guard (a local chieftain and his armies, or the province's own defenders): its own or visited. The
   *  units themselves when its own or spied, else their number; the chieftain's race and skills when its own. */
  neutralGuard?: {
    leader: { id?: AsItIs<number>; name: AsItIs<string>; race?: AsItIs<string>; skills?: unknown } | null;
    armyCount: number;
    armies: ArmyAsSeen[] | null;
    /** Whether defenders hold the province with no commander (R-521: marked so, no realm holding it, one of them
     *  left): a far march goes round them, as it goes round a chieftain's host. */
    holdItWithNoCommander?: true;
  };
  /** The heroes the map shows here (the sight rule: line of sight, Invisibility, a Spy's pierce, the Spy contest in its
   *  own land, the next-to-spied glance): its own provinces, a hero of its own there, spied, or next to a spied one. */
  heroesOnTheMap?: HeroAsSeen[];
  /** The heroes its province intelligence lists (the sight rule as that list has always asked it: no Spy contest in
   *  its own land, the provinces spied by its lines): a hero of its own there, or spied by its lines. */
  heroesInItsProvinceIntelligence?: HeroAsSeen[];
  /** An Evil realm sees the terror that grips every province; any other realm, that on a province it holds. */
  terror?: TerrorAsSeen;
  /** A Druidic realm sees whether Terror lingers here, where one of its own heroes stands (its Healers' fees). */
  terrorLingersWhereItsHeroStands?: boolean;
  /** The name of the realm that holds it now, once this realm has met that realm (or the game is over), else null
   *  (R-046): a province it once visited and doesn't hold (its province intelligence). */
  theOwnersNameOnceItHasMetThem?: AsItIs<string>;
  /** In its own provinces, the heroes it sees there (the map's sight rule, so the same heroes as heroesOnTheMap), as
   *  the map shows them: its own hero with the number of units he leads, anyone else's with his host's rough size
   *  only (R-507) (the report's list of its own provinces). */
  heroesItSeesInItsOwnProvince?: HeroAsSeen[];
}

/** What one realm may see of the world: the map and the provinces, its heroes and the others it sees, the
 *  dead, the mercenaries, the realms, the titles and its books. */
/** A hero its own hold captive, as its report lists him (Ransom). */
export interface TheCaptiveARealmHolds {
  id: number;
  name: string;
  realm: number | null;
  realmName: string;
  captor: number;
  price: number;
  lastTurn: number;
}
export interface PlayerView {
  realm: number;
  turn: number;
  /** The realm itself, whole, with its memory (provinces remembered, rumours, spied skills, discoveries). */
  me: Realm;
  map: { cols: number; rows: number; centreCol: unknown };
  /** Its home province's id, as the turn reads it (homeProvinceIdFor: its founding capital, held or lost), or null. */
  homeProvinceId: number | null;
  /** The province sets each sight rule gives (the hero lists, the dead and the mercenaries read them). */
  sight: {
    owned: ReadonlySet<number>;
    visited: ReadonlySet<number>;
    heroThere: ReadonlySet<number>;
    spied: ReadonlySet<number>;
    nextToSpied: ReadonlySet<number>;
  };
  /** The hero it watches by Clairvoyance (alive, another realm's), and where he ends the turn. */
  watchedByClairvoyance: { hero: HeroAsSeen; location: number } | null;
  provinces: ProvinceAsSeen[];
  /** Its own heroes, whole: alive, or fallen this turn (so the report shows a fallen hero's own section), in the
   *  world's order. */
  ownHeroes: Character[];
  /** The bonuses each of them gets where he uses a skill, by his id (extraSkillBonuses: the minor titles he holds, the
   *  realm's Veteran Training), as the report has always worked them out: from this turn's minor titles once the
   *  titles are public, else last turn's. */
  extraSkillBonusesOfItsHeroes: Partial<Record<string, ReturnType<typeof extraSkillBonuses>>>;
  /** The heroes it sees, by the map's sight rule, in the world's order: the hero sightings and the Encounter list. */
  heroesItSees: OtherHeroAsSeen[];
  /** The heroes standing beside its own, by the sight rule as that list has always asked it, in the world's order. */
  heroesBesideItsOwn: OtherHeroAsSeen[];
  /** Of the heroes it has ever seen (its memory, and those beside its own now), the ids of those alive and serving a
   *  realm now (the Clairvoyance list keeps only those). */
  heroesItHasSeenAliveAndServingARealm: ReadonlySet<unknown>;
  /** The heroes its own hold captive (Ransom), in the world's order: each by his id and name, his realm
   *  by its seat and name, his captor by his id, his ransom and the last turn his realm may pay it in (R-407). */
  captivesItHolds: TheCaptiveARealmHolds[];
  /** The fallen heroes it knows of, in the graveyard's order. */
  theDeadItKnowsOf: GraveAsKnown[];
  /** The mercenaries where it sees now (its own land, a hero of its own there, spied), in their order. */
  mercenariesItSees: {
    id: AsItIs<string>;
    type: AsItIs<string>;
    quality: AsItIs<string>;
    unitName: AsItIs<string>;
    race: AsItIs<string>;
    location: AsItIs<number>;
    isSea: AsItIs<boolean>;
  }[];
  /** The graveyards it knows of, as graveIntelFor shapes them (with their provinces' names). */
  graveIntel: unknown;
  /** Every realm of the game, by index, as this realm knows it. */
  realms: RealmAsSeen[];
  /** Safe Start: no diplomacy before turn SAFE_START_TURN. */
  safeStart: boolean;
  /** R-255: the game was begun with three realms or fewer, and may only declare war (a game saved before R-255: no). */
  diplomacyWarOnly: boolean;
  /** The titles, worked out from the whole world (computeStandings, computeMinorTitles), as the report reads them. Who
   *  holds each title, the standings, the minor titles, and this realm's place in each race: from turn
   *  TITLES_PUBLIC_FROM_TURN, or once the game is over (null before). Always: its share of the world's tax for the
   *  Reckoning and whether it may call it, and the titles it won and lost this turn. The names of the realms and heroes
   *  these hold are as the world has them: the report writes "An unknown realm" for one it hasn't met (the Titles card). */
  titles: {
    public: boolean;
    holders: ReturnType<typeof computeStandings>['titles'] | null;
    standings: ARealmsStanding[] | null;
    minor: ReturnType<typeof computeMinorTitles> | null;
    race: Partial<Record<string, unknown>> | null;
    blocShare: unknown;
    eligibility: ReturnType<typeof reckoningCallEligibility>;
    gains: NonNullable<GameState['_titleGainsByPlayer']>[string];
    losses: NonNullable<GameState['_titleLossesByPlayer']>[string];
    /** The name of each hero holding a title or a minor title, by his id (public titles only). */
    heroNames: ReadonlyMap<unknown, AsItIs<string>>;

    /** Each rival's treasury, by its seat, as the Vaultkeeper's board tells this realm while it holds the title (the
     *  board's own rule, on this world: the realms its crown has met; the title intelligence writes the same lines at
     *  the turn's end, last, so nothing moves the gold in between). Empty while the titles aren't public or another
     *  realm holds it. */
    theRivalsTreasuriesTheVaultkeepersBoardTellsIt: { seat: number; gold: number }[];
  };
  /** The Reckoning called (who called it, who stands with him, when it was called and when it resolves), or null. */
  reckoning: {
    by: AsItIs<number>;
    bloc: AsItIs<number[]>;
    calledTurn: AsItIs<number>;
    resolveAtTurn: AsItIs<number>;
    /** The bar recorded when the claim was lodged, in percent: the turn judges the claim by it (every realm sees it,
     *  as every realm is told to drive the claimant's bloc below it). */
    thrPct: AsItIs<number>;
    /** The share of the world's tax base the claim's bloc holds as the turn counts it: the realms recorded with the
     *  claim, less a recorded ally who has left (theBlocAClaimStillCounts). */
    theShareOfTheBlocItStillCounts: number;
  } | null;
  /** The game's end, as the world records it (public: every realm is named then), or null. */
  gameOver: GameState['gameOver'] | null;
  /** Its books: what its tax forecast and its wages need of the world. The bare tax of the provinces whose record names
   *  it their owner (realmBaseTax), the discoveries' tax gold of each of its provinces in its list's order (discTaxAdd,
   *  capped as the collector caps it; null where the province is missing), whether its Wonder blesses it (Good: tax;
   *  Druidic: wages; Divine: the Grand Cathedral's free Bless Province, which its report carries for the order form), and the provinces whose record names it their owner (how many; their garrisons' units, which it
   *  pays). */
  books: {
    baseTax: number;
    discoveryTaxGoldOfEachOfItsProvinces: (number | null)[];
    wonderBlesses: { Good: boolean; Druidic: boolean; Divine: boolean };
    provincesItHoldsByTheirRecord: number;
    unitsGarrisonedInTheProvincesItHolds: Army[];
  };
  /** The tables the player portal colours names with (report-leaks' LOOKUP_TABLES): every realm's name and colour, and
   *  every hero alive or fallen this turn with a name and no cloak, with his realm's colour. Not trimmed to what the
   *  realm knows until P2-06 (a maintainer, 2026-10-17). */
  lookupTables: {
    realms: { name: AsItIs<string>; color: AsItIs<string> }[];
    heroes: { name: string; player: AsItIs<number>; realmColor: AsItIs<string>; isNeutralGuard: AsItIs<boolean> }[];
  };
}

/** The places in the map's list (row × `cols` + column) of the hexes next to `prov`, in the compass directions' order
 *  (KC_HEX_DIRS), on a map `cols` wide and `rows` high: the engine's hex step, the columns wrapping round,
 *  none past the top or bottom row. */
const thePlacesOfTheHexesNextToAProvince = (
  prov: Pick<Province, 'row' | 'col'>,
  cols: number,
  rows: number,
): number[] =>
  KC_HEX_DIRS.map((dir) => theHexNextToAProvinceInADirection(prov, dir, cols, rows)).filter((at) => at !== null);

/** Whether a realm of the alignment reads a part of the view only the realms of some creeds read: the part's
 *  row (THE_PARTS_OF_THE_VIEW_ONLY_SOME_CREEDS_READ) holds the alignment; one no row holds, or none, doesn't. The view
 *  and the turn's report both ask it. */
export const doesARealmOfTheAlignmentReadThePart = (
  thePart: APartOfTheViewOnlySomeCreedsReadsSlug,
  theAlignment: unknown,
): boolean =>
  THE_PARTS_OF_THE_VIEW_ONLY_SOME_CREEDS_READ[thePart].theCreedsWhoseRealmsReadIt.some(
    (theCreed) => theCreed === theAlignment,
  );

/** What a realm reads where a realm it has not met would be named (R-046). */
const AN_UNMET_REALM = 'an unknown realm';

/** What realm `realm` may see of `state`, the world after the turn; `itsLines`, what its lines of the turn show
 *  (absent for a report built with no turn: Turn 0, the tests' staged worlds). */
export function playerView(state: GameState, realm: number, itsLines?: WhatItsLinesShow): PlayerView {
  const me = state.players[realm];
  if (!me) throw new Error(`playerView: there is no realm ${String(realm)}`);
  const player = asSaved(me);
  const { cols, rows, provinces } = state.world;
  const characters = state.characters;
  // each hero by his id: a province's list of the heroes standing there names them by id
  const theHeroWithTheId = new Map<unknown, Character>(characters.map((c) => [c.id, c]));
  // the capital each realm founded, whoever holds it now (Blight the Land refuses any of them: R-338)
  const theFoundingCapitals = new Set(state.players.map((_, pi) => homeProvinceIdFor(state, pi)));

  // ── The province sets (each sight rule's) ──
  const ownedProvIds = new Set<number>(player.provinces ?? []);
  const visitedProvIds = theProvincesARealmHasVisited(state, realm);
  // next to a province it owns or visited (the order forms list them, for a recruit that fires if it takes one)
  const adjacentProvIds = new Set<number>();
  provinces.forEach((p) => {
    if (!visitedProvIds.has(p.id) && !ownedProvIds.has(p.id)) return;
    thePlacesOfTheHexesNextToAProvince(p, cols, rows).forEach((nid) => {
      if (!visitedProvIds.has(nid) && !ownedProvIds.has(nid)) adjacentProvIds.add(nid);
    });
  });
  // (a hero held captive is not his realm's eyes: Ransom)
  const ownCharLocs = new Set<number>(
    characters.filter((c) => c.alive && c.player === realm && !isAHeroHeldCaptive(c)).map((c) => c.location),
  );
  // and the provinces its ancestors watch (R-384: a Pagan realm's, where each hero who served it lies, and
  // beside), which it sees as if a hero of its own stood in each: its map, its intelligence and the bots' sight
  const heroesOrAncestorsThere = new Set<number>([...ownCharLocs, ...theProvincesTheAncestorsWatch(state, realm)]);
  const spiedThisTurn = new Set<number>(player._spiedProvincesThisTurn ?? []);
  // the sight rule's three sources, as the report reads them (the sight rule's, src/engine/sight/)
  const sightSources = { owned: ownedProvIds, heroesThere: heroesOrAncestorsThere, spied: spiedThisTurn };
  const mem = player._provMemory ?? {};
  // its watch-fires (R-274), for a realm whose creed reads them: the provinces they reach, by its memory
  const itReadsTheWatchFires = doesARealmOfTheAlignmentReadThePart('the-watch-fires', player.alignment);
  const withinTheWatchFires = itReadsTheWatchFires
    ? theProvincesTheWatchFiresReach(state, ownedProvIds, new Set(Object.keys(mem).map(Number)))
    : new Set<number>();
  // the allies whose sight it shares (R-276): each by its own sources, as the ally's own view reads them, and
  // the provinces it has visited (where it sees the garrison)
  const theAlliesItSharesSightWith = theAlliesWhoseSightARealmShares(state, realm).map(({ ally, theRealmsItShows }) => {
    const theAlly = asSaved(state.players[ally]);
    const itsLand = new Set<number>(theAlly?.provinces ?? []);
    const itsMemory = new Set(Object.keys(theAlly?._provMemory ?? {}).map(Number));
    return {
      ally,
      sources: {
        owned: itsLand,
        heroesThere: new Set<number>([
          ...characters.filter((c) => c.alive && c.player === ally).map((c) => c.location),
          ...theProvincesTheAncestorsWatch(state, ally),
        ]),
        spied: new Set<number>(theAlly?._spiedProvincesThisTurn ?? []),
      },
      withinTheWatchFires: doesARealmOfTheAlignmentReadThePart('the-watch-fires', theAlly?.alignment)
        ? theProvincesTheWatchFiresReach(state, itsLand, itsMemory)
        : new Set<number>(),
      theRealmsItShows,
      visited: theProvincesARealmHasVisited(state, ally),
    };
  });
  const sharesAnAllysSight = theAlliesItSharesSightWith.length > 0;
  const mapSight = {
    ...theSightContextOfARealm(state, sightSources, theAlliesItSharesSightWith),
    withinTheWatchFires,
  };
  const theProvincesItsAlliesSightReaches = new Set(
    (mapSight.theAlliesSight ?? []).flatMap((a) => [...theProvincesAnAllysSightReaches(a.sight)]),
  );
  // the garrisons its allies see of a realm both are at war with and have met (R-276)
  const theGarrisonsItsAlliesSee = new Set(
    provinces
      .filter((p) =>
        theAlliesItSharesSightWith.some(
          (a) =>
            p.owner != null &&
            a.theRealmsItShows.includes(p.owner) &&
            (a.visited.has(p.id) || a.sources.heroesThere.has(p.id) || a.sources.spied.has(p.id)),
        ),
      )
      .map((p) => p.id),
  );
  const nearSpied = mapSight.nearSpied; // D2: seen as if a hero stood there
  // next to a province it owns: its borders, watched all turn
  const ownedAdjacentIds = new Set<number>();
  provinces.forEach((p) => {
    if (!ownedProvIds.has(p.id)) return;
    thePlacesOfTheHexesNextToAProvince(p, cols, rows).forEach((nid) => {
      if (!ownedProvIds.has(nid)) ownedAdjacentIds.add(nid);
    });
  });
  // the hero it watches by Clairvoyance is drawn wherever he ends the turn
  const clairId = player._clairCharThisTurn ?? null;
  const clairChar =
    clairId != null ? characters.find((x) => asSaved(x).id === clairId && x.alive && x.player !== realm) : undefined;
  const spiedByItsLines = new Set(Object.keys(itsLines?.spiedProvincesAndTheirFirstPhase ?? {}).map(Number));
  const provincesOfItsProvinceEvents = new Set((itsLines?.provinceEvents ?? []).map((e) => e.provinceId));
  const evil = doesARealmOfTheAlignmentReadThePart('a-provinces-terror', player.alignment);
  const theRealmsItHasMet = new Set<number>([realm, ...(player._encountered ?? [])]);
  // where its own living heroes stand, a captive too (Early Winter's Healers' fees count each), for a realm that reads
  // whether Terror lingers there
  const whereItsHeroesStandUnderTerrorItReads = doesARealmOfTheAlignmentReadThePart(
    'terror-where-its-heroes-stand',
    player.alignment,
  )
    ? new Set(characters.filter((c) => c.alive && c.player === realm).map((c) => c.location))
    : new Set<number>();
  // sd31 Diplomatic Protocols: the hiring ban waived (the discoveries' registry's "orderValidity: a
  // realm's discoveries waive the hiring ban", the rule the hire reads)
  const sd31 = doARealmsDiscoveriesWaiveTheHiringBan(me);

  // ── The sight rule's three questions (as each section has always asked it): the map's (mapSight, above), the hiring
  // list's and the province intelligence's ──
  const hiringSight: SightContext = { ownedProvIds, ownCharLocs, spiedThisTurn };
  const provinceIntelligenceSight: SightContext = {
    ownedProvIds: new Set(),
    ownCharLocs: heroesOrAncestorsThere,
    spiedThisTurn: spiedByItsLines,
  };

  const heroAsSeen = (c: Character, how: 'map' | 'intelligence', spied = false): HeroAsSeen => {
    const h = asSaved(c);
    const armies = h.armies ?? [];
    const own = h.player === realm;
    const realmOf = h.player != null ? asSaved(state.players[h.player]) : undefined;
    return {
      id: h.id,
      name: h.name,
      isKing: h.isKing,
      player: h.player,
      isNeutralGuard: !!h._isNeutralGuard,
      realmName: realmOf?.name,
      realmColor: realmOf?.color,
      armyCount: own ? armies.length : null,
      armyBand: own ? null : armySizeBand(armies.length),
      ...(how === 'intelligence'
        ? {
            armies:
              own || spied
                ? armies.map((a) => ({
                    type: asSaved(a).type,
                    quality: asSaved(a).quality,
                    unitName: asSaved(a).unitName,
                  }))
                : null,
          }
        : {}),
    };
  };
  // ── Its heroes, and the other heroes it sees ──
  const ownHeroes = characters.filter((c) => c.player === realm && (c.alive || c.killedThisTurn));
  // where its heroes stand, or fell this turn (the report names the province with each)
  const placesOfItsHeroes = new Set<number>(ownHeroes.map((c) => c.location));
  // R-477: a local chieftain the realm sees only because he leads his host next to its land shows his name and his
  // host's rough size alone, as another realm's hero there does (R-259): its map's sight without its border doesn't
  // show him
  const aChieftainSeenOnlyAtItsBorder = (c: Character) =>
    c.player == null &&
    asSaved(c)._isNeutralGuard === true &&
    !enemyCharVisibleTo(state, realm, c, { ...mapSight, nextToOwned: undefined });
  const otherHeroAsSeen = (c: Character, list: 'itSees' | 'besideItsOwn'): OtherHeroAsSeen => {
    const h = asSaved(c);
    const armies = h.armies ?? [];
    const realmOf = h.player != null ? asSaved(state.players[h.player]) : undefined;
    if (list === 'itSees' && aChieftainSeenOnlyAtItsBorder(c))
      return {
        id: h.id,
        name: h.name,
        isKing: h.isKing,
        location: c.location,
        player: h.player,
        isNeutralGuard: true,
        realmName: undefined,
        realmColor: undefined,
        leadsArmies: armies.length > 0,
        armyBand: armySizeBand(armies.length),
        seenOnlyLeadingAHostNextToItsLand: true,
      };
    return {
      id: h.id,
      name: h.name,
      isKing: h.isKing,
      location: c.location,
      player: h.player,
      isNeutralGuard: !!h._isNeutralGuard,
      realmName: realmOf?.name,
      realmColor: realmOf?.color,
      leadsArmies: armies.length > 0,
      armyBand: armySizeBand(armies.length),
      ...(isAHeroHeldCaptive(c) ? { heldCaptive: true } : {}),
      // the hero sightings: a hero who serves no realm (player null) and one who serves a realm (any other)
      ...(list === 'itSees' && h.player === null
        ? {
            race: h.race,
            alignment: h.alignment,
            temper: h.temper,
            topSkill: topSkillOf(skillsOf(c)),
            hireWage: h._isNeutralGuard
              ? null
              : heroHireWage(theAlignmentARealmReadsAs(me.alignment), c.alignment, sd31, c),
          }
        : {}),
      ...(list === 'itSees' && h.player !== null ? { untargetable: encounterUntargetableReason(c) } : {}),
      // a hero its watch-fires show (R-274): his best skill, which the report tells as its fame band
      ...(list === 'itSees' && h.player !== null && theWatchFiresShowHim(state, realm, c, mapSight)
        ? { topSkill: topSkillOf(skillsOf(c)) }
        : {}),
      // the list beside its own heroes: a hero who serves no realm (player null or missing)
      ...(list === 'besideItsOwn' && h.player == null ? { race: h.race, alignment: h.alignment } : {}),
      ...(list === 'besideItsOwn' ? { charmImmune: h._charmImmuneTurn === (state.turn || 1) } : {}),
      ...(list === 'besideItsOwn' && h.player == null && !h.isKing && armies.length === 0
        ? { skills: h.skills, temper: h.temper, hp: h.hp, maxHp: h.maxHp, pay: h.pay }
        : {}),
    };
  };
  // the map's sight rule (the hero sightings and the Encounter list); the list beside its own heroes asks it as it has
  // always asked it (the hiring list's sight)
  const heroesItSees = characters
    .filter((c) => c.alive && c.player !== realm && enemyCharVisibleTo(state, realm, c, mapSight))
    .map((c) => otherHeroAsSeen(c, 'itSees'));
  const heroesBesideItsOwn = characters
    .filter(
      (c) =>
        c.alive &&
        c.player !== realm &&
        ownCharLocs.has(c.location) &&
        enemyCharVisibleTo(state, realm, c, hiringSight),
    )
    .map((c) => otherHeroAsSeen(c, 'besideItsOwn'));
  // of the heroes it has ever seen, those alive and serving a realm now
  const heroesItHasSeen = new Set<unknown>([
    ...Object.values(player.seenCharIntel ?? {}).map((x) => x.id),
    ...heroesBesideItsOwn.map((x) => x.id),
  ]);
  const heroesItHasSeenAliveAndServingARealm = new Set<unknown>(
    [...heroesItHasSeen].filter((id) => {
      const live = characters.find((ch) => ch.id === id);
      return !!live && live.alive && live.player != null && !isAHeroHeldCaptive(live);
    }),
  );

  // ── The dead it knows of, and the mercenaries where it sees now ──
  const world = asSaved(state);
  const seenDeadThisTurn = new Set<unknown>(player.seenDeadHeroIds ?? []);
  const deadKnownEver = new Set<unknown>(player.knownDeadHeroIds ?? []);
  const inSightNow = theProvincesInSightNow(sightSources);
  // R-493: when Divine Grace returns each of its own fallen, and where (its own report alone)
  const theReturnsItAwaits = new Map(theDivineReturnsARealmAwaits(state, realm).map((r) => [r.id, r]));
  const theDeadItKnowsOf: GraveAsKnown[] = (world.heroGraveyard ?? [])
    .filter((g) => {
      const r = asSaved(g);
      return (
        r.player === realm ||
        deadKnownEver.has(r.id) ||
        seenDeadThisTurn.has(r.id) ||
        (r.location != null && inSightNow.has(r.location))
      );
    })
    .map((g) => {
      const r = asSaved(g);
      const slainByItsRealm = (r.slainBy ?? []).includes(realm);
      return {
        id: r.id,
        name: r.name,
        player: r.player,
        killedOnTurn: r.killedOnTurn,
        race: r.race,
        alignment: r.alignment,
        temper: r.temper,
        skills: r.skills,
        isKing: r.isKing,
        _monarch: r._monarch,
        location: r.location,
        locationName: r.location != null ? asSaved(provinces[r.location])?.name : undefined,
        slainByItsRealm,
        soulBound: r._soulBoundBy != null,
        ...theForecastOfItsOwn(r.player === realm ? theReturnsItAwaits.get(Number(r.id)) : undefined),
      };
    });
  const mercenariesItSees = (world.mercenaries ?? [])
    .filter((m) => inSightNow.has(m.location))
    .map((m) => {
      const r = asSaved(m);
      return {
        id: r.id,
        type: r.type,
        quality: r.quality,
        unitName: r.unitName,
        race: r.race,
        location: r.location,
        isSea: r.isSea,
      };
    });

  // ── The realms, as it knows them ──
  const encountered = player._encountered ?? [];
  const metRealms = new Set<unknown>([realm, ...encountered]);
  const realmsAsSaved: readonly AsItIs<Realm>[] = state.players;
  const realms: RealmAsSeen[] = realmsAsSaved.map((p, i) => {
    const met = metRealms.has(i) || !!world.gameOver;
    const relationKey = realm < i ? `${String(realm)}-${String(i)}` : `${String(i)}-${String(realm)}`;
    return {
      index: i,
      met,
      name: met ? p?.name : null,
      color: met ? p?.color : null,
      ...(i !== realm && encountered.includes(i)
        ? {
            alignment: p?.alignment,
            conceded: p?.conceded,
            concededTurn: p?.concededTurn,
            eliminated: p?._eliminated,
            relation: world.relations?.[relationKey],
            // (guarded: a world staged by hand may hold no record)
            theFirstTurnOfItsAlliance: asItsGuardReadsIt(state.theTurnEachAllianceBegan)?.[relationKey],
            // a realm that declared the war itself isn't told whether the other declared it too (its line names no
            // declarer): it knows its own declaration; the other's only when it made none
            theRealmsThatDeclaredItsWar: ((by) => (by?.includes(realm) ? [realm] : by))(
              asItsGuardReadsIt(state.theRealmsThatDeclaredEachWar)?.[relationKey]?.by,
            ),
            embargoedUntil: p?._embargoedUntil,
          }
        : {}),
    };
  });

  // ── The titles, worked out from the whole world as the report always has ──
  // A province as it remembers it names the realm a woken ritual site was sacred to (R-370); one it hasn't met is
  // "an unknown realm" there too (R-046).
  const theNamesOfRealmsNotMet = new Set(realmsAsSaved.flatMap((p, i) => (realms[i]?.met || !p?.name ? [] : [p.name])));
  const withNoUnmetRealmNamed = (memory: ProvinceAsSeen['remembered']): ProvinceAsSeen['remembered'] =>
    memory && asSaved(memory).features?.some((f) => theNamesOfRealmsNotMet.has(f.sacredToRealmName ?? ''))
      ? {
          ...memory,
          features: memory.features.map((f) =>
            theNamesOfRealmsNotMet.has(f.sacredToRealmName ?? '') ? { ...f, sacredToRealmName: AN_UNMET_REALM } : f,
          ),
        }
      : memory;
  const titlesPublic = (state.turn || 1) >= TITLES_PUBLIC_FROM_TURN || !!world.gameOver;
  const standingsNow = computeStandings(state); // worked out whether public or not, as the Titles card always has
  const minorNow: Partial<Record<string, MinorTitleHolder>> = titlesPublic ? computeMinorTitles(state) : {};

  const charIdOf = (h: unknown): unknown =>
    typeof h === 'object' && h !== null && 'charId' in h ? h.charId : undefined;
  // the minor titles whose perks count for its heroes: the holders the turn reads, this turn's once public, else none
  // (R-446: the turn gives a title held by no one, or not yet public, to no one)
  const extraSkillBonusesOfItsHeroes: PlayerView['extraSkillBonusesOfItsHeroes'] = {};
  ownHeroes.forEach((c) => {
    extraSkillBonusesOfItsHeroes[String(c.id)] = extraSkillBonuses(c, state, minorNow);
  });
  const heroNames = new Map<unknown, AsItIs<string>>();
  if (titlesPublic) {
    const holders: Partial<Record<string, unknown>> = standingsNow.titles;
    [...Object.values(holders), ...Object.values(minorNow)].forEach((h) => {
      const id = charIdOf(h);
      if (id != null) heroNames.set(id, characters.find((c) => c.id === id)?.name);
    });
  }
  // the Vaultkeeper's board, as the title intelligence tells its holder (the board's own rule, on this world)
  const theRivalsTreasuriesTheVaultkeepersBoardTellsIt =
    titlesPublic &&
    standingsNow.titles[THE_TITLE_WHOSE_BOARD_TELLS_ITS_HOLDER_EACH_RIVALS_TREASURY]?.playerIndex === realm
      ? THE_BOARD_AN_IMPERIAL_TITLE_OF_THE_REALM_SHOWS_ITS_HOLDER.vault({
          theHoldersSeat: realm,
          theWorld: state,
          theProvinces: provinces,
          theStandings: standingsNow,
          heHasMet: (pi, i) => i === pi || (state.players[pi]?._encountered ?? []).includes(i),
        }).theLines.flatMap((line) =>
          line.kind === "the Vaultkeeper's holder learns a rival's treasury"
            ? [{ seat: line.realm.seat, gold: line.gold }]
            : [],
        )
      : [];
  const rk = world.reckoning;

  // ── Its books: what its tax forecast and wages need of the world ──
  const baseTax = realmBaseTax(state, realm);
  const discoveryTaxAccounts = new Map<unknown, number>();
  const discoveryTaxCap = taxBonusCap(baseTax);
  const discoveryTaxGoldOfEachOfItsProvinces = (player.provinces ?? []).map((pid) => {
    const pv = provinces[pid];
    return pv ? discTaxAdd(me, pv, state, realm, discoveryTaxAccounts, discoveryTaxCap) : null;
  });
  const provincesItHoldsByTheirRecord = provinces.filter((p) => p.owner === realm);

  const armyAsSeen = (a: Army, whole: boolean, ownGarrison: boolean): ArmyAsSeen => {
    const s = asSaved(a);
    return {
      type: s.type,
      quality: s.quality,
      unitName: s.unitName,
      ...(whole ? { race: s.race, _isSkeletal: s._isSkeletal, _wildHuntUntilTurn: s._wildHuntUntilTurn } : {}),
      ...(ownGarrison ? { movement: garrisonMoveRate(a, me) } : {}),
    };
  };

  const provinceAsSeen = (p: Province): ProvinceAsSeen => {
    const q = asSaved(p);
    const owned = ownedProvIds.has(p.id);
    const visited = visitedProvIds.has(p.id);
    const heroThere = heroesOrAncestorsThere.has(p.id);
    const spied = spiedThisTurn.has(p.id);
    const nextToSpied = nearSpied.has(p.id);
    const nextToOwned = ownedAdjacentIds.has(p.id);
    const withinItsWatchFires = withinTheWatchFires.has(p.id);
    const withinItsAlliesSight = theProvincesItsAlliesSightReaches.has(p.id);
    const itsAllySeesTheGarrison = theGarrisonsItsAlliesSee.has(p.id);
    const watchedHeroThere = clairChar?.location === p.id;
    const spiedHereByItsLines = spiedByItsLines.has(p.id);
    const theMistHere: Pick<HowSeen, 'theMistHidesWhatStandsHere'> = theMistHidesWhatStandsThereFrom(state, realm, p.id)
      ? { theMistHidesWhatStandsHere: true }
      : {};
    const seen: HowSeen = {
      owned,
      visited,
      nextToOwnedOrVisited: adjacentProvIds.has(p.id),
      heroThere,
      spied,
      spiedByItsLines: spiedHereByItsLines,
      nextToSpied,
      nextToOwned,
      ...(itReadsTheWatchFires ? { withinTheWatchFires: withinItsWatchFires } : {}),
      ...(sharesAnAllysSight ? { withinItsAlliesSight, itsAllySeesTheGarrison } : {}),
      ...theMistHere,
      watchedHeroThere,
      aProvinceEventItReadsHappenedHere: provincesOfItsProvinceEvents.has(p.id),
      witnessedABattle:
        !!itsLines &&
        (itsLines.provincesWithABattleLineItRead.has(p.id) || itsLines.provincesItStoodOnAtSomePhase.has(p.id)),
    };
    // The sights the sections read under (each fact below names the ones it is shown under).
    const onTheMapNow = owned || heroThere || spied || nextToOwned || nextToSpied || watchedHeroThere;
    const inItsOrderForms = owned || visited || seen.nextToOwnedOrVisited || heroThere;

    const neighbours = thePlacesOfTheHexesNextToAProvince(p, cols, rows);

    const total = (q.features ?? []).length;
    const explored = q.exploredBy?.[String(realm)] ?? 0;
    const features: FeatureAsKnown[] = [];
    (q.features ?? []).forEach((f, idx) => {
      const threshold = theShareOfAProvinceExploredAtWhichAFeatureShows(idx, total);
      const discovered = featDiscovered(f, realm);
      const revealedByExploring = explored >= threshold;
      if (!(discovered || revealedByExploring || (owned && isASiteWithNoGuardian(f)))) return;
      const g = asSaved(f);
      features.push({
        index: idx,
        name: g.name,
        cleared: g.cleared,
        ritualSite: g.ritualSite,
        ...(g.sacredTo != null
          ? { sacredTo: g.sacredTo, sacredToRealmName: realms[g.sacredTo]?.name ?? AN_UNMET_REALM }
          : {}),
        barrow: g.barrow,
        monsterName: g.monster?.name,
        monsterPower: g.monster?.power,
        tier: g.tier,
        monsterCat: monsterCatLabel(f.monster),
        treasure: discovered ? g.treasure : null,
        discovered,
        revealedByExploring,
        guarded: !!g.monster,
        rumourOddsItWasTold: g._rumourOdds?.[String(realm)] ?? null,
        pickedCleanByItsRealm: (g._pickedCleanBy ?? []).includes(realm),
      });
    });

    const wanderersItCouldHire: WandererAsSeen[] = characters
      .filter(
        (c) =>
          c.player === null &&
          c.alive &&
          c.location === p.id &&
          !asSaved(c)._isNeutralGuard &&
          !asSaved(c)._justDefeated &&
          enemyCharVisibleTo(state, realm, c, hiringSight),
      )
      .map((h) => ({
        id: asSaved(h).id,
        name: asSaved(h).name,
        race: asSaved(h).race,
        alignment: asSaved(h).alignment,
        temper: asSaved(h).temper,
        topSkill: topSkillOf(skillsOf(h)),
        pay: asSaved(h).pay,
        hireWage: heroHireWage(theAlignmentARealmReadsAs(me.alignment), h.alignment, sd31, h),
      }));

    const theHeroesTheSightRulePassesHere = () =>
      (q.characters ?? []).flatMap((cid) => {
        const c = theHeroWithTheId.get(cid);
        if (!c?.alive) return [];
        if (c.player !== realm && !enemyCharVisibleTo(state, realm, c, mapSight)) return [];
        return [c];
      });
    // next to its land alone: only the heroes leading armies there, and no list where it sees none (it doesn't
    // see the province's heroes, only those)
    const theHeroesLeadingArmiesNextToItsLand = () => {
      const seen = theHeroesTheSightRulePassesHere();
      return seen.length > 0 ? seen : null;
    };
    const heroesTheMapShowsHere =
      owned || heroThere || spied || nextToSpied
        ? theHeroesTheSightRulePassesHere()
        : nextToOwned || withinItsWatchFires || withinItsAlliesSight
          ? theHeroesLeadingArmiesNextToItsLand() // and those its watch-fires (R-274) and its allies' sight (R-276) show
          : null;
    const heroesOnTheMap = heroesTheMapShowsHere?.map((c) => heroAsSeen(c, 'map')) ?? null;
    const heroesInItsProvinceIntelligence =
      heroThere || spiedHereByItsLines
        ? characters
            .filter((c) => c.alive && c.location === p.id)
            .filter((c) => c.player === realm || enemyCharVisibleTo(state, realm, c, provinceIntelligenceSight))
            .map((c) => heroAsSeen(c, 'intelligence', spiedHereByItsLines))
        : null;
    const named =
      onTheMapNow ||
      inItsOrderForms ||
      spiedHereByItsLines ||
      seen.aProvinceEventItReadsHappenedHere ||
      wanderersItCouldHire.length > 0 ||
      (heroesOnTheMap ?? []).length > 0 ||
      (heroesInItsProvinceIntelligence ?? []).length > 0 ||
      itsAllySeesTheGarrison ||
      placesOfItsHeroes.has(p.id);

    // the neutral guard: a local chieftain leading the province's defenders, else the defenders it keeps
    const guard =
      owned || visited
        ? characters.find((c) => c.alive && c.player === null && asSaved(c)._isNeutralGuard && c.location === p.id)
        : undefined;
    const guardArmies = guard ? (asSaved(guard).armies ?? []) : (q.neutralDefenders ?? []);
    const ownerRealm = q.owner != null ? asSaved(state.players[q.owner]) : undefined;
    const gd = q.grandDesign;

    return {
      id: p.id,
      row: p.row,
      col: p.col,
      neighbours,
      seen,
      remembered: withNoUnmetRealmNamed(mem[String(p.id)] ?? null),
      explored: q.exploredBy?.[String(realm)],
      ownArmyHere: characters.some(
        (c) => c.alive && c.player === realm && c.location === p.id && (asSaved(c).armies ?? []).length > 0,
      ),
      thisRealmFoughtHere: (q._combatPlayersThisTurn ?? []).includes(realm),
      features,
      wanderersItCouldHire,
      ...(named ? { name: q.name } : {}),
      ...(inItsOrderForms ? { terrain: q.terrain } : {}),
      ...(onTheMapNow || inItsOrderForms
        ? {
            terrainAsItLooks:
              q._illusoryTerrain && q._illusoryTerrain.caster !== realm ? q._illusoryTerrain.fake : q.terrain,
          }
        : {}),
      ...(onTheMapNow || inItsOrderForms ? { race: q.race, tax: q.tax, armyTypes: q.armyTypes } : {}),
      ...(onTheMapNow || visited || itsAllySeesTheGarrison ? { owner: q.owner } : {}),
      ...(onTheMapNow
        ? {
            ownerRealmName: ownerRealm?.name,
            ownerRealmColor: ownerRealm?.color,
            isHomeCapitalOfOwner: q.owner != null && homeProvinceIdFor(state, q.owner) === p.id,
            // (named only where it is one: most land is no realm's capital)
            ...(theFoundingCapitals.has(p.id) ? { isAFoundingCapital: true } : {}),
            consecrated: provinceConsecrated(state, p),
            // (named only where it lies: most land is never blighted)
            ...(isBlighted(state.world, p.id) ? { blighted: true } : {}),
            ...(isDesecrated(state.world, p.id) ? { desecrated: true } : {}),
            grandDesign: gd
              ? {
                  name: gd.name,
                  ownerRealmName: asSaved(state.players[gd.owner])?.name,
                  active: gdActiveFor(state, gd.owner, undefined),
                }
              : null,
            battleUnresolved: q._battleUnresolved,
          }
        : {}),
      ...(onTheMapNow || seen.witnessedABattle ? { hadBattleThisTurn: q._hadBattleThisTurn } : {}),
      ...(owned
        ? {
            population: q.population,
            foundedByThisRealm: homeFounderOf(state, p.id) === realm,
            _enslavedUntil: q._enslavedUntil,
            _earthquakeTax: q._earthquakeTax,
          }
        : {}),
      // a mist hides the garrison as it hides the hosts there (R-382): from a Spy and an ally's sight too
      ...((owned || visited || heroThere || spied || itsAllySeesTheGarrison) &&
      !theMistHidesWhatStandsThereFrom(state, realm, p.id)
        ? { garrison: (q.garrisonArmies ?? []).map((a) => armyAsSeen(a, owned || visited, owned)) }
        : {}),
      ...(owned || visited
        ? {
            neutralGuard: {
              leader: guard
                ? owned
                  ? { id: guard.id, name: guard.name, race: guard.race, skills: guard.skills }
                  : { name: guard.name }
                : null,
              armyCount: guardArmies.length,
              armies: owned || spied ? guardArmies.map((a) => armyAsSeen(a, false, false)) : null,
              ...(q.owner == null && q._leaderlessDefenders === true && (q.neutralDefenders ?? []).length > 0
                ? { holdItWithNoCommander: true as const }
                : {}),
            },
          }
        : {}),
      ...(heroesOnTheMap ? { heroesOnTheMap } : {}),
      ...(heroesInItsProvinceIntelligence ? { heroesInItsProvinceIntelligence } : {}),
      // an Evil realm sees every province's Terror (R-102); any other realm, the Terror on a province it holds
      // (R-531). Whose it is: by name, once the viewer has met that realm; the seat goes to an Evil realm alone
      ...(evil || (owned && Number(q._terrorStacks) > 0)
        ? {
            terror: {
              _terrorStacks: q._terrorStacks,
              _terrorTurn: q._terrorTurn,
              _terrorPct: q._terrorPct,
              _terrorLaidOnTurns: q._terrorLaidOnTurns,
              ...(evil ? { _terrorisedBy: q._terrorisedBy } : {}),
              itsRealmsName:
                typeof q._terrorisedBy === 'number' && (theRealmsItHasMet.has(q._terrorisedBy) || !!world.gameOver)
                  ? (asSaved(state.players[q._terrorisedBy])?.name ?? null)
                  : null,
            },
          }
        : {}),
      ...(whereItsHeroesStandUnderTerrorItReads.has(p.id)
        ? { terrorLingersWhereItsHeroStands: terrorLingersOnAProvince(p) }
        : {}),
      ...(visited && !owned
        ? { theOwnersNameOnceItHasMetThem: q.owner != null ? (realms[q.owner]?.name ?? null) : null }
        : {}),
      ...(owned
        ? { heroesItSeesInItsOwnProvince: (heroesTheMapShowsHere ?? []).map((c) => heroAsSeen(c, 'map')) }
        : {}),
    };
  };

  return {
    realm,
    turn: state.turn,
    me,
    map: { cols, rows, centreCol: mapCentreColFor(state, realm) },
    homeProvinceId: homeProvinceIdFor(state, realm),
    sight: {
      owned: ownedProvIds,
      visited: visitedProvIds,
      heroThere: heroesOrAncestorsThere,
      spied: spiedThisTurn,
      nextToSpied: nearSpied,
    },
    watchedByClairvoyance: clairChar ? { hero: heroAsSeen(clairChar, 'map'), location: clairChar.location } : null,
    provinces: provinces.map(provinceAsSeen),
    ownHeroes,
    extraSkillBonusesOfItsHeroes,
    heroesItSees,
    heroesBesideItsOwn,
    heroesItHasSeenAliveAndServingARealm,
    captivesItHolds: characters.flatMap((c) =>
      c.alive && c.captive?.realm === realm
        ? [
            {
              id: c.id,
              name: c.name,
              realm: c.player,
              realmName: c.player == null ? '' : (state.players[c.player]?.name ?? ''),
              captor: c.captive.captor,
              price: theRansomOfACaptive(c.skills),
              lastTurn: theLastTurnARansomMayBePaidIn(c.captive.turn),
            },
          ]
        : [],
    ),
    theDeadItKnowsOf,
    mercenariesItSees,
    graveIntel: graveIntelFor(state, me),
    realms,
    safeStart: !!world.safeStart,
    diplomacyWarOnly: world.diplomacyWarOnly === true,
    titles: {
      public: titlesPublic,
      holders: titlesPublic ? standingsNow.titles : null,
      standings: titlesPublic ? standingsNow.standings : null,
      minor: titlesPublic ? minorNow : null,
      race: titlesPublic ? titleRaceFor(state, standingsNow, realm) : null,
      blocShare: reckoningBlocShare(state, realm),
      eligibility: reckoningCallEligibility(state, realm),
      gains: world._titleGainsByPlayer?.[String(realm)] ?? [],
      losses: world._titleLossesByPlayer?.[String(realm)] ?? [],
      heroNames,

      theRivalsTreasuriesTheVaultkeepersBoardTellsIt,
    },
    reckoning: rk
      ? {
          by: rk.by,
          bloc: rk.bloc,
          calledTurn: rk.calledTurn,
          resolveAtTurn: rk.resolveAtTurn,
          thrPct: rk.thrPct,
          // A claim recorded with no claimant or no bloc (a damaged record) counts for nothing, as the turn reads it.
          theShareOfTheBlocItStillCounts:
            Number.isInteger(rk.by) && Array.isArray(rk.bloc)
              ? reckoningShareOfTheseRealms(state, theBlocAClaimStillCounts(state, rk))
              : 0,
        }
      : null,
    gameOver: world.gameOver ?? null,
    books: {
      baseTax,
      discoveryTaxGoldOfEachOfItsProvinces,
      wonderBlesses: {
        Good: theWonderServesTheRealm({ G: state }, realm, 'free-city-charter'),
        Druidic: theWonderServesTheRealm({ G: state }, realm, 'world-tree-grove'),
        Divine: theWonderServesTheRealm({ G: state }, realm, 'grand-cathedral'),
      },
      provincesItHoldsByTheirRecord: provincesItHoldsByTheirRecord.length,
      unitsGarrisonedInTheProvincesItHolds: provincesItHoldsByTheirRecord.flatMap(
        (p) => asSaved(p).garrisonArmies ?? [],
      ),
    },
    lookupTables: {
      realms: realmsAsSaved.map((p) => ({ name: p?.name, color: p?.color })),
      heroes: characters
        .filter((c) => !!c.name && (c.alive || c.killedThisTurn) && !theHerosItemsHideHisFace(activeItems(c)))
        .map((c) => ({
          name: c.name,
          player: asSaved(c).player,
          realmColor: c.player != null ? realmsAsSaved[c.player]?.color : undefined,
          isNeutralGuard: asSaved(c)._isNeutralGuard,
        })),
    },
  };
}

/** The forecast its report shows of one of its own fallen Divine Grace waits to return (R-493), none for any other. */
function theForecastOfItsOwn(
  r: ReturnType<typeof theDivineReturnsARealmAwaits>[number] | undefined,
): Pick<GraveAsKnown, 'divineReturn'> {
  if (r === undefined) return {};
  const at = r.theProvinceHeWouldRiseOn;
  return {
    divineReturn: {
      onTurn: r.theTurnHeReturns,
      atProvinceId: at?.id ?? null,
      atProvinceName: at?.name ?? null,
      // none for him, though the realm holds holy ground: the heroes who fell before him take it first
      ...(r.theHolyGroundGoesToTheEarlierFallen ? { theHolyGroundGoesToTheEarlierFallen: true } : {}),
    },
  };
}
