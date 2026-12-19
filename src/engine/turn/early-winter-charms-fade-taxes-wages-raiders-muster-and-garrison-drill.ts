import { isAHeroHeldCaptive } from '../rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
import { kcRng } from '../rng.ts';
import { QUALITY_TIERS } from '../army-tables.ts';
import {
  thePriceOfACompanyOfAType,
  theWageOfACompany,
} from '../rules-on-plain-values/the-price-of-a-company-of-a-type-and-the-wage-a-company-draws-before-its-cuts.ts';
import { theCrusadesARealmPaysForAtEarlyWinter } from './early-winter-a-divine-realms-crusades-paid-or-ended.ts';
import type { ArmyInABattle, HeroInABattle, ProvinceInABattle } from '../army-tables.ts';
import { CARRIER_TYPES } from '../rules-on-plain-values/units-that-fly-sail-or-can-be-carried-through-the-air.ts';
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
  isBlighted,
  isConsecrated,
  provinceConsecrated,
  terrorLingersOnAProvince,
  theEnslavedProvinceStillPaysLess,
} from '../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { theTaxOfAProvinceOnBlightedLand } from '../rules-on-plain-values/blight-the-land-its-checks-and-the-tax-of-blighted-land.ts';
import { activeItems } from '../items/equipment.ts';
import { GARRISON_DRILL_LEVEL, UNIT_DRILL_BASE, humanXPMult } from '../units/drill-and-spoils.ts';
import { armyUnitName } from '../dice-and-army-names.ts';
import { perkTier, theDruidMasteryTierOf, theTrainedLevelAMasteryReads } from '../titles/perks.ts';
import { noteServedRealm } from '../heroes/charms-and-neutrals.ts';
import {
  capItemTaxGold,
  discHeroWage,
  discTaxAdd,
  discUpkeepWage,
  theWonderServesTheRealm,
  realmBaseTax,
  taxBonusCap,
  taxRecordsGold,
} from '../discoveries.ts';
import { charMinor } from '../titles/title-holders-and-battle-merit.ts';
import { isOpenSea, seaLiftShortfall, settleStrandedAtSea } from '../units/sea-lift-stranding-and-retreats.ts';
import { setMovePool } from '../units/movement-pools.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from './events-and-their-audiences.ts';
import { theUnitsAProvinceRaisesAtTheTurnsEnd } from '../rules/the-registry-of-content-effects.ts';
import { theTaxTheHeroesItemsAdd } from '../rules/the-registry-of-magic-item-effects.ts';
import {
  doesACompanyTakeItsRealmsSpoilsOfABattleWonAttacking,
  doesARealmsRaceTakeTheSpoilsOfABattleWonAttacking,
} from '../rules/the-registry-of-the-race-gifts.ts';
import {
  aHerosTitlesCutHisRealmsCompanyWages,
  heHoldsAMinorTitleThatGivesHisRealmTheGold,
} from '../rules/the-registry-of-the-minor-titles-perks.ts';
import {
  doARealmsDiscoveriesAddToTheRealmsTax,
  whatARealmsDiscoveriesEarnInInterest,
} from '../rules/the-registry-of-discovery-effects.ts';
import {
  doesARealmsAlignmentKeepItsUnpaidHeroesFromDeserting,
  theTaxOfAProvinceOnConsecratedGround,
  theWageOfACompanyOnItsRealmsOwnGround,
} from '../rules/the-registry-of-alignment-abilities.ts';
import {
  aCompanyIsSparedDisbandingUnpaid,
  anUnpaidHeroDeserts,
  theCompanyWagesUnderTheHostLeader,
  theGoldAHerosMasteriesAddBeyondTheTax,
  theGoldAHerosMinorTitlesAddBeyondTheTax,
  theTaxOfAProvinceFromTheRealmsWonder,
  theTaxOfAProvinceThisTurn,
  theTaxOfAProvinceWhileAMarkLasts,
  theOrderOfTwoCompaniesInTheLineToDisbandUnpaid,
  theRanksOfACompanyInTheLineToDisbandUnpaid,
  theWageOfACompanyThisTurn,
  theWageOfACompanyUnderItsLeader,
  type AMinorTitlesGoldBeyondTheTax,
} from '../rules/the-registry-of-the-economys-rules.ts';
import { areAllied } from '../realms/relations-and-captures.ts';
import { relKeyOf } from '../rules-on-plain-values/how-two-realms-stand-the-key-of-the-pair-and-the-state-its-entry-holds.ts';
import {
  doAlliesOfTheseAlignmentsExchangeGiftsOfFriendship,
  theGiftOfFriendshipInTheTurn,
} from '../rules-on-plain-values/a-good-realm-and-its-ally-exchange-gifts-of-friendship.ts';
import {
  doesARealmOfThisAlignmentTakeTheTributeOfFear,
  theTributeAHolderPays,
  theTributeOfFearARealmTakes,
} from '../rules-on-plain-values/an-evil-realms-tribute-of-fear-from-the-provinces-under-its-terror.ts';
import { theGoldARealmsWokenRitualSitesPayIt } from '../rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts';
import { theHealersFeeAHeroEarns } from '../rules-on-plain-values/healers-fees-a-druidic-heros-gold-from-the-humanoid-province-he-ends-the-turn-in.ts';
import { theGraveGoodsARealmTakes } from '../rules-on-plain-values/grave-goods-an-undead-realms-gold-from-the-blighted-land-it-holds.ts';
import type { TurnContext } from './context.ts';
import type { AGarrisonCompanyDrilledAGrade, ATitlesPerkOfGold } from './the-facts-early-winters-lines-record.ts';
import type { Character, Realm } from '../../schemas/saved-game-state.ts';

