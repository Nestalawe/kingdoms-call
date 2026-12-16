// B-50h (A5, the maintainer's answers of 17 December 2026): a computer realm's hero who leads no companies has a job. Where
// his plan has phases to spare he casts for a host beside him that is about to fight; leaves a rival's land he has no order
// in; walks to practise beside a better hero of his realm, when he can arrive with a phase left to practise in; else
// practises, explores or researches where he stands. The king, a hero posted to defend, a spy or a thief at his wait and
// one about to be handed companies keep their plans, and any hero keeps his Defend while a host he fears is near.
// Why: in seven played games a computer realm left about 90 phases a game in which a hero had nothing else to do.
// Level 1 (unit): the pass (theHeroesAloneAreGivenAJob) called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts) with the other passes' orders already written. Not lower:
// what a hero has to spare, and who can teach him, show only in his realm's written plans.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { theHeroesAloneAreGivenAJob } from '../../src/engine/bots/the-job-a-hero-alone-is-given-when-his-plan-has-phases-to-spare.ts';
import { runBotOrderHygiene } from '../../src/engine/bots/economy.ts';
import { BOT_HEX_DIRS } from '../../src/engine/bots/intel.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
interface AnOrder {
  action: string;
  target: string;
  extra: string;
  desc: string;
}
const order = (action: string, target = '', desc = '', extra = ''): AnOrder => ({ action, target, extra, desc });
const HOLD = order('defend', '', 'Hold');
const fiveTimes = (o: AnOrder): AnOrder[] => Array.from({ length: 5 }, () => ({ ...o }));

/** Realm 0 (Good) holds the middle province and the ring round it, every step of it explored; it is at war with realm 1,
 *  whom it has met. The middle raises nothing. */
function stage() {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
  b.G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
  [b.X, ...b.ring1].forEach((p) => {
    b.own(p, 0);
    Object.assign(p, { race: 'Human', tax: 2, armyTypes: [], exploredBy: { 0: 100 } });
  });
  Object.assign(b.must(b.G.players[0], 'realm 0'), {
    alignment: 'Good',
    homeProvinceId: b.X.id,
    gold: 20,
    _encountered: [1],
  });
  return b;
}
type Stage = ReturnType<typeof stage>;
/** The plans after the pass, given those the passes before it wrote. */
function thePlans(b: Stage, written: Record<number, (AnOrder | null)[]>, thePass = theHeroesAloneAreGivenAJob) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  const theTurnsOrders: Record<string, (AnOrder | null)[]> = {};
  Object.entries(written).forEach(([id, plan]) => {
    theTurnsOrders[id] = plan.map((o) => (o ? { ...o } : null));
  });
  Object.assign(G, { turnOrders: theTurnsOrders });
  kcRng.seed(SEED);
  thePass(theInputsOfTheComputerRealms(G, new Set([0])));
  return (id: number) => (theTurnsOrders[String(id)] ?? []).map((o) => (o ? `${o.action} ${o.target}`.trim() : null));
}
const theStep = (b: Stage, from: Stage['X'], to: Stage['X']) =>
  'move dir:' + String(BOT_HEX_DIRS[b.nbrs(from).indexOf(to)]);
const beside = (b: Stage) => b.must(b.ring1[0], 'a neighbour');

