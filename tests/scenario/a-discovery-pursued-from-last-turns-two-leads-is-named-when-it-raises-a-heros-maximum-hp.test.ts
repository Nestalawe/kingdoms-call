// R-249 (2026-12-07): a discovery a realm pursues from the two leads its scholars found last turn is added as the new
// turn begins; when it raises a hero's maximum HP (Barkskin, for a hero with a level of Druid), the line that tells
// the rise names it, though the hero holds an item that adds to his maximum too.
// Level 2 (scenario): a whole turn (resolveTurn) on the middle of a bot world
// (lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts). The line can only name the discovery if the turn
// reads every hero's maximum in its parts before the research choice is settled (resolveTurn's order of stages): the
// unit test (unit/a-heros-maximum-hp-changing-outside-a-fight-names-its-cause) makes that reading itself, so only a
// whole turn shows resolveTurn makes it in time.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// a realm with a pending choice of last turn's leads (Barkskin alone left to pursue) and a hero with a level of Druid
// and an Amulet of Fortitude: the turn tells "💪 Barkskin hardens <hero>: his maximum HP rises by 3 to …", once, and
// no other line tells his maximum rising.
import { expect, test } from 'vitest';
import { stageCase, seatOf } from '../lib/new-turn-succession-and-summons-cases.ts';
import {
  board,
  botWorld,
  loadTheEngineOnItsModules,
  playTurn,
  quietEngineLog,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { at, knows, realm } from '../lib/cast-spell-order-cases.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
const { computeMaxHp } = await import('../../src/engine/heroes/skills-and-hp.ts');

test('Barkskin, pursued from last turn’s leads, is named in the line of the maximum HP it raises', () => {
  const b = board(engine, world, 0);
  stageCase(b, { name: 'nothing staged', stage: () => ({ orders: [] }), check: () => ({ got: {}, want: {} }) });
  b.G.players.forEach((_, pi) => {
    knows(b, pi);
  });
  b.G.turn = 5;
  const h = at(b, { druid: 1, melee: 1 }, { player: 0, at: seatOf(b, 0) });
  h.name = 'Brennan the Grey';
  h['hpEarned'] = 3;
  h.items.push({
    name: 'Amulet of Fortitude',
    desc: 'Max HP +8',
    effect: { stat: 'maxHp', bonus: 8 },
    tier: 2,
    id: 903,
  });
  h.maxHp = (computeMaxHp as (...a: unknown[]) => number)(h, b.G.players);
  h.hp = h.maxHp;
  const was = h.maxHp;
  realm(b, 0)['pendingDiscoveryChoices'] = [
    { key: 'rc4_lead', turn: 4, charId: h.id, charName: h.name, category: '', options: ['au18'] },
  ];
  const { after, lines } = playTurn(b, {});
  expect(
    (after.players[0]?.['discoveries'] as { id: string }[] | undefined)?.some((d) => d.id === 'au18'),
    'staged: the realm pursues Barkskin',
  ).toBe(true);
  const rises = lines.filter((l) => l.text.includes('Brennan the Grey') && l.text.includes('maximum HP rises'));
  expect(rises.map((l) => l.text.replace(/ \(current HP \d+\)\.$/, '.'))).toEqual([
    `💪 Barkskin hardens Brennan the Grey: his maximum HP rises by 3 to ${String(was + 3)}.`,
  ]);
});
