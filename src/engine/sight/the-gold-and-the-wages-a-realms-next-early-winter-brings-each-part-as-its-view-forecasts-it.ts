// The gold and the wages of a realm's next Early Winter, each part, forecast from its view: the one sum the turn's report
// itemises for a player (buildTurnReport, src/views/turn-report.ts: the Tax Income box and the wages) and a computer
// realm's purse adds up (botLedger and botUpkeep, src/engine/bots/strategy.ts). Each rule's figure is asked of the
// collector's own runners (the economy's registry, and the registries of the alignment abilities, the discoveries, the
// items and the minor titles), so a part is written here once. It counts every lasting mark and leaves out the turn's own
// (Bless, an earthquake's no-tax, Sabotage, the war spoils of a battle not yet fought), which hang on orders not yet
// given. It lives beside the view it reads: the views and the bots may both import it, and it imports neither.
import type { WhatEachCappedEffectHasPaid } from '../rules/the-registry-of-content-effects.ts';
import type { Army } from '../../schemas/saved-game-state.ts';
import type { PlayerView } from './what-each-realm-may-see-of-the-world.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { isAHeroHeldCaptive } from '../rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
import {
  doAlliesOfTheseAlignmentsExchangeGiftsOfFriendship,
  theGiftOfFriendshipInTheTurn,
} from '../rules-on-plain-values/a-good-realm-and-its-ally-exchange-gifts-of-friendship.ts';
import {
  doesARealmOfThisAlignmentTakeTheTributeOfFear,
  theTributeOfFearARealmTakes,
} from '../rules-on-plain-values/an-evil-realms-tribute-of-fear-from-the-provinces-under-its-terror.ts';
import {
  aCompanyDrawsNoWage,
  aCompanyIsABeastADruidHalves,
  aLeadersBeastsPayHalfWages,
  doesTheWoodProvideForACompany,
  theWagesOfTheCompaniesTheHostLeaderSavesOn,
} from '../rules-on-plain-values/the-chance-a-practice-alone-raises-a-skill-and-the-price-and-wage-a-druid-or-a-host-leader-cuts.ts';
import { neutralTradeGold } from '../grand-design.ts';
import {
  isARealmUnderAnEmbargo,
  theTaxAnEmbargoCuts,
} from '../rules-on-plain-values/an-embargo-its-turns-its-cut-of-the-tax-and-the-price-of-a-beast.ts';
import {
  isConsecrated,
  theEnslavedProvinceStillPaysLess,
} from '../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { theGraveGoodsARealmTakes } from '../rules-on-plain-values/grave-goods-an-undead-realms-gold-from-the-blighted-land-it-holds.ts';
import { theTaxOfAProvinceOnBlightedLand } from '../rules-on-plain-values/blight-the-land-its-checks-and-the-tax-of-blighted-land.ts';
import { activeItems } from '../items/equipment.ts';
import { theTaxTheHeroesItemsAdd } from '../rules/the-registry-of-magic-item-effects.ts';
import {
  thePriceOfACompanyOfAType,
  theWageOfACompany,
} from '../rules-on-plain-values/the-price-of-a-company-of-a-type-and-the-wage-a-company-draws-before-its-cuts.ts';
import { perkTier, theDruidMasteryTierOf, theTitlePerksAreOn, theTrainedLevelAMasteryReads } from '../titles/perks.ts';
import { theGoldARealmsWokenRitualSitesPayIt } from '../rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts';
import { theHealersFeeAHeroEarns } from '../rules-on-plain-values/healers-fees-a-druidic-heros-gold-from-the-humanoid-province-he-ends-the-turn-in.ts';
import { capItemTaxGold, discHeroWage, discUpkeepWage, taxBonusCap, taxRecordsGold } from '../discoveries.ts';
import {
  doARealmsDiscoveriesAddToTheRealmsTax,
  whatARealmsDiscoveriesEarnInInterest,
} from '../rules/the-registry-of-discovery-effects.ts';
import {
  theTaxOfAProvinceOnConsecratedGround,
  theWageOfACompanyOnItsRealmsOwnGround,
} from '../rules/the-registry-of-alignment-abilities.ts';
import {
  theCompanyWagesUnderTheHostLeader,
  theGoldAHerosMasteriesAddBeyondTheTax,
  theGoldAHerosMinorTitlesAddBeyondTheTax,
  theTaxOfAProvinceFromTheRealmsWonder,
  theTaxOfAProvinceWhileAMarkLasts,
  theWageOfACompanyUnderItsLeader,
} from '../rules/the-registry-of-the-economys-rules.ts';
import {
  aHerosTitlesCutHisRealmsCompanyWages,
  heHoldsAMinorTitleThatGivesHisRealmTheGold,
} from '../rules/the-registry-of-the-minor-titles-perks.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';

