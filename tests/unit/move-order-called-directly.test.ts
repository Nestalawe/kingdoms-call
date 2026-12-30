// The Move order's own function (resolveMoveOrder, src/engine/orders/), called directly on the engine's modules on
// the middle of a bot world
// (lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts). First the
// cases scenario/move-orders-in-a-whole-turn.test.ts plays through a whole turn (lib/move-order-cases.ts), here one
// phase at a time with the move points a turn starts with; then the cases the dice decide (fixed here) and the ones the
// balance matrix never reaches: Forced March slipping past a battle, a friend joining the assault, a blockade, a flood,
// the Veil, a leaderless garrison, a coastal raid's plunder, hidden lairs, Pathfinder, no road, a bad target, and a
// hero with no move points worked out yet. Level 1: one function, called with what processOrder hands it.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// The Move's own function (`resolveMoveOrder`), called directly on the same cases one phase at a time, then on
// what the dice decide (fixed) and what the balance matrix never reaches: Forced March slipping past a guard, a hero, a
// garrison and a leaderless garrison on a low roll (contested, no battle) and fighting on a high one; a friend marching
// on the same province joining the assault, or missing it (and joining on a roll Signal Fires' 75 points lift);
// an enemy blockade; a flood that turns a column back or strands one; no road to a far target; a target that names
// nowhere; a hero whose move points were never worked out;
// a march's target named by `prov:<id>` or the bare number, two away, far, next door or his own, for a Move and a
// Forced March, one step at a time (and the phase's intents reading both forms the same way);
// the Veil (no battle); a leaderless neutral garrison fighting on; a coastal raid's plunder; lairs hidden by a rival's
// illusion; Pathfinder spotting one lair more. 46 planted faults in the function each turn at least one of the two
// tests red but one (its missing-pool safety net, which changes nothing)
// The lines no game reaches in the Move order, the battle stood in where
// its outcome must be sure: a fallen hero's leaderless host forming up with the garrison of a province with no living
// defender, or standing in a defender's line and staying or falling back with him (the slain struck off, no mark
// kept); a leaderless neutral garrison beaten and fleeing, beaten and holding, or throwing the march back; a coastal
// raid naming the realm it plundered.
// A garrison that holds beside a hero of its realm loses the mark an older save's battle left on it, on fixed dice for
// each ending: back in the garrison, or fighting on at the hero's side.
// A friend who joined the assault on a guarded province is told whether he himself fell there, when
// only he falls and when only the column's hero does; and a hero on Defend beside the beaten defender of a rival's
// province loses his watch, and his realm is told.
// A column that slips in on a Forced March or comes veiled, past a defender with a garrison
// and a fallen comrade's leaderless host, leaves none of them marked as rallied: each company one the save may hold.
// A province the march claims with no defender left is not contested, though it was flagged.
// A garrison company the column's Control Undead turns (the battle stood in) stands in its host alone.
// A friend who has already stepped or fought this phase joins no assault (no roll is made for him), and
// one who joins carries the marks a march leaves (the province he stepped into, the ground he came from).
// Each commander's realm keeps the battle he led: the companies he marched in with, and how many are gone.
// B-31's sweep: a column that Orcish Longships put ashore is marked for the landing (Reaver Crews' +25%) and its
// realm told; one put ashore by other ships is not.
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
  type Line,
  type Order,
  type Province,
  type Unit,
  withDice,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { MOVE_ORDER_CASES } from '../lib/move-order-cases.ts';
import { strictIssues } from '../lib/strict-schema.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
// (the engine's own modules, fresh with it; called as the vm's top-level functions were, with what processOrder hands
// over: the board's own types)
type Fn = (...a: unknown[]) => unknown;
const theMoveOrder = await import('../../src/engine/orders/move-order-marches-voyages-and-battles-on-arrival.ts');
const resolveMoveOrder = theMoveOrder.resolveMoveOrder as unknown as Fn;
const { provOf: theProvOfAsItsModuleExportsIt } = await import('../../src/engine/world/map-helpers.ts');
const provOf = theProvOfAsItsModuleExportsIt as unknown as Fn;
const { setMovePool: theSetMovePoolAsItsModuleExportsIt } = await import('../../src/engine/units/movement-pools.ts');
const setMovePool = theSetMovePoolAsItsModuleExportsIt as unknown as Fn;
const theIntents = await import('../../src/engine/turn/phase-intents-and-dependency-ordering.ts');
const { ArmySchema } = await import('../../src/schemas/saved-game-state.ts');

const units = (n: number, type: string, quality = 'Average'): Unit[] =>
  Array.from({ length: n }, (_, k) => ({ type, quality, race: 'Human', unitName: `${type} d${String(k)}` }));
/** The move points every realm's hero starts the turn with, as resolveTurn works them out. */
const startTheTurn = (b: Board) => {
  b.G.characters.filter((c) => c.player != null && c.alive).forEach((c) => setMovePool(b.tc, c));
};
/** One Move, as processOrder hands it over in phase `ph`: `fmSlip` for a Forced March. */
const move = (b: Board, c: Character, target: string | number, { ph = 0, fmSlip = false } = {}) => {
  b.tc._currentPhase = ph;
  b.tc._logCtx = { charId: c.id, phase: ph };
  resolveMoveOrder(b.tc, c, ph, fmSlip, String(target), provOf(b.tc, c), b.G.players[must(c.player, 'a realm')]);
  b.tc._logCtx = { charId: null, phase: null };
};
const linesOf = (b: Board, c: Character) => b.lines().filter((l: Line) => l.charId === c.id);
const textOf = (b: Board, c: Character) =>
  linesOf(b, c)
    .map((l) => l.text)
    .join('\n');
const ring1 = (b: Board, i: number) => must(b.ring1[i], 'a neighbour of the middle');
const beyond = (b: Board, p: Province) =>
  must(
    b.nbrs(p).find((q) => q !== b.X && !b.ring1.includes(q)),
    'a province beyond ' + p.name,
  );
const column = (b: Board, player: number, at: Province) =>
  hero(b, { player, at, troops: 8, type: 'Heavy Infantry', quality: 'Veteran' });

describe('the Move order, called directly: the whole-turn cases', () => {
  test.each(MOVE_ORDER_CASES.filter((c) => !c.wholeTurnOnly).map((c) => [c.name, c] as const))('%s', (_, c) => {
    const b = board(engine, world, 0);
    const s = c.stage(b);
    startTheTurn(b);
    s.orders.forEach((o: Order, ph) => {
      if (o.action === 'move') move(b, s.mover, o.target, { ph });
    });
    const { got, want } = c.check({ world: b.G, lines: linesOf(b, s.mover) }, s);
    expect(got).toEqual(want);
  });
});

