// The research and practice orders' own functions (src/engine/orders/, a family of processOrder's), called directly
// on the engine's modules on the middle of a bot world
// (lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts). First the cases
// scenario/research-and-practice-orders-in-a-whole-turn.test.ts plays through a whole turn
// (lib/research-and-practice-order-cases.ts), here one phase at a time, with the skills of the start of each phase
// noted as the turn notes them; then what the dice decide, with the rolls fixed (`rolls`: the d100s in turn, every
// other die high), and what the balance matrix never reaches: a named field of Research (the bots study "any"), an
// unlooked-for find and its bounds, the Loreseeker, a chance past a hundred, Research Breakthrough (no bot gives it),
// the drills' dice and what they skip, the Colossus and the Iron Heart Talisman; and properties of each order.
// Level 1: one function, called with what processOrder hands it.
// Here too, the rolls fixed: the five Research orders of research-persevere.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// The four functions (`resolveResearchOrder`, `resolvePracticeSkillOrder`, `resolveRestOrder`,
// `resolveResearchBreakthroughOrder`), called directly on the engine's modules on the same cases one phase at
// a time (the skills of each phase's start noted as the turn notes them), then on what the dice decide, with the rolls
// fixed (`rolls`: the
// d100s in turn), and what the balance matrix never reaches: a named field, the unlooked-for find (first, instead of
// the ordinary roll; a fifth of the chance, at most ten, and one for a cursed Sage 1 with no ordinary chance (R-553); 5g at Sage 6, a point of tax at Sage 8), the choice's two
// (never the same, never hidden), the tax's limits, a roll exactly at the chance, the Loreseeker, a chance capped at a
// hundred, the five Research orders of `research-persevere`, Perseverance of this turn only; Practice's
// boundary, Perseverance, the turn's tally and the phase closed by a rise, a comrade who rose earlier in the phase
// still a peer, "Practice Skill" written either way, the drills' dice (Human folk doubled, the dead never drilled,
// Naval for fleets, the new level); the Colossus and the Iron Heart Talisman; the Breakthrough's dice; lines no
// matrix game reaches: the field's last discovery's point of tax, a Human wanderer no quick learner, a
// wanderer's Rest with no realm's blessing; a Divine realm's Rest heals as any other's. Properties: a practice
// raises a skill by one at most, never past 5, certainly beside a better comrade; a Rest never takes HP away or heals
// past the maximum; a Breakthrough makes one discovery of the realm's table, never one it knew. Planted faults: in the
// PR that made the functions
import fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  recordExperienceRolls,
  withCaseDice,
  withDice,
  withThesePercentileRollsInTurn,
  type Board,
  type Character,
  type HeroSpec,
  type Line,
  type Order,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { companies, plainRealms } from '../lib/recruit-hire-and-realm-works-order-cases.ts';
import {
  HIDDEN_FIELDS,
  RESEARCH_AND_PRACTICE_ORDER_CASES,
  discoveries,
  eligible,
  knows,
  knowsHidden,
  stageCase,
  type ResearchAndPracticeOrderCase,
} from '../lib/research-and-practice-order-cases.ts';
import { compactDeclaration } from '../lib/source.ts';
import { timeLimitForPropertyRuns } from '../lib/time-limits.ts';

// fast-check's run count (tests/setup/fast-check.ts): 100, or 1,000 under KC_FULL. Each property's time limit is 50
// ms an input, so npm test's 100 keep Vitest's 5 s and KC_FULL's 1,000 get 50 s (tests/lib/time-limits.ts).
const RUNS = fc.readConfigureGlobal().numRuns ?? 100;

const DISPATCH = 'engine/orders/order-dispatch-the-checks-before-a-hero-order-and-the-switch.ts';
const REGISTRY = 'engine/orders/the-registry-of-the-hero-orders-each-kinds-resolver-keyed-by-its-row.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
type Fn = (...a: unknown[]) => unknown;
// (the engine's own modules, fresh with it; each function and table named, so knip sees which exports are read)
const theResearchAndPracticeOrders =
  await import('../../src/engine/orders/research-and-practice-orders-discoveries-skill-drills-and-rest.ts');
const { provOf: theProvinceOf } = await import('../../src/engine/world/map-helpers.ts');
const { SKILLGAIN_COMMON, SKILLGAIN_STD } =
  await import('../../src/engine/heroes/experience-skill-rises-and-earned-hp.ts');
const { ALL_MAGIC_ITEMS_P, KC_UNIT_CLASS } = await import('../../src/content/kingdoms-call-data.ts');
const theFunctions: Record<string, unknown> = {
  provOf: theProvinceOf,
  resolvePracticeSkillOrder: theResearchAndPracticeOrders.resolvePracticeSkillOrder,
  resolveResearchBreakthroughOrder: theResearchAndPracticeOrders.resolveResearchBreakthroughOrder,
  resolveResearchOrder: theResearchAndPracticeOrders.resolveResearchOrder,
  resolveRestOrder: theResearchAndPracticeOrders.resolveRestOrder,
};
const fn = (name: string) => must(theFunctions[name], name) as Fn;
const provOf = fn('provOf');

/** The skills every hero has at the start of phase `ph`, as the turn notes them before the phase's orders. */
const startPhase = (b: Board, ph: number) => {
  const G = b.G as unknown as Record<string, unknown>;
  G['_phaseSkillSnapshot'] = Object.fromEntries(b.G.characters.map((c) => [c.id, { ...c.skills }]));
  b.tc._currentPhase = ph;
};
/** One order, as processOrder hands it over in phase `ph`: each function takes the context, then the values it reads
 *  of processOrder's (the hero, the phase, the target, his province, his realm), in that order. */