/** Whether the realm's view shows a hero of its own holding the minor title, while the titles are public and their
 *  perks on (as the turn gives no holder otherwise). */
function theMinorTitlesItsHeroesHold(view: PlayerView): (theTitle: string) => boolean {
  if (!view.titles.public || !theTitlePerksAreOn()) return () => false;
  const theHolders = view.titles.minor ?? {};
  const itsHeroes = view.ownHeroes.filter((c) => c.player === view.realm && c.alive);
  return (theTitle) => {
    const h = theHolders[theTitle];
    return !!h && itsHeroes.some((c) => c.id === h.charId);
  };
}

/** The gold of a realm's next Early Winter, each part: what the Tax Income box itemises, and their sum. */
export interface TheGoldOfItsNextEarlyWinterEachPart {
  /** The bare tax of its provinces, before any bonus or penalty. */
  readonly rawTaxBase: number;
  /** Its provinces' tax after their lasting marks, their discoveries and the Wonder, before the flat bonuses. */
  readonly provTaxIncome: number;
  readonly consecG: number;
  readonly enslaveReduction: number;
  /** The provinces' discoveries' gold (Advanced Agriculture, Mining, Aqueducts and the creeds' own). */
  readonly theProvincesDiscoveriesGold: number;
  /** The Good Wonder's gold for its garrisoned provinces. */
  readonly sdGrand: number;
  /** The gold its heroes' items add, under the ceiling every tax-gold source shares, and what the ceiling cut. */
  readonly theItemsGold: ReturnType<typeof capItemTaxGold>;
  readonly theInterest: number;
  readonly theTaxationRecordsGold: number;
  readonly neutralTradeBonus: number;
  readonly embargoReduction: number;
  readonly cutpurseG: number;
  readonly championG: number;
  readonly castellanG: number;
  readonly thiefStipend: number;
  readonly giftsOfFriendshipG: number;
  readonly tributeOfFearG: number;
  readonly graveGoodsG: number;
  readonly healersFeesG: number;
  readonly ritualSitesG: number;
  /** All of it: what the realm's Early Winter brings. */
  readonly taxIncome: number;
}

/** The gold the realm's next Early Winter brings it, each part: each province's tax after its lasting marks, the
 *  discoveries' and the Wonder's, the items', the interest, Taxation Records, Neutral's Markets, the minor titles', the
 *  Thief's, the gifts of friendship, the Tribute of Fear, the Grave Goods, the Healers' fees and the ritual sites' gold,
 *  less an Embargo's cut. */
