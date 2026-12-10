// A hero sworn to the Quest fights a lair's guardians two levels higher, and keeps half its gold (B-09b item 7: the
// Vow of the Quest; R-260, R-261). Its boon: a hero of a Good realm who holds the Vow of the Quest counts his Melee and
// Archery 2 levels higher against a lair's guardians, as an item's bonus counts, within their ceiling of 9; anywhere
// else (a battle, a duel, an Encounter with another hero) they count as trained. Its bond: of the gold he wins from a
// lair he keeps half, rounded down. Read through effStat in each situation, the fighter personal combat builds of him
// (pcCharCombatant) at a lair and elsewhere, and the registry's runner of the bond, on a staged made-up hero.
// Level 1 (unit): the engine's functions called on a staged world. Not lower: the rule is the registry's runner handed
// the realm's alignment and the hero's vow by effStat's caller, which no static check can run. A whole turn's lair is
// tests/lib/explore-and-search-order-cases.ts' case of the Quest's gold.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { KC_SEASONS } from '../../src/content/kingdoms-call-data.ts';
import { generateBotSetups, isBotRow } from '../../src/engine/bots/setup.ts';
import { effStat } from '../../src/engine/heroes/effective-skills-and-hidden-heroes.ts';
import { pcCharCombatant } from '../../src/engine/personal-combat/speed-encounter-plans-and-combatants.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { theShareOfALairsGoldASwornHerosBondLetsHimKeep } from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';
import { createTurnContext } from '../../src/engine/turn/context.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import type { Character } from '../../src/schemas/saved-game-state.ts';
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
 *  Cautious (no rage), his realm holding no discovery and no title, sworn to the vow given (none: no vow), alone in his
 *  province (no companion beside him: Fellowship of the Table, B-09c1 item 4, would add to his Melee at a lair). */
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
  for (const c of G.characters) if (c !== hero && c.location === hero.location) Object.assign(c, { location: -1 });
  return { tc: tc as never, hero };
}

/** His fighter's Melee and Archery and their raw levels, as personal combat builds him in the situation given. */
function hisFighter(s: ReturnType<typeof aStagedHero>, theSituation: string): readonly (number | undefined)[] {
  const was = kcRng.use(() => 0.5);
  try {
    const f = pcCharCombatant(s.tc, s.hero, theSituation as never);
    return [f.melee, f.archery, f.meleeRaw, f.archeryRaw];
  } finally {
    kcRng.use(was);
  }
}

describe("the boon: his Melee and Archery count 2 levels higher against a lair's guardians", () => {
  test.for([
    ['Melee 3 and Archery 0 count 5 and 2 at a lair', 3, 0, LAIR, [5, 2]],
    // his trained levels count to 5, and the vow's 2 on top, as an item's +2 would (R-261)
    ['Melee 8 and Archery 9 count 7 at a lair, as an item’s +2 would (R-261)', 8, 9, LAIR, [7, 7]],
    ['in a personal combat with another hero they count as trained', 3, 0, ELSEWHERE, [3, 0]],
    ['anywhere else they count as trained', 3, 0, 'any', [3, 0]],
  ] as const)('%s', ([, melee, archery, where, counted]) => {
    const s = aStagedHero(melee, archery, 'quest');
    expect([effStat(s.tc, s.hero, 'melee', where), effStat(s.tc, s.hero, 'archery', where)]).toEqual(counted);
  });
  test('his other skills count as trained at a lair (Tactical 0 stays 0, his trained levels unchanged)', () => {
    const s = aStagedHero(3, 1, 'quest');
    expect(effStat(s.tc, s.hero, 'tactical', LAIR)).toBe(0);
    expect(s.hero.skills).toEqual({ melee: 3, archery: 1, tactical: 0 });
  });
  test.for([
    ['a hero of no vow', undefined, 'Good'],
    ['a hero sworn to another vow (the Champion)', 'champion', 'Good'],
    ['a hero holding the Quest who serves a Neutral realm (R-260)', 'quest', 'Neutral'],
  ] as const)('%s gains nothing at a lair', ([, vow, theRealms]) => {
    const s = aStagedHero(3, 0, vow, theRealms);
    expect([effStat(s.tc, s.hero, 'melee', LAIR), effStat(s.tc, s.hero, 'archery', LAIR)]).toEqual([3, 0]);
  });
  test('the fighter personal combat builds of him at a lair fights at the levels; elsewhere as trained', () => {
    expect(hisFighter(aStagedHero(3, 0, 'quest'), LAIR)).toEqual([5, 2, 5, 2]);
    expect(hisFighter(aStagedHero(3, 0, 'quest'), ELSEWHERE)).toEqual([3, 0, 3, 0]);
    expect(hisFighter(aStagedHero(3, 0, undefined), LAIR)).toEqual([3, 0, 3, 0]);
    // a master's raw levels (his damage) stay his trained 8 and 9, the higher of the two
    expect(hisFighter(aStagedHero(8, 9, 'quest'), LAIR)).toEqual([7, 7, 8, 9]);
  });
});

describe('the bond: of the gold he wins from a lair he keeps half', () => {
  test("the Quest's bond lets him keep half; no other vow's bond cuts a lair's gold", () => {
    expect(theShareOfALairsGoldASwornHerosBondLetsHimKeep('quest')).toBe(0.5);
    for (const vow of ['banner', 'champion', 'mercy', 'lore'] as const)
      expect(theShareOfALairsGoldASwornHerosBondLetsHimKeep(vow), vow).toBeNull();
    expect(theShareOfALairsGoldASwornHerosBondLetsHimKeep(null)).toBeNull();
  });
});
