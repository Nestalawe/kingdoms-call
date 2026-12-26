// R-533: a hero who flees a fight with another hero outside an army battle goes to ground for the rest of the turn,
// with a road out or with none. His chase and his watch end, his own orders are lost, and no order or reaction of
// another realm aimed at a hero finds him: Encounter, a chase under way (the Hounds of God's too), an ambush laid from
// Defend, Challenge, Sniper's Mark, Spy, Steal and Assassinate. The companies he leads can still be attacked: he
// commands no host (another hero there takes it) and answers no duel.
//
// Level 1 (unit): each order's function is called directly on the engine's modules, on the middle of a bot world
// cleared for each case (tests/lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts: realms 0 and 1 at
// war), the fight itself stood in by one that ends in a flight (as the test of where he runs does). Each order is
// called twice, on a quarry who fled and on one who did not, so the refusal is the flight's. A scenario would play a
// whole turn for what one call shows, and no seeded game reaches a flight on demand.
import '../lib/the-whole-engine.ts';
import { describe, expect, test, vi } from 'vitest';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  type Board,
  type Character,
  type TurnContext,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const WORLD = botWorld(engine, 3, { cols: 12, rows: 8 }, { seaPct: 20 });
const PH = 2;
// (the engine's own modules, fresh with it)
const thePursuits = await import('../../src/engine/heroes/pursuits-and-the-catch-roll.ts');
const theDuels = await import('../../src/engine/personal-combat/duels-and-character-encounters.ts');
const theEncounter =
  await import('../../src/engine/orders/encounter-and-defend-orders-chasing-a-hero-down-and-keeping-watch.ts');
const theWarMastery =
  await import('../../src/engine/orders/war-mastery-orders-challenge-rampage-volleys-tactics-blockade-and-coast-raids.ts');
const theEspionage =
  await import('../../src/engine/orders/espionage-orders-spy-steal-sabotage-grand-heist-assassinate-and-vanish.ts');
const theDefendWatch = await import('../../src/engine/units/defend-ride-outs-ambushes-and-reinforcements.ts');
const theIntents = await import('../../src/engine/turn/phase-intents-and-dependency-ordering.ts');
const thePhase =
  await import('../../src/engine/turn/phase-stages-start-intents-and-reactions-orders-in-two-tiers-and-end.ts');
const theCommand = await import('../../src/engine/battle/best-commander.ts');
const thePreBattleDuels = await import('../../src/engine/battle/pre-battle-duels.ts');
const theSpells =
  await import('../../src/engine/orders/cast-spell-order-white-psychic-illusory-elemental-and-necromancy-spells.ts');
const theBattles = await import('../../src/engine/battle/battles-between-heroes.ts');
const theHiding = await import('../../src/engine/heroes/effective-skills-and-hidden-heroes.ts');

type AnOrdersFunction = (...args: unknown[]) => unknown;
const called = (f: unknown) => f as AnOrdersFunction;
const advancePursuit = thePursuits.advancePursuit as unknown as (tc: TurnContext, c: Character, ph: number) => void;
const runDefendAmbush = theDefendWatch.runDefendAmbush as unknown as (tc: TurnContext, ph: number) => void;
const actingThisPhase = theIntents.actingThisPhase as unknown as (tc: TurnContext, ph: number) => Character[];
const hasGoneToGround = theHiding.hasAHeroGoneToGroundAfterFleeing as unknown as (
  tc: TurnContext,
  c: Character,
) => boolean;

const fresh = () => board(engine, WORLD, PH);
type AFightsEnd = ReturnType<typeof theDuels.resolveCharVsChar>;
/** Runs `body` with every fight between two heroes stood in by one that ends with `runner` breaking away, unhurt (no
 *  runner: both stand), every die 0. Returns how many fights were fought. */
