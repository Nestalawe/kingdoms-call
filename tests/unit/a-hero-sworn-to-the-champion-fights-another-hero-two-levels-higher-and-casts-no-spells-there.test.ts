// A hero sworn to the Champion fights another hero two levels higher, and casts no spells there (B-09b item 9: the
// Vow of the Champion; R-260, R-261). Its boon: a hero of a Good realm who holds the Vow of the Champion counts his
// Melee and Archery 2 levels higher in a personal combat with another hero outside a battle's duel (an Encounter, a
// Challenge, a pursuit, an ambush), as an item's bonus counts, within their ceiling of 9; at a lair, in a battle's duel
// and anywhere else they count as trained. Its bond: in those fights he casts no spell; a round his plan gives to a
// spell he fights on instead, and the fight's lines say why. Read through effStat in each situation, the fighter
// personal combat builds of him (pcCharCombatant), and his action (pcAct) on a spell's tactic, on a staged made-up hero.
// Level 1 (unit): the engine's functions called on a staged world. Not lower: the rule is the registry's runners
// handed the realm's alignment, the hero's vow and the fight's situation by the engine, which no static check can run.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { KC_SEASONS } from '../../src/content/kingdoms-call-data.ts';
import { generateBotSetups, isBotRow } from '../../src/engine/bots/setup.ts';
import { effStat } from '../../src/engine/heroes/effective-skills-and-hidden-heroes.ts';
import { pcCharCombatant } from '../../src/engine/personal-combat/speed-encounter-plans-and-combatants.ts';
import { pcAct } from '../../src/engine/personal-combat/tactics-combat-items-and-actions.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { createTurnContext } from '../../src/engine/turn/context.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import type { Character } from '../../src/schemas/saved-game-state.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import { addTheFieldsResolveTurnAdds } from '../lib/the-fields-resolve-turn-adds-to-the-turns-context.ts';
// A world of two bot realms, made by the engine from a fixed seed, kept as JSON: each case stages a fresh copy. The
// realms' alignments are pinned below (KD-691: the seed's world deals them again whenever the deal changes).
kcRng.seed(1);
const THE_WORLD = JSON.stringify(
  generateNewGame(
    generateBotSetups([], 2, 0).map((b) => ({ ...b, gamePlayerId: 'gp' + String(b.id), name: b.kingdomName })),
    { cols: 10, rows: 6 },
    999,
    { seaPct: 10 },
  ),
);

const LAIR = "against a lair's guardians";
const ELSEWHERE = "in personal combat outside a battle's duel";

/** Realm 1 (of the alignment given) and its first hero who isn't its king: Melee and Archery as given, no items,
 *  Cautious (no rage), his realm holding no discovery and no title, sworn to the vow given (none: no vow), with no hero of his realm beside him (no companion: Fellowship of the Table,
 *  B-09c1 item 4, would add to his Melee at a lair). */
function aStagedHero(
  melee: number,
  archery: number,
  vow: string | undefined,
  theRealmsAlignment = 'Good',
): { readonly tc: never; readonly hero: Character } {
  const G = JSON.parse(THE_WORLD) as {
    characters: Character[];
    players: { discoveries: unknown[]; alignment: string }[];
  } & Record<string, unknown>;
  const tc = addTheFieldsResolveTurnAdds(createTurnContext(G as never, [], 3), { KC_SEASONS, isBotRow });
  const hero = G.characters.find((c) => c.alive && c.player === 1 && !c.isKing);
  if (!hero) throw new Error('the world has no hero in realm 1');
  for (const p of G.players) {
    p.discoveries = [];
    p.alignment = 'Neutral';
  }
  const theRealm = G.players[1];
  if (!theRealm) throw new Error('the world has no realm 1');
  theRealm.alignment = theRealmsAlignment;
  G['_minorHolders'] = {};
  Object.assign(hero, { skills: { melee, archery, tactical: 0 }, items: [], temper: 'Cautious', vow });
  for (const c of G.characters)
    if (c !== hero && c.player === hero.player && c.location === hero.location) Object.assign(c, { location: -1 });
  return { tc: tc as never, hero };
}

/** His fighter's Melee and Archery, as personal combat builds him in the situation given. */
function hisFighter(s: ReturnType<typeof aStagedHero>, theSituation: string): readonly number[] {
  const was = kcRng.use(() => 0.5);
  try {
    const f = pcCharCombatant(s.tc, s.hero, theSituation as never);
    return [f.melee, f.archery];
  } finally {
    kcRng.use(was);
  }
}

