// A realm whose hero slew a hero pays him double once it raises him (batch C item 3; R-485, R-486, R-487): the hero's
// death (handleHeroDeath) keeps on his record and his grave the realm whose hero struck the killing blow, and no realm
// for a lair's guardian; Resurrect (workResurrect) then raises him into any realm, and the realm that slew him pays his
// whole wage twice over, his creed part worked out afresh for it; a skill rise keeps the doubling (recalcHeroPay), his
// leaving that service ends it, and under an enemy's Charm for the season he still costs his own realm double. Each realm's
// view of the dead (playerView) says only whether ITS hero slew him, never another realm's kill, and its report
// (buildTurnReport) offers the body to its Resurrect. The computer realms' plan (botRaiseTargets, R-488) raises him
// when the chest can bear his double wage, and leaves him when it can't.
// Sir Aldo of Esterhold (realm 1) falls at Varn's Ford to Captain Vesk of Grimholt (realm 0, Good); Brother Kell of
// Grimholt and Sister Mae of Westmarch (realm 2) stand over the body.
// Level 1 (unit): the death, the spell, the wage, the view, the report and the bots' plan called as the engine calls
// them, on the middle of a bot world made on the engine's modules
// (tests/lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts). Not lower: the death writes the record the
// spell, the wage, the view and the plan read. No die decides what is checked.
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

// the run's seed (npm test sets KC_SEED; the nightly varies it), 1 when none is set
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const engine = await loadTheEngineOnItsModules({ seed: SEED });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
type Fn = (...a: unknown[]) => unknown;
const { handleHeroDeath } = await import('../../src/engine/heroes/hero-death-and-leaderless-hosts.ts');
const { workResurrect } =
  await import('../../src/engine/orders/spells/white-magic-spells-the-cast-spell-order-works.ts');
const { recalcHeroPay } = await import('../../src/engine/heroes/effective-skills-and-hidden-heroes.ts');
const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
const { buildTurnReport } = await import('../../src/views/turn-report.ts');
const { botLedger, botRaiseTargets } = await import('../../src/engine/bots/strategy.ts');
const { theInputAComputerRealmPlansFrom } =
  await import('../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts');

/** Grimholt (realm 0, Good) and Westmarch (realm 2, Good) beside Esterhold (realm 1); at Varn's Ford stand Captain Vesk
 *  and Brother Kell of Grimholt, Sir Aldo of Esterhold (Evil, 6 skill points) and Sister Mae of Westmarch. */
function stage() {
  const b = board(engine, world, 2);
  plainRealms(b);
  Object.assign(must(b.G.players[0], 'realm 0'), { name: 'Grimholt', alignment: 'Good' });
  Object.assign(must(b.G.players[1], 'realm 1'), { name: 'Esterhold', alignment: 'Evil' });
  Object.assign(must(b.G.players[2], 'realm 2'), { name: 'Westmarch', alignment: 'Good' });
  const varnsFord = Object.assign(b.X, { name: "Varn's Ford" });
  const named = (c: ReturnType<typeof hero>, name: string) => Object.assign(c, { name });
  const vesk = named(hero(b, { player: 0, at: varnsFord, hp: 30 }), 'Captain Vesk');
  const kell = named(hero(b, { player: 0, at: varnsFord, skills: { white: 2 } }), 'Brother Kell');
  const mae = named(hero(b, { player: 2, at: varnsFord, skills: { white: 2 } }), 'Sister Mae');
  const aldo = named(
    hero(b, { player: 1, at: varnsFord, hp: 24, skills: { melee: 2, tactical: 2, march: 1, white: 1 } }),
    'Sir Aldo',
  );
  aldo['alignment'] = 'Evil';
  aldo['_hireAlignWage'] = 1;
  return { b, vesk, kell, mae, aldo, varnsFord };
}
type Stage = ReturnType<typeof stage>;
/** `dead` slain by `killer` (none: a lair's guardian), in a fight between two heroes when there is a killer. */
function slain(s: Stage, dead: Stage['aldo'], killer: Stage['vesk'] | null) {
  dead.hp = 0;
  (handleHeroDeath as unknown as Fn)(s.b.tc, dead, killer, { aFightBetweenTwoHeroes: killer != null });
}
/** `caster` casts Resurrect on Sir Aldo's body: whether the spell is worked. */
function raises(s: Stage, caster: Stage['kell']) {
  return (workResurrect as unknown as Fn)({
    turnContext: s.b.tc,
    G: s.b.G,
    c: caster,
    ph: 2,
    extra: String(s.aldo.id),
    prov: s.varnsFord,
    player: s.b.G.players[caster.player ?? 0],
  });
}
const theGraveOf = (s: Stage) =>
  (Reflect.get(s.b.G, 'heroGraveyard') as readonly { id: number; slainBy?: number[] }[]).find(
    (g) => g.id === s.aldo.id,
  );

