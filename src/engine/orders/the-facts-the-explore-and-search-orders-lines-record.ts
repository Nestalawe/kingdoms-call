// ── THE FACTS THE EXPLORE AND SEARCH ORDERS' LINES RECORD (plan P1-12d8: P1-12's Decisions of 2026-10-26, Decisions 2,
// 6 and 7) ──
// The lines the explore and search orders write (orders/explore-and-search-orders-maps-lairs-rites-and-rumours.ts):
// Explore (the province mapped, the sites found, the richer land, the Philosopher's Lens, the veiling illusion),
// Perform Rite (the Wild Hunt and the Blood Offering, each refused or performed), Hunting Rumours (each lair's talk:
// its price, the guardian's weakness, its hoard and the hero's chances), Search Lair (what the hero finds, takes or
// leaves, and the lore of the items won), Chart the Unknown and Discover Lost Ruin. Each kind holds plain values: a
// hero's, a province's, a site's, a guardian's or an item's name as the world or the content holds it (null where the
// world has none: the prose writes the words for it), a count, a share mapped, a price, a chance and its roll, a flag
// for a clause chosen by it, a lair's class or a guardian's grade as the order or the content names it, and the sites,
// beasts, companies and items a line names copied as it is told; the prose writes every word (src/views/prose/the-
// words-of-the-explore-and-search-orders-lines.ts). How a hero carries what a lair gave up is a record since P1-12d21
// (TheItemsAHeroGained, src/engine/items/equipment.ts, whose settleTheItemsAHeroGained also settles what he wears).
// Each is filed on its own, with the audience its event names (Decision 6: its event's). A hero slain by a lair's
// guardian is told by reportHeroFall (heroes/), as a hero's death's kind "a hero is slain outside a battle", the way
// he fell a value (P1-12d11).
import type { TheAudienceOfAKindOfLine } from '../turn/events-and-their-audiences.ts';
import type { TheItemsAHeroGained } from '../items/equipment.ts';
import type { AVow } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type {
  AGuardianAsItsKindIsRead,
  AnItemAsTheLineNamesIt,
} from '../personal-combat/the-facts-a-personal-combats-lines-record.ts';

/** A site a hero's exploring brings to light, as the line names it: its name, whether it is a ritual site or a barrow, and its
 *  guardian's name (null: none named; the prose says "a creature"). */
export interface ASiteFoundAsTheLineNamesIt {
  readonly name: string;
  readonly isARitualSite: boolean;
  readonly isABarrow: boolean;
  readonly guardianName: string | null;
}

/** The sites a hero's exploring brings to light, copied as the line is told. */
export function theSitesFoundAsTheLineNamesThem(
  sites: readonly {
    readonly name: string;
    readonly ritualSite?: boolean | undefined;
    readonly barrow?: boolean | undefined;
    readonly monster?: { readonly name?: string | undefined } | null | undefined;
  }[],
): ASiteFoundAsTheLineNamesIt[] {
  return sites.map((f) => ({
    name: f.name,
    isARitualSite: !!f.ritualSite,
    isABarrow: !!f.barrow,
    guardianName: f.monster?.name ?? null,
  }));
}

/** An item as its lore is told: its name, its tier (a legendary item is named so), and its lore as the engine found it
 *  (plan P1-13z: its own, else the lore of its name, the Mithril Armour's or its description: itemLore,
 *  src/engine/items/tiers-and-hoards.ts). */
export interface AnItemAsItsLoreIsTold {
  readonly name: string;
  readonly tier?: number;
  readonly lore: string;
}

/** The items whose lore a line tells, copied as the line is told, each with the lore `theLoreOf` finds for it (the
 *  order hands in itemLore: this file imports no engine code, as the prose may load it). A tier the item lacks is left
 *  out. */
export function theItemsAsTheirLoreIsTold<AnItem extends { readonly name: string; readonly tier?: number | undefined }>(
  items: readonly AnItem[],
  theLoreOf: (item: AnItem) => string,
): AnItemAsItsLoreIsTold[] {
  return items.map((it) => {
    const copy: { name: string; tier?: number; lore: string } = { name: it.name, lore: theLoreOf(it) };
    if (it.tier !== undefined) copy.tier = it.tier;
    return copy;
  });
}