describe('Forced March: on a low roll the column slips in without giving battle, and the ground stays contested', () => {
  const holders: [string, (b: Board, to: Province) => void][] = [
    [
      'a neutral guard',
      (b, to) => {
        hero(b, { player: null, at: to, troops: 1, quality: 'Green' })._isNeutralGuard = true;
      },
    ],
    [
      'an enemy hero',
      (b, to) => {
        b.own(to, 1);
        b.own(beyond(b, to), 1);
        hero(b, { player: 1, at: to, troops: 1, quality: 'Green' });
      },
    ],
    [
      "an enemy realm's garrison",
      (b, to) => {
        b.own(to, 1);
        b.own(beyond(b, to), 1);
        to.garrisonArmies = units(1, 'Men-at-Arms', 'Green');
      },
    ],
    [
      'a leaderless neutral garrison',
      (b, to) => {
        to.neutralDefenders = units(1, 'Men-at-Arms', 'Green');
        to.npcArmies = 1;
        to._leaderlessDefenders = true;
      },
    ],
  ];
  /** The companies that hold `to`: its neutral defenders, its garrison, and those of each hero there but realm 0's. */
  const whoHolds = (b: Board, to: Province) => ({
    neutralDefenders: names(to.neutralDefenders),
    garrison: names(to.garrisonArmies),
    heroes: b.G.characters.filter((c) => c.alive && c.location === to.id && c.player !== 0).map((c) => names(c.armies)),
  });
  const names = (armies: readonly Unit[]) => armies.map((a) => a.unitName);
  test.each(holders)('held by %s', (_, hold) => {
    for (const [die, slips] of [
      [0.1, true],
      [0.9, false],
    ] as const) {
      const b = board(engine, world, 0);
      const to = ring1(b, 0);
      hold(b, to);
      const A = column(b, 0, b.X);
      startTheTurn(b);
      const held = whoHolds(b, to);
      // every die the same: the march's own skill rolls come before the slip's
      withDice(engine, [die], () => {
        move(b, A, to.id, { fmSlip: true });
      });
      const t = textOf(b, A);
      expect({
        slipped: t.includes(`${A.name}'s Forced March filters into ${to.name} without giving battle this phase`),
        battle: t.includes(`Battle for ${to.name}`),
        stands: A.location,
        contestedIfSlipped: slips ? to._battleUnresolved : true,
        // the column that slips past them leaves them as they were, none copied as the province's own defenders
        heldIfSlipped: slips ? whoHolds(b, to) : held,
      }).toEqual({ slipped: slips, battle: !slips, stands: to.id, contestedIfSlipped: true, heldIfSlipped: held });
    }
  });
});

