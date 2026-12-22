// The boards a case is staged on start as the game could (B-31's sweep): the turn's board
// (tests/lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts, its heroes from
// tests/lib/the-board-a-case-is-staged-on-either-way.ts) and the bots' board
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts) hold only what a game can hold.
// Level 1 (unit): the boards on the engine's modules. Not lower: a board is a world the engine makes, then staged.
// - A hero stood on either board with companies and no grade asked leads companies of a grade the game knows
//   (KC_QUALITY_TIERS): until B-31's sweep they were "Regular", which no rule reads, so a Blood Offering or a battle's
//   grade bonus did nothing to them.
// - The turn's board made from two seeds starts its realms alike: each Divine, Human, with no discoveries and 20g, its
//   home away from the middle, and no realm has visited or explored a province of the middle. Until B-31's sweep the
//   board kept the realms as the seed dealt them, so a case leaning on them passed on one seed and failed on another.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { KC_QUALITY_TIERS } from '../../src/content/kingdoms-call-data.ts';
import { hero } from '../lib/the-board-a-case-is-staged-on-either-way.ts';
import {
  board,
  botWorld,
  loadTheEngineOnItsModules,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const THE_GRADES: readonly string[] = KC_QUALITY_TIERS;

describe('a hero stood on a board leads companies of a grade the game knows', () => {
  test("on the turn's board", async () => {
    const engine = await loadTheEngineOnItsModules({ seed: SEED });
    const b = board(engine, botWorld(engine, 3, { cols: 12, rows: 8 }, { seaPct: 20 }), 2);
    const grades = hero(b, { player: 0, at: b.X, troops: 2 }).armies.map((u) => u.quality);
    expect(grades).toHaveLength(2);
    for (const grade of grades) expect(THE_GRADES).toContain(grade);
  });

  test("on the bots' board", () => {
    const b = aBotBoard(SEED);
    const grades = b.hero({ player: 0, at: b.X, troops: 2 }).armies.map((u) => u.quality);
    expect(grades).toHaveLength(2);
    for (const grade of grades) expect(THE_GRADES).toContain(grade);
  });
});

describe("the turn's board starts its realms alike whatever the seed", () => {
  /** What a case may lean on of the realms, on a board made from `seed`. */
  const theRealmsOf = async (seed: number) => {
    const engine = await loadTheEngineOnItsModules({ seed });
    const b = board(engine, botWorld(engine, 3, { cols: 12, rows: 8 }, { seaPct: 20 }), 2);
    return {
      realms: b.G.players.map((pl) => ({
        alignment: pl['alignment'],
        race: pl['race'],
        discoveries: pl['discoveries'],
        gold: pl['gold'],
        homeAwayFromTheMiddle: !b.near.some((p) => p.id === pl['homeProvinceId']),
      })),
      seenOfTheMiddle: b.near.flatMap((p) => [
        ...(p.visitedBy ?? []).map((pi) => `${p.name} visited by ${String(pi)}`),
        ...Object.keys(p['exploredBy'] ?? {}).map((pi) => `${p.name} explored by ${pi}`),
      ]),
    };
  };

  test('from two seeds, the realms are the same and the middle unseen', async () => {
    const one = await theRealmsOf(SEED);
    const other = await theRealmsOf(SEED + 1);
    expect(one.realms).toHaveLength(3);
    for (const realm of [...one.realms, ...other.realms])
      expect(realm).toEqual({
        alignment: 'Divine',
        race: 'Human',
        discoveries: [],
        gold: 20,
        homeAwayFromTheMiddle: true,
      });
    expect([...one.seenOfTheMiddle, ...other.seenOfTheMiddle]).toEqual([]);
  });
});
