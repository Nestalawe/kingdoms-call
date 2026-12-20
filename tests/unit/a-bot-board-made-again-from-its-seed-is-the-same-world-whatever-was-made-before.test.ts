// A bot board made again from its seed is the same world, whatever was made before it. The bots' unit tests
// stage their cases on `aBotBoard(SEED)` (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts); a case must
// see the same world whether it runs alone or after others. Checked here: the world, the next die drawn after it, and
// the first hero a case stands on it, each the same after other boards and other realms' names were made.
// Level 1 (unit): the board is made on the engine's modules, in this process; a lower level can't make a world.
import { describe, expect, it } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { kcRng } from '../../src/engine/rng.ts';

const SEED = 4242;

/** What a case sees of a board: its world, the next die, and the first hero it stands. */
function whatACaseSees(seed: number) {
  const b = aBotBoard(seed);
  const theWorld = JSON.stringify(b.G);
  const theNextDie = kcRng();
  const theFirstHero = b.hero({ player: 0, at: b.X });
  return { theWorld, theNextDie, theFirstHero: { id: theFirstHero.id, name: theFirstHero.name } };
}

describe('a bot board made again from its seed', () => {
  it('is the same world after another board and other realms were made', () => {
    const first = whatACaseSees(SEED);
    aBotBoard(SEED + 1);
    kcRng.seed(SEED + 2);
    generateBotSetups([], 6, 0);
    const again = whatACaseSees(SEED);
    expect(again.theWorld).toBe(first.theWorld);
    expect(again.theNextDie).toBe(first.theNextDie);
    expect(again.theFirstHero).toEqual(first.theFirstHero);
  });

  it("gives each realm a name of its own, and another seed's board is another world", () => {
    const b = aBotBoard(SEED);
    const names = b.G.players.map((p) => p.name);
    expect(new Set(names).size).toBe(names.length);
    expect(JSON.stringify(aBotBoard(SEED + 1).G)).not.toBe(JSON.stringify(aBotBoard(SEED).G));
  });
});
