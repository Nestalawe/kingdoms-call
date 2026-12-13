// The beasts are yours (B-09i item 3, R-353, R-354): a Druidic realm's host fights at ×1.5 attacking a province no
// realm holds whose wild host is Creatures (its folk the wild's, its first beast a Creature), the mirror of Dominion of
// the Pits' Monster country; one of the side's force-wide factors, multiplied with Home of the Wild (R-258: ×2.25 in a
// forest or jungle Creature province). None for another creed, a Monster province, a Creature province a realm holds,
// or in defence; the battle and its end are as before (R-354: ×1.5 only).
// Staged on a world of three bot realms made by the engine from a fixed seed: realm 0's hero attacks a field (held by
// nobody, its guard of beasts defending it, or by realm 1's garrison alone); each side's factors are read from its
// strength ladder's force-wide modifiers, and the lines from the battle's facts. Every die is a fixed stream's.
// Level 1 (unit): the battle against a province's defenders called directly, no turn played. Not lower: the factor
// sits inside the battle's stages, which read the province and the side's realm. Not higher: a whole turn adds nothing
// the rule reads.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import {
  aBattleAgainstTheProvince,
  aFieldAndTheGroundBesideIt,
  attackFrom,
  companies,
  MELEE_AND_NO_DUEL,
  own,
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

const LONGBOWS = () => companies('Yeoman Longbows', 3, 'Average');
/** The Howling Fen: the wild's folk, Great Bears its beasts (Creatures). */
const CREATURE_COUNTRY = { race: 'Primal:Great Bear', armyTypes: ['Great Bears'] };
/** Cragmaw: the wild's folk, Cave Trolls its beasts (Monsters). */
const MONSTER_COUNTRY = { race: 'Primal:Cave Troll', armyTypes: ['Cave Trolls'] };

/** The battle staged: realm 0's hero, with three companies of Yeoman Longbows, attacks a field of the folk and the
 *  ground given, held by nobody (its guard of Longbows defends it) or by realm 1's garrison alone. Returns each side's
 *  factor of The beasts are yours and of Home of the Wild (1 for none), and the lines that name the first. */
function aBattle(o: {
  creeds: [string, string];
  folk: { race: string; armyTypes: string[] };
  terrain?: string;
  heldBy: 'nobody' | 'realm 1, a garrison';
}) {
  const G = JSON.parse(THE_WORLD) as World;
  G.players.forEach((p, i) => {
    p.alignment = o.creeds[i] ?? 'Neutral';
  });
  G.relations = { '0-1': 'enemy' };
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, field, o.heldBy === 'nobody' ? null : 1);
  Object.assign(field, o.folk, { terrain: o.terrain ?? 'plain' });
  const hero = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  if (!hero) throw new Error('the world has no king in realm 0');
  Object.assign(hero, { items: [], skills: {}, alignment: 'Neutral', encounterPlan: MELEE_AND_NO_DUEL() });
  hero.armies = LONGBOWS();
  attackFrom(G, hero, from, field);
  const was = kcRng.use(kcRngStream(7));
  let narrative: readonly NarrativeLine[];
  try {
    if (o.heldBy === 'realm 1, a garrison') field.garrisonArmies = LONGBOWS();
    field.neutralDefenders = o.heldBy === 'nobody' ? LONGBOWS() : (field.garrisonArmies ?? []);
    narrative = aBattleAgainstTheProvince(theTurnsContext(G, 1), hero, field, null).narrative;
  } finally {
    kcRng.use(was);
  }
  const sides = narrative.flatMap((line) => {
    const fact = line as { kind?: string; theForceWideModifiers?: readonly { reason: string; m: number }[] };
    if (fact.kind === 'the strength ladder has no force-wide modifiers') return [{ beasts: 1, wild: 1 }];
    const of = (reason: string) => (fact.theForceWideModifiers ?? []).find((x) => x.reason === reason)?.m ?? 1;
    return fact.kind === "the strength ladder's force-wide modifiers"
      ? [{ beasts: of('the-beasts-are-yours'), wild: of('home-of-the-wild') }]
      : [];
  });
  return {
    attacker: sides[0],
    defender: sides[1],
    lines: narrative.flatMap((l) => {
      const kind = (l as { kind?: string }).kind ?? '';
      return kind.includes('wins the beasts over') ? [kind] : [];
    }),
  };
}

const NO_FACTOR = { beasts: 1, wild: 1 };
const THE_ATTACKERS = "the attacker's host wins the beasts over";

describe("Thornwood's host attacks the Howling Fen, a Creature province no realm holds", () => {
  test('on the plains: ×1.5, with its line', () => {
    expect(aBattle({ creeds: ['Druidic', 'Neutral'], folk: CREATURE_COUNTRY, heldBy: 'nobody' })).toEqual({
      attacker: { beasts: 1.5, wild: 1 },
      defender: NO_FACTOR,
      lines: [THE_ATTACKERS],
    });
  });
  test('in a forest: ×1.5 and Home of the Wild’s ×1.5, both (×2.25)', () => {
    expect(
      aBattle({ creeds: ['Druidic', 'Neutral'], folk: CREATURE_COUNTRY, terrain: 'forest', heldBy: 'nobody' }),
    ).toEqual({ attacker: { beasts: 1.5, wild: 1.5 }, defender: NO_FACTOR, lines: [THE_ATTACKERS] });
  });
});

describe('none', () => {
  test("Brackmoor's host (Good) attacking the Howling Fen", () => {
    expect(aBattle({ creeds: ['Good', 'Neutral'], folk: CREATURE_COUNTRY, heldBy: 'nobody' })).toEqual({
      attacker: NO_FACTOR,
      defender: NO_FACTOR,
      lines: [],
    });
  });
  test("Thornwood's host attacking Cragmaw, a Monster province (R-353)", () => {
    expect(aBattle({ creeds: ['Druidic', 'Neutral'], folk: MONSTER_COUNTRY, heldBy: 'nobody' }).attacker).toEqual(
      NO_FACTOR,
    );
  });
  test("Thornwood's host attacking the Howling Fen once Brackmoor holds it", () => {
    expect(aBattle({ creeds: ['Druidic', 'Good'], folk: CREATURE_COUNTRY, heldBy: 'realm 1, a garrison' })).toEqual({
      attacker: NO_FACTOR,
      defender: NO_FACTOR,
      lines: [],
    });
  });
  test("Thornwood's garrison defending a Creature province it holds", () => {
    expect(aBattle({ creeds: ['Neutral', 'Druidic'], folk: CREATURE_COUNTRY, heldBy: 'realm 1, a garrison' })).toEqual({
      attacker: NO_FACTOR,
      defender: NO_FACTOR,
      lines: [],
    });
  });
});
