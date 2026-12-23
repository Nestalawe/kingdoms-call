// The march's two refusals, on plain values (plan P1-11e4 moved them out of the Move order so the order form's
// forecast can ask the same rules): a hero who leads companies is turned back at the border of a realm his own is merely
// neutral with (a lone hero, an ally's land, an enemy's, unowned ground and his own realm's are open), and a column that
// leads ships never steps from one land province to another (it may put to sea, and land from it). canEnterTerrain, the
// ground a column may enter, moved with them as it was: the sea only with ships enough (or Part Sea's mark, which
// nothing sets yet: Parked), and land unless every company is a ship.
//
// Since R-250, a hero who leads companies is also turned back from a province where the companies of a realm his own is
// neutral with stand, whoever owns it (nobody, or a realm), unless it is his own realm's ground or an ally's; a lone
// hero walks in, but may raise no companies there (aNeutralRealmsHostStandsInTheWay).
//
// Level 1 (unit): aColumnIsTurnedBackAtANeutralRealmsBorder, aColumnIsTurnedBackWhereANeutralRealmsHostStands,
// aNeutralRealmsHostStandsInTheWay, aColumnLeadingShipsMayNotStepFromLandToLand and
// canEnterTerrain (src/engine/rules-on-plain-values/where-a-column-may-step-the-ground-a-neutral-realms-border-and-ships-over-land.ts)
// called on the values the turn hands them. A lower level can't run a function. The matrix's games reach the border's
// refusal, but no game stages a lone hero at a neutral border, and a fault planted in the shared function moves the
// Move order and any caller at once, so these cases pin its values.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import {
  aColumnIsTurnedBackAtANeutralRealmsBorder,
  aColumnIsTurnedBackWhereANeutralRealmsHostStands,
  aColumnLeadingShipsMayNotStepFromLandToLand,
  aNeutralRealmsHostStandsInTheWay,
  canEnterTerrain,
} from '../../src/engine/rules-on-plain-values/where-a-column-may-step-the-ground-a-neutral-realms-border-and-ships-over-land.ts';

// The hero is of realm 0; realm 1 holds the province he marches into, unless the case says otherwise.
test("a column of companies is turned back at a neutral realm's border; a lone hero, an ally, a war, unowned ground and his own land are open", () => {
  expect(
    {
      twoCompaniesIntoANeutralRealm: aColumnIsTurnedBackAtANeutralRealmsBorder(0, 1, 2, 'neutral'),
      aLoneHeroIntoANeutralRealm: aColumnIsTurnedBackAtANeutralRealmsBorder(0, 1, 0, 'neutral'),
      twoCompaniesIntoAnAlly: aColumnIsTurnedBackAtANeutralRealmsBorder(0, 1, 2, 'allied'),
      twoCompaniesIntoAnEnemyAtWar: aColumnIsTurnedBackAtANeutralRealmsBorder(0, 1, 2, 'enemy'),
      // The turn hands 'neutral' for a province nobody holds (relationBetween with no owner).
      twoCompaniesIntoUnownedGround: aColumnIsTurnedBackAtANeutralRealmsBorder(0, null, 2, 'neutral'),
      twoCompaniesIntoUnownedGroundUndefined: aColumnIsTurnedBackAtANeutralRealmsBorder(0, undefined, 2, 'neutral'),
      // The turn hands 'self' for his own realm; his own land stays open whatever relation a caller reads for it.
      twoCompaniesIntoHisOwnLand: aColumnIsTurnedBackAtANeutralRealmsBorder(0, 0, 2, 'self'),
      twoCompaniesIntoHisOwnLandReadAsNeutral: aColumnIsTurnedBackAtANeutralRealmsBorder(0, 0, 2, 'neutral'),
    },
    'only companies into a neutral realm are turned back',
  ).toEqual({
    twoCompaniesIntoANeutralRealm: true,
    aLoneHeroIntoANeutralRealm: false,
    twoCompaniesIntoAnAlly: false,
    twoCompaniesIntoAnEnemyAtWar: false,
    twoCompaniesIntoUnownedGround: false,
    twoCompaniesIntoUnownedGroundUndefined: false,
    twoCompaniesIntoHisOwnLand: false,
    twoCompaniesIntoHisOwnLandReadAsNeutral: false,
  });
});