export function theGoldOfARealmsNextEarlyWinterEachPart(view: PlayerView): TheGoldOfItsNextEarlyWinterEachPart {
  const player = view.me;
  const playerIndex = view.realm;
  const theCap = taxBonusCap(view.books.baseTax);
  const theTurn = view.turn || 0;
  let rawTaxBase = 0,
    consecG = 0,
    enslaveReduction = 0,
    theProvincesDiscoveriesGold = 0,
    sdGrand = 0;
  // in the collector's order: each step's place and rounding are Early Winter's
  const provTaxIncome = (asItsGuardReadsIt(player.provinces) ?? []).reduce((s, pid, i) => {
    const pv = view.provinces[pid];
    if (!pv) return s;
    let t = Number(pv.tax) || 0;
    rawTaxBase += t;
    // holy ground stays holy until the province changes hands, so it belongs in the forecast
    if (isConsecrated(player, pv.id)) {
      const before = t;
      t = theTaxOfAProvinceOnConsecratedGround({ theTax: t });
      consecG += t - before;
    }
    const beforeTheMark = t;
    t = theTaxOfAProvinceWhileAMarkLasts({
      theTax: t,
      itStillResentsItsEnslavement: theEnslavedProvinceStillPaysLess(pv, theTurn),
    });
    enslaveReduction += beforeTheMark - t;
    const theDiscoveriesGold = Number(view.books.discoveryTaxGoldOfEachOfItsProvinces[i]);
    t += theDiscoveriesGold;
    theProvincesDiscoveriesGold += theDiscoveriesGold;
    const beforeTheWonder = t;
    t = theTaxOfAProvinceFromTheRealmsWonder({
      theTax: t,
      itKeepsAGarrison: (pv.garrison ?? []).length > 0,
      theFreeCityCharterStands: () => view.books.wonderBlesses.Good,
    });
    sdGrand += t - beforeTheWonder;
    // blighted land pays its row's tax, whatever would add to it (R-339)
    return s + theTaxOfAProvinceOnBlightedLand({ theTax: t, isItBlighted: !!pv.blighted });
  }, 0);
  const itsHeroes = view.ownHeroes.filter((c) => c.player === playerIndex && c.alive);
  const theHeroesItems = theTaxTheHeroesItemsAdd(itsHeroes.map((c) => activeItems(c)));
  const theItemsGold = capItemTaxGold(
    itsHeroes.reduce((s, c) => s + (c.taxBonus || 0), 0) + theHeroesItems.theGold,
    theHeroesItems.theGoldForEachProvince
      ? view.books.provincesItHoldsByTheirRecord * theHeroesItems.theGoldForEachProvince
      : 0,
    theCap,
  );
  const theInterest = whatARealmsDiscoveriesEarnInInterest(player, {
    theTreasury: player.gold || 0,
    theCeiling: theCap,
  });
  const theTaxationRecordsGold = doARealmsDiscoveriesAddToTheRealmsTax(player)
    ? taxRecordsGold(provTaxIncome, theCap)
    : 0;
  const embargoReduction = isARealmUnderAnEmbargo(player, theTurn) ? theTaxAnEmbargoCuts(provTaxIncome) : 0;
  const heHoldsIt = theMinorTitlesItsHeroesHold(view);
  const theTitlesGold = new Map(
    theGoldAHerosMinorTitlesAddBeyondTheTax({
      heHoldsATitleThatGivesIt: (theGold) => heHoldsAMinorTitleThatGivesHisRealmTheGold(theGold, heHoldsIt),
      theProvincesHisRealmHolds: () => view.books.provincesItHoldsByTheirRecord,
    }),
  );
  const cutpurseG = theTitlesGold.get('the-cutpurses-gold') ?? 0,
    championG = theTitlesGold.get('the-champion-of-the-peoples-gold') ?? 0,
    castellanG = theTitlesGold.get('the-castellans-gold') ?? 0;
  const thiefStipend = itsHeroes.reduce(
    (s, c) => s + theGoldAHerosMasteriesAddBeyondTheTax({ heHoldsTheThiefNetwork: perkTier(c, 'thief') > 0 }),
    0,
  );
  // (a realm that has fallen is given none of the next five)
  const giftsOfFriendshipG = player._eliminated
    ? 0
    : view.realms.reduce((sum, r) => {
        if (r.index === playerIndex || r.eliminated || r.relation !== THE_STATES_TWO_REALMS_STAND_IN.allied) return sum;
        if (r.theFirstTurnOfItsAlliance == null) return sum;
        if (!doAlliesOfTheseAlignmentsExchangeGiftsOfFriendship(player.alignment, r.alignment)) return sum;
        return sum + theGiftOfFriendshipInTheTurn(view.turn, r.theFirstTurnOfItsAlliance);
      }, 0);
  const tributeOfFearG =
    player._eliminated || !doesARealmOfThisAlignmentTakeTheTributeOfFear(player.alignment)
      ? 0
      : theTributeOfFearARealmTakes(
          playerIndex,
          view.provinces.map((pv) => ({
            id: pv.id,
            _terrorStacks: pv.terror?._terrorStacks,
            _terrorisedBy: pv.terror?._terrorisedBy,
            owner: pv.seen.owned ? playerIndex : null,
          })),
        ).theGold;
  const graveGoodsG = player._eliminated
    ? 0
    : theGraveGoodsARealmTakes(
        playerIndex,
        player.alignment,
        view.provinces.map((pv) => ({ id: pv.id, owner: pv.seen.owned ? playerIndex : null })),
        (id) => !!view.provinces[id]?.blighted,
      ).theGold;
  const healersFeesG = player._eliminated
    ? 0
    : itsHeroes.reduce((theFees, c) => {
        const pv = view.provinces[c.location];
        return (
          theFees +
          (pv
            ? theHealersFeeAHeroEarns(player.alignment, theTrainedLevelAMasteryReads(c, 'druid'), {
                terrain: pv.terrain,
                race: pv.race,
                isItConsecrated: !!pv.consecrated,
                isItUnderTerror: !!pv.terrorLingersWhereItsHeroStands,
                isItBlighted: !!pv.blighted,
              })
            : 0)
        );
      }, 0);
  const ritualSitesG = player._eliminated
    ? 0
    : theGoldARealmsWokenRitualSitesPayIt(
        view.provinces.map((pv) => ({ features: pv.features })),
        playerIndex,
      ).theGold;
  const neutralTradeBonus = neutralTradeGold(player, provTaxIncome);
  return {
    rawTaxBase,
    provTaxIncome,
    consecG,
    enslaveReduction,
    theProvincesDiscoveriesGold,
    sdGrand,
    theItemsGold,
    theInterest,
    theTaxationRecordsGold,
    neutralTradeBonus,
    embargoReduction,
    cutpurseG,
    championG,
    castellanG,
    thiefStipend,
    giftsOfFriendshipG,
    tributeOfFearG,
    graveGoodsG,
    healersFeesG,
    ritualSitesG,
    taxIncome:
      ritualSitesG +
      healersFeesG +
      giftsOfFriendshipG +
      tributeOfFearG +
      graveGoodsG +
      provTaxIncome +
      theItemsGold.taxBonus +
      theItemsGold.perProvBonus +
      theInterest +
      neutralTradeBonus +
      theTaxationRecordsGold +
      cutpurseG +
      championG +
      castellanG +
      thiefStipend -
      embargoReduction,
  };
}

