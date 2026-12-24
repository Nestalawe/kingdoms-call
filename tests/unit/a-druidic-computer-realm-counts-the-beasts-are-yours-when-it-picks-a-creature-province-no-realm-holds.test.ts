// A Druidic computer realm counts "The beasts are yours" when it picks a target (R-353). Attacking a
// Creature province no realm holds, a Druidic realm's forces fight at its row's factor. A computer realm's host weighing
// an attack (botScanTargets, src/engine/bots/specialists.ts) asks the same rule (the whole-force runner) with the
// province as its map shows it: no holder, its folk and its beasts. So a Druidic host takes such a province with a
// smaller host than a Neutral one needs (Neutral: its creed lifts no skill a battle counts, where Good's lifts Tactical,
// KD-477), and the factor counts nowhere else.
// Level 1 (unit): the choice and the factor called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the choice reads the realm's view of the
// target, its holder, its folk and its defenders.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botScanTargets } from '../../src/engine/bots/specialists.ts';
import {
  botBattleForce,
  botTargetDefence,
  botTuning,
  theBeastsAreYoursAsTheComputerRealmKnowsIt,
} from '../../src/engine/bots/intel.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const aBear = (n: number) => ({
  type: 'Great Bears',
  quality: 'Average',
  race: 'Primal:Great Bear',
  unitName: `the Bears of the Hollow ${String(n)}`,
});

/** Realm 0 (its creed given) holds the middle province, its host of `troops` companies there, and a lone scout stands in
 *  the province beside it: Bear country (its beasts given), held by realm 1 (four companies of Great Bears its garrison)
 *  or by no realm (a guard of no realm there, leading twelve). The rest of the ring is its own. */
function theBoard(mine: string, troops: number, opts: { theBeasts?: string; heldByRealm1?: boolean } = {}) {
  const b = aBotBoard(SEED);
  b.G.turn = 10;
  b.G.relations = { ...b.G.relations, '0-1': 'enemy' };
  b.own(b.X, 0);
  const target = b.must(b.ring1[0], 'neighbour');
  b.ring1.forEach((p) => {
    if (p !== target) b.own(p, 0);
  });
  const theBeasts = opts.theBeasts ?? 'Great Bears';
  Object.assign(target, { tax: 6, race: 'Primal:Great Bear', armyTypes: [theBeasts] });
  if (opts.heldByRealm1) {
    b.own(target, 1);
    target.garrisonArmies = [1, 2, 3, 4].map(aBear);
  } else {
    const theGuard = b.hero({ player: 1, at: target });
    Object.assign(theGuard, { player: null, armies: Array.from({ length: 12 }, (_, n) => aBear(n)) });
  }
  Object.assign(b.must(b.G.players[0], 'realm 0'), { alignment: mine, race: 'Human', _encountered: [1] });
  Object.assign(b.must(b.G.players[1], 'realm 1'), { alignment: 'Neutral', race: 'Human', _encountered: [0] });
  const staged = b.hero({ player: 0, at: b.X, troops });
  b.hero({ player: 0, at: target });
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  const input = theInputAComputerRealmPlansFrom(G, 0);
  const c = b.must(
    G.characters.find((x) => x.id === staged.id),
    'host',
  );
  const P = b.must(G.world.provinces[b.X.id], 'middle province');
  return { input, c, P, target: b.must(G.world.provinces[target.id], 'the target') };
}

/** Whether realm 0's host of `troops` companies attacks the target. */
function doesItAttack(mine: string, troops: number): boolean {
  const { input, c, P, target } = theBoard(mine, troops);
  const r = botScanTargets(
    input,
    c,
    P,
    botBattleForce(input, c, null, 'plain', undefined),
    botTuning(input, 0),
    new Set([P.id]),
  );
  return r.best?.N.id === target.id;
}

describe('"The beasts are yours" as a computer realm weighs it', () => {
  const theFactor = ALIGNMENT_ABILITIES['the-beasts-are-yours'].theNumbers.theStrengthInCreatureCountry.value;

  test("a Druidic realm's factor attacking Creature country no realm holds, and none elsewhere", () => {
    expect(ALIGNMENT_ABILITIES['the-beasts-are-yours'].alignment).toBe('Druidic');
    const factor = (mine: string, opts: { theBeasts?: string; heldByRealm1?: boolean } = {}) => {
      const { input, target } = theBoard(mine, 3, opts);
      return theBeastsAreYoursAsTheComputerRealmKnowsIt(input, target);
    };
    expect(factor('Druidic')).toBe(theFactor);
    expect(factor('Good')).toBe(1);
    expect(factor('Druidic', { heldByRealm1: true })).toBe(1);
    // Monster country is Dominion of the Pits', not this
    expect(factor('Druidic', { theBeasts: 'Cave Trolls' })).toBe(1);
  });

  test('a Druidic host attacks it with a smaller host than a Neutral host needs', () => {
    const { input, target } = theBoard('Neutral', 3);
    expect(botTargetDefence(input, target), 'the target is defended').toBeGreaterThan(0);
    const SIZES = Array.from({ length: 24 }, (_, i) => i + 1);
    const theFewestThatAttack = (mine: string) => SIZES.find((troops) => doesItAttack(mine, troops)) ?? null;
    const druidic = theFewestThatAttack('Druidic');
    const neutral = theFewestThatAttack('Neutral');
    expect(druidic).not.toBeNull();
    expect(neutral).not.toBeNull();
    expect(druidic ?? 0).toBeLessThan(neutral ?? 0);
  });
});
