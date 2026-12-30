// The flags of the hosts in a province of the map (R-570), and the row of marks at the hex's bottom left they stand in.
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

/** Where the row's first mark stands, from the hex's middle. */
const THE_FIRST_MARKS_PLACE = -14;
/** The room each mark takes at its full size, with a margin for the wider emoji of other computers' fonts. */
const THE_ROOM_OF_EACH_MARK: Readonly<Record<AMarkOfTheRow, number>> = {
  dead: 4.8,
  flag: 6.3,
  otherFlag: 6.3,
  wonder: 10.8,
  ritual: 10.8,
  barrow: 9,
};
/** Where a row with the extra flag ends, from the hex's middle: short of the race's badge, or of a garrison's shield. */
const THE_ROWS_END = { withNoGarrison: 11.2, beforeAGarrisonsShield: 6.4 };

/** Where each mark of the row stands, from the hex's middle, and the share of its full size it is drawn at. Without the
 *  extra flag, up to four stand nine apart and five seven apart, at full size. With it, each takes its own room, and all
 *  shrink together where they would pass the row's end. */
export function theRowOfMarks(
  marks: TheMarksOfTheRow,
  aGarrisonStandsHere: boolean,
): { readonly across: Readonly<Partial<Record<AMarkOfTheRow, number>>>; readonly scale: number } {
  const standing = THE_ROWS_MARKS.filter((k) => marks[k]);
  const across: Partial<Record<AMarkOfTheRow, number>> = {};
  if (!marks.otherFlag) {
    const step = standing.length === THE_ROWS_MARKS.length - 1 ? 7 : 9;
    standing.forEach((k, i) => (across[k] = THE_FIRST_MARKS_PLACE + step * i));
    return { across, scale: 1 };
  }
  // (a flag that stands first keeps the place it has in the other hexes)
  const start = THE_FIRST_MARKS_PLACE - THE_ROOM_OF_EACH_MARK.flag / 2;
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