/** A beast bound by the Wild Hunt, as the line names it: its company's name and its type. */
export interface ABeastBoundAsTheLineNamesIt {
  readonly unitName: string;
  readonly type: string;
}

/** A company raised by a Blood Offering, as the line names it: its name (else its type) and the quality it rises to. */
export interface ACompanyEmpoweredAsTheLineNamesIt {
  readonly name: string;
  readonly quality: string;
}

/** The sites Discover Lost Ruin lays bare in one province, as the line names them: the province's name and each site's
 *  (null: a site with no name; the prose says "a hidden lair"). */
export interface TheSitesLaidBareInAProvince {
  readonly provinceName: string;
  readonly siteNames: readonly (string | null)[];
}

/** What a line of the explore and search orders records. */
export type TheFactOfTheExploreAndSearchOrdersLine =
  | { kind: "an Explorer's survey reveals richer land"; heroName: string; provinceName: string; tax: number }
  | { kind: "the Philosopher's Lens shows a hero a hidden site"; heroName: string; siteName: string }
  | { kind: "a veiling illusion clouds a hero's exploring"; heroName: string; provinceName: string }
  | {
      kind: 'a hero explores a province and discovers a site';
      heroName: string;
      provinceName: string;
      /** The share mapped this phase, and the share mapped now, in percent. */
      gain: number;
      explored: number;
      site: ASiteFoundAsTheLineNamesIt;
    }
  | {
      kind: 'a hero explores a province and uncovers several sites';
      heroName: string;
      provinceName: string;
      gain: number;
      explored: number;
      sites: ASiteFoundAsTheLineNamesIt[];
    }
  | {
      kind: 'a hero explores a province and finds no new site';
      heroName: string;
      provinceName: string;
      gain: number;
      explored: number;
    }
  | { kind: 'a hero who does not keep the old faith cannot perform rites'; heroName: string }
  | { kind: 'a hero finds no ritual site for a rite'; heroName: string; provinceName: string }
  | {
      kind: 'the ritual site has already answered a rite this turn';
      heroName: string;
      siteName: string;
      provinceName: string;
    }
  | {
      kind: 'a hero cannot wake a ritual site his realm does not hold';
      heroName: string;
      siteName: string;
      provinceName: string;
    }
  | { kind: 'the ritual site is already woken'; heroName: string; siteName: string; provinceName: string }
  | { kind: 'a hero cannot afford the Rite of Awakening'; heroName: string; price: number }
  | {
      kind:
        | 'a hero cannot supplant a ritual site his realm does not hold'
        | 'a hero cannot supplant a ritual site that is not woken'
        | 'the ritual site is already sacred to his realm'
        | 'a hero cannot supplant a ritual site sacred to an ally';
      heroName: string;
      siteName: string;
      provinceName: string;
    }
  | { kind: 'a hero cannot afford the Rite of Supplanting'; heroName: string; price: number }
  | {
      kind: 'a hero supplants a ritual site';
      heroName: string;
      siteName: string;
      provinceName: string;
      realmName: string;
      formerRealmName: string;
      price: number;
    }
  | { kind: 'a hero wakes a ritual site'; heroName: string; siteName: string; provinceName: string; price: number }
  | { kind: 'the ley reaches no usable ritual site there'; heroName: string; siteName: string; provinceName: string }
  | {
      kind: 'a hero steps along the ley';
      heroName: string;
      siteName: string;
      provinceName: string;
      toSiteName: string;
      toProvinceName: string;
    }
  | { kind: 'nothing wild answers the Wild Hunt'; heroName: string; siteName: string; provinceName: string }
  | {
      // B-09j items 7 and 8 (R-376 to R-378): a rite at a woken ritual site refused
      kind:
        | 'the rites are not open to a realm with no woken ritual site'
        | 'a hero cannot perform a rite at a ritual site not woken'
        | 'a hero cannot perform a rite at a ritual site sacred to a realm not his ally'
        | 'a hero cannot perform a rite in a province no realm holds'
        | 'a company of a realm not his ally stands at the ritual site';
      heroName: string;
      siteName: string;
      provinceName: string;
    }
  | { kind: 'a hero cannot afford the Wild Hunt offerings'; heroName: string; price: number }
  | {
      kind: 'a hero performs the Rite of the Wild Hunt';
      heroName: string;
      siteName: string;
      price: number;
      /** The beasts that answer, copied as the line is told. */
      beasts: ABeastBoundAsTheLineNamesIt[];
    }
  | { kind: 'a hero makes no Blood Offering'; heroName: string }
  | {
      kind: 'a hero makes a Blood Offering';
      heroName: string;
      siteName: string;
      /** The companies given to the old gods, by name (else type), copied as the line is told. */
      offered: string[];
      count: number;
      /** The companies their strength passes to, each with the quality it rose to, copied as the line is told. */
      empowered: ACompanyEmpoweredAsTheLineNamesIt[];
    }
  | {
      kind: 'a hero asks after the lairs of a province but none is known';
      heroName: string;
      provinceName: string;
      /** A lair he may ask after is known here (else none is), and he named one in his order (else none). */
      aLairIsKnownHere: boolean;
      heNamedALair: boolean;
    }
  | { kind: 'a hero spends the season hunting rumours of lairs'; heroName: string; provinceName: string; lairs: number }
  | {
      kind: "a hero cannot afford a lair's rumours";
      heroName: string;
      price: number;
      siteName: string;
      /** The gold in the treasury. */
      treasury: number;
    }
  | {
      kind: "a lair's rumours are bought";
      price: number;
      siteName: string;
      guardianName: string;
      /** The guardian as its kind's label reads it. */
      guardianKind: AGuardianAsItsKindIsRead;
      /** Its grade as the content names it; null: none (the prose writes "weak"). */
      grade: string | null;
    }
  | {
      kind: "the rumours tell a guardian's weakness";
      weaknessName: string;
      weaknessDesc: string;
      /** The realm learns it now, for every such guardian. */
      theRealmMarksItNow: boolean;
      guardianName: string;
    }
  | { kind: 'the rumours tell a guardian has no weakness'; guardianName: string }
  | {
      kind: "the rumours tell a lair's hoard";
      guardianName: string;
      gold: number;
      /** The hoard's magic, copied as the line is told. */
      hoardItems: AnItemAsTheLineNamesIt[];
      /** The names of the items a thief has lifted from it, and of those its guardian wields, copied. */
      stolenItemNames: string[];
      wieldedItemNames: string[];
    }
  | {
      kind: "the rumours tell a hero's chances against a guardian";
      /** The hero's share of wins in the simulated fights, in percent: the prose reads its band. */
      winPercent: number;
      guardianName: string;
    }
  | { kind: 'nobody could say how a hero would fare against a guardian'; heroName: string }
  | { kind: 'a hero searches a province with no sites'; heroName: string; provinceName: string }
  | { kind: 'the lair a hero meant to search is not here'; heroName: string; provinceName: string }
  | {
      kind: 'a hero walks a ritual site';
      heroName: string;
      siteName: string;
      provinceName: string;
      /** A Pagan may Perform Rites here. */
      isPagan: boolean;
    }
  | { kind: 'a hero walks a barrow'; heroName: string; siteName: string; provinceName: string }
  | { kind: 'a hero revisits a cleared lair'; heroName: string; siteName: string; provinceName: string }
  | {
      kind: "a guardian drags a fallen hero's possessions into its hoard";
      /** The guardian, as the world names it; null: none (the prose says "guardian"). */
      guardianName: string | null;
      heroName: string;
      itemNames: string[];
    }
  | {
      kind: 'a thief finds a hoard already picked clean';
      heroName: string;
      guardianName: string | null;
      siteName: string;
    }
  | {
      kind: "a thief escapes with gold from a lair's hoard";
      heroName: string;
      gold: number;
      siteName: string;
      thiefLevel: number;
      guardianName: string | null;
      /** The gold still hidden there. */
      left: number;
    }
  | { kind: 'a Legendary relic cannot be lifted from a lair'; heroName: string; guardianName: string | null }
  | {
      kind: "a thief slips a magic item from a lair's hoard";
      heroName: string;
      isLegendary: boolean;
      itemName: string;
      itemDesc: string;
      chance: number;
      roll: number;
    }
  | {
      kind: 'a hero notes how he carries what a lair gave up';
      /** How he carries each item he gained, as the line tells it (settleTheItemsAHeroGained): null when there is
       *  nothing to say. */
      theItemsHeGained: TheItemsAHeroGained | null;
    }
  | { kind: "a thief cannot get near a hoard's magic"; heroName: string; chance: number; roll: number }
  | { kind: "the realm's lore yields an extra find"; itemName: string }
  | {
      kind: 'the lore of the items a lair gave up';
      /** The items, copied as their lore is told. */
      items: AnItemAsItsLoreIsTold[];
    }
  | {
      kind: 'a hero clears a lair and hauls out its magic';
      heroName: string;
      gold: number;
      siteName: string;
      items: AnItemAsTheLineNamesIt[];
    }
  | { kind: 'among the bones a hero recovers what the fallen left'; heroName: string; items: AnItemAsTheLineNamesIt[] }
  | {
      kind: 'a hero clears a lair that holds no magic';
      heroName: string;
      gold: number;
      siteName: string;
      /** The names of the items a thief lifted first, copied. */
      stolenItemNames: string[];
    }
  // B-09b: a sworn hero's bond keeps only a share of the gold he won from a lair (the Vow of the Quest)
  | {
      kind: "a sworn hero keeps only a share of a lair's gold";
      heroName: string;
      theVow: AVow;
      theGoldWon: number;
      theGoldHeKeeps: number;
    }
  | {
      kind: 'a hero is forced to retreat from a lair';
      heroName: string;
      siteName: string;
      hp: number;
      maxHp: number;
      /** The fight took HP from him (the retreat itself takes none): the words call him wounded. */
      theFightWoundedHim: boolean;
    }
  | { kind: 'a hero lacks the Explorer mastery to Chart the Unknown'; heroName: string }
  | { kind: 'Chart the Unknown reaches no further than a bordering province'; heroName: string; provinceName: string }
  | {
      kind: 'a hero charts a province in full';
      heroName: string;
      provinceName: string;
      /** Where he charts it from, across the border; null: he stands in it. */
      fromProvinceName: string | null;
      neighbours: number;
      /** The neighbours glimpsed for the first time. */
      newlyGlimpsed: number;
    }
  | { kind: 'a hero lacks the Explorer mastery to Discover a Lost Ruin'; heroName: string }
  | {
      kind: 'a hero finds no site of a class left to lay bare';
      heroName: string;
      provinceName: string;
      /** The class the order names: 'Weak', 'Moderate', 'Powerful', 'Legendary' or 'Ritual'. */
      lairClass: string;
    }
  | {
      kind: 'a hero lays bare the sites of a class';
      heroName: string;
      lairClass: string;
      sites: number;
      /** The sites laid bare in each province, in the order the line lists them. */
      byProvince: TheSitesLaidBareInAProvince[];
    };

