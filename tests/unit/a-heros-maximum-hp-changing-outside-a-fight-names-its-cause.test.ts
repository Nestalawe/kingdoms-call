// R-249 (2026-12-07): every line telling a hero's maximum HP rising or falling outside a fight names its cause — the
// discovery (Barkskin), the item gained or lost, the skill risen or practised, a new king's discoveries — and the rises
// no line told (the Grand Library, a new king's discoveries) are told. Who reads it stays as R-117 and R-179 say.
// Level 1 (unit): the max-HP sync (syncAllMaxHp), the turn's first reading of every hero's maximum in its parts
// (everyHerosMaximumHpInItsPartsAsTheTurnBegins), an item changing hands (applyItemMaxHp), a Practice order
// (resolvePracticeSkillOrder) and the new turn's stage (newTurnCounter…), each called directly on the engine's modules,
// on the middle of a bot world (lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts), reading the turn's
// lines in words. A whole turn is not needed: each cause is changed by hand, or by the one function that changes it;
// the whole turn's wiring (the first reading before the research pick of last turn) is the scenario's
// (scenario/a-discovery-pursued-from-last-turns-two-leads-is-named-when-it-raises-a-heros-maximum-hp).
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// a discovery gained (Barkskin) is named in the 💪 line, in the ruling's words; an item picked up and given away is
// named in the rise and the fall; two causes in one phase are both named; a cause told once is not told again; a
// Practice that brings a hero his first level of Druid names Barkskin in its "Max HP" bracket, and the phase's end
// tells nothing more; the Grand Library's discovery (Royal Physicians) and a new king's own discoveries are told at
// the turn's end, naming the discovery; a rise no part explains is still told, with no cause.
import { describe, expect, test } from 'vitest';
import { stageCase, library, kingFalls, kingOf, seatOf } from '../lib/new-turn-succession-and-summons-cases.ts';
import {
  board,
  botWorld,
  loadTheEngineOnItsModules,
  quietEngineLog,
  withRolls,
  type Board,
  type Character,
  type Line,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { at, knows, realm } from '../lib/cast-spell-order-cases.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
type Fn = (...a: unknown[]) => unknown;
// (the engine's own modules, fresh with it; each function named, so knip sees which exports are read)
const { syncAllMaxHp, everyHerosMaximumHpInItsPartsAsTheTurnBegins } =
  await import('../../src/engine/heroes/experience-skill-rises-and-earned-hp.ts');
const { computeMaxHp } = await import('../../src/engine/heroes/skills-and-hp.ts');
const { applyItemMaxHp } = await import('../../src/engine/personal-combat/helpers.ts');
const { resolvePracticeSkillOrder } =
  await import('../../src/engine/orders/research-and-practice-orders-discoveries-skill-drills-and-rest.ts');
const { newTurnCounterKingSuccessionSummonsAndSpellsEndAndTheGrandDesigns } =
  await import('../../src/engine/turn/new-turn-counter-king-succession-summons-and-spells-end-and-the-grand-designs.ts');

const AMULET = { name: 'Amulet of Fortitude', desc: 'Max HP +8', effect: { stat: 'maxHp', bonus: 8 }, tier: 2 };

/** A board with plain realms, each with its king in its seat, and none of them knowing any discovery. */
const fresh = () => {
  const b = board(engine, world, 1);
  stageCase(b, { name: 'nothing staged', stage: () => ({ orders: [] }), check: () => ({ got: {}, want: {} }) });
  b.G.players.forEach((_, pi) => {
    knows(b, pi);
  });
  return b;
};
/** A hero of realm 0 in its seat, named `name`, with `skills`, his maximum HP in step and his HP full. */
const heroOf = (b: Board, name: string, skills: Record<string, number>) => {
  const h = at(b, skills, { player: 0, at: seatOf(b, 0) });
  h.name = name;
  h['hpEarned'] = 3;
  inStep(b, h);
  return h;
};
const inStep = (b: Board, h: Character) => {
  h.maxHp = (computeMaxHp as Fn)(h, b.G.players) as number;
  h.hp = h.maxHp;
};
/** The turn's first reading of every hero's maximum in its parts, as resolveTurn makes it. */
const theTurnBegins = (b: Board) => {
  (everyHerosMaximumHpInItsPartsAsTheTurnBegins as Fn)(b.tc);
};
/** The phase ends: every hero's maximum resynced and told. The lines it writes, in words. */
const thePhaseEnds = (b: Board) => {
  const from = b.lines().length;
  (syncAllMaxHp as Fn)(b.tc);
  return b.lines().slice(from);
};
const naming = (lines: Line[], h: Character) => lines.filter((l) => l.text.includes(h.name));

describe('R-249: a hero’s maximum HP changing outside a fight names its cause', () => {
  test('a discovery gained: the line names it, in the ruling’s words, and is told to his realm alone', () => {
    const b = fresh();
    const h = heroOf(b, 'Brennan the Grey', { druid: 1 });
    theTurnBegins(b);
    const was = h.maxHp;
    knows(b, 0, 'au18');
    const lines = naming(thePhaseEnds(b), h);
    expect(lines.map((l) => l.text)).toEqual([
      `💪 Barkskin hardens Brennan the Grey: his maximum HP rises by 3 to ${String(was + 3)} (current HP ${String(was + 3)}).`,
    ]);
    expect(lines[0]?.targets).toEqual([0]);
  });

  test('an item picked up, then given away: the rise and the fall name it; told once each', () => {
    const b = fresh();
    const h = heroOf(b, 'Odo Ashford', { melee: 2 });
    theTurnBegins(b);
    const was = h.maxHp;
    const amulet = { ...AMULET, id: 901 };
    h.items.push(amulet);
    (applyItemMaxHp as Fn)(h, amulet, b.G.players); // it changes hands: his maximum is synced at once, with no line
    expect(naming(thePhaseEnds(b), h).map((l) => l.text)).toEqual([
      `💪 The Amulet of Fortitude hardens Odo Ashford: his maximum HP rises by 8 to ${String(was + 8)} (current HP ${String(was + 8)}).`,
    ]);
    expect(naming(thePhaseEnds(b), h), 'told once').toEqual([]);
    h.items = [];
    (applyItemMaxHp as Fn)(h, amulet, b.G.players);
    expect(naming(thePhaseEnds(b), h).map((l) => l.text)).toEqual([
      `Without the Amulet of Fortitude, Odo Ashford's maximum HP falls by 8 to ${String(was)}.`,
    ]);
  });

  test('two causes in one phase are both named', () => {
    const b = fresh();
    const h = heroOf(b, 'Wynn of the Fens', { druid: 2 });
    theTurnBegins(b);
    const was = h.maxHp;
    knows(b, 0, 'au18');
    h.items.push({ ...AMULET, id: 902 }); // carried off by a path that syncs nothing: the phase's end does
    expect(naming(thePhaseEnds(b), h).map((l) => l.text)).toEqual([
      `💪 Barkskin and the Amulet of Fortitude harden Wynn of the Fens: his maximum HP rises by 11 to ${String(was + 11)} (current HP ${String(was + 11)}).`,
    ]);
  });

  test('a Practice that brings his first level of Druid names Barkskin in its bracket; the phase’s end adds nothing', () => {
    const b = fresh();
    const h = heroOf(b, 'Tamsin Reedwater', { druid: 0, melee: 1 });
    knows(b, 0, 'au18');
    theTurnBegins(b);
    const was = h.maxHp;
    const from = b.lines().length;
    withRolls(engine, 1, () => (resolvePracticeSkillOrder as Fn)(b.tc, h, 1, 'druid'));
    const practised = naming(b.lines().slice(from), h).find((l) => l.text.includes('practises'));
    expect(practised?.text).toContain(`(Barkskin: Max HP +3 → ${String(was + 3)}.)`);
    expect(naming(thePhaseEnds(b), h)).toEqual([]);
  });

  test('the Grand Library’s discovery raises the king’s maximum: told as the turn ends, naming it', () => {
    const b = fresh();
    const all = (b.theEnginesFunctionOrTable('SAGE_DISCOVERIES_P') as { id: string }[]).map((d) => d.id);
    library(b, 0, seatOf(b, 0), ...all.filter((id) => id !== 'sd72'));
    const k = kingOf(b, 0);
    inStep(b, k);
    theTurnBegins(b);
    const was = k.maxHp;
    b.tc._currentPhase = null;
    (b.tc as unknown as { _afterPhases: boolean })._afterPhases = true;
    (newTurnCounterKingSuccessionSummonsAndSpellsEndAndTheGrandDesigns as Fn)(b.tc);
    expect((realm(b, 0)['discoveries'] as { id: string }[]).at(-1)?.id, 'staged: the Library gives sd72').toBe('sd72');
    expect(naming(b.lines(), k).map((l) => l.text)).toContain(
      `💪 Royal Physicians hardens ${k.name}: his maximum HP rises by 8 to ${String(was + 8)} (current HP ${String(was + 8)}).`,
    );
  });

  test('a new king’s own discoveries are told as he is crowned, naming them', () => {
    const b = fresh();
    knows(b, 0, 'sd72');
    theTurnBegins(b);
    kingFalls(b, 0);
    b.tc._currentPhase = null;
    (b.tc as unknown as { _afterPhases: boolean })._afterPhases = true;
    (newTurnCounterKingSuccessionSummonsAndSpellsEndAndTheGrandDesigns as Fn)(b.tc);
    const heir = b.G.characters.find((c) => c.player === 0 && c['_isHeir'] === true);
    expect(heir, 'staged: an heir is crowned').toBeTruthy();
    if (!heir) return;
    expect(
      naming(b.lines(), heir)
        .filter((l) => l.text.startsWith('💪'))
        .map((l) => l.text),
    ).toEqual([
      `💪 Royal Physicians hardens ${heir.name}: his maximum HP rises by 8 to ${String(heir.maxHp)} (current HP ${String(heir.maxHp)}).`,
    ]);
    expect(heir.maxHp).toBe((computeMaxHp as Fn)(heir, b.G.players));
  });

  test('a rise no part explains is still told, with no cause, as before', () => {
    const b = fresh();
    const h = heroOf(b, 'Gilda Marrow', { melee: 1 });
    theTurnBegins(b);
    h.maxHp -= 2;
    h.hp = h.maxHp;
    expect(naming(thePhaseEnds(b), h).map((l) => l.text)).toEqual([
      `💪 Gilda Marrow's maximum HP rises by 2 to ${String(h.maxHp)} (current HP ${String(h.maxHp)}).`,
    ]);
  });
});
