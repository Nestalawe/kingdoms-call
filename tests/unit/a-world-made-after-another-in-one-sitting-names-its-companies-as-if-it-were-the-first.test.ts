// A world made after another in one sitting names its companies as if it were the first: the company names
// already drawn are forgotten when a world is made, as the heroes' names are, so the same seed and the same realms give
// the same companies, named alike, whatever world was made before. And no hero takes a king's name, nor a computer
// king the wanderer's: the set-up keeps every realm's king's name back once it has forgotten the old ones, and
// the bots' set-up keeps the wanderer's back before it names a king. Unit: the world's making and its set-up (S0) on
// the engine's modules, twice in one process; no turn is played, and the two name cases rest on no die.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { ALL_HERO_FIRSTS, _usedHeroEpithets, _usedHeroFirsts, _usedHeroNames } from '../../src/engine/names.ts';
import { theSetUpTheMapsGridAndTheProvincesNames } from '../../src/engine/world/the-worlds-making/s00-the-set-up-the-maps-grid-and-the-provinces-names.ts';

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

test("the set-up keeps a realm's king's name back: whole, his first name and his epithet", () => {
  theSetUpTheMapsGridAndTheProvincesNames({
    setupPlayers: [{ id: 0, name: 'Highmere', kingName: 'Aldric the Bold', race: 'Human', alignment: 'Lawful' }],
    sz: { cols: 4, rows: 4 },
    genOpts: {},
  });
  expect([
    _usedHeroNames.has('Aldric the Bold'),
    _usedHeroFirsts.has('Aldric'),
    _usedHeroEpithets.has('the Bold'),
  ]).toEqual([true, true, true]);
});

test("a computer king never takes the wanderer's first name, even when it is the last one free", () => {
  // every other first name is a player king's, which the bots' set-up keeps back (R-495)
  const players = ALL_HERO_FIRSTS.filter((first) => first !== 'Garreth').map((first) => ({ kingName: first }));
  kcRng.seed(SEED);
  const [bot] = generateBotSetups(players, 1, players.length);
  expect(bot?.kingName.split(' ')[0]).not.toBe('Garreth');
});
