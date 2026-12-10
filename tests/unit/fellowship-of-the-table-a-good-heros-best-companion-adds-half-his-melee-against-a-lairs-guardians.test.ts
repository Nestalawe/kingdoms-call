// Fellowship of the Table in a lair (B-09c1 item 4; R-268, R-270): a hero serving a Good realm who fights a lair's
// guardians counts, on top of his Melee, half the effective Melee (his items and the auras on him included) of the best
// of his companions (another living hero of his realm or of its allies in his province), rounded up, as an item's bonus
// counts, within Melee's ceiling of 9. Only against a lair's guardians, and only Melee: the report's effective skill and
// every other fight count no companion. The companion's Melee is read as it stands anywhere (never against the lair
// again, so a companion's own companions are never asked). The search's fight (pcCharCombatant via resolveEncounter)
// says so in a line, and Hunting Rumours' odds (simulateLairOdds) fight copies of the hero that count the same
// companions, never the hero himself.
// Level 1 (unit): effStat on a staged turn; resolveEncounter and simulateLairOdds on a world the engine makes from a
// fixed seed (tests/lib/personal-combat.ts), the fighter they build read by a spy on its builder, the fight itself
// stood in. Not lower: the rule is the registry's runner handed the companions by the skill's reader, which a static
// test can't run. Not higher: a turn adds nothing the rule reads.
import { afterEach, describe, expect, test, vi } from 'vitest';
import { clone, personalCombatEngine } from '../lib/personal-combat.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';
import type { Character } from '../../src/schemas/saved-game-state.ts';
import type { AFighterInAPersonalCombat } from '../../src/engine/personal-combat/helpers.ts';

const pc = await personalCombatEngine();
const tc = pc.turnContext as unknown as TurnContext;
const { effStat } = await import('../../src/engine/heroes/effective-skills-and-hidden-heroes.ts');
const lair = await import('../../src/engine/personal-combat/lair-guardians-and-the-odds.ts');
const builders = await import('../../src/engine/personal-combat/speed-encounter-plans-and-combatants.ts');
const theFight = await import('../../src/engine/personal-combat/resolve-personal-combat.ts');
/** The fighter's builder itself (a spy wraps it, never a spy). */
const THE_BUILDER = builders.pcCharCombatant;

const LAIR = "against a lair's guardians";
const A_BLADE = (bonus: number) => ({ name: `a +${String(bonus)} blade`, effect: { stat: 'melee', bonus }, tier: 1 });
const THE_CROWN = { name: 'Crown of Command', effect: { stat: 'aura', bonus: 1 }, tier: 4 };

// ── effStat against a lair's guardians, on a staged turn ────────────────────────────────────────────────────────────
// Realm 0 is the searcher's, realm 1 allied to it, realm 2 Good at peace with it. Province 5.
/** A made-up hero: his id, realm, Melee, items and province. */
/** A made-up item: its name, its effect and its tier. */
interface AnItem {
  name: string;
  effect: { stat: string; bonus: number };
  tier: number;
}
const aHero = (id: number, player: number, melee: number, items: AnItem[] = [], location = 5) => ({
  id,
  name: `Hero ${String(id)}`,
  player,
  location,
  alive: true,
  skills: { melee, archery: melee },
  items,
});
/** The searcher's Melee and Archery against a lair's guardians and anywhere else, beside the heroes given, his realm
 *  of the alignment given. */
function hisSkills(searcher: ReturnType<typeof aHero>, others: ReturnType<typeof aHero>[], realm = 'Good') {
  const turn = {
    G: {
      turn: 4,
      characters: [searcher, ...others],
      players: [{ alignment: realm }, { alignment: 'Neutral' }, { alignment: 'Good' }],
      relations: { '0-1': 'allied', '0-2': 'neutral' },
    },
  };
  return {
    melee: effStat(turn, searcher, 'melee', LAIR),
    anywhere: effStat(turn, searcher, 'melee'),
    archery: effStat(turn, searcher, 'archery', LAIR),
  };
}