// ── EARLY WINTER (plan P1-08k2: a stage taken out of resolveTurn's phase loop) ─────────────────────────────────────
// After the four stages of the turn's last phase (Early Winter), the realms settle their accounts, in this order:
//   1. a hero whose command an enemy Charm seized returns to his own lord, before anyone pays him;
//   2. taxes: each realm's treasury is told, then each province's tax with its spells and discoveries, item and title
//      gold, interest, Taxation Records, neutral trade and the Thief network are collected; then the Tribute of Fear
//      and Grave Goods (B-09h);
//   3. wages: every company (in the field or in garrison) and every hero but the king is paid, after the discounts
//      (war-spoils, Druid, discoveries, the Host-Leader); a realm that can't pay loses its rawest companies first (the
//      dead last, ships carrying troops at sea kept), then heroes may desert;
//   4. a province raises a unit (the rule registry's turnEnd): Raiders' Muster, an orcish province that saw an orc
//      victory this turn gains a Goblin Horde;
//   5. garrison drill: an unled garrison company may rise one grade; then any column left at sea without hulls enough
//      is settled.
// It takes the turn's context (src/engine/turn/context.ts) and nothing else: it reads none of the loop's values (the
// phase, the intents, where each hero stood). Each line is a fact (since P1-12d16: the-facts-early-winters-lines-
// record.ts), its words written in the views. The body keeps the loop's indent (plan P1-08's Decisions).
//
// Its types (plan P1-10b7): a list the body guards (`|| []`, `hc &&`) is typed as wide as the guard, so each guard
// stays (plan P1-10b's Decision 3), though a state the turn hands always holds it; a list it reads unguarded keeps the
// saved state's type. A GameState passes for each.
/** The state as Early Winter reads it. The world's provinces are read both ways (provincesOrNone, below). */
interface TheStateAsEarlyWinterReadsIt {
  readonly turn: number;
  // the first allied turn of each pair allied now (R-278), guarded: a staged world may hold none
  readonly theTurnEachAllianceBegan?: Readonly<Partial<Record<string, number>>> | null;
  readonly characters?: readonly Character[] | null;
  readonly players: readonly ARealmAsEarlyWinterReadsIt[];
  // the map's size: discTaxAdd reads it (a coastal province's discovery)
  // (and the provinces blighted for good: their tax, R-339)
  readonly world: {
    readonly cols: number;
    readonly rows: number;
    readonly provinces: readonly ProvinceInABattle[];
    readonly blightedProvIds?: number[] | undefined;
  };
}
/** A realm as Early Winter reads it: its provinces and heroes guarded. */
type ARealmAsEarlyWinterReadsIt = Omit<Realm, 'provinces' | 'heroes'> & {
  provinces?: readonly number[] | null;
  heroes?: number[] | null;
};
/** A hero where Early Winter guards his list of companies. */
type AHeroAsEarlyWinterReadsHisArmies = Omit<Character, 'armies'> & {
  readonly armies?: readonly ArmyInABattle[] | null;
};
/** A province where Early Winter guards its garrison. */
type AProvinceAsEarlyWinterReadsItsGarrison = Omit<ProvinceInABattle, 'garrisonArmies'> & {
  garrisonArmies?: ArmyInABattle[] | null;
};

/** The perk each minor title's gold is noted by on the tax line, from the gold it gave. */
const THE_PERK_EACH_MINOR_TITLES_GOLD_IS_NOTED_BY = {
  'the-cutpurses-gold': () => ({ kind: "the Cutpurse's two gold" }),
  'the-champion-of-the-peoples-gold': () => ({ kind: "the Champion of the People's two gold" }),
  'the-castellans-gold': (gold) => ({ kind: "the Castellan's gold for every five provinces", gold }),
} satisfies Record<AMinorTitlesGoldBeyondTheTax, (gold: number) => ATitlesPerkOfGold>;

