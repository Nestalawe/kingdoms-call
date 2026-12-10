// Fellowship of the Table in a battle (B-09c1 item 2; R-267, R-268): a commander serving a Good realm counts 1 more
// Tactical for each companion (another living hero of his realm or of its allies in his province) who has Tactical 1
// or more, as an item's bonus counts, within Tactical's ceiling of 5. Only in a battle: the report's effective skill and
// every other reader count no companions. Read where a battle reads Tactical, so they agree: effStat in the battle's
// situation, commandScore (who leads a pooled host), the Tactical each battle fights with and records on its lines
// (between heroes, both sides; against a province's defenders, the attacker), and the Curse's choice of the skill it
// withers. A battle with companions says so in a line.
// Level 1 (unit): effStat on a staged turn; commandScore, bestCurseSkill and both battles called directly
// (tests/lib/a-battle-called-directly.ts) on a world the engine makes from a fixed seed, no turn played. Not lower: the
// rule is the registry's runner handed the companions by the skill's reader, which a static test can't run. Not higher:
// a turn adds nothing the rule reads. What is compared is worked out before any die decides the battle.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { effStat } from '../../src/engine/heroes/effective-skills-and-hidden-heroes.ts';
import { skillBonusBreakdown } from '../../src/engine/heroes/skills-and-hp.ts';
import { commandScore } from '../../src/engine/battle/best-commander.ts';
import { bestCurseSkill } from '../../src/engine/battle/terrain-and-unit-strength.ts';
import {
  aBattleAgainstTheProvince,
  aBattleBetweenHeroes,
  aFieldAndTheGroundBesideIt,
  aGuardMadeByTheTest,
  attackFrom,
  aWorld,
  companies,
  MELEE_AND_NO_DUEL,
  own,
  place,
  theTurnsContext,
  type Character,
  type Province,
  type World,
} from '../lib/a-battle-called-directly.ts';

// ── effStat in a battle, on a staged turn ────────────────────────────────────────────────────────────────────────────
// Realm 0 is the commander's, realm 1 allied to it (Neutral), realm 2 Good at peace with it, realm 3 at war. Province 5.
/** A made-up hero: his id, realm, Tactical and province. */
const aHero = (id: number, player: number | null, tactical: number, location = 5) => ({
  id,
  name: `Hero ${String(id)}`,
  player,
  location,
  alive: true,
  skills: { tactical },
  items: [],
});
/** The turn's context: the four realms (realm 0 of the alignment given), their relations and the heroes. */
const aTurnOf = (heroes: ReturnType<typeof aHero>[], theCommandersRealm = 'Good') => ({
  G: {
    turn: 4,
    characters: heroes,
    players: [
      { alignment: theCommandersRealm },
      { alignment: 'Neutral' },
      { alignment: 'Good' },
      { alignment: 'Good' },
    ],
    relations: { '0-1': 'allied', '0-2': 'neutral', '0-3': 'enemy' },
  },
});
/** The commander's Tactical in a battle and anywhere else, beside the heroes given. */
const hisTactical = (commander: ReturnType<typeof aHero>, others: ReturnType<typeof aHero>[], realm = 'Good') => {
  const turn = aTurnOf([commander, ...others], realm);
  return {
    inABattle: effStat(turn, commander, 'tactical', 'in a battle'),
    anywhere: effStat(turn, commander, 'tactical'),
  };
};