function withFightsStoodIn(runner: (() => Character) | null, body: () => void): number {
  let fights = 0;
  const was = engine.kcRng.use(() => 0);
  const theFight = vi.spyOn(theDuels, 'resolveCharVsChar').mockImplementation((_tc, atk, def) => {
    fights++;
    const theEnd: AFightsEnd = {
      atkHp: atk.hp,
      defHp: def.hp,
      atkKilled: false,
      defKilled: false,
      narrative: [],
      fledId: runner === null ? null : atk.id === runner().id ? atk.id : def.id,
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
const nth = (b: Board, i: number) => must(b.ring1[i], 'a neighbour of the middle province');
/** The kinds of the facts the turn has written so far. */
const kinds = (b: Board) =>
  (b.tc.turnLog as unknown as { fact?: { kind?: string } }[]).map((l) => String(l.fact?.kind));
/** Marks a hero as one who fled a fight with another hero this turn. */
const fled = (b: Board, c: Character) => Object.assign(c, { _fledAFightTurn: b.G.turn });

describe('the flight sends him to ground (R-533)', () => {
  /** A hunter of realm 0, keeping a watch too, corners a quarry of realm 1 and breaks away. */
  const aHuntersFlight = (stage: (b: Board) => void) => {
    const b = fresh();
    const c = hero(b, { player: 0, at: b.X, troops: 2 });
    const q = hero(b, { player: 1, at: b.X });
    c._pursuit = { active: true, targetId: q.id, setPhase: PH - 1 };
    Object.assign(c, { _defend: { active: true, centre: b.X.id }, _defendReactedPhase: PH });
    stage(b);
    withFightsStoodIn(
      () => c,
      () => {
        advancePursuit(b.tc, c, PH);
      },
    );
    return { b, c, q };
  };
  test('he runs next door and hides: marked for this turn, his chase and his watch ended; his foe is not', () => {
    const { b, c, q } = aHuntersFlight((b) => {
      b.own(nth(b, 3), 0);
    });
    expect({
      at: c.location,
      hides: hasGoneToGround(b.tc, c),
      chasing: c._pursuit?.active,
      watch: [c._defend, c['_defendReactedPhase']],
      hisFoeHides: hasGoneToGround(b.tc, q),
    }).toEqual({ at: nth(b, 3).id, hides: true, chasing: false, watch: [undefined, undefined], hisFoeHides: false });
  });
  test('with no road out he stays where he fought, and hides all the same', () => {
    const { b, c } = aHuntersFlight((b) => {
      b.ring1.forEach((p) => {
        p.terrain = 'sea';
      });
    });
    expect([c.location, hasGoneToGround(b.tc, c)]).toEqual([b.X.id, true]);
  });
  test('the mark is the turn’s: next turn he hides no longer', () => {
    const { b, c } = aHuntersFlight(() => undefined);
    b.G.turn += 1;
    expect(hasGoneToGround(b.tc, c)).toBe(false);
  });
  test('his own realm reads that he has gone to ground and gives no more orders', () => {
    const { b, c } = aHuntersFlight((b) => {
      b.own(nth(b, 3), 0);
    });
    const told = b.lines().filter((l) => l.text.includes(c.name) && l.text.includes('goes to ground'));
    expect(told.map((l) => l.targets)).toEqual([[0]]);
  });
});

describe('no order of another realm aimed at a hero finds him (R-533)', () => {
  /** Realm 0's hunter (every skill 9) and realm 1's quarry in the middle province; the quarry fled, or did not. */
  const aHunterAndHisQuarry = (theQuarryFled: boolean, theQuarrysCompanies = 0) => {
    const b = fresh();
    const skills = { melee: 9, archery: 9, spy: 9, thief: 9, psychic: 9 };
    const c = hero(b, { player: 0, at: b.X, troops: 1, skills });
    const q = hero(b, { player: 1, at: b.X, troops: theQuarrysCompanies });
    if (theQuarryFled) fled(b, q);
    return { b, c, q };
  };
  /** What an order writes of a quarry who fled, and of one who did not. */
  const bothWays = (
    order: (r: ReturnType<typeof aHunterAndHisQuarry>) => void,
    theRefusal: string,
    theQuarrysCompanies = 0,
  ) =>
    [true, false].map((theQuarryFled) => {
      const r = aHunterAndHisQuarry(theQuarryFled, theQuarrysCompanies);
      const fights = withFightsStoodIn(null, () => {
        order(r);
      });
      return { refused: kinds(r.b).includes(theRefusal), fights, hunted: !!r.c._pursuit?.active };
    });

  test('Encounter: the hunter finds no quarry, and no chase begins', () => {
    const [hidden, plain] = bothWays(({ b, c, q }) => {
      called(theEncounter.resolveEncounterCharacterOrder)(b.tc, c, PH, String(q.id), b.X, {});
    }, 'a hunter finds no quarry to hunt down');
    expect([hidden?.refused, hidden?.hunted, plain?.refused]).toEqual([true, false, false]);
  });
  test('a chase under way: it ends with no fight, and the Hounds of God find him no better', () => {
    for (const theHounds of [false, true]) {
      const [hidden, plain] = bothWays(({ b, c, q }) => {
        if (theHounds) {
          Object.assign(must(b.G.players[0], 'realm 0'), { alignment: 'Divine', crusades: [{ against: 1, since: 1 }] });
        }
        c._pursuit = { active: true, targetId: q.id, setPhase: PH - 1 };
        advancePursuit(b.tc, c, PH);
      }, "a chaser's quarry is beyond catching");
      expect(
        [hidden?.refused, hidden?.fights, hidden?.hunted, plain?.refused, plain?.fights],
        String(theHounds),
      ).toEqual([true, 0, false, false, 1]);
    }
  });
  test('an ambush laid from Defend: no fight falls on him', () => {
    const ambushed = (theQuarryFled: boolean) => {
      const b = fresh();
      const c = hero(b, { player: 0, at: b.X, skills: { spy: 5, melee: 3 } });
      Object.assign(c, { _defend: { active: true } });
      const B = nth(b, 0);
      const e = hero(b, { player: 1, at: B, troops: 2 });
      e['_enteredProvThisPhase'] = B.id;
      if (theQuarryFled) fled(b, e);
      return withFightsStoodIn(null, () => {
        runDefendAmbush(b.tc, PH);
      });
    };
    expect([ambushed(true), ambushed(false)]).toEqual([0, 1]);
  });
  test('Challenge and Sniper’s Mark: no enemy hero is found', () => {
    const [challenged, plainlyChallenged] = bothWays(
      ({ b, c, q }) => {
        called(theWarMastery.resolveChallengeOrder)(b.tc, c, String(q.id), b.X);
      },
      'a hero finds no enemy hero to challenge',
      1,
    );
    const [marked, plainlyMarked] = bothWays(
      ({ b, c, q }) => {
        called(theWarMastery.resolveSnipersMarkOrder)(b.tc, c, String(q.id), b.X);
      },
      'a hero finds no enemy commander to mark',
      1,
    );
    expect([challenged?.refused, plainlyChallenged?.refused, marked?.refused, plainlyMarked?.refused]).toEqual([
      true,
      false,
      true,
      false,
    ]);
  });
  test('Spy, Steal and Assassinate: no mark is found', () => {
    const [spied, plainlySpied] = bothWays(({ b, c, q }) => {
      called(theEspionage.resolveSpyOrder)(b.tc, c, 'char:' + String(q.id), b.X);
    }, 'a spy finds no quarry to spy on');
    const [stolen, plainlyStolen] = bothWays(({ b, c, q }) => {
      called(theEspionage.resolveStealOrder)(b.tc, c, String(q.id), b.X, b.G.players[0]);
    }, 'a thief finds no target to steal from');
    const [killed, plainlyKilled] = bothWays(({ b, c, q }) => {
      called(theEspionage.resolveAssassinateOrder)(b.tc, c, String(q.id), b.X);
    }, 'a hero finds no enemy hero to assassinate');
    expect([spied, stolen, killed].map((o) => o?.refused)).toEqual([true, true, true]);
    expect([plainlySpied, plainlyStolen, plainlyKilled].map((o) => o?.refused)).toEqual([false, false, false]);
  });
});

describe('no hostile spell finds him (R-533)', () => {
  test('a Charm aimed at him is refused before its roll, with a line that names no one, and costs no casting slot', () => {
    const cast = (theQuarryFled: boolean) => {
      const b = fresh();
      const c = hero(b, { player: 0, at: b.X, skills: { psychic: 9 } });
      const q = hero(b, { player: 1, at: b.X });
      if (theQuarryFled) fled(b, q);
      const order = { action: 'Cast Spell', target: 'Charm', extra: String(q.id) };
      withFightsStoodIn(null, () => {
        called(theSpells.resolveCastSpellOrder)(b.tc, c, order, PH, 'Charm', String(q.id), b.X, b.G.players[0], null);
      });
      return {
        refused: kinds(b).includes("a spell's mark is nowhere to be found"),
        costsNoSlot: (order as { _castNotWorked?: boolean })._castNotWorked === true,
      };
    };
    expect(cast(true)).toEqual({ refused: true, costsNoSlot: true });
    expect(cast(false).refused).toBe(false);
  });
});

describe('he gives no order and leads no host (R-533)', () => {
  test('he is no hero who acts in a later phase of the turn, and his order of the phase he fled in is lost', () => {
    const b = fresh();
    const c = hero(b, { player: 0, at: b.X, troops: 1 });
    const other = hero(b, { player: 0, at: b.X });
    const acting = () => actingThisPhase(b.tc, PH + 1).map((x) => x.id);
    expect(acting()).toEqual([c.id, other.id]);
    fled(b, c);
    expect(acting()).toEqual([other.id]);
    // the phase's orders, resolved for a list that still holds him (he fled after it was drawn): a Move next door
    const there = nth(b, 2);
    b.own(b.X, 0);
    b.own(there, 0);
    const orders = { [c.id]: Array.from({ length: 5 }, () => ({ action: 'Move', target: String(there.id) })) };
    Object.assign(b.G, { turnOrders: orders });
    const run = () => {
      const theList = vi.spyOn(theIntents, 'orderPhaseActors').mockImplementation(() => [c] as never);
      try {
        called(thePhase.resolvePhaseOrdersInTwoTiersAroundTheDefendStep)(b.tc, PH, new Map());
      } finally {
        theList.mockRestore();
      }
      return c.location;
    };
    expect(run()).toBe(b.X.id);
    Reflect.deleteProperty(c, '_fledAFightTurn');
    expect(run()).toBe(there.id);
  });
  test('another hero beside him takes the command of the host, whatever their skills; alone, the host has no other', () => {
    const b = fresh();
    const c = hero(b, { player: 0, at: b.X, troops: 2, skills: { tactical: 9 } });
    const captain = hero(b, { player: 0, at: b.X, troops: 1, skills: { tactical: 0 } });
    const pick = () => {
      const picked = called(theCommand.pickBattleCommander)(b.tc, c, [captain], [...c.armies], b.X, false) as {
        leader: Character;
        changed: boolean;
      };
      return [picked.leader.id, picked.changed];
    };
    expect(pick()).toEqual([c.id, false]);
    fled(b, c);
    expect(pick()).toEqual([captain.id, true]);
  });
  test('before an army battle he answers no duel and calls none: no one is shamed', () => {
    const duel = (theDefenderFled: boolean) => {
      const b = fresh();
      const atk = hero(b, { player: 0, at: b.X, troops: 1 });
      const def = hero(b, { player: 1, at: b.X, troops: 1 });
      Object.assign(atk, { encounterPlan: { tactics: ['ME'], duelStance: 'challenge' } });
      Object.assign(def, { encounterPlan: { tactics: ['ME'], duelStance: 'refuse' } });
      if (theDefenderFled) fled(b, def);
      const narrative: unknown[] = [];
      const out = called(thePreBattleDuels.preBattleDuel)(b.tc, atk, def, narrative) as {
        atkMorale: number;
        defMorale: number;
      };
      return { morale: [out.atkMorale, out.defMorale], lines: narrative.length };
    };
    expect(duel(true)).toEqual({ morale: [1, 1], lines: 0 });
    expect(duel(false).lines).toBeGreaterThan(0);
  });
  test('his host can still be attacked: it fights under a captain, without his skills, and the battle says so', () => {
    const fought = (theDefenderFled: boolean) => {
      const b = fresh();
      const atk = hero(b, { player: 0, at: b.X, troops: 2 });
      const def = hero(b, { player: 1, at: b.X, troops: 2, skills: { tactical: 9 } });
      b.own(b.X, 1);
      if (theDefenderFled) fled(b, def);
      const theBattle = called(theBattles.combatVsChar)(b.tc, atk, def, b.X) as { narrative: { kind?: string }[] };
      const theLines = theBattle.narrative.map((l) => String(l.kind));
      return {
        saysHeHides: theLines.includes('a commander has gone to ground after his flight, and a captain takes command'),
        aBattleWasFought: theLines.length > 3,
      };
    };
    expect(fought(true)).toEqual({ saysHeHides: true, aBattleWasFought: true });
    expect(fought(false)).toEqual({ saysHeHides: false, aBattleWasFought: true });
  });
});
