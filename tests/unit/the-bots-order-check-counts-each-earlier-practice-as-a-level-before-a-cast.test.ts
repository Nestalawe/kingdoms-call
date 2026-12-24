// 2026-10-13 (item 16): cast orders assume that every Practice order earlier in the turn succeeds, in how many spells
// the hero may cast. The bots' order check (runBotOrderHygiene, with botCastLimit) counts a bot's earlier practice
// orders the same way, so it doesn't strike out a cast that relies on one. The player's side is
// tests/page/the-encounter-plans-spell-picker-assumes-a-practice-this-turn-succeeds.test.ts; the engine's part (a cast
// refused because a practice had not yet raised the school spends no casting slot) is
// tests/scenario/research-and-practice-orders-in-a-whole-turn.test.ts.
//
// Level 1 (unit): botCastLimit and runBotOrderHygiene are called directly on the engine's modules, on a world the
// engine makes from the run's seed (tests/lib/a-staged-turn-on-the-engines-modules.ts's world()); no turn is played.
// Any world does: the bot king's Psychic and items are set before the checks.
import '../lib/the-whole-engine.ts';
import { beforeAll, expect, test, vi } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';
import type * as TheBotsEconomy from '../../src/engine/bots/economy.ts';
import type * as TheBotsStrategy from '../../src/engine/bots/strategy.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

type GameState = Parameters<typeof theInputAComputerRealmPlansFrom>[0];
type Character = Parameters<typeof TheBotsStrategy.botCastLimit>[1];

let G: GameState;
let bot: Character;
let economy: typeof TheBotsEconomy;
let strategy: typeof TheBotsStrategy;

beforeAll(async () => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  // the same fresh module the world was made with
  economy = await import('../../src/engine/bots/economy.ts');
  strategy = await import('../../src/engine/bots/strategy.ts');
  // `as`: the engine's world, as the bots' order check reads it
  G = sc.world({ realms: 2 }).S as unknown as GameState;
  const king = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
  if (!king) throw new Error('realm 1 has no king');
  bot = king;
  bot.skills.psychic = 2;
  bot.items = [];
});

test('botCastLimit counts each earlier practice as a level (Psychic 2: one spell, two after a practice, three after two)', () => {
  expect([
    strategy.botCastLimit(theInputAComputerRealmPlansFrom(G, 0), bot, 'psychic'),
    strategy.botCastLimit(theInputAComputerRealmPlansFrom(G, 0), bot, 'psychic', 1),
    strategy.botCastLimit(theInputAComputerRealmPlansFrom(G, 0), bot, 'psychic', 2),
  ]).toEqual([1, 2, 3]);
});

test('a bot that practises Psychic keeps both later Psychic casts', () => {
  // `as`: a save holds no orders between turns (its schema: lists of null); the turn stages them here, as the bots'
  // pass meets them
  const orders = G.turnOrders as unknown as Record<
    number,
    { action: string; target: string; extra: string; desc: string }[] | undefined
  >;
  orders[bot.id] = [
    { action: 'practice', target: 'psychic', extra: '', desc: '' },
    { action: 'cast_spell', target: 'Clairvoyance', extra: String(bot.location), desc: '' },
    { action: 'cast_spell', target: 'Oratory', extra: String(bot.id), desc: '' },
    { action: 'rest', target: '', extra: '', desc: '' },
    { action: 'rest', target: '', extra: '', desc: '' },
  ];
  // the check's tally of what it struck out, which it keeps on the page's window
  const tally: Partial<Record<string, number>> = {};
  vi.stubGlobal('window', { __botHyg: tally });
  try {
    economy.runBotOrderHygiene(theInputsOfTheComputerRealms(G, new Set([1])));
  } finally {
    vi.unstubAllGlobals();
  }
  const o = orders[bot.id] ?? [];
  expect(o.map((x) => x.action)).toEqual(['practice', 'cast_spell', 'cast_spell', 'rest', 'rest']);
  expect(tally['overLimit'] ?? 0).toBe(0);
});

test("a bot of a realm whose Grand Cathedral stands keeps a Bless Province over the school's limit, which costs no casting slot (KD-164)", () => {
  // before KD-164 the check counted the free Bless against the White limit and struck the second White cast out
  const realm = G.players[1];
  if (!realm) throw new Error('realm 1 is missing (staging)');
  const was = { alignment: realm.alignment, discoveries: realm.discoveries, gdProvinceId: realm.gdProvinceId };
  // a Divine realm that raised its Grand Design (an older save's, with no Wonder's province: it stands wherever)
  realm.alignment = 'Divine';
  realm.discoveries = [...(realm.discoveries ?? []), { id: 'gd' }] as typeof realm.discoveries;
  delete realm.gdProvinceId;
  const skillsWere = bot.skills;
  bot.skills = { ...bot.skills, white: 1 };
  const orders = G.turnOrders as unknown as Record<
    number,
    { action: string; target: string; extra: string; desc: string }[] | undefined
  >;
  orders[bot.id] = [
    { action: 'cast_spell', target: 'Bless Province', extra: String(bot.location), desc: '' },
    { action: 'cast_spell', target: 'Sanctuary', extra: String(bot.location), desc: '' },
    { action: 'rest', target: '', extra: '', desc: '' },
    { action: 'rest', target: '', extra: '', desc: '' },
    { action: 'rest', target: '', extra: '', desc: '' },
  ];
  const tally: Partial<Record<string, number>> = {};
  vi.stubGlobal('window', { __botHyg: tally });
  try {
    expect(
      strategy.botCastLimit(theInputAComputerRealmPlansFrom(G, 1), bot, 'white'),
      'White 1: one spell (staging)',
    ).toBe(1);
    economy.runBotOrderHygiene(theInputsOfTheComputerRealms(G, new Set([1])));
  } finally {
    vi.unstubAllGlobals();
    Object.assign(realm, was);
    bot.skills = skillsWere;
  }
  expect((orders[bot.id] ?? []).map((x) => x.target)).toEqual(['Bless Province', 'Sanctuary', '', '', '']);
  expect(tally['overLimit'] ?? 0).toBe(0);
});
