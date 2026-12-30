// The flags of the hosts in a province of the map (R-570), the row of marks at the hex's bottom left they stand in, and the
// place of a fight's crossed swords.
// A province flies the player's own flag where he has an army, and at most one other: the largest other host's. Both
// functions read plain values the report already shows, so a flag gives nothing new away.
import {
  THE_MOST_UNITS_EACH_BAND_OF_AN_ARMYS_SIZE_NAMES,
  THE_WORDS_OF_EACH_BAND_OF_AN_ARMYS_SIZE,
} from '../../content/the-sight-rules-numbers-an-armys-size-band-spotting-an-enemy-in-an-owned-province-and-a-spys-success.ts';

/** The flag of a local chieftain or a wandering hero: grey, as he serves no realm. Lighter than the realms'
 *  slate, so the two can't be confused. */
export const THE_GREY_OF_A_FLAG_OF_NO_REALM = '#b8b8b8';

/** A hero the map shows in a province, as his host's flag reads him. */
interface AHeroWhoMayFlyAFlag {
  readonly isOwn?: unknown;
  readonly isWanderer?: unknown;
  readonly isNeutralGuard?: unknown;
  readonly ownerName?: string | null | undefined;
  readonly ownerColor?: string | null | undefined;
  /** The rough size of his host, in the band's words. */
  readonly armyBand?: string | undefined;
}
/** A realm as every report lists it: its colour, the list in the seats' order. */
interface ARealmInItsSeat {
  readonly color?: string | null | undefined;
}

const THE_MOST = THE_MOST_UNITS_EACH_BAND_OF_AN_ARMYS_SIZE_NAMES;
const THE_WORDS = THE_WORDS_OF_EACH_BAND_OF_AN_ARMYS_SIZE;
/** The units a host of each rough size is reckoned at: its band's middle, a vast host at its least (as the computer
 *  realms reckon one: R-507). */
const THE_UNITS_EACH_ROUGH_SIZE_IS_RECKONED_AT: ReadonlyMap<string, number> = new Map([
  [THE_WORDS.aSmallEscort, Math.round((1 + THE_MOST.aSmallEscort) / 2)],
  [THE_WORDS.aModestBand, Math.round((THE_MOST.aSmallEscort + 1 + THE_MOST.aModestBand) / 2)],
  [THE_WORDS.aSizeableHost, Math.round((THE_MOST.aModestBand + 1 + THE_MOST.aSizeableHost) / 2)],
  [THE_WORDS.aLargeHost, Math.round((THE_MOST.aSizeableHost + 1 + THE_MOST.aLargeHost) / 2)],
  [THE_WORDS.aVastHost, THE_MOST.aLargeHost + 1],
]);

/** The colour of the flag of the largest host in a province that isn't the player's own, or null where the report shows
 *  none: a realm's colour, as its hero's marker has it, or the grey of a hero of no realm. A realm's
 *  size is its heroes' rough sizes added; of two alike, the first seat's flies, a hero of no realm's last. */
export function theColourOfTheOtherHostsFlag(
  heroes: readonly AHeroWhoMayFlyAFlag[] | null | undefined,
  theRealmsInTheirSeats: readonly (ARealmInItsSeat | null | undefined)[] | null | undefined,
): string | null {
  const theRealms = theRealmsInTheirSeats ?? [];
  const theHosts = new Map<string, { colour: string; units: number; seat: number }>();
  (heroes ?? []).forEach((c, i) => {
    const units = THE_UNITS_EACH_ROUGH_SIZE_IS_RECKONED_AT.get(c.armyBand ?? '') ?? 0;
    if (c.isOwn || units === 0) return;
    if (c.isNeutralGuard || c.isWanderer) {
      // a hero of no realm leads for himself
      theHosts.set(`no realm ${String(i)}`, {
        colour: THE_GREY_OF_A_FLAG_OF_NO_REALM,
        units,
        seat: theRealms.length + 1,
      });
      return;
    }
    if (!c.ownerColor) return;
    const realm = `realm ${c.ownerName ?? ''} ${c.ownerColor}`;
    const itsSeat = theRealms.findIndex((k) => k?.color === c.ownerColor);
    const host = theHosts.get(realm);
    theHosts.set(realm, {
      colour: c.ownerColor,
      units: (host?.units ?? 0) + units,
      seat: itsSeat < 0 ? theRealms.length : itsSeat,
    });
  });
  const [theLargest] = [...theHosts.values()].sort((a, b) => b.units - a.units || a.seat - b.seat);
  return theLargest?.colour ?? null;
}

