// R-570: on the map, a province flies a flag for the largest host there that isn't the player's own: another realm's
// heroes leading units, in that realm's colour, or a local chieftain or a wandering hero
// leading his, in grey. "Largest" is read from the
// rough sizes the report shows (R-259's bands), never a true number (R-507). And the bottom-left row of marks: each in
// a place of its own, inside the hex, with the extra flag in it.
// Level 1 (unit): both are functions of plain values; that the map draws what they answer is the page test's
// (the-player-portals-map-hero-order-and-icons-on-the-values-handed-them). No world, dice or seeded input.
import { describe, expect, test } from 'vitest';
import {
  THE_GREY_OF_A_FLAG_OF_NO_REALM,
  theColourOfTheOtherHostsFlag,
  theRowOfMarks,
  type TheMarksOfTheRow,
} from '../../src/ui/player/the-flags-of-the-hosts-in-a-province-and-the-row-of-marks-they-stand-in.ts';

const ESCORT = 'a small escort (a few units)';
const BAND = 'a modest band';
const SIZEABLE = 'a sizeable host';
const LARGE = 'a large host';
const VAST = 'a vast host';
/** The realms in their seats' order, as every report lists them. */
const SEATS = [
  { index: 0, name: 'Aldermark', color: '#fcb4c0' },
  { index: 1, name: 'Grimholt', color: '#906090' },
  { index: 2, name: 'Vesk', color: '#0cb478' },
];
const grimholt = (armyBand?: string) => ({ ownerName: 'Grimholt', ownerColor: '#906090', armyBand });
const vesk = (armyBand?: string) => ({ ownerName: 'Vesk', ownerColor: '#0cb478', armyBand });
const chieftain = (armyBand?: string) => ({ isWanderer: true, isNeutralGuard: true, armyBand });
/** A hero as the report's map lists him: with his count, where he is the player's own or the report is an old one. */
type AHeroOfTheMap = NonNullable<Parameters<typeof theColourOfTheOtherHostsFlag>[0]>[number] & {
  readonly armyCount?: number;
};
const wanderer = (armyBand?: string) => ({ isWanderer: true, armyBand });
const flag = (...heroes: readonly AHeroOfTheMap[]) => theColourOfTheOtherHostsFlag(heroes, SEATS);

describe("the other host's flag", () => {
  test("a realm's hero leading units: his realm's colour; a chieftain's host and a wandering hero's: grey", () => {
    expect(flag(grimholt(BAND))).toBe('#906090');
    expect(flag(chieftain(BAND))).toBe(THE_GREY_OF_A_FLAG_OF_NO_REALM);
    expect(flag(wanderer(BAND))).toBe(THE_GREY_OF_A_FLAG_OF_NO_REALM);
    expect(flag(grimholt(BAND), wanderer(SIZEABLE)), 'the largest host is his').toBe(THE_GREY_OF_A_FLAG_OF_NO_REALM);
  });

  test('no flag where the report shows no host: no hero, one who leads none, or your own', () => {
    expect(theColourOfTheOtherHostsFlag(undefined, SEATS)).toBeNull();
    expect(flag()).toBeNull();
    expect(flag(grimholt('no armies'), chieftain('no armies'), wanderer('no armies'))).toBeNull();
    expect(flag(grimholt())).toBeNull();
    expect(flag({ isOwn: true, ownerName: 'Aldermark', ownerColor: '#fcb4c0', armyCount: 9 })).toBeNull();
  });

  test('a true number is never read, only the rough size', () => {
    expect(flag({ ...grimholt(), armyCount: 30 }), 'a number with no rough size').toBeNull();
    expect(flag({ ...grimholt(ESCORT), armyCount: 30 }, { ...vesk(BAND), armyCount: 3 })).toBe('#0cb478');
  });

  test.each([
    [ESCORT, BAND],
    [BAND, SIZEABLE],
    [SIZEABLE, LARGE],
    [LARGE, VAST],
  ])('%s is smaller than %s, whichever is listed first', (smaller, larger) => {
    expect(flag(grimholt(smaller), vesk(larger))).toBe('#0cb478');
    expect(flag(vesk(larger), grimholt(smaller))).toBe('#0cb478');
    expect(flag(grimholt(smaller), chieftain(larger))).toBe(THE_GREY_OF_A_FLAG_OF_NO_REALM);
  });

  test("two heroes of one realm: their hosts' rough sizes are added", () => {
    expect(flag(grimholt(SIZEABLE), vesk(SIZEABLE), vesk(ESCORT))).toBe('#0cb478');
    expect(flag(grimholt(LARGE), vesk(BAND), vesk(BAND)), 'two modest bands are still fewer').toBe('#906090');
  });

  test("hosts of one rough size: the realms' seats decide, a hero of no realm last, never the order they are listed in", () => {
    expect(flag(vesk(BAND), grimholt(BAND))).toBe('#906090');
    expect(flag(grimholt(BAND), vesk(BAND))).toBe('#906090');
    expect(flag(chieftain(BAND), vesk(BAND))).toBe('#0cb478');
    expect(flag(wanderer(BAND), vesk(BAND))).toBe('#0cb478');
  });
});

