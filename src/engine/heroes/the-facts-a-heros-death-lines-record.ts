// ── THE FACTS A HERO'S DEATH LINES RECORD (plan P1-12d5: P1-12's Decisions of 2026-10-26, Decisions 2 and 6) ──
// The lines a hero's death writes (heroes/hero-death-and-leaderless-hosts.ts): the blow that misses a vanished hero,
// the surgeons who save a fallen one or come too late, a host fighting on under its senior captain, the dead hero's
// possessions passing on or lost, a Divine monarch's return or succession, the dead commander's host garrisoning,
// holding the sea, falling back or scattering, and the host a spared coward leaves behind (reportHeroFall,
// handleHeroDeath, disperseDeadCharArmies, abandonHostOnFlight). Each kind holds plain values: a name as the world holds
// it, a count, a flag, a roll and its chance, and the units or items a line names copied as it is told; the prose writes
// every word (src/views/prose/the-words-of-a-heros-deaths-lines.ts). The wanderer who slips the blow has his own kind
// (src/engine/the-facts-the-wanderers-escape-line-records.ts).
// Each is filed on its own, with the audience its event names (Decision 6: its event's); the surgeons' two lines are
// told inside a duel's narrative too (battle/pre-battle-duels.ts), where the saved one is the fight's and the late one
// is personal combat's kind for the fallen duellist's realm alone, which holds the same values.
// Since P1-12d11 (P1-12's Decisions of 2026-10-29, Choices 1 and 2): a hero slain outside a battle is one kind, the way
// he fell a value (`how`, one for each caller of reportHeroFall, in orders/, heroes/ and units/), told where its caller
// tells it (its event's); and who slew a hero is a record, not words (TheOneWhoSlewAHero: handleHeroDeath keeps it on
// the dead hero as `_slainBy`, and his host's lines hold it), so a lair's guardian is its name and its province.
// Since P1-12d12: the note of how a hero carries a fallen foe's possessions he takes is a kind too, holding
// how he carries each of them (since P1-12d21 a record, TheItemsAHeroGained: the prose writes the note).
import type { AVow } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { TheAudienceOfAKindOfLine, TheTierOfAKindOfABattlesLine } from '../turn/events-and-their-audiences.ts';
import type { AUnitAsDescribeArmyNamesIt } from '../dice-and-army-names.ts';
import type { TheItemsAHeroGained } from '../items/equipment.ts';

/** The surgeons' line when they come too late (the duel before a battle tells it to the fallen duellist's realm alone,
 *  as personal combat's kind for his realm alone, with the same values). */
export interface TheSurgeonsReachAFallenHeroTooLate {
  readonly kind: 'the surgeons reach a fallen hero too late';
  readonly heroName: string;
  /** Battlefield Surgery's chance, in percent, and the roll against it. */
  readonly chance: number;
  readonly roll: number;
}

/** Who slew a hero, as his host's lines name him: the killer's name, or a lair's guardian (its name; null: it has none)
 *  and the province of its lair. handleHeroDeath keeps it on the dead hero (`_slainBy`) until his host is told. */
export type TheOneWhoSlewAHero =
  { readonly killerName: string } | { readonly guardianName: string | null; readonly provinceName: string };

/** How a hero is slain outside a battle: one way for each caller of reportHeroFall (a slug the prose reads). */
export type HowAHeroIsSlainOutsideABattle =
  | 'at the end of the chase'
  | 'run down in the chase'
  | 'in the ambush he laid'
  | 'in the ambush'
  | "a thief's end"
  | 'by the cornered thief'
  | "by an assassin's blade"
  | 'by the enchanter he turned on'
  | 'by his failed Charm'
  | 'in the duel'
  | 'by the shot'
  | "by a lair's guardian";

/** A hero slain outside a battle (reportHeroFall's line when he really dies), told where its caller tells it. */
export interface AHeroIsSlainOutsideABattle {
  readonly kind: 'a hero is slain outside a battle';
  readonly heroName: string;
  readonly how: HowAHeroIsSlainOutsideABattle;
  /** The assassin's name, or the lair guardian's (null: it has none, the prose says "creature"); null where the line
   *  names no killer. */
  readonly killerName: string | null;
}

