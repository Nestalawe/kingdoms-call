// The soul taken (B-09h item 8, R-344 to R-348): a Divine realm's hero slain by the blow or spell of a hero of an Undead
// realm has his soul bound. A bound soul blocks Divine Grace and every realm's Resurrect. Any death of the Undead realm's
// king frees the souls it bound: they return by Divine Grace as if just fallen, missing the whole turn after the one
// they are freed in and rising at the start of the turn after that (R-492). A Divine king whose soul is bound is
// succeeded; freed, he returns as a hero of his realm, not its king, and waits as a hero does. And a Divine hero slain
// on blighted land never returns by Divine Grace.
// Sir Aldo of Esterhold (realm 1, Divine, holy ground at Ashvale) falls at Varn's Ford to Captain Vesk of Grimholt
// (realm 0, Undead, King Morth); Brother Osric of Esterhold stands over the body with Resurrect.
// Level 1 (unit): the hero's death (handleHeroDeath), both parts of the new turn and Resurrect's work called as the
// engine calls them, on the middle of a bot world made on the engine's modules (tests/lib/the-middle-of-a-bot-world-in-
// a-turn-on-the-engines-modules.ts). Not lower: the death marks the grave, and the new turn and the spell read the mark.
// No die decides what is checked.
import { describe, expect, test } from 'vitest';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { plainRealms } from '../lib/recruit-hire-and-realm-works-order-cases.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
type Fn = (...a: unknown[]) => unknown;
const { handleHeroDeath } = await import('../../src/engine/heroes/hero-death-and-leaderless-hosts.ts');
const { newTurnCounterKingSuccessionSummonsAndSpellsEndAndTheGrandDesigns: partOne } =
  await import('../../src/engine/turn/new-turn-counter-king-succession-summons-and-spells-end-and-the-grand-designs.ts');
const { newTurnWarAcademyInformantsDivineResurrectionGravesMercenariesWanderersAndTheFinalReconcile: partTwo } =
  await import('../../src/engine/turn/new-turn-war-academy-informants-divine-resurrection-graves-mercenaries-wanderers-and-the-final-reconcile.ts');
const { workResurrect } =
  await import('../../src/engine/orders/spells/white-magic-spells-the-cast-spell-order-works.ts');

/** Grimholt (realm 0, `slayersCreed`, King Morth at the middle) holds Varn's Ford, where Captain Vesk stands; Esterhold
 *  (realm 1, Divine, King Odo) holds Ashvale, consecrated, two hexes off; Sir Aldo and Brother Osric of Esterhold stand
 *  at Varn's Ford. */
function stage(o: { slayersCreed?: string } = {}) {
  const b = board(engine, world, 4);
  plainRealms(b);
  Object.assign(must(b.G.players[0], 'realm 0'), { name: 'Grimholt', alignment: o.slayersCreed ?? 'Undead' });
  const esterhold = must(b.G.players[1], 'realm 1');
  Object.assign(esterhold, { name: 'Esterhold', alignment: 'Divine' });
  const varnsFord = must(b.ring1[0], "Varn's Ford");
  const ashvale = must(
    b.ring2.find((p) => !b.nbrs(varnsFord).includes(p)),
    "a province two hexes from Varn's Ford",
  );
  Object.assign(b.X, { name: 'Gravenhold' });
  Object.assign(varnsFord, { name: "Varn's Ford" });
  Object.assign(ashvale, { name: 'Ashvale' });
  b.own(b.X, 0);
  b.own(varnsFord, 0);
  b.own(ashvale, 1);
  esterhold['consecratedProvIds'] = [ashvale.id];
  const named = (c: ReturnType<typeof hero>, name: string) => Object.assign(c, { name });
  const morth = named(hero(b, { player: 0, at: b.X, king: true, hp: 40 }), 'King Morth');
  const vesk = named(hero(b, { player: 0, at: varnsFord, hp: 30 }), 'Captain Vesk');
  const odo = named(hero(b, { player: 1, at: ashvale, king: true, hp: 30 }), 'King Odo');
  const aldo = named(hero(b, { player: 1, at: varnsFord, hp: 24 }), 'Sir Aldo');
  const osric = named(hero(b, { player: 1, at: varnsFord, skills: { white: 2 } }), 'Brother Osric');
  return { b, morth, vesk, odo, aldo, osric, varnsFord, ashvale };
}
type Stage = ReturnType<typeof stage>;
/** `dead` slain by `killer` (none: a lair's guardian), in a fight between two heroes when there is a killer. */
function slain(s: Stage, dead: Stage['aldo'], killer: Stage['vesk'] | null) {
  dead.hp = 0;
  (handleHeroDeath as unknown as Fn)(s.b.tc, dead, killer, { aFightBetweenTwoHeroes: killer != null });
}
function theTurnTurns(s: Stage) {
  s.b.tc._currentPhase = null;
  (partOne as unknown as Fn)(s.b.tc);
  (partTwo as unknown as Fn)(s.b.tc);
}
const theGraveOf = (s: Stage, c: Stage['aldo']) =>
  (Reflect.get(s.b.G, 'heroGraveyard') as readonly { id: number }[]).find((g) => g.id === c.id);

