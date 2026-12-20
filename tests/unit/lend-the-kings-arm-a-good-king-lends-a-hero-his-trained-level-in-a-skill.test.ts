// Lend the King's Arm (B-09c1 item 7; R-272, R-473): a Good realm's king names a hero of his realm and a skill. It costs
// no gold, but it is his king's order for the phase, and each kind of king's order is given once a turn (R-256). From
// that phase to the turn's end the hero counts his own trained level in the skill and the king's added to it, up to 9,
// and the king counts it at 0. The sum opens the hero's passive mastery perks (Melee 8's, Druid 6's half wages), never
// a mastery order (Challenge, Rampage…), which reads his trained level; neither trained level changes.
// The turn refuses, each with a line: a king of another creed, a hero who isn't the king, a hero not named or named but
// fallen or of another realm, the king himself, a skill not named or one the king holds no level in.
// Level 1 (unit): the resolver called directly on a world the engine makes from a fixed seed
// (tests/lib/a-battle-called-directly.ts), then the skill the turn reads (effStat) and the new turn's first stage. Not
// lower: the rule is the resolver writing the lend on the two heroes and the skill reader reading it, which a static
// test can't run. Not higher: a whole turn adds nothing either reads.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { effStat } from '../../src/engine/heroes/effective-skills-and-hidden-heroes.ts';
import { resolveResearchOrder } from '../../src/engine/orders/research-and-practice-orders-discoveries-skill-drills-and-rest.ts';
import {
  perkTier,
  skillLevel,
  theTrainedLevelAMasteryReads,
  theTrainedLevelTheSaveHolds,
} from '../../src/engine/titles/perks.ts';
import { newTurnCounterKingSuccessionSummonsAndSpellsEndAndTheGrandDesigns } from '../../src/engine/turn/new-turn-counter-king-succession-summons-and-spells-end-and-the-grand-designs.ts';
import { aWorld, theTurnsContext, type World } from '../lib/a-battle-called-directly.ts';

const SEED = 1;
// the resolver, or null before it is written (so the skill cases below fail on their own)
const theResolversModule =
  await import('../../src/engine/orders/alignment/lend-the-kings-arm-a-good-kings-order-to-lend-a-hero-his-level-in-a-skill.ts').catch(
    () => null,
  );
// the bots' lend, or null before it is written
const theBotsModule = await import('../../src/engine/bots/missions.ts').then((m) =>
  'theKingsArmABotsKingLends' in m ? m : null,
);

type Facts = ({ kind: string } & Record<string, unknown>)[];

/** Realm 0 (of the creed given; Good by default) with its king at Melee 4 and Tactical 3, and its hero who isn't the
 *  king at Melee 1 (or the level given) and Tactical 0; realm 1's hero beside. */
function aRealm(opts: { creed?: string; herosMelee?: number } = {}) {
  const G: World = aWorld(SEED);
  G.players.forEach((realm, i) => {
    realm.alignment = i === 0 ? (opts.creed ?? 'Good') : 'Neutral';
    Object.assign(realm, { discoveries: [] });
  });
  Object.assign(G, { _minorHolders: {} });
  const king = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  const theirs = G.characters.find((c) => c.alive && c.player === 1);
  if (!king || !hero || !theirs) throw new Error('the world has no king and hero of realm 0, or no hero of realm 1');
  for (const c of G.characters) Object.assign(c, { items: [], location: -1 });
  Object.assign(king, { skills: { melee: 4, tactical: 3 } });
  Object.assign(hero, { skills: { melee: opts.herosMelee ?? 1 } });
  return { G, king, hero, theirs, tc: theTurnsContext(G, 1) };
}

/** The king (or the hero given) gives Lend the King's Arm naming the target and the skill: the lines' facts. */
function lend(r: ReturnType<typeof aRealm>, target: string, skill: string, giver = r.king): Facts {
  if (!theResolversModule) throw new Error('Lend the King’s Arm has no resolver');
  const before = r.tc.turnLog.length;
  theResolversModule.resolveLendTheKingsArmOrder(r.tc as never, giver as never, target, skill, r.G.players[0] as never);
  return r.tc.turnLog.slice(before).map((l) => l['fact'] as { kind: string } & Record<string, unknown>);
}

