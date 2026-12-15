// Guilds (B-09l item 1, R-399; as the alignment skill, R-261): every hero serving a Neutral realm who has trained Spy or
// Thief to level 1 or more counts it one level higher, as an item's bonus counts, never past the level a skill counts at
// (5); his trained level stays (the masteries read it). And the chance of each rise in Spy or Thief is doubled, in the
// field (trySkillGain, within its cap: never above certain) and by Practice (the practice case in
// tests/lib/research-and-practice-order-cases.ts plays it through the order). A Good realm's hero gains neither; a
// Neutral hero's other skills rise as before. Every realm's alignment is staged here (KD-691).
// Level 1 (unit): the engine's functions called on a staged state, the dice staged with kcRng.use. Not lower: the rule
// is the registry's runner handed the realm's alignment by its callers (effStat, trySkillGain), which no static check
// can run. Not higher: a turn adds nothing the rule reads. The review of B-09l: the bots read the level as the rule
// counts it (botRoleWork called directly on a bot board): never above 5, so a Spy 6 never reaches the mastery of 7.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { effStat } from '../../src/engine/heroes/effective-skills-and-hidden-heroes.ts';
import { SKILLGAIN_STD, trySkillGain } from '../../src/engine/heroes/experience-skill-rises-and-earned-hp.ts';
import { theFactorARealmsAlignmentMultipliesTheChanceAHerosSkillRisesBy } from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';
import { aWorld, theTurnsContext } from '../lib/a-battle-called-directly.ts';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botRoleWork } from '../../src/engine/bots/specialists.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

/** A made-up hero of realm 0 (Brackmoor), with his own creed and his trained skills. */
const aHero = (skills: Readonly<Record<string, number>>, alignment = 'Neutral') => ({
  id: 7,
  name: 'Master Wick',
  player: 0,
  location: 3,
  alive: true,
  alignment,
  skills,
  items: [],
});
/** The turn's context with one realm, of the alignment given, and its hero. */
const aTurnOf = (theRealmsAlignment: string, hero: ReturnType<typeof aHero>) => ({
  G: { turn: 4, characters: [hero], players: [{ alignment: theRealmsAlignment }] },
});

describe('effStat: the level the turn counts a Neutral hero’s Spy and Thief at', () => {
  test.for([
    ['Spy 2 counts 3', 'Neutral', 'spy', 2, 3],
    ['Thief 1 counts 2', 'Neutral', 'thief', 1, 2],
    ['Spy 0 counts 0 (no trained level, no gain)', 'Neutral', 'spy', 0, 0],
    ['Thief 4 counts 5', 'Neutral', 'thief', 4, 5],
    ['Spy 5 counts 5 (no skill counts past 5)', 'Neutral', 'spy', 5, 5],
    ["a Good realm's Spy 2 counts 2", 'Good', 'spy', 2, 2],
    ["a Good realm's Thief 2 counts 2", 'Good', 'thief', 2, 2],
    ['a Neutral hero’s Melee 2 counts 2', 'Neutral', 'melee', 2, 2],
  ] as const)('%s', ([, theRealms, skill, trained, counted]) => {
    const hero = aHero({ [skill]: trained });
    expect(effStat(aTurnOf(theRealms, hero), hero, skill)).toBe(counted);
  });
  // R-260: a hero who serves no realm (a wanderer, a neutral guard) is no Neutral hero: no creed raises his skills,
  // Guilds' Spy and Thief or the Neutral Sage, though a realm of no creed reads as Neutral
  test.for([
    ['a wanderer’s Spy 2 counts 2', 'spy'],
    ['a wanderer’s Thief 2 counts 2', 'thief'],
    ['a wanderer’s Sage 2 counts 2', 'sage'],
  ] as const)('%s', ([, skill]) => {
    const wanderer = { ...aHero({ [skill]: 2 }), player: null };
    expect(effStat(aTurnOf('Neutral', aHero({})), wanderer, skill)).toBe(2);
  });
  test('it never raises his trained level', () => {
    const hero = aHero({ spy: 3, thief: 2 });
    effStat(aTurnOf('Neutral', hero), hero, 'spy');
    effStat(aTurnOf('Neutral', hero), hero, 'thief');
    expect(hero.skills).toEqual({ spy: 3, thief: 2 });
  });
});

