// An Evil realm's force fights harder in the Dominion of the Pits (B-09f item 5): ×1.5 attacking a Monster province no
// realm holds, or defending a Monster province its realm holds (a host or a garrison with no hero), one of the side's
// force-wide factors, multiplied with Savage Fury and the battle's others (R-258). A Monster province is one of the
// wild's folk whose first beast is a Monster. None for another creed, a province of other beasts, or a Monster
// province another realm holds.
// Staged on a world of three bot realms made by the engine from a fixed seed: realm 0's hero attacks a field (unclaimed
// and held by its guard, or held by realm 1's king or its garrison alone); each side's factors are read from its
// strength ladder's force-wide modifiers, and the lines from the battle's facts. Every die is a fixed stream's.
// Level 1 (unit): each battle called directly, no turn played. Not lower: the factor sits inside each battle's stages,
// which read the province and both sides' realms. Not higher: a whole turn adds nothing the rule reads.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import {
  aBattleAgainstTheProvince,
  aBattleBetweenHeroes,
  aFieldAndTheGroundBesideIt,
  attackFrom,
  companies,
  MELEE_AND_NO_DUEL,
  own,
  place,
  theTurnsContext,
  type World,
} from '../lib/a-battle-called-directly.ts';

// The GM's log echoes each line on the console: quiet while the stages write lines.
const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

kcRng.seed(1);
const THE_WORLD = JSON.stringify(
  generateNewGame(
    generateBotSetups([], 3, 0).map((b) => ({ ...b, gamePlayerId: 'gp' + String(b.id), name: b.kingdomName })),
    { cols: 10, rows: 6 },
    999,
    { seaPct: 10 },
  ),
);

const LEVIES = () => companies('Shieldwall Levies', 3, 'Average');
const MONSTER_COUNTRY = { race: 'Primal:Cave Troll', armyTypes: ['Cave Trolls'] };
const CREATURE_COUNTRY = { race: 'Primal:Stone Giant', armyTypes: ['Stone Giants'] };

/** The battle staged: realm 0's hero, with the companies given, attacks a field of the ground given; it is held by
 *  nobody (its guard of levies defends it), or by realm 1, defended by realm 1's king (`a host`) or by its garrison
 *  alone. Returns each side's Dominion of the Pits and Savage Fury factors (1 for none), and the dominion lines. */
function aBattle(o: {
  creeds: [string, string];
  ground: { race: string; armyTypes: string[] };
  heldBy: 'nobody' | 'realm 1, a host' | 'realm 1, a garrison';
  attackers?: ReturnType<typeof companies>;
}) {
  const G = JSON.parse(THE_WORLD) as World;
  G.players.forEach((p, i) => {
    p.alignment = o.creeds[i] ?? 'Neutral';
  });
  G.relations = { '0-1': 'enemy' };
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, field, o.heldBy === 'nobody' ? null : 1);
  Object.assign(field, o.ground);
  const hero = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const king = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
  if (!hero || !king) throw new Error('the world has no king in realm 0 or realm 1');
  for (const c of [hero, king])
    Object.assign(c, { items: [], skills: {}, alignment: 'Neutral', encounterPlan: MELEE_AND_NO_DUEL() });
  hero.armies = o.attackers ?? LEVIES();
  attackFrom(G, hero, from, field);
  const was = kcRng.use(kcRngStream(7));
  let narrative: readonly NarrativeLine[];
  try {
    if (o.heldBy === 'realm 1, a host') {
      king.armies = LEVIES();
      place(G, king, field);
      narrative = aBattleBetweenHeroes(theTurnsContext(G, 1), hero, king, field).narrative;
    } else {
      if (o.heldBy === 'realm 1, a garrison') field.garrisonArmies = LEVIES();
      field.neutralDefenders = o.heldBy === 'nobody' ? LEVIES() : (field.garrisonArmies ?? []);
      narrative = aBattleAgainstTheProvince(theTurnsContext(G, 1), hero, field, null).narrative;
    }
  } finally {
    kcRng.use(was);
  }
  const sides = narrative.flatMap((line) => {
    const fact = line as { kind?: string; theForceWideModifiers?: readonly { reason: string; m: number }[] };
    if (fact.kind === 'the strength ladder has no force-wide modifiers') return [{ pits: 1, fury: 1 }];
    const of = (reason: string) => (fact.theForceWideModifiers ?? []).find((x) => x.reason === reason)?.m ?? 1;
    return fact.kind === "the strength ladder's force-wide modifiers"
      ? [{ pits: of('dominion-of-the-pits'), fury: of('savage-fury') }]
      : [];
  });
  return {
    attacker: sides[0],
    defender: sides[1],
    lines: narrative.flatMap((l) => {
      const kind = (l as { kind?: string }).kind ?? '';
      return kind.includes('dominion of the pits') ? [kind] : [];
    }),
  };
}