describe('the bottom-left row', () => {
  const NONE: TheMarksOfTheRow = {
    dead: false,
    flag: false,
    otherFlag: false,
    wonder: false,
    ritual: false,
    barrow: false,
  };
  const ALL: TheMarksOfTheRow = { dead: true, flag: true, otherFlag: true, wonder: true, ritual: true, barrow: true };
  /** Half of each mark's width as Chromium draws it, for its size on the hex (9; the fallen hero's skull 6). */
  const HALF = { dead: 2.4, flag: 2.52, otherFlag: 2.52, wonder: 4.14, ritual: 4.37, barrow: 4.5 };
  const KEYS = ['dead', 'flag', 'otherFlag', 'wonder', 'ritual', 'barrow'] as const;
  /** Every row the extra flag can stand in, with and without a garrison's shield at the row's end. */
  const everyRow = Array.from({ length: 64 }, (_, n) =>
    Object.fromEntries(KEYS.map((k, i) => [k, Boolean(n & (1 << i))])),
  )
    .map((m) => ({ ...NONE, ...m }))
    .filter((m) => m.otherFlag);

  test('without the extra flag the row stands as it did: nine apart, and seven when all five marks stand', () => {
    expect(theRowOfMarks({ ...NONE, flag: true, ritual: true }, false)).toEqual({
      across: { flag: -14, ritual: -5 },
      scale: 1,
    });
    expect(theRowOfMarks({ ...ALL, otherFlag: false }, false)).toEqual({
      across: { dead: -14, flag: -7, wonder: 0, ritual: 7, barrow: 14 },
      scale: 1,
    });
  });

  test('your flag and the other side by side, at full size, yours first', () => {
    const { across, scale } = theRowOfMarks({ ...NONE, flag: true, otherFlag: true }, true);
    expect(scale).toBe(1);
    expect(across.flag).toBeCloseTo(-14);
    expect(across.otherFlag).toBeCloseTo(-7.7);
  });

  test.each([false, true])(
    'every row with the extra flag: in order, none over another (a garrison: %s)',
    (garrison) => {
      expect(everyRow).toHaveLength(32);
      // the sides of the hex at the row's height, and the garrison's shield, whose left edge is 6.7 from the middle
      const theRightEdge = garrison ? 6.7 : 17.3;
      for (const marks of everyRow) {
        const { across, scale } = theRowOfMarks(marks, garrison);
        expect(Object.keys(across)).toEqual(KEYS.filter((k) => marks[k]));
        expect(scale, 'still large enough to read').toBeGreaterThan(0.45);
        let theLastEdge = -17.3;
        for (const k of KEYS) {
          const at = across[k];
          if (at === undefined) continue;
          expect(at - HALF[k] * scale, `${k} in ${JSON.stringify(marks)}`).toBeGreaterThanOrEqual(theLastEdge);
          theLastEdge = at + HALF[k] * scale;
        }
        expect(theLastEdge, JSON.stringify(marks)).toBeLessThanOrEqual(theRightEdge);
      }
    },
  );
});
