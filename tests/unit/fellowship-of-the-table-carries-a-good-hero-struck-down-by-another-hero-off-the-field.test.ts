// Fellowship of the Table in a duel (B-09c1 item 3; R-268, R-269): a hero serving a Good realm struck down in a fight
// with another hero (a battle's duel, an Encounter, a Challenge, a pursuit, the Defend ambush: the death's caller says
// so) while a companion stands in his province is not slain: his companions carry him off the field with 1 HP, and he
// loses one of his magic items, at random, to the hero who struck him down (a Mithril relic never passes). With no
// companion, in a fight of another kind (an assassin's blade, a lair), or serving a realm of another creed, he dies as
// before. Battlefield Surgery is rolled first: if it saves him he loses nothing, and if it fails his companions still
// carry him off (the surgeons' "too late" is told only when he dies). reportHeroFall tells it as a hero at death's door,
// not slain, with the companions' line after.
// Level 1 (unit): handleHeroDeath and reportHeroFall called directly on a world the engine makes from a fixed seed, the
// dice fixed where a roll is read. Not lower: the rule is the registry's runner handed his companions by the death, which
// a static test can't run. Not higher: a whole turn adds nothing the death reads but which fight it was, which each
// caller says.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { handleHeroDeath, reportHeroFall } from '../../src/engine/heroes/hero-death-and-leaderless-hosts.ts';
import { aWorld, place, theTurnsContext, type Character, type World } from '../lib/a-battle-called-directly.ts';

const SEED = 1;
const A_BLADE = { id: 901, name: 'the Wolf-Tooth Blade', desc: '', lore: '', effect: { stat: 'melee', bonus: 1 } };
const A_CLOAK = { id: 902, name: 'the Grey Cloak', desc: '', lore: '', effect: { stat: 'spy', bonus: 1 } };

/** A world of realm 0 (of the creed given) and realm 1 at war; realm 0's hero (not its king), carrying a blade and a
 *  cloak, struck down at 0 HP by realm 1's king, both in one province, with the companions given (realm 0's, or of
 *  the realm and relation given) beside him. */
function aFall(
  opts: {
    creed?: string;
    companions?: number;
    companionsRealm?: number;
    relation?: string;
    items?: readonly unknown[];
    surgery?: boolean;
  } = {},
) {
  const G: World = aWorld(SEED);
  // (the striker's realm Druidic: a Neutral striker takes his foe captive since B-09l's Ransom, R-401)
  G.players.forEach((realm, i) => (realm.alignment = i === 0 ? (opts.creed ?? 'Good') : 'Druidic'));
  G.relations['0-1'] = 'enemy';
  if (opts.relation !== undefined && opts.companionsRealm !== undefined)
    G.relations[`0-${String(opts.companionsRealm)}`] = opts.relation;
  if (opts.surgery) Object.assign(G.players[0] ?? {}, { discoveries: [{ id: 'sd36' }] });
  else Object.assign(G.players[0] ?? {}, { discoveries: [] });
  const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  const killer = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
  if (!hero || !killer) throw new Error('the world has no hero of realm 0 or king of realm 1');
  const field = G.world.provinces.find((p) => p.terrain !== 'sea' && p.id !== hero.location);
  if (!field) throw new Error('no land');
  // every other hero off the field, so none the world deals there counts
  for (const c of G.characters) if (c.location === field.id) place(G, c, G.world.provinces[hero.location] ?? field);
  place(G, hero, field);
  place(G, killer, field);
  Object.assign(hero, { hp: 0, armies: [], items: [...(opts.items ?? [A_BLADE, A_CLOAK])] });
  Object.assign(killer, { items: [] });
  for (let i = 0; i < (opts.companions ?? 1); i++) {
    const companion: Character = {
      ...hero,
      id: Math.max(...G.characters.map((c) => c.id)) + 1,
      name: `Sir Companion ${String(i)}`,
      player: opts.companionsRealm ?? 0,
      hp: 10,
      items: [],
      armies: [],
    };
    G.characters.push(companion);
    place(G, companion, field);
  }
  return { G, hero, killer, tc: theTurnsContext(G) };
}
/** The names of a hero's items. */
const theItemsOf = (c: Character) => ((c.items ?? []) as { name: string }[]).map((it) => it.name);
/** Handle the fall with the dice drawing `draw`; what he is left with and the lines handed back. */
function strike(
  S: ReturnType<typeof aFall>,
  opts: Record<string, unknown> = { aFightBetweenTwoHeroes: true },
  draw = 0,
) {
  const o: { lines: { fact: { kind: string } }[]; outcome?: string } & Record<string, unknown> = { ...opts, lines: [] };
  const was = kcRng.use(() => draw);
  let died: unknown;
  try {
    died = handleHeroDeath(S.tc as never, S.hero as never, S.killer as never, o as never);
  } finally {
    kcRng.use(was);
  }
  return {
    died,
    alive: S.hero.alive,
    hp: S.hero['hp'],
    outcome: o.outcome,
    kinds: o.lines.map((l) => l.fact.kind),
    hisItems: theItemsOf(S.hero).length,
    theKillersItems: theItemsOf(S.killer).length,
  };
}
const CARRIED_OFF = "a hero's companions carry him off the field";

