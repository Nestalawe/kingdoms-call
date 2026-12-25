// 2026-10-14 (batch item 9): a hero learns Naval at sea only when leading ships or sea beasts. A passenger (a hero
// carried in another's hulls, or riding out by sea with no fleet of his own) learns nothing from the voyage.
// Level 1: every voyage roll (a sea move, a Defend ride-out by sea, a reinforcement or a pursuit step at sea) goes
// through rollNavalVoyage (src/engine/heroes/experience-skill-rises-and-earned-hp.ts), called directly on
// the engine's modules. rollNavalVoyage calls trySkillGain inside its own file, where no stand-in reaches
// (docs/traps.md), so each roll is made certain (every die 0) and read by what it leaves: a rise held back on the hero
// for the phase's end, naming its skill.
// Level 0: no voyage path calls trySkillGain for Naval directly (only battles, won or lost, and the Naval 7/9
// orders, which need a fleet, do): every such call, as the function it is in and its arguments, is one of a known list.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// Item 9: `rollNavalVoyage` rolls Naval for a hero leading ships or a sea beast and not for one with none (each roll
// made certain by the dice and read by the rise it holds back on the hero); statically, no voyage path calls
// `trySkillGain` for Naval directly (only battle wins and the Naval 7/9 orders).
// `unit/xp-naval-passenger.test.ts`: `rollNavalVoyage` called directly on the engine's modules (batch 2026-10-14)
import '../lib/the-whole-engine.ts';
import { afterAll, expect, test } from 'vitest';
import { callsTo, pageScripts } from '../lib/source.ts';
import {
  aFreshTurnsContextOnTheWorld,
  botWorld,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  withDice,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

// Every experience roll for Naval in the GM portal's code, read by its syntax tree (tests/lib/source.ts), as the
// function it is made in and what it is handed: the battles' rolls (won or lost, at sea), the Naval 7/9 orders'
// (Blockade, Raid the Coast) and rollNavalVoyage's own. Each battle makes its rolls in its last stage's file, which the
// page's entry doesn't name: pageScripts reads every file the page runs, those too.
const NAVAL_ROLLS = [
  "resolveBlockadeOrder(turnContext,c,'naval',SKILLGAIN_STD)",
  "resolveRaidTheCoastOrder(turnContext,c,'naval',SKILLGAIN_STD)",
  "rollNavalVoyage(turnContext,c,'naval',base)",
  "theCasualtiesTheRoutAndTheEndOfTheBattleAgainstTheDefenders(turnContext,c,'naval',SKILLGAIN_STD,narrative)",
  "theCasualtiesTheRoutAndTheEndOfTheBattleAgainstTheDefenders(turnContext,c,prov.terrain==='sea'?'naval':'tactical',SKILLGAIN_COMMON,narrative)",
  "theCasualtiesTheRoutAndTheEndOfTheBattleAgainstTheDefenders(turnContext,neutralGuardHero,'naval',SKILLGAIN_STD,narrative)",
  "theCasualtiesTheRoutAndTheEndOfTheBattleAgainstTheDefenders(turnContext,neutralGuardHero,prov.terrain==='sea'?'naval':'tactical',SKILLGAIN_COMMON,narrative)",
  "theCasualtiesTheRoutAndTheEndOfTheBattleBetweenHeroes(turnContext,won?atk:def,'naval',SKILLGAIN_STD,narrative)",
  "theCasualtiesTheRoutAndTheEndOfTheBattleBetweenHeroes(turnContext,won?def:atk,prov.terrain==='sea'?'naval':'tactical',SKILLGAIN_COMMON,narrative)",
];
// It asks every file of the GM page (537 of them) for its calls of trySkillGain: the limit of a read of every file.
// callsTo makes a tree only of the files that write the name (32), so it takes about 4 s on a 4-core computer (half
// of it listing the files); making every file's tree took 9.7 s there, and 4 to 5 s on a CI runner when the page had
// fewer files.
test(
  'no voyage rolls Naval outside rollNavalVoyage',
  () => {
    const rolls = pageScripts('kingdoms-call-gm-portal.html')
      .flatMap((f) => callsTo(f, 'trySkillGain'))
      .filter((c) => c.args.slice(2, 3).some((a) => a.includes("'naval'")))
      .map((c) => `${String(c.within)}(${c.args.join(',')})`)
      .sort();
    expect(rolls).toEqual(NAVAL_ROLLS);
  },
  timeLimitForTheWork({ everyFileReads: 1 }).timeout,
);

// the run's seed (npm test sets KC_SEED; the nightly varies it), 1 when none is set
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const engine = await loadTheEngineOnItsModules({ seed: SEED });
const restoreLog = quietEngineLog(engine);
afterAll(restoreLog);
const WORLD = botWorld(engine, 2, { cols: 10, rows: 6 });
const tc = aFreshTurnsContextOnTheWorld(engine, WORLD);
// (the engine's own modules, fresh with it)
const { rollNavalVoyage: rollNavalVoyageAsItsModuleExportsIt } =
  await import('../../src/engine/heroes/experience-skill-rises-and-earned-hp.ts');
const { SEA_TYPES, PRIMAL_SEA_TYPES } =
  await import('../../src/engine/rules-on-plain-values/units-that-fly-sail-or-can-be-carried-through-the-air.ts');
/** A rise an experience roll holds back for the phase's end (trySkillGain's candidate), by the skill it names. */
interface Roll {
  skill: string;
}
interface Hero {
  id: unknown;
  alive: boolean;
  player: number | null;
  armies: object[];
  _sgPending?: { list: Roll[] } | null;
}
const rollNavalVoyage = rollNavalVoyageAsItsModuleExportsIt as unknown as (t: typeof tc, c: Hero, base: number) => void;
const heroesOf = (t: typeof tc) => (t.G as { characters: Hero[] }).characters;
const hero = heroesOf(tc).find((c) => c.alive && c.player != null);
if (!hero) throw new Error('the world has no living hero of a realm');
/** The experience rolls a voyage starts for the hero leading `armies`, each read by the rise it holds back: every die
 *  is 0, so each roll it starts rises. Each voyage sets out on a fresh context of the same world, so a rise one holds back
 *  can't stop the next one's roll (a skill already among the rises held back isn't rolled again). */
const rollsOf = (armies: object[]): Roll[] => {
  const t = aFreshTurnsContextOnTheWorld(engine, WORLD);
  const real = must(
    heroesOf(t).find((c) => c.id === hero.id),
    'the hero',
  );
  withDice(engine, [0], () => {
    rollNavalVoyage(t, { ...real, armies }, 0.1);
  });
  return real._sgPending?.list ?? [];
};

test('a hero with no ships learns no Naval from a voyage', () => {
  expect(rollsOf([]).some((x) => x.skill === 'naval')).toBe(false);
});
test('a hero leading ships rolls Naval', () => {
  const fleet = must([...SEA_TYPES][0], 'a fleet');
  expect(
    rollsOf([{ type: fleet, quality: 'Average' }]).some((x) => x.skill === 'naval'),
    fleet,
  ).toBe(true);
});
test('a hero leading a sea beast rolls Naval', () => {
  const beast = must([...PRIMAL_SEA_TYPES][0], 'a sea beast');
  expect(
    rollsOf([{ type: beast, quality: 'Average' }]).some((x) => x.skill === 'naval'),
    beast,
  ).toBe(true);
});