describe('a friend marching on the same province in the same season may join the assault', () => {
  /** A column of realm 0 marches on a province held by the holder named, a friend one province from its start marching
   *  on it too, every die `die`, realm 0 holding the discoveries given: its lines, the friend, and the friend's order. */
  const aFriendMarchesOn = (
    holder: string,
    die: number,
    discoveries: readonly { readonly id: string }[] = [],
    alignment?: string,
    friendsMarch: { readonly action: string; readonly march: number } = { action: 'move', march: 0 },
    /** What the friend has already done this phase, staged on him before the column marches. */
    already: (b: Board, friend: Character) => void = () => undefined,
    fmSlip = false,
  ) => {
    const b = board(engine, world, 0);
    must(b.G.players[0], 'realm 0')['discoveries'] = discoveries.map((d) => ({ ...d }));
    if (alignment !== undefined) must(b.G.players[0], 'realm 0')['alignment'] = alignment;
    const to = ring1(b, 0);
    if (holder === 'a neutral guard')
      hero(b, { player: null, at: to, troops: 1, quality: 'Green' })._isNeutralGuard = true;
    else if (holder === 'defenders with no commander') {
      to.neutralDefenders = units(1, 'Men-at-Arms', 'Green');
      to.npcArmies = 1;
      to._leaderlessDefenders = true;
    } else if (holder === "a rival's garrison with no hero") {
      b.own(to, 1);
      b.own(beyond(b, to), 1);
      to.garrisonArmies = units(1, 'Men-at-Arms', 'Green');
    } else {
      b.own(to, 1);
      b.own(beyond(b, to), 1);
      hero(b, { player: 1, at: to, troops: 1, quality: 'Green' });
    }
    const A = column(b, 0, b.X);
    // a friend one province from the column's start (a 60% chance at March 1, whatever the realm's creed)
    const at = must(
      b.ring1.find((p) => p !== to && b.nbrs(p).includes(to)),
      'a neighbour of both',
    );
    const friend = hero(b, { player: 0, at, troops: 2 });
    friend.skills['march'] = friendsMarch.march;
    b.G.turnOrders[friend.id] = [{ action: friendsMarch.action, target: String(to.id) }, null, null, null, null];
    startTheTurn(b);
    already(b, friend);
    // every die the same: the march's own skill rolls come before the friend's
    withDice(engine, [die], () => {
      move(b, A, to.id, { fmSlip });
    });
    const friendsOrder = (b.G.turnOrders[friend.id]?.[0] ?? {}) as { _unifiedWith?: number };
    return { t: textOf(b, A), A, to, at, friend, friendsOrder };
  };
  test.each([
    ['a neutral guard', 'Contingent unify: ', 'cannot link up with'],
    ['defenders with no commander', 'Contingent unify: ', 'cannot link up with'],
    ["a rival's garrison with no hero", 'Contingent unify: ', 'cannot link up with'],
    ['an enemy hero', ' unifies with ', 'misses the timing'],
  ])('against %s', (holder, joins, misses) => {
    for (const [die, joined] of [
      [0, true],
      [0.995, false],
    ] as const) {
      const { t, A, to, at, friend, friendsOrder } = aFriendMarchesOn(holder, die);
      expect({
        joins: t.includes(joins),
        misses: t.includes(misses),
        friendAt: friend.location,
        friendsOrderSpent: friendsOrder._unifiedWith,
      }).toEqual({
        joins: joined,
        misses: !joined,
        friendAt: joined ? to.id : at.id,
        friendsOrderSpent: joined ? A.id : undefined,
      });
    }
  });
  // Both lines of a rival's province give the chance and the roll, as a guarded province's do
  test('against an enemy hero, the line of a friend who joins and of one who misses both give the chance and the roll', () => {
    const joins = aFriendMarchesOn('an enemy hero', 0.22);
    expect(joins.t).toContain(
      `${joins.friend.name} unifies with ${joins.A.name} for the assault on ${joins.to.name}! (60% → roll 23 ✓)`,
    );
    const misses = aFriendMarchesOn('an enemy hero', 0.7);
    expect(misses.t).toContain(
      `${misses.friend.name} misses the timing — will attack ${misses.to.name} separately this phase. (60% → roll 71 ✗)`,
    );
  });
  // A friend who has already stepped or fought this phase doesn't join (no roll is made for him, so no line
  // of joining or missing); one who joins has marched, and carries the marks a march leaves.
  const ALREADY: [string, (b: Board, friend: Character) => void][] = [
    [
      'stepped into a province',
      (_b, friend) => {
        friend['_enteredProvThisPhase'] = friend.location;
      },
    ],
    [
      'fought a battle',
      (b, friend) => {
        (b.tc['fieldBattlePhase'] as Record<number, number>)[friend.id] = 0;
      },
    ],
    [
      'fought a stalled battle',
      (_b, friend) => {
        friend._foughtStalledBattlePhase = 0;
      },
    ],
  ];
  describe.each([
    ['a neutral guard', 'Contingent unify: ', 'cannot link up with'],
    ['defenders with no commander', 'Contingent unify: ', 'cannot link up with'],
    ["a rival's garrison with no hero", 'Contingent unify: ', 'cannot link up with'],
    ['an enemy hero', ' unifies with ', 'misses the timing'],
  ])('against %s', (holder, joins, misses) => {
    test.each(ALREADY)('a friend who has already %s this phase does not join, and no roll is made', (_, already) => {
      const { t, at, friend, friendsOrder } = aFriendMarchesOn(holder, 0, [], undefined, undefined, already);
      expect({
        joins: t.includes(joins),
        misses: t.includes(misses),
        friendAt: friend.location,
        friendsOrderSpent: friendsOrder._unifiedWith,
      }).toEqual({ joins: false, misses: false, friendAt: at.id, friendsOrderSpent: undefined });
    });
    test('a battle of an earlier phase bars no one; a friend who joins has marched in, from where he stood', () => {
      const { A, to, at, friend, friendsOrder } = aFriendMarchesOn(holder, 0, [], undefined, undefined, (b, f) => {
        (b.tc['fieldBattlePhase'] as Record<number, number>)[f.id] = -1;
        f._foughtStalledBattlePhase = -1;
      });
      expect([friendsOrder._unifiedWith, friend['_enteredProvThisPhase'], friend['_attackedFrom']]).toEqual([
        A.id,
        to.id,
        at.id,
      ]);
    });
  });
  // A Forced March that slips past the defenders gives no battle, so no line says that a host goes into one, or who
  // takes command of it (the friend here is the better captain). The friend's roll comes first, then the slip's: a die
  // of 0.1 joins him and slips, one of 0.55 joins him (56 against his 60) and doesn't.
  test.each(['a neutral guard', 'defenders with no commander', "a rival's garrison with no hero", 'an enemy hero'])(
    'against %s, a column on a Forced March that a friend joins tells of its combined host only when it gives battle',
    (holder) => {
      const told = (die: number) => {
        const { t, A, friend, friendsOrder } = aFriendMarchesOn(
          holder,
          die,
          [],
          undefined,
          undefined,
          (_, f) => {
            f.skills['tactical'] = 5;
          },
          true,
        );
        return {
          joined: friendsOrder._unifiedWith === A.id,
          slips: t.includes('without giving battle this phase'),
          aCombinedForce: t.includes('leads a combined force of'),
          takesCommand: t.includes(`${friend.name} takes command of the combined host`),
        };
      };
      expect(told(0.1)).toEqual({ joined: true, slips: true, aCombinedForce: false, takesCommand: false });
      expect(told(0.55)).toEqual({
        joined: true,
        slips: false,
        aCombinedForce: holder !== 'an enemy hero', // against a hero, only who takes command is told
        takesCommand: true,
      });
    },
  );
  // R-549: his step is a march like any other, so one his own Move could not make he does not make (no roll is made for
  // him), and one he makes costs him a move point
  const HIS_OWN_MOVE_COULD_NOT: [string, (b: Board, friend: Character) => void][] = [
    [
      'has no move points left',
      (b, friend) => {
        (b.tc['movePoints'] as Record<number, number>)[friend.id] = 0;
      },
    ],
    [
      'leads a ship, and would go overland',
      (_b, friend) => {
        friend.armies.push(...units(1, 'Galleon Fleet', 'Average'));
      },
    ],
    [
      'would land from the sea with no sea points left',
      (b, friend) => {
        const here = must(b.G.world.provinces[friend.location], 'his province');
        here.terrain = 'sea';
        (b.tc['seaMovePoints'] as Record<number, number>)[friend.id] = 0;
      },
    ],
    [
      'is held by an unfinished battle where he stands',
      (b, friend) => {
        const here = must(b.G.world.provinces[friend.location], 'his province');
        hero(b, { player: 1, at: here, troops: 1 });
        here._battleUnresolved = true;
      },
    ],
  ];
  describe.each([
    ['a neutral guard', 'Contingent unify: ', 'cannot link up with'],
    ['defenders with no commander', 'Contingent unify: ', 'cannot link up with'],
    ["a rival's garrison with no hero", 'Contingent unify: ', 'cannot link up with'],
    ['an enemy hero', ' unifies with ', 'misses the timing'],
  ])('R-549: against %s', (holder, joins, misses) => {
    test.each(HIS_OWN_MOVE_COULD_NOT)('a friend who %s does not join, and no roll is made', (_, staged) => {
      const { t, at, friend, friendsOrder } = aFriendMarchesOn(holder, 0, [], undefined, undefined, staged);
      expect({
        joins: t.includes(joins),
        misses: t.includes(misses),
        friendAt: friend.location,
        friendsOrderSpent: friendsOrder._unifiedWith,
      }).toEqual({ joins: false, misses: false, friendAt: at.id, friendsOrderSpent: undefined });
    });
    test("a friend who joins spends one of his move points, and leaves his own province's list", () => {
      let points: Record<number, number> = {};
      let before = 0;
      const { to, at, friend } = aFriendMarchesOn(holder, 0, [], undefined, undefined, (b, f) => {
        points = b.tc['movePoints'] as Record<number, number>;
        before = must(points[f.id], 'his move points');
      });
      expect([points[friend.id], at.characters.includes(friend.id), to.characters.includes(friend.id)]).toEqual([
        before - 1,
        false,
        true,
      ]);
    });
  });
  // R-429: a Forced March he may give is a Move, so he may join on it; one the turn refuses is no march
  test.each(['a neutral guard', 'defenders with no commander', "a rival's garrison with no hero", 'an enemy hero'])(
    'against %s, a friend on a Forced March joins as one on a Move does, if he has the mastery',
    (holder) => {
      const joined = (march: number) => {
        const { A, friendsOrder } = aFriendMarchesOn(holder, 0, [], undefined, { action: 'forced_march', march });
        return friendsOrder._unifiedWith === A.id;
      };
      expect([joined(7), joined(6)]).toEqual([true, false]);
    },
  );
  // Signal Fires (sd04) add 75 points, through the discoveries' registry, to both rolls
  test.each(['a neutral guard', 'defenders with no commander', "a rival's garrison with no hero", 'an enemy hero'])(
    'against %s, Signal Fires: a roll of 91 joins (100%), and misses without (60%)',
    (holder) => {
      const joined = (discoveries: readonly { readonly id: string }[]) => {
        const { A, friendsOrder } = aFriendMarchesOn(holder, 0.9, discoveries);
        return friendsOrder._unifiedWith === A.id;
      };
      expect([joined([{ id: 'sd04' }]), joined([])]).toEqual([true, false]);
    },
  );
  // A Good realm's columns unite as any realm's (60%)
  test.each(['a neutral guard', 'defenders with no commander', "a rival's garrison with no hero", 'an enemy hero'])(
    "against %s, a Good realm: a roll of 71 misses, as any realm's (no Banner of Fellowship)",
    (holder) => {
      const { A, friendsOrder } = aFriendMarchesOn(holder, 0.7, [], 'Good');
      expect(friendsOrder._unifiedWith === A.id).toBe(false);
    },
  );
});