/** The wages of a realm's next Early Winter, each part, and what the report's own rows read of how they were cut. */
export interface TheWagesOfItsNextEarlyWinterEachPart {
  /** Its companies' wages, after every cut (the Host-Leader's too). */
  readonly armyWages: number;
  /** Its heroes' wages, after the hero-wage discoveries. */
  readonly heroWages: number;
  /** What the Host-Leader saves, and what the hero-wage discoveries save. */
  readonly hostLeaderG: number;
  readonly heroWageDisc: number;
  /** Each company's wage after its own cuts, before the Host-Leader's (R-446). */
  readonly theWageEachPays: ReadonlyMap<Army, number>;
  /** The half golds Shield of the Realm carries past the companies on its own ground (R-472). */
  readonly theHalfGoldsCarried: number;
  /** What each upkeep and each hero-wage discovery has cut so far, under the ceiling they share. */
  readonly theUpkeepDiscoveriesSoFar: WhatEachCappedEffectHasPaid;
  readonly theHeroWageDiscoveriesSoFar: WhatEachCappedEffectHasPaid;
  readonly theCeiling: number;
}

/** The wages the realm's next Early Winter charges it for its companies and its heroes as they stand, each part: each company's wage after its leader's Druid half (or The Wood Provides), its realm's own ground
 *  (Shield of the Realm) and the upkeep discoveries, less the Host-Leader's cut; each hero's pay after the hero-wage
 *  discoveries (its king and a captive draw none). */
