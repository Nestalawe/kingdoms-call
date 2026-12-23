// B-50e (the maintainer's answers of 16 December 2026): the bands at the capital. A Neutral computer realm hires every
// mercenary band waiting at its capital that it can pay, whatever the levies there are worth, before it raises a
// company. Where no hero stands there, the nearest hero with no host who can arrive this turn goes, never the king. No
// band is hired whose wage the realm's taxes and treasury could not pay this winter, and no other realm does so.
// Level 1 (unit): the march (runBotMovement) called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: who goes, and what is bought first, show
// only where the heroes' plans share one ledger.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { runBotMovement } from '../../src/engine/bots/movement.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Realm 0 holds the middle province (its capital, where Men-at-Arms are raised, its garrison in place) and the ring
 *  round it; two bands of Green Men-at-Arms, worth less for their gold than its own levies would be, wait at the capital
 *  (or in the first of the ring, when `elsewhere`). Nothing else is for sale. */
function stage(opts: { gold?: number; tax?: number; creed?: string; elsewhere?: boolean } = {}) {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
  b.G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
  b.G.world.provinces.forEach((p) => {
    if (p.owner === null) Object.assign(p, { race: 'Primal:beast', armyTypes: [] });
  });
  [b.X, ...b.ring1].forEach((p) => {
    b.own(p, 0);
    Object.assign(p, { race: 'Human', tax: 0, armyTypes: [] });
  });
  Object.assign(b.X, { tax: opts.tax ?? 24, armyTypes: ['Men-at-Arms'] });
  b.X.garrisonArmies = ['The Gate', 'The Wall'].map((unitName) => ({
    type: 'Men-at-Arms',
    quality: 'Average',
    race: 'Human',
    unitName,
  }));
  Object.assign(b.must(b.G.players[0], 'realm 0'), {
    alignment: opts.creed ?? 'Neutral',
    race: 'Human',
    homeProvinceId: b.X.id,
    gold: opts.gold ?? 40,
    _encountered: [1],
  });
  const at = opts.elsewhere ? b.must(b.ring1[0], 'a neighbour') : b.X;
  b.G['mercenaries'] = ['merc_one', 'merc_two'].map((id) => ({
    id,
    type: 'Men-at-Arms',
    quality: 'Green',
    race: 'Human',
    unitName: id,
    location: at.id,
    isSea: false,
  }));
  return b;
}
function theOrders(b: ReturnType<typeof stage>) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  G.turnOrders = {};
  kcRng.seed(SEED);
  runBotMovement(theInputsOfTheComputerRealms(G, new Set([0])), {});
  return (id: number) => (G.turnOrders[String(id)] ?? []) as ({ action?: string; target?: string } | null)[];
}
const BOTH_BANDS = 'merc:merc_one,merc:merc_two';
const theirRecruits = (orders: ReturnType<ReturnType<typeof theOrders>>) =>
  orders.filter((o) => o?.action === 'recruit').map((o) => o?.target);

describe('who hires the bands waiting at the capital', () => {
  test('a lone hero standing there hires both', () => {
    const b = stage();
    const hero = b.hero({ player: 0, at: b.X });
    expect(theirRecruits(theOrders(b)(hero.id))).toEqual([BOTH_BANDS]);
  });
  test('no hero there: the nearest with no host goes, and hires them on arrival', () => {
    const b = stage();
    const hero = b.hero({ player: 0, at: b.must(b.ring1[1], 'a neighbour') });
    const orders = theOrders(b)(hero.id);
    expect(orders.slice(0, 2).map((o) => o?.action)).toEqual(['move', 'recruit']);
    expect(orders[1]?.target).toBe(BOTH_BANDS);
  });
  test('a host there: its leader hires them before he raises a company, and no lone hero is sent', () => {
    const b = stage();
    const host = b.hero({ player: 0, at: b.X, troops: 2 });
    const lone = b.hero({ player: 0, at: b.must(b.ring1[1], 'a neighbour') });
    const orders = theOrders(b);
    expect(theirRecruits(orders(host.id))[0]).toBe(BOTH_BANDS);
    expect(theirRecruits(orders(lone.id))).toEqual([]);
  });
  test('the king is not sent for them', () => {
    const b = stage();
    const king = b.hero({ player: 0, at: b.must(b.ring1[1], 'a neighbour'), king: true });
    expect(theirRecruits(theOrders(b)(king.id))).not.toContain(BOTH_BANDS);
  });
  test('a hero whose vow forbids him companies is passed over for one next door', () => {
    const b = stage();
    b.hero({ player: 0, at: b.X })['vow'] = 'mercy';
    const free = b.hero({ player: 0, at: b.must(b.ring1[1], 'a neighbour') });
    expect(theirRecruits(theOrders(b)(free.id))).toEqual([BOTH_BANDS]);
  });
});

describe('which bands are hired', () => {
  test('none whose wages its taxes and treasury could not pay', () => {
    const b = stage({ gold: 6, tax: 2 });
    const hero = b.hero({ player: 0, at: b.X });
    expect(theirRecruits(theOrders(b)(hero.id))).toEqual([]);
  });
  test('none that waits elsewhere, and no other alignment sends a hero for them', () => {
    for (const opts of [{ elsewhere: true }, { creed: 'Good' }]) {
      const b = stage(opts);
      const hero = b.hero({ player: 0, at: b.must(b.ring1[1], 'a neighbour') });
      expect(theirRecruits(theOrders(b)(hero.id)), JSON.stringify(opts)).toEqual([]);
    }
  });
});