describe("effStat: a Good hero's Melee against a lair's guardians counts half his best companion's", () => {
  test.for([
    ['a companion of Melee 3: half, rounded up, is 2', 3, [aHero(2, 0, 3)], 'Good', 5],
    ['the best of two (2 and 5): 3', 3, [aHero(2, 0, 2), aHero(3, 0, 5)], 'Good', 6],
    ['his items count: Melee 3 with a +2 blade is 5, so 3', 3, [aHero(2, 0, 3, [A_BLADE(2)])], 'Good', 6],
    [
      'an ally’s companion, the Crown his realm’s hero wears on him: 2 +1, so 2',
      3,
      [aHero(2, 1, 2), aHero(3, 1, 0, [THE_CROWN])],
      'Good',
      5,
    ],
    ['the ceiling of 9: 5 with a +3 blade and a companion of 5 counts 9', 5, [aHero(2, 0, 5)], 'Good', 9],
    ['a companion of Melee 0 adds nothing', 3, [aHero(2, 0, 0)], 'Good', 3],
    ['a Good realm at peace with his: no companion', 3, [aHero(2, 2, 5)], 'Good', 3],
    ['a companion in another province: none', 3, [aHero(2, 0, 5, [], 9)], 'Good', 3],
    ['a Neutral realm’s hero: none', 3, [aHero(2, 0, 5)], 'Neutral', 3],
  ] as const)('%s', ([, melee, others, realm, expected]) => {
    const searcher = aHero(1, 0, melee, melee === 5 ? [A_BLADE(3)] : []);
    expect(hisSkills(searcher, [...others], realm).melee).toBe(expected);
  });
  test('only against a lair’s guardians, and only Melee', () => {
    const theSkills = hisSkills(aHero(1, 0, 3), [aHero(2, 0, 5)]);
    expect([theSkills.anywhere, theSkills.archery]).toEqual([3, 3]);
  });
});

// ── the search's fight and Hunting Rumours' odds, on a world the engine made ───────────────────────────────────────
afterEach(() => {
  vi.restoreAllMocks();
});
/** The world's hero (realm Good), Melee 3, alone in his province but for the companions given (of his realm, at Melee
 *  given): the hero, and a function putting the world back as it was. */
function aSearcher(companions: number[]) {
  const G = tc.G as unknown as { characters: Character[]; players: { alignment?: string }[] };
  const was = { characters: G.characters.slice(), alignments: G.players.map((p) => p.alignment) };
  const hero = G.characters.find((c) => c.id === pc.base.id);
  if (hero?.player == null) throw new Error('no hero');
  for (const c of G.characters) if (c !== hero && c.location === hero.location) Object.assign(c, { location: -1 });
  Object.assign(hero, { skills: { ...hero.skills, melee: 3 }, items: [], vow: null });
  G.players.forEach((p, i) => (p.alignment = i === hero.player ? 'Good' : 'Neutral'));
  companions.forEach((melee, i) =>
    G.characters.push({
      ...clone(hero),
      id: (9100 + i) as Character['id'],
      name: `Sir Companion ${String(i)}`,
      skills: { ...hero.skills, melee },
    }),
  );
  return {
    hero,
    restore: () => {
      G.characters.splice(0, G.characters.length, ...was.characters);
      G.players.forEach((p, i) => Object.assign(p, { alignment: was.alignments[i] }));
    },
  };
}
/** The Melee of each hero fighter pcCharCombatant builds while fn runs, the fight itself stood in (a draw). */
function theFightersMelee<T>(fn: () => T) {
  vi.restoreAllMocks();
  const build = THE_BUILDER;
  const melee: number[] = [];
  vi.spyOn(builders, 'pcCharCombatant').mockImplementation((context, ch, theSituation) => {
    const f = build(context, ch, theSituation);
    melee.push(f.melee);
    return f;
  });
  vi.spyOn(theFight, 'resolvePersonalCombat').mockImplementation((_c: unknown, A: AFighterInAPersonalCombat) => ({
    winner: null,
    loser: null,
    fledBy: null,
    parley: false,
    stoleBy: null,
    aHp: A.hp,
    bHp: 10,
    narrative: [],
  }));
  const out = pc.pinned(0.5, fn);
  return { melee, out };
}
const aLair = () => ({
  name: 'Made-up Ruin',
  monster: { name: 'Made-up Ogre', cat: 'humanoid', power: 'Weak', hp: 20, melee: 2 },
  hoardItems: [],
  _hoardV2: true,
});