export function earlyWinterCharmsFadeTaxesWagesRaidersMusterAndGarrisonDrill(turnContext: TurnContext) {
  const { G }: { readonly G: TheStateAsEarlyWinterReadsIt } = turnContext;
  // The world's provinces where the body guards the list (`|| []`); where it reads them unguarded (by a province's id
  // or a hero's location), G.world.provinces as it is.
  const provincesOrNone = () => {
    const theWorldAsGuarded: { readonly provinces?: readonly ProvinceInABattle[] | null } = G.world;
    return theWorldAsGuarded.provinces ?? [];
  };
  // ── Charm revert ── A hero whose command was seized by an enemy Charm returns to their own
  // lord as the season turns. This happens BEFORE tax and wages so the original owner (not the
  // charmer) pays their upkeep, per the spell's terms. Order/battle control has already run for
  // the turn.
  (G.characters ?? []).forEach((hc: HeroInABattle | null | undefined) => {
    if (hc?._charmTempControl && hc._charmOriginalPlayer != null) {
      const back = hc._charmOriginalPlayer;
      if (hc.player !== back) {
        hc.player = back;
        if (typeof setMovePool === 'function') setMovePool(turnContext, hc);
      }
      delete hc._charmTempControl;
      delete hc._charmControlFrom;
      delete hc._charmedByPlayer;
      delete hc._charmedForPhase;
      delete hc._charmOriginalPlayer;
      if (hc.alive)
        emit(turnContext, {
          type: 'system',
          fact: { kind: "a hero's enchantment fades and he returns to his own lord", heroName: hc.name },
          audience: { actor: back, realms: [back] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
    }
  });

  // ── SAGE DISCOVERIES ────
  // 40 discoveries organised by category. effect: {type,...params} — applied at turn resolution time

  // Tax collection (before wages)
  emit(turnContext, {
    type: 'system',
    fact: { kind: 'the tax collection begins' },
    audience: {},
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
  });
  G.players.forEach((p) => {
    const pi = p.id;
    // open the Realm Events economy block with the treasury balance the realm carries INTO tax
    // collection (p.gold before any income is added), so the player sees their starting gold
    // above the tax/wages lines that follow.
    if (
      (p.provinces ?? []).length > 0 ||
      (G.characters ?? []).some((c) => c.player === p.id && c.alive) ||
      (p.gold || 0) > 0
    ) {
      emit(turnContext, {
        type: 'system',
        fact: { kind: "a realm's treasury before the taxes", realmName: p.name, gold: p.gold || 0 },
        audience: { actor: p.id, realms: [p.id] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
    }
    const _taxAcc = new Map<unknown, number>(); // capped `tax` discoveries: gold paid so far this collection
    const _baseTax = realmBaseTax(G, pi),
      _taxCap = taxBonusCap(_baseTax); // 5%-of-base ceiling (Toby 2026-09-24)
    let _consecBonus = 0; // DIVINE — Consecrate: track Tithes' +30% holy-ground uplift so the player can SEE it itemised
    const income = (p.provinces ?? []).reduce((s, id) => {
      const pv: AProvinceAsEarlyWinterReadsItsGarrison | undefined = G.world.provinces[id];
      if (!pv) return s;
      let t = pv.tax || 0;
      // this turn's marks: an Earthquake's or a SPY L7 Sabotage's nothing, Bless Province's +60% (or +100% from a
      // Divine king) (the economy's registry's since B-06c: "turnEnd: a province's tax this turn")
      t = theTaxOfAProvinceThisTurn({ theTax: t, theTurn: G.turn, theProvince: pv });
      if (isConsecrated(p, pv.id)) {
        const _cb = t;
        t = theTaxOfAProvinceOnConsecratedGround({ theTax: t });
        _consecBonus += t - _cb;
      } // DIVINE — Consecrate: hallowed ground prospers (Tithes, +30%: R-289)
      // EVIL — Enslave: resentment (−1 tax while it lasts) (the economy's registry's since B-06c: "turnEnd: a province's
      // tax while a mark lasts")
      t = theTaxOfAProvinceWhileAMarkLasts({
        theTax: t,
        itStillResentsItsEnslavement: theEnslavedProvinceStillPaysLess(pv, G.turn),
      });
      if (pv._earthquakeTax) t = Math.max(0, t - (pv._earthquakeTax || 0));
      // every province-tax discovery (sd11 / sd15 / sd18 and the heritage & creed ones), capped
      // per discovery — see discTaxAdd. Keep in step with buildTurnReport.
      t += discTaxAdd(p, pv, G, pi, _taxAcc, _taxCap);
      // GRAND DESIGN — Good (Free City Charter): +2 tax on every province you hold with a
      // garrison. (the economy's registry's since B-06c: "turnEnd: a province's tax from the realm's Wonder")
      t = theTaxOfAProvinceFromTheRealmsWonder({
        theTax: t,
        itKeepsAGarrison: (pv.garrisonArmies ?? []).length > 0,
        theFreeCityCharterStands: () => theWonderServesTheRealm(turnContext, pi, 'free-city-charter'),
      });
      // blighted land pays its holder the row's tax, whatever would add to it (B-09h, R-339)
      t = theTaxOfAProvinceOnBlightedLand({ theTax: t, isItBlighted: isBlighted(G.world, pv.id) });
      return s + t;
    }, 0);
    const pChars = (G.characters ?? []).filter((c) => c.player === p.id && c.alive);
    // Ring of Wealth & co (flat) and Merchant's Ledger (+1g per province owned, if any hero
    // carries one) pay tax gold — together they are capped at 5% of the realm's base tax income.
    // (Which items pay, and how much: the items' registry, plan P1-19o.)
    const theHeroesItems = theTaxTheHeroesItemsAdd(pChars.map((c) => activeItems(c)));
    const _taxBonusRaw = pChars.reduce((s, c) => s + (c.taxBonus || 0), 0) + theHeroesItems.theGold;
    const _perProvRaw = theHeroesItems.theGoldForEachProvince
      ? provincesOrNone().filter((pv) => pv.owner === p.id).length * theHeroesItems.theGoldForEachProvince
      : 0;
    const _itemTax = capItemTaxGold(_taxBonusRaw, _perProvRaw, _taxCap);
    const taxBonus = _itemTax.taxBonus,
      perProvBonus = _itemTax.perProvBonus;
    // interest discoveries (the discoveries' registry's since plan P1-19ag: "turnEnd: a realm's discoveries earn
    // interest")
    const interestBonus = whatARealmsDiscoveriesEarnInInterest(G.players[pi], {
      theTreasury: p.gold || 0,
      theCeiling: _taxCap,
    });
    // Neutral's Markets: +20% of province income, rounded down.
    // (10 -> floor(1.9999...) = 1 instead of 2). Keep in step with neutralTradeGold / the report builder.
    // sd14 Taxation Records: +10% of province income, rounded down. Integer maths for the same
    // reason neutralTradeGold uses it — floor(income*0.10) drifts a gold on float-unfriendly
    // totals.
    // (whether the realm holds it: the discoveries' registry's since plan P1-19ag, "turnEnd: a realm's discoveries add to
    // the realm's tax")
    const taxRecordsBonus = doARealmsDiscoveriesAddToTheRealmsTax(G.players[pi]) ? taxRecordsGold(income, _taxCap) : 0;
    const neutralTradeBonus = neutralTradeGold(p, income);
    // B-09k item 9 (Embargo, R-391): a fifth of the same province income, rounded down, while an Embargo holds the realm
    const theEmbargosCut = isARealmUnderAnEmbargo(p, G.turn) ? theTaxAnEmbargoCuts(income) : 0;
    // ── MINOR-TITLE PERKS (economy) ── Cutpurse / Champion of the People +2g, Castellan +1g
    // per 5 provinces.
    // (The nine Imperial Titles carry NO economic perk — their per-turn benefit is an intel line at end of turn.)
    // (each perk that adds gold is noted on the tax line: its fact holds them, in the order the heroes hold them)
    // (how much each gives: the economy's registry's since B-06c, "turnEnd: a realm's gold beyond its tax from a hero's
    // minor title"; which title gives it: the minor titles' registry's since B-06m, "turnEnd: a hero's titles give his
    // realm gold beyond its tax"; whether he holds it, as before)
    let titlePerkGold = 0;
    const titlePerks: ATitlesPerkOfGold[] = [];
    pChars.forEach((pc) => {
      theGoldAHerosMinorTitlesAddBeyondTheTax({
        heHoldsATitleThatGivesIt: (theGold) =>
          heHoldsAMinorTitleThatGivesHisRealmTheGold(theGold, (theTitle) => charMinor(turnContext, pc, theTitle)),
        theProvincesHisRealmHolds: () => provincesOrNone().filter((pv) => pv.owner === pi).length,
      }).forEach(([theTitlesGold, theGold]) => {
        titlePerkGold += theGold;
        titlePerks.push(THE_PERK_EACH_MINOR_TITLES_GOLD_IS_NOTED_BY[theTitlesGold](theGold));
      });
    });
    // THIEF L6: +5g income per Thief-6 character. Pay it here. (the economy's registry's since B-06c: "turnEnd: a
    // realm's gold beyond its tax from a hero's mastery")
    const thiefStipend = pChars.reduce(
      (sm, ch) => sm + theGoldAHerosMasteriesAddBeyondTheTax({ heHoldsTheThiefNetwork: perkTier(ch, 'thief') > 0 }),
      0,
    );
    // every gold collected: the taxes and the other income, before wages (a crusade's price is a share of it, R-287)
    const theCollected =
      income +
      taxBonus +
      perProvBonus +
      interestBonus +
      neutralTradeBonus +
      taxRecordsBonus +
      titlePerkGold +
      thiefStipend -
      theEmbargosCut;
    p.gold = (p.gold || 0) + theCollected;
    // told whenever any gold is collected or cut (interest or an item's flat tax with no province to tax, too)
    if (theCollected !== 0 || theEmbargosCut > 0)
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: 'a realm collects its taxes',
          realmName: p.name,
          collected: theCollected,
          taxationRecords: taxRecordsBonus,
          merchantsLedger: perProvBonus,
          neutralTrade: neutralTradeBonus,
          embargo: theEmbargosCut,
          guildsInterest: interestBonus,
          consecratedGround: _consecBonus,
          titlePerks,
          thiefNetwork: thiefStipend,
        },
        audience: { actor: p.id, realms: [p.id] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
    // B-09d (R-286, R-287): the collection kept, and each of a Divine realm's crusades paid for or ended
    theCrusadesARealmPaysForAtEarlyWinter(turnContext, p, theCollected);
    // R-278 (B-09c2 item 12): gifts of friendship, from each ally of an alliance with a Good realm, from the alliance's
    // first allied turn on (its record, kept by diplomacy), neither realm eliminated
    const theFirstAlliedTurns: Readonly<Partial<Record<string, number>>> = G.theTurnEachAllianceBegan ?? {};
    G.players.forEach((q) => {
      if (q.id === pi || p._eliminated || q._eliminated || !areAllied(turnContext, pi, q.id)) return;
      if (!doAlliesOfTheseAlignmentsExchangeGiftsOfFriendship(p.alignment, q.alignment)) return;
      const theFirstAlliedTurn = theFirstAlliedTurns[relKeyOf(pi, q.id)];
      if (theFirstAlliedTurn == null) return;
      const theGift = theGiftOfFriendshipInTheTurn(G.turn, theFirstAlliedTurn);
      if (theGift <= 0) return;
      p.gold = (p.gold || 0) + theGift;
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: "a realm receives its ally's gifts of friendship",
          realmName: p.name,
          allyName: q.name || null,
          gold: theGift,
        },
        audience: { actor: p.id, realms: [p.id] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
    });
  });
  // B-09f (R-315): the Tribute of Fear, once every realm has collected its taxes: each province an Evil realm's Terror
  // grips that it doesn't hold pays it; its holder pays from its treasury, never below 0, and the Evil realm gains it
  // all the same; a province no realm holds pays from nowhere
  G.players.forEach((p) => {
    if (p._eliminated || !doesARealmOfThisAlignmentTakeTheTributeOfFear(p.alignment)) return;
    const theTribute = theTributeOfFearARealmTakes(p.id, provincesOrNone());
    if (theTribute.theProvincesThatPay === 0) return;
    p.gold = (p.gold || 0) + theTribute.theGold;
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'a realm takes its tribute of fear',
        realmName: p.name,
        provinces: theTribute.theProvincesThatPay,
        gold: theTribute.theGold,
      },
      audience: { actor: p.id, realms: [p.id] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    theTribute.whatEachHolderOwes.forEach((owed) => {
      const q = G.players[owed.theHolder];
      if (!q) return;
      const thePaid = theTributeAHolderPays(owed.theGold, q.gold || 0);
      q.gold = (q.gold || 0) - thePaid;
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: 'a realm pays a tribute of fear',
          realmName: q.name,
          evilRealmName: p.name,
          provinces: owed.theProvinces,
          // R-316: the holder is told which of its provinces lie under the Terror
          provinceNames: owed.theProvinceIds.map((id) => G.world.provinces[id]?.name ?? ''),
          gold: thePaid,
        },
        audience: { actor: q.id, realms: [q.id] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
    });
  });
  // B-09h item 6: Grave Goods, once every realm has collected its taxes: each blighted province an Undead realm holds
  // pays it the row's gold, beside the province's tax
  G.players.forEach((p) => {
    if (p._eliminated) return;
    const theGoods = theGraveGoodsARealmTakes(p.id, p.alignment, provincesOrNone(), (id) => isBlighted(G.world, id));
    if (theGoods.theProvinces === 0) return;
    p.gold = (p.gold || 0) + theGoods.theGold;
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'a realm takes its grave goods',
        realmName: p.name,
        provinces: theGoods.theProvinces,
        gold: theGoods.theGold,
      },
      audience: { actor: p.id, realms: [p.id] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  });
  // B-09i item 8: Healers' fees, beside Grave Goods: each hero of a Druidic realm in a humanoid province, whoever holds
  // it, earns his realm half his Druid as it counts, rounded up; none where the ground is consecrated, under Terror or
  // blighted
  G.players.forEach((p) => {
    if (p._eliminated) return;
    (G.characters ?? [])
      .filter((c) => c.player === p.id && c.alive)
      .forEach((c) => {
        const prov = provincesOrNone()[c.location];
        if (!prov) return;
        const theFee = theHealersFeeAHeroEarns(p.alignment, theTrainedLevelAMasteryReads(c, 'druid'), {
          terrain: prov.terrain,
          race: prov.race,
          isItConsecrated: provinceConsecrated(G, prov),
          isItUnderTerror: terrorLingersOnAProvince(prov),
          isItBlighted: isBlighted(G.world, prov.id),
        });
        if (theFee <= 0) return;
        p.gold = (p.gold || 0) + theFee;
        emit(turnContext, {
          type: 'system',
          fact: { kind: "a hero's healing earns a fee", heroName: c.name, provinceName: prov.name, gold: theFee },
          audience: { actor: p.id, realms: [p.id] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
      });
  });
  // B-09j item 2 (R-369): the woken ritual sites sacred to a realm pay it, every turn with the taxes, wherever they are
  // and whoever holds them
  G.players.forEach((p) => {
    if (p._eliminated) return;
    const thePay = theGoldARealmsWokenRitualSitesPayIt(provincesOrNone(), p.id);
    if (thePay.theGold <= 0) return;
    p.gold = (p.gold || 0) + thePay.theGold;
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: "a realm's woken ritual sites pay it",
        realmName: p.name,
        sites: thePay.theSites,
        gold: thePay.theGold,
      },
      audience: { actor: p.id, realms: [p.id] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  });
  emit(turnContext, {
    type: 'system',
    fact: { kind: 'the wages are reckoned' },
    audience: {},
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
  });
  G.players.forEach((p) => {
    const pi = p.id;
    // the same 5%-of-base-income ceiling the tax collection above uses: `upkeep`, `heroWage` and
    // `heroWageCap` discoveries are each capped at it per turn (2026-09-26, Toby). Recomputed
    // here because the collection loop is a separate pass with its own scope.
    const _taxCap = taxBonusCap(realmBaseTax(G, pi));
    const playerChars = (G.characters ?? []).filter((c) => c.player === p.id && c.alive);
    // Army wages — every carried army costs its recruitment cost per turn
    const allArmies = playerChars.flatMap((c: AHeroAsEarlyWinterReadsHisArmies) => c.armies ?? []);
    // Also count garrison armies left in provinces
    const garrisonArmies = provincesOrNone()
      .filter((pv) => pv.owner === p.id)
      .flatMap((pv: AProvinceAsEarlyWinterReadsItsGarrison) => pv.garrisonArmies ?? []);
    const allKingdomArmies = [...allArmies, ...garrisonArmies];
    // temporary summons (elementals) are a spell effect that dissolves at turn end — they draw
    // no wage and are never disbanded for non-payment (see the disband loop below). ORC
    // WAR-SPOILS — an Orcish unit of an Orcish realm that won a battle as part of an attacking
    // force THIS turn pays only half upkeep for this turn (min 1g).
    const _orcKingdom = doesARealmsRaceTakeTheSpoilsOfABattleWonAttacking(p.race);
    // DRUID L6 — creatures/monsters led by a Druid-6 character (as a mastery reads it: R-356) pay half wages. A Set
    // of the actual army objects (identity), since the wage sum flattens away the leader
    // association.
    const _druidHalfWage = new Set<ArmyInABattle>();
    playerChars.forEach((ch: AHeroAsEarlyWinterReadsHisArmies) => {
      if (
        aLeadersBeastsPayHalfWages(theDruidMasteryTierOf(ch, p.alignment) > 0, () =>
          theWonderServesTheRealm(turnContext, p.id, 'world-tree-grove'),
        )
      )
        (ch.armies ?? []).forEach((a) => {
          if (aCompanyIsABeastADruidHalves(a.type)) _druidHalfWage.add(a);
        });
      // THE WOOD PROVIDES (B-09i, R-358): a Druidic host's Creatures in forest or jungle; one half at most (R-359): the
      // Set holds each company once, whichever halves it
      const theGroundHeStandsOn = provincesOrNone()[ch.location]?.terrain;
      (ch.armies ?? []).forEach((a) => {
        if (doesTheWoodProvideForACompany(p.alignment, theGroundHeStandsOn, a.type)) _druidHalfWage.add(a);
      });
    }); // + GRAND DESIGN Druidic
    // SHIELD OF THE REALM (B-09b) — every company standing in a province its realm owns, led by a hero there or not
    // (the garrisons above, and each hero's companies where he stands on its land), draws the cut its realm's alignment
    // gives (the alignment abilities' registry's runner: a Good realm's companies there pay half, the half golds
    // carried from company to company as the war-spoils' are). Built as a Set of the army objects, as the Druid's is.
    const _onItsOwnGround = new Set<ArmyInABattle>(garrisonArmies);
    playerChars.forEach((ch: AHeroAsEarlyWinterReadsHisArmies) => {
      if (provincesOrNone()[ch.location]?.owner === p.id)
        (ch.armies ?? []).forEach((a) => {
          _onItsOwnGround.add(a);
        });
    });
    let _shieldFrac = 0;
    let _shieldG = 0;
    const _upkAcc = new Map<unknown, number>();
    let _discUpkeepG = 0;
    let _orcSpoilsG = 0; // 2026-09-10 item 3: itemised so the report can explain the one-off discount
    // 2026-09-27 (Toby items 8 & 9): ORC WAR-SPOILS WAS NOT PAYING 50%.
    // The discount was `Math.max(1, Math.round(w*0.5))` PER UNIT, and every odd wage rounds the
    // wrong way: a 3g unit halved to 2g, not 1.5g. A host of four 3g units and one 4g unit —
    // 16g of wages — therefore saved 6g where the rule promises 8g, which is exactly the
    // shortfall reported. Rounding each unit DOWN instead would overshoot the other way (10g off
    // the same host). The halving now carries its remainder from unit to unit: each qualifying
    // unit pays floor(w/2), and the accumulated half-golds are paid by rounding the next unit up
    // as soon as a whole gold has built up. Across the qualifying units the total is exactly half
    // (or half rounded to the nearest gold), which is what "half upkeep" has always meant.
    // The 1g floor still applies per unit, so a 1g unit is never free.
    // The halving is the economy's registry's since B-06d ("turnEnd: a company's wage this turn"): the realm's carry
    // is handed to each company in turn, the heroes' companies first, then the garrisons, and back.
    let _orcFrac = 0;
    // the wage each company pays after its cuts, which the Host-Leader's cut reads (R-172: he cuts none below 1g)
    const _theWageEachPays = new Map<ArmyInABattle, number>();
    let armyWages = allKingdomArmies.reduce((s, a: ArmyInABattle) => {
      // Wild Hunt: the bound beasts answer the old gods, not a paymaster. They draw NO wage for
      // the two turns they serve, and are never disbanded for non-payment (see the loop below).
      // (A summons draws none either: both are aCompanyDrawsNoWage.)
      if (aCompanyDrawsNoWage(a)) return s;
      if (a._isSkeletal) {
        _theWageEachPays.set(a, theWageOfACompany(a));
        return s + theWageOfACompany(a);
      }
      let w = thePriceOfACompanyOfAType(a.type);
      {
        const _w0 = w;
        const theWageThisTurn = theWageOfACompanyThisTurn({
          theWage: w,
          itTookTheWarSpoilsThisTurn:
            _orcKingdom &&
            doesACompanyTakeItsRealmsSpoilsOfABattleWonAttacking(p.race, { theCompanysRace: a.race }) &&
            a._orcAtkWinTurn === G.turn,
          theHalfGoldsCarried: _orcFrac,
        });
        w = theWageThisTurn.theWage;
        _orcFrac = theWageThisTurn.theHalfGoldsCarried;
        _orcSpoilsG += _w0 - w;
      } // ORC WAR-SPOILS
      w = theWageOfACompanyUnderItsLeader({ theWage: w, itIsABeastADruidHalves: _druidHalfWage.has(a) }); // DRUID L6
      if (_onItsOwnGround.has(a)) {
        const _w0 = w;
        const theCut = theWageOfACompanyOnItsRealmsOwnGround(p.alignment, {
          theWage: w,
          theHalfGoldsCarried: _shieldFrac,
        });
        w = theCut.theWage;
        _shieldFrac = theCut.theHalfGoldsCarried;
        _shieldG += _w0 - w;
      } // SHIELD OF THE REALM
      {
        const _w0 = w;
        w = discUpkeepWage(p, a, w, _upkAcc, _taxCap);
        _discUpkeepG += _w0 - w;
      } // `upkeep` discoveries
      _theWageEachPays.set(a, w);
      return s + w;
    }, 0);
    // MINOR TITLE — The Host-Leader: this realm's greatest general pays 1g less per unit he
    // leads (min 1/unit, R-172), after each company's other cuts.
    // (which title cuts them: the minor titles' registry's since B-06m, "turnEnd: a hero's titles cut his realm's company
    // wages"; whether he holds it, as before)
    let _hostLeaderG = 0;
    {
      const hl: AHeroAsEarlyWinterReadsHisArmies | undefined = playerChars.find((c) =>
        aHerosTitlesCutHisRealmsCompanyWages((theTitle) => charMinor(turnContext, c, theTitle)),
      );
      if (hl) {
        const led = theWagesOfTheCompaniesTheHostLeaderSavesOn(hl.armies ?? [], (a) => _theWageEachPays.get(a) ?? 0);
        const theCut = theCompanyWagesUnderTheHostLeader({
          theCompanyWages: armyWages,
          theWagesOfTheCompaniesHeSavesOn: led,
        });
        _hostLeaderG = theCut.theGoldSaved;
        armyWages = theCut.theWagesLeft;
      }
    }

    // Hero wages
    const heroes = playerChars.filter((c) => !c.isKing && !isAHeroHeldCaptive(c)); // a captive draws no wage (R-406)
    // heroWage / heroWageCap discoveries (sd17 Granaries, sd38 Inspiring Leadership, creeds) —
    // one shared helper, mirrored in buildTurnReport.
    const _hwAcc = new Map<unknown, number>();
    let _heroWageDisc = 0;
    const heroWages = heroes.reduce((s, h) => {
      const raw = h.pay || 0;
      const w = discHeroWage(p, h, raw, _hwAcc, _taxCap);
      _heroWageDisc += Math.max(0, raw - w);
      return s + w;
    }, 0);

    const totalWages = armyWages + heroWages;
    // 2026-09-10 item 3: the figures ACTUALLY charged this turn are stamped on the player.
    // buildTurnReport reads them for the "Your Realm" box, so the two sections are one number
    // by construction; the forward forecast only appears as a "next turn" note when the
    // end-of-turn roster (disbands, escaped units returning, skeleton rises, heirs…) changes
    // it.
    p._lastWages = {
      turn: G.turn,
      armyWages,
      heroWages,
      hostLeaderG: _hostLeaderG,
      heroWageDisc: _heroWageDisc,
      orcSpoilsG: _orcSpoilsG,
      discUpkeepG: _discUpkeepG,
    };

    if (totalWages === 0) {
      emit(turnContext, {
        type: 'system',
        fact: { kind: 'a realm has no wages to pay', realmName: p.name },
        audience: {},
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
      return;
    }

    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'a realm owes its wages',
        realmName: p.name,
        wages: totalWages,
        armyWages,
        heroWages,
        hostLeader: _hostLeaderG,
        orcishWarSpoils: _orcSpoilsG,
        shieldOfTheRealm: _shieldG,
        heroWageDiscounts: _heroWageDisc,
        armyUpkeepDiscoveries: _discUpkeepG,
      },
      audience: { actor: p.id, realms: [p.id] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });

    if ((p.gold || 0) >= totalWages) {
      p.gold -= totalWages;
      emit(turnContext, {
        type: 'system',
        fact: { kind: 'a realm pays its wages', realmName: p.name, wages: totalWages, treasury: p.gold },
        audience: { actor: p.id, realms: [p.id] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
    } else {
      // Can't pay in full — armies disband first (cheapest first), then heroes desert
      emit(turnContext, {
        type: 'system',
        fact: { kind: 'a realm cannot pay its wages', realmName: p.name, wages: totalWages, available: p.gold || 0 },
        audience: { actor: p.id, realms: [p.id] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
      let deficit = totalWages - (p.gold || 0);
      p.gold = 0;

      // ── WHO GOES FIRST ────
      // Was: cheapest-first, which put SKELETONS (1g) at the head of the queue — the opposite
      // of what a realm of the dead should suffer, since skeletons neither eat nor desert. Now:
      // 1. Skeletal units are ALWAYS last. Nothing else disbands while a skeleton could.
      // 2. Within each of those two groups the raw levies go first — lowest experience tier
      // before higher, so a Green garrison melts away before a Crack company.
      // 3. Within one experience tier the choice is RANDOM ACROSS THE WHOLE EMPIRE — no more
      // "garrisons always, field armies never". A random key is decorated onto each unit up
      // front so the comparator stays a valid (consistent) ordering.
      // The ranks are the economy's registry's since B-06e ("turnEnd: a company's rank in the line to disband unpaid":
      // the dead last, then the grades, a company of no known grade as Average). Every company of the realm draws its
      // die here, in the realm's order, before any is passed over below.
      const sortedArmies = [...allKingdomArmies]
        .map((a) => ({
          a,
          theRanks: theRanksOfACompanyInTheLineToDisbandUnpaid({
            itIsOfTheDead: Boolean(a._isSkeletal),
            itsGrade: a.quality,
          }),
          theDie: kcRng(),
        }))
        .sort(theOrderOfTwoCompaniesInTheLineToDisbandUnpaid)
        .map((x) => x.a);
      const _sparedHulls: ArmyInABattle[] = []; // 2026-09-23c: ships carrying troops at sea are never disbanded from under them
      // A hull spared earlier in this pass is looked at again every time a unit disbands: once the
      // troops it carried are gone it is no longer needed and takes its place in the queue again
      // (Toby, 2026-09-23c) — it was reached before the unit that just went, so it goes next.
      const _revisitSpared = () => {
        for (let _i = 0; _i < _sparedHulls.length && deficit > 0; _i++) {
          const _h = _sparedHulls[_i];
          if (!_h) continue; // never: the loop has just checked _i is in the list, which holds only units
          const _oc = playerChars.find((ch: AHeroAsEarlyWinterReadsHisArmies) => (ch.armies ?? []).includes(_h));
          if (!_oc) {
            _sparedHulls.splice(_i--, 1);
            continue;
          }
          const theHeroAsGuarded: AHeroAsEarlyWinterReadsHisArmies = _oc;
          if (
            aCompanyIsSparedDisbandingUnpaid({
              itIsAShip: CARRIER_TYPES.has(_h.type),
              itCarriesTroopsAtOpenSea: () =>
                isOpenSea(G.world.provinces[_oc.location]) &&
                seaLiftShortfall(
                  (theHeroAsGuarded.armies ?? []).filter((a) => a !== _h),
                  _oc,
                ) > 0,
            })
          )
            continue; // still carrying
          _oc.armies.splice(_oc.armies.indexOf(_h), 1);
          _sparedHulls.splice(_i--, 1);
          deficit -= theWageOfACompany(_h);
          emit(turnContext, {
            type: 'hire',
            fact: {
              kind: 'a ship disbands unpaid once the troops it carried are gone',
              unitName: _h.unitName ? _h.unitName : null,
              unitType: _h.type,
              quality: _h.quality,
              realmName: p.name,
            },
            audience: { actor: p.id, realms: [p.id] },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          });
        }
      };
      sortedArmies.forEach((army: ArmyInABattle) => {
        if (deficit <= 0) return;
        // elementals and other temporary summons are never disbanded for non-payment — they
        // dissolve on their own at turn's end (and no longer draw a wage above).
        if (army._temporary) return;
        if (army._wildHuntUntilTurn != null) return; // Wild Hunt beasts draw no wage, so they cannot be disbanded for one
        if (army._isSkeletal && theWonderServesTheRealm(turnContext, p.id, 'deathless-legion')) return; // GRAND DESIGN — Undead (Deathless Legion): skeletal units never disband for unpaid wages
        // _isSkeletal armies cost 1g upkeep (all types); base cost-0 armies (other summons)
        // still free
        const cost = theWageOfACompany(army);
        if (cost === 0) return; // other free armies never disband for non-payment
        // 2026-09-23c (Toby): a hull that is carrying land troops at sea is protected — disbanding it
        // would strand the men aboard. Judged live, so a hull made spare by a unit already gone
        // this pass can still go. The sparing is the economy's registry's since B-06e ("turnEnd: a company is spared
        // disbanding unpaid"); its column is looked for only for a ship, as before.
        if (
          aCompanyIsSparedDisbandingUnpaid({
            itIsAShip: CARRIER_TYPES.has(army.type),
            itCarriesTroopsAtOpenSea: () => {
              const _oc: AHeroAsEarlyWinterReadsHisArmies | undefined = playerChars.find(
                (ch: AHeroAsEarlyWinterReadsHisArmies) => (ch.armies ?? []).includes(army),
              );
              return (
                _oc !== undefined &&
                isOpenSea(G.world.provinces[_oc.location]) &&
                seaLiftShortfall(
                  (_oc.armies ?? []).filter((a) => a !== army),
                  _oc,
                ) > 0
              );
            },
          })
        ) {
          _sparedHulls.push(army);
          return;
        }
        // Find and remove this army from its owner character or garrison match the EXACT army
        // object (identity), never a same-type stand-in — the old `a.type===army.type`
        // fallback, with characters searched first, could disband a hero's unit in place of the
        // garrison unit that was actually selected. The search order below (garrisons, then
        // characters) is now only a lookup path — the sort above already chose WHICH unit goes,
        // and identity matching means the lookup cannot pick a different one.
        let removed = false;
        for (const pv of provincesOrNone().filter((pv) => pv.owner === p.id)) {
          if (removed) continue;
          const theProvinceAsGuarded: AProvinceAsEarlyWinterReadsItsGarrison = pv;
          const idx = (theProvinceAsGuarded.garrisonArmies ?? []).findIndex((a) => a === army);
          if (idx >= 0) {
            pv.garrisonArmies.splice(idx, 1);
            removed = true;
          }
        }
        if (!removed)
          for (const c of playerChars) {
            if (removed) continue;
            const theHeroAsGuarded: AHeroAsEarlyWinterReadsHisArmies = c;
            const idx = (theHeroAsGuarded.armies ?? []).findIndex((a) => a === army);
            if (idx >= 0) {
              c.armies.splice(idx, 1);
              removed = true;
            }
          }
        if (removed) {
          deficit -= cost;
          emit(turnContext, {
            type: 'hire',
            fact: {
              kind: 'a company disbands unpaid',
              unitName: army.unitName ? army.unitName : null,
              unitType: army.type,
              quality: army.quality,
              realmName: p.name,
            },
            audience: { actor: p.id, realms: [p.id] },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          });
          if (_sparedHulls.length) _revisitSpared(); // a ship kept for these troops may now be free to go
        }
      });

      // the line counts only the hulls still carrying troops: one whose men disbanded after the debt was met stays (the
      // debt is met), but carries no one
      const theHullsStillCarrying = _sparedHulls.filter((_h) => {
        const _oc = playerChars.find((ch: AHeroAsEarlyWinterReadsHisArmies) => (ch.armies ?? []).includes(_h));
        return (
          _oc !== undefined &&
          isOpenSea(G.world.provinces[_oc.location]) &&
          seaLiftShortfall(
            _oc.armies.filter((a) => a !== _h),
            _oc,
          ) > 0
        );
      }).length;
      if (theHullsStillCarrying > 0)
        emit(turnContext, {
          type: 'system',
          fact: { kind: 'ships carrying troops at sea are kept at the oars unpaid', shipCount: theHullsStillCarrying },
          audience: { actor: p.id, realms: [p.id] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
      // If still in deficit, heroes desert: the best paid first (a stable sort), each on a die drawn for him only while
      // the deficit lasts; whether he deserts on it is the economy's registry's since B-06e ("turnEnd: an unpaid hero
      // deserts"). A hero of a realm whose alignment keeps him (B-09b, loyal hearts: Good, "turnEnd: a realm's
      // alignment keeps its unpaid heroes from deserting") stays, with a line, and draws no die. A deficit left after
      // the last hero is forgiven.
      if (deficit > 0) {
        heroes
          .sort((a, b) => (b.pay || 0) - (a.pay || 0))
          .forEach((h) => {
            if (deficit <= 0) return;
            // loyal hearts (B-09b): a hero of a realm whose alignment keeps its unpaid heroes stays, and draws no die
            if (doesARealmsAlignmentKeepItsUnpaidHeroesFromDeserting(p.alignment)) {
              emit(turnContext, {
                type: 'hire',
                fact: { kind: 'a hero of a loyal heart stays unpaid', heroName: h.name, realmName: p.name },
                audience: { actor: p.id, realms: [p.id] },
                hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
                phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
              });
              return;
            }
            if (anUnpaidHeroDeserts({ theDie: kcRng() })) {
              noteServedRealm(h, h.player);
              h.player = null;
              h.name = h.name.replace(' (wandering)', '') + ' (wandering)';
              deficit -= h.pay || 0;
              p.heroes = (p.heroes ?? []).filter((id) => id !== h.id);
              emit(turnContext, {
                type: 'hire',
                fact: { kind: "a hero abandons a realm's service unpaid", heroName: h.name, realmName: p.name },
                audience: { actor: p.id, realms: [p.id] },
                hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
                phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
              });
            }
          });
      }
    }
  });
  // ── A PROVINCE RAISES A UNIT (plan P1-19k: the rule registry's turnEnd) ── Raiders' Muster (2026-10-11, Toby, the
  // unit abilities): an orcish province that saw an orc victory this turn adds one Goblin Horde to its garrison for
  // nothing; the province must still be an orc realm's at turn's end (its effect, in src/engine/rules/unit-abilities/).
  // The battle set the mark, which lasts its turn: it is read, then wiped (an older turn's too). The turn names each
  // unit raised (a die), adds it to the garrison and writes the line.
  provincesOrNone().forEach((pv: AProvinceAsEarlyWinterReadsItsGarrison | null | undefined) => {
    if (!pv) return;
    const anOrcRealmWonABattleThereThisTurn = pv._raidersMuster === G.turn;
    if (pv._raidersMuster != null) delete pv._raidersMuster;
    if (pv.owner == null) return;
    const owner = pv.owner;
    const facts = {
      theProvincesRace: pv.race,
      theRaceOfTheRealmThatHoldsIt: G.players[owner]?.race,
      anOrcRealmWonABattleThereThisTurn,
    };
    for (const raised of theUnitsAProvinceRaisesAtTheTurnsEnd(facts)) {
      pv.garrisonArmies ??= [];
      const unitName = armyUnitName(raised.type);
      if (unitName === undefined) continue; // never: a unit type's pool of names is never empty
      const unit = { type: raised.type, quality: raised.quality, race: raised.race, unitName };
      pv.garrisonArmies.push(unit);
      emit(turnContext, {
        type: 'hire',
        fact: {
          kind: "a victory draws a company to a province's garrison at Raiders' Muster",
          provinceName: pv.name,
          unitName: unit.unitName,
          unitType: unit.type,
          quality: unit.quality,
        },
        audience: { actor: owner, realms: [owner] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: pv.id,
      });
    }
  });
  // ── GARRISON DRILL (2026-09-23c, Toby) ── Every unled unit garrisoned in a province its realm
  // owns may rise one experience level at turn's end, at exactly the chance a commander gives by
  // practising: land and air units as if by Tactical 1, fleets and sea-beasts as if by Naval 1
  // (UNIT_DRILL_BASE × GARRISON_DRILL_LEVEL), doubled for Human drillmasters. After wages, so a
  // unit disbanded for want of pay never trains. Skeletal, summoned and Wild Hunt units never do.
  provincesOrNone().forEach((pv: AProvinceAsEarlyWinterReadsItsGarrison | null | undefined) => {
    if (pv?.owner == null || !G.players[pv.owner]) return;
    const _up: AGarrisonCompanyDrilledAGrade[] = []; // one line per province, however many rise
    (pv.garrisonArmies ?? []).forEach((a: ArmyInABattle | null | undefined) => {
      if (!a || a._isSkeletal || a._temporary || a._phantom || a._wildHuntUntilTurn != null) return;
      const _qi = QUALITY_TIERS.indexOf(a.quality);
      if (_qi < 0 || _qi >= QUALITY_TIERS.length - 1) return;
      const drillBaseByQuality: Readonly<Record<string, number | undefined>> = UNIT_DRILL_BASE;
      const _ch = (drillBaseByQuality[a.quality] ?? 0) * GARRISON_DRILL_LEVEL * humanXPMult(a, pv.owner, G);
      if (kcRng() < _ch) {
        const _q0 = a.quality;
        a.quality = QUALITY_TIERS[_qi + 1] ?? a.quality;
        _up.push({
          kind: 'a garrison company rises a grade',
          unitName: a.unitName ? a.unitName : null,
          unitType: a.type,
          from: _q0,
          to: a.quality,
        });
      }
    });
    if (_up.length)
      emit(turnContext, {
        type: 'hire',
        fact: { kind: "a province's garrison drills", provinceName: pv.name, drilled: _up },
        audience: { actor: pv.owner, realms: [pv.owner] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: pv.id,
      });
  });
  settleStrandedAtSea(turnContext, 4, 'too few hulls left to carry the whole column'); // safety net after wages
}
