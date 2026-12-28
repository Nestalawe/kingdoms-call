// The raising realm's creed decides whether, and as what, a fallen hero rises (batch C item 8; R-489, R-490): a Divine
// realm's report greys out the body of a hero of the Undead creed, with its reason, and its computer realm's plan
// (botRaiseTargets) leaves him; an Undead realm's report says he would rise Undead, and its plan raises him, his wage
// worked out for his new creed. Sir Aldo, a Divine hero of Esterhold (realm 1), and Mordric, an Undead hero of
// Esterhold, lie fallen at Varn's Ford, where Brother Kell of Grimholt (realm 0) stands. A body whose soul an Undead realm
// holds bound is greyed out too, whatever the creeds (R-345), and the report never says which realm holds it.
// Level 1 (unit): the view (playerView), the report (buildTurnReport) and the bots' plan called as the engine calls them,
// on the middle of a bot world made on the engine's modules
// (tests/lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts). Not lower: the report and the plan read
// the realm's creed and the grave's together. The spell itself is the cast cases' (tests/lib/cast-spell-order-cases.ts).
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

// the run's seed (npm test sets KC_SEED; the nightly varies it), 1 when none is set
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const engine = await loadTheEngineOnItsModules({ seed: SEED });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
type Fn = (...a: unknown[]) => unknown;
const { handleHeroDeath } = await import('../../src/engine/heroes/hero-death-and-leaderless-hosts.ts');
const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
const { buildTurnReport } = await import('../../src/views/turn-report.ts');
const { botRaiseTargets } = await import('../../src/engine/bots/strategy.ts');
const { theInputAComputerRealmPlansFrom } =
  await import('../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts');

/** Grimholt (realm 0, of `creed`, a full chest) with Brother Kell at Varn's Ford, where Sir Aldo (Divine) and Mordric
 *  (Undead) of Esterhold (realm 1) have fallen to no realm's hero. */
function stage(creed: string) {
  const b = board(engine, world, 2);
  plainRealms(b);
  Object.assign(must(b.G.players[0], 'realm 0'), { name: 'Grimholt', alignment: creed, gold: 500 });
  Object.assign(must(b.G.players[1], 'realm 1'), { name: 'Esterhold', alignment: 'Neutral' });
  const varnsFord = Object.assign(b.X, { name: "Varn's Ford" });
  const named = (c: ReturnType<typeof hero>, name: string, alignment: string) => Object.assign(c, { name, alignment });
  named(hero(b, { player: 0, at: varnsFord, skills: { white: 2 } }), 'Brother Kell', creed);
  const aldo = named(hero(b, { player: 1, at: varnsFord }), 'Sir Aldo', 'Divine');
  const mordric = named(hero(b, { player: 1, at: varnsFord }), 'Mordric', 'Undead');
  for (const fallen of [aldo, mordric]) {
    fallen.hp = 0;
    (handleHeroDeath as unknown as Fn)(b.tc, fallen, null, {});
  }
  return { b, aldo, mordric };
}
type Stage = ReturnType<typeof stage>;
/** What Grimholt's report says of each body: whether its Resurrect list offers it, why not, the creed he would rise
 *  in, and whether its Fallen Heroes card bars him. */
function theBodiesAsTheReportListsThem(s: Stage) {
  const rep = buildTurnReport(playerView(s.b.G as never, 0)) as {
    knownDeadHeroes?: { id: number; raisable: boolean; whyNot: string; risesAs: string | null }[];
    visibleDeadHeroes?: { id: number; theCreedBarsYourResurrect: boolean; risesAs: string | null }[];
  };
  return [s.aldo, s.mordric].map((c) => {
    const listed = rep.knownDeadHeroes?.find((g) => g.id === c.id);
    const seen = rep.visibleDeadHeroes?.find((g) => g.id === c.id);
    return [listed?.raisable, listed?.whyNot, listed?.risesAs, seen?.theCreedBarsYourResurrect, seen?.risesAs];
  });
}
const theBodiesGrimholtWouldRaise = (s: Stage) =>
  botRaiseTargets(theInputAComputerRealmPlansFrom(s.b.G as never, 0))
    .map((t) => [t.g.id, t.theWageHeWouldDraw ?? 0])
    .sort((a, b) => Number(a[0]) - Number(b[0]));