/** What a line of a hero's death records. */
export type TheFactOfAHerosDeathsLine =
  | AHeroIsSlainOutsideABattle
  | TheSurgeonsReachAFallenHeroTooLate
  | {
      kind: "the binding of a fallen hero's summoned units fails";
      heroName: string;
      units: AUnitAsDescribeArmyNamesIt[];
    }
  | {
      /** The Wild Hunt's beasts go back to the wild at once when the hero who bound them falls, or flees the
       *  field spared (`heFled`); they are handed to no one. */
      kind: "the Wild Hunt's beasts of a hero who fell or fled return to the wild";
      heroName: string;
      heFled: boolean;
      beasts: AUnitAsDescribeArmyNamesIt[];
    }
  | {
      kind: "a fallen hero's armies scatter as mercenaries";
      heroName: string;
      /** Who slew him, as the death recorded it (a killer's name, or a lair's guardian); null: not known. */
      slainBy: TheOneWhoSlewAHero | null;
      provinceName: string;
    }
  | {
      kind: "a fallen hero's armies garrison his realm's province";
      heroName: string;
      provinceName: string;
      slainBy: TheOneWhoSlewAHero | null;
    }
  | {
      kind: "a fallen hero's armies hold the open sea and claim it for his realm";
      heroName: string;
      provinceName: string;
      slainBy: TheOneWhoSlewAHero | null;
      /** The realm the water is claimed for, as the world names it; null: none (the prose says "the realm"). */
      realmName: string | null;
    }
  | {
      kind: "a fallen hero's leaderless armies retreat to his realm's ground";
      heroName: string;
      provinceName: string;
      slainBy: TheOneWhoSlewAHero | null;
    }
  | {
      kind: "a comrade whose vow forbids him companies does not take up a spared coward's host";
      heroName: string;
      provinceName: string;
      /** The comrade passed over, and the vow whose bond forbids him companies (B-09b: the Vow of Mercy). */
      comradeName: string;
      vow: AVow;
    }
  | {
      kind: "a spared coward's host falls in under another commander";
      heroName: string;
      unitCount: number;
      provinceName: string;
      heirName: string;
    }
  | {
      kind: "a spared coward's host takes its place in the province's garrison";
      heroName: string;
      unitCount: number;
      provinceName: string;
    }
  | {
      kind: 'a spared coward slips away and leaves his host leaderless';
      heroName: string;
      unitCount: number;
      provinceName: string;
    }
  | { kind: "a hero is struck down at death's door but not slain"; heroName: string }
  | { kind: 'the blow meant for a vanished hero passes through shadow'; heroName: string }
  | {
      kind: 'Battlefield Surgery saves a fallen hero';
      heroName: string;
      isKing: boolean;
      /** Battlefield Surgery's chance, in percent, and the roll against it. */
      chance: number;
      roll: number;
    }
  /** Fellowship of the Table (B-09c1, R-269): a hero struck down by another hero, a companion beside him, carried off
   *  with these hit points; the items he lost, by name, and the hero who struck him down, who takes them (none: no one
   *  took them). */
  | {
      kind: "a hero's companions carry him off the field";
      heroName: string;
      hitPoints: number;
      itemNames: string[];
      strikerName: string | null;
    }
  /** Ransom (B-09l item 4, R-401 to R-404): a hero struck down by a Neutral realm's hero set to take captives (or
   *  beaten under one) is taken alive, by his realm's seat (`realm`) and his captor's (the count reads it); the items
   *  his captor took from him, by name. */
  | {
      kind: 'a hero is taken captive';
      heroName: string;
      realm: number;
      captorName: string;
      captorRealm: number;
      captorRealmName: string;
      itemNames: string[];
    }
  /** Ransom: a captive's host falls back, leaderless, to his realm's province nearest him, or scatters with none. */
  | {
      kind: "a captive's leaderless host falls back to his realm's province";
      heroName: string;
      unitCount: number;
      provinceName: string;
    }
  | {
      kind: "a captive's leaderless host scatters as mercenaries";
      heroName: string;
      unitCount: number;
      provinceName: string;
    }
  /** Ransom (B-09l item 5): a captive paid for, refused for want of gold, freed when his captor falls, or released. */
  | {
      kind: "a captive's ransom is paid";
      heroName: string;
      price: number;
      realmName: string;
      captorRealmName: string;
      provinceName: string;
    }
  | { kind: "a realm cannot pay a captive's ransom"; heroName: string; price: number }
  | { kind: 'a captive is freed when his captor falls'; heroName: string; provinceName: string }
  | { kind: 'a captive whose realm fell is released'; heroName: string; provinceName: string }
  | { kind: 'an unransomed captive is released'; heroName: string; provinceName: string }
  | { kind: "a fallen commander's host fights on under its senior captain"; heroName: string; provinceName: string }
  | { kind: "a fallen hero's possessions pass on"; heroName: string; itemNames: string[]; recipientName: string }
  | { kind: "a hero takes a fallen foe's possessions"; recipientName: string; heroName: string; itemNames: string[] }
  | {
      kind: "a hero notes how he carries a fallen foe's possessions";
      /** How he carries each item he gained, as the line tells it (settleTheItemsAHeroGained). */
      theItemsHeGained: TheItemsAHeroGained;
    }
  | { kind: "a fallen hero's possessions are lost with no heir"; heroName: string }
  | { kind: 'a fallen Divine monarch will rise again on holy ground'; heroName: string }
  | { kind: 'a fallen Divine monarch has no holy ground to return to'; heroName: string }
  /** B-09h (Lichdom, R-342, R-343): an Undead realm's king who fell waits to rise at a barrow. */
  | { kind: 'a fallen Undead king waits to rise at a barrow'; heroName: string }
  /** B-09h (the soul taken, R-344, R-348): a Divine realm's hero slain by an Undead realm's hero is bound. */
  | {
      kind: "a Divine hero's soul is taken by an Undead realm's hero";
      heroName: string;
      slayerName: string;
      wasKing: boolean;
    }
  /** B-09h (the soul taken's plan): a Divine realm's hero slain on blighted land never returns by Divine Grace. */
  | { kind: 'a Divine hero slain on blighted land is beyond Divine Grace'; heroName: string }
  /** B-09h (R-347): an Undead realm's king falls, and every soul his realm bound is freed. */
  | { kind: 'the souls a fallen Undead king held bound are freed'; kingName: string; heroNames: string[] }
  /** B-09f (R-308, R-321): a stack of an Evil realm's Terror on the province where its hero slew a hero, by the realm's seat
   *  and name (the count reads the seat). */
  | {
      kind: "an Evil realm's Terror falls where its hero slays a hero";
      realm: number;
      realmName: string;
      slayerName: string;
      heroName: string;
      provinceName: string;
    };

