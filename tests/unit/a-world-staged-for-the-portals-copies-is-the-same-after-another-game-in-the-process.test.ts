// A world staged for the player portal's copies is the same world after another game in the process (B-31's sweep).
// The copies' staged worlds (tests/lib/the-worlds-and-the-checks-of-the-portals-forecasts-and-copies-against-the-turn.ts)
// are made from a fixed seed, but the engine keeps the names it has given from world to world, and a world drawing a
// name already given draws again, which moves every draw after it (other names, lairs and province races). World-making
// now empties every list of names given before it starts (its first stage, S0, the companies' names among them), so
// the same seed makes the same world whatever the process made before; this case keeps it so.
// Level 1 (unit): the staged world and generateNewGame on the engine's modules. Not lower: the lists are the engine's,
// and what moves is a world the engine makes.
// - kinWorld (one of the staged worlds) made, then a bot game of three realms made, then kinWorld made again: the two
//   staged worlds are the same, every name, lair and province race.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { kinWorld } from '../lib/the-worlds-and-the-checks-of-the-portals-forecasts-and-copies-against-the-turn.ts';

test('a staged world made after another game in the process is the same world', () => {
  const first = JSON.stringify(kinWorld());
  const setups = generateBotSetups([], 3, 0).map((s) => ({
    ...s,
    gamePlayerId: 'gp' + String(s.id),
    name: s.kingdomName,
  }));
  const logged = console.log;
  console.log = () => undefined;
  try {
    generateNewGame(setups, { cols: 10, rows: 8 }, 999, {});
  } finally {
    console.log = logged;
  }
  expect(JSON.stringify(kinWorld()) === first, 'the staged world after another game is the one made before it').toBe(
    true,
  );
});