describe('the ways a Move is barred', () => {
  test("an enemy blockade seals the sea: the fleet doesn't sail", () => {
    const b = board(engine, world, 0);
    const to = ring1(b, 1);
    Object.assign(to, { terrain: 'sea', _blockadeTurn: b.G.turn, _blockadeBy: 1 });
    const A = hero(b, { player: 0, at: b.X });
    A.armies = units(2, 'Galleon Fleet');
    startTheTurn(b);
    move(b, A, to.id);
    expect(A.location).toBe(b.X.id);
    expect(textOf(b, A)).toContain(`finds the waters of ${to.name} sealed by an enemy blockade`);
  });
  test('a flooded province turns a land column back; a column caught in a flood is stranded', () => {
    const b = board(engine, world, 0);
    const to = ring1(b, 0);
    Object.assign(to, { terrain: 'sea', _flood: true });
    const A = hero(b, { player: 0, at: b.X, troops: 2 });
    const stranded = ring1(b, 3);
    Object.assign(stranded, { terrain: 'sea', _flood: true });
    const B = hero(b, { player: 0, at: stranded, troops: 2 });
    startTheTurn(b);
    move(b, A, to.id);
    move(b, B, b.X.id);
    expect([A.location, B.location]).toEqual([b.X.id, stranded.id]);
    expect(textOf(b, A)).toContain(`is turned back at ${to.name}: the province has been FLOODED`);
    expect(textOf(b, B)).toContain(`is stranded in ${stranded.name}: a FLOOD has turned the province to open sea`);
  });
  test('prov:<id> with no road to it: the column holds', () => {
    const b = board(engine, world, 0);
    const far = must(b.ring2[0], 'a province two away');
    b.nbrs(far).forEach((p) => {
      p.terrain = 'sea';
    });
    const A = hero(b, { player: 0, at: b.X, troops: 2 });
    startTheTurn(b);
    move(b, A, 'prov:' + String(far.id));
    expect(A.location).toBe(b.X.id);
    expect(textOf(b, A)).toContain(
      `intended to march to ${far.name}, but from ${b.X.name} no passable route leads there`,
    );
  });
  test.each([
    ['prov:nowhere', ': invalid move target.'],
    ['', ': invalid move target.'],
    ['here', ' is already in '],
  ])('a target that names nowhere to go: %j', (target, says) => {
    const b = board(engine, world, 0);
    const A = hero(b, { player: 0, at: b.X, troops: 2 });
    startTheTurn(b);
    move(b, A, target === 'here' ? 'prov:' + String(b.X.id) : target);
    expect({ at: A.location, says: textOf(b, A).includes(says) }).toEqual({ at: b.X.id, says: true });
  });
  test('a hero whose move points were never worked out gets them before he marches', () => {
    const b = board(engine, world, 0);
    const to = ring1(b, 0);
    const A = hero(b, { player: 0, at: b.X, troops: 2 });
    const pools = b.tc as unknown as Record<string, Record<number, unknown>>;
    delete pools['movePoints']?.[A.id];
    delete pools['seaMovePoints']?.[A.id];
    move(b, A, to.id);
    expect(A.location).toBe(to.id);
    expect(pools['movePoints']?.[A.id]).toBe(1);
  });
});

describe("R-250: a column is turned back from a guard's province where a neutral realm's host is fighting", () => {
  test("realm 2 is fighting the guard (the battle unresolved); realm 1, neutral to it, marches in: turned back, and the province is nobody's", () => {
    const b = board(engine, world, 0);
    b.G.relations['1-2'] = 'neutral';
    const to = ring1(b, 0);
    hero(b, { player: null, at: to, troops: 4 })._isNeutralGuard = true;
    column(b, 2, to);
    to._battleUnresolved = true;
    const A = column(b, 1, b.X);
    startTheTurn(b);
    move(b, A, to.id);
    const t = textOf(b, A);
    expect({
      at: A.location,
      owner: to.owner,
      turnedBack: t.includes(`${A.name}'s column is turned back at the edge of ${to.name}`),
      battle: t.includes(`Battle for ${to.name}`),
    }).toEqual({ at: b.X.id, owner: null, turnedBack: true, battle: false });
  });
  test('realm 2 slips in on a Forced March and the ground stays contested; realm 1 arrives after it and is turned back', () => {
    const b = board(engine, world, 0);
    b.G.relations['1-2'] = 'neutral';
    const to = ring1(b, 0);
    hero(b, { player: null, at: to, troops: 1, quality: 'Green' })._isNeutralGuard = true;
    const B = column(b, 2, beyond(b, to));
    const A = column(b, 1, b.X);
    startTheTurn(b);
    withDice(engine, [0.1], () => {
      move(b, B, to.id, { fmSlip: true });
    });
    move(b, A, to.id);
    expect({
      engaged: [B.location, to._battleUnresolved],
      at: A.location,
      owner: to.owner,
      turnedBack: textOf(b, A).includes(`${A.name}'s column is turned back at the edge of ${to.name}`),
    }).toEqual({ engaged: [to.id, true], at: b.X.id, owner: null, turnedBack: true });
  });
});

describe("a march's target is reached step by step, whatever form names it", () => {
  // The order form's Move writes `prov:<id>`, its Forced March and a bot's joint assault the bare number, a bot's
  // other marches `dir:<compass>`: the column takes one step at a time towards the province, however it is named.
  const FORMS = [
    ['prov:<id>', (id: number) => 'prov:' + String(id)],
    ['the bare number', (id: number) => String(id)],
  ] as const;
  const MARCHES = [
    ['a Move', false],
    ['a Forced March', true],
  ] as const;
  const intendedDestination = theIntents.intendedDestination as unknown as (
    tc: Board['tc'],
    c: Character,
    o: Order,
  ) => Province | null;
  describe.each(MARCHES)('%s', (_, fmSlip) => {
    test.each(FORMS)('%s two provinces away: one step, to a neighbour on the way', (_form, named) => {
      const b = board(engine, world, 0);
      const far = must(b.ring2[0], 'a province two away');
      const A = hero(b, { player: 0, at: b.X, troops: 2 });
      startTheTurn(b);
      move(b, A, named(far.id), { fmSlip });
      const stepped = must(b.G.world.provinces[A.location], 'the province he stands in');
      expect({
        aNeighbourOfWhereHeSetOut: b.ring1.includes(stepped),
        aNeighbourOfTheTarget: b.nbrs(far).includes(stepped),
        told: textOf(b, A).includes(`the column turns toward it by way of ${stepped.name}.`),
      }).toEqual({ aNeighbourOfWhereHeSetOut: true, aNeighbourOfTheTarget: true, told: true });
    });
    test.each(FORMS)('%s far across the map: one step, never more', (_form, named) => {
      const b = board(engine, world, 0);
      const far = must(
        b.G.world.provinces.find((p) => p.terrain !== 'sea' && p !== b.X && !b.near.includes(p)),
        'a land province beyond the middle',
      );
      const A = hero(b, { player: 0, at: b.X });
      startTheTurn(b);
      move(b, A, named(far.id), { fmSlip });
      expect(A.location === b.X.id || b.ring1.some((p) => p.id === A.location)).toBe(true);
    });
    test.each(FORMS)('%s next door: straight in', (_form, named) => {
      const b = board(engine, world, 0);
      const to = ring1(b, 0);
      const A = hero(b, { player: 0, at: b.X, troops: 2 });
      startTheTurn(b);
      move(b, A, named(to.id), { fmSlip });
      expect(A.location).toBe(to.id);
    });
    test.each(FORMS)('%s of his own province: he is already there', (_form, named) => {
      const b = board(engine, world, 0);
      const A = hero(b, { player: 0, at: b.X, troops: 2 });
      startTheTurn(b);
      move(b, A, named(b.X.id), { fmSlip });
      expect({ at: A.location, told: textOf(b, A).includes(` is already in ${b.X.name}`) }).toEqual({
        at: b.X.id,
        told: true,
      });
    });
  });
  test.each(FORMS)("the phase's intents read %s the same way: the first step, or none for his own", (_form, named) => {
    const b = board(engine, world, 0);
    const far = must(b.ring2[0], 'a province two away');
    const to = ring1(b, 0);
    const A = hero(b, { player: 0, at: b.X, troops: 2 });
    startTheTurn(b);
    const where = (id: number) =>
      intendedDestination(b.tc, A, { action: 'move', target: named(id), extra: '', desc: '' })?.id ?? null;
    const step = where(far.id);
    expect({
      far: step != null && b.ring1.some((p) => p.id === step) && b.nbrs(far).some((p) => p.id === step),
      next: where(to.id),
      own: where(b.X.id),
    }).toEqual({ far: true, next: to.id, own: null });
  });
});