const play = (b: Board, c: Character, o: Order, ph = 0) => {
  b.tc._currentPhase = ph;
  b.tc._logCtx = { charId: c.id, phase: ph };
  const prov = provOf(b.tc, c);
  const player = b.G.players[must(c.player, 'a realm')];
  const { action, target } = o;
  const call: Record<string, () => unknown> = {
    research: () => fn('resolveResearchOrder')(b.tc, c, ph, target, player),
    practice: () => fn('resolvePracticeSkillOrder')(b.tc, c, ph, target),
    rest: () => fn('resolveRestOrder')(b.tc, c, prov),
    research_breakthrough: () => fn('resolveResearchBreakthroughOrder')(b.tc, c),
  };
  must(call[action], 'the order ' + action)();
  b.tc._logCtx = { charId: null, phase: null };
};
/** Runs `body` with the engine's d100 rolls given in turn by `d100s` (it throws if they run out), and every other die
 *  from `dice` (by default 0.999: no skill rise from the order, the last of any list picked): the board's
 *  withThesePercentileRollsInTurn (d100 stood in on its module, and pctRoll, which calls it inside that file), with
 *  `dice` pinned inside it. */
function rolls<T>(d100s: number[], body: () => T, dice = [0.999]): T {
  return withThesePercentileRollsInTurn(engine, d100s, () => withDice(engine, dice, body), must(dice[0], 'a die'));
}
const linesOf = (b: Board, c: Character) => b.lines().filter((l: Line) => l.charId === c.id);
const textOf = (b: Board, c: Character) =>
  linesOf(b, c)
    .map((l) => l.text)
    .join('\n');
const fresh = () => {
  const b = board(engine, world, 0);
  plainRealms(b);
  startPhase(b, 0);
  return b;
};
const at = (b: Board, s: Partial<HeroSpec> & { race?: string } = {}) => {
  const { race, ...spec } = s;
  const h = hero(b, { player: 0, at: b.X, ...spec });
  if (race) h['race'] = race;
  return h;
};
const skilled = (skills: Record<string, number>) => ({ melee: 2, tactical: 2, march: 1, spy: 0, ...skills });
const realm = (b: Board, i = 0) => must(b.G.players[i], 'realm ' + String(i));
const o = (action: string, target = ''): Order => ({ action, target, extra: '', desc: '' });
const ids = (b: Board, i = 0) => ((realm(b, i)['discoveries'] as { id: string }[] | undefined) ?? []).map((d) => d.id);
const gold = (b: Board) => realm(b)['gold'] as number;
const chances = (b: Board, c: Character) =>
  linesOf(b, c)
    .filter((l) => l.text.startsWith('📊 Research'))
    .map((l) => Number((/(\d+)% chance/.exec(l.text) ?? [])[1]));
const SKILLGAIN = { std: SKILLGAIN_STD, common: SKILLGAIN_COMMON };
interface Roll {
  id: unknown;
  skill: string;
  base: unknown;
}
// every experience roll, recorded as it starts by the board's recorder (a stand-in for trySkillGain on its module):
// the orders call it from another file
const recording = recordExperienceRolls(engine);
const rollsIn = (body: () => void): Roll[] => recording(body).xp;
const sageRolls = (rs: Roll[]) => rs.filter((r) => r.skill === 'sage').map((r) => r.base);

describe.each(RESEARCH_AND_PRACTICE_ORDER_CASES)('the %s order, called directly: the whole-turn cases', (_, cases) => {
  test.each(cases.filter((c) => !c.wholeTurnOnly).map((c) => [c.name, c] as const))(
    '%s',
    (_name, c: ResearchAndPracticeOrderCase) => {
      const b = board(engine, world, 0);
      const s = stageCase(b, c);
      // the orders as the turn holds them once read: Practice looks there for comrades at the same drill
      b.G.turnOrders = Object.fromEntries(s.orders.map(([h, os]) => [h.id, os]));
      withCaseDice(engine, c.dice, () => {
        for (let ph = 0; ph < 5; ph++) {
          startPhase(b, ph);
          for (const [h, os] of s.orders) play(b, h, must(os[ph], 'an order'), ph);
        }
      });
      const { got, want } = c.check({ world: b.G, lines: linesOf(b, s.hero), all: b.lines(), turn: b.G.turn }, s);
      expect(got).toEqual(want);
    },
  );
});

