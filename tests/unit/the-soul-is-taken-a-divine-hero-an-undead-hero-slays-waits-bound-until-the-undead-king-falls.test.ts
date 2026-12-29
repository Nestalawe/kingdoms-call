// The soul taken (R-344 to R-348): a Divine realm's hero slain by the blow or spell of a hero of an Undead
// realm has his soul bound. A bound soul blocks Divine Grace and every realm's Resurrect. Any death of the Undead realm's
// king frees the souls it bound: they return by Divine Grace as if just fallen, at the start of the turn after the one
// they are freed in (R-528). A Divine king whose soul is bound is succeeded; freed, he returns as a hero of his realm,
// not its king. And a Divine hero slain on blighted land never returns by Divine Grace. A charmed hero is his own
// realm's in all of it, whoever holds him (R-559).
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
  test('King Morth slain: the next turn Sir Aldo rises at holy Ashvale, spending it (R-528)', () => {
    const s = stage();
    slain(s, s.aldo, s.vesk);
    theTurnTurns(s);
    slain(s, s.morth, null);
    theTurnTurns(s);
    expect([s.aldo.alive, s.aldo.location, s.aldo.hp, s.b.G.players[1]?.['consecratedProvIds']]).toEqual([
      true,
      s.ashvale.id,
      12,
      [],
    ]);
  });
  test('slain by a hero of an Evil realm, Sir Aldo returns the next turn as ever (R-528)', () => {
    const s = stage({ slayersCreed: 'Evil' });
    slain(s, s.aldo, s.vesk);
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
    // (raised by Resurrect in the turn he fell, Ashvale stays holy: the grace has nothing left to do)
    expect(free.b.G.players[1]?.['consecratedProvIds']).toEqual([free.ashvale.id]);
  });
});

describe('a charmed hero is his own realm’s, for his soul and for the blight (R-559)', () => {
  /** `c` under the Charm of a hero of realm `charmer`: he fights as its hero for the turn, his own realm remembered. */
  const charm = (c: Stage['aldo'], charmer: number) =>
    Object.assign(c, { _charmTempControl: true, _charmOriginalPlayer: c.player, player: charmer });
  const theSoulsLines = (s: Stage) => s.b.lines().filter((l) => l.text.includes('soul'));

  test.each([
    ['a realm of another creed', 2],
    ["the slayer's own realm", 0],
  ])(
    'Sir Aldo, charmed by %s and slain by Captain Vesk: his soul is bound, and Esterhold is told',
    (_whose, charmer) => {
      const s = stage();
      Object.assign(must(s.b.G.players[2], 'realm 2'), { name: 'Westmarch', alignment: 'Evil' });
      charm(s.aldo, charmer);
      slain(s, s.aldo, s.vesk);
      expect(theGraveOf(s, s.aldo)).toMatchObject({ _soulBoundBy: 0 });
      expect(theSoulsLines(s).map((l) => (l as unknown as { targets: number[] }).targets)).toEqual([[0, 1]]);
    },
  );
  test('a hero of an Evil realm a Divine realm has charmed keeps his soul from Captain Vesk', () => {
    const s = stage();
    Object.assign(must(s.b.G.players[2], 'realm 2'), { name: 'Westmarch', alignment: 'Evil' });
    Object.assign(s.aldo, { player: 2 });
    charm(s.aldo, 1);
    slain(s, s.aldo, s.vesk);
    expect(theGraveOf(s, s.aldo)).not.toHaveProperty('_soulBoundBy');
    expect(theSoulsLines(s)).toEqual([]);
  });
  test("on blighted land, the grace is lost to a Divine realm's hero under an Evil Charm, and never to an Evil realm's under a Divine one", () => {
    const theGraceLost = (own: number, charmer: number) => {
      const s = stage();
      Object.assign(must(s.b.G.players[2], 'realm 2'), { name: 'Westmarch', alignment: 'Evil' });
      Object.assign(s.b.G.world, { blightedProvIds: [s.varnsFord.id] });
      Object.assign(s.aldo, { player: own });
      charm(s.aldo, charmer);
      slain(s, s.aldo, null);
      return '_divineLost' in must(theGraveOf(s, s.aldo), 'his grave');
    };
    expect([theGraceLost(1, 2), theGraceLost(2, 1)]).toEqual([true, false]);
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