describe('what a battle on arrival leaves', () => {
  test('the Veil: a veiled column slips into an enemy-held province unseen, and no battle is fought', () => {
    const b = board(engine, world, 0);
    const to = ring1(b, 0);
    b.own(to, 1);
    const D = hero(b, { player: 1, at: to, troops: 1, quality: 'Green' });
    const A = column(b, 0, b.X);
    Object.assign(A, { _veilTurn: b.G.turn, _veilCastPhase: 0 });
    startTheTurn(b);
    move(b, A, to.id);
    expect({ at: A.location, owner: to.owner, contested: !!to._battleUnresolved, defender: D.location }).toEqual({
      at: to.id,
      owner: 1,
      contested: false,
      defender: to.id,
    });
    expect(textOf(b, A)).not.toContain('Battle for');
  });
  // A defender's garrison and a fallen comrade's leaderless host rally to his line before the battle, and the
  // battle's end wipes their marks; a column that slips in on a Forced March, or under the Veil, fights no battle.
  test.each([
    ['slips in on a Forced March', true, false],
    ['comes in under the Veil', false, true],
  ] as const)(
    'a column that %s fights no battle: the garrison and the leaderless host that would have rallied keep no mark, and each company is one the save may hold',
    (_, fmSlip, veiled) => {
      const b = board(engine, world, 0);
      const to = ring1(b, 0);
      b.own(to, 1);
      b.own(beyond(b, to), 1);
      to.garrisonArmies = units(2, 'Men-at-Arms', 'Green');
      hero(b, { player: 1, at: to, troops: 1, quality: 'Green' });
      const F = hero(b, { player: 1, at: to, troops: 2 });
      Object.assign(F, { alive: false, _leaderlessHost: true });
      const A = column(b, 0, b.X);
      if (veiled) Object.assign(A, { _veilTurn: b.G.turn, _veilCastPhase: 0 });
      startTheTurn(b);
      // every die low: the Forced March slips past the battle (a die under 0.5)
      withDice(engine, [0.1], () => {
        move(b, A, to.id, { fmSlip });
      });
      const rallied = [...to.garrisonArmies, ...F.armies];
      expect({
        battle: textOf(b, A).includes(`Battle for ${to.name}`),
        at: A.location,
        rallied: rallied.length,
        marked: rallied.filter(marked).map((u) => u.unitName),
        notInTheSave: rallied.flatMap((u) => strictIssues(ArmySchema, u)),
      }).toEqual({ battle: false, at: to.id, rallied: 4, marked: [], notInTheSave: [] });
    },
  );
  // An older save's battle left its mark (_fromGarrison) on the garrison's companies. The defence wins; whether the
  // attacker's one company lives decides where they stand. Every die the same, far from where the ending turns (between
  // 0.5 and 0.6), so no draw added or removed changes it.
  test.each([
    ["the attacker's company falls: they stand in the garrison again", 0.1, false],
    ["the attacker's company lives to fight on: they stay at the hero's side, posted from the province", 0.9, true],
  ] as const)(
    "a garrison that holds beside a hero of its realm loses an older save's mark, and %s",
    (_, die, fightsOn) => {
      const b = board(engine, world, 0);
      const to = ring1(b, 0);
      b.own(to, 1);
      const watch = units(8, 'Men-at-Arms', 'Elite').map((u) => Object.assign(u, { _fromGarrison: true }));
      to.garrisonArmies = [...watch];
      const D = hero(b, { player: 1, at: to, troops: 1 });
      const A = hero(b, { player: 0, at: b.X, troops: 1, quality: 'Green' });
      startTheTurn(b);
      withDice(engine, [die], () => {
        move(b, A, to.id);
      });
      expect({
        owner: to.owner,
        attackersLeft: A.armies.length,
        contested: !!to._battleUnresolved,
        inTheGarrison: to.garrisonArmies.length,
        besideTheHero: D.armies.filter((u) => watch.some((w) => w.unitName === u.unitName)).length,
        postedFrom: [...to.garrisonArmies, ...D.armies].flatMap((u) => u['_garrisonOf'] ?? []),
        marked: [...to.garrisonArmies, ...D.armies].filter(marked).length,
      }).toEqual({
        owner: 1,
        attackersLeft: fightsOn ? 1 : 0,
        contested: fightsOn,
        inTheGarrison: fightsOn ? 0 : 8,
        besideTheHero: fightsOn ? 8 : 0,
        postedFrom: fightsOn ? watch.map(() => to.id) : [],
        marked: 0,
      });
    },
  );
  test('a leaderless neutral garrison still fights: beaten, it yields the province, or rallies and contests it', () => {
    const b = board(engine, world, 0);
    const to = ring1(b, 0);
    to['tax'] = 2;
    to.neutralDefenders = units(1, 'Men-at-Arms', 'Green');
    to.npcArmies = 1;
    to._leaderlessDefenders = true;
    const A = column(b, 0, b.X);
    startTheTurn(b);
    move(b, A, to.id);
    const t = textOf(b, A);
    const claimed = t.includes(`overcomes the last of the leaderless defenders and claims ${to.name}`);
    const contested = t.includes(`The leaderless garrison of ${to.name} refuses to yield`);
    expect({ battle: t.includes(`Battle for ${to.name}`), oneOutcome: claimed !== contested, at: A.location }).toEqual({
      battle: true,
      oneOutcome: true,
      at: to.id,
    });
    expect(claimed ? [to.owner, A['merits'], to._leaderlessDefenders] : [to.owner, to._battleUnresolved]).toEqual(
      claimed ? [0, 2, undefined] : [null, true],
    );
  });
  test('a coastal raid that takes the province plunders its treasury from the realm that held it', () => {
    const b = board(engine, world, 0);
    b.X.terrain = 'sea';
    const to = ring1(b, 0);
    b.own(to, 1);
    to['tax'] = 5;
    const owner = must(b.G.players[1], 'realm 1');
    const raider = must(b.G.players[0], 'realm 0');
    owner['gold'] = 20;
    raider['gold'] = 0;
    raider['alignment'] = 'Good'; // an Evil crown loots a conquest too
    const A = hero(b, { player: 0, at: b.X });
    A.armies = [...units(2, 'Galleon Fleet'), ...units(2, 'Men-at-Arms')];
    A['_raidCoastTurn'] = b.G.turn;
    startTheTurn(b);
    move(b, A, to.id);
    expect({ owner: to.owner, theirs: owner['gold'], ours: raider['gold'] }).toEqual({ owner: 0, theirs: 15, ours: 5 });
    expect(textOf(b, A)).toContain(`${A.name}'s coastal raid sacks ${to.name} — 5g plundered`);
  });
  // Reaver Crews: a column whose longships put it ashore is marked for the landing (the mark the battle's strength reads
  // for its +25%), and its realm is told; one that comes ashore from other ships is not
  const aLanding = (ships: string) => {
    const b = board(engine, world, 0);
    b.X.terrain = 'sea';
    const to = ring1(b, 0);
    b.own(to, 0);
    const A = hero(b, { player: 0, at: b.X });
    A.armies = [...units(2, ships), ...units(2, 'Orc Berserkers')];
    startTheTurn(b);
    move(b, A, to.id);
    return { at: A.location === to.id, marked: A['_amphibiousAssault'] === true, text: textOf(b, A), A, to };
  };
  test('Reaver Crews: a column put ashore by Orcish Longships is marked for the landing, and told so', () => {
    const { at, marked, text, A, to } = aLanding('Orcish Longships');
    expect({ at, marked }).toEqual({ at: true, marked: true });
    expect(text).toContain(`${A.name}'s longships drive onto the shingle at ${to.name}`);
  });
  test('a column put ashore by other ships carries no landing mark', () => {
    const { at, marked } = aLanding('Galleon Fleet');
    expect({ at, marked }).toEqual({ at: true, marked: false });
  });
});