const NO_FACTOR = { pits: 1, fury: 1 };
const THE_ATTACKERS = "the attacker's host fights in its dominion of the pits";

describe('attacking a Monster province no realm holds', () => {
  test('an Evil host: ×1.5', () => {
    expect(aBattle({ creeds: ['Evil', 'Neutral'], ground: MONSTER_COUNTRY, heldBy: 'nobody' })).toEqual({
      attacker: { pits: 1.5, fury: 1 },
      defender: NO_FACTOR,
      lines: [THE_ATTACKERS],
    });
  });
  test('an Evil host with a Monster in it: ×1.5 and Savage Fury’s ×1.5, both (×2.25)', () => {
    expect(
      aBattle({
        creeds: ['Evil', 'Neutral'],
        ground: MONSTER_COUNTRY,
        heldBy: 'nobody',
        attackers: [...companies('Cave Trolls', 1, 'Average'), ...LEVIES()],
      }),
    ).toEqual({ attacker: { pits: 1.5, fury: 1.5 }, defender: NO_FACTOR, lines: [THE_ATTACKERS] });
  });
  test('none: a host of another creed; a province of Creatures', () => {
    expect(aBattle({ creeds: ['Neutral', 'Evil'], ground: MONSTER_COUNTRY, heldBy: 'nobody' })).toEqual({
      attacker: NO_FACTOR,
      defender: NO_FACTOR,
      lines: [],
    });
    expect(aBattle({ creeds: ['Evil', 'Neutral'], ground: CREATURE_COUNTRY, heldBy: 'nobody' })).toEqual({
      attacker: NO_FACTOR,
      defender: NO_FACTOR,
      lines: [],
    });
  });
});

describe('defending a Monster province its realm holds', () => {
  test('an Evil host: ×1.5', () => {
    expect(aBattle({ creeds: ['Neutral', 'Evil'], ground: MONSTER_COUNTRY, heldBy: 'realm 1, a host' })).toEqual({
      attacker: NO_FACTOR,
      defender: { pits: 1.5, fury: 1 },
      lines: ["a side's host fights in its dominion of the pits"],
    });
  });
  test('an Evil garrison with no hero: ×1.5', () => {
    expect(aBattle({ creeds: ['Neutral', 'Evil'], ground: MONSTER_COUNTRY, heldBy: 'realm 1, a garrison' })).toEqual({
      attacker: NO_FACTOR,
      defender: { pits: 1.5, fury: 1 },
      lines: ["a realm's garrison fights in its dominion of the pits"],
    });
  });
  test('none for an Evil host attacking a Monster province another realm holds', () => {
    expect(aBattle({ creeds: ['Evil', 'Neutral'], ground: MONSTER_COUNTRY, heldBy: 'realm 1, a garrison' })).toEqual({
      attacker: NO_FACTOR,
      defender: NO_FACTOR,
      lines: [],
    });
  });
});
