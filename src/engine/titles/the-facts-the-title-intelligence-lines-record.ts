// ── THE FACTS THE TITLE INTELLIGENCE LINES RECORD (plan P1-12d13: P1-12's Decisions of 2026-10-29, Decision 3) ──
// The lines the title intelligence writes at the turn's end (titles/title-intel-for-each-holder-and-the-titles-won-
// and-lost-this-turn.ts, imperialTitleIntelEachHoldersReportOnRivalRealmsAndTheLoremastersCopy): what each title tells
// the realm holding it of itself and of the realms it has met (the Throne's tax shares, the Vaultkeeper's treasuries,
// the Grand Marshal's armies, the Sea Lord's fleets, the Monster-Bane's champions, the Loremaster's libraries and his
// copy, the Archmage's mages, the Hierophant's dead, the Deathpriest's Grave-sight, the Spymaster's ledger, the
// Cartographer's atlases, the Beastlord's and the Wildwarden's hosts), and the line for the realms it hasn't met. Each
// kind holds plain values: a hero's, a province's or a discovery's name as the world holds it (null where the world has
// none: the prose writes "unknown", "?" or "an unknown agent"), a realm as the line names it (its name, or null, and its
// seat: the prose writes "Player 3"; null for the holder's own realm where the line says "Your realm"; for the
// Hierophant's and the Spymaster's, one the holder hasn't met, unnamed: "an unknown realm", R-046), a count, a
// figure, a flag, a title's key and a school's slug (the prose writes the title's and the school's words), and the lists
// a line names (copied as the line is told). One field holds words still: what an agent did, as the Spymaster's ledger
// stores it (turnContext's G._espionageLedger, written by noteEspionage, titles/perks.ts: the saved game's words, a
// later slice). The prose writes every other word, the title's bracketed name first, which the player page groups the
// lines by (src/views/prose/the-words-of-the-title-intelligence-lines.ts). Each is filed on its own, with the audience
// its event names (its event's: the holder's realm alone): no audience changes.
import type { TheAudienceOfAKindOfLine } from '../turn/events-and-their-audiences.ts';
import type {
  ARealmATitlesLineNames,
  TheFactOfALineOfABoardOfRivalRealms,
} from '../rules/the-imperial-titles/the-boards-of-the-titles-that-read-each-rival-realm-and-the-facts-their-lines-record.ts';
import type {
  ARealmATitlesLineNamesIfMet,
  ASchoolTheArchmageReads,
  AStrongestForceATitlesLineNames,
  TheFactOfALineOfABoardOfEachRealmsHeroesLoreTheFallenAndTheSpies,
} from '../rules/the-imperial-titles/the-boards-of-the-titles-that-read-each-realms-heroes-lore-the-fallen-and-the-spies-and-the-facts-their-lines-record.ts';

export type {
  ARealmATitlesLineNames,
  ARealmATitlesLineNamesIfMet,
  ASchoolTheArchmageReads,
  AStrongestForceATitlesLineNames,
};

/** A title whose holder is told of the realms his crown has not met, by its key in the standings. */
export type ATitleThatCountsTheRealmsNotMet =
  'throne' | 'vault' | 'marshal' | 'sea' | 'monster' | 'lore' | 'arch' | 'carto' | 'beast' | 'wild';

/** What a line of the title intelligence records (each title's board records the kinds its effects' file declares:
 *  the Throne's, the Vaultkeeper's, the Cartographer's, the Beastlord's and the Wildwarden's, B-06o; the Grand
 *  Marshal's, the Sea Lord's, the Monster-Bane's, the Loremaster's, the Archmage's, the Hierophant's, the
 *  Deathpriest's and the Spymaster's, B-06p); the line for the realms not met and the Loremaster's copy are the title
 *  intelligence's own. */
export type TheFactOfATitleIntelligenceLine =
  | TheFactOfALineOfABoardOfRivalRealms
  | TheFactOfALineOfABoardOfEachRealmsHeroesLoreTheFallenAndTheSpies
  | {
      kind: "a title's holder learns how many realms his crown has not met";
      title: ATitleThatCountsTheRealmsNotMet;
      count: number;
    }
  | { kind: "the Loremaster's scholars copy a rival's fresh discovery"; discoveryName: string };

/** Each kind's audience: its event's (each is filed on its own, for the holder's realm). */
export const THE_AUDIENCE_OF_EACH_KIND_OF_A_TITLE_INTELLIGENCE_LINE: Readonly<
  Record<TheFactOfATitleIntelligenceLine['kind'], Extract<TheAudienceOfAKindOfLine, "its event's">>
> = {
  "a title's holder learns how many realms his crown has not met": "its event's",
  "the Throne's holder learns his realm's share of the world tax base": "its event's",
  "the Throne's holder learns a rival's share of the world tax base": "its event's",
  "the Vaultkeeper's holder learns his realm's treasury": "its event's",
  "the Vaultkeeper's holder learns a rival's treasury": "its event's",
  "the Grand Marshal's holder learns his realm's strongest land army": "its event's",
  "the Grand Marshal's holder learns a rival's strongest land army": "its event's",
  "the Grand Marshal's holder learns no rival fields a land army": "its event's",
  "the Sea Lord's holder learns his realm's strongest fleet": "its event's",
  "the Sea Lord's holder learns a rival's strongest fleet": "its event's",
  "the Sea Lord's holder learns no rival fields a fleet": "its event's",
  "the Monster-Bane's holder learns his realm's champion": "its event's",
  "the Monster-Bane's holder learns a rival's champion": "its event's",
  "the Monster-Bane's holder learns no rival's hero has drawn monster-blood": "its event's",
  "the Loremaster's holder learns a rival's discoveries": "its event's",
  "the Loremaster's holder learns a rival holds no discoveries": "its event's",
  "the Loremaster's holder learns no rival has learned anything worth copying": "its event's",
  "the Loremaster's scholars copy a rival's fresh discovery": "its event's",
  "the Archmage's holder learns a school's foremost mage outside his realm": "its event's",
  "the Archmage's holder learns of no mage of a school outside his realm": "its event's",
  "the Hierophant's holder hears what a fallen hero knew": "its event's",
  "the Hierophant's holder finds no fallen hero to read": "its event's",
  "the Deathpriest's Grave-sight finds crack and elite dead in a province": "its event's",
  "the Deathpriest's Grave-sight finds no crack or elite dead": "its event's",
  "the Spymaster's holder learns of an act of espionage against his lands": "its event's",
  "the Spymaster's holder learns who intruded into his lands this turn": "its event's",
  "the Spymaster's holder learns no hand was raised against his lands": "its event's",
  "the Cartographer's holder learns his realm's atlas": "its event's",
  "the Cartographer's holder learns a rival's atlas": "its event's",
  "the Cartographer's holder finds no rival realm to survey": "its event's",
  "the Beastlord's holder learns a realm has no monsters under arms": "its event's",
  "the Beastlord's holder learns a realm's monsters under arms": "its event's",
  "the Beastlord's holder finds no rival realm to reckon": "its event's",
  "the Wildwarden's holder learns the wild answers to no one in a realm": "its event's",
  "the Wildwarden's holder learns a realm's creatures in the field": "its event's",
  "the Wildwarden's holder finds no rival realm to reckon": "its event's",
};