describe('handleHeroDeath: a Good hero struck down by another hero with a companion beside him', () => {
  test('is carried off with 1 HP, and one of his two items passes to the hero who struck him down', () => {
    const S = aFall();
    expect(strike(S)).toEqual({
      died: false,
      alive: true,
      hp: 1,
      outcome: 'carried off',
      kinds: [CARRIED_OFF],
      hisItems: 1,
      theKillersItems: 1,
    });
    // the item lost is one he held, and the striker holds it now
    expect([...theItemsOf(S.hero), ...theItemsOf(S.killer)].sort()).toEqual(['the Grey Cloak', 'the Wolf-Tooth Blade']);
  });
  test('with no item he is carried off all the same, and loses nothing', () => {
    expect(strike(aFall({ items: [] }))).toMatchObject({ died: false, hp: 1, hisItems: 0, theKillersItems: 0 });
  });
  test.for([
    ['no companion beside him', { companions: 0 }, { aFightBetweenTwoHeroes: true }],
    ['a Neutral realm’s hero', { creed: 'Neutral' }, { aFightBetweenTwoHeroes: true }],
    ['a fight of another kind (an assassin’s blade, a lair)', {}, {}],
    [
      'a companion of a realm at peace with his',
      { companionsRealm: 1, relation: 'neutral' },
      { aFightBetweenTwoHeroes: true },
    ],
  ] as const)('%s: he dies as before', ([, staged, opts]) => {
    expect(strike(aFall(staged), opts)).toMatchObject({ died: true, alive: false, outcome: 'died' });
  });
  test('Battlefield Surgery first: saved by it, he loses nothing; failing it, his companions carry him off', () => {
    expect(strike(aFall({ surgery: true }), { aFightBetweenTwoHeroes: true }, 0)).toMatchObject({
      died: false,
      outcome: 'surgery',
      kinds: ['Battlefield Surgery saves a fallen hero'],
      hisItems: 2,
    });
    expect(strike(aFall({ surgery: true }), { aFightBetweenTwoHeroes: true }, 0.999)).toMatchObject({
      died: false,
      outcome: 'carried off',
      kinds: [CARRIED_OFF],
      hisItems: 1,
    });
  });
});

describe('reportHeroFall: told as a hero at death’s door, his companions’ line after', () => {
  test('the lines, and he lives', () => {
    const S = aFall();
    const was = kcRng.use(() => 0);
    let lived: unknown;
    try {
      lived = reportHeroFall(
        S.tc as never,
        S.hero as never,
        S.killer as never,
        {
          kind: 'a hero is slain outside a battle',
          heroName: S.hero.name,
          how: 'in the ambush he laid',
          killerName: S.killer.name,
        },
        { audience: { actor: 1, realms: [0, 1] }, hero: S.killer.id, phase: 1, province: S.hero.location },
        { aFightBetweenTwoHeroes: true },
      );
    } finally {
      kcRng.use(was);
    }
    const kinds = S.tc.turnLog.map((l) => (l['fact'] as { kind: string }).kind);
    expect([
      lived,
      S.hero.alive,
      kinds.filter((k) => k.includes('death') || k.includes('companions') || k.includes('slain')),
    ]).toEqual([false, true, ["a hero is struck down at death's door but not slain", CARRIED_OFF]]);
  });
});
