// A computer realm of one alignment on the middle of a bot world (tests/lib/the-middle-of-a-bot-world-on-the-engines-
// modules.ts), and the orders its passes write: the stage the tests of the alignment orders' passes share.
// Realm 0 holds the middle province, its capital, and the six about it, each garrisoned and fully explored, with gold;
// beyond them no realm holds the land. Realm 1 has met it, and the two are at war only where a test says so. What the seed
// deals that a plan could turn on (its race, the capitals, the land its founding showed it) is set here, not left to it.
import { aBotBoard, type Character, type Province } from './the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { BOT_HEX_DIRS } from '../../src/engine/bots/intel.ts';
import { theBlightsComeAfterTheCompaniesRaisedThere } from '../../src/engine/bots/the-blight-a-realm-lays-only-after-the-companies-raised-there.ts';
import { anUndeadRealmsHeroesPractiseNecromancyFirst } from '../../src/engine/bots/the-necromancy-an-undead-realms-heroes-practise-before-any-other-skill.ts';
import { runBotEconomy } from '../../src/engine/bots/economy.ts';
import { runBotMovement } from '../../src/engine/bots/movement.ts';
import { theHeroesAloneAreGivenAJob } from '../../src/engine/bots/the-job-a-hero-alone-is-given-when-his-plan-has-phases-to-spare.ts';
import {
  theInputsOfTheComputerRealms,
  type TheInputAComputerRealmPlansFrom,
} from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { eachComputerRealmPlansFromItsInputInItsSeat } from '../../src/engine/bots/the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { kcRng } from '../../src/engine/rng.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

export type Orders = ({ action: string; target: string; extra?: string; desc?: string } | null)[];

export const aCompany = (type: string, race = 'Human', more: Record<string, unknown> = {}) => ({
  type,
  quality: 'Average',
  race,
  unitName: type,
  ...more,
});

/** The stage: realm 0 of the alignment given, with the gold given. */
export function aRealmOf(alignment: string, gold = 60) {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = {};
  b.G.world.provinces
    .filter((p) => p.owner !== null)
    .forEach((p) => {
      b.own(p, null);
    });
  // no guard stands beyond the realm, and it has explored all the land about it; but none of its heroes has been there, or
  // it would know the garrisons (the seed may have founded a realm on that land)
  [b.X, ...b.ring1, ...b.ring2].forEach((p) => {
    Object.assign(p, { race: 'Human', tax: 8, armyTypes: [], exploredBy: { 0: 100 }, visitedBy: [] });
  });
  [b.X, ...b.ring1].forEach((p) => {
    b.own(p, 0);
    p.garrisonArmies = [aCompany('Garrison')];
  });
  b.X.garrisonArmies = [aCompany('Garrison'), aCompany('Garrison')];
  Object.assign(b.must(b.G.players[0], 'realm 0'), {
    alignment,
    // a Human realm's king would spend the gold on knights at his capital before any order a case asks for
    race: 'Elven',
    homeProvinceId: b.X.id,
    gold,
    _encountered: [1],
  });
  // the other two realms' capitals stand four rows off: never on the land a case lays out
  [1, 2].forEach((seat) => {
    const home = b.must(
      b.G.world.provinces.find((p) => p.row === 0 && p.col === (seat === 1 ? 0 : 5)),
      'a province four rows off',
    );
    Object.assign(b.must(b.G.players[seat], 'another realm'), { homeProvinceId: home.id });
  });
  /** The province of the ring round the capital at the place given. */
  const ring = (i: number): Province => b.must(b.ring1[i], 'a neighbour');
  const atWar = () => {
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
  };
  return { b, ring, atWar };
}
export type ARealm = ReturnType<typeof aRealmOf>;

/** What the passes given (a pass of the plan, or one realm's function) order each hero, in turn; before them, the orders already written. */
export function theOrders(
  { b }: Pick<ARealm, 'b'>,
  passes: readonly ('march' | 'economy' | 'heroes alone' | ((input: TheInputAComputerRealmPlansFrom) => void))[] = [
    'march',
    'economy',
    'heroes alone',
  ],
  written: Record<number, Orders> = {},
) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  const turnOrders: Record<string, Orders> = { ...written };
  Object.assign(G, { turnOrders });
  kcRng.seed(SEED);
  const inputs = theInputsOfTheComputerRealms(G, new Set([0]));
  for (const pass of passes) {
    if (typeof pass === 'function') eachComputerRealmPlansFromItsInputInItsSeat(inputs, pass);
    else if (pass === 'march') runBotMovement(inputs, {});
    else if (pass === 'economy') runBotEconomy(inputs);
    else theHeroesAloneAreGivenAJob(inputs);
  }
  theBlightsComeAfterTheCompaniesRaisedThere(inputs);
  anUndeadRealmsHeroesPractiseNecromancyFirst(inputs);
  return (c: Character): Orders => turnOrders[String(c.id)] ?? [];
}
/** An order's action and target, as one line. */
export const inWords = (orders: Orders): string[] => orders.map((o) => (o ? `${o.action} ${o.target}`.trim() : 'none'));
/** The step from a province to its neighbour, as an order's line. */
export const theStep = ({ b }: Pick<ARealm, 'b'>, from: Province, to: Province): string => {
  const i = [0, 1, 2, 3, 4, 5].find((d) => b.nbrs(from)[d]?.id === to.id);
  return `move dir:${String(BOT_HEX_DIRS[b.must(i, 'a neighbour that is beside it')])}`;
};
