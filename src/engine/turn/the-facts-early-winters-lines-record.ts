// ── THE FACTS EARLY WINTER'S LINES RECORD (plan P1-12d16: P1-12's Decisions of 2026-10-29, Decision 3) ──
// The lines of Early Winter's accounts (turn/early-winter-charms-fade-taxes-wages-raiders-muster-and-garrison-drill.ts):
// a Charm fading, the tax collection's heading, each realm's treasury and the taxes it collects (with each bonus), its crusades paid or
// ended (B-09d), the
// wages' heading, the wages owed (with each discount), paid or not, a company or a ship disbanded unpaid, ships kept for
// the troops aboard, a hero deserting, Raiders' Muster, and a garrison's companies drilled a grade. Each kind holds plain
// values: a realm's, a hero's, a province's or a company's name as the world holds it (a company's null where it has
// none: the prose writes "A Green Spearmen"), a company's type and quality, sums of gold, counts, the title perks that
// add gold (each a record: the Cutpurse's, the Champion's, the Castellan's) and the companies drilled (each a record of
// its grade before and after). The prose writes every word (src/views/prose/the-words-of-early-winters-lines.ts). Each is
// filed on its own, with the audience its event names (its event's): no audience changes. Early Winter's safety net
// after the wages still hands a stranding at sea why the column is short as words (a stranding's facts: Parked).
import type { TheAudienceOfAKindOfLine } from './events-and-their-audiences.ts';

/** A title's perk that adds gold to a realm's taxes, as the tax line names it. */
export type ATitlesPerkOfGold =
  | { kind: "the Cutpurse's two gold" }
  | { kind: "the Champion of the People's two gold" }
  | { kind: "the Castellan's gold for every five provinces"; gold: number };

/** A garrison's company drilled a grade, as the drill's line names it. */
export interface AGarrisonCompanyDrilledAGrade {
  kind: 'a garrison company rises a grade';
  /** Its name as the world holds it (null for none: the prose writes "a Spearmen"), and its type. */
  unitName: string | null;
  unitType: string;
  /** Its quality before and after. */
  from: string;
  to: string;
}

/** A company as a line of the wages names it: its name (null for none), its type and its quality. */
export interface ACompanyAsTheWagesNameIt {
  unitName: string | null;
  unitType: string;
  quality: string;
}