describe("effStat: a Good commander's Tactical in a battle counts his companions", () => {
  test.for([
    ['one companion of his realm with Tactical 1: 2, +1 Good, +1', 2, [aHero(2, 0, 1)], 'Good', 4, 3],
    ['his realm’s and an ally’s, Tactical 1 and 3: +2', 2, [aHero(2, 0, 1), aHero(3, 1, 3)], 'Good', 5, 3],
    ['a companion with Tactical 0 adds nothing', 2, [aHero(2, 0, 0)], 'Good', 3, 3],
    ['a Good realm at peace with his: no companion', 2, [aHero(2, 2, 3)], 'Good', 3, 3],
    ['a realm at war with his: no companion', 2, [aHero(2, 3, 3)], 'Good', 3, 3],
    ['a companion in another province: none', 2, [aHero(2, 0, 3, 9)], 'Good', 3, 3],
    [
      'the ceiling of 5 (R-267): 4, +1 Good, +2 companions, counts 5',
      4,
      [aHero(2, 0, 1), aHero(3, 0, 1)],
      'Good',
      5,
      5,
    ],
    ['a commander of no Tactical still gains his companions’ 1', 0, [aHero(2, 0, 2)], 'Good', 1, 0],
    ['a Neutral realm’s commander: no fellowship', 2, [aHero(2, 0, 2), aHero(3, 1, 2)], 'Neutral', 2, 2],
  ] as const)('%s', ([, trained, others, realm, inABattle, anywhere]) => {
    expect(hisTactical(aHero(1, 0, trained), [...others], realm)).toEqual({ inABattle, anywhere });
  });
  test('the fellowship adds Tactical only: his Melee in a battle is as trained', () => {
    const commander = { ...aHero(1, 0, 2), skills: { tactical: 2, melee: 3 } };
    expect(effStat(aTurnOf([commander, aHero(2, 0, 2)]), commander, 'melee', 'in a battle')).toBe(3);
  });
  test('the breakdown in a battle names it as his alignment’s rules; the report’s (any situation) does not', () => {
    const commander = aHero(1, 0, 2);
    const heroes = [commander, aHero(2, 0, 1), aHero(3, 1, 1)];
    const relations = { '0-1': 'allied' };
    expect(skillBonusBreakdown(commander, 'tactical', heroes, 'Good', 'in a battle', relations)).toMatchObject({
      base: 2,
      rules: 3,
      total: 5,
    });
    expect(skillBonusBreakdown(commander, 'tactical', heroes, 'Good', 'any', relations)).toMatchObject({
      base: 2,
      rules: 1,
      total: 3,
    });
  });
});

// ── where a battle reads Tactical, on a world the engine makes ───────────────────────────────────────────────────────
const SEED = 1;
/** A world with realm 0 Good and every other realm Neutral (aWorld draws the alignments afresh, KD-691). */
const aGoodWorld = (): World => {
  const G = aWorld(SEED);
  G.players.forEach((realm, i) => (realm.alignment = i === 0 ? 'Good' : 'Neutral'));
  return G;
};
/** A companion made by the test: a hero of `of`'s realm in province `at`, of the Tactical given, leading nothing. */
const aCompanion = (G: World, of: Character, at: Province, tactical: number): Character => {
  const companion: Character = {
    ...of,
    id: Math.max(...G.characters.map((c) => c.id)) + 1,
    name: `Sir Companion ${String(G.characters.length)}`,
    isKing: false,
    skills: { tactical },
    armies: [],
    items: [],
  };
  G.characters.push(companion);
  place(G, companion, at);
  return companion;
};
/** Every hero but those given moved off the field, onto the ground beside it, so no hero the world deals there counts. */
const clearTheField = (G: World, field: Province, from: Province, keep: readonly Character[]) => {
  for (const c of G.characters) if (c.location === field.id && !keep.includes(c)) place(G, c, from);
};
/** Every Tactical a battle records on its lines: the level a side's host is marked with, and the ladder's multipliers
 *  (a battle against a province's defenders names no Tactical in its header). */
const theTacticalRecorded = (narrative: readonly unknown[]): unknown[] => {
  const found: unknown[] = [];
  const visit = (v: unknown): void => {
    if (Array.isArray(v)) v.forEach(visit);
    else if (v !== null && typeof v === 'object') {
      const o = v as Record<string, unknown>;
      if ('tacticalLevel' in o) found.push({ tacticalLevel: o['tacticalLevel'] });
      if (o['kind'] === 'tactical' || o['kind'] === 'tactical at its level') found.push(o);
      Object.values(o).forEach(visit);
    }
  };
  visit(narrative);
  return found;
};
/** Each case: a commander of Tactical 1 with two companions of Tactical 1, one of Tactical 3 alone, one of 1 alone. */
const theThree = <T>(fight: (tactical: number, companions: number) => T) => ({
  withTwo: fight(1, 2),
  three: fight(3, 0),
  one: fight(1, 0),
});