describe('what a hero sees on the way in', () => {
  test("Hide Lairs: a rival's illusion keeps its lairs from him, and he senses it", () => {
    const b = board(engine, world, 0);
    const to = ring1(b, 0);
    to['features'] = [{ name: 'Old Barrow', monster: { name: 'Barrow Wight' }, _hidden: true, _hiddenBy: 1 }];
    to['exploredBy'] = { 0: 95 };
    const A = hero(b, { player: 0, at: b.X, troops: 1 });
    startTheTurn(b);
    move(b, A, to.id);
    expect((to['features'] as { discoveredBy?: number[] }[])[0]?.discoveredBy ?? []).toEqual([]);
    expect(textOf(b, A)).toContain(
      `Something clouds ${A.name}'s search of ${to.name} — a veiling illusion conceals lairs`,
    );
  });
  test('Pathfinder (Explorer 6): one more lair is spotted on entry, whatever the map shows', () => {
    const b = board(engine, world, 0);
    const to = ring1(b, 0);
    to['features'] = [
      { name: 'Old Barrow', monster: { name: 'Barrow Wight' } },
      { name: 'Sunken Shrine', monster: { name: 'Wyrm' } },
    ];
    to['exploredBy'] = {};
    const A = hero(b, { player: 0, at: b.X, troops: 1, skills: { melee: 2, tactical: 2, march: 1, explorer: 6 } });
    startTheTurn(b);
    move(b, A, to.id);
    const found = (to['features'] as { name: string; discoveredBy?: number[] }[]).filter((f) =>
      (f.discoveredBy ?? []).includes(0),
    );
    expect(found).toHaveLength(1);
    expect(textOf(b, A)).toContain(`Moving into ${to.name}, ${A.name} discovers the ${must(found[0], 'a lair').name}!`);
  });
  // R-442: the march's own sum, 100 / 11 × 11, came to a hair over 100, so the last stayed hidden for good
  test('a province of eleven lairs a march maps whole shows all eleven', () => {
    const b = board(engine, world, 0);
    const to = ring1(b, 0);
    to['features'] = Array.from({ length: 11 }, (_, k) => ({
      name: `Lair ${String(k + 1)}`,
      monster: { name: 'Wyrm' },
    }));
    to['exploredBy'] = { 0: 95 };
    const A = hero(b, { player: 0, at: b.X, troops: 1, skills: { melee: 2, tactical: 2, march: 1, explorer: 1 } });
    startTheTurn(b);
    move(b, A, to.id);
    expect(to['exploredBy']).toEqual({ 0: 100 });
    const theLairs = to['features'] as { discoveredBy?: number[] }[];
    expect(theLairs.filter((f) => (f.discoveredBy ?? []).includes(0))).toHaveLength(11);
  });
  test.for([
    ['by his map of the province', 1, { 0: 95 }, 2],
    ['by Pathfinder (Explorer 6)', 6, {}, 1],
  ] as const)('the lairs he spots %s are counted toward no title (R-504)', ([, explorer, exploredBy, spotted]) => {
    const b = board(engine, world, 0);
    const to = ring1(b, 0);
    to['features'] = [
      { name: 'Old Barrow', monster: { name: 'Barrow Wight' } },
      { name: 'Sunken Shrine', monster: { name: 'Wyrm' } },
    ];
    to['exploredBy'] = { ...exploredBy };
    const A = hero(b, { player: 0, at: b.X, troops: 1, skills: { melee: 2, tactical: 2, march: 1, explorer } });
    startTheTurn(b);
    move(b, A, to.id);
    const known = (to['features'] as { discoveredBy?: number[] }[]).filter((f) => (f.discoveredBy ?? []).includes(0));
    const counted = (A['tm'] as { featuresFound?: number } | undefined)?.featuresFound ?? 0;
    expect({ spotted: known.length, counted }).toEqual({ spotted, counted: 0 });
  });
});

// ── The lines no matrix game reaches in the typed Move order ────
// By the matrix's coverage of both sets (npm run proof:unreached), no game reaches these lines; each case
// stages what they read and reads what they write. Where the battle's outcome must be sure, the battle is stood in
// (combatVsNPC, combatVsChar, creditBattle, emitBattle and markOrcAttackWin, by vi.spyOn on the module that exports
// each: the Move order calls each from another file, so the stand-in reaches it; restoreMocks puts them back after each
// case): a battle won or lost as the case needs, handed its arguments first, so that what follows it is staged directly.
const theBattlesAgainstTheProvince = await import('../../src/engine/battle/battles-against-province-defenders.ts');
const theBattlesBetweenHeroes = await import('../../src/engine/battle/battles-between-heroes.ts');
const theBattleMerit = await import('../../src/engine/titles/title-holders-and-battle-merit.ts');
const theBattleLines = await import('../../src/engine/battle/battle-report-lines-and-force-markers.ts');
const theSpoils = await import('../../src/engine/units/drill-and-spoils.ts');
const noop = () => undefined;
/** The battle won or lost, `before` handed its arguments first, and nothing else of it told or credited. */
const aBattle = (won: boolean, before: (...a: unknown[]) => void = noop) => {
  const theBattle = (...a: unknown[]) => (before(...a), { won, narrative: [] });
  vi.spyOn(theBattlesAgainstTheProvince, 'combatVsNPC').mockImplementation(
    theBattle as unknown as typeof theBattlesAgainstTheProvince.combatVsNPC,
  );
  vi.spyOn(theBattlesBetweenHeroes, 'combatVsChar').mockImplementation(
    theBattle as unknown as typeof theBattlesBetweenHeroes.combatVsChar,
  );
  vi.spyOn(theBattleMerit, 'creditBattle').mockImplementation(noop);
  vi.spyOn(theBattleLines, 'emitBattle').mockImplementation(noop);
  // no company marked for war-spoils (its count, which no caller reads, 0, as for a realm that isn't Orcish)
  vi.spyOn(theSpoils, 'markOrcAttackWin').mockImplementation(() => 0);
};
const namesOf = (us: readonly Unit[]) => us.map((u) => u.unitName);
/** Whether a unit still holds a mark the battle on arrival writes while it stands in a defender's line. */
const marked = (u: Unit) => '_fromGarrison' in u;