describe('a hero with phases to spare', () => {
  test('practises where he stands, with a better hero nowhere near, instead of holding', () => {
    const b = stage();
    const hero = b.hero({ player: 0, at: b.X, skills: { melee: 3 } });
    expect(thePlans(b, { [hero.id]: fiveTimes(HOLD) })(hero.id)).toEqual(fiveTimes(HOLD).map(() => 'practice melee'));
  });
  test('researches when he has nothing left to practise and knows enough to', () => {
    const b = stage();
    const skills = { melee: 5, tactical: 5, march: 5, sage: 5 };
    const hero = b.hero({ player: 0, at: b.X, skills });
    expect(thePlans(b, { [hero.id]: fiveTimes(HOLD) })(hero.id)).toEqual(fiveTimes(HOLD).map(() => 'research'));
  });
  test('and so the order check leaves him, when it finds him practising a skill he has mastered', () => {
    const b = stage();
    const hero = b.hero({ player: 0, at: b.X, skills: { melee: 5, tactical: 5, march: 5, sage: 5 } });
    const plans = thePlans(b, { [hero.id]: fiveTimes(order('practice', 'melee')) }, runBotOrderHygiene);
    expect(plans(hero.id)).toEqual(fiveTimes(HOLD).map(() => 'research'));
  });
  test('walks to a better hero he can reach with a phase left, and practises beside him', () => {
    const b = stage();
    const hero = b.hero({ player: 0, at: b.X, skills: { melee: 2 } });
    const better = b.hero({ player: 0, at: beside(b), skills: { melee: 4 } });
    const plans = thePlans(b, {
      [hero.id]: fiveTimes(order('practice', 'melee')),
      [better.id]: fiveTimes(order('practice', 'melee')),
    });
    expect(plans(hero.id)).toEqual([theStep(b, b.X, beside(b)), ...Array.from({ length: 4 }, () => 'practice melee')]);
    expect(plans(better.id)).toEqual(fiveTimes(HOLD).map(() => 'practice melee'));
  });
  test('stays when the better hero is leaving, or has no phase to teach in', () => {
    for (const theirs of [fiveTimes(order('move', 'dir:E', 'Advance')), fiveTimes(order('rest'))]) {
      const b = stage();
      const hero = b.hero({ player: 0, at: b.X, skills: { melee: 2 } });
      const better = b.hero({ player: 0, at: beside(b), skills: { melee: 4 } });
      const plans = thePlans(b, { [hero.id]: fiveTimes(HOLD), [better.id]: theirs });
      expect(plans(hero.id), theirs[0]?.action).toEqual(fiveTimes(HOLD).map(() => 'practice melee'));
    }
  });
  test("leaves a rival's land where he has no order, for the nearest of his own", () => {
    const b = stage();
    b.own(beside(b), 1);
    const hero = b.hero({ player: 0, at: beside(b), skills: { melee: 3 } });
    const plan = thePlans(b, { [hero.id]: fiveTimes(HOLD) })(hero.id);
    const theOwnLandBeside = b.nbrs(beside(b)).filter((p) => p.owner === 0);
    expect(theOwnLandBeside.map((p) => theStep(b, beside(b), p))).toContain(plan[0]);
  });
  test('casts for a host beside him that attacks this turn, no later than it sets out', () => {
    const b = stage();
    const general = b.hero({ player: 0, at: b.X, troops: 5 });
    const mage = b.hero({ player: 0, at: b.X, skills: { illusory: 4 } });
    b.own(beside(b), 1);
    const attack = order('move', theStep(b, b.X, beside(b)).slice(5), 'Attack');
    const plan = thePlans(b, {
      [general.id]: [order('practice', 'tactical'), attack, HOLD, HOLD, HOLD],
      [mage.id]: fiveTimes(order('practice', 'illusory')),
    })(mage.id);
    const theCasts = plan.flatMap((o, p) => (o?.startsWith('cast_spell') ? [p] : []));
    expect(theCasts.length).toBeGreaterThan(0);
    expect(Math.max(...theCasts)).toBeLessThanOrEqual(1);
  });
});

describe('who keeps the plan he has', () => {
  const unchanged = fiveTimes(HOLD).map(() => 'defend');
  test('the king, a hero who leads companies, and a spy or a thief at his wait', () => {
    const b = stage();
    const king = b.hero({ player: 0, at: b.X, king: true });
    const general = b.hero({ player: 0, at: b.X, troops: 2 });
    const spy = b.hero({ player: 0, at: b.X });
    spy['_botRole'] = 'spy';
    const all = [king, general, spy];
    const plans = thePlans(b, Object.fromEntries(all.map((c) => [c.id, fiveTimes(HOLD)])));
    all.forEach((c) => {
      expect(plans(c.id), c.name).toEqual(unchanged);
    });
  });
  test('a hero about to be handed companies, and one with a host he fears near', () => {
    const handed = stage();
    const [general, hero] = [
      handed.hero({ player: 0, at: handed.X, troops: 6 }),
      handed.hero({ player: 0, at: handed.X }),
    ];
    const plans = thePlans(handed, {
      [general.id]: [order('leave_army', 'all', 'Split', String(hero.id)), HOLD, HOLD, HOLD, HOLD],
      [hero.id]: fiveTimes(HOLD),
    });
    expect(plans(hero.id)).toEqual(unchanged);
    const near = stage();
    near.hero({ player: 1, at: beside(near), troops: 4 });
    const watcher = near.hero({ player: 0, at: near.X });
    expect(thePlans(near, { [watcher.id]: fiveTimes(HOLD) })(watcher.id)).toEqual(unchanged);
  });
  test('a hero with real work keeps it: only the phases to spare change', () => {
    const b = stage();
    const hero = b.hero({ player: 0, at: b.X, skills: { melee: 3 } });
    expect(
      thePlans(b, { [hero.id]: [order('recruit', 'Men-at-Arms'), HOLD, order('rest'), null, HOLD] })(hero.id),
    ).toEqual(['recruit Men-at-Arms', 'practice melee', 'rest', 'practice melee', 'practice melee']);
  });
});
