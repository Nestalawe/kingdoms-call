// A world made after another in one sitting names its companies as if it were the first: the company names
// already drawn are forgotten when a world is made, as the heroes' names are, so the same seed and the same realms give
// the same companies, named alike, whatever world was made before. Unit: the world's making on the engine's modules,
// twice in one process; no turn is played.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Every company's name in a world: each hero's host, each garrison and each guard, in the world's order. */
function theCompaniesNames(G: ReturnType<typeof generateNewGame>): string[] {
  const named = (list: readonly { readonly unitName?: string | undefined }[] | undefined) =>
    (list ?? []).map((a) => a.unitName ?? '');
  return [
    ...G.characters.flatMap((c) => named(c.armies)),
    ...G.world.provinces.flatMap((p) => [...named(p.garrisonArmies), ...named(p.neutralDefenders)]),
  ];
}

test('the same seed and realms give the same company names in a second world made in one sitting', () => {
  kcRng.seed(SEED);
  const setups = generateBotSetups([], 3, 0).map((s) => ({
    ...s,
    gamePlayerId: 'gp' + String(s.id),
    name: s.kingdomName,
  }));
  const aWorld = () => {
    kcRng.seed(SEED);
    return generateNewGame(setups, { cols: 10, rows: 8 }, 999, {});
  };
  const first = theCompaniesNames(aWorld());
  const second = theCompaniesNames(aWorld());
  expect(first.length, 'companies named').toBeGreaterThan(0);
  expect(second, 'the second world').toEqual(first);
});
