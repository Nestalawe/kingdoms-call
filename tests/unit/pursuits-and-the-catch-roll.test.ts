// A chase (src/engine/heroes/pursuits-and-the-catch-roll.ts), called directly
// on the engine's modules on the middle of a bot world cleared for each case
// (tests/lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts): realms 0 and 1 at war, 0 and 2 allied, 1
// and 2 at peace.
// - pursuitCatchChance (a property): 70% + 5% a level of the hunter's Spy − 5% a level of the quarry's, 5–100%, and a
//   quarry of the hunter's own realm is always met.
// - advancePursuit, staged: a chase called off (the quarry dead, hidden or vanished); held over while an armed hunter
//   has a battle on his hands this phase (a property over the three ways he can have one); closing one province a
//   phase along a road, with a point of movement, or stalling with none; at the catch, a mutual pair met once, a
//   missed roll, a rendezvous with a friend, a quarry whose realm is not at war, a battle held over where the quarry
//   has fought or the ground is contested, the chase battle that takes the province (R-083) or leaves it contested,
//   and an unarmed hunter turned away by an armed quarry's sentries, slipping through them, or refused by a king.
// Level 1 (unit): each function is called on a context made in the test; nothing else of the turn runs. The balance
// matrix runs every one of them, but never a rendezvous, a quarry not at war, the chase battle, a closing step with no
// road or no points, or the sentries (V8 block coverage). Whole turns: scenario/pursuit-one-battle.test.ts.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// A chase, called directly on the engine's modules on the middle of a bot
// world cleared for each case. The catch roll (`pursuitCatchChance`, a property): 70% + 5% a level of the hunter's
// Spy − 5% a level of the quarry's (each counted to 5), 5–100%, his own realm's quarry always met. `advancePursuit`,
// staged: a chase called off (the quarry dead, gone, veiled or Vanished; a veiled friend is still followed); held over
// while an armed hunter has a battle on his hands this phase (a property over a stalled battle, a field battle and
// contested ground; an unarmed hunter rides on; an earlier phase's battle doesn't hold him); closing one province a
// phase for one point of movement, stalling with none, or with no road; at the catch, a mutual pair met once, a missed
// roll, a friend joined, a realm not at war passed, no battle on a quarry who fought a stalled or an ordinary battle this phase or on contested
// ground, the chase battle that takes the province (R-083) or leaves it contested with its garrison, the quarry's
// companions pinned with him; an unarmed hunter turned away by the sentries, slipping through them, or refused by a
// king. The balance matrix never runs a rendezvous, a quarry not at war, the chase battle, a closing step with no road
// or no points, or the sentries. Of 56 faults planted in the chase's files, 55 turn this file, the next or
// `encounter-seventy` red; the 56th, dropping the catch roll's 5% floor, can't be seen: a Spy counts to 5, so the
// chance never falls below 45%
// R-544: a hunter the sentries turned away tries again in a later phase of the turn only with a new Encounter order.
// R-543: two kings who both lead companies fight a battle; two who lead none, a duel.
// R-119: a quarry of another realm whose Invisibility holds is beyond catching (a line naming no one);
// a realm that watches him by Clairvoyance, or his own, still follows.
// Each line of the chase that no matrix game reaches, on its value (every die pinned): the chase battle's defenders the
// quarry's and his companions' hosts, the losses taken off each side, the beaten routing together, a quarry slain in
// the duel before it staying where he fell, ground held by neutral defenders, a leaderless host or hulls left ashore
// (the line naming them), an Evil hunter's plunder; the pickets counted without a spectral double, a hunter with no
// plan fighting with his sword, a neutral who escapes the end living on at 1 HP, and a realm listed once among a
// province's visitors.
import '../lib/the-whole-engine.ts';
import fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import {
  allText,
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  points,
  quietEngineLog,
  withDice,
  type Board,
  type Character,
  type TurnContext,
  firstDie,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { timeLimitForPropertyRuns } from '../lib/time-limits.ts';

// fast-check's run count (tests/setup/fast-check.ts): 100, or 1,000 under KC_FULL. Each property's time limit is 50
// ms an input, so npm test's 100 keep Vitest's 5 s and KC_FULL's 1,000 get 50 s (tests/lib/time-limits.ts).
const RUNS = fc.readConfigureGlobal().numRuns ?? 100;

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const WORLD = botWorld(engine, 3, { cols: 12, rows: 8 }, { seaPct: 20 });
const PH = 2;
// (the engine's own modules, fresh with it)
const thePursuits = await import('../../src/engine/heroes/pursuits-and-the-catch-roll.ts');
const pursuitCatchChance = thePursuits.pursuitCatchChance as unknown as (
  tc: TurnContext,
  c: Character,
  quarry: Character,
) => number;
const endPursuit = thePursuits.endPursuit as unknown as (c: Character) => void;
const advancePursuit = thePursuits.advancePursuit as unknown as (tc: TurnContext, c: Character, ph: number) => void;

const theOrders =
  await import('../../src/engine/orders/encounter-and-defend-orders-chasing-a-hero-down-and-keeping-watch.ts');
const resolveEncounterCharacterOrder = theOrders.resolveEncounterCharacterOrder as unknown as (
  tc: TurnContext,
  c: Character,
  ph: number,
  target: string,
  prov: Board['X'],
) => void;

const fresh = () => board(engine, WORLD, PH);
/** Sets `c` on the trail of `quarry`, as an Encounter order given in an earlier phase does. */
const chase = (c: Character, quarry: Character) => {
  c._pursuit = { active: true, targetId: quarry.id, setPhase: PH - 1 };
};
/** Every die the engine draws while `body` runs is `die`: 0.999 makes every roll fail (a d100 of 100), 0 succeed. */
const dice = <T>(die: number, body: () => T) => withDice(engine, [die], body);
const BATTLE = /^⚔ \*\*Battle for /m;
/** Runs `body` with the catch roll (the first die) a certain catch, the rest of the dice as they come. */
const caught = <T>(body: () => T) => firstDie(engine, 0, body);

describe('the catch roll (pursuitCatchChance)', () => {
  test(
    '70% + 5% a level of the hunter’s Spy − 5% a level of the quarry’s (each counted to 5), 5–100%; his own realm’s quarry always met',
    timeLimitForPropertyRuns(RUNS, 50),
    () => {
      fc.assert(
        fc.property(
          fc.nat(9),
          fc.nat(9),
          fc.constantFrom<number | null>(0, 1, 1, 2, null),
          (spy, theirSpy, theirRealm) => {
            const b = fresh();
            const c = hero(b, { player: 0, at: b.X, skills: { spy } });
            // creeds that raise no Spy (Guilds, R-399: a Neutral realm's spy counts a level higher)
            b.G.players.forEach((p) => Object.assign(p, { alignment: 'Good' }));
            const q = hero(b, { player: theirRealm, at: b.X, skills: { spy: theirSpy } });
            // a skill counts to 5 (effStat)
            const want =
              theirRealm === 0
                ? 100
                : Math.max(5, Math.min(100, 70 + 5 * Math.min(5, spy) - 5 * Math.min(5, theirSpy)));
            expect(pursuitCatchChance(b.tc, c, q)).toBe(want);
          },
        ),
      );
    },
  );
});

describe('a chase called off', () => {
  test('no chase, or one already over: nothing happens', () => {
    const b = fresh();
    const c = hero(b, { player: 0, at: b.X, troops: 1 });
    const q = hero(b, { player: 1, at: must(b.ring1[0], 'a neighbour') });
    advancePursuit(b.tc, c, PH);
    chase(c, q);
    endPursuit(c);
    advancePursuit(b.tc, c, PH);
    expect([c.location, b.lines()]).toEqual([b.X.id, []]);
  });

  const ends = (stage: (b: Board, q: Character) => void, said: RegExp, realm = 1) => {
    const b = fresh();
    const c = hero(b, { player: 0, at: b.X, troops: 1 });
    const q = hero(b, { player: realm, at: must(b.ring1[0], 'a neighbour'), troops: 1 });
    chase(c, q);
    stage(b, q);
    advancePursuit(b.tc, c, PH);
    return { b, c, q, said: said.test(allText(b)) };
  };
  test('the quarry is dead, or gone from the world: the chase is called off', () => {
    for (const stage of [
      (_b: Board, q: Character) => {
        q.alive = false;
      },
      (b: Board, q: Character) => {
        b.G.characters = b.G.characters.filter((x) => x !== q);
      },
    ]) {
      const r = ends(stage, /quarry is beyond catching now — the chase is called off/);
      expect([r.said, r.c._pursuit?.active, r.c.location]).toEqual([true, false, r.b.X.id]);
    }
  });
  test('a veiled quarry of another realm leaves no trail; one of his own realm is still followed', () => {
    const veil = (b: Board, q: Character) => Object.assign(q, { _veilTurn: b.G.turn, _veilCastPhase: PH });
    const lost = ends(veil, /loses it utterly/);
    expect([lost.said, lost.c._pursuit?.active, lost.c.location]).toEqual([true, false, lost.b.X.id]);
    const friend = ends(veil, /loses it utterly/, 0);
    expect([friend.said, friend.c.location]).toEqual([false, friend.q.location]);
  });
  test('a quarry of another realm whose Invisibility holds is beyond catching, a line that names no one (R-119); a realm that watches him by Clairvoyance, or his own, still follows', () => {
    const invisible = (b: Board, q: Character) => Object.assign(q, { _invisTurn: b.G.turn, armies: [] }); // R-158: it hides only a hero who leads no armies
    const beyond = /quarry is beyond catching now — the chase is called off/;
    const lost = ends(invisible, beyond);
    expect([lost.said, lost.c._pursuit?.active, lost.c.location, allText(lost.b).includes(lost.q.name)]).toEqual([
      true,
      false,
      lost.b.X.id,
      false,
    ]);
    const watched = (b: Board, q: Character) => {
      invisible(b, q);
      must(b.G.players[0], 'realm 0')['_clairCharThisTurn'] = q.id;
    };
    for (const [stage, realm] of [
      [watched, 1],
      [invisible, 0],
    ] as const) {
      const r = dice(0.999, () => ends(stage, beyond, realm));
      expect([r.said, r.c._pursuit?.active, r.c.location]).toEqual([false, realm === 1, r.q.location]);
    }
  });
  test('a quarry who has Vanished this turn melts into the shadows', () => {
    const r = ends((b, q) => Object.assign(q, { _vanishTurn: b.G.turn }), /melts into the shadows and is gone/);
    expect([r.said, r.c._pursuit?.active, r.c.location]).toEqual([true, false, r.b.X.id]);
  });
});

describe('one battle per phase binds a chase under way', () => {
  test(
    'an armed hunter with a battle on his hands this phase holds the chase over; an unarmed one rides on',
    timeLimitForPropertyRuns(RUNS, 50),
    () => {
      const seen = { held: 0, rode: 0 };
      fc.assert(
        fc.property(fc.boolean(), fc.boolean(), fc.boolean(), fc.boolean(), (armed, stalled, field, contested) => {
          const b = fresh();
          const c = hero(b, { player: 0, at: b.X, troops: armed ? 2 : 0 });
          const q = hero(b, { player: 1, at: must(b.ring2[0], 'two provinces away') });
          chase(c, q);
          if (stalled) c._foughtStalledBattlePhase = PH;
          if (field) (b.tc['fieldBattlePhase'] as Record<number, number>)[c.id] = PH;
          if (contested) b.X._battleUnresolved = true;
          dice(0.999, () => {
            advancePursuit(b.tc, c, PH);
          });
          const held = armed && (stalled || field || contested);
          const waited = /has a battle on their hands in .* this season — the chase after .* must wait/.test(
            allText(b),
          );
          expect([waited, c.location === b.X.id, c._pursuit?.active, points(b, c).land]).toEqual(
            held ? [true, true, true, 1] : [false, false, true, 0],
          );
          seen[held ? 'held' : 'rode']++;
        }),
      );
      expect(seen.held).toBeGreaterThan(0);
      expect(seen.rode).toBeGreaterThan(0);
    },
  );
  test('an earlier phase’s battle does not hold him', () => {
    const b = fresh();
    const c = hero(b, { player: 0, at: b.X, troops: 2 });
    const q = hero(b, { player: 1, at: must(b.ring2[0], 'two provinces away') });
    chase(c, q);
    c._foughtStalledBattlePhase = PH - 1;
    (b.tc['fieldBattlePhase'] as Record<number, number>)[c.id] = PH - 1;
    dice(0.999, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect(c.location).not.toBe(b.X.id);
  });
});

describe('closing on the quarry', () => {
  test(
    'one province a phase along the road, for one point of movement; with none left the chase stalls',
    timeLimitForPropertyRuns(RUNS, 50),
    () => {
      fc.assert(
        fc.property(fc.nat(2), fc.nat(17), fc.boolean(), (land, slot, armed) => {
          const b = fresh();
          const c = hero(b, { player: 0, at: b.X, troops: armed ? 1 : 0, land });
          const far = must(b.ring2[slot % b.ring2.length], 'two provinces away');
          const q = hero(b, { player: 1, at: far });
          chase(c, q);
          dice(0.999, () => {
            advancePursuit(b.tc, c, PH);
          });
          const text = allText(b);
          const step = must(b.G.world.provinces[c.location], 'where he is');
          const got = {
            at:
              c.location === b.X.id
                ? 'stayed'
                : b.ring1.includes(step) && b.nbrs(step).includes(far)
                  ? 'closer'
                  : 'astray',
            land: points(b, c).land,
            active: c._pursuit?.active,
            listed: [step.characters.includes(c.id), c.location === b.X.id || !b.X.characters.includes(c.id)],
            seen: step.visitedBy?.includes(0) ?? false,
            said: land
              ? text.includes(`${c.name} presses on into ${step.name}, hard on the trail of ${q.name}.`)
              : /can drive their horses no further this year — the chase after .* stalls/.test(text),
          };
          expect(got).toEqual(
            land
              ? { at: 'closer', land: land - 1, active: true, listed: [true, true], seen: true, said: true }
              : { at: 'stayed', land: 0, active: false, listed: [true, true], seen: false, said: true },
          );
        }),
      );
    },
  );
  test('no road brings him closer: the trail goes cold', () => {
    const b = fresh();
    const c = hero(b, { player: 0, at: b.X, troops: 1 });
    const q = hero(b, { player: 1, at: must(b.ring2[0], 'two provinces away') });
    b.ring1.forEach((p) => {
      p.terrain = 'sea';
    });
    chase(c, q);
    dice(0.999, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect([c.location, c._pursuit?.active]).toEqual([b.X.id, false]);
    expect(allText(b)).toMatch(/can find no road that brings them closer to .* — the trail goes cold/);
  });
  test("R-250: a chaser leading companies is turned back at a neutral realm's border, and where a neutral realm's host stands; alone he rides on", () => {
    for (const [what, armed, turnedBack] of [
      ['a host', 1, true],
      ['a border', 1, true],
      ['a host', 0, false],
    ] as const) {
      const b = fresh();
      b.G.relations['0-2'] = 'neutral';
      const c = hero(b, { player: 0, at: b.X, troops: armed });
      const A = must(b.ring1[0], 'a neighbour');
      if (what === 'a host') hero(b, { player: 2, at: A, troops: 2 });
      else b.own(A, 2);
      const q = hero(b, { player: 1, at: A });
      chase(c, q);
      dice(0.999, () => {
        advancePursuit(b.tc, c, PH);
      });
      const said =
        what === 'a host'
          ? `${c.name}'s column is turned back at the edge of ${A.name}`
          : `${c.name}'s column is turned back at the border of ${A.name}`;
      // turned back: the chase ends and no move is spent
      expect([what, armed, c.location, allText(b).includes(said), turnedBack ? c._pursuit?.active : false]).toEqual([
        what,
        armed,
        turnedBack ? b.X.id : A.id,
        turnedBack,
        false,
      ]);
      expect(points(b, c).land).toBe(turnedBack ? 1 : 0);
    }
  });
  test('reaching the quarry’s province, he finds him there and rolls to run him down', () => {
    const b = fresh();
    const c = hero(b, { player: 0, at: b.X, troops: 1 });
    const A = must(b.ring1[0], 'a neighbour');
    const q = hero(b, { player: 1, at: A });
    chase(c, q);
    dice(0.999, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect(c.location).toBe(A.id);
    expect(allText(b)).toContain(`${c.name} rides into ${A.name} and finds ${q.name} there.`);
    expect(allText(b)).toMatch(/📊 Pursuit — /);
  });
});

describe('the catch', () => {
  /** Hunter and quarry in X; the quarry of `realm`, each leading `troops` companies (the hunter's Elite). */
  const together = (realm: number | null, mine: number, theirs: number) => {
    const b = fresh();
    b.own(b.X, realm === 0 ? 0 : 1);
    const c = hero(b, {
      player: 0,
      at: b.X,
      troops: mine,
      quality: 'Elite',
      skills: { spy: 9, melee: 2, tactical: 2 },
    });
    const q = hero(b, { player: realm, at: b.X, troops: theirs, quality: 'Green', skills: { spy: 0, melee: 1 } });
    chase(c, q);
    return { b, c, q };
  };
  test('a mutual pair, each after the other, meets once: the second chase ends with no roll', () => {
    const { b, c, q } = together(1, 1, 1);
    q._encounteredThisPhase = c.id;
    advancePursuit(b.tc, c, PH);
    expect([c._pursuit?.active, b.lines()]).toEqual([false, []]);
  });
  test('a missed roll: the quarry slips away and the chase stays live', () => {
    const { b, c } = together(1, 1, 1);
    c.skills['spy'] = 0;
    dice(0.999, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect(allText(b)).toMatch(/slips away through the country around .* keeps the trail but cannot close/);
    expect([c._pursuit?.active, allText(b).includes('Battle for')]).toEqual([true, false]);
  });
  test('a quarry of his own realm: the two columns join company', () => {
    const { b, c, q } = together(0, 1, 1);
    advancePursuit(b.tc, c, PH);
    expect(allText(b)).toContain(
      `${c.name} catches up with ${q.name} in ${b.X.name} and the two columns join company.`,
    );
    expect([c._pursuit?.active, BATTLE.test(allText(b))]).toEqual([false, false]);
  });
  test('a quarry whose realm is not at war with his: they pass without bloodshed', () => {
    for (const [mine, theirs] of [
      [0, 2],
      [1, 2],
    ] as const) {
      const b = fresh();
      const c = hero(b, { player: mine, at: b.X, troops: 1, skills: { spy: 9 } });
      const q = hero(b, { player: theirs, at: b.X, troops: 1 });
      chase(c, q);
      dice(0.5, () => {
        advancePursuit(b.tc, c, PH);
      });
      expect(allText(b)).toMatch(/is not at war with .* — the two columns pass without bloodshed/);
      expect([c._pursuit?.active, BATTLE.test(allText(b))]).toEqual([false, false]);
    }
  });
  test('two columns: no battle on a quarry who has fought a stalled or chase battle this phase', () => {
    const { b, c, q } = together(1, 3, 1);
    q._foughtStalledBattlePhase = PH;
    dice(0.5, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect(allText(b)).toMatch(/but the ground is already a battlefield this season — the reckoning must wait/);
    expect([c._pursuit?.active, BATTLE.test(allText(b))]).toEqual([true, false]);
  });
  // The fix (inside R-083, "one battle per phase binds a chase"): the quarry's ordinary battle of this phase counts
  // too, as the hunter's does; one of an earlier phase doesn't.
  test('two columns: no battle on a quarry who has fought an ordinary battle this phase; an earlier phase’s holds no one', () => {
    const { b, c, q } = together(1, 3, 1);
    (b.tc['fieldBattlePhase'] as Record<number, number>)[q.id] = PH;
    dice(0.5, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect(allText(b)).toMatch(/but the ground is already a battlefield this season — the reckoning must wait/);
    expect([c._pursuit?.active, BATTLE.test(allText(b))]).toEqual([true, false]);

    const earlier = together(1, 12, 1);
    (earlier.b.tc['fieldBattlePhase'] as Record<number, number>)[earlier.q.id] = PH - 1;
    caught(() => {
      advancePursuit(earlier.b.tc, earlier.c, PH);
    });
    expect(BATTLE.test(allText(earlier.b))).toBe(true);
  });
  test('two columns: riding into a province whose battle is still being fought, he waits there', () => {
    const b = fresh();
    b.own(b.X, 1);
    const A = must(b.ring1[0], 'a neighbour');
    const c = hero(b, { player: 0, at: A, troops: 3, skills: { spy: 9 } });
    const q = hero(b, { player: 1, at: b.X, troops: 1 });
    chase(c, q);
    b.X._battleUnresolved = true;
    dice(0.5, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect(c.location).toBe(b.X.id);
    expect(allText(b)).toMatch(/but the ground is already a battlefield this season — the reckoning must wait/);
    expect([c._pursuit?.active, BATTLE.test(allText(b))]).toEqual([true, false]);
  });
  test('the chase battle: the hunter runs the quarry to ground; won, with nothing hostile left, it takes the province (R-083)', () => {
    const { b, c, q } = together(1, 12, 1);
    b.own(must(b.ring1[0], 'a neighbour'), 1); // the beaten quarry falls back there and leaves the ground
    caught(() => {
      advancePursuit(b.tc, c, PH);
    });
    const text = allText(b);
    expect(text).toContain(`⚔ ${c.name} runs ${q.name} to ground in ${b.X.name} and forces battle!`);
    expect(BATTLE.test(text)).toBe(true);
    expect([c._foughtStalledBattlePhase, q._foughtStalledBattlePhase, b.X._hadBattleThisTurn]).toEqual([PH, PH, true]);
    expect([c._pursuit?.active, c._encounteredThisPhase, q._encounteredThisPhase]).toEqual([false, q.id, c.id]);
    expect(text).toContain(`${c.name}'s forces defeat`);
    expect([b.X.owner, b.G.players[0]?.provinces.includes(b.X.id), b.G.players[1]?.provinces.includes(b.X.id)]).toEqual(
      [0, true, false],
    );
    expect(text).toMatch(new RegExp(`${c.name} claims ${b.X.name} for `));
    expect(c.armies.length).toBeGreaterThan(0);
  });
  test('R-543: a king who catches a king fights a battle where both lead companies, and a duel where neither does', () => {
    const met = (troops: number) => {
      const b = fresh();
      const c = hero(b, { player: 0, at: b.X, troops, king: true, skills: { spy: 9, melee: 3 } });
      const q = hero(b, { player: 1, at: b.X, troops, king: true, skills: { spy: 0, melee: 3 } });
      chase(c, q);
      caught(() => {
        advancePursuit(b.tc, c, PH);
      });
      const text = allText(b);
      return {
        forcesBattle: text.includes(`⚔ ${c.name} runs ${q.name} to ground in ${b.X.name} and forces battle!`),
        battle: BATTLE.test(text),
        duel: text.includes('finally corners'),
      };
    };
    expect(met(4), 'both lead four companies').toEqual({ forcesBattle: true, battle: true, duel: false });
    expect(met(0), 'neither leads any').toEqual({ forcesBattle: false, battle: false, duel: true });
  });
  test('the chase battle won, but the province’s own garrison still holds it: it stays contested', () => {
    const { b, c } = together(1, 12, 1);
    b.own(must(b.ring1[0], 'a neighbour'), 1); // somewhere for the beaten quarry to fall back to
    b.X.garrisonArmies = [{ type: 'Shieldwall Levies', quality: 'Green', race: 'Human', unitName: 'the Gate Watch' }];
    caught(() => {
      advancePursuit(b.tc, c, PH);
    });
    expect(allText(b)).toContain(`${c.name}'s forces defeat`);
    expect(allText(b)).toMatch(/but its garrison still holds the province — the fight for it resumes next season/);
    expect([b.X.owner, b.X._battleUnresolved]).toEqual([1, true]);
  });
  test('the quarry’s companions in the province stand with him, and their battle for the phase is spent too', () => {
    const { b, c, q } = together(1, 12, 1);
    const friend = hero(b, { player: 1, at: b.X, troops: 1, quality: 'Green' });
    caught(() => {
      advancePursuit(b.tc, c, PH);
    });
    expect(friend._foughtStalledBattlePhase).toBe(PH);
    expect(q._foughtStalledBattlePhase).toBe(PH);
  });
  test.each([
    ['a stalled or chase battle', (_b: Board, friend: Character) => (friend._foughtStalledBattlePhase = PH)],
    [
      'an ordinary battle',
      (b: Board, friend: Character) => ((b.tc['fieldBattlePhase'] as Record<number, number>)[friend.id] = PH),
    ],
  ])(
    'R-547: a companion who has fought %s this phase stands aside with his host; one of an earlier phase stands with the quarry',
    (_, hasFought) => {
      const { b, c } = together(1, 12, 1);
      const tired = hero(b, { player: 1, at: b.X, troops: 1, quality: 'Green' });
      hasFought(b, tired);
      const rested = hero(b, { player: 1, at: b.X, troops: 1, quality: 'Green' });
      rested._foughtStalledBattlePhase = PH - 1;
      (b.tc['fieldBattlePhase'] as Record<number, number>)[rested.id] = PH - 1;
      const hisHost = structuredClone(tired.armies);
      caught(() => {
        advancePursuit(b.tc, c, PH);
      });
      expect(BATTLE.test(allText(b))).toBe(true);
      expect([tired.armies, tired.location, tired['_retreatedThisTurn']]).toEqual([hisHost, b.X.id, undefined]);
      expect(rested._foughtStalledBattlePhase).toBe(PH);
    },
  );
});

describe('an unarmed hunter and an armed quarry', () => {
  const stage = (king = false, mutual = false) => {
    const b = fresh();
    const c = hero(b, { player: 0, at: b.X, troops: 0, skills: { spy: 9, melee: 3 } });
    const q = hero(b, { player: 1, at: b.X, troops: king ? 0 : 3, king, skills: { spy: 0, melee: 1, tactical: 0 } });
    chase(c, q);
    if (mutual) b.G.turnOrders[q.id] = [null, null, { action: 'encounter', target: String(c.id) }, null, null];
    return { b, c, q };
  };
  test('the sentries turn him away: the chase ends and the quarry’s realm is told who came', () => {
    const { b, c, q } = stage();
    withDice(engine, [0, 0.999], () => {
      advancePursuit(b.tc, c, PH);
    });
    const text = allText(b);
    expect(text).toMatch(/📊 Breaking ranks — /);
    expect(text).toMatch(/the challenger is turned away from the lines before reaching the commander/);
    expect(c._pursuit?.active).toBe(false);
    expect(b.lines().some((l) => (l.targets ?? []).includes(1) && l.text.includes(`came for ${q.name}`))).toBe(true);
    expect(text).not.toMatch(/finally corners/);
  });
  test('R-544: turned away, he may try the same duel again in a later phase of the turn with a new Encounter order', () => {
    const { b, c, q } = stage();
    withDice(engine, [0, 0.999], () => {
      advancePursuit(b.tc, c, PH);
    });
    expect([c._pursuit?.active, allText(b).includes('finally corners')], 'turned away').toEqual([false, false]);
    dice(0, () => {
      advancePursuit(b.tc, c, PH + 1);
    });
    expect(allText(b), 'with no new order, he makes no second try').not.toContain('finally corners');
    dice(0, () => {
      resolveEncounterCharacterOrder(b.tc, c, PH + 1, String(q.id), b.X);
    });
    expect(allText(b), 'a new order: a second roll, and the duel').toContain('finally corners');
  });
  test.each([
    ['the hunter', 0],
    ['the quarry', 1],
  ] as const)(
    'R-548: %s has fought a personal combat this phase: no second one, and the chase goes on the next phase',
    (_, who) => {
      const s = stage();
      const { b, c, q } = s;
      const fighter = [c, q][who];
      must(fighter, 'the fighter')['_foughtAPersonalCombatThisPhase'] = true;
      dice(0, () => {
        advancePursuit(b.tc, c, PH);
      });
      expect(allText(b)).toContain(
        `${c.name} closes on ${q.name} in ${b.X.name}, but ${must(fighter, 'the fighter').name} has already fought a personal combat this season — the chase goes on next season.`,
      );
      expect([allText(b).includes('Breaking ranks'), allText(b).includes('finally corners')]).toEqual([false, false]);
      expect(c._pursuit?.active).toBe(true);
      // the next phase's start wipes the mark
      delete must(fighter, 'the fighter')['_foughtAPersonalCombatThisPhase'];
      dice(0, () => {
        advancePursuit(b.tc, c, PH + 1);
      });
      expect(allText(b)).toContain('finally corners');
      expect([c['_foughtAPersonalCombatThisPhase'], q['_foughtAPersonalCombatThisPhase']]).toEqual([true, true]);
    },
  );
  test('he slips through the picket lines and the two meet in a duel', () => {
    const { b, c } = stage();
    dice(0, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect(allText(b)).toMatch(/slips through the picket lines of .* column/);
    expect(allText(b)).toMatch(/finally corners/);
    expect(c._pursuit?.active).toBe(false);
  });
  test('a king does not answer a commoner’s challenge, unless he set out after the same man himself', () => {
    const refused = stage(true);
    dice(0, () => {
      advancePursuit(refused.b.tc, refused.c, PH);
    });
    expect(allText(refused.b)).toMatch(/a crowned head does not stoop to answer every challenge — the King rides on/);
    expect(allText(refused.b)).not.toMatch(/finally corners/);
    const met = stage(true, true);
    dice(0, () => {
      advancePursuit(met.b.tc, met.c, PH);
    });
    expect(allText(met.b)).toMatch(/finally corners/);
    expect([refused.c._pursuit?.active, met.c._pursuit?.active]).toEqual([false, false]);
  });
});

// ── The lines of the chase no game of the balance matrix reaches, each on its value ──
describe('the chase battle: the hosts, their losses, the rout and the ground (P1-10b34)', () => {
  /** Hunter (realm 0, Divine Dwarves, `mine` companies of `quality`) and quarry (realm `realm`, `theirs` Green ones) in
   *  X, which realm 1 (Pagan Orcs) holds, on the trail. The seed deals what the battle reads of the realms (a host of
   *  its realm's race is the stronger; a realm defends its seat the harder) and of X (who has explored it), so they are
   *  staged: the realms as the default seed deals them, and X unexplored. */
  const together = (realm: number | null, mine: number, theirs: number, quality = 'Elite') => {
    const b = fresh();
    b.own(b.X, 1);
    Object.assign(must(b.G.players[0], 'realm 0'), { alignment: 'Divine', race: 'Dwarven', homeProvinceId: 12 });
    Object.assign(must(b.G.players[1], 'realm 1'), { alignment: 'Pagan', race: 'Orcish', homeProvinceId: 72 });
    Object.assign(must(b.G.players[2], 'realm 2'), { homeProvinceId: 18 });
    Object.assign(b.X, { explored: 0, visitedBy: [] });
    delete b.X['exploredBy'];
    const c = hero(b, { player: 0, at: b.X, troops: mine, quality, skills: { spy: 9, melee: 2, tactical: 2 } });
    const q = hero(b, { player: realm, at: b.X, troops: theirs, quality: 'Green', skills: { spy: 0, melee: 1 } });
    chase(c, q);
    return { b, c, q };
  };
  /** Each line's fact, in the order told. */
  const facts = (b: Board) => b.tc.turnLog.map((l) => l['fact'] as Record<string, unknown>);
  /** Each line's kind, in the order told. */
  const kinds = (b: Board) => facts(b).map((f) => f['kind']);
  /** The province next to X that realm 1 holds, where a beaten host of it falls back. */
  const aFallBack = (b: Board) => {
    const back = must(b.ring1[0], 'a neighbour');
    b.own(back, 1);
    return back;
  };

  test("the defenders' host is the quarry's and his companions': theirs are the losses, and they rout together", () => {
    const { b, c, q } = together(1, 12, 1);
    const back = aFallBack(b);
    const friend = hero(b, { player: 1, at: b.X, troops: 1, quality: 'Green' });
    const bystander = hero(b, { player: 1, at: back, troops: 0 });
    dice(0.5, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect(allText(b)).toContain(`${c.name}'s forces defeat ${q.name}.`);
    expect({
      armies: [c.armies.length, q.armies.length, friend.armies.length],
      where: [q.location, friend.location],
      inX: b.X.characters,
      inBack: back.characters,
    }).toEqual({
      armies: [12, 0, 0],
      where: [back.id, back.id],
      inX: [c.id],
      inBack: [bystander.id, q.id, friend.id],
    });
  });

  test("both hosts cut down: each side's fallen companies are taken off, and the hunter, left standing, claims the ground", () => {
    const { b, c, q } = together(1, 12, 1);
    dice(0, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect([
      facts(b).find((f) => f['kind'] === "the onlookers' summary of a battle")?.['won'],
      c.armies.length,
      q.armies.length,
      b.X.owner,
    ]).toEqual([true, 0, 0, 0]);
  });

  test("won, but the quarry's trapped host still stands: the ground is contested, not claimed", () => {
    const { b, c, q } = together(1, 4, 5, 'Green');
    dice(0.6, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect([
      facts(b).find((f) => f['kind'] === "the onlookers' summary of a battle")?.['won'],
      c.armies.length,
      q.armies.length,
      b.X._battleUnresolved,
      b.X.owner,
      kinds(b).includes('a chaser claims the province for his realm'),
    ]).toEqual([true, 4, 5, true, 1, false]);
  });

  test("won, with a neutral quarry's trapped host still standing on unowned ground: contested, not claimed", () => {
    const { b, c, q } = together(null, 4, 5, 'Green');
    b.own(b.X, null);
    dice(0.6, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect([
      facts(b).find((f) => f['kind'] === "the onlookers' summary of a battle")?.['won'],
      q.armies.length,
      b.X._battleUnresolved,
      b.X.owner,
      kinds(b).includes('a chaser claims the province for his realm'),
    ]).toEqual([true, 5, true, null, false]);
  });

  test('a quarry slain in the duel before the battle stays where he fell', () => {
    const { b, c, q } = together(1, 12, 1);
    aFallBack(b);
    Object.assign(q, { hp: 6, maxHp: 6, temper: 'Reckless', skills: { melee: 0 } });
    c.skills['melee'] = 9;
    q['encounterPlan'] = { tactics: ['ME'], notes: '', duelStance: 'accept' };
    c['encounterPlan'] = { tactics: ['ME'], notes: '', duelStance: 'challenge' };
    dice(0, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect([q.alive, q.location, kinds(b).includes("the duel's loser is slain")]).toEqual([false, b.X.id, true]);
  });

  test("unowned ground its neutral defenders hold isn't claimed; with none, it is", () => {
    const claimed = (withNeutrals: boolean) => {
      const { b, c } = together(1, 12, 1);
      b.own(b.X, null);
      aFallBack(b);
      if (withNeutrals)
        b.X.neutralDefenders = [
          { type: 'Shieldwall Levies', quality: 'Green', race: 'Human', unitName: 'the Old Watch' },
        ];
      dice(0, () => {
        advancePursuit(b.tc, c, PH);
      });
      return [b.X.owner, kinds(b).includes('a chaser claims the province for his realm')];
    };
    expect([claimed(true), claimed(false)]).toEqual([
      [null, false],
      [0, true],
    ]);
  });

  test("a leaderless host of the quarry's realm with units left holds the ground; one with none doesn't", () => {
    const held = (units: number) => {
      const { b, c } = together(1, 12, 1);
      aFallBack(b);
      Object.assign(hero(b, { player: 1, at: b.X, troops: units }), { alive: false, _leaderlessHost: true });
      dice(0, () => {
        advancePursuit(b.tc, c, PH);
      });
      return [b.X.owner, b.X._battleUnresolved ?? null, kinds(b).at(-1)];
    };
    expect([held(1), held(0)]).toEqual([
      [1, true, 'a chaser carries the field but the province is still held'],
      [0, null, 'a chaser claims the province for his realm'],
    ]);
  });

  test("hulls left ashore hold the province: the line names them, whose they are and the hunter's realm", () => {
    const { b, c } = together(1, 12, 1);
    aFallBack(b);
    b.X.garrisonArmies = [
      { type: 'Galleon Fleet', quality: 'Green', race: 'Human', unitName: 'the Grey Hulls', _navalHold: 1 },
    ];
    dice(0, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect([b.X.owner, b.X._battleUnresolved, facts(b).slice(-2)]).toEqual([
      1,
      true,
      [
        {
          kind: 'a chaser carries the field but the province is still held',
          heroName: c.name,
          provinceName: b.X.name,
          onlyItsGarrisonHolds: false,
        },
        {
          kind: 'hulls left ashore still hold a province against its claimant',
          holdersRealmName: b.G.players[1]?.name,
          units: [{ unitName: 'the Grey Hulls', type: 'Galleon Fleet', quality: 'Green' }],
          provinceName: b.X.name,
          claimantName: b.G.players[0]?.name,
        },
      ],
    ]);
  });

  test("an Evil hunter's claim takes no plunder: the conquest doctrine went in B-09f", () => {
    const { b, c } = together(1, 12, 1);
    aFallBack(b);
    const realm0 = must(b.G.players[0], 'realm 0');
    Object.assign(realm0, { alignment: 'Evil', discoveries: [] });
    b.X['tax'] = 2; // half of it was plundered before B-09f
    const gold = Number(realm0['gold']);
    dice(0, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect([b.X.owner, Number(realm0['gold']) - gold]).toEqual([0, 0]);
    expect(kinds(b)).not.toContain("an Evil conqueror's forces plunder a province");
  });
});

describe('an unarmed hunter: the pickets counted, a hunter with no plan, a neutral who escapes the end (P1-10b34)', () => {
  test("a spectral double in the quarry's camp isn't counted among its companies", () => {
    const b = fresh();
    const c = hero(b, { player: 0, at: b.X, troops: 0, skills: { spy: 9, melee: 3 } });
    const q = hero(b, { player: 1, at: b.X, troops: 3, skills: { spy: 0, melee: 1, tactical: 0 } });
    must(q.armies[0], 'his first company')['_phantom'] = true;
    chase(c, q);
    dice(0, () => {
      advancePursuit(b.tc, c, PH);
    });
    const roll = b.tc.turnLog
      .map((l) => l['fact'] as Record<string, unknown>)
      .find((f) => f['kind'] === "a lone challenger rolls to break the ranks of his quarry's camp");
    expect(roll?.['unitCount']).toBe(2);
  });

  test('a hunter with no plan of his own fights with his sword (Melee)', () => {
    const b = fresh();
    const c = hero(b, { player: 0, at: b.X, troops: 0, skills: { spy: 9, melee: 3 } });
    const q = hero(b, { player: 1, at: b.X, troops: 0, skills: { spy: 0, melee: 1 } });
    chase(c, q);
    dice(0, () => {
      advancePursuit(b.tc, c, PH);
    });
    const kinds = b.tc.turnLog.map((l) => (l['fact'] as { kind: string }).kind);
    expect([c['encounterPlan'], kinds.slice(2, 7)]).toEqual([
      undefined,
      [
        'the attacker meets the defender in a personal encounter',
        'one fighter has the initiative',
        'a fighter advances and the combatants close',
        'a fighter advances and the combatants close',
        'a fighter attacks with a roll to hit',
      ],
    ]);
  });

  test('a neutral quarry who escapes the end, beaten, lives on at 1 HP', () => {
    const b = fresh();
    const c = hero(b, { player: 0, at: b.X, troops: 0, skills: { spy: 9, melee: 9 } });
    const q = hero(b, { player: null, at: b.X, troops: 0, hp: 1, skills: { spy: 0, melee: 0 } });
    q['_unkillable'] = true;
    chase(c, q);
    dice(0, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect([q.hp, q.alive, b.tc.turnLog.map((l) => (l['fact'] as { kind: string }).kind).at(-1)]).toEqual([
      1,
      true,
      'the wanderer slips a killing blow',
    ]);
  });

  test("closing on the quarry, a realm already among the province's visitors is listed once", () => {
    const b = fresh();
    b.own(b.X, 1);
    const A = must(b.ring1[0], 'a neighbour');
    const c = hero(b, { player: 0, at: A, troops: 0, skills: { spy: 9 } });
    const q = hero(b, { player: 1, at: b.X, troops: 0 });
    chase(c, q);
    b.X.visitedBy = [0];
    dice(0.999, () => {
      advancePursuit(b.tc, c, PH);
    });
    expect([c.location, b.X.visitedBy]).toEqual([b.X.id, [0]]);
  });
});