// ── Research ────────────────────────────────────────────────────────────────────────────────────────────────────
describe('Research, called directly', () => {
  const scholar = (b: Board, sage: number, extra: Partial<HeroSpec> = {}) =>
    at(b, { king: true, skills: skilled({ sage }), ...extra });

  test('an unlooked-for find comes first, from a hidden field, instead of the ordinary roll, and resets Perseverance', () => {
    const b = fresh();
    const h = scholar(b, 5);
    h['_researchFailStreak'] = { turn: b.G.turn, n: 2 };
    const xp = rollsIn(() => {
      rolls([1], () => {
        play(b, h, o('research', 'Military'));
      });
    });
    const found = ids(b);
    const hidden = discoveries(b).filter((d) => HIDDEN_FIELDS.includes(d.category));
    expect({
      found: found.length,
      hidden: hidden.some((d) => d.id === found[0]),
      told: textOf(b, h).includes('💡 An unlooked-for find!'),
      rolled: chances(b, h).length,
      streak: h['_researchFailStreak'],
      xp: sageRolls(xp),
    }).toEqual({
      found: 1,
      hidden: true,
      told: true,
      rolled: 0,
      streak: { turn: b.G.turn, n: 0 },
      xp: [SKILLGAIN.std],
    });
  });

  test('a find wins a Sage 6 5g, and a Sage 8 a point of tax in a province the realm holds', () => {
    const b = fresh();
    b.own(b.X, 0);
    b.X['tax'] = 4;
    const h = scholar(b, 8);
    const before = gold(b);
    rolls([1], () => {
      play(b, h, o('research', 'any'));
    });
    expect({ gold: gold(b) - before, tax: b.X['tax'] }).toEqual({ gold: 5, tax: 5 });
  });

  test('the find’s chance is a fifth of the ordinary one, at least one in a hundred and at most ten', () => {
    const finds = (sage: number, roll: number, set: (b: Board, h: Character) => void = () => undefined) => {
      const b = fresh();
      const h = scholar(b, sage);
      set(b, h);
      rolls([roll, 100], () => {
        play(b, h, o('research', 'any'));
      });
      return ids(b).length;
    };
    const lore = (b: Board, h: Character) => {
      knows(b, (d) => d.id === 'an06');
      (b.G as unknown as Record<string, unknown>)['_minorHolders'] = { loreseeker: { charId: h.id } };
      h['_researchFailStreak'] = { turn: b.G.turn, n: 3 };
    };
    expect({
      sage5: [finds(5, 5), finds(5, 6)],
      sage1: [finds(1, 1), finds(1, 2)],
      // Sage 5, the Loreseeker and Open Archives, after three failures this turn: 34 × 1.2³, 58 in a hundred, so a
      // fifth would be 11
      capped: [finds(5, 10, lore) - 1, finds(5, 11, lore) - 1],
    }).toEqual({ sage5: [1, 0], sage1: [1, 0], capped: [1, 0] });
  });

  test('a Sage 1 hero whom a Curse leaves counting at 0 may research: no ordinary chance, and one in a hundred of a hidden find (R-553)', () => {
    const research = (roll: number) => {
      const b = fresh();
      const h = scholar(b, 1);
      h['_curses'] = { sage: 1 };
      rolls([roll, 1], () => {
        play(b, h, o('research', 'any'));
      });
      return { found: ids(b).length, chances: chances(b, h) };
    };
    expect({ atOne: research(1), atTwo: research(2) }).toEqual({
      atOne: { found: 1, chances: [] },
      atTwo: { found: 0, chances: [0] },
    });
  });

  test('a discovery in a field of several: two to choose between next turn, a Sage 6 wins 5g, a Sage 8 a point of tax', () => {
    const b = fresh();
    knowsHidden(b);
    b.own(b.X, 0);
    b.X['tax'] = 4;
    const h = scholar(b, 8);
    const before = gold(b);
    const xp = rollsIn(() => {
      rolls([100, 1], () => {
        play(b, h, o('research', 'Military'), 2);
      });
    });
    const military = discoveries(b).filter((d) => d.category === 'Military');
    const offered = realm(b)['pendingDiscoveryChoices'] as Record<string, unknown>[];
    expect({
      offered,
      gold: gold(b) - before,
      tax: b.X['tax'],
      streak: h['_researchFailStreak'],
      xp: sageRolls(xp),
    }).toEqual({
      // every die high: the last of the field first, then the one before it
      offered: [
        {
          key: `rc${String(b.G.turn)}_${String(h.id)}_2`,
          turn: b.G.turn,
          charId: h.id,
          charName: h.name,
          category: 'Military',
          options: [military[military.length - 1]?.id, military[military.length - 2]?.id],
        },
      ],
      gold: 5,
      tax: 5,
      streak: { turn: b.G.turn, n: 0 },
      xp: [SKILLGAIN.std],
    });
  });

  test('the two offered are never the same discovery, and never of a hidden field, even for “any”', () => {
    const b = fresh();
    const military = discoveries(b).filter((d) => d.category === 'Military');
    const [first, second] = [must(military[0], 'a discovery'), must(military[1], 'another')];
    const offer = (dice: number[]) => {
      const c = fresh();
      knows(c, (d) => !HIDDEN_FIELDS.includes(d.category) && d.id !== first.id && d.id !== second.id);
      const k = scholar(c, 5);
      rolls(
        [100, 1],
        () => {
          play(c, k, o('research', 'any'));
        },
        dice,
      );
      return (realm(c)['pendingDiscoveryChoices'] as { options: string[] }[])[0]?.options;
    };
    expect([offer([0, 0, 0.999]), offer([0.999, 0.999, 0.999])]).toEqual([
      [first.id, second.id],
      [second.id, first.id],
    ]);
  });

  test('a point of tax only on the realm’s own ground, and never past ten', () => {
    const tax = (own: boolean, was: number) => {
      const b = fresh();
      knowsHidden(b);
      if (own) b.own(b.X, 0);
      b.X['tax'] = was;
      const h = scholar(b, 8);
      rolls([100, 1], () => {
        play(b, h, o('research', 'any'));
      });
      return b.X['tax'];
    };
    expect([tax(true, 10), tax(false, 4)]).toEqual([10, 4]);
  });

  test('the field’s last discovery is made outright; an order of “any” is a choice among every field', () => {
    const b = fresh();
    knowsHidden(b);
    const military = discoveries(b).filter((d) => d.category === 'Military');
    const last = must(military[0], 'a Military discovery');
    knows(b, (d) => d.category === 'Military' && d.id !== last.id);
    const h = scholar(b, 6);
    const before = gold(b);
    rolls([100, 1], () => {
      play(b, h, o('research', 'Military'));
    });
    const any = fresh();
    knowsHidden(any);
    const k = scholar(any, 5);
    rolls([100, 1], () => {
      play(any, k, o('research', 'any'));
    });
    const anyChoice = (realm(any)['pendingDiscoveryChoices'] as { category: string; options: string[] }[])[0];
    expect({
      made: ids(b).includes(last.id),
      gold: gold(b) - before,
      offered: realm(b)['pendingDiscoveryChoices'],
      told: textOf(b, h).includes(`**${last.name}** (Military) discovered — the last discovery this field still holds`),
      anyCategory: anyChoice?.category,
      anyOptions: anyChoice?.options.length,
    }).toEqual({ made: true, gold: 5, offered: undefined, told: true, anyCategory: '', anyOptions: 2 });
  });

  test('the field’s last discovery, by a Sage 8, is a point of tax in a province the realm holds, and none elsewhere', () => {
    const tax = (own: boolean) => {
      const b = fresh();
      knowsHidden(b);
      const military = discoveries(b).filter((d) => d.category === 'Military');
      const last = must(military[0], 'a Military discovery');
      knows(b, (d) => d.category === 'Military' && d.id !== last.id);
      if (own) b.own(b.X, 0);
      b.X['tax'] = 4;
      const h = scholar(b, 8);
      rolls([100, 1], () => {
        play(b, h, o('research', 'Military'));
      });
      return { made: ids(b).includes(last.id), tax: b.X['tax'] };
    };
    expect([tax(true), tax(false)]).toEqual([
      { made: true, tax: 5 },
      { made: true, tax: 4 },
    ]);
  });

  test('a roll at the chance finds; one above it doesn’t', () => {
    const finds = (roll: number) => {
      const b = fresh();
      knowsHidden(b);
      const h = scholar(b, 5);
      rolls([100, roll], () => {
        play(b, h, o('research', 'any'));
      });
      return (realm(b)['pendingDiscoveryChoices'] as unknown[] | undefined)?.length ?? 0;
    };
    expect([finds(25), finds(26)]).toEqual([1, 0]);
  });

  test('a fruitless season: a common chance of Sage, and the next Research this turn is likelier', () => {
    const b = fresh();
    knowsHidden(b);
    const h = scholar(b, 3);
    const xp = rollsIn(() => {
      rolls([100, 100], () => {
        play(b, h, o('research', 'any'));
      });
    });
    expect({
      told: textOf(b, h).includes('researches hard but makes no new discovery this turn.'),
      streak: h['_researchFailStreak'],
      xp: sageRolls(xp),
    }).toEqual({ told: true, streak: { turn: b.G.turn, n: 1 }, xp: [SKILLGAIN.common] });
  });

  test('a roll that lands when every discovery is made finds nothing, and teaches nothing', () => {
    const b = fresh();
    knows(b, () => true);
    const h = scholar(b, 5);
    const xp = rollsIn(() => {
      rolls([100, 1], () => {
        play(b, h, o('research', 'any'));
      });
    });
    expect({
      told: textOf(b, h).includes('the roll succeeded but all known discoveries have already been made by your realm'),
      xp: sageRolls(xp),
    }).toEqual({ told: true, xp: [] });
  });

  // research-persevere's Perseverance case, its two research rolls fixed here
  test('Perseverance: fail, fail, fail, find, fail: each failure ×1.2, cumulatively; the find resets it', () => {
    const b = fresh();
    knowsHidden(b);
    realm(b)['alignment'] = 'Good';
    const h = scholar(b, 5);
    rolls([100, 100, 100, 100, 100, 100, 100, 1, 100, 100], () => {
      for (let ph = 0; ph < 5; ph++) play(b, h, o('research', 'any'), ph);
    });
    const lines = linesOf(b, h).filter((l) => l.text.startsWith('📊 Research'));
    expect({
      chances: chances(b, h),
      why: (lines[1]?.text ?? '').includes('×1.20 for 1 earlier failed Research this turn'),
      why3: (lines[3]?.text ?? '').includes('×1.73 for 3 earlier failed Research orders this turn'),
      plain: !/×|undefined|NaN/.test(lines[4]?.text ?? '×'),
      clean: !lines.some((l) => /undefined|NaN/.test(l.text)),
      streak: h['_researchFailStreak'],
    }).toEqual({
      chances: [25, 30, 36, 43, 25],
      why: true,
      why3: true,
      plain: true,
      clean: true,
      streak: { turn: b.G.turn, n: 1 },
    });
  });

  test('Perseverance is of this turn only: last turn’s failures count for nothing', () => {
    const b = fresh();
    knowsHidden(b);
    const h = scholar(b, 5);
    h['_researchFailStreak'] = { turn: b.G.turn - 1, n: 3 };
    rolls([100, 100], () => {
      play(b, h, o('research', 'any'));
    });
    expect(chances(b, h)).toEqual([25]);
  });

  test('the chance never passes a hundred', () => {
    const b = fresh();
    knowsHidden(b);
    const h = scholar(b, 5);
    // 25 × 1.2⁸ is 107
    h['_researchFailStreak'] = { turn: b.G.turn, n: 8 };
    rolls([100, 100], () => {
      play(b, h, o('research', 'any'));
    });
    expect(chances(b, h)).toEqual([100]);
  });

  test('the Loreseeker adds five in a hundred', () => {
    const b = fresh();
    knowsHidden(b);
    const h = scholar(b, 3);
    (b.G as unknown as Record<string, unknown>)['_minorHolders'] = { loreseeker: { charId: h.id } };
    rolls([100, 100], () => {
      play(b, h, o('research', 'any'));
    });
    expect(chances(b, h)).toEqual([20]);
  });

  test('a spent field turns to another chosen by the dice among those with something left, in the table’s order', () => {
    const b = fresh();
    knowsHidden(b);
    knows(b, (d) => d.category === 'Military');
    const pl = realm(b);
    const open = [
      ...new Set(
        discoveries(b)
          .filter(
            (d) =>
              !ids(b).includes(d.id) &&
              !HIDDEN_FIELDS.includes(d.category) &&
              eligible(d, String(pl['alignment']), String(pl['race'])),
          )
          .map((d) => d.category),
      ),
    ];
    const h = scholar(b, 3);
    withDice(engine, [0, 0.999], () => {
      play(b, h, o('research', 'Military'));
    });
    expect(textOf(b, h)).toContain(`and turns instead to ${must(open[0], 'an open field')}.`);
  });
});