describe('the lines no matrix game reaches in the Move order (P1-10b27)', () => {
  test("an enemy province with no living defender: a fallen hero's leaderless host forms up with the garrison, and the march fights them all", () => {
    const b = board(engine, world, 0);
    const to = ring1(b, 0);
    b.own(to, 1);
    to.garrisonArmies = units(1, 'Men-at-Arms', 'Green');
    const F = hero(b, { player: 1, at: to, troops: 2 });
    Object.assign(F, { alive: false, _leaderlessHost: true });
    const A = column(b, 0, b.X);
    startTheTurn(b);
    const theirs = namesOf([...to.garrisonArmies, ...F.armies]);
    let met: string[] = [];
    aBattle(false, (_tc, _c, p) => {
      met = namesOf((p as Province).neutralDefenders);
    });
    move(b, A, to.id);
    expect({
      met,
      garrison: namesOf(to.garrisonArmies),
      hisHost: F.armies.length,
      stillAHost: F._leaderlessHost,
      told: b
        .lines()
        .some(
          (l) =>
            l.text ===
            `⚑ With no commander to lead them, the leaderless troops in ${to.name} form up with the garrison to hold the ground.`,
        ),
    }).toEqual({ met: theirs, garrison: theirs, hisHost: 0, stillAHost: undefined, told: true });
  });
  test.each([
    ['holds the ground', false],
    ['is routed', true],
  ] as const)(
    "a defender with a fallen comrade's leaderless host beside him: it stands in his line, and when he %s its survivors stay or fall back with him, the slain left behind and no mark kept",
    (_, routed) => {
      const b = board(engine, world, 0);
      const to = ring1(b, 0);
      const back = beyond(b, to);
      b.own(to, 1);
      b.own(back, 1);
      const D = hero(b, { player: 1, at: to, troops: 1 });
      const F = hero(b, { player: 1, at: to, troops: 3 });
      Object.assign(F, { alive: false, _leaderlessHost: true });
      const A = column(b, 0, b.X);
      startTheTurn(b);
      const [slain, ...spared] = F.armies;
      const defence = namesOf([...D.armies, ...F.armies]);
      let met: string[] = [];
      aBattle(routed, (_tc, _atk, def) => {
        const d = def as Character;
        met = namesOf(d.armies);
        must(slain, 'a company of his')._died = true;
        if (routed) d.location = back.id;
      });
      move(b, A, to.id);
      expect({
        met,
        stayed: namesOf(to.garrisonArmies),
        fellBack: namesOf(back.garrisonArmies),
        defender: D.location,
        hisHost: F.armies.length,
        stillAHost: F._leaderlessHost,
        marked: spared.some(marked),
      }).toEqual({
        met: defence,
        stayed: routed ? [] : namesOf(spared),
        fellBack: routed ? namesOf(spared) : [],
        defender: routed ? back.id : to.id,
        hisHost: 0,
        stillAHost: undefined,
        marked: false,
      });
    },
  );
  test.each([
    ['is beaten, and every survivor breaks and flees: the province and its merit are his', true, 0],
    ['is beaten, and every survivor holds: commanderless, they still contest the province', true, 0.999],
    ['throws him back the way he came', false, 0.999],
  ] as const)('a leaderless neutral garrison %s; his slain company is struck off', (_, won, die) => {
    const b = board(engine, world, 0);
    const to = ring1(b, 0);
    to['tax'] = 3;
    to.neutralDefenders = units(2, 'Men-at-Arms', 'Green');
    to.npcArmies = 2;
    to._leaderlessDefenders = true;
    const A = column(b, 0, b.X);
    const realm = must(b.G.players[0], 'realm 0');
    const realmsMerit = Number(realm['merits']);
    startTheTurn(b);
    const [fell] = A.armies;
    aBattle(won, () => {
      must(fell, 'a company of his')._died = true;
    });
    withDice(engine, [die], () => {
      move(b, A, to.id);
    });
    const t = textOf(b, A);
    const claimed = won && die === 0;
    expect({
      companies: A.armies.length,
      at: A.location,
      inTheProvince: to.characters.includes(A.id),
      owner: to.owner,
      leaderless: to._leaderlessDefenders,
      contested: !!to._battleUnresolved,
      fled: t.split('\n').filter((l) => l.includes(`break ranks and flee before ${A.name}'s host`)).length,
      merit: [Number(realm['merits']) - realmsMerit, A['merits']],
      told: t.includes(
        claimed
          ? `${A.name} overcomes the last of the leaderless defenders and claims ${to.name} for ${realm.name}! (+3 merit)`
          : won
            ? `The leaderless garrison of ${to.name} refuses to yield — 2 units still contest the province!`
            : `Even without a commander, the garrison of ${to.name} throws ${A.name} back!`,
      ),
    }).toEqual({
      companies: 7,
      at: won ? to.id : b.X.id,
      inTheProvince: won,
      owner: claimed ? 0 : null,
      leaderless: claimed ? undefined : true,
      contested: won && !claimed,
      fled: claimed ? 2 : 0,
      merit: claimed ? [3, 3] : [0, 0],
      told: true,
    });
  });
  // R-524: against defenders with no commander (a sea, or land of Creatures or Monsters) the friend who joins fights in
  // the one battle, as against a chieftain; R-558: against a rival realm's garrison with no hero too. The battle is stood
  // in, so its end is sure. A company of each hero falls.
  test.each([
    ['defenders with no commander', 'won', true],
    ['defenders with no commander', 'lost', false],
    ["a rival's garrison with no hero", 'won', true],
    ["a rival's garrison with no hero", 'lost', false],
  ] as const)(
    'two heroes against %s fight one battle as one host: %s, each keeps his own survivors',
    (holder, _, won) => {
      const b = board(engine, world, 0);
      const to = ring1(b, 0);
      to['tax'] = 3;
      const theirs = holder === "a rival's garrison with no hero";
      if (theirs) {
        b.own(to, 1);
        b.own(beyond(b, to), 1);
        to.garrisonArmies = units(3, 'Men-at-Arms', 'Green');
      } else {
        to.neutralDefenders = units(3, 'Men-at-Arms', 'Green');
        to.npcArmies = 3;
        to._leaderlessDefenders = true;
      }
      const A = column(b, 0, b.X);
      const from = must(
        b.ring1.find((p) => p !== to && b.nbrs(p).includes(to)),
        'a neighbour of both',
      );
      const friend = hero(b, { player: 0, at: from, troops: 2 });
      friend.skills['march'] = 0;
      b.G.turnOrders[friend.id] = [{ action: 'move', target: String(to.id) }, null, null, null, null];
      startTheTurn(b);
      const [hisFirst, friendsFirst] = [must(A.armies[0], 'his first'), must(friend.armies[0], "the friend's first")];
      const hosts: number[] = [];
      aBattle(won, (_tc, host) => {
        const theHost = host as Character;
        hosts.push(theHost.armies.length);
        hisFirst._died = true;
        friendsFirst._died = true;
        theHost.armies = theHost.armies.filter((a) => !a._died);
        // the battle itself leads a beaten host back to where its commander came from
        if (theirs && !won) Object.assign(theHost, { location: b.X.id, locationName: b.X.name });
      });
      // every die 0: the friend joins, and every beaten defender flees
      withDice(engine, [0], () => {
        move(b, A, to.id);
      });
      const fellBackTo = theirs ? b.X : from;
      /** The provinces whose lists hold him, one entry each time. */
      const listed = (c: Character) =>
        b.G.world.provinces.flatMap((p) => p.characters.filter((id) => id === c.id).map(() => p.id));
      expect({
        hosts,
        companies: [A.armies.length, friend.armies.length],
        at: [A.location, friend.location],
        listed: [listed(A), listed(friend)],
        owner: to.owner,
        told: linesOf(b, friend).map((l) => l.text),
      }).toEqual({
        hosts: [10],
        companies: [7, 1],
        at: won ? [to.id, to.id] : [b.X.id, fellBackTo.id],
        listed: won ? [[to.id], [to.id]] : [[b.X.id], [fellBackTo.id]],
        owner: won ? 0 : theirs ? 1 : null,
        told: [
          `⚔ ${friend.name} marches in ${A.name}'s host against ${to.name} — the full account is under ${A.name}.`,
        ],
      });
    },
  );
  // The garrison rallies to the defender and fights in his pooled line; the column's Control Undead turns one of
  // its companies (the battle stood in: it moves the company to the column's host, the copy's and the hero's, as the
  // spell does). The garrison takes back only the companies still on the defenders' side.
  test('a garrison company the column turns in the battle marches with it, and stands in the garrison no longer', () => {
    const b = board(engine, world, 0);
    const to = ring1(b, 0);
    b.own(to, 1);
    b.own(beyond(b, to), 1);
    const watch = units(2, 'Skeleton Warriors', 'Green');
    to.garrisonArmies = [...watch];
    const D = hero(b, { player: 1, at: to, troops: 1, quality: 'Green' });
    const A = column(b, 0, b.X);
    startTheTurn(b);
    const [wardens, gateWatch] = [must(watch[0], 'the wardens'), must(watch[1], 'the watch')];
    let fought = 0;
    aBattle(false, (...a: unknown[]) => {
      fought++;
      const [, attacker, defender] = a as [unknown, Character, Character];
      defender.armies.splice(defender.armies.indexOf(wardens), 1);
      attacker.armies.push(wardens);
      if (!A.armies.includes(wardens)) A.armies.push(wardens);
    });
    move(b, A, to.id);
    expect({
      fought,
      inItsHost: A.armies.includes(wardens),
      inTheDefendersHost: D.armies.includes(wardens),
      theGarrison: to.garrisonArmies,
      marked: watch.filter(marked),
    }).toEqual({ fought: 1, inItsHost: true, inTheDefendersHost: false, theGarrison: [gateWatch], marked: [] });
  });
  // The battle pins the beaten defenders' survivors ("nowhere to retreat") and flags the province; then the last
  // of them flee and the march claims it. It is contested no longer, and nobody's battle is begun there.
  test.each(['a neutral guard', 'a leaderless neutral garrison', "an enemy realm's garrison"])(
    '%s beaten, the province flagged as contested, with none left to hold it: the province is his, and contested no longer',
    (holder) => {
      const b = board(engine, world, 0);
      const to = ring1(b, 0);
      if (holder === 'a neutral guard')
        hero(b, { player: null, at: to, troops: 2, quality: 'Green' })._isNeutralGuard = true;
      else if (holder === 'a leaderless neutral garrison') {
        to.neutralDefenders = units(2, 'Men-at-Arms', 'Green');
        to.npcArmies = 2;
        to._leaderlessDefenders = true;
      } else {
        // (a column of his realm slipped in past the garrison earlier in the phase, which flagged the province)
        b.own(to, 1);
        b.own(beyond(b, to), 1);
        to.garrisonArmies = units(1, 'Men-at-Arms', 'Green');
      }
      const A = column(b, 0, b.X);
      startTheTurn(b);
      let fought = 0;
      aBattle(true, () => {
        fought++;
        to._battleUnresolved = true;
        if (holder === "an enemy realm's garrison") to.neutralDefenders = []; // the garrison dies to a company
      });
      // every die 0: every survivor flees (a die under 35%)
      withDice(engine, [0], () => {
        move(b, A, to.id);
      });
      expect({ fought, owner: to.owner, contested: !!to._battleUnresolved, begunBy: to['_battleBegunBy'] }).toEqual({
        fought: 1,
        owner: 0,
        contested: false,
        begunBy: undefined,
      });
    },
  );
  test.each([
    ['the friend falls and the column’s hero lives', true],
    ['the column’s hero falls and the friend lives', false],
  ] as const)(
    'a friend who joined the assault on a guarded province is told whether he himself fell there: %s',
    (_, theFriendFalls) => {
      const b = board(engine, world, 0);
      const to = ring1(b, 0);
      hero(b, { player: null, at: to, troops: 1, quality: 'Green' })._isNeutralGuard = true;
      const A = column(b, 0, b.X);
      const friend = hero(b, { player: 0, at: b.X, troops: 2 });
      b.G.turnOrders[friend.id] = [{ action: 'move', target: String(to.id) }, null, null, null, null];
      const fallen = theFriendFalls ? friend : A;
      startTheTurn(b);
      aBattle(false, (_tc, host) => {
        // the host is a copy of whoever leads it: he falls on the copy, which is written back onto him
        fallen.alive = false;
        if ((host as Character).id === fallen.id) (host as Character).alive = false;
      });
      // every die 0: the march's own skill rolls, then the friend's roll to join (1 against 80%)
      withDice(engine, [0], () => {
        move(b, A, to.id);
      });
      const fell = `⚔ ${friend.name} marched in ${A.name}'s host against ${to.name}, and fell there — the full account is under ${A.name}.`;
      const marches = `⚔ ${friend.name} marches in ${A.name}'s host against ${to.name} — the full account is under ${A.name}.`;
      expect({ friend: friend.alive, mover: A.alive, told: linesOf(b, friend).map((l) => l.text) }).toEqual({
        friend: !theFriendFalls,
        mover: theFriendFalls,
        told: [theFriendFalls ? fell : marches],
      });
    },
  );
  test("a hero on Defend beside the beaten defender of a rival's province loses his watch, and his realm is told", () => {
    const b = board(engine, world, 0);
    const to = ring1(b, 0);
    const back = beyond(b, to);
    b.own(to, 1);
    b.own(back, 1);
    hero(b, { player: 1, at: to, troops: 1 });
    const W = hero(b, { player: 1, at: to, troops: 1 });
    Object.assign(W, { _defend: { centre: to.id, active: true, setPhase: 0, carried: false } });
    const A = column(b, 0, b.X);
    startTheTurn(b);
    aBattle(true, (_tc, _atk, def) => {
      (def as Character).location = back.id;
    });
    move(b, A, to.id);
    expect({ watching: W._defend?.active, told: linesOf(b, W).map((l) => l.text) }).toEqual({
      watching: false,
      told: expect.arrayContaining([
        `${W.name}'s defensive watch is broken by this defeat — they will hold no further ground this turn.`,
      ]) as unknown,
    });
  });
  test('a coastal raid names the realm whose treasury it plundered', () => {
    const b = board(engine, world, 0);
    b.X.terrain = 'sea';
    const to = ring1(b, 0);
    b.own(to, 1);
    to['tax'] = 5;
    const owner = must(b.G.players[1], 'realm 1');
    must(b.G.players[0], 'realm 0')['alignment'] = 'Good'; // an Evil crown loots a conquest too
    const A = hero(b, { player: 0, at: b.X });
    A.armies = [...units(2, 'Galleon Fleet'), ...units(2, 'Men-at-Arms')];
    A['_raidCoastTurn'] = b.G.turn;
    startTheTurn(b);
    move(b, A, to.id);
    expect(linesOf(b, A).map((l) => l.text)).toContain(
      `💰 ${A.name}'s coastal raid sacks ${to.name} — 5g plundered from ${owner.name}.`,
    );
  });
});

