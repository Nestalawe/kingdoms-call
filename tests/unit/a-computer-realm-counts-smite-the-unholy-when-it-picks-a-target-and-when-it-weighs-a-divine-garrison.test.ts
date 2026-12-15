// Smite the Unholy where the computer realms choose (B-09d, R-290; the bots' estimates left it out): a Divine bot's
// host weighing an attack on a province (botScanTargets, src/engine/bots/specialists.ts) counts the rule's factor
// against the province's holder, so it takes from an Undead realm what it leaves a Neutral realm holding; and a
// Divine realm's garrison is weighed with the factor against the realm that would attack it (botTargetDefence,
// src/engine/bots/intel.ts).
// Level 1 (unit): the two functions called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the choice reads the realm's view of the
// target, its holder's creed and its garrison.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botScanTargets } from '../../src/engine/bots/specialists.ts';
import { botBattleForce, botTargetDefence, botTuning } from '../../src/engine/bots/intel.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const aCompany = (n: number) => ({
  type: 'Men-at-Arms',
  quality: 'Regular',
  race: 'Human',
  unitName: `Watch of the Gate ${String(n)}`,
});

/** Realm 0 (its creed given) holds the middle province, its host of `troops` companies there; realm 1 (its creed
 *  given), at war with it, holds a rich province beside it with six garrison companies; the rest of the ring is poor
 *  unowned land. */
function theBoard(mine: string, theirs: string, troops: number, opts: { aScoutStandsInTheTarget?: boolean } = {}) {
  const b = aBotBoard(SEED);
  b.G.turn = 10;
  b.G.relations = { ...b.G.relations, '0-1': 'enemy' };
  b.own(b.X, 0);
  b.ring1.forEach((p) => {
    p.tax = 1;
  });
  const target = b.must(b.ring1[0], 'neighbour');
  b.own(target, 1);
  target.tax = 9;
  target.garrisonArmies = [1, 2, 3, 4, 5, 6].map(aCompany);
  Object.assign(b.must(b.G.players[0], 'realm 0'), { alignment: mine, race: 'Human', _encountered: [1] });
  Object.assign(b.must(b.G.players[1], 'realm 1'), { alignment: theirs, race: 'Human', _encountered: [0] });
  const staged = b.hero({ player: 0, at: b.X, troops });
  if (opts.aScoutStandsInTheTarget) b.hero({ player: 0, at: target });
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
function doesItAttack(mine: string, theirs: string, troops: number): boolean {
  const { input, c, P, target } = theBoard(mine, theirs, troops);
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

describe("a Divine computer realm's host counts Smite the Unholy against the holder of a target", () => {
  const SIZES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
  /** The fewest companies from which the host attacks the target, of the sizes tried. */
  const theFewestThatAttack = (mine: string, theirs: string) =>
    SIZES.find((troops) => doesItAttack(mine, theirs, troops)) ?? null;

  test('it attacks an Undead realm with a smaller host than it needs against a Neutral realm', () => {
    const againstUndead = theFewestThatAttack('Divine', 'Undead');
    const againstNeutral = theFewestThatAttack('Divine', 'Neutral');
    expect(againstUndead).not.toBeNull();
    expect(againstNeutral).not.toBeNull();
    expect(againstUndead ?? 0).toBeLessThan(againstNeutral ?? 0);
  });
  test('a Good realm, which smites no one, needs the same host against either', () => {
    expect(theFewestThatAttack('Good', 'Undead')).toBe(theFewestThatAttack('Good', 'Neutral'));
  });
});

describe("a Divine realm's garrison is weighed with Smite the Unholy against the realm that would attack it", () => {
  const theDefenceAsWeighedBy = (mine: string) => {
    // (a lone hero of the realm stands in the province, so its view lists the garrison there)
    const { input, target } = theBoard(mine, 'Divine', 3, { aScoutStandsInTheTarget: true });
    return botTargetDefence(input, target);
  };
  test("an Undead realm weighs it at the rule's ×1.75 of what a Neutral realm weighs it at", () => {
    expect((theDefenceAsWeighedBy('Undead') / theDefenceAsWeighedBy('Neutral')).toFixed(2)).toBe('1.75');
  });
});