const melee = (r: ReturnType<typeof aRealm>, c: unknown) => effStat(r.tc as never, c as never, 'melee');

describe("resolveLendTheKingsArmOrder: the hero adds the king's level to his own, the king counts 0", () => {
  test('Melee 4 lent to Melee 1: the hero counts 5, the king 0; their trained levels stay; a line says so', () => {
    const r = aRealm();
    const facts = lend(r, String(r.hero.id), 'melee');
    expect([melee(r, r.hero), melee(r, r.king)]).toEqual([5, 0]);
    expect([r.hero.skills?.['melee'], r.king.skills?.['melee']]).toEqual([1, 4]);
    expect(facts).toEqual([
      {
        kind: 'the king lends a hero his arm',
        heroName: r.king.name,
        otherName: r.hero.name,
        skill: 'melee',
        level: 4,
      },
    ]);
  });
  test('his own Melee 6 and the king’s 4 make 10: he counts 9, the most a skill is trained to, as a trained 9 counts', () => {
    // (a trained level counts at most 5 in what it does, the levels past 5 buying the mastery perks: R-261)
    const r = aRealm({ herosMelee: 6 });
    lend(r, String(r.hero.id), 'melee');
    expect({
      fights: melee(r, r.hero),
      perk: theTrainedLevelAMasteryReads(r.hero as never, 'melee'),
      tier: perkTier(r.hero as never, 'melee'),
    }).toEqual({ fights: 5, perk: 9, tier: 4 });
  });
  test('only the skill lent: the hero’s Tactical and the king’s stay as they are', () => {
    const r = aRealm();
    lend(r, String(r.hero.id), 'melee');
    expect([effStat(r.tc as never, r.hero as never, 'tactical'), effStat(r.tc as never, r.king as never, 'tactical')])
      // Good's own rule: Tactical 3 counts one higher
      .toEqual([0, 4]);
  });
  test('the arm comes back as the new turn begins: each counts his own again', () => {
    const r = aRealm();
    lend(r, String(r.hero.id), 'melee');
    newTurnCounterKingSuccessionSummonsAndSpellsEndAndTheGrandDesigns(r.tc as never);
    expect([melee(r, r.hero), melee(r, r.king)]).toEqual([1, 4]);
  });
  test('once a turn (R-256): a second lend that turn is refused, and the first stands', () => {
    const r = aRealm();
    lend(r, String(r.hero.id), 'melee');
    const facts = lend(r, String(r.hero.id), 'tactical');
    expect(facts.map((f) => f.kind)).toEqual(["the king has already given a king's order of this kind this turn"]);
    expect([melee(r, r.hero), effStat(r.tc as never, r.hero as never, 'tactical')]).toEqual([5, 0]);
  });
});

describe('refused, each with a line, and no skill changes', () => {
  test.for([
    ['a Neutral king', { creed: 'Neutral' }, 'hero', 'melee', "only a Good crown lends the king's arm"],
    ['a hero who isn’t the king', {}, 'hero as giver', 'melee', 'only the king lends his arm'],
    ['a hero not named', {}, 'nobody', 'melee', "a Lend the King's Arm order names no hero"],
    ['the king himself', {}, 'king', 'melee', 'the king cannot lend his arm to himself'],
    ['a hero of another realm', {}, 'theirs', 'melee', 'the king lends his arm only to a hero of his realm'],
    ['a fallen hero', {}, 'fallen', 'melee', 'the king cannot lend his arm to a fallen hero'],
    ['no skill', {}, 'hero', 'singing', "a Lend the King's Arm order names no skill"],
    ['a skill the king holds no level in', {}, 'hero', 'archery', 'the king holds no level in the skill to lend'],
  ] as const)('%s', ([, staged, who, skill, kind]) => {
    const r = aRealm(staged);
    if (who === 'fallen') Object.assign(r.hero, { alive: false });
    const target =
      who === 'nobody' ? '9999' : String((who === 'king' ? r.king : who === 'theirs' ? r.theirs : r.hero).id);
    const facts = lend(r, target, skill, who === 'hero as giver' ? r.hero : r.king);
    expect(facts.map((f) => f.kind)).toEqual([kind]);
    expect(melee(r, r.king)).toBe(4);
  });
});