// What a computer realm plans its next turn from. The realms of both commanders keep the battle as it began.
describe('a battle fought on arrival is kept by each commander’s realm', () => {
  test.each([
    ['another realm’s host', 1],
    ['a province’s guard', null],
  ])('against %s', (_, theFoesRealm) => {
    const b = board(engine, world, 0);
    // Both realms' alignments and races set, not the ones the dice dealt the world: a Good realm's host would hold its
    // own ground at ×1.5 more (Shield of the Realm), and a realm's race sets its host's kinship. A Good, Human column
    // against a Neutral, Human realm's host holds at least a 6.6× edge before the fortune of battle, which turns no
    // edge over 4× (its curve ends at a swing of 4): the attacker wins whatever the dice.
    const ofRealm = (pi: number) => must(b.G.players[pi], 'realm ' + String(pi));
    Object.assign(ofRealm(0), { alignment: 'Good', race: 'Human' });
    Object.assign(ofRealm(1), { alignment: 'Neutral', race: 'Human' });
    const to = ring1(b, 0);
    b.own(to, theFoesRealm);
    const attacker = column(b, 0, b.X);
    const defender = hero(b, { player: theFoesRealm, at: to, troops: 3, quality: 'Green' });
    if (theFoesRealm === null) defender._isNeutralGuard = true;
    startTheTurn(b);
    move(b, attacker, to.id);
    const kept = (pi: number) => must(b.G.players[pi], 'a realm')['_theBattlesItsHeroesLed'] ?? [];
    const theBattle = { t: b.G.turn, p: to.id, o: theFoesRealm };
    expect(kept(0)).toMatchObject([{ ...theBattle, h: attacker.id, a: 1, w: 1, n: 8, l: 8 - attacker.armies.length }]);
    expect(kept(1)).toMatchObject(
      theFoesRealm === null ? [] : [{ ...theBattle, h: defender.id, a: 0, w: 0, n: 3, l: 3 - defender.armies.length }],
    );
  });
});
