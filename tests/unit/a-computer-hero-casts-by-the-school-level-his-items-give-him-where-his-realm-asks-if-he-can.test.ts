// Where a computer realm asks whether a hero can cast, it counts the school at the level the Cast Spell order
// counts it, his items' levels too, not his trained level alone: a hero who knows no school of magic but carries the
// Staff of the Shrouded Lamp (Illusory +3) leaves an enemy host's side by hiding, hides before he walks into land not his
// realm's, before he raids and before a lair; one with a staff of Elemental Magic raids; and the court wants a mage from
// the first hero whose items give him a school. Where his plan first sends his items to a comrade or changes what he
// wears, only his trained level counts: the staff may be gone by the cast.
// Level 1 (unit): each check called directly (the evacuation and the raider through their pass, which is where they
// are) on the middle of a bot world. Not lower: each reads the realm's view and the hero's items together.
import { describe, expect, test } from 'vitest';
import { aBotBoard, type Character } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import {
  theInputsOfTheComputerRealms,
  type TheInputAComputerRealmPlansFrom,
} from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { botLairPlan } from '../../src/engine/bots/missions.ts';
import { runBotMovement } from '../../src/engine/bots/movement.ts';
import { runBotPhaseOne } from '../../src/engine/bots/phase-one.ts';
import { botCloakPre, botSpecialistRoles } from '../../src/engine/bots/specialists.ts';
import { botOffensiveMagic } from '../../src/engine/bots/spellcraft.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { kcRng } from '../../src/engine/rng.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
type Orders = readonly (
  { readonly action?: unknown; readonly target?: unknown; readonly desc?: unknown } | null | undefined
)[];

/** A staff that lifts a school three levels, worn. */
const aStaffOf = (school: string) => ({
  id: 700,
  name: 'Staff of the Shrouded Lamp',
  effect: { stat: school, bonus: 3 },
  slot: 'weapon',
  tier: 3,
  equipped: true,
});
const THE_STAVES: readonly (readonly [string, readonly unknown[], boolean])[] = [
  ['with the staff', [aStaffOf('illusory')], true],
  ['with none', [], false],
];

/** Realm 0's input on the board, once the case has staged it, and the orders its heroes hold. */
function planned(b: ReturnType<typeof aBotBoard>) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  kcRng.seed(SEED);
  const inputs = theInputsOfTheComputerRealms(G, new Set([0]));
  const input: TheInputAComputerRealmPlansFrom = b.must(inputs.get(0), 'the input of realm 0');
  const theHero = (c: Character) =>
    b.must(
      input.heroes().find((h) => h.id === c.id),
      'the hero as his realm reads him',
    );
  return { inputs, input, theHero, ordersOf: (c: Character): Orders => input.door.theOrdersOf(c.id) ?? [] };
}
const hides = (orders: Orders | null | undefined) =>
  (orders ?? []).some((o) => o?.action === 'cast_spell' && o.target === 'Invisibility');
const aHold = () => ({ action: 'defend', target: '', extra: '', desc: 'Hold' });