// ── Practice Skill ──────────────────────────────────────────────────────────────────────────────────────────────
describe('Practice Skill, called directly', () => {
  const elf = (b: Board, skills: Record<string, number>, extra: Partial<HeroSpec> = {}) =>
    at(b, { race: 'Elven', skills: skilled(skills), ...extra });
  const practiceChances = (b: Board, c: Character) =>
    linesOf(b, c)
      .filter((l) => l.text.includes(' practises '))
      .map((l) => Number((/(\d+)% \[roll/.exec(l.text) ?? [])[1]));

  test('an order naming no skill does nothing at all', () => {
    const b = fresh();
    const h = elf(b, { spy: 1 });
    play(b, h, o('practice'));
    expect({ lines: linesOf(b, h).length, spy: h.skills['spy'] }).toEqual({ lines: 0, spy: 1 });
  });

  test('a roll at the chance rises; one above it doesn’t', () => {
    const rise = (roll: number) => {
      const b = fresh();
      const h = elf(b, { spy: 3 });
      rolls([roll], () => {
        play(b, h, o('practice', 'spy'));
      });
      return h.skills['spy'];
    };
    expect([rise(10), rise(11)]).toEqual([4, 3]);
  });

  test('Quick learners are set aside (R-431): neither a Human of a Human realm nor a Human wanderer is a quick learner', () => {
    const rise = (player: number | null) => {
      const b = fresh();
      realm(b)['race'] = 'Human';
      const h = at(b, { player, skills: skilled({ spy: 2 }) });
      // 15% alone at level 2, and 22% for a quick learner: a roll of 16 is between
      rolls([16], () => {
        b.tc._logCtx = { charId: h.id, phase: 0 };
        fn('resolvePracticeSkillOrder')(b.tc, h, 0, 'spy');
      });
      return h.skills['spy'];
    };
    expect([rise(0), rise(null)]).toEqual([2, 2]);
  });

  test('Perseverance: each failure at a skill this turn makes the next practice of that skill ×1.2 likelier, and no other; a rise resets that skill alone (R-572)', () => {
    const b = fresh();
    const h = elf(b, { spy: 3, thief: 3 });
    rolls([100, 100, 100, 1, 100, 100], () => {
      ['spy', 'thief', 'spy', 'thief', 'spy', 'thief'].forEach((s, ph) => {
        play(b, h, o('practice', s), ph);
      });
    });
    const lines = linesOf(b, h).filter((l) => l.text.includes(' practises '));
    expect({
      chances: practiceChances(b, h),
      whyOne: (lines[2]?.text ?? '').includes('×1.20 for 1 earlier failed Spy practice this turn'),
      whyTwo: (lines[4]?.text ?? '').includes('×1.44 for 2 earlier failed Spy practices this turn'),
      thief: h.skills['thief'],
      streak: h['_practiceFailStreak'],
    }).toEqual({
      // each at 3 is 10 alone: Spy 10, 12, 14 as its own failures mount; Thief 10, then 12 (a rise), then 5 afresh at 4
      chances: [10, 10, 12, 12, 14, 5],
      whyOne: true,
      whyTwo: true,
      thief: 4,
      streak: { turn: b.G.turn, bySkill: { spy: 3, thief: 1 } },
    });
  });

  test('Perseverance is of this turn only: last turn’s failures count for nothing', () => {
    const b = fresh();
    const h = elf(b, { spy: 3 });
    h['_practiceFailStreak'] = { turn: b.G.turn - 1, bySkill: { spy: 3 } };
    rolls([100], () => {
      play(b, h, o('practice', 'spy'));
    });
    expect(practiceChances(b, h)).toEqual([10]);
  });

  test('a save from before the count was kept by skill holds one number for every skill: it counts for nothing (R-572)', () => {
    const b = fresh();
    const h = elf(b, { spy: 3 });
    h['_practiceFailStreak'] = { turn: b.G.turn, n: 3 };
    rolls([100], () => {
      play(b, h, o('practice', 'spy'));
    });
    expect({ chances: practiceChances(b, h), streak: h['_practiceFailStreak'] }).toEqual({
      chances: [10],
      streak: { turn: b.G.turn, bySkill: { spy: 1 } },
    });
  });

  test('a comrade who rose earlier this phase is still a peer, not a mentor: the levels are the phase’s start', () => {
    const second = (level: number) => {
      const b = fresh();
      const first = elf(b, { spy: level });
      const h = elf(b, { spy: level });
      b.G.turnOrders = Object.fromEntries(b.G.characters.map((c) => [c.id, [o('practice', 'spy')]]));
      startPhase(b, 0);
      rolls([1, 100], () => {
        play(b, first, o('practice', 'spy'));
        play(b, h, o('practice', 'spy'));
      });
      return { first: first.skills['spy'], chance: practiceChances(b, h)[0], spy: h.skills['spy'] };
    };
    // level 0: a skill not yet learned is absent from the note of the phase's start, and still reads 0
    expect([second(1), second(0)]).toEqual([
      { first: 2, chance: 30, spy: 1 },
      { first: 1, chance: 37, spy: 0 },
    ]);
  });

  test('a comrade’s order written “Practice Skill” or “Practice Ability” is the same drill', () => {
    const chance = (action: string) => {
      const b = fresh();
      const h = elf(b, { spy: 1 });
      const p = elf(b, { spy: 1 });
      b.G.turnOrders = { [p.id]: [o(action, 'Spy')] };
      startPhase(b, 0);
      rolls([100], () => {
        play(b, h, o('practice', 'spy'));
      });
      return practiceChances(b, h)[0];
    };
    expect([chance('Practice Skill'), chance('practice ability'), chance('rest')]).toEqual([30, 30, 20]);
  });

  test('a rise is the phase’s one skill rise: it counts in the turn’s tally and voids the phase’s field candidate', () => {
    const b = fresh();
    const h = elf(b, { spy: 3 });
    h['_sgPending'] = { phase: 2, skill: 'melee' };
    rolls([1], () => {
      play(b, h, o('practice', 'spy'), 2);
    });
    const log = h['_sgLog'] as { turnGains: Record<string, number>; gainedPhases: Record<number, boolean> };
    expect({ gains: log.turnGains, phases: log.gainedPhases, pending: h['_sgPending'] }).toEqual({
      gains: { spy: 1 },
      phases: { 2: true },
      pending: null,
    });
  });

  test('a field candidate of another phase is kept, and the line’s phase is closed', () => {
    const b = fresh();
    const h = elf(b, { spy: 3 });
    h['_sgPending'] = { phase: 1, skill: 'melee' };
    b.tc._currentPhase = 3;
    b.tc._logCtx = { charId: h.id, phase: 3 };
    rolls([1], () => {
      fn('resolvePracticeSkillOrder')(b.tc, h, 3, 'spy');
    });
    const log = h['_sgLog'] as { gainedPhases: Record<number, boolean> };
    expect({ phases: log.gainedPhases, pending: h['_sgPending'] }).toEqual({
      phases: { 3: true },
      pending: { phase: 1, skill: 'melee' },
    });
  });

  test('without a note of the phase’s start, the levels are read as they stand', () => {
    const b = fresh();
    const h = elf(b, { spy: 1 });
    elf(b, { spy: 3 });
    (b.G as unknown as Record<string, unknown>)['_phaseSkillSnapshot'] = undefined;
    const ph = 0;
    b.G.turnOrders = Object.fromEntries(b.G.characters.map((c) => [c.id, [o('practice', 'spy')]]));
    play(b, h, o('practice', 'spy'), ph);
    expect(h.skills['spy']).toBe(2);
  });

  // the drills: a die for each company, at its grade's chance × the skill (Drillmasters, ×2 for Human folk of a Human
  // realm, are set aside: R-431)
  test('Tactical drills: a Green company at 5% × level, a Human one of a Human realm as an Elven one', () => {
    const drill = (race: string, die: number) => {
      const b = fresh();
      const h = elf(b, { tactical: 2 });
      h.armies = companies(1, 'Men-at-Arms', 'Green', race);
      withDice(engine, [0.999, die], () => {
        play(b, h, o('practice', 'tactical'));
      });
      return { grade: h.armies.map((a) => a.quality)[0], told: textOf(b, h).includes('advances to **Average**') };
    };
    expect([drill('Human', 0.09), drill('Human', 0.1), drill('Elven', 0.09), drill('Elven', 0.1)]).toEqual([
      { grade: 'Average', told: true },
      { grade: 'Green', told: false },
      { grade: 'Average', told: true },
      { grade: 'Green', told: false },
    ]);
  });

  test('a rise in Tactical drills at the new level', () => {
    const b = fresh();
    const h = elf(b, { tactical: 2 });
    h.armies = companies(1, 'Men-at-Arms', 'Green');
    // the practice roll lands (Tactical 3), then 0.12: under 5% × 3, over 5% × 2
    withDice(engine, [0, 0.12], () => {
      play(b, h, o('practice', 'tactical'));
    });
    expect({ tactical: h.skills['tactical'], grade: h.armies[0]?.quality }).toEqual({ tactical: 3, grade: 'Average' });
  });

  test('the skeletal dead are never drilled', () => {
    const b = fresh();
    const h = elf(b, { tactical: 3 });
    h.armies = companies(2, 'Men-at-Arms', 'Green').map((a) => ({ ...a, _isSkeletal: true }));
    withDice(engine, [0.999, 0], () => {
      play(b, h, o('practice', 'tactical'));
    });
    expect({
      grades: h.armies.map((a) => a.quality),
      told: textOf(b, h).includes('practises Tactical theory alone'),
    }).toEqual({ grades: ['Green', 'Green'], told: true });
  });

  test('Naval drills the fleets he leads, and not his land companies', () => {
    const fleet = KC_UNIT_CLASS.sea[0] ?? '';
    const b = fresh();
    const h = elf(b, { naval: 3 });
    h.armies = [...companies(1, fleet, 'Green'), ...companies(1, 'Men-at-Arms', 'Green')];
    withDice(engine, [0.999, 0], () => {
      play(b, h, o('practice', 'naval'));
    });
    expect({
      grades: h.armies.map((a) => a.quality),
      told: textOf(b, h).includes(`Naval drills: ${fleet} c0 (${fleet}) advances to **Average**!`),
    }).toEqual({ grades: ['Average', 'Green'], told: true });
  });

  test('a king draws no wage, so a rise raises none', () => {
    const b = fresh();
    const h = at(b, { king: true, race: 'Elven', skills: skilled({ spy: 3 }) });
    rolls([1], () => {
      play(b, h, o('practice', 'spy'));
    });
    expect({ pay: h['pay'], told: textOf(b, h).includes('wage') }).toEqual({ pay: undefined, told: false });
  });

  test(
    'property: a practice raises the skill by one at most, never past 5, and certainly beside a better comrade',
    timeLimitForPropertyRuns(RUNS, 50),
    () => {
      const comrade = fc.record({
        level: fc.nat(6),
        realm: fc.constantFrom(0, 0, 2),
        skill: fc.constantFrom('spy', 'thief'),
      });
      const seen = { taught: 0, rose: 0, stayed: 0 };
      fc.assert(
        fc.property(
          fc.nat(7),
          fc.array(comrade, { maxLength: 3 }),
          fc.integer({ min: 1, max: 100 }),
          (level, others, roll) => {
            const b = fresh();
            const h = elf(b, { spy: level });
            const os = others.map((x) => {
              const c = hero(b, { player: x.realm, at: b.X, skills: skilled({ spy: x.level, thief: x.level }) });
              return { c, ...x };
            });
            b.G.turnOrders = Object.fromEntries(os.map(({ c, skill }) => [c.id, [o('practice', skill)]]));
            startPhase(b, 0);
            rolls([roll], () => {
              play(b, h, o('practice', 'spy'));
            });
            const after = h.skills['spy'] ?? 0;
            const taught = level < 5 && os.some((x) => x.realm === 0 && x.skill === 'spy' && x.level > level);
            expect(after - level).toBeGreaterThanOrEqual(0);
            expect(after - level).toBeLessThanOrEqual(level < 5 ? 1 : 0);
            expect(taught ? after : level + 1).toBe(level + 1);
            seen[taught ? 'taught' : after > level ? 'rose' : 'stayed']++;
          },
        ),
      );
      expect(Object.values(seen).every((n) => n > 0)).toBe(true);
    },
  );
});

// ── Rest ────────────────────────────────────────────────────────────────────────────────────────────────────────
describe('Rest, called directly', () => {
  const healed = (b: Board, c: Character) => Number((/\+(\d+) HP/.exec(textOf(b, c)) ?? [])[1]);

  test('the Colossus recovers two more', () => {
    const b = fresh();
    realm(b)['alignment'] = 'Good';
    const h = at(b, { king: true });
    h.hp = 5;
    (b.G as unknown as Record<string, unknown>)['_minorHolders'] = { colossus: { charId: h.id } };
    play(b, h, o('rest'));
    expect({ healed: healed(b, h), hp: h.hp }).toEqual({ healed: 8, hp: 13 });
    expect(textOf(b, h)).toContain('rests and recovers. +8 HP, with The Colossus (13/20).'); // R-459
  });

  test('the Iron Heart Talisman, worn, adds a tenth of his maximum', () => {
    const talisman = JSON.parse(
      JSON.stringify(ALL_MAGIC_ITEMS_P.find((i) => i.name === 'Iron Heart Talisman')),
    ) as Record<string, unknown>;
    const b = fresh();
    realm(b)['alignment'] = 'Good';
    const h = at(b, { king: true, hp: 30 });
    h.items = [{ ...talisman, id: 7001, equipped: true }];
    h.hp = 5;
    play(b, h, o('rest'));
    expect({ healed: healed(b, h), hp: h.hp }).toEqual({ healed: 12, hp: 17 });
    expect(textOf(b, h)).toContain('rests and recovers. +12 HP, with the Iron Heart Talisman (17/30).'); // R-459
  });

  test('a wanderer rests with no realm’s blessing, whatever the first realm’s faith', () => {
    const b = fresh();
    realm(b)['alignment'] = 'Divine';
    const h = at(b, { player: null });
    h.hp = 5;
    b.tc._logCtx = { charId: h.id, phase: 0 };
    fn('resolveRestOrder')(b.tc, h, provOf(b.tc, h));
    expect({ healed: healed(b, h), hp: h.hp }).toEqual({ healed: 6, hp: 11 });
  });

  // A Divine realm's hero heals as any other (a rest of 3 is the smallest whose half again isn't whole, so a bonus
  // of half again would show)
  test('a Divine realm’s hero rests as any other: 3 hit points stay 3, as a Neutral’s', () => {
    const rests = (alignment: string) => {
      const b = fresh();
      realm(b)['alignment'] = alignment;
      const h = at(b, { king: true, hp: 10 });
      h.hp = 2;
      play(b, h, o('rest'));
      return { healed: healed(b, h), hp: h.hp };
    };
    expect([rests('Divine'), rests('Neutral')]).toEqual([
      { healed: 3, hp: 5 },
      { healed: 3, hp: 5 },
    ]);
  });

  test(
    'property: a Rest never takes HP away and never heals past the maximum',
    timeLimitForPropertyRuns(RUNS, 50),
    () => {
      const restDiscoveries = ['sd28', 'ad06', 'ag06', 'au07', 'ap20'];
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 60 }),
          fc.nat(60),
          fc.constantFrom('Divine', 'Good', 'Druidic', 'Pagan', 'Neutral'),
          fc.subarray(restDiscoveries),
          fc.boolean(),
          fc.constantFrom('plain', 'forest', 'jungle'),
          (max, hp0, alignment, known, own, terrain) => {
            const b = fresh();
            realm(b)['alignment'] = alignment;
            b.X.terrain = terrain;
            knows(b, (d) => known.includes(d.id));
            if (own) {
              b.own(b.X, 0);
              realm(b)['homeProvinceId'] = b.X.id;
            }
            const h = at(b, { king: true, hp: max });
            h.hp = Math.min(hp0, max);
            const was = h.hp;
            play(b, h, o('rest'));
            expect(h.hp).toBeGreaterThanOrEqual(was);
            expect(h.hp).toBeLessThanOrEqual(max);
            expect(healed(b, h)).toBe(h.hp - was); // the line counts the HP he gained, 0 at full health
          },
        ),
      );
    },
  );
});

