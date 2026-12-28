// Encounter Character corners its quarry at 70% base, +5% per level of the hunter's
// Spy, −5% per level of the quarry's, clamped 5–100%; a quarry of one's own realm is always met. The rulebook
// (once, in the Encounter order's section) and the order form's hint say the same.
// Level 1 (unit): pursuitCatchChance (src/engine/heroes/pursuits-and-the-catch-roll.ts) is called
// directly on the engine's modules; the words are read from the built pages.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// Encounter Character corners its quarry at 70% base, +5% per level of the hunter's Spy, −5% per
// level of the quarry's (5–100%), and always meets a quarry of its own realm (`pursuitCatchChance`); the rulebook says
// 70% where it states the chance, once, and the order form's hint states the chance.
// `unit/encounter-seventy.test.ts`: `pursuitCatchChance`
// called directly on the engine's modules
import '../lib/the-whole-engine.ts';
import { afterAll, expect, test } from 'vitest';
import { readPage } from '../lib/boot.ts';
import {
  aFreshTurnsContextOnTheWorld,
  botWorld,
  loadTheEngineOnItsModules,
  quietEngineLog,
  type TurnContext,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { pageText } from '../lib/source.ts';

// the run's seed (npm test sets KC_SEED; the nightly varies it), 1 when none is set
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const engine = await loadTheEngineOnItsModules({ seed: SEED });
const restoreLog = quietEngineLog(engine);
afterAll(restoreLog);
// both realms Divine, as the boards stage them: a creed the seed dealt could raise a hero's Spy (a Neutral realm's does)
const world = JSON.parse(botWorld(engine, 2, { cols: 10, rows: 6 }, { seaPct: 20 })) as {
  players: { alignment?: string }[];
};
for (const p of world.players) p.alignment = 'Divine';
const tc = aFreshTurnsContextOnTheWorld(engine, world);
// (the engine's own module, fresh with it)
const { pursuitCatchChance: theCatchChanceAsItsModuleExportsIt } =
  await import('../../src/engine/heroes/pursuits-and-the-catch-roll.ts');
const pursuitCatchChance = theCatchChanceAsItsModuleExportsIt as unknown as (
  t: TurnContext,
  c: object,
  q: object,
) => number;
const ch = (player: number, spy: number) => ({
  id: 'x' + String(player) + String(spy),
  name: 'X',
  player,
  skills: { spy },
  items: [],
});
const cc = (h: number, q: number) => pursuitCatchChance(tc, ch(0, h), ch(1, q));

test('70% base, +5% per level of the hunter’s Spy, −5% per level of the quarry’s', () => {
  expect(cc(0, 0), 'Spy 0 against Spy 0').toBe(70);
  expect(cc(2, 0), 'Spy 2 against Spy 0').toBe(80);
  expect(cc(0, 3), 'Spy 0 against Spy 3').toBe(55);
  expect(cc(5, 0), 'Spy 5 against Spy 0').toBe(95);
});

test('a quarry of one’s own realm is always met', () => {
  expect(pursuitCatchChance(tc, ch(0, 0), ch(0, 5))).toBe(100);
});

test('the rulebook says 70% where it states the chance, once, and the Encounter Character hint states it', () => {
  const rules = readPage('kingdoms-call-rules.html');
  const pp = pageText('kingdoms-call-player-portal.html'); // its words, from src/ (tests/lib/source.ts)
  const said = rules.match(/<strong>(\d+)%, \+5% per level of your Spy, −5% per level of theirs<\/strong>/g) ?? [];
  expect(said.length).toBe(1); // the Encounter order's; the Spy skill links to it
  expect(said.every((x) => x.includes('>70%'))).toBe(true);
  expect(pp).toMatch(/corner them each phase[^<]*70%, \+5% per level of your Spy, −5% per level of theirs/);
});
