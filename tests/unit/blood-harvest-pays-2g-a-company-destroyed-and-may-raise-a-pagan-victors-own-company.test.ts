// Blood Harvest (B-09j item 6; R-375). After a battle a Pagan realm's hero wins, each enemy company destroyed pays the
// realm 2g (the row's; Skull Tithe still adds its own), and for each there is an even chance (kcRng) that one company
// drawn at random among the victor's own companies that can rise rises one quality tier: not an Elite one, and not a
// bound beast, a summoned or charmed company, or a risen skeleton (R-133's rule). An ally's companies never rise: only
// the victor's own host is handed in. A victor of another creed gets nothing, and no die is drawn for him.
// Staged on a world made by the engine from a fixed seed, its realms' creeds set; the victor's host made up; the dice
// fed in order (kcRng.use): for each company destroyed, its chance die, then, when it falls under the chance, the die
// that draws the company.
// Level 1 (unit): bloodHarvest called directly, as both battles call it at a victory. Not lower: it writes the
// treasury, the companies and the battle's lines. Not higher: a battle adds only the dice before it.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import {
  bloodHarvest,
  type ACompanyABloodHarvestMayRaise,
} from '../../src/engine/battle/blood-harvest-and-iron-throne.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import type { Army, GameState } from '../../src/schemas/saved-game-state.ts';

kcRng.seed(1);
const THE_WORLD = JSON.stringify(
  generateNewGame(
    generateBotSetups([], 2, 0).map((b) => ({ ...b, gamePlayerId: 'gp' + String(b.id), name: b.kingdomName })),
    { cols: 8, rows: 6 },
    999,
    { seaPct: 10 },
  ),
);

/** Huntsman Odo's host: Spearmen (Average), Longbows (Veteran), an Elite company, a bound Dire Wolf, a summoned
 *  company and a skeletal one. */
const ODOS_HOST = (): (Army & ACompanyABloodHarvestMayRaise)[] => [
  { type: 'Spearmen', quality: 'Average', race: 'Human', unitName: 'the Ash Spears' },
  { type: 'Yeoman Longbows', quality: 'Veteran', race: 'Human', unitName: 'the Fen Bows' },
  { type: 'Spearmen', quality: 'Elite', race: 'Human', unitName: 'the Old Guard' },
  { type: 'Dire Wolves', quality: 'Veteran', race: 'Wild', unitName: 'the Grey Pack', _wildHuntUntilTurn: 3 },
  { type: 'Spearmen', quality: 'Green', race: 'Human', unitName: 'the Borrowed Spears', _temporary: true },
  { type: 'Spearmen', quality: 'Green', race: 'Human', unitName: 'the Bone Spears', _isSkeletal: true },
];

/** Hollowmere's victory: realm 0 of the creed `creed` (realm 1 Good), its hero's host `host`, `destroyed` enemy
 *  companies, the dice fed in order. Returns the gold it gained, each company's quality, the dice drawn, and the
 *  harvest's lines. */
function aVictory(o: {
  creed: string;
  destroyed: number;
  dice: number[];
  host?: (Army & ACompanyABloodHarvestMayRaise)[];
}) {
  const G = JSON.parse(THE_WORLD) as GameState;
  G.players.forEach((p, i) => {
    p.alignment = i === 0 ? o.creed : 'Good';
    p.gold = 10;
    p.discoveries = [];
  });
  const host = o.host ?? ODOS_HOST();
  const narrative: NarrativeLine[] = [];
  let drawn = 0;
  const was = kcRng.use(() => o.dice[drawn++] ?? Number.NaN);
  try {
    bloodHarvest({ G }, { id: 1, player: 0 }, o.destroyed, narrative, host);
  } finally {
    kcRng.use(was);
  }
  return {
    gold: (G.players[0]?.gold ?? 0) - 10,
    qualities: host.map((a) => a.quality),
    drawn,
    lines: narrative.flatMap((l) => {
      const fact = l as { kind?: string };
      return (fact.kind ?? '').startsWith('the blood harvest') ? [fact] : [];
    }),
  };
}

describe("Huntsman Odo's host wins, and destroys 3 of Sir Holt's companies", () => {
  test('dice 0.2, 0.7, 0.4: 6g; two rises, one tier each, among the Spearmen and the Longbows alone', () => {
    // the first chance (0.2) raises the company the die 0 draws (the Ash Spears); the second (0.7) none; the third
    // (0.4) the one 0.99 draws of the two that can rise (the Fen Bows)
    expect(aVictory({ creed: 'Pagan', destroyed: 3, dice: [0.2, 0, 0.7, 0.4, 0.99] })).toEqual({
      gold: 6,
      qualities: ['Veteran', 'Crack', 'Elite', 'Veteran', 'Green', 'Green'],
      drawn: 5,
      lines: [
        {
          kind: 'the blood harvest claims offerings from the fallen enemy units',
          fallenUnitCount: 3,
          offeringsGold: 6,
        },
        {
          kind: 'the blood harvest raises companies of the victor',
          theRisen: [
            { unitName: 'the Ash Spears', quality: 'Veteran' },
            { unitName: 'the Fen Bows', quality: 'Crack' },
          ],
        },
      ],
    });
  });
  test('every chance missed: 6g, and none rises', () => {
    const v = aVictory({ creed: 'Pagan', destroyed: 3, dice: [0.5, 0.9, 0.7] });
    expect([v.gold, v.qualities, v.drawn, v.lines.length]).toEqual([
      6,
      ['Average', 'Veteran', 'Elite', 'Veteran', 'Green', 'Green'],
      3,
      1,
    ]);
  });
  test('a host with no company that can rise: 6g, and no die drawn to choose one', () => {
    const host: (Army & ACompanyABloodHarvestMayRaise)[] = [
      { type: 'Spearmen', quality: 'Elite', race: 'Human', unitName: 'the Old Guard' },
    ];
    const v = aVictory({ creed: 'Pagan', destroyed: 3, dice: [0.1, 0.1, 0.1], host });
    expect([v.gold, v.qualities, v.drawn]).toEqual([6, ['Elite'], 3]);
  });
});

describe('another creed', () => {
  test("Sir Holt's Brackmoor wins: no gold, no rise, no die", () => {
    const v = aVictory({ creed: 'Good', destroyed: 3, dice: [0.1, 0, 0.1, 0, 0.1, 0] });
    expect([v.gold, v.qualities, v.drawn, v.lines]).toEqual([
      0,
      ['Average', 'Veteran', 'Elite', 'Veteran', 'Green', 'Green'],
      0,
      [],
    ]);
  });
});