describe("theKingsArmABotsKingLends: a bot's king who leads no companies lends his Tactical to the hero who leads the most", () => {
  const aCompany = [{ type: 'Spearmen', quality: 'Average' }];
  const king = { id: 1, name: 'King Odo', isKing: true, alive: true, skills: { tactical: 4 }, armies: [] };
  const hero = (id: number, tactical: number, armies: readonly unknown[] = aCompany) => ({
    id,
    name: `Sir ${String(id)}`,
    isKing: false,
    alive: true,
    skills: { tactical },
    armies,
  });
  const lends = (k: object, heroes: readonly object[]) => {
    if (!theBotsModule) throw new Error('the bots have no lend');
    return theBotsModule.theKingsArmABotsKingLends(k as never, heroes as never);
  };
  test('to the hero who leads the most companies, whatever his own level (R-475)', () => {
    expect(lends(king, [king, hero(2, 4, [...aCompany, ...aCompany]), hero(3, 0), hero(4, 0, [])])).toEqual({
      action: 'lend_arm',
      target: '2',
      extra: 'tactical',
      desc: "Lend the King's Arm — Tactical 4 to Sir 2",
    });
  });
  test.for([
    ['the king leads companies', { ...king, armies: aCompany }, [hero(2, 0)]],
    ['the king holds no Tactical', { ...king, skills: {} }, [hero(2, 0)]],
    ['no hero who leads companies', king, [hero(2, 0, [])]],
  ] as const)('none when %s', ([, k, heroes]) => {
    expect(lends(k, heroes)).toBeNull();
  });
});

describe('every rule that reads a skill’s level for its effect reads the lent level; the masteries the trained one', () => {
  /** Research by the hero given (the king or his hero), King's Sage 3 lent or not: whether it is refused for no Sage. */
  function researchRefused(who: 'king' | 'hero', lent: boolean): boolean {
    const r = aRealm();
    Object.assign(r.king, { skills: { ...r.king.skills, sage: 3 } });
    if (lent) lend(r, String(r.hero.id), 'sage');
    const c = who === 'king' ? r.king : r.hero;
    const before = r.tc.turnLog.length;
    resolveResearchOrder(r.tc as never, c as never, 1, '', r.G.players[0] as never);
    return r.tc.turnLog
      .slice(before)
      .some((l) => (l['fact'] as { kind: string }).kind === 'a hero without Sage learning cannot research');
  }
  test('Research: the hero lent Sage 3 researches, and the king who lent it cannot', () => {
    expect([researchRefused('hero', false), researchRefused('king', false)]).toEqual([true, false]);
    expect([researchRefused('hero', true), researchRefused('king', true)]).toEqual([false, true]);
  });
  test('a passive mastery perk reads the sum, a mastery order the trained level (R-473, R-474)', () => {
    // Melee 4 lent to Melee 4: he fights at 8 and holds Melee 8's perk (tier 3), but no Challenge (Melee 7)
    const r = aRealm({ herosMelee: 4 });
    lend(r, String(r.hero.id), 'melee');
    const as = (c: unknown) => ({
      fights: skillLevel(c as never, 'melee'),
      perk: theTrainedLevelAMasteryReads(c as never, 'melee'),
      tier: perkTier(c as never, 'melee'),
      order: theTrainedLevelTheSaveHolds(c as never, 'melee'),
    });
    // the king fights at 0 but keeps his own masteries, as his trained level does
    expect({ hero: as(r.hero), king: as(r.king) }).toEqual({
      hero: { fights: 8, perk: 8, tier: 3, order: 4 },
      king: { fights: 0, perk: 4, tier: 0, order: 4 },
    });
  });
});
