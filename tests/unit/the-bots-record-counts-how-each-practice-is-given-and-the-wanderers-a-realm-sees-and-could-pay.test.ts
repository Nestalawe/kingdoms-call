// The bots' record of a realm's turn (kept outside the game's state, only where a page asks) also counts, on the plans
// as the realm leaves them:
// - how each Practice order is given: under a more skilled comrade (another hero of the realm who practises the same
//   skill in the same province in the same phase, at a higher level), beside a comrade of his level, at the top of the
//   skill, or alone. The levels are those the turn begins with, so a level gained in the turn isn't counted;
// - the wanderers the realm has in sight (heroes of no realm with a wage, a wild province's guard apart), and those
//   whose wage its chest holds.
// Three checks: the two counts, called directly on made-up plans and heroes; then through the order hygiene
// (runBotOrderHygiene) with the page's ask stubbed, where a king who practises beside a more skilled hero is recorded
// under him.
// Level 1 (unit): the counts are pure; the third check runs the engine's modules on a world the engine makes from the
// run's seed (tests/lib/a-staged-turn-on-the-engines-modules.ts's world()), with no turn played. It reads only what
// it sets (two heroes' Melee, their province and their orders), so any seed's world does.
import '../lib/the-whole-engine.ts';
import { beforeAll, expect, test, vi } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';
import type * as TheBotsEconomy from '../../src/engine/bots/economy.ts';
import type * as TheBotsRecord from '../../src/engine/bots/the-bots-record-of-their-choices-per-realm-per-turn-kept-outside-the-save.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

type GameState = Parameters<typeof theInputsOfTheComputerRealms>[0];
type TheRecord = TheBotsRecord.TheBotsRecordOfARealmsTurn;

let G: GameState;
let economy: typeof TheBotsEconomy;
let record: typeof TheBotsRecord;

beforeAll(async () => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  economy = await import('../../src/engine/bots/economy.ts');
  record =
    await import('../../src/engine/bots/the-bots-record-of-their-choices-per-realm-per-turn-kept-outside-the-save.ts');
  // `as`: the engine's world, as the bots' order check reads it
  G = sc.world({ realms: 2 }).S as unknown as GameState;
});

test('each Practice order is counted under a more skilled comrade, beside one of his level, at the top of the skill, or alone', () => {
  const a = (skill: string, level: number, at: number | null) => ({ skill, level, at });
  const counted = record.howEachPracticeOfARealmIsGiven([
    // phase 1: a pupil under a mentor in province 3; phase 2: the same pair in other provinces; phase 3: nothing
    [a('melee', 1, 3), a('melee', 1, 3), null],
    [a('melee', 4, 3), a('melee', 4, 5), null],
    // two of one level in province 3 practise another skill together; then one of them beside a comrade who
    // practises a skill of his own in the same province
    [a('sage', 2, 3), a('sage', 2, 3), null],
    [a('sage', 2, 3), a('spy', 0, 3), null],
    // at the top of his skill, with a pupil of his beside him (the pupil is under him); and one whose place is not known
    [a('archery', 5, 8), null, a('archery', 0, null)],
    [a('archery', 0, 8), null, a('archery', 3, null)],
  ]);
  expect(counted).toEqual({
    underAMoreSkilledComrade: 2, // the Melee pupil in phase 1, the Archery pupil in phase 1
    besideAComradeOfHisLevel: 2, // the two at Sage 2 in phase 1
    atTheTopOfTheSkill: 1, // the Archery master
    alone: 7, // the mentor (1) and the pair apart (2), Sage and Spy side by side (2), the two whose place is unknown (2)
  });
});

test('a wanderer in sight is a hero of no realm with a wage, a wild province’s guard apart; one it could pay costs no more than its gold', () => {
  const seen = [
    { player: null, isNeutralGuard: false, hireWage: 8 },
    { player: null, isNeutralGuard: false, hireWage: 12 },
    { player: null, isNeutralGuard: false, hireWage: 13 },
    { player: null, isNeutralGuard: true, hireWage: 4 }, // a wild province's guard
    { player: null, isNeutralGuard: false, hireWage: null }, // one with no wage to hire him at
    { player: 0, isNeutralGuard: false, hireWage: 5 }, // another realm's hero
  ];
  expect(record.theWanderersARealmSeesAndThoseItCouldPay(seen, 12)).toEqual({ inSight: 3, itCouldPay: 2 });
  expect(record.theWanderersARealmSeesAndThoseItCouldPay([], 12)).toEqual({ inSight: 0, itCouldPay: 0 });
});

test('through the order hygiene, a king who practises beside a more skilled hero of his realm is recorded under him', () => {
  const king = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
  const hero = G.characters.find((c) => c.alive && c.player === 1 && !c.isKing);
  if (!king || !hero) throw new Error('realm 1 has no king or no hero');
  king.skills.melee = 0;
  hero.skills.melee = 3;
  hero.location = king.location;
  const aPractice = () => ({ action: 'practice', target: 'melee', extra: '', desc: 'Practice Melee' });
  const aHold = () => ({ action: 'defend', target: '', extra: '', desc: 'Hold' });
  // `as`: a save holds no orders between turns (its schema: lists of null); the turn stages them here, as the bots'
  // pass meets them
  const orders = G.turnOrders as unknown as Record<number, ReturnType<typeof aPractice>[] | undefined>;
  for (const c of G.characters) if (c.player === 1) orders[c.id] = [aHold(), aHold(), aHold(), aHold(), aHold()];
  orders[king.id] = [aPractice(), aHold(), aHold(), aHold(), aHold()];
  orders[hero.id] = [aPractice(), aHold(), aHold(), aHold(), aHold()];
  const kept: TheRecord[] = [];
  vi.stubGlobal('window', { __botChoices: kept });
  try {
    const theInputs = theInputsOfTheComputerRealms(G, new Set([1]));
    economy.theBotsRecordOpensForThePageThatAsks(theInputs);
    economy.runBotOrderHygiene(theInputs);
  } finally {
    vi.unstubAllGlobals();
  }
  const r = kept.find((x) => x.realm === 1);
  // the hygiene leaves both lessons standing: the plans are read as it leaves them
  expect([orders[king.id]?.[0]?.action, orders[hero.id]?.[0]?.action], 'both still practise').toEqual([
    'practice',
    'practice',
  ]);
  expect(r?.practice, 'the king under the hero, the hero alone').toMatchObject({
    underAMoreSkilledComrade: 1,
    besideAComradeOfHisLevel: 0,
    atTheTopOfTheSkill: 0,
  });
  expect(r?.practice?.alone, 'the hero, and any other lesson the hygiene wrote, alone').toBeGreaterThanOrEqual(1);
  expect(r?.wanderers?.inSight, 'the wanderers in sight, counted').toBeGreaterThanOrEqual(0);
  expect(r?.wanderers?.itCouldPay, 'no more of them payable than in sight').toBeLessThanOrEqual(
    r?.wanderers?.inSight ?? -1,
  );
});