// ── Research Breakthrough ───────────────────────────────────────────────────────────────────────────────────────
describe('Research Breakthrough, called directly', () => {
  test('the dice choose among every discovery the realm may make, the hidden fields too, and a Sage roll follows', () => {
    const made = (die: number) => {
      const b = fresh();
      const h = at(b, { king: true, skills: skilled({ sage: 7 }) });
      const xp = rollsIn(() => {
        withDice(engine, [die, 0.999], () => {
          play(b, h, o('research_breakthrough'));
        });
      });
      return { id: ids(b)[0], xp: sageRolls(xp), told: textOf(b, h).includes('drives a Research Breakthrough') };
    };
    const b = fresh();
    const pl = realm(b);
    const open = discoveries(b).filter((d) => eligible(d, String(pl['alignment']), String(pl['race'])));
    expect([made(0), made(0.999)]).toEqual([
      { id: open[0]?.id, xp: [SKILLGAIN.std], told: true },
      { id: open[open.length - 1]?.id, xp: [SKILLGAIN.std], told: true },
    ]);
  });

  test('with nothing left to find, a Sage roll all the same', () => {
    const b = fresh();
    knows(b, () => true);
    const h = at(b, { king: true, skills: skilled({ sage: 7 }) });
    const xp = rollsIn(() => {
      play(b, h, o('research_breakthrough'));
    });
    expect(sageRolls(xp)).toEqual([SKILLGAIN.std]);
  });

  test(
    'property: one order makes one discovery, of the realm’s table, never one it knew',
    timeLimitForPropertyRuns(RUNS, 50),
    () => {
      fc.assert(
        fc.property(
          fc.constantFrom('Divine', 'Good', 'Undead', 'Neutral'),
          fc.constantFrom('Human', 'Elven', 'Dwarven', 'Orcish'),
          fc.double({ min: 0, max: 0.999, noNaN: true }),
          fc.nat(296),
          (alignment, race, die, knownCount) => {
            const b = fresh();
            Object.assign(realm(b), { alignment, race });
            const table = discoveries(b).filter((d) => eligible(d, alignment, race));
            const knew = new Set(table.slice(0, Math.min(knownCount, table.length)).map((d) => d.id));
            knows(b, (d) => knew.has(d.id));
            const h = at(b, { king: true, skills: skilled({ sage: 7 }) });
            withDice(engine, [die, 0.999], () => {
              play(b, h, o('research_breakthrough'));
            });
            const fresh2 = ids(b).filter((id) => !knew.has(id));
            expect(fresh2.length).toBe(knew.size < table.length ? 1 : 0);
            for (const id of fresh2) expect(table.some((d) => d.id === id)).toBe(true);
          },
        ),
      );
    },
  );
});

test("every order of the family is a function of its own, and its entry in the hero orders' registry only calls it", () => {
  // read in one layout whatever the file's (tests/lib/source.ts); processOrder hands an order to its
  // kind's entry, keyed by its row's key
  const dispatch = compactDeclaration(DISPATCH, 'processOrder');
  const src = compactDeclaration(REGISTRY, 'THE_REGISTRY_OF_THE_HERO_ORDERS_RESOLVERS');
  for (const [key, name] of [
    ['research', 'resolveResearchOrder'],
    ['practice', 'resolvePracticeSkillOrder'],
    ['rest', 'resolveRestOrder'],
    ['research_breakthrough', 'resolveResearchBreakthroughOrder'],
  ] as const) {
    expect(typeof fn(name)).toBe('function');
    expect(src).toMatch(new RegExp(`[{,]${key}:\\(\\{[^}]*\\}\\)=>\\{${name}\\(turnContext,c[^)]*\\);\\}`));
    expect(dispatch).not.toContain(`${name}(`);
  }
});