describe("a Divine hero slain by an Undead realm's hero: his soul is bound (R-344, R-345, R-346, R-347)", () => {
  test('Sir Aldo slain by Captain Vesk does not return while King Morth lives; Ashvale stays holy', () => {
    const s = stage();
    slain(s, s.aldo, s.vesk);
    theTurnTurns(s);
    theTurnTurns(s);
    expect([s.aldo.alive, s.b.G.players[1]?.['consecratedProvIds']]).toEqual([false, [s.ashvale.id]]);
    expect(s.b.lines().some((l) => l.text.includes('Sir Aldo') && l.text.includes('soul'))).toBe(true);
  });
  test('King Morth slain: Sir Aldo still lies dead through the next turn, and rises at holy Ashvale the turn after, spending it (R-492)', () => {
    const s = stage();
    slain(s, s.aldo, s.vesk);
    theTurnTurns(s);
    slain(s, s.morth, null);
    theTurnTurns(s);
    expect([s.aldo.alive, s.b.G.players[1]?.['consecratedProvIds']]).toEqual([false, [s.ashvale.id]]);
    theTurnTurns(s);
    expect([s.aldo.alive, s.aldo.location, s.aldo.hp, s.b.G.players[1]?.['consecratedProvIds']]).toEqual([
      true,
      s.ashvale.id,
      12,
      [],
    ]);
  });
  test('slain by a hero of an Evil realm, Sir Aldo returns by Divine Grace as ever: dead through the next turn, risen the turn after (R-491)', () => {
    const s = stage({ slayersCreed: 'Evil' });
    slain(s, s.aldo, s.vesk);
    theTurnTurns(s);
    expect(s.aldo.alive).toBe(false);
    theTurnTurns(s);
    expect([s.aldo.alive, s.aldo.location]).toEqual([true, s.ashvale.id]);
  });
  test("Brother Osric's Resurrect cannot reach the bound soul; an unbound one it raises", () => {
    const cast = (s: Stage) =>
      (workResurrect as unknown as Fn)({
        turnContext: s.b.tc,
        G: s.b.G,
        c: s.osric,
        ph: 2,
        extra: String(s.aldo.id),
        prov: s.varnsFord,
        player: s.b.G.players[1],
      });
    const bound = stage();
    slain(bound, bound.aldo, bound.vesk);
    expect([cast(bound), bound.aldo.alive]).toEqual([false, false]);
    const free = stage();
    slain(free, free.aldo, null);
    expect([cast(free), free.aldo.alive]).toEqual([true, true]);
    // the turn he waits for Divine Grace, Resurrect still reaches him, and Ashvale stays holy (R-491)
    const waiting = stage();
    slain(waiting, waiting.aldo, null);
    theTurnTurns(waiting);
    expect(waiting.aldo.alive).toBe(false);
    expect([cast(waiting), waiting.aldo.alive, waiting.b.G.players[1]?.['consecratedProvIds']]).toEqual([
      true,
      true,
      [waiting.ashvale.id],
    ]);
  });
});

describe('a Divine king whose soul is bound (R-348), and a Divine hero slain on blighted land', () => {
  test('King Odo bound: his heir is crowned; freed, he returns as a hero of Esterhold, not its king', () => {
    const s = stage();
    slain(s, s.odo, s.vesk);
    theTurnTurns(s);
    const theKingsOfEsterhold = () => s.b.G.characters.filter((c) => c.player === 1 && c.isKing && c.alive);
    expect([s.odo.alive, theKingsOfEsterhold().length]).toEqual([false, 1]);
    slain(s, s.morth, null);
    theTurnTurns(s);
    expect(s.odo.alive).toBe(false); // a freed king waits as a hero does (R-492)
    theTurnTurns(s);
    expect([s.odo.alive, s.odo.isKing, theKingsOfEsterhold().length]).toEqual([true, false, 1]);
  });
  test("Sir Aldo slain at blighted Varn's Ford never returns by Divine Grace", () => {
    const s = stage();
    Object.assign(s.b.G.world, { blightedProvIds: [s.varnsFord.id] });
    slain(s, s.aldo, null);
    theTurnTurns(s);
    theTurnTurns(s);
    expect([s.aldo.alive, theGraveOf(s, s.aldo) != null]).toEqual([false, true]);
  });
});