describe('the runner: the factor a realm’s alignment multiplies the chance of a skill’s rise by', () => {
  test.for([
    ['Neutral, Spy', 'Neutral', 'spy', 2],
    ['Neutral, Thief', 'Neutral', 'thief', 2],
    ['Neutral, Melee', 'Neutral', 'melee', 1],
    ['Good, Spy', 'Good', 'spy', 1],
    ['Evil, Thief', 'Evil', 'thief', 1],
  ] as const)('%s', ([, theAlignment, theSkill, factor]) => {
    expect(theFactorARealmsAlignmentMultipliesTheChanceAHerosSkillRisesBy(theAlignment, { theSkill })).toBe(factor);
  });
});

describe('trySkillGain: a rise in the field is twice as likely in Spy and Thief for a Neutral realm’s hero', () => {
  /** Whether the hero of realm 0 (an Elf of an Elven realm of the alignment given, so no Quick learners) draws a rise
   *  in `skill`, from level 0 (a 20% chance), on a die of 0.3. */
  const doesHeRise = (theAlignment: string, skill: string): boolean => {
    const G = aWorld(1);
    const tc = theTurnsContext(G, 1);
    const realm = G.players[0];
    const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
    if (!realm || !hero) throw new Error('realm 0 has no hero but its king');
    Object.assign(realm, { alignment: theAlignment, race: 'Elven', discoveries: [] });
    Object.assign(hero, { race: 'Elven', skills: { spy: 0, thief: 0, melee: 0 } });
    const was = kcRng.use(() => 0.3);
    try {
      trySkillGain(...([tc, hero, skill, SKILLGAIN_STD] as unknown as Parameters<typeof trySkillGain>));
    } finally {
      kcRng.use(was);
    }
    const thePending = hero['_sgPending'] as { list?: { skill: string }[] } | null | undefined;
    return (thePending?.list ?? []).some((e) => e.skill === skill);
  };
  test.for([
    ['Neutral, Spy: 40% beats the die', 'Neutral', 'spy', true],
    ['Neutral, Thief: 40% beats the die', 'Neutral', 'thief', true],
    ['Neutral, Melee: 20% does not', 'Neutral', 'melee', false],
    ['Good, Spy: 20% does not', 'Good', 'spy', false],
  ] as const)('%s', ([, theAlignment, skill, rises]) => {
    expect(doesHeRise(theAlignment, skill)).toBe(rises);
  });
});

describe("the bots read Guilds' level as the rule counts it, never above (B-09l review, R-261)", () => {
  /** Realm 0 (Neutral, at war with realm 1, which holds a province beside realm 0's) and its spy of the trained Spy
   *  given: the work its bots give him. */
  function theSpysWork(theTrainedSpy: number) {
    const b = aBotBoard(1);
    b.G.turn = 12;
    b.own(b.X, 0);
    b.own(b.must(b.ring1[0], 'a neighbour'), 1);
    Object.assign(b.must(b.G.players[0], 'realm 0'), { alignment: 'Neutral', homeProvinceId: b.X.id, gold: 400 });
    Object.assign(b.must(b.G.players[1], 'realm 1'), { alignment: 'Good' });
    const spy = b.hero({ player: 0, at: b.X, skills: { spy: theTrainedSpy, melee: 1 } });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    G.turnOrders = {};
    const input = b.must(theInputsOfTheComputerRealms(G, new Set([0])).get(0), 'the input of realm 0');
    const theOrders = (botRoleWork(input, spy as never, [], 'spy', null) ?? []) as { action?: string }[];
    return theOrders.map((o) => o.action);
  }
  test('a Spy 7 sabotages (the mastery reads his trained level)', () => {
    expect(theSpysWork(7)).toContain('sabotage');
  });
  test('a Spy 6 does not: Guilds lifts no level above what the rule counts (5), so never to the mastery of 7', () => {
    expect(theSpysWork(6)).not.toContain('sabotage');
  });
});
