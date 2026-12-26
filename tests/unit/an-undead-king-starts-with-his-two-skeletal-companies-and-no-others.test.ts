// An Undead king starts with his two skeletal companies and no others (R-523; the batch of 26 December 2026,
// item 6). Before it he started with four: two of his realm's own race, as every king has, and the two skeletal ones
// besides.
// - A new world (the world's making called on fixed seeds) with one Undead realm among three others: the Undead king
//   leads exactly two companies, both skeletal Shieldwall Levies of the risen dead; every other king leads exactly
//   two, of his own race, none skeletal.
// - The row's fact, read as the world's making reads it: only a king of the row's alignment has his own companies
//   replaced.
// An "always": it holds by construction, whatever the dice; the seeds only vary the worlds.
// Level 1 (unit): the world's making is called directly, no turn played. Not lower: a king's companies are worked
// out inside the world's making. Not higher: no turn is needed.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { doTheSkeletalCompaniesAKingOfTheAlignmentStartsWithReplaceHisOwn } from '../../src/engine/rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';

const consoleLog = console.log;
const consoleWarn = console.warn;
beforeAll(() => {
  console.log = () => undefined;
  console.warn = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
  console.warn = consoleWarn;
});

const THE_REALMS = ['Undead', 'Good', 'Evil', 'Neutral'] as const;

/** A world of four realms, the first Undead, from `seed`. */
function aWorld(seed: number): GameState {
  kcRng.seed(seed);
  const G: unknown = generateNewGame(
    generateBotSetups([], THE_REALMS.length, 0).map((b, i) => ({
      ...b,
      alignment: THE_REALMS[i] ?? 'Neutral',
      gamePlayerId: 'gp' + String(b.id),
      name: b.kingdomName,
    })),
    { cols: 14, rows: 10 },
    999,
    { seaPct: 30 },
  );
  return JSON.parse(JSON.stringify(G)) as GameState;
}

describe('a new world with an Undead realm', () => {
  for (const seed of [1, 2, 3, 4, 5, 6])
    test(`seed ${String(seed)}: the Undead king leads his two skeletal companies only, every other king two of his race`, () => {
      const G = aWorld(seed);
      const whatEachKingLeads = G.players.map((realm) => ({
        alignment: realm.alignment,
        companies: (G.characters[realm.king]?.armies ?? []).map((a) => ({
          type: a.type === 'Shieldwall Levies' && a._isSkeletal === true ? 'Skeletal Shieldwall Levies' : 'another',
          skeletal: a._isSkeletal === true,
          ofTheKingsRace: a.race === realm.race,
          race: a._isSkeletal === true ? a.race : 'his own or another',
        })),
      }));
      const skeletal = { type: 'Skeletal Shieldwall Levies', skeletal: true, ofTheKingsRace: false, race: 'Undead' };
      const hisOwn = { type: 'another', skeletal: false, ofTheKingsRace: true, race: 'his own or another' };
      expect(whatEachKingLeads).toEqual(
        THE_REALMS.map((alignment) => ({
          alignment,
          companies: alignment === 'Undead' ? [skeletal, skeletal] : [hisOwn, hisOwn],
        })),
      );
    });
});

test("the row's fact: only an Undead king's skeletal companies replace his realm's own", () => {
  const all = ['Divine', 'Good', 'Druidic', 'Neutral', 'Pagan', 'Evil', 'Undead', '', null, undefined];
  expect(all.map((a) => doTheSkeletalCompaniesAKingOfTheAlignmentStartsWithReplaceHisOwn(a))).toEqual(
    all.map((a) => a === 'Undead'),
  );
});
