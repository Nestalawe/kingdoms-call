// A hero sworn to the Lore loses every rise but his magic's and his Sage's (B-09b, item 11): the bond of the Vow of the
// Lore is that no other skill of his ever rises. A rise he earns through experience is drawn at the phase's end as any
// hero's (resolvePendingSkillGain); when the bond forbids its skill, the rise is lost, with a line to his realm, and the
// phase's one rise is spent. A rise of a magic school or of Sage is his as before, and a hero of another vow, or none,
// keeps every rise. His Practice of another skill is refused before it runs (a-sworn-heros-bond-refuses-his-order-…).
// A hero's realm is pinned Good (KD-691).
// Level 1 (unit): resolvePendingSkillGain and flushDeferredSkillLogsFor called on the middle of a bot world on the
// engine's own modules, the phase's candidate staged on the hero (one candidate: the draw has one answer). A whole turn
// would leave which skill rises to the dice.
import { expect, test } from 'vitest';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  type Board,
  type Character,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { plainRealms } from '../lib/recruit-hire-and-realm-works-order-cases.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
const theExperience = await import('../../src/engine/heroes/experience-skill-rises-and-earned-hp.ts');
const resolvePendingSkillGain = theExperience.resolvePendingSkillGain as (...a: unknown[]) => void;
const flushDeferredSkillLogsFor = theExperience.flushDeferredSkillLogsFor as (...a: unknown[]) => void;

/** A board with plain realms, realm 0 Good. */
const fresh = () => {
  const b = board(engine, world, 0);
  plainRealms(b);
  must(b.G.players[0], 'realm 0')['alignment'] = 'Good';
  return b;
};
/** A hero of realm 0 who swore `vow` (none: no vow), Melee 3, White 2 and Sage 1. */
const swornTo = (b: Board, vow: string | null) => {
  const h = hero(b, { player: 0, at: b.X, skills: { melee: 3, white: 2, sage: 1 } });
  if (vow !== null) h['vow'] = vow;
  return h;
};
/** The phase's one rise drawn for `h`, its one candidate `skill`: his skills after it, and his lines. */
function theRiseOf(b: Board, h: Character, skill: string) {
  b.tc._currentPhase = 0;
  h['_sgPending'] = { turn: b.G.turn, phase: 0, list: [{ skill, prov: null, phase: 0, duelWith: null }], done: false };
  const before = b.lines().length;
  resolvePendingSkillGain(b.tc, h);
  flushDeferredSkillLogsFor(b.tc, h.id);
  const lines = b
    .lines()
    .slice(before)
    .filter((l) => l.charId === h.id)
    .map((l) => l.text);
  return { skills: { ...h.skills }, lines };
}

test('a rise of a skill his bond forbids is lost, with a line, and spends the phase', () => {
  const b = fresh();
  const h = swornTo(b, 'lore');
  expect(theRiseOf(b, h, 'melee')).toEqual({
    skills: { melee: 3, white: 2, sage: 1 },
    lines: [
      `📜 ${h.name} is bound by the Vow of the Lore: his Melee does not rise, though he had earned it.`,
    ],
  });
  const log = h['_sgLog'] as { gainedPhases?: Record<string, boolean>; turnSkills?: Record<string, boolean> };
  expect([log.gainedPhases?.['0'], log.turnSkills?.['melee']]).toEqual([true, true]);
});

test('a rise of his magic or of Sage is his, as any hero’s', () => {
  const b = fresh();
  const h = swornTo(b, 'lore');
  expect(theRiseOf(b, h, 'white').skills).toEqual({ melee: 3, white: 3, sage: 1 });
  const h2 = swornTo(b, 'lore');
  expect(theRiseOf(b, h2, 'sage').skills).toEqual({ melee: 3, white: 2, sage: 2 });
});

test('a hero of another vow, or none, keeps every rise', () => {
  const b = fresh();
  for (const vow of ['quest', 'banner', 'champion', 'mercy', null]) {
    const h = swornTo(b, vow);
    const { skills, lines } = theRiseOf(b, h, 'melee');
    expect(skills, String(vow)).toEqual({ melee: 4, white: 2, sage: 1 });
    expect(
      lines.some((l) => l.includes('Vow of the Lore')),
      String(vow),
    ).toBe(false);
  }
});