/** Each kind's audience: its event's (a kind filed on its own). */
export const THE_AUDIENCE_OF_EACH_KIND_OF_THE_EXPLORE_AND_SEARCH_ORDERS_LINE: Readonly<
  Record<TheFactOfTheExploreAndSearchOrdersLine['kind'], Extract<TheAudienceOfAKindOfLine, "its event's">>
> = {
  "an Explorer's survey reveals richer land": "its event's",
  "the Philosopher's Lens shows a hero a hidden site": "its event's",
  "a veiling illusion clouds a hero's exploring": "its event's",
  'a hero explores a province and discovers a site': "its event's",
  'a hero explores a province and uncovers several sites': "its event's",
  'a hero explores a province and finds no new site': "its event's",
  'a hero who does not keep the old faith cannot perform rites': "its event's",
  'a hero finds no ritual site for a rite': "its event's",
  'the ritual site has already answered a rite this turn': "its event's",
  'a hero cannot wake a ritual site his realm does not hold': "its event's",
  'the ritual site is already woken': "its event's",
  'a hero cannot afford the Rite of Awakening': "its event's",
  'a hero wakes a ritual site': "its event's",
  'the ley reaches no usable ritual site there': "its event's",
  'a hero steps along the ley': "its event's",
  'a hero cannot supplant a ritual site his realm does not hold': "its event's",
  'a hero cannot supplant a ritual site that is not woken': "its event's",
  'the ritual site is already sacred to his realm': "its event's",
  'a hero cannot supplant a ritual site sacred to an ally': "its event's",
  'a hero cannot afford the Rite of Supplanting': "its event's",
  'a hero supplants a ritual site': "its event's",
  'nothing wild answers the Wild Hunt': "its event's",
  'the rites are not open to a realm with no woken ritual site': "its event's",
  'a hero cannot perform a rite at a ritual site not woken': "its event's",
  'a hero cannot perform a rite at a ritual site sacred to a realm not his ally': "its event's",
  'a hero cannot perform a rite in a province no realm holds': "its event's",
  'a company of a realm not his ally stands at the ritual site': "its event's",
  'a hero cannot afford the Wild Hunt offerings': "its event's",
  'a hero performs the Rite of the Wild Hunt': "its event's",
  'a hero makes no Blood Offering': "its event's",
  'a hero makes a Blood Offering': "its event's",
  'a hero asks after the lairs of a province but none is known': "its event's",
  'a hero spends the season hunting rumours of lairs': "its event's",
  "a hero cannot afford a lair's rumours": "its event's",
  "a lair's rumours are bought": "its event's",
  "the rumours tell a guardian's weakness": "its event's",
  'the rumours tell a guardian has no weakness': "its event's",
  "the rumours tell a lair's hoard": "its event's",
  "the rumours tell a hero's chances against a guardian": "its event's",
  'nobody could say how a hero would fare against a guardian': "its event's",
  'a hero searches a province with no sites': "its event's",
  'the lair a hero meant to search is not here': "its event's",
  'a hero walks a ritual site': "its event's",
  'a hero walks a barrow': "its event's",
  'a hero revisits a cleared lair': "its event's",
  "a guardian drags a fallen hero's possessions into its hoard": "its event's",
  'a thief finds a hoard already picked clean': "its event's",
  "a thief escapes with gold from a lair's hoard": "its event's",
  'a Legendary relic cannot be lifted from a lair': "its event's",
  "a thief slips a magic item from a lair's hoard": "its event's",
  'a hero notes how he carries what a lair gave up': "its event's",
  "a thief cannot get near a hoard's magic": "its event's",
  "the realm's lore yields an extra find": "its event's",
  'the lore of the items a lair gave up': "its event's",
  'a hero clears a lair and hauls out its magic': "its event's",
  'among the bones a hero recovers what the fallen left': "its event's",
  'a hero clears a lair that holds no magic': "its event's",
  "a sworn hero keeps only a share of a lair's gold": "its event's",
  'a hero is forced to retreat from a lair': "its event's",
  'a hero lacks the Explorer mastery to Chart the Unknown': "its event's",
  'Chart the Unknown reaches no further than a bordering province': "its event's",
  'a hero charts a province in full': "its event's",
  'a hero lacks the Explorer mastery to Discover a Lost Ruin': "its event's",
  'a hero finds no site of a class left to lay bare': "its event's",
  'a hero lays bare the sites of a class': "its event's",
};

// ── A LAIR FOUGHT, FOR THE STATISTICS (plan P1-12d33: P1-12d's last slice, Decision 1) ──
// Not a line: the record the turn's statistics keep of each lair a Search Lair order fights (ui/gm/hall-of-fame.ts
// writes it into turn_events). The order files it through recordForTheStatistics (turn/events-and-their-audiences.ts),
// never into the GM's log.

/** A lair fought, as the statistics record it: its phase; the hero's realm and id; the province; the site's name, its
 *  guardian's name and power (none where it has none); whether he won or fled, the damage he took, his hit points after
 *  and whether he was killed; his plan's first twelve tactics. */
export interface ALairFoughtAsTheStatisticsRecordIt {
  ph: number;
  pi: number | null;
  charId: number;
  prov: number;
  feature: string | null;
  guardian: string | null;
  power: string | number | null;
  won: boolean;
  fled: boolean;
  dmg: number;
  hpAfter: number;
  killed: boolean;
  tactics: string[];
}

/** A lair fought, for the statistics: the record, as it was kept before it was a fact. */
export interface TheFactOfALairFoughtForTheStatistics {
  kind: 'a lair fought, for the statistics';
  record: ALairFoughtAsTheStatisticsRecordIt;
}
