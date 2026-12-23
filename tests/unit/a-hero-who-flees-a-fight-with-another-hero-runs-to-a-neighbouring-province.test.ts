// R-483 and R-484: a hero who flees a fight with another hero outside an army battle (the chase and Encounter, the
// Defend ambush, a caught thief's brawl, a Charm turned to blows), or begs for his life and is spared, moves at once to
// a neighbouring province, with the companies he leads: one his realm holds, chosen by the die in map order; else an
// ally's; else any land he can enter (never flooded ground, R-084); else he stays. The duel before an army battle is
// another matter: its runner stays to lead his host.
//
// Level 1 (unit): each caller is called directly on the engine's modules, on the middle of a bot world cleared for each
// case (tests/lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts: realms 0 and 1 at war, 0 and 2
// allied), with the fight itself stood in (resolveCharVsChar, by vi.spyOn on its module: each caller calls it from
// another file) by one that ends in a flight, and every die after the fight fixed, so the pick is the die's. The spared
// coward's case fights for real, every die at 0 (the catch, the blows, the plea granted). A scenario would play a whole
// turn for what one call shows, and no seeded game reaches a flight on demand.
import '../lib/the-whole-engine.ts';
import { describe, expect, test, vi } from 'vitest';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  withDice,
  type Board,
  type Character,
  type Province,
  type TurnContext,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const WORLD = botWorld(engine, 3, { cols: 12, rows: 8 }, { seaPct: 20 });
const PH = 2;
// (the engine's own modules, fresh with it)
const thePursuits = await import('../../src/engine/heroes/pursuits-and-the-catch-roll.ts');
const theDuels = await import('../../src/engine/personal-combat/duels-and-character-encounters.ts');
const thePersonalCombat = await import('../../src/engine/personal-combat/resolve-personal-combat.ts');
const theEspionage =
  await import('../../src/engine/orders/espionage-orders-spy-steal-sabotage-grand-heist-assassinate-and-vanish.ts');
const thePsychicSpells =
  await import('../../src/engine/orders/spells/psychic-spells-the-cast-spell-order-works-and-the-charms-backlash.ts');
const theDefendWatch = await import('../../src/engine/units/defend-ride-outs-ambushes-and-reinforcements.ts');
const advancePursuit = thePursuits.advancePursuit as unknown as (tc: TurnContext, c: Character, ph: number) => void;
const thiefCaughtScuffle = theEspionage.thiefCaughtScuffle as unknown as (
  tc: TurnContext,
  prov: Province,
  thief: Character,
  victim: Character,
  caughtAt: { kind: 'caught spying on a hero' },
) => void;
const charmBacklash = thePsychicSpells.charmBacklash as unknown as (
  tc: TurnContext,
  prov: Province,
  caster: Character,
  t: Character,
  why: { kind: 'the Charm was resisted' },
) => void;
const runDefendAmbush = theDefendWatch.runDefendAmbush as unknown as (tc: TurnContext, ph: number) => void;
const resolveDuel = theDuels.resolveDuel as unknown as (
  tc: TurnContext,
  atk: Character,
  def: Character,
  narrative: unknown[],
) => { fled?: Character };
const resolveCharVsChar = theDuels.resolveCharVsChar as unknown as (
  tc: TurnContext,
  atk: Character,
  def: Character,
  atkPlan: string[],
  defPlan: string[],
  prov: unknown,
  effStat: unknown,
  rng: (lo: number, hi: number) => number,
  G: unknown,
) => { fledId?: number | null };

const fresh = () => board(engine, WORLD, PH);
/** A fight a stand-in ends, as resolveCharVsChar's result. */
type AFightsEnd = ReturnType<typeof theDuels.resolveCharVsChar>;

/** Runs `body` with every fight between two heroes stood in by one that ends with `runner` breaking away, unhurt.
 *  Before the fight every die is 0 (the catch, the ambush and the backlash all land); after it, `pick`. Returns how
 *  many fights were fought (the stand-in reached). */
function withAFightThatEndsInFlight(runner: () => Character, pick: number, body: () => void): number {
  let fights = 0;
  const was = engine.kcRng.use(() => 0);
  const theFight = vi.spyOn(theDuels, 'resolveCharVsChar').mockImplementation((_tc, atk, def) => {
    fights++;
    engine.kcRng.use(() => pick);
    const theEnd: AFightsEnd = {
      atkHp: atk.hp,
      defHp: def.hp,
      atkKilled: false,
      defKilled: false,
      narrative: [],
      fledId: atk.id === runner().id ? atk.id : def.id, // the runner, as the fight names him
    };
    return theEnd;
  });
  try {
    body();
  } finally {
    theFight.mockRestore();
    engine.kcRng.use(was);
  }
  return fights;
}

