// A computer realm's sworn hero is given no order his own vow forbids. The turn refuses an order a sworn
// hero's bond forbids (the registry's runner theVowWhoseBondForbidsTheOrder, asked by processOrder): a Mercy-sworn
// hero's Pick Up Army or Recruit Armies to his own column, a Lore-sworn hero's Practice of a skill that is neither magic
// nor Sage. The bots' order hygiene asks the same runner, so the phase gets an order he may give instead of being lost.
// Level 1 (unit): the hygiene (runBotOrderHygiene) called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts) with the plans already written. Not lower: the hygiene
// reads the hero's vow and refills the phase from his realm's input; not higher: one pass decides it, no turn is needed.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { runBotOrderHygiene } from '../../src/engine/bots/economy.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { theVowWhoseBondForbidsTheOrder } from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';
import { THE_VOWS } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
interface AnOrder {
  action: string;
  target: string;
  extra: string;
  desc: string;
}
const order = (action: string, target = '', extra = ''): AnOrder => ({ action, target, extra, desc: action });
const HOLD = order('defend');

/** Realm 0 (Good) holds the middle province, where its heroes stand. */
function stage() {
  const b = aBotBoard(SEED);
  b.G.turn = 6;
  b.own(b.X, 0);
  Object.assign(b.X, { race: 'Human', tax: 2, armyTypes: ['Men-at-Arms'] });
  Object.assign(b.must(b.G.players[0], 'realm 0'), { alignment: 'Good', homeProvinceId: b.X.id, gold: 40 });
  return b;
}
type Stage = ReturnType<typeof stage>;
/** The plans after the hygiene, given those the passes before it wrote. */
function thePlans(b: Stage, written: Record<number, AnOrder[]>) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  const theTurnsOrders: Record<string, (AnOrder | null)[]> = {};
  Object.entries(written).forEach(([id, plan]) => {
    theTurnsOrders[id] = plan.map((o) => ({ ...o }));
  });
  Object.assign(G, { turnOrders: theTurnsOrders });
  kcRng.seed(SEED);
  runBotOrderHygiene(theInputsOfTheComputerRealms(G, new Set([0])));
  return (id: number) => theTurnsOrders[String(id)] ?? [];
}
/** The orders of a plan his vow's bond forbids, as the turn would refuse them. */
const theOrdersHisVowForbids = (vow: (typeof THE_VOWS)[number], plan: readonly (AnOrder | null)[]) =>
  plan.filter(
    (o) =>
      o != null &&
      theVowWhoseBondForbidsTheOrder({
        theVow: vow,
        theOrdersKind: o.action,
        theTarget: o.target,
        theExtra: o.extra,
      }) !== null,
  );

describe("a computer realm's sworn hero", () => {
  test('sworn to Mercy, is given no Pick Up Army and no Recruit Armies to his own column, and no phase is lost', () => {
    const b = stage();
    const hero = b.hero({ player: 0, at: b.X, skills: { melee: 3, tactical: 2, march: 1, spy: 0 } });
    Object.assign(hero, { vow: 'mercy' });
    const written = [order('pickup_army', 'all'), order('recruit', 'Men-at-Arms'), HOLD, HOLD, HOLD];
    expect(theOrdersHisVowForbids('mercy', written), 'the plan as written breaks his bond').toHaveLength(2);
    const plan = thePlans(b, { [hero.id]: written })(hero.id);
    expect(theOrdersHisVowForbids('mercy', plan)).toEqual([]);
    expect(plan.every((o) => o != null)).toBe(true);
  });

  test('sworn to the Lore, practises no skill that is neither magic nor Sage', () => {
    const b = stage();
    const hero = b.hero({ player: 0, at: b.X, skills: { melee: 2, tactical: 1, march: 1, spy: 0, sage: 2 } });
    Object.assign(hero, { vow: 'lore' });
    const written = [order('practice', 'melee'), order('practice', 'tactical'), HOLD, HOLD, HOLD];
    expect(theOrdersHisVowForbids('lore', written), 'the plan as written breaks his bond').toHaveLength(2);
    const plan = thePlans(b, { [hero.id]: written })(hero.id);
    expect(theOrdersHisVowForbids('lore', plan)).toEqual([]);
    expect(plan.every((o) => o != null)).toBe(true);
  });

  test('a hero of no vow keeps his Pick Up Army and his practice', () => {
    const b = stage();
    const hero = b.hero({ player: 0, at: b.X, skills: { melee: 2, tactical: 1, march: 1, spy: 0 } });
    const written = [order('pickup_army', 'all'), order('practice', 'melee'), HOLD, HOLD, HOLD];
    const plan = thePlans(b, { [hero.id]: written })(hero.id);
    expect(plan.slice(0, 2).map((o) => `${o?.action ?? ''} ${o?.target ?? ''}`)).toEqual([
      'pickup_army all',
      'practice melee',
    ]);
  });
});
