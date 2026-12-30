// The bots' Spring pass weighs a computer realm's own hosts in a province it holds as defending it: when the
// muster's triage weighs holding against an enemy host next door, a Good realm's hosts at home count Shield of the
// Realm's factor, as its garrison there does and as both battles give them. Each case stands realm 0's hero, of no
// Tactical, with two companies in the middle province, and a host of realm 1's (at war) next door, with a province
// of realm 0's behind to withdraw to; the middle is neither its capital nor rich, so only the weighing decides. A
// Good realm holds where the same host of a Neutral realm, which no rule lifts at home, withdraws. The case says who
// lives in the middle, for the seed's world may put any people there: with nobody to levy, a host that holds keeps its
// plan as it was; with Human folk to levy, it holds and raises companies there (the pass's muster in contact).
//
// Level 1 (unit): the muster called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: it reads a whole world and the realm's
// view of it, and the plan it writes is the only place the weighing shows.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { runBotPhaseOne } from '../../src/engine/bots/phase-one.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Who lives in the middle province: nobody, so no company can be raised there, or Human folk with companies to levy. */
const NOBODY_TO_LEVY = { race: null, armyTypes: [] };
const HUMAN_FOLK_TO_LEVY = { race: 'Human', armyTypes: ['Men-at-Arms'] };

/** The first order the muster gives realm 0's hero in the middle province it holds, its realm of the alignment given
 *  and its folk as given, with a host of `theFoesCompanies` of realm 1's next door: its kind and the word its reason
 *  starts with ("undefined " where it leaves his plan as it was). */
function theMustersFirstOrder(
  alignment: string,
  theFoesCompanies: number,
  itsFolk: typeof NOBODY_TO_LEVY | typeof HUMAN_FOLK_TO_LEVY,
) {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  for (const realm of b.G.players) Object.assign(realm, { alignment: 'Neutral', race: 'Human' });
  Object.assign(b.must(b.G.players[0], 'realm 0'), { alignment });
  b.own(b.X, 0);
  Object.assign(b.X, { tax: 2 }, itsFolk);
  const ours = b.hero({ player: 0, at: b.X, troops: 2, skills: { melee: 1 } });
  const nextDoor = b.must(b.ring1[0], 'a province beside the middle');
  b.hero({ player: 1, at: nextDoor, troops: theFoesCompanies, skills: { melee: 1 } });
  // a province of its own on the far side, to withdraw to
  const refuge = b.must(
    b.nbrs(b.X).find((p) => p.id !== nextDoor.id && !b.nbrs(nextDoor).includes(p) && p.terrain !== 'sea'),
    'a province to withdraw to',
  );
  b.own(refuge, 0);
  const G: GameState = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  G.turnOrders[String(ours.id)] = [null, null, null, null, null];
  runBotPhaseOne(theInputsOfTheComputerRealms(G, new Set([0])), 'muster');
  const itsOrders: readonly unknown[] = G.turnOrders[String(ours.id)] ?? [];
  const first = (itsOrders[0] ?? {}) as { action?: string; desc?: string };
  return `${String(first.action)} ${(first.desc ?? '').split(' ')[0] ?? ''}`;
}

describe("the muster's triage weighs its own hosts at home as defending its province", () => {
  const FOES = 12;

  test('a Good host at home holds, with Shield of the Realm, where a Neutral host of the same withdraws', () => {
    expect(theMustersFirstOrder('Neutral', FOES, NOBODY_TO_LEVY), 'a Neutral host withdraws').toBe('move Withdraw');
    expect(theMustersFirstOrder('Good', FOES, NOBODY_TO_LEVY), 'a Good host holds').toBe('undefined ');
  });

  test('a Good host that holds raises companies where folk can be levied, where a Neutral host still withdraws', () => {
    expect(theMustersFirstOrder('Neutral', FOES, HUMAN_FOLK_TO_LEVY), 'a Neutral host withdraws').toBe('move Withdraw');
    expect(theMustersFirstOrder('Good', FOES, HUMAN_FOLK_TO_LEVY), 'a Good host holds and musters').toBe(
      'recruit Recruit',
    );
  });
});
