// S17 of the world's making (generateNewGame, src/engine/world/generate.ts; the stages: docs/architecture/
// the-worlds-making-its-stages-their-files-and-how-a-stage-is-moved-into-one.md): the world named and handed on. The
// ritual sites placed where a Pagan realm plays (R-501: once the wild country is final), the naming
// pass, the kings' and heroes' empty turn orders, the new game's state (the realms all at peace), the dwarves'
// mithril, the lairs' grades, names and hoards, the barrows and the graves seeded, every hero's hit points, the
// save's marks, and whether the game may only declare war (R-255: begun with three realms or fewer, computer realms
// counted).
import { aSeasonsPhasesWithNoOrderYet } from '../../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import { THE_SAVED_GAMES_VERSION_THIS_BUILD_WRITES } from '../../saves/the-saved-games-version-this-build-writes.ts';
import { renameLairsThematicP } from '../../names.ts';
import { ITEMS_BY_TIER } from '../../items/tiers-and-hoards.ts';
import { ensureAllLairHoards } from '../../items/lair-items.ts';
import { GUARDIAN_TABLE_VER, computeMaxHp } from '../../heroes/skills-and-hp.ts';
import { grantMithrilToDwarves } from '../../personal-combat/helpers.ts';
import { assignLairGrades } from '../../chances-and-lair-grades.ts';
import { kcRng } from '../../rng.ts';
import { theBarrowsPlaced } from '../the-barrows-placed-in-a-world-with-an-undead-realm.ts';
import {
  theBarrowsAndRitualSitesMixedInAmongTheLairs,
  theSiteIsKnownToARealmFromTheStart,
} from '../the-barrows-and-ritual-sites-a-realm-has-found.ts';
import { getNeighborsP } from '../map-helpers.ts';
import { doesACapitalOfTheAlignmentOpenBesideTheRitualStones } from '../../rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts';
import { theRitualSitesPlaced } from '../the-ritual-sites-placed-in-a-world-with-a-pagan-realm.ts';
import { theGravesSeededInEveryHumanoidProvince } from '../the-graves-seeded-in-every-humanoid-province-at-the-worlds-making.ts';
import {
  theMercenaryBandsSeededInEveryHumanoidProvince,
  type ABandAsTheSeedingMakesIt,
} from '../the-mercenary-bands-seeded-in-every-humanoid-province-at-the-worlds-making.ts';
import { THE_DIPLOMACY_LADDER } from '../../../content/the-diplomacy-ladder-a-mutual-treats-step-a-wars-step-the-overtures-kind-and-the-small-games-alliance-limit.ts';
import type { eachHomeTailoredAndItsKingAndHeroesMade } from './s09-each-home-tailored-and-its-king-and-heroes-made.ts';
import type {
  AHeroAsTheWorldMakesHim,
  AProvinceAsTheWorldIsMadeIt,
} from './what-every-stage-shares-the-shapes-it-hands-on-and-its-two-checks.ts';

/** The realms as the homes (S9) make them: the new game's state holds them as they are. */
type TheRealmsAsTheHomesMakeThem = ReturnType<typeof eachHomeTailoredAndItsKingAndHeroesMade>['players'];

/** What the world named and handed on reads: the map's size as the call gives it and as the set-up (S0) makes it,
 *  the set-up's provinces' list, sea share and naming pass, the homes' (S9's) realms, the heroes (S9 and S16), and the
 *  game's last turn. */
export interface WhatTheWorldNamedAndHandedOnReads {
  readonly sz: { readonly cols: number; readonly rows: number };
  readonly maxTurns: number;
  readonly cols: number;
  readonly rows: number;
  readonly provinces: AProvinceAsTheWorldIsMadeIt[];
  readonly seaPct: number;
  readonly nameAllProvinces: () => void;
  readonly players: TheRealmsAsTheHomesMakeThem;
  readonly allChars: AHeroAsTheWorldMakesHim[];
}

/** S17, the world named and handed on: the ritual sites placed, the provinces named and the heroes pointed at their names, the turn orders,
 *  the state, the mithril, the lairs graded, named and stocked, the hit points; it returns the new game's state. */