/** Each kind's audience: its event's (a kind filed on its own; in a fight's narrative, the fight's). */
export const THE_AUDIENCE_OF_EACH_KIND_OF_A_HEROS_DEATHS_LINE: Readonly<
  Record<TheFactOfAHerosDeathsLine['kind'], Extract<TheAudienceOfAKindOfLine, "its event's">>
> = {
  'the surgeons reach a fallen hero too late': "its event's",
  'a hero is slain outside a battle': "its event's",
  "the binding of a fallen hero's summoned units fails": "its event's",
  "the Wild Hunt's beasts of a hero who fell or fled return to the wild": "its event's",
  "a fallen hero's armies scatter as mercenaries": "its event's",
  "a fallen hero's armies garrison his realm's province": "its event's",
  "a fallen hero's armies hold the open sea and claim it for his realm": "its event's",
  "a fallen hero's leaderless armies retreat to his realm's ground": "its event's",
  "a comrade whose vow forbids him companies does not take up a spared coward's host": "its event's",
  "a spared coward's host falls in under another commander": "its event's",
  "a spared coward's host takes its place in the province's garrison": "its event's",
  'a spared coward slips away and leaves his host leaderless': "its event's",
  "a hero is struck down at death's door but not slain": "its event's",
  'the blow meant for a vanished hero passes through shadow': "its event's",
  'Battlefield Surgery saves a fallen hero': "its event's",
  "a hero's companions carry him off the field": "its event's",
  'a hero is taken captive': "its event's",
  "a captive's leaderless host falls back to his realm's province": "its event's",
  "a captive's leaderless host scatters as mercenaries": "its event's",
  "a captive's ransom is paid": "its event's",
  "a realm cannot pay a captive's ransom": "its event's",
  'a captive is freed when his captor falls': "its event's",
  'a captive whose realm fell is released': "its event's",
  'an unransomed captive is released': "its event's",
  "a fallen commander's host fights on under its senior captain": "its event's",
  "a fallen hero's possessions pass on": "its event's",
  "a hero takes a fallen foe's possessions": "its event's",
  "a hero notes how he carries a fallen foe's possessions": "its event's",
  "a fallen hero's possessions are lost with no heir": "its event's",
  'a fallen Divine monarch will rise again on holy ground': "its event's",
  'a fallen Divine monarch has no holy ground to return to': "its event's",
  'a fallen Undead king waits to rise at a barrow': "its event's",
  "a Divine hero's soul is taken by an Undead realm's hero": "its event's",
  'a Divine hero slain on blighted land is beyond Divine Grace': "its event's",
  'the souls a fallen Undead king held bound are freed': "its event's",
  "an Evil realm's Terror falls where its hero slays a hero": "its event's",
};