/** A chase in the middle province: an armed hunter of realm 0 (two companies) corners an unarmed quarry of realm 1, and
 *  the fight ends with the hunter's flight; `stage` sets the ground about it first. */
function aChaseThatEndsInTheHuntersFlight(stage: (b: Board) => void, pick: number) {
  const b = fresh();
  const c = hero(b, { player: 0, at: b.X, troops: 2 });
  const q = hero(b, { player: 1, at: b.X });
  c._pursuit = { active: true, targetId: q.id, setPhase: PH - 1 };
  stage(b);
  const fights = withAFightThatEndsInFlight(
    () => c,
    pick,
    () => {
      advancePursuit(b.tc, c, PH);
    },
  );
  return { b, c, q, fights };
}
const nth = (b: Board, i: number) => must(b.ring1[i], 'a neighbour of the middle province');

describe('which neighbour the runner takes (R-483)', () => {
  test('the one neighbour his realm holds, whatever the die; his companies go with him; the chase ends', () => {
    for (const pick of [0, 0.999]) {
      const { b, c, q, fights } = aChaseThatEndsInTheHuntersFlight((b) => {
        b.own(nth(b, 3), 0);
        b.own(nth(b, 1), 2); // an ally's, passed over for his own
      }, pick);
      const there = nth(b, 3);
      expect(fights).toBe(1);
      expect({
        at: c.location,
        named: c['locationName'],
        listed: [there.characters.includes(c.id), b.X.characters.includes(c.id)],
        companies: c.armies.length,
        visited: there.visitedBy,
        chasing: c._pursuit?.active,
        quarry: q.location,
      }).toEqual({
        at: there.id,
        named: there.name,
        listed: [true, false],
        companies: 2,
        visited: [0],
        chasing: false,
        quarry: b.X.id,
      });
    }
  });

  test("with none of his realm's, an ally's: the die picks among them in map order", () => {
    for (const [pick, want] of [
      [0, 1],
      [0.999, 4],
    ] as const) {
      const { b, c } = aChaseThatEndsInTheHuntersFlight((b) => {
        b.own(nth(b, 1), 2);
        b.own(nth(b, 4), 2);
        b.own(nth(b, 2), 1); // an enemy's, passed over for an ally's
      }, pick);
      expect(c.location).toBe(nth(b, want).id);
    }
  });

  test('with no friendly ground, any land the die picks in map order: never the sea, never flooded ground (R-084)', () => {
    for (const pick of [0, 0.5, 0.999]) {
      const { b, c } = aChaseThatEndsInTheHuntersFlight((b) => {
        nth(b, 0).terrain = 'sea';
        Object.assign(nth(b, 1), { _flood: true });
      }, pick);
      const land = b.ring1.slice(2);
      expect(c.location).toBe(must(land[Math.floor(pick * land.length)], 'the pick').id);
    }
  });

  test('with no land he can enter, he stays where he fought', () => {
    const { b, c, fights } = aChaseThatEndsInTheHuntersFlight((b) => {
      b.ring1.forEach((p, i) => {
        if (i % 2) p.terrain = 'sea';
        else Object.assign(p, { _flood: true });
      });
    }, 0);
    expect([fights, c.location, b.X.characters.includes(c.id)]).toEqual([1, b.X.id, true]);
  });

  test('his own realm reads where he went; the realm he fled from reads only that he broke away', () => {
    const { b, c } = aChaseThatEndsInTheHuntersFlight((b) => {
      b.own(nth(b, 3), 0);
    }, 0);
    const there = nth(b, 3);
    const told = b.lines().filter((l) => l.text.includes(there.name) && l.text.includes(c.name));
    expect(told.map((l) => l.targets)).toEqual([[0]]);
  });
});