describe("the record of a hero's slayers (R-486, R-487)", () => {
  test('Captain Vesk slays Sir Aldo: Grimholt is kept on his record and on his grave', () => {
    const s = stage();
    slain(s, s.aldo, s.vesk);
    expect([s.aldo['_slainByRealms'], theGraveOf(s)?.slainBy]).toEqual([[0], [0]]);
  });
  test("a lair's guardian slays him: no realm is kept", () => {
    const s = stage();
    slain(s, s.aldo, null);
    expect([s.aldo['_slainByRealms'] ?? [], theGraveOf(s)?.slainBy]).toEqual([[], []]);
  });
  test("under Grimholt's Charm, his own Esterhold's hero slays him: no realm is kept; Grimholt's hero slays him: Grimholt is kept", () => {
    // Grimholt Evil here: a Good realm's companions would carry him off the field alive (Fellowship of the Table)
    const underGrimholtsCharm = (s: Stage) => {
      Object.assign(must(s.b.G.players[0], 'realm 0'), { alignment: 'Evil' });
      Object.assign(s.aldo, { player: 0, _charmTempControl: true, _charmOriginalPlayer: 1 });
    };
    const byHisOwn = stage();
    underGrimholtsCharm(byHisOwn);
    const ser = Object.assign(hero(byHisOwn.b, { player: 1, at: byHisOwn.varnsFord, hp: 30 }), { name: 'Ser Brann' });
    slain(byHisOwn, byHisOwn.aldo, ser);
    const byTheCharmer = stage();
    underGrimholtsCharm(byTheCharmer);
    slain(byTheCharmer, byTheCharmer.aldo, byTheCharmer.vesk);
    expect([byHisOwn.aldo['_slainByRealms'] ?? [], byTheCharmer.aldo['_slainByRealms'] ?? []]).toEqual([[], [0]]);
  });
  test('each realm sees only whether its own hero slew him', () => {
    const s = stage();
    slain(s, s.aldo, s.vesk);
    const slainByItsRealm = (realm: number) =>
      playerView(s.b.G as never, realm).theDeadItKnowsOf.find((g) => g.id === s.aldo.id)?.slainByItsRealm;
    expect([slainByItsRealm(0), slainByItsRealm(2)]).toEqual([true, false]);
  });
  test("each realm's report offers his body to its Resurrect, and tells Grimholt alone of the double wage", () => {
    const s = stage();
    slain(s, s.aldo, s.vesk);
    const theBodyAsTheReportListsIt = (realm: number) => {
      const rep = buildTurnReport(playerView(s.b.G as never, realm)) as {
        knownDeadHeroes?: { id: number; raisable: boolean; whyNot: string; slainByYourRealm: boolean }[];
        visibleDeadHeroes?: { id: number; slainByYourRealm: boolean }[];
      };
      const listed = rep.knownDeadHeroes?.find((g) => g.id === s.aldo.id);
      const seen = rep.visibleDeadHeroes?.find((g) => g.id === s.aldo.id);
      return [listed?.raisable, listed?.whyNot, listed?.slainByYourRealm, seen?.slainByYourRealm];
    };
    expect([theBodyAsTheReportListsIt(0), theBodyAsTheReportListsIt(2)]).toEqual([
      [true, '', true, true],
      [true, '', false, false],
    ]);
  });
});