/** Each kind's tier when it is told in a battle's lines (a commander slain in the duel before it; plan P1-12d34): the
 *  short account's, as each kind's words gave when the views read the tiers from them. */
export const THE_TIER_OF_EACH_KIND_OF_A_HEROS_DEATHS_LINE: Readonly<
  Record<TheFactOfAHerosDeathsLine['kind'], Extract<TheTierOfAKindOfABattlesLine, 'k'>>
> = {
  'the surgeons reach a fallen hero too late': 'k',
  'a hero is slain outside a battle': 'k',
  "the binding of a fallen hero's summoned units fails": 'k',
  "the Wild Hunt's beasts of a hero who fell or fled return to the wild": 'k',
  "a fallen hero's armies scatter as mercenaries": 'k',
  "a fallen hero's armies garrison his realm's province": 'k',
  "a fallen hero's armies hold the open sea and claim it for his realm": 'k',
  "a fallen hero's leaderless armies retreat to his realm's ground": 'k',
  "a comrade whose vow forbids him companies does not take up a spared coward's host": 'k',
  "a spared coward's host falls in under another commander": 'k',
  "a spared coward's host takes its place in the province's garrison": 'k',
  'a spared coward slips away and leaves his host leaderless': 'k',
  "a hero is struck down at death's door but not slain": 'k',
  'the blow meant for a vanished hero passes through shadow': 'k',
  'Battlefield Surgery saves a fallen hero': 'k',
  "a hero's companions carry him off the field": 'k',
  'a hero is taken captive': 'k',
  "a captive's leaderless host falls back to his realm's province": 'k',
  "a captive's leaderless host scatters as mercenaries": 'k',
  "a captive's ransom is paid": 'k',
  "a realm cannot pay a captive's ransom": 'k',
  'a captive is freed when his captor falls': 'k',
  'a captive whose realm fell is released': 'k',
  'an unransomed captive is released': 'k',
  "a fallen commander's host fights on under its senior captain": 'k',
  "a fallen hero's possessions pass on": 'k',
  "a hero takes a fallen foe's possessions": 'k',
  "a hero notes how he carries a fallen foe's possessions": 'k',
  "a fallen hero's possessions are lost with no heir": 'k',
  'a fallen Divine monarch will rise again on holy ground': 'k',
  'a fallen Divine monarch has no holy ground to return to': 'k',
  'a fallen Undead king waits to rise at a barrow': 'k',
  "a Divine hero's soul is taken by an Undead realm's hero": 'k',
  'a Divine hero slain on blighted land is beyond Divine Grace': 'k',
  'the souls a fallen Undead king held bound are freed': 'k',
  "an Evil realm's Terror falls where its hero slays a hero": 'k',
};

// ── A HERO'S DEATH, FOR THE STATISTICS (plan P1-12d33: P1-12d's last slice, Decision 1) ──
// Not a line: the record the turn's statistics keep of each hero's death (ui/gm/hall-of-fame.ts writes it into
// turn_events).
// handleHeroDeath files it through recordForTheStatistics (turn/events-and-their-audiences.ts), never into the GM's log.

/** A hero's death, as the statistics record it: its phase; the hero (his id, name and realm, whether he was king, where
 *  he fell); his killer's realm and id (none for no killer); and how he fell (the cause handed, else 'character' for a
 *  realm's hero, 'neutral' for a hero of none, 'other' for no killer). */
export interface AHerosDeathAsTheStatisticsRecordIt {
  ph: number | null;
  charId: number;
  name: string;
  pi: number | null;
  king: boolean;
  prov: number | null;
  killerPi: number | null;
  killerId: number | null;
  how: string;
}

/** A hero's death, for the statistics: the record, as it was kept before it was a fact. */
export interface TheFactOfAHerosDeathForTheStatistics {
  kind: "a hero's death, for the statistics";
  record: AHerosDeathAsTheStatisticsRecordIt;
}