export function theWagesOfARealmsNextEarlyWinterEachPart(view: PlayerView): TheWagesOfItsNextEarlyWinterEachPart {
  const player = view.me;
  const playerIndex = view.realm;
  const theCap = taxBonusCap(view.books.baseTax);
  const itsHeroes = view.ownHeroes.filter((c) => c.player === playerIndex && c.alive);
  const itsGarrisons = view.books.unitsGarrisonedInTheProvincesItHolds;
  const theHalvedBeasts = new Set<Army>();
  itsHeroes.forEach((ch) => {
    const hisCompanies = asItsGuardReadsIt(ch.armies) ?? [];
    if (
      aLeadersBeastsPayHalfWages(
        theDruidMasteryTierOf(ch, player.alignment) > 0,
        () => view.books.wonderBlesses.Druidic,
      )
    )
      hisCompanies.forEach((a) => {
        if (aCompanyIsABeastADruidHalves(a.type)) theHalvedBeasts.add(a);
      });
    const theGroundHeStandsOn = view.provinces[ch.location]?.terrain;
    hisCompanies.forEach((a) => {
      if (doesTheWoodProvideForACompany(player.alignment, theGroundHeStandsOn, a.type)) theHalvedBeasts.add(a);
    });
  });
  const onItsOwnGround = new Set<Army>(itsGarrisons);
  let theHalfGoldsCarried = 0;
  const theUpkeepDiscoveriesSoFar: WhatEachCappedEffectHasPaid = new Map();
  const theWageEachPays = new Map<Army, number>();
  let armyWages = [...itsHeroes.flatMap((c) => asItsGuardReadsIt(c.armies) ?? []), ...itsGarrisons].reduce((s, a) => {
    if (aCompanyDrawsNoWage(a)) {
      theWageEachPays.set(a, 0);
      return s;
    }
    if (a._isSkeletal) {
      theWageEachPays.set(a, theWageOfACompany(a));
      return s + theWageOfACompany(a);
    }
    let w = theWageOfACompanyUnderItsLeader({
      theWage: thePriceOfACompanyOfAType(a.type),
      itIsABeastADruidHalves: theHalvedBeasts.has(a),
    });
    if (onItsOwnGround.has(a)) {
      const theCut = theWageOfACompanyOnItsRealmsOwnGround(player.alignment, { theWage: w, theHalfGoldsCarried });
      w = theCut.theWage;
      theHalfGoldsCarried = theCut.theHalfGoldsCarried;
    }
    w = discUpkeepWage(player, a, w, theUpkeepDiscoveriesSoFar, theCap);
    theWageEachPays.set(a, w);
    return s + w;
  }, 0);
  const heHoldsIt = theMinorTitlesItsHeroesHold(view);
  const theHostLeader = itsHeroes.find((c) =>
    aHerosTitlesCutHisRealmsCompanyWages(
      (theTitle) => heHoldsIt(theTitle) && view.titles.minor?.[theTitle]?.charId === c.id,
    ),
  );
  let hostLeaderG = 0;
  if (theHostLeader) {
    const theCut = theCompanyWagesUnderTheHostLeader({
      theCompanyWages: armyWages,
      theWagesOfTheCompaniesHeSavesOn: theWagesOfTheCompaniesTheHostLeaderSavesOn(
        asItsGuardReadsIt(theHostLeader.armies) ?? [],
        (a) => theWageEachPays.get(a) ?? 0,
      ),
    });
    hostLeaderG = theCut.theGoldSaved;
    armyWages = theCut.theWagesLeft;
  }
  const theHeroWageDiscoveriesSoFar: WhatEachCappedEffectHasPaid = new Map();
  let heroWageDisc = 0;
  const heroWages = itsHeroes
    .filter((c) => !c.isKing && !isAHeroHeldCaptive(c)) // a captive draws no wage (R-406)
    .reduce((s, h) => {
      const hisPay = h.pay || 0;
      const w = discHeroWage(player, h, hisPay, theHeroWageDiscoveriesSoFar, theCap);
      heroWageDisc += Math.max(0, hisPay - w);
      return s + w;
    }, 0);
  return {
    armyWages,
    heroWages,
    hostLeaderG,
    heroWageDisc,
    theWageEachPays,
    theHalfGoldsCarried,
    theUpkeepDiscoveriesSoFar,
    theHeroWageDiscoveriesSoFar,
    theCeiling: theCap,
  };
}