describe('a hero who knows no school, by the staff he carries', () => {
  test.each(THE_STAVES)('%s: hides from an enemy host in his province, or leaves it', (_, items, can) => {
    const b = aBotBoard(SEED);
    b.own(b.must(b.ring1[0], 'a neighbour'), 0);
    b.hero({ player: 1, at: b.X, troops: 3 });
    const c = b.hero({ player: 0, at: b.X });
    c['items'] = [...items];
    b.G.turnOrders[String(c.id)] = [aHold(), aHold(), aHold(), aHold(), aHold()];
    const p = planned(b);
    runBotPhaseOne(p.inputs, 'muster');
    expect(p.ordersOf(c)[0]?.action).toBe(can ? 'cast_spell' : 'move');
    expect(hides(p.ordersOf(c))).toBe(can);
  });
  test.each(THE_STAVES)('%s: hides before he walks into land not his realm’s, or walks unhidden', (_, items, can) => {
    const b = aBotBoard(SEED);
    b.own(b.X, 0);
    const c = b.hero({ player: 0, at: b.X });
    c['items'] = [...items];
    const { input, theHero } = planned(b);
    const there = b.must(b.ring1[0], 'land no realm holds');
    const cloaked = (pre: Parameters<typeof botCloakPre>[2]) => hides(botCloakPre(input, theHero(c), pre, there));
    expect(cloaked([])).toBe(can);
    for (const action of ['give_item', 'equip_items'])
      expect(cloaked([{ action, target: '0', extra: '', desc: '' }]), `his ${action} first`).toBe(false);
  });
  test('trained in the school himself, he hides whatever his first order does with his items', () => {
    const b = aBotBoard(SEED);
    b.own(b.X, 0);
    const c = b.hero({ player: 0, at: b.X, skills: { illusory: 1 } });
    const { input, theHero } = planned(b);
    const pre = [{ action: 'give_item', target: '0', extra: '', desc: '' }];
    expect(hides(botCloakPre(input, theHero(c), pre, b.must(b.ring1[0], 'land no realm holds')))).toBe(true);
  });
  test.each(THE_STAVES)('%s: hides before a lair, or searches it unhidden', (_, items, can) => {
    const b = aBotBoard(SEED);
    b.own(b.X, 0);
    b.X['features'] = [
      { name: 'Den', tier: 'Weak', monster: { name: 'Wolf', power: 'Weak' }, discovered: true, cleared: false },
    ];
    const c = b.hero({ player: 0, at: b.X, skills: { melee: 9 } });
    Object.assign(c, { items: [...items], _botLairKills: { Weak: 2 } });
    const { input, theHero } = planned(b);
    const orders: Orders | null = botLairPlan(input, theHero(c), [], null);
    expect((orders ?? []).some((o) => o?.action === 'search')).toBe(true);
    expect(hides(orders)).toBe(can);
  });
  test('his offensive magic is what his staff gives, but not once he sends it away', () => {
    const b = aBotBoard(SEED);
    b.own(b.X, 0);
    const c = b.hero({ player: 0, at: b.X });
    c['items'] = [aStaffOf('elemental')];
    const { input, theHero } = planned(b);
    expect(botOffensiveMagic(input, theHero(c), [])).toBe(3);
    expect(botOffensiveMagic(input, theHero(c), [{ action: 'give_item' }])).toBe(0);
  });
  test.each(THE_STAVES)('%s: the court wants a mage before it would train one, or none', (_, items, can) => {
    const b = aBotBoard(SEED);
    b.G.turn = 1; // before the turn from which a court with no hero who knows a school wants one all the same
    // the middle is all its land: a realm too wide for one host to cross in a season wants a third general, and the
    // capital the seed's world gave it may lie that far off
    b.G.world.provinces
      .filter((p) => p.owner === 0)
      .forEach((p) => {
        b.own(p, null);
      });
    b.own(b.X, 0);
    b.must(b.G.players[0], 'realm 0')['homeProvinceId'] = b.X.id;
    // the king and the hero of the most Tactical are its generals, so the other is one of the court
    b.hero({ player: 0, at: b.X, king: true, troops: 4 });
    b.hero({ player: 0, at: b.X, skills: { tactical: 5 } });
    const c = b.hero({ player: 0, at: b.X, skills: {} });
    c['items'] = [...items];
    const { input } = planned(b);
    expect(botSpecialistRoles(input).want['mage']).toBe(can ? 1 : 0);
  });
  test.each([
    ['both staves', ['elemental', 'illusory'], { raids: true, hides: true }],
    ['the staff of Elemental Magic alone', ['elemental'], { raids: true, hides: false }],
    ['none', [], { raids: false, hides: false }],
  ] as const)('a raider with %s', (_, schools, does) => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    [b.X, ...b.ring1.slice(1)].forEach((p) => {
      b.own(p, 0);
      p.garrisonArmies = [{ type: 'Garrison', quality: 'Average', race: 'Human', unitName: 'the Watch' }];
    });
    // the land beyond is a realm's at peace with his: none lies undefended, where the staff would have him conjure a host
    b.G.world.provinces
      .filter((p) => p.owner == null)
      .forEach((p) => {
        b.own(p, 2);
      });
    const theirs = b.must(b.ring1[0], 'the enemy land beside it');
    b.own(theirs, 1);
    Object.assign(theirs, { tax: 9, visitedBy: [0], exploredBy: { 0: 100 } });
    theirs.garrisonArmies = Array.from({ length: 9 }, (_x, i) => ({
      type: 'Men-at-Arms',
      quality: 'Elite',
      race: 'Human',
      unitName: `the Wall ${String(i)}`,
    }));
    Object.assign(b.must(b.G.players[0], 'realm 0'), { homeProvinceId: b.X.id, gold: 0, alignment: 'Good' });
    b.hero({ player: 0, at: b.X, king: true });
    const court = Array.from({ length: 6 }, () => b.hero({ player: 0, at: b.X }));
    const c = b.must(court[5], 'the raider');
    // an Elf's staves, which no other of the court can use, so he keeps them
    c['race'] = 'Elven';
    c['items'] = schools.map((s, i) => ({
      ...aStaffOf(s),
      ...(i ? { id: 701, name: 'Ring of the Shrouded Lamp', slot: 'ring' } : {}),
      race: 'Elven',
    }));
    const p = planned(b);
    runBotMovement(p.inputs, {});
    const orders = p.ordersOf(c);
    expect({ raids: orders.some((o) => String(o?.desc).startsWith('Raid ')), hides: hides(orders) }).toEqual(does);
  });
});