// R-250: the hero is of realm 0; the relations listed are his realm's with each realm whose companies stand there.
test("a column of companies is turned back where a neutral realm's host stands, unless the ground is his own or an ally's (R-250)", () => {
  const turnedBack = aColumnIsTurnedBackWhereANeutralRealmsHostStands;
  expect(
    {
      intoUnownedGroundWhereANeutralHostStands: turnedBack(0, null, 2, 'neutral', ['neutral']),
      aLoneHeroIntoIt: turnedBack(0, null, 0, 'neutral', ['neutral']),
      intoUnownedGroundWhereAnAllysHostStands: turnedBack(0, null, 2, 'neutral', ['allied']),
      intoUnownedGroundWhereAnEnemysHostStands: turnedBack(0, null, 2, 'neutral', ['enemy']),
      intoUnownedGroundWhereHisOwnHostStands: turnedBack(0, null, 2, 'neutral', ['self']),
      intoUnownedGroundWithNoHost: turnedBack(0, null, 2, 'neutral', []),
      intoAnEnemysProvinceWhereANeutralHostStands: turnedBack(0, 1, 2, 'enemy', ['enemy', 'neutral']),
      intoHisOwnLandWhereANeutralHostStands: turnedBack(0, 0, 2, 'self', ['neutral']),
      intoAnAllysLandWhereANeutralHostStands: turnedBack(0, 1, 2, 'allied', ['neutral']),
      aLoneHeroMayRaiseNoCompaniesThere: aNeutralRealmsHostStandsInTheWay(0, null, 'neutral', ['neutral']),
      norInAnEnemysProvince: aNeutralRealmsHostStandsInTheWay(0, 1, 'enemy', ['neutral']),
      butHeMayInHisOwnLand: aNeutralRealmsHostStandsInTheWay(0, 0, 'self', ['neutral']),
      andInAnAllys: aNeutralRealmsHostStandsInTheWay(0, 1, 'allied', ['neutral']),
    },
    "a neutral host bars a column everywhere but his own ground and an ally's",
  ).toEqual({
    intoUnownedGroundWhereANeutralHostStands: true,
    aLoneHeroIntoIt: false,
    intoUnownedGroundWhereAnAllysHostStands: false,
    intoUnownedGroundWhereAnEnemysHostStands: false,
    intoUnownedGroundWhereHisOwnHostStands: false,
    intoUnownedGroundWithNoHost: false,
    intoAnEnemysProvinceWhereANeutralHostStands: true,
    intoHisOwnLandWhereANeutralHostStands: false,
    intoAnAllysLandWhereANeutralHostStands: false,
    aLoneHeroMayRaiseNoCompaniesThere: true,
    norInAnEnemysProvince: true,
    butHeMayInHisOwnLand: false,
    andInAnAllys: false,
  });
});

test('a column that leads ships may not step from land to land; it may put to sea and land from it, and foot alone may march', () => {
  expect(
    {
      shipsFromPlainToForest: aColumnLeadingShipsMayNotStepFromLandToLand(true, 'plain', 'forest'),
      shipsFromPlainOutToSea: aColumnLeadingShipsMayNotStepFromLandToLand(true, 'plain', 'sea'),
      shipsFromTheSeaOntoAPlain: aColumnLeadingShipsMayNotStepFromLandToLand(true, 'sea', 'plain'),
      shipsFromSeaToSea: aColumnLeadingShipsMayNotStepFromLandToLand(true, 'sea', 'sea'),
      footFromPlainToForest: aColumnLeadingShipsMayNotStepFromLandToLand(false, 'plain', 'forest'),
    },
    'ships never cross land',
  ).toEqual({
    shipsFromPlainToForest: true,
    shipsFromPlainOutToSea: false,
    shipsFromTheSeaOntoAPlain: false,
    shipsFromSeaToSea: false,
    footFromPlainToForest: false,
  });
});

const army = (type: string, n: number) =>
  Array.from({ length: n }, (_, i) => ({ type, quality: 'Average', unitName: `${type} ${String(i + 1)}` }));

test('a column enters the sea only with ships enough or Part Sea, and land unless every company is a ship', () => {
  const fleet = { armies: army('Galleon Fleet', 2) };
  const shipsAndFoot = { armies: [...army('Galleon Fleet', 2), ...army('Heavy Infantry', 2)] };
  expect(
    {
      theSeaWithShipsForAll: canEnterTerrain(shipsAndFoot, 'sea', 'all'),
      theSeaWithShipsForTheShips: canEnterTerrain(fleet, 'sea', 'sea'),
      theSeaWithNoShips: canEnterTerrain({ armies: army('Heavy Infantry', 2) }, 'sea', 'land'),
      theSeaByPartSea: canEnterTerrain({ armies: army('Heavy Infantry', 2), _partSeaThisPhase: true }, 'sea', 'land'),
      aPlainByAFleetAlone: canEnterTerrain(fleet, 'plain', 'sea'),
      aPlainByShipsAndFoot: canEnterTerrain(shipsAndFoot, 'plain', 'sea'),
      aPlainByALoneHero: canEnterTerrain({ armies: [] }, 'plain', 'land'),
      aPlainByAHeroWithNoArmiesHeld: canEnterTerrain({ armies: null }, 'plain', 'land'),
    },
    'the ground a column may enter',
  ).toEqual({
    theSeaWithShipsForAll: true,
    theSeaWithShipsForTheShips: true,
    theSeaWithNoShips: false,
    theSeaByPartSea: true,
    aPlainByAFleetAlone: false,
    aPlainByShipsAndFoot: true,
    aPlainByALoneHero: true,
    aPlainByAHeroWithNoArmiesHeld: true,
  });
});