describe('the double wage of a realm that slew him (R-485, R-486)', () => {
  test('Brother Kell raises him: he serves Grimholt at double his whole wage, his creed part worked out for Grimholt', () => {
    const s = stage();
    slain(s, s.aldo, s.vesk);
    // a Good crown pays an Evil hero 4g for his creed, and 1g for his 6 skill points: 5g, doubled
    expect([raises(s, s.kell), s.aldo.player, s.aldo['_hireAlignWage'], s.aldo['pay']]).toEqual([true, 0, 4, 10]);
  });
  test('Sister Mae raises him instead: Westmarch never slew him, and pays him once', () => {
    const s = stage();
    slain(s, s.aldo, s.vesk);
    expect([raises(s, s.mae), s.aldo.player, s.aldo['pay']]).toEqual([true, 2, 5]);
  });
  test('a skill rise keeps the doubling; under an enemy Charm he still costs Grimholt double; leaving its service ends it', () => {
    const s = stage();
    slain(s, s.aldo, s.vesk);
    raises(s, s.kell);
    s.aldo.skills = { ...s.aldo.skills, melee: 6 }; // 10 points: 2g for his skill
    recalcHeroPay(s.aldo);
    const afterARise = s.aldo['pay'];
    Object.assign(s.aldo, { player: 1, _charmTempControl: true, _charmOriginalPlayer: 0 });
    recalcHeroPay(s.aldo);
    const underACharm = s.aldo['pay'];
    Object.assign(s.aldo, { player: 2, _charmTempControl: false, _charmOriginalPlayer: null });
    recalcHeroPay(s.aldo);
    expect([afterARise, underACharm, s.aldo['pay']]).toEqual([12, 12, 6]);
  });
});

describe('the computer realms raise any body they can afford (R-488)', () => {
  const theBodiesGrimholtWouldRaise = (s: Stage) =>
    botRaiseTargets(theInputAComputerRealmPlansFrom(s.b.G as never, 0)).map((t) => [t.g.id, t.theWageHeWouldDraw ?? 0]);
  test("with gold in its chest, Grimholt's plan raises Sir Aldo, counting his double wage", () => {
    const s = stage();
    slain(s, s.aldo, s.vesk);
    Object.assign(must(s.b.G.players[0], 'realm 0'), { gold: 500 });
    expect(theBodiesGrimholtWouldRaise(s)).toEqual([[s.aldo.id, 10]]);
  });
  test('with an empty chest, it leaves him where he lies', () => {
    const s = stage();
    slain(s, s.aldo, s.vesk);
    Object.assign(must(s.b.G.players[0], 'realm 0'), { gold: 0 });
    expect(theBodiesGrimholtWouldRaise(s)).toEqual([]);
  });
  test('the wages add up: of two bodies it could each afford alone, it raises only the stronger when both would break its ceiling', () => {
    const s = stage();
    // Ser Brann of Esterhold (Evil, 5 skill points) falls beside Sir Aldo to Captain Vesk: 4g and 1g, doubled, as Sir Aldo's
    const brann = Object.assign(
      hero(s.b, { player: 1, at: s.varnsFord, skills: { melee: 2, tactical: 2, march: 1 } }),
      { name: 'Ser Brann' },
    );
    Object.assign(brann, { alignment: 'Evil', _hireAlignWage: 1 });
    slain(s, s.aldo, s.vesk);
    slain(s, brann, s.vesk);
    const input = theInputAComputerRealmPlansFrom(s.b.G as never, 0);
    // Grimholt's ledger: no wages yet, a ceiling of 15g, gold enough: each body's 10g fits alone, both together don't
    Object.assign(botLedger(input), { upkeep: 0, upkeepCap: 15, budget: 500, theGoldTheWagesLeave: undefined });
    expect(botRaiseTargets(input).map((t) => [t.g.id, t.theWageHeWouldDraw ?? 0])).toEqual([[s.aldo.id, 10]]);
  });
});