describe('where a battle reads Tactical, a Good commander’s companions count', () => {
  test('commandScore: a commander of Tactical 1 with two companions leads a pooled host as one of Tactical 3', () => {
    const score = (tactical: number, n: number) => {
      const G = aGoodWorld();
      const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
      const H = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
      if (!H) throw new Error('realm 0 has no hero but its king');
      H.armies = companies('Shieldwall Levies', 4, 'Average');
      H.items = [];
      H.skills = { tactical };
      place(G, H, field);
      const theCompanions = Array.from({ length: n }, () => aCompanion(G, H, field, 1));
      clearTheField(G, field, from, [H, ...theCompanions]);
      return commandScore(
        ...([theTurnsContext(G), H, H.armies, field, true] as unknown as Parameters<typeof commandScore>),
      );
    };
    const { withTwo, three, one } = theThree(score);
    expect(withTwo).toBe(three);
    expect(withTwo).not.toBe(one);
  });

  /** Realm 0's king attacks realm 1's on a plain of realm 1's, the side named of the Tactical given with the companions
   *  given; the other side's commander has Tactical 0. What the battle records, and whether a line tells the fellowship. */
  const theRealmBattle = (side: 'attacker' | 'defender') => (tactical: number, n: number) => {
    const G = aGoodWorld();
    G.relations['0-1'] = 'enemy';
    const [A, B] = [0, 1].map((pi) => G.characters.find((c) => c.alive && c.isKing && c.player === pi));
    if (!A || !B) throw new Error('the world has no king in realm 0 or 1');
    const { field: X, from: Z } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
    own(G, X, side === 'attacker' ? 1 : 0);
    own(G, Z, side === 'attacker' ? 0 : 1);
    A.armies = companies('Shieldwall Levies', 4, 'Average');
    B.armies = companies('Shieldwall Levies', 4, 'Average');
    // realm 0's commander is the one the case is about: the attacker, or (swapped) the defender
    const [atk, def] = side === 'attacker' ? [A, B] : [B, A];
    A.skills = { ...A.skills, tactical };
    B.skills = { ...B.skills, tactical: 0 };
    for (const c of [A, B]) {
      c.items = [];
      c.encounterPlan = MELEE_AND_NO_DUEL();
    }
    place(G, def, X);
    attackFrom(G, atk, Z, X);
    const theCompanions = Array.from({ length: n }, () => aCompanion(G, A, X, 1));
    clearTheField(G, X, Z, [A, B, ...theCompanions]);
    const { narrative, text } = aBattleBetweenHeroes(theTurnsContext(G), atk, def, X);
    return { tactical: theTacticalRecorded(narrative), told: text.includes('Fellowship of the Table') };
  };
  /** Realm 0's first hero attacks a guard made by the test on a free plain, of the Tactical given with the companions
   *  given. */
  const theProvinceBattle = (tactical: number, n: number) => {
    const G = aGoodWorld();
    const H = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
    if (!H) throw new Error('realm 0 has no hero but its king');
    const { field: N, from: P } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
    own(G, P, 0);
    const guard = aGuardMadeByTheTest(G, N, companies('Shieldwall Levies', 4, 'Average'));
    H.armies = companies('Shieldwall Levies', 4, 'Average');
    H.items = [];
    H.skills = { ...H.skills, tactical };
    H.encounterPlan = MELEE_AND_NO_DUEL();
    attackFrom(G, H, P, N);
    const theCompanions = Array.from({ length: n }, () => aCompanion(G, H, N, 1));
    clearTheField(G, N, P, [H, guard, ...theCompanions]);
    const { narrative, text } = aBattleAgainstTheProvince(theTurnsContext(G), H, N, guard);
    return { tactical: theTacticalRecorded(narrative), told: text.includes('Fellowship of the Table') };
  };

  test.each([
    ['a battle between heroes, the attacker', theRealmBattle('attacker')],
    ['a battle between heroes, the defender', theRealmBattle('defender')],
    ["a battle against a province's defenders, the attacker", theProvinceBattle],
  ] as const)(
    '%s: Tactical 1 with two companions fights as Tactical 3, and a line tells the fellowship',
    (_label, battle) => {
      const { withTwo, three, one } = theThree(battle);
      expect(withTwo.tactical, 'the battle records a Tactical').not.toEqual([]);
      expect(withTwo.tactical).toEqual(three.tactical);
      expect(withTwo.tactical).not.toEqual(one.tactical);
      expect([withTwo.told, three.told, one.told]).toEqual([true, false, false]);
    },
  );

  test("the Curse's choice: a Good commander of Druid 4 and Tactical 2 (3) is withered in Druid alone, in Tactical with a companion", () => {
    const choice = (n: number) => {
      const G = aGoodWorld();
      const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
      const H = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
      if (!H) throw new Error('realm 0 has no hero but its king');
      H.items = [];
      H.skills = { tactical: 2, druid: 4 };
      place(G, H, field);
      const theCompanions = Array.from({ length: n }, () => aCompanion(G, H, field, 1));
      clearTheField(G, field, from, [H, ...theCompanions]);
      return bestCurseSkill(...([theTurnsContext(G), H] as unknown as Parameters<typeof bestCurseSkill>));
    };
    expect([choice(0), choice(1)]).toEqual(['druid', 'tactical']);
  });
});
