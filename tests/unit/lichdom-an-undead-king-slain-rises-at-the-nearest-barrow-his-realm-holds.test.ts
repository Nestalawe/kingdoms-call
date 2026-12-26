// Lichdom (R-342, R-343): an Undead king who falls rises at the start of the next turn at the barrow his
// realm holds nearest where he fell (a tie by the world's order), as Divine Grace returns a hero: at half his most
// health, without companies (his skeletons crumble) and items (they go to his slayer), still king; no heir is
// crowned while he waits. If his realm holds no barrow at the next turn's start, he stays dead and the heir is crowned.
// King Morth of Grimholt (realm 0, Undead) falls at Varn's Ford to Sir Aldo of Esterhold; Grimholt holds the barrows of
// Barrowmere (next to Varn's Ford) and of Thornmere (farther).
// Level 1 (unit): the hero's death (handleHeroDeath) and both parts of the new turn called as resolveTurn calls them, on
// the middle of a bot world made on the engine's modules (tests/lib/the-middle-of-a-bot-world-in-a-turn-on-the-
// engines-modules.ts); and the barrow chosen, on plain values. Not lower: the death marks the king, the new turn's
// succession and return read the mark. No die decides what is checked.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  type Board,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { plainRealms } from '../lib/recruit-hire-and-realm-works-order-cases.ts';
import { skeletal } from '../lib/item-and-army-order-cases.ts';
import { theBarrowAKingRisesAt } from '../../src/engine/rules-on-plain-values/lichdom-an-undead-king-who-falls-rises-at-the-nearest-barrow-his-realm-holds.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
type Fn = (...a: unknown[]) => unknown;
const { handleHeroDeath } = await import('../../src/engine/heroes/hero-death-and-leaderless-hosts.ts');
const { newTurnCounterKingSuccessionSummonsAndSpellsEndAndTheGrandDesigns: partOne } =
  await import('../../src/engine/turn/new-turn-counter-king-succession-summons-and-spells-end-and-the-grand-designs.ts');
const { newTurnWarAcademyInformantsDivineResurrectionGravesMercenariesWanderersAndTheFinalReconcile: partTwo } =
  await import('../../src/engine/turn/new-turn-war-academy-informants-divine-resurrection-graves-mercenaries-wanderers-and-the-final-reconcile.ts');

/** A barrow Grimholt (realm 0) has found: one it holds but has not found raises no king (R-532). */
const aBarrow = [{ name: 'Barrow of the Old Kings', barrow: true, discovered: true, discoveredBy: [0] }];

/** Grimholt (realm 0, Undead) holds Barrowmere (the middle, a barrow), Varn's Ford (beside it) and, unless `noFar`,
 *  Thornmere (two hexes from Varn's Ford, a barrow); King Morth (40 HP at most, a sword, a living company and a
 *  skeletal one) stands at Varn's Ford, where Sir Aldo of Esterhold slays him. */
function stage(o: { barrowmereIsABarrow?: boolean } = {}) {
  const b = board(engine, world, 4);
  plainRealms(b);
  Object.assign(must(b.G.players[0], 'realm 0'), { name: 'Grimholt', alignment: 'Undead' });
  Object.assign(must(b.G.players[1], 'realm 1'), { name: 'Esterhold', alignment: 'Divine' });
  const varnsFord = must(b.ring1[0], "Varn's Ford");
  const thornmere = must(
    b.ring2.find((p) => !b.nbrs(varnsFord).includes(p)),
    "a province two hexes from Varn's Ford",
  );
  Object.assign(b.X, { name: 'Barrowmere', features: o.barrowmereIsABarrow === false ? [] : aBarrow });
  Object.assign(varnsFord, { name: "Varn's Ford" });
  Object.assign(thornmere, { name: 'Thornmere', features: aBarrow });
  for (const p of [b.X, varnsFord, thornmere]) b.own(p, 0);
  const morth = hero(b, { player: 0, at: varnsFord, king: true, hp: 40, skills: { melee: 3, necromancy: 2 } });
  Object.assign(morth, { name: 'King Morth', alignment: 'Undead', armies: [skeletal('Bones a')] });
  morth.items = [{ name: 'Sword of the Barrow-King', type: 'weapon' }];
  const aldo = hero(b, { player: 1, at: varnsFord, skills: { melee: 4 } });
  Object.assign(aldo, { name: 'Sir Aldo' });
  return { b, morth, aldo, varnsFord, thornmere };
}
/** Morth slain by Aldo in the turn's fourth phase, then the next turn begins. */
function slainAndTheTurnTurns(s: ReturnType<typeof stage>, between?: (b: Board) => void) {
  s.morth.hp = 0;
  (handleHeroDeath as unknown as Fn)(s.b.tc, s.morth, s.aldo, { cause: 'duel' });
  const marked = (s.morth as unknown as Record<string, unknown>)['_lichReturn'] === true;
  between?.(s.b);
  s.b.tc._currentPhase = null;
  (partOne as unknown as Fn)(s.b.tc);
  (partTwo as unknown as Fn)(s.b.tc);
  return marked;
}
const theLivingKingsOf = (b: Board, pi: number) => b.G.characters.filter((c) => c.player === pi && c.isKing && c.alive);