/** The kinds of the lines his one action on a spell's tactic writes, in the situation given: he knows Elemental 3, his
 *  plan is a spell, his foe realm 0's king a step away (the spell's range); the dice pinned at 0.5. */
function hisSpellsRound(s: ReturnType<typeof aStagedHero>, theSituation: string): string[] {
  const G = (s.tc as unknown as { G: { characters: Character[] } }).G;
  const theKing = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  if (!theKing) throw new Error('the world has no king in realm 0');
  Object.assign(s.hero.skills, { elemental: 3 });
  const narrative: NarrativeLine[] = [];
  const was = kcRng.use(() => 0.5);
  try {
    const he = pcCharCombatant(s.tc, s.hero, theSituation as never);
    const foe = pcCharCombatant(s.tc, theKing, theSituation as never);
    Object.assign(he, { tactics: ['CA'], tacIdx: 0 });
    pcAct(s.tc, he, foe, narrative, { range: 'spell' });
  } finally {
    kcRng.use(was);
  }
  return narrative.map((l) => (typeof l === 'string' ? l : l.kind));
}
const THE_BONDS_LINE = "a sworn hero's vow forbids him a spell, and he fights on";
const THE_SPELLS_LINE = "the caster calls on a school's arts, weaving a spell";

describe("the boon: his Melee and Archery count 2 levels higher against another hero outside a battle's duel", () => {
  test.for([
    ['Melee 3 and Archery 0 count 5 and 2 against another hero', 3, 0, ELSEWHERE, [5, 2]],
    ['Melee 8 and Archery 9 count 7, as an item’s +2 would (R-261)', 8, 9, ELSEWHERE, [7, 7]],
    ['at a lair they count as trained (the guardians are no hero)', 3, 0, LAIR, [3, 0]],
    ["in a battle's duel and anywhere else they count as trained", 3, 0, 'any', [3, 0]],
  ] as const)('%s', ([, melee, archery, where, counted]) => {
    const s = aStagedHero(melee, archery, 'champion');
    expect([effStat(s.tc, s.hero, 'melee', where), effStat(s.tc, s.hero, 'archery', where)]).toEqual(counted);
  });
  test.for([
    ['a hero of no vow', undefined, 'Good'],
    ['a hero sworn to another vow (the Quest)', 'quest', 'Good'],
    ['a hero holding the Champion who serves a Neutral realm (R-260)', 'champion', 'Neutral'],
  ] as const)('%s gains nothing against another hero', ([, vow, theRealms]) => {
    const s = aStagedHero(3, 0, vow, theRealms);
    expect([effStat(s.tc, s.hero, 'melee', ELSEWHERE), effStat(s.tc, s.hero, 'archery', ELSEWHERE)]).toEqual([3, 0]);
  });
  test('the fighter personal combat builds of him against another hero fights at the levels; elsewhere as trained', () => {
    expect(hisFighter(aStagedHero(3, 0, 'champion'), ELSEWHERE)).toEqual([5, 2]);
    expect(hisFighter(aStagedHero(3, 0, 'champion'), 'any')).toEqual([3, 0]);
    expect(hisFighter(aStagedHero(3, 0, 'champion'), LAIR)).toEqual([3, 0]);
  });
});

describe('the bond: he casts no spell in those fights', () => {
  test('against another hero outside a battle’s duel, a round his plan gives to a spell he fights on instead', () => {
    const kinds = hisSpellsRound(aStagedHero(3, 0, 'champion'), ELSEWHERE);
    expect(kinds).toContain(THE_BONDS_LINE);
    expect(kinds).not.toContain(THE_SPELLS_LINE);
  });
  test.for([
    ["in a battle's duel", 'champion', 'any'],
    ['at a lair', 'champion', LAIR],
    ['a hero of no vow against another hero', undefined, ELSEWHERE],
    ['a hero sworn to the Quest against another hero', 'quest', ELSEWHERE],
  ] as const)('%s: no bond holds back his spell', ([, vow, where]) => {
    const kinds = hisSpellsRound(aStagedHero(3, 0, vow), where);
    expect(kinds).not.toContain(THE_BONDS_LINE);
    expect(kinds, 'he weaves his spell').toContain(THE_SPELLS_LINE);
  });
});