describe('a Divine realm and a hero of the Undead creed (R-490)', () => {
  test('its report greys out Mordric with the reason, and offers Sir Aldo as he is', () => {
    expect(theBodiesAsTheReportListsThem(stage('Divine'))).toEqual([
      [true, '', null, false, null],
      [false, 'a Divine realm cannot raise a hero of the Undead creed', null, true, null],
    ]);
  });
  test('its computer realm raises Sir Aldo and leaves Mordric where he lies', () => {
    const s = stage('Divine');
    expect(theBodiesGrimholtWouldRaise(s)).toEqual([[s.aldo.id, 3]]);
  });
});

describe('a soul an Undead realm holds bound (R-345)', () => {
  const HELD = 'their soul is held bound until an Undead king falls';
  interface AGrave {
    id: number;
    _soulBoundBy?: number;
  }
  const theGraves = (s: Stage) => Reflect.get(s.b.G, 'heroGraveyard') as AGrave[];
  /** The graves of these fallen, each soul held bound by Esterhold (realm 1). */
  const bound = (s: Stage, ...fallen: Stage['aldo'][]) => {
    for (const g of theGraves(s)) if (fallen.some((c) => c.id === g.id)) g._soulBoundBy = 1;
    return s;
  };
  test('is greyed out with the reason, before the creed is asked, as the spell asks it', () => {
    const s = stage('Divine');
    expect(theBodiesAsTheReportListsThem(bound(s, s.mordric)).map((b) => b.slice(0, 2))).toEqual([
      [true, ''],
      [false, HELD],
    ]);
    expect(theBodiesAsTheReportListsThem(bound(s, s.aldo)).map((b) => b.slice(0, 2))).toEqual([
      [false, HELD],
      [false, HELD],
    ]);
  });
  test("a realm's own last monarch, his soul held bound, is greyed out too", () => {
    const s = stage('Neutral');
    for (const g of theGraves(s)) if (g.id === s.aldo.id) Object.assign(g, { player: 0, _monarch: true });
    must(s.b.G.players[0], 'realm 0')['_resurrectableMonarchId'] = s.aldo.id;
    expect(theBodiesAsTheReportListsThem(s)[0]?.slice(0, 2)).toEqual([true, '']);
    expect(theBodiesAsTheReportListsThem(bound(s, s.aldo))[0]?.slice(0, 2)).toEqual([false, HELD]);
  });
  test('the Fallen Heroes card is told of a held soul, and never which realm holds it', () => {
    const s = stage('Neutral');
    bound(s, s.aldo);
    const seen = buildTurnReport(playerView(s.b.G as never, 0)).visibleDeadHeroes;
    const said = (id: number) => seen.find((g) => g.id === id);
    expect(said(s.aldo.id)).toMatchObject({ theSoulIsHeldBound: true });
    expect(JSON.stringify(said(s.aldo.id))).not.toMatch(/Esterhold|oundBy/);
    expect(said(s.mordric.id)).not.toHaveProperty('theSoulIsHeldBound');
  });
});

describe('an Undead realm raises the fallen as Undead (R-489)', () => {
  test('its report offers both, and says Sir Aldo would rise Undead', () => {
    expect(theBodiesAsTheReportListsThem(stage('Undead'))).toEqual([
      [true, '', 'Undead', false, 'Undead'],
      [true, '', null, false, null],
    ]);
  });
  test("its computer realm raises both, Sir Aldo's wage worked out for his new creed", () => {
    const s = stage('Undead');
    // an Undead crown and an Undead hero: 2g for his creed, and 1g for his 5 skill points
    expect(theBodiesGrimholtWouldRaise(s)).toEqual([
      [s.aldo.id, 3],
      [s.mordric.id, 3],
    ]);
  });
});
