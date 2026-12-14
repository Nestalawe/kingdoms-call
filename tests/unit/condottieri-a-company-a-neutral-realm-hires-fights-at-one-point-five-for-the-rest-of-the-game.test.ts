// Condottieri (B-09k item 6, R-393): a company a Neutral realm hires from a mercenary band carries the League's mark for
// the rest of the game, and fights at ×1.5, or ×1.75 against a side with a Creature or Monster company in it (a
// neutral guard's beasts too), multiplied with the battle's other factors (R-258). The mark alone decides: led by the
// king or a hero of any realm, or in a garrison with no hero, the company fights at it; a company with no mark (any
// company raised, a band hired by another creed, a band hired before go-live: R-393) never does. The mark is an
// optional field of a saved company, so an older save still parses, and a save holding it parses strictly.
// Called directly: both battles (combatVsNPC and combatVsChar, tests/lib/a-battle-called-directly.ts) on a world the
// engine makes from KC_SEED, each side's strength ladder read for the factor its companies were given and its line;
// the bots' estimate (botBattleForce); the saved company's schema.
// Level 1 (unit): the battles called directly; no turn is played. Not lower: the factor is given inside each battle,
// to the rows of the companies on the field, from the foe's force there. Not higher: a whole turn adds nothing these
// battles don't read. The hire's mark and its keeping through a garrison, a Pick Up and a hand-over are the order
// cases' (tests/lib/recruit-hire-and-realm-works-order-cases.ts, tests/lib/item-and-army-order-cases.ts).
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import {
  aBattleAgainstTheProvince,
  aBattleBetweenHeroes,
  aFieldAndTheGroundBesideIt,
  aGuardMadeByTheTest,
  attackFrom,
  aWorld,
  type Company,
  companies,
  MELEE_AND_NO_DUEL,
  own,
  place,
  theTurnsContext,
} from '../lib/a-battle-called-directly.ts';
import { botBattleForce } from '../../src/engine/bots/intel.ts';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { ArmySchema } from '../../src/schemas/saved-game-state.ts';
import { strictIssues } from '../lib/strict-schema.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Each side's ladder, in the order the battle tells them (the attacker's first): the factor Condottieri gave each of
 *  its companies it reached, in the units stage. */
function theCondottieriOfEachSide(narrative: readonly NarrativeLine[]): number[][] {
  const sides: number[][] = [];
  for (const line of narrative) {
    const fact = line as {
      kind?: string;
      theUnitsModifiers?: readonly { reason: { kind: string; multiplier?: number } }[];
    };
    if (fact.kind === "a side's strength ladder begins") sides.push([]);
    const side = sides[sides.length - 1];
    if (!side || fact.kind !== "the strength ladder's units") continue;
    side.push(
      ...(fact.theUnitsModifiers ?? [])
        .filter((m) => m.reason.kind === 'condottieri')
        .map((m) => m.reason.multiplier ?? 0),
    );
  }
  return sides;
}

/** A company of Men-at-Arms the League hired (`marked`), or one raised. */
const aCompany = (marked: boolean, name = 'Hired Swords'): Company =>
  ({
    ...companies('Men-at-Arms', 1, 'Average', 'Human')[0],
    unitName: name,
    ...(marked ? { hiredByTheLeague: true } : {}),
  }) as Company;

/** Realm 0, of the creed given, attacks a guard of the companies given on a plain, its first hero (not the king)
 *  leading `host`. Its ladder's Condottieri, and the battle's Condottieri words. */
function aBattleAgainstAGuard(alignment: string, host: Company[], theGuards: Company[]) {
  const G = aWorld(SEED);
  const tc = theTurnsContext(G);
  const realm = G.players[0];
  const H = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  if (!realm || !H) throw new Error('could not stage: realm 0 has no hero but its king');
  realm.alignment = alignment;
  realm['discoveries'] = [];
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, from, 0);
  const guard = aGuardMadeByTheTest(G, field, theGuards);
  attackFrom(G, H, from, field);
  Object.assign(H, { armies: host, items: [], encounterPlan: MELEE_AND_NO_DUEL() });
  const { narrative, words } = aBattleAgainstTheProvince(tc, H, field, guard);
  return {
    attacker: theCondottieriOfEachSide(narrative)[0],
    words: words.filter((w) => w.includes('Condottieri —')),
  };
}

