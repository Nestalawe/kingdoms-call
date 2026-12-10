// Fellowship of the Table at rest (B-09c1 item 5; R-268, R-271): a hero serving a Good realm who Rests with a companion
// (another living hero of his realm or of its allies in his province) heals double: the whole heal, after every other
// raise (the Divine Rest's factor, the titles', the discoveries', the items'), held to his most HP as every heal is. A
// line says so. With no companion, or serving a realm of another creed, he heals as before; the Divine Rest's line is
// the Divine Rest's alone (its `isDivine` names the Divine Rest, not any raise of the heal).
// Level 1 (unit): resolveRestOrder called directly on a world the engine makes from a fixed seed
// (tests/lib/a-battle-called-directly.ts), no turn played. Not lower: the rule is the registry's runner handed his
// companions by the order, which a static test can't run. Not higher: a turn adds nothing the Rest reads.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { resolveRestOrder } from '../../src/engine/orders/research-and-practice-orders-discoveries-skill-drills-and-rest.ts';
import { aWorld, place, theTurnsContext, type Character, type World } from '../lib/a-battle-called-directly.ts';

const SEED = 1;

/** Realm 0 (of the creed given; realm 1 Neutral, allied to it when asked) and its hero who isn't its king, at the HP
 *  given of 20, no items, discoveries or titles, alone in a land province but for the companions given (each a realm's
 *  number), and his Rest resolved: what he holds after, and the lines' facts. */
function aRest(opts: { creed?: string; companions?: readonly number[]; hp?: number; allied?: boolean } = {}) {
  const G: World = aWorld(SEED);
  G.players.forEach((realm, i) => {
    realm.alignment = i === 0 ? (opts.creed ?? 'Good') : 'Neutral';
    Object.assign(realm, { discoveries: [] });
  });
  G.relations['0-1'] = opts.allied ? 'allied' : 'neutral';
  Object.assign(G, { _minorHolders: {} });
  const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  const prov = G.world.provinces.find((p) => p.terrain !== 'sea' && p.owner !== 0);
  if (!hero || !prov) throw new Error('the world has no hero of realm 0, or no land');
  for (const c of G.characters) if (c.location === prov.id) Object.assign(c, { location: -1 });
  place(G, hero, prov);
  Object.assign(hero, { hp: opts.hp ?? 2, maxHp: 20, items: [] });
  (opts.companions ?? []).forEach((realm, i) => {
    const companion: Character = {
      ...hero,
      id: Math.max(...G.characters.map((c) => c.id)) + 1,
      name: `Sir Companion ${String(i)}`,
      player: realm,
      items: [],
    };
    G.characters.push(companion);
    place(G, companion, prov);
  });
  const tc = theTurnsContext(G, 1);
  resolveRestOrder(tc as never, hero as never, prov as never);
  const facts = tc.turnLog.map((l) => l['fact'] as { kind: string } & Record<string, unknown>);
  return {
    hp: hero['hp'],
    healed: facts.find((f) => f.kind === 'a hero rests and recovers')?.['healed'],
    isDivine: facts.find((f) => f.kind === 'a hero rests and recovers')?.['isDivine'],
    fellowship: facts.filter((f) => f.kind === "a hero's companions tend him as he rests"),
    heroName: hero.name,
  };
}

describe('resolveRestOrder: a Good hero resting with a companion heals double', () => {
  test('30% of 20 is 6, doubled to 12: from 2 HP to 14, and a line says so', () => {
    const r = aRest({ companions: [0] });
    expect([r.hp, r.healed, r.isDivine]).toEqual([14, 12, false]);
    expect(r.fellowship).toEqual([
      { kind: "a hero's companions tend him as he rests", heroName: r.heroName, factor: 2 },
    ]);
  });
  test('an ally’s hero is a companion too; two companions double it once', () => {
    expect(aRest({ companions: [1], allied: true }).hp).toBe(14);
    expect(aRest({ companions: [0, 0] }).hp).toBe(14);
  });
  test('held to his most HP: from 10, 12 more is 20 (6 more, before, was 16)', () => {
    expect(aRest({ companions: [0], hp: 10 }).hp).toBe(20);
  });
  test.for([
    ['no companion', {}, 8],
    ['a hero of a realm at peace with his is none', { companions: [1] }, 8],
    ['a Neutral realm’s hero', { creed: 'Neutral', companions: [0] }, 8],
  ] as const)('%s: heals as before (6, to 8), no line', ([, staged, hp]) => {
    const r = aRest(staged);
    expect([r.hp, r.isDivine, r.fellowship]).toEqual([hp, false, []]);
  });
  test('the Divine Rest still names itself: 6 × 1.5 is 9, to 11, its line Divine', () => {
    const r = aRest({ creed: 'Divine', companions: [0] });
    expect([r.hp, r.isDivine, r.fellowship]).toEqual([11, true, []]);
  });
});