describe('an Undead king slain rises at the barrow his realm holds nearest where he fell (R-342, R-343)', () => {
  test('King Morth rises at Barrowmere, at half his most health, with no host and no sword, still king', () => {
    const s = stage();
    const marked = slainAndTheTurnTurns(s);
    const m = s.morth;
    expect({
      marked,
      alive: m.alive,
      hp: m.hp,
      at: m.location,
      armies: m.armies.length,
      items: m.items.length,
    }).toEqual({ marked: true, alive: true, hp: 20, at: s.b.X.id, armies: 0, items: 0 });
    expect(s.aldo.items.map((i) => i['name'])).toContain('Sword of the Barrow-King');
    expect(theLivingKingsOf(s.b, 0).map((c) => c.name)).toEqual(['King Morth']);
    expect((s.morth as unknown as Record<string, unknown>)['_lichReturn']).toBeUndefined();
    expect(s.b.lines().some((l) => l.text.includes('King Morth') && l.text.includes('Barrowmere'))).toBe(true);
  });
  test('with Barrowmere no barrow, he rises at Thornmere, the one his realm holds', () => {
    const s = stage({ barrowmereIsABarrow: false });
    slainAndTheTurnTurns(s);
    expect([s.morth.alive, s.morth.location]).toEqual([true, s.thornmere.id]);
  });
  test("with no barrow held at the next turn's start, he stays dead and the heir is crowned", () => {
    const s = stage();
    slainAndTheTurnTurns(s, (b) => {
      for (const p of b.G.world.provinces)
        if ((p['features'] as readonly { barrow?: boolean }[]).some((f) => f.barrow)) b.own(p, 1);
    });
    expect(s.morth.alive).toBe(false);
    expect(theLivingKingsOf(s.b, 0)).toHaveLength(1);
    expect(theLivingKingsOf(s.b, 0)[0]?.id).not.toBe(s.morth.id);
  });
  test('with its barrows held but none of them found, he stays dead and the heir is crowned (R-532)', () => {
    const s = stage();
    slainAndTheTurnTurns(s, (b) => {
      for (const p of b.G.world.provinces)
        for (const f of p['features'] as { barrow?: boolean; discovered?: boolean; discoveredBy?: number[] }[])
          if (f.barrow) Object.assign(f, { discovered: false, discoveredBy: [] });
    });
    expect(s.morth.alive).toBe(false);
    expect(theLivingKingsOf(s.b, 0)).toHaveLength(1);
    expect(theLivingKingsOf(s.b, 0)[0]?.id).not.toBe(s.morth.id);
  });
  test('a king of another creed is not raised by a barrow', () => {
    const s = stage();
    Object.assign(must(s.b.G.players[0], 'realm 0'), { alignment: 'Evil' });
    expect(slainAndTheTurnTurns(s)).toBe(false);
    expect(s.morth.alive).toBe(false);
  });
});

describe('the barrow chosen, on plain values', () => {
  /** A barrow of id `id`, `d` hexes from where he fell. */
  const at = (id: number, d: number) => ({ id, d });
  const theDistance = (p: { d: number }) => p.d;
  test('the nearest; a tie goes to the first in the world’s order; none held, none', () => {
    expect([
      theBarrowAKingRisesAt([at(30, 4), at(20, 1)], theDistance)?.id,
      theBarrowAKingRisesAt([at(31, 2), at(21, 2)], theDistance)?.id,
      theBarrowAKingRisesAt([], theDistance),
    ]).toEqual([20, 21, null]);
  });
});