describe("the search's fight and Hunting Rumours' odds count the same companions", () => {
  test('the search: he fights at 3 + 2, and a line names his companion and the levels', () => {
    const S = aSearcher([3]);
    try {
      const { melee, out } = theFightersMelee(() =>
        lair.resolveEncounter(tc, S.hero, aLair(), { name: 'Made-up Vale' }, ['ME'], null, () => 0, null),
      );
      expect(melee).toEqual([5]);
      expect(out.narrative.filter((l) => typeof l !== 'string' && l.kind.includes('companion'))).toEqual([
        {
          kind: "a hero's companion fights beside him against a lair's guardians",
          heroName: S.hero.name,
          companionName: 'Sir Companion 0',
          theMeleeLevelsMore: 2,
        },
      ]);
    } finally {
      S.restore();
    }
  });
  test('an ally’s hero hidden by Invisibility still fights beside him, but the line names him only as an unseen friend', () => {
    const S = aSearcher([3]);
    const G = tc.G as unknown as { turn: number; relations?: Record<string, string>; characters: Character[] };
    const wasRelations = G.relations;
    try {
      // the companion serves an allied realm, and cast Invisibility this turn (R-158: he leads no companies)
      const ally = (S.hero.player ?? 0) === 0 ? 1 : 0;
      const companion = G.characters.find((c) => c.name === 'Sir Companion 0');
      if (!companion) throw new Error('no companion');
      Object.assign(companion, { player: ally, armies: [], _invisTurn: G.turn });
      const [a, b] = [Math.min(ally, S.hero.player ?? 0), Math.max(ally, S.hero.player ?? 0)];
      G.relations = { ...wasRelations, [`${String(a)}-${String(b)}`]: 'allied' };
      const { melee, out } = theFightersMelee(() =>
        lair.resolveEncounter(tc, S.hero, aLair(), { name: 'Made-up Vale' }, ['ME'], null, () => 0, null),
      );
      expect(melee, 'he is a companion all the same').toEqual([5]);
      expect(out.narrative.filter((l) => typeof l !== 'string' && l.kind.includes('companion'))).toEqual([
        {
          kind: "a hero's companion fights beside him against a lair's guardians",
          heroName: S.hero.name,
          companionName: null,
          theMeleeLevelsMore: 2,
        },
      ]);
    } finally {
      if (wasRelations) G.relations = wasRelations;
      else delete G.relations;
      S.restore();
    }
  });
  test('the odds: each copy of him fights at 3 + 2 beside his companion', () => {
    const S = aSearcher([3]);
    try {
      expect(theFightersMelee(() => lair.simulateLairOdds(tc, S.hero, aLair() as never, 2)).melee).toEqual([5, 5]);
    } finally {
      S.restore();
    }
  });
  test('alone, a copy of him is not his own companion: 3, as in the search', () => {
    const S = aSearcher([]);
    try {
      expect(theFightersMelee(() => lair.simulateLairOdds(tc, S.hero, aLair() as never, 2)).melee).toEqual([3, 3]);
      const { melee, out } = theFightersMelee(() =>
        lair.resolveEncounter(tc, S.hero, aLair(), { name: 'Made-up Vale' }, ['ME'], null, () => 0, null),
      );
      expect(melee).toEqual([3]);
      expect(out.narrative.some((l) => typeof l !== 'string' && l.kind.includes('companion'))).toBe(false);
    } finally {
      S.restore();
    }
  });
});