describe('the battle against a province', () => {
  test('a hired company of a Neutral hero’s host fights at ×1.5, the raised company beside it as it is', () => {
    const { attacker, words } = aBattleAgainstAGuard(
      'Neutral',
      [aCompany(true), aCompany(false, 'Raised Levy')],
      companies('Shieldwall Levies', 1, 'Green'),
    );
    expect(attacker).toEqual([1.5]);
    expect(words).toHaveLength(1);
    expect(words[0]).toMatch(/Condottieri — .*: 1 company hired by the League fights at ×1\.5\.$/);
  });
  test('against a guard with a Creature in it (a neutral guard’s beasts), ×1.75', () => {
    const { attacker, words } = aBattleAgainstAGuard(
      'Neutral',
      [aCompany(true)],
      [...companies('Shieldwall Levies', 1, 'Green'), ...companies('Great Bears', 1, 'Average')],
    );
    expect(attacker).toEqual([1.75]);
    expect(words[0]).toMatch(/1 company hired by the League fights at ×1\.75 against the beasts it faces\.$/);
  });
  test('the mark alone decides: a Divine hero leading a company the League once hired, ×1.5', () => {
    expect(
      aBattleAgainstAGuard('Divine', [aCompany(true)], companies('Shieldwall Levies', 1, 'Green')).attacker,
    ).toEqual([1.5]);
  });
  test('no mark, no factor: a Neutral host of raised companies', () => {
    expect(aBattleAgainstAGuard('Neutral', [aCompany(false)], companies('Shieldwall Levies', 1, 'Green'))).toEqual({
      attacker: [],
      words: [],
    });
  });
  test('a garrison with no hero: its hired company ×1.75 against a host with a Monster', () => {
    const G = aWorld(SEED);
    const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
    own(G, field, 1);
    const realm1 = G.players[1];
    const realm0 = G.players[0];
    const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
    if (!realm1 || !realm0 || !hero) throw new Error('could not stage: no realm 1, or realm 0 has no hero');
    realm1.alignment = 'Good';
    realm0['discoveries'] = [];
    realm1['discoveries'] = [];
    const garrison = [aCompany(true), aCompany(false, 'Raised Levy')];
    field.neutralDefenders = garrison;
    field.garrisonArmies = garrison;
    Object.assign(hero, {
      items: [],
      skills: { druid: 9 },
      hp: 40,
      maxHp: 40,
      armies: companies('Cave Trolls', 1, 'Green'),
      encounterPlan: MELEE_AND_NO_DUEL(),
    });
    attackFrom(G, hero, from, field);
    const { narrative } = aBattleAgainstTheProvince(theTurnsContext(G), hero, field, null);
    expect(theCondottieriOfEachSide(narrative)).toEqual([[], [1.75]]);
  });
});

describe('the battle between two heroes’ hosts', () => {
  test('each side’s hired companies: the attacker’s ×1.75 against a host with a Creature, the defender’s ×1.5', () => {
    const G = aWorld(SEED);
    const tc = theTurnsContext(G, 1);
    const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
    const king = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
    if (!hero || !king) throw new Error('could not stage: no hero in realm 0 or no king in realm 1');
    for (const [i, alignment] of [
      [0, 'Neutral'],
      [1, 'Pagan'],
    ] as const) {
      const realm = G.players[i];
      if (!realm) throw new Error(`could not stage: no realm ${String(i)}`);
      realm.alignment = alignment;
      realm['discoveries'] = [];
    }
    const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
    own(G, from, 0);
    own(G, field, 1);
    for (const c of [hero, king]) Object.assign(c, { items: [], encounterPlan: MELEE_AND_NO_DUEL() });
    hero.armies = [aCompany(true), aCompany(true, 'Second Swords')];
    king.armies = [aCompany(true, 'Old Hire'), ...companies('Great Bears', 1, 'Average')];
    king.skills = { ...king.skills, druid: 9 };
    attackFrom(G, hero, from, field);
    place(G, king, field);
    expect(theCondottieriOfEachSide(aBattleBetweenHeroes(tc, hero, king, field).narrative)).toEqual([
      [1.75, 1.75],
      [1.5],
    ]);
  });
});

describe('the bots’ estimate (botBattleForce)', () => {
  /** Realm 0 of the creed given: its hero's host of one company, hired by the League over raised, as realm 0 weighs
   *  it (the foe unknown: the ×1.5). */
  const theShareTheMarkAdds = (alignment: string) => {
    const b = aBotBoard(SEED);
    Object.assign(b.must(b.G.players[0], 'realm 0'), { alignment, race: 'Human' });
    const host = b.hero({ player: 0, at: b.must(b.ring1[0], 'neighbour'), troops: 1 });
    const G = b.state();
    const weighed = (marked: boolean) =>
      botBattleForce(
        theInputAComputerRealmPlansFrom(G, 0),
        { ...host, armies: host.armies.map((a) => ({ ...a, ...(marked ? { hiredByTheLeague: true } : {}) })) },
        null,
        'plain',
        { viewerPi: 0 },
      );
    return (weighed(true) / weighed(false)).toFixed(2);
  };
  test('a hired company counts the rule’s ×1.5, under a Neutral crown or any other', () => {
    expect({ neutral: theShareTheMarkAdds('Neutral'), good: theShareTheMarkAdds('Good') }).toEqual({
      neutral: '1.50',
      good: '1.50',
    });
  });
});

describe('the saved company', () => {
  test('a company holding the mark parses strictly; one without it too (an older save)', () => {
    const company = { type: 'Men-at-Arms', quality: 'Average', race: 'Human', unitName: 'Hired Swords' };
    expect(strictIssues(ArmySchema, { ...company, hiredByTheLeague: true })).toEqual([]);
    expect(strictIssues(ArmySchema, company)).toEqual([]);
  });
});