/** What a line of Early Winter records. */
export type TheFactOfAnEarlyWintersLine =
  | {
      kind: "a hero's enchantment fades and he returns to his own lord";
      heroName: string;
    }
  | {
      kind: 'the tax collection begins';
    }
  | {
      kind: "a realm's treasury before the taxes";
      realmName: string;
      gold: number;
    }
  | {
      kind: 'a realm collects its taxes';
      realmName: string;
      /** Every gold collected, then each bonus the line names (none: no note). */
      collected: number;
      taxationRecords: number;
      merchantsLedger: number;
      neutralTrade: number;
      /** The gold an Embargo on the realm cut (B-09k item 9, R-391): none when none holds it. */
      embargo: number;
      guildsInterest: number;
      consecratedGround: number;
      /** The title perks that add gold, in the order the realm's heroes hold them. */
      titlePerks: ATitlesPerkOfGold[];
      thiefNetwork: number;
    }
  /** B-09d (R-287): a Divine realm pays a crusade's price; one it can't pay ends; one whose war is over, or whose foe has
   *  no realm left, ends (R-286). The foe's name as the world holds it. */
  | { kind: 'a realm pays for its crusade'; realmName: string; foeName: string; cost: number }
  | { kind: 'a crusade ends unpaid'; realmName: string; foeName: string; cost: number }
  | { kind: 'a crusade ends with its war'; realmName: string; foeName: string }
  | {
      /** R-278: a realm of an alliance with a Good realm receives its gifts of friendship from one ally. */
      kind: "a realm receives its ally's gifts of friendship";
      realmName: string;
      /** The ally's name, as the world holds it, or null for none. */
      allyName: string | null;
      gold: number;
    }
  | {
      /** B-09f (R-315): an Evil realm takes its Tribute of Fear from the provinces its Terror grips that it doesn't
       *  hold. */
      kind: 'a realm takes its tribute of fear';
      realmName: string;
      provinces: number;
      gold: number;
    }
  | {
      /** B-09j item 2 (R-369): the woken ritual sites sacred to a realm pay it, whoever holds their provinces. */
      kind: "a realm's woken ritual sites pay it";
      realmName: string;
      sites: number;
      gold: number;
    }
  | {
      /** B-09i item 8: a hero of a Druidic realm earns it a Healers' fee in the province he stands in. */
      kind: "a hero's healing earns a fee";
      heroName: string;
      provinceName: string;
      gold: number;
    }
  | {
      /** B-09h item 6: an Undead realm takes its Grave Goods from the blighted provinces it holds. */
      kind: 'a realm takes its grave goods';
      realmName: string;
      provinces: number;
      gold: number;
    }
  | {
      /** B-09f (R-315): a realm pays an Evil realm's Tribute of Fear for its provinces under that realm's Terror (what
       *  its treasury holds, at most). */
      kind: 'a realm pays a tribute of fear';
      realmName: string;
      /** The Evil realm's name, as the world holds it. */
      evilRealmName: string;
      provinces: number;
      /** R-316: the names of the paying realm's provinces under the Terror, as the world holds them. */
      provinceNames: string[];
      gold: number;
    }
  | {
      kind: 'the wages are reckoned';
    }
  | {
      kind: 'a realm has no wages to pay';
      realmName: string;
    }
  | {
      kind: 'a realm owes its wages';
      realmName: string;
      wages: number;
      armyWages: number;
      heroWages: number;
      /** Each discount the line names (none: no note). */
      hostLeader: number;
      orcishWarSpoils: number;
      /** What Shield of the Realm saved on the companies on the realm's own ground (B-09b). */
      shieldOfTheRealm: number;
      heroWageDiscounts: number;
      armyUpkeepDiscoveries: number;
    }
  | {
      kind: 'a realm pays its wages';
      realmName: string;
      wages: number;
      treasury: number;
    }
  | {
      kind: 'a realm cannot pay its wages';
      realmName: string;
      wages: number;
      available: number;
    }
  | ({
      kind: 'a ship disbands unpaid once the troops it carried are gone';
      realmName: string;
    } & ACompanyAsTheWagesNameIt)
  | ({
      kind: 'a company disbands unpaid';
      realmName: string;
    } & ACompanyAsTheWagesNameIt)
  | {
      kind: 'ships carrying troops at sea are kept at the oars unpaid';
      shipCount: number;
    }
  | {
      kind: "a hero abandons a realm's service unpaid";
      heroName: string;
      realmName: string;
    }
  | {
      /** B-09b item 12, loyal hearts: an unpaid hero of a Good realm (R-260) stays, and draws no die. */
      kind: 'a hero of a loyal heart stays unpaid';
      heroName: string;
      realmName: string;
    }
  | {
      kind: "a victory draws a company to a province's garrison at Raiders' Muster";
      provinceName: string;
      unitName: string;
      unitType: string;
      quality: string;
    }
  | {
      kind: "a province's garrison drills";
      provinceName: string;
      /** Each company that rose a grade, in the garrison's order. */
      drilled: AGarrisonCompanyDrilledAGrade[];
    };

/** Each kind's audience: its event's (each is filed on its own). */
export const THE_AUDIENCE_OF_EACH_KIND_OF_AN_EARLY_WINTERS_LINE: Readonly<
  Record<TheFactOfAnEarlyWintersLine['kind'], Extract<TheAudienceOfAKindOfLine, "its event's">>
> = {
  "a hero's enchantment fades and he returns to his own lord": "its event's",
  'the tax collection begins': "its event's",
  "a realm's treasury before the taxes": "its event's",
  'a realm collects its taxes': "its event's",
  'a realm pays for its crusade': "its event's",
  'a crusade ends unpaid': "its event's",
  'a crusade ends with its war': "its event's",
  "a realm receives its ally's gifts of friendship": "its event's",
  'a realm takes its tribute of fear': "its event's",
  'a realm pays a tribute of fear': "its event's",
  'a realm takes its grave goods': "its event's",
  "a hero's healing earns a fee": "its event's",
  "a realm's woken ritual sites pay it": "its event's",
  'the wages are reckoned': "its event's",
  'a realm has no wages to pay': "its event's",
  'a realm owes its wages': "its event's",
  'a realm pays its wages': "its event's",
  'a realm cannot pay its wages': "its event's",
  'a ship disbands unpaid once the troops it carried are gone': "its event's",
  'a company disbands unpaid': "its event's",
  'ships carrying troops at sea are kept at the oars unpaid': "its event's",
  "a hero abandons a realm's service unpaid": "its event's",
  'a hero of a loyal heart stays unpaid': "its event's",
  "a victory draws a company to a province's garrison at Raiders' Muster": "its event's",
  "a province's garrison drills": "its event's",
};