describe('each fight between two heroes outside an army battle moves the runner (R-483)', () => {
  test('a caught thief who breaks away runs to his realm’s ground', () => {
    const b = fresh();
    const thief = hero(b, { player: 0, at: b.X, troops: 1 });
    const victim = hero(b, { player: 1, at: b.X });
    Object.assign(victim, { encounterPlan: { tactics: ['ME'], duelStance: 'accept' } }); // he accepts a fight: blades are drawn
    b.own(nth(b, 2), 0);
    const fights = withAFightThatEndsInFlight(
      () => thief,
      0,
      () => {
        thiefCaughtScuffle(b.tc, b.X, thief, victim, { kind: 'caught spying on a hero' });
      },
    );
    expect([fights, thief.location, thief.armies.length, victim.location]).toEqual([1, nth(b, 2).id, 1, b.X.id]);
  });

  test('an enchanter whose Charm turns to blows, and who breaks away, runs to his realm’s ground', () => {
    const b = fresh();
    const caster = hero(b, { player: 0, at: b.X });
    const t = hero(b, { player: 1, at: b.X });
    b.own(nth(b, 5), 0);
    const fights = withAFightThatEndsInFlight(
      () => caster,
      0,
      () => {
        charmBacklash(b.tc, b.X, caster, t, { kind: 'the Charm was resisted' });
      },
    );
    expect([fights, caster.location, t.location]).toEqual([1, nth(b, 5).id, b.X.id]);
  });

  test('a quarry who breaks away from a Defend ambush runs to his realm’s ground with his companies', () => {
    const b = fresh();
    const c = hero(b, { player: 0, at: b.X, skills: { spy: 5, melee: 3 } });
    Object.assign(c, { _defend: { active: true } });
    const B = nth(b, 0);
    const e = hero(b, { player: 1, at: B, troops: 2 });
    e['_enteredProvThisPhase'] = B.id;
    const home = must(
      b.nbrs(B).find((p) => p.id !== b.X.id && b.near.includes(p) && !b.ring1.includes(p)),
      "a neighbour of the quarry's province",
    );
    b.own(home, 1);
    const fights = withAFightThatEndsInFlight(
      () => e,
      0,
      () => {
        runDefendAmbush(b.tc, PH);
      },
    );
    expect([fights, e.location, e.armies.length, c.location]).toEqual([1, home.id, 2, B.id]);
  });

  test('resolveCharVsChar names the runner (fledId): the attacker, the defender, or none', () => {
    const b = fresh();
    const atk = hero(b, { player: 0, at: b.X });
    const def = hero(b, { player: 1, at: b.X });
    const runs = (who: 'atk' | 'def' | null) => {
      const theFight = vi.spyOn(thePersonalCombat, 'resolvePersonalCombat').mockImplementation((_tc, A, B) => ({
        winner: null,
        loser: null,
        fledBy: who === 'atk' ? A : who === 'def' ? B : null,
        parley: false,
        stoleBy: null,
        aHp: 10,
        bHp: 10,
        narrative: [],
      }));
      try {
        return resolveCharVsChar(b.tc, atk, def, ['ME'], ['ME'], b.X, null, (lo) => lo, b.G).fledId;
      } finally {
        theFight.mockRestore();
      }
    };
    expect([runs('atk'), runs('def'), runs(null)]).toEqual([atk.id, def.id, null]);
  });
});

describe('a hero who begs for his life and is spared moves next door too, then goes home as before (R-484)', () => {
  test('spared in the chase, he stands at once on his realm’s ground beside it, his orders lost for the turn', () => {
    const b = fresh();
    const coward = hero(b, { player: 0, at: b.X, troops: 1, hp: 1, skills: { melee: 0, archery: 0, spy: 0 } });
    Object.assign(coward, { temper: 'Cowardly', encounterPlan: { tactics: Array<string>(10).fill('ME') } });
    const q = hero(b, { player: 1, at: b.X, hp: 200, skills: { melee: 9, spy: 0 } });
    Object.assign(q, { temper: 'Berserk', encounterPlan: { tactics: Array<string>(10).fill('ME') } });
    coward._pursuit = { active: true, targetId: q.id, setPhase: PH - 1 };
    b.own(nth(b, 4), 0);
    withDice(engine, [0], () => {
      advancePursuit(b.tc, coward, PH);
    });
    expect(b.lines().some((l) => /lets .* go|spares|stays the blow|never falls/.test(l.text))).toBe(true);
    expect({
      alive: coward.alive,
      spared: coward['_mercyFledTurn'] === b.G.turn,
      at: coward.location,
      companies: coward.armies.length,
    }).toEqual({ alive: true, spared: true, at: nth(b, 4).id, companies: 1 });
  });
});

describe('the duel before an army battle is unchanged: its runner stays to lead his host', () => {
  test('resolveDuel: the runner breaks off and stays where he stood', () => {
    const b = fresh();
    const atk = hero(b, { player: 0, at: b.X, troops: 1 });
    const def = hero(b, { player: 1, at: b.X, troops: 1 });
    b.own(nth(b, 0), 0);
    const theFight = vi.spyOn(thePersonalCombat, 'resolvePersonalCombat').mockImplementation((_tc, A) => ({
      winner: null,
      loser: null,
      fledBy: A,
      parley: false,
      stoleBy: null,
      aHp: 10,
      bHp: 10,
      narrative: [],
    }));
    try {
      const res = withDice(engine, [0], () => resolveDuel(b.tc, atk, def, []));
      expect([res.fled?.id, atk.location, def.location, theFight.mock.calls.length]).toEqual([
        atk.id,
        b.X.id,
        b.X.id,
        1,
      ]);
    } finally {
      theFight.mockRestore();
    }
  });
});