/** The marks of the bottom-left row, in the order they stand: the fallen hero, the player's flag, the other host's, the
 *  Wonder, the ritual site and the barrow. */
const THE_ROWS_MARKS = ['dead', 'flag', 'otherFlag', 'wonder', 'ritual', 'barrow'] as const;
type AMarkOfTheRow = (typeof THE_ROWS_MARKS)[number];
export type TheMarksOfTheRow = Readonly<Record<AMarkOfTheRow, boolean>>;

/** Where a flag that stands first in the row stands, from the hex's middle. */
const THE_PLACE_OF_A_FLAG_THAT_STANDS_FIRST = -14;
/** How far below the hex's middle the line the row's marks stand on is: their feet stay above the province's name. */
export const THE_LINE_THE_ROWS_MARKS_STAND_ON = 11.75;
/** The room each mark takes at its full size, with a margin for the wider emoji of other computers' fonts. */
const THE_ROOM_OF_EACH_MARK: Readonly<Record<AMarkOfTheRow, number>> = {
  dead: 4.8,
  flag: 6.3,
  otherFlag: 6.3,
  wonder: 10.8,
  ritual: 10.8,
  barrow: 9,
};
/** Where the row ends, from the hex's middle: short of the race's badge, or of a garrison's shield. */
const THE_ROWS_END = { withNoGarrison: 11.2, beforeAGarrisonsShield: 6.4 };

/** Where each mark of the row stands, from the hex's middle, and the share of its full size it is drawn at: each takes
 *  its own room, and all shrink together where they would pass the row's end. */
export function theRowOfMarks(
  marks: TheMarksOfTheRow,
  aGarrisonStandsHere: boolean,
): { readonly across: Readonly<Partial<Record<AMarkOfTheRow, number>>>; readonly scale: number } {
  const standing = THE_ROWS_MARKS.filter((k) => marks[k]);
  const across: Partial<Record<AMarkOfTheRow, number>> = {};
  const start = THE_PLACE_OF_A_FLAG_THAT_STANDS_FIRST - THE_ROOM_OF_EACH_MARK.flag / 2;
  const end = aGarrisonStandsHere ? THE_ROWS_END.beforeAGarrisonsShield : THE_ROWS_END.withNoGarrison;
  const scale = Math.min(1, (end - start) / standing.reduce((sum, k) => sum + THE_ROOM_OF_EACH_MARK[k], 0));
  let edge = start;
  for (const k of standing) {
    const room = THE_ROOM_OF_EACH_MARK[k] * scale;
    across[k] = edge + room / 2;
    edge += room;
  }
  return { across, scale };
}

/** Where the crossed swords stand, from the hex's middle, and their size: red for a battle, purple for a duel, side by
 *  side where a province saw both. They have the middle of the hex, the one part no other icon takes: below the heroes'
 *  markers, above the bottom row, the capital's crown on their left and holy ground's sparkles on their right. Under
 *  Terror they are smaller, above its skulls. */
export function thePlaceOfTheSwords(
  aBattle: boolean,
  aDuel: boolean,
  terrorStandsHere: boolean,
): { readonly battle: number; readonly duel: number; readonly down: number; readonly size: number } {
  const size = terrorStandsHere ? 5.2 : 9;
  const apart = aBattle && aDuel ? size * 0.46 : 0;
  return { battle: -apart, duel: apart, down: terrorStandsHere ? -1.8 : 2.2, size };
}
