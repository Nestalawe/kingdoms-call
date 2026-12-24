// The gold a computer realm forecasts for its next Early Winter, from its view, as its turn's report forecasts it for a
// player (buildTurnReport, src/views/turn-report.ts: the Tax Income box), each rule's figure asked of the collector's
// own runners (the economy's registry, B-06c, and the registries of the alignment abilities, the discoveries, the
// items and the minor titles). Like the report, it counts every lasting mark and leaves out this turn's own (Bless, an
// earthquake's no-tax, Sabotage), which hang on orders not yet given. The bots' ledger (botLedger, bots/strategy.ts)
// reads it (KD-433). The engine may not import the views, so the steps are written here again; a unit test holds them
// to the report's figures (tests/unit/a-computer-realms-purse-plans-what-the-turn-raises-and-early-winters-gold-and-
// wages.test.ts).
import type { PlayerView } from '../sight/what-each-realm-may-see-of-the-world.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import {
  doAlliesOfTheseAlignmentsExchangeGiftsOfFriendship,
  theGiftOfFriendshipInTheTurn,
} from '../rules-on-plain-values/a-good-realm-and-its-ally-exchange-gifts-of-friendship.ts';
import {
  doesARealmOfThisAlignmentTakeTheTributeOfFear,
  theTributeOfFearARealmTakes,
} from '../rules-on-plain-values/an-evil-realms-tribute-of-fear-from-the-provinces-under-its-terror.ts';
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
import { perkTier, theTitlePerksAreOn, theTrainedLevelAMasteryReads } from '../titles/perks.ts';
import { theGoldARealmsWokenRitualSitesPayIt } from '../rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts';
import { theHealersFeeAHeroEarns } from '../rules-on-plain-values/healers-fees-a-druidic-heros-gold-from-the-humanoid-province-he-ends-the-turn-in.ts';
import { capItemTaxGold, taxBonusCap, taxRecordsGold } from '../discoveries.ts';
import {
  doARealmsDiscoveriesAddToTheRealmsTax,
  whatARealmsDiscoveriesEarnInInterest,
} from '../rules/the-registry-of-discovery-effects.ts';
import { theTaxOfAProvinceOnConsecratedGround } from '../rules/the-registry-of-alignment-abilities.ts';
import {
  theGoldAHerosMasteriesAddBeyondTheTax,
  theGoldAHerosMinorTitlesAddBeyondTheTax,
  theTaxOfAProvinceFromTheRealmsWonder,
  theTaxOfAProvinceWhileAMarkLasts,
} from '../rules/the-registry-of-the-economys-rules.ts';
import { heHoldsAMinorTitleThatGivesHisRealmTheGold } from '../rules/the-registry-of-the-minor-titles-perks.ts';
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

/** The gold the realm's next Early Winter brings it, as its report's Tax Income box forecasts it: each province's tax
 *  after its lasting marks, the discoveries' and the Wonder's, the items', the interest, Taxation Records, Neutral's
 *  Markets, the minor titles', the Thief's, the gifts of friendship, the Tribute of Fear, the Grave Goods, the Healers'
 *  fees and the ritual sites' gold, less an Embargo's cut. */
export function theGoldARealmsNextEarlyWinterBringsAsItsReportForecastsIt(view: PlayerView): number {
  const player = view.me;
  const playerIndex = view.realm;
  if (player._eliminated) return 0;
  const theCap = taxBonusCap(view.books.baseTax);
  const theTurn = view.turn || 0;
  const provTaxIncome = (asItsGuardReadsIt(player.provinces) ?? []).reduce((s, pid, i) => {
    const pv = view.provinces[pid];
    if (!pv) return s;
    let t = Number(pv.tax) || 0;
    if (isConsecrated(player, pv.id)) t = theTaxOfAProvinceOnConsecratedGround({ theTax: t });
    t = theTaxOfAProvinceWhileAMarkLasts({
      theTax: t,
      itStillResentsItsEnslavement: theEnslavedProvinceStillPaysLess(pv, theTurn),
    });
    if (pv._earthquakeTax) t = Math.max(0, t - (pv._earthquakeTax || 0));
    t += Number(view.books.discoveryTaxGoldOfEachOfItsProvinces[i]);
    t = theTaxOfAProvinceFromTheRealmsWonder({
      theTax: t,
      itKeepsAGarrison: (pv.garrison ?? []).length > 0,
      theFreeCityCharterStands: () => view.books.wonderBlesses.Good,
    });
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
  const theRecords = doARealmsDiscoveriesAddToTheRealmsTax(player) ? taxRecordsGold(provTaxIncome, theCap) : 0;
  const theEmbargosCut = isARealmUnderAnEmbargo(player, theTurn) ? theTaxAnEmbargoCuts(provTaxIncome) : 0;
  const heHoldsIt = theMinorTitlesItsHeroesHold(view);
  const theTitlesGold = theGoldAHerosMinorTitlesAddBeyondTheTax({
    heHoldsATitleThatGivesIt: (theGold) => heHoldsAMinorTitleThatGivesHisRealmTheGold(theGold, heHoldsIt),
    theProvincesHisRealmHolds: () => view.books.provincesItHoldsByTheirRecord,
  }).reduce((s, [, g]) => s + g, 0);
  const theThiefsGold = itsHeroes.reduce(
    (s, c) => s + theGoldAHerosMasteriesAddBeyondTheTax({ heHoldsTheThiefNetwork: perkTier(c, 'thief') > 0 }),
    0,
  );
  const theGifts = view.realms.reduce((sum, r) => {
    if (r.index === playerIndex || r.eliminated || r.relation !== THE_STATES_TWO_REALMS_STAND_IN.allied) return sum;
    if (r.theFirstTurnOfItsAlliance == null) return sum;
    if (!doAlliesOfTheseAlignmentsExchangeGiftsOfFriendship(player.alignment, r.alignment)) return sum;
    return sum + theGiftOfFriendshipInTheTurn(view.turn, r.theFirstTurnOfItsAlliance);
  }, 0);
  const theTribute = !doesARealmOfThisAlignmentTakeTheTributeOfFear(player.alignment)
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
  const theGraveGoods = theGraveGoodsARealmTakes(
    playerIndex,
    player.alignment,
    view.provinces.map((pv) => ({ id: pv.id, owner: pv.seen.owned ? playerIndex : null })),
    (id) => !!view.provinces[id]?.blighted,
  ).theGold;
  const theHealersFees = itsHeroes.reduce((theFees, c) => {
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
  const theRitualSitesGold = theGoldARealmsWokenRitualSitesPayIt(
    view.provinces.map((pv) => ({ features: pv.features })),
    playerIndex,
  ).theGold;
  return (
    theRitualSitesGold +
    theHealersFees +
    theGifts +
    theTribute +
    theGraveGoods +
    provTaxIncome +
    theItemsGold.taxBonus +
    theItemsGold.perProvBonus +
    theInterest +
    neutralTradeGold(player, provTaxIncome) +
    theRecords +
    theTitlesGold +
    theThiefsGold -
    theEmbargosCut
  );
}