export function theWorldNamedItsRealmsStatesLairsAndHitPointsSetAndHandedOn({
  sz,
  maxTurns,
  cols,
  rows,
  provinces,
  seaPct,
  nameAllProvinces,
  players,
  allChars,
}: WhatTheWorldNamedAndHandedOnReads) {
  // the ritual sites, once the homes (S9) and the wild country (S10) are final, only when a Pagan realm plays (R-501:
  // with none, no die is drawn); the Pagan home's neighbour site (S9, R-227) counts first
  theRitualSitesPlaced({ cols, rows, provinces }, players, kcRng);
  // ── THEMATIC NAMING PASS ── Every province has its final terrain, race and army pool
  // (including king home provinces), so name them all thematically here, then point each
  // character's stored location name at the freshly-named province they occupy.
  nameAllProvinces();
  allChars.forEach((c) => {
    const pv = provinces[c.location];
    if (pv) c.locationName = pv.name;
  });

  // Build turnOrders
  const turnOrders: Partial<Record<number, null[]>> = {};
  allChars
    .filter((c) => c.player !== null && c.alive)
    .forEach((c) => {
      turnOrders[c.id] = aSeasonsPhasesWithNoOrderYet<never>();
    });

  const theBandsTheWorldStartsWith: ABandAsTheSeedingMakesIt[] = [];
  const _newGameState = {
    world: { provinces, cols, rows, seaPct },
    players,
    characters: allChars,
    // the bands the world starts with, seeded after the graves below (batch E item 14, R-498)
    mercenaries: theBandsTheWorldStartsWith,
    // ── Diplomacy (KC alliance system) ── relations between players, keyed "minIdx-maxIdx" →
    // 'enemy' | 'allied'. Any pair absent from the map is NEUTRAL (the default). All players begin
    // Neutral to one another; relations only change at end of turn via mutual Treat / a war
    // declaration.
    relations: {},
    // the first allied turn of each pair allied now (R-278): none, as no pair begins allied
    theTurnEachAllianceBegan: {},
    // the realms that declared each war standing now (R-279): none, as no pair begins at war
    theRealmsThatDeclaredEachWar: {},
    heroGraveyard: [],
    turn: 1,
    phase: 0,
    maxTurns,
    log: [],
    turnOrders,
    nextItemId: 0,
    _awardedItems: [],
  };
  grantMithrilToDwarves(_newGameState); // dwarf characters of a dwarf realm start suited in mithril
  // re-grade every lair before the hoards are stocked - always 22 legendary lairs, spread across
  // the world, with the weak country gathered around the homes.
  assignLairGrades(
    provinces,
    players.map((pl) => pl.homeProvinceId),
    sz.cols,
    ITEMS_BY_TIER[4].length,
  );
  // name every lair AFTER its guardian is settled, from that guardian's own pools, and uniquely
  // across the world. Must run after assignLairGrades, which re-draws the guardians.
  renameLairsThematicP(_newGameState);
  ensureAllLairHoards(_newGameState); // every lair's gold and magic decided now
  // the barrows, once every lair is graded and stocked, only when an Undead realm plays (R-331 to R-334: with none, no
  // die is drawn, so such a world draws the same dice as a world without barrows)
  theBarrowsPlaced(_newGameState.world, players, kcRng);
  // barrows and ritual sites are found as lairs are (R-532): the ritual site beside a Pagan capital is known to its
  // realm from the start (the barrow near an Undead capital: theBarrowsPlaced), and each is mixed in among its
  // province's lairs (no die is drawn)
  players.forEach((pl, seat) => {
    const home = provinces[pl.homeProvinceId];
    if (!home || !doesACapitalOfTheAlignmentOpenBesideTheRitualStones(pl.alignment)) return;
    for (const n of getNeighborsP(home, cols, rows, provinces))
      for (const f of n.features) if (f.ritualSite) theSiteIsKnownToARealmFromTheStart(f, seat);
  });
  theBarrowsAndRitualSitesMixedInAmongTheLairs(provinces);
  // the graves every humanoid province holds, in every world (R-350)
  theGravesSeededInEveryHumanoidProvince(_newGameState.world.provinces, kcRng);
  // a band or none in every humanoid province but the homes, in every world (batch E item 14, R-498): from turn 1 they
  // retire and march as any band (R-499)
  _newGameState.mercenaries = theMercenaryBandsSeededInEveryHumanoidProvince(
    _newGameState.world.provinces,
    players.map((pl) => pl.homeProvinceId),
    kcRng,
  );
  // 2026-09-10 revert: earned HP — every starting character opens with an empty pool (15 HP; 18 for
  // an Orc of an Orcish realm), at full health.
  allChars.forEach((c) => {
    c.hpEarned = 0;
    c.maxHp = computeMaxHp(c, players);
    c.hp = c.maxHp;
  });
  // the save's marks, then the save's shape as this build writes it, on the same object in the same order;
  // _guardianHpV2 marks a new world's guardians as needing no 5 HP cut: they keep the guardian table's HP (R-145)
  return Object.assign(_newGameState, {
    _maxHpV2: true,
    _maxHpV3: true,
    _guardiansV2: true,
    _guardiansVer: GUARDIAN_TABLE_VER,
    _guardianHpV2: true,
    // a new world's barrows and ritual sites are found as lairs are from its making (R-532): a running game's save,
    // which has no mark, is mended once so each realm keeps the sites its land showed it
    _sitesHeldKnownV1: true,
    // R-255: a game begun with so few realms may only declare war, however many remain (a game saved before holds no
    // mark, and keeps its diplomacy)
    diplomacyWarOnly: players.length <= THE_DIPLOMACY_LADDER.theMostRealmsAGameBegunWithMayOnlyDeclareWar,
    schemaVersion: THE_SAVED_GAMES_VERSION_THIS_BUILD_WRITES,
  });
}
