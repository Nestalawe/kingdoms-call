// Home of the Wild (B-09i item 2, R-352): every company of a Druidic realm fights at ×1.5 in a forest or jungle
// province, attacking or defending, a host or a garrison with no hero, among the side's force-wide factors (R-258).
// None on other ground, none for another creed's side, and none that a Druidic hero brings to another realm's host
// (R-193 is replaced). The bots' estimate weighs it too (botFervourMult, handed the ground).
// Staged on a world of three bot realms made by the engine from a fixed seed: realm 0's hero (Thornwood or Brackmoor)
// attacks a field held by nobody (its guard of levies defends it), or held by realm 1, defended by realm 1's king or by
// its garrison alone; each side's factor is read from its strength ladder's force-wide modifiers, and the lines from
// the battle's facts. Every die is a fixed stream's.
// Level 1 (unit): each battle called directly, no turn played; the bots' estimate on a made-up input. Not lower: the
// factor sits inside each battle's stages, which read the province and both sides' realms. Not higher: a whole turn
// adds nothing the rule reads.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { botFervourMult } from '../../src/engine/bots/intel.ts';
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

const LONGBOWS = () => companies('Yeoman Longbows', 3, 'Average');

/** The battle staged: realm 0's hero, with three companies of Yeoman Longbows, attacks a field of the ground given; it
 *  is held by nobody (its guard of Longbows defends it), or by realm 1, defended by realm 1's king (`a host`) or by its
 *  garrison alone. Returns each side's Home of the Wild factor (1 for none), and the lines that name it. */
function aBattle(o: {
  creeds: [string, string];
  ground: string;
  heldBy: 'nobody' | 'realm 1, a host' | 'realm 1, a garrison';
  hisOwnCreed?: string;
}) {
  const G = JSON.parse(THE_WORLD) as World;
  G.players.forEach((p, i) => {
    p.alignment = o.creeds[i] ?? 'Neutral';
  });
  G.relations = { '0-1': 'enemy' };
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, field, o.heldBy === 'nobody' ? null : 1);
  field.terrain = o.ground;
  const hero = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const king = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
  if (!hero || !king) throw new Error('the world has no king in realm 0 or realm 1');
  for (const c of [hero, king])
    Object.assign(c, { items: [], skills: {}, alignment: 'Neutral', encounterPlan: MELEE_AND_NO_DUEL() });
  Object.assign(hero, { alignment: o.hisOwnCreed ?? 'Neutral' });
  hero.armies = LONGBOWS();
  attackFrom(G, hero, from, field);
  const was = kcRng.use(kcRngStream(7));
  let narrative: readonly NarrativeLine[];
  try {
    if (o.heldBy === 'realm 1, a host') {
      king.armies = LONGBOWS();
      place(G, king, field);
      narrative = aBattleBetweenHeroes(theTurnsContext(G, 1), hero, king, field).narrative;
    } else {
      if (o.heldBy === 'realm 1, a garrison') field.garrisonArmies = LONGBOWS();
      field.neutralDefenders = o.heldBy === 'nobody' ? LONGBOWS() : (field.garrisonArmies ?? []);
      narrative = aBattleAgainstTheProvince(theTurnsContext(G, 1), hero, field, null).narrative;
    }
  } finally {
    kcRng.use(was);
  }
  const sides = narrative.flatMap((line) => {
    const fact = line as { kind?: string; theForceWideModifiers?: readonly { reason: string; m: number }[] };
    if (fact.kind === 'the strength ladder has no force-wide modifiers') return [1];
    return fact.kind === "the strength ladder's force-wide modifiers"
      ? [(fact.theForceWideModifiers ?? []).find((x) => x.reason === 'home-of-the-wild')?.m ?? 1]
      : [];
  });
  return {
    attacker: sides[0],
    defender: sides[1],
    lines: narrative.flatMap((l) => {
      const kind = (l as { kind?: string }).kind ?? '';
      return kind.includes('home of the wild') ? [kind] : [];
    }),
  };
}

describe("Thornwood's host attacks", () => {
  test('Greywood, a forest no realm holds: ×1.5, with its line', () => {
    expect(aBattle({ creeds: ['Druidic', 'Neutral'], ground: 'forest', heldBy: 'nobody' })).toEqual({
      attacker: 1.5,
      defender: 1,
      lines: ["the attacker's host fights in its home of the wild"],
    });
  });
  test('a jungle no realm holds: ×1.5', () => {
    expect(aBattle({ creeds: ['Druidic', 'Neutral'], ground: 'jungle', heldBy: 'nobody' }).attacker).toBe(1.5);
  });
  test('Fernholm, plains: ×1, and no line', () => {
    expect(aBattle({ creeds: ['Druidic', 'Neutral'], ground: 'plain', heldBy: 'nobody' })).toEqual({
      attacker: 1,
      defender: 1,
      lines: [],
    });
  });
  test("a rival's host in the forest: ×1.5, and the rival none", () => {
    expect(aBattle({ creeds: ['Druidic', 'Neutral'], ground: 'forest', heldBy: 'realm 1, a host' })).toEqual({
      attacker: 1.5,
      defender: 1,
      lines: ["a side's host fights in its home of the wild"],
    });
  });
});

describe('Thornwood defends the forest', () => {
  test("its king's host: ×1.5", () => {
    expect(aBattle({ creeds: ['Neutral', 'Druidic'], ground: 'forest', heldBy: 'realm 1, a host' })).toEqual({
      attacker: 1,
      defender: 1.5,
      lines: ["a side's host fights in its home of the wild"],
    });
  });
  test('its garrison with no hero: ×1.5', () => {
    expect(aBattle({ creeds: ['Neutral', 'Druidic'], ground: 'forest', heldBy: 'realm 1, a garrison' })).toEqual({
      attacker: 1,
      defender: 1.5,
      lines: ["a realm's garrison fights in its home of the wild"],
    });
  });
});

describe('no other side has it', () => {
  test("Brackmoor's host in Greywood: ×1", () => {
    expect(aBattle({ creeds: ['Good', 'Neutral'], ground: 'forest', heldBy: 'nobody' }).attacker).toBe(1);
  });
  test("a hero of the Druidic creed leading Brackmoor's host brings nothing (R-352)", () => {
    expect(
      aBattle({ creeds: ['Good', 'Neutral'], ground: 'forest', heldBy: 'nobody', hisOwnCreed: 'Druidic' }).attacker,
    ).toBe(1);
  });
});

describe("the bots' estimate", () => {
  /** A computer realm's input as botFervourMult reads it: its own seat's creed. */
  const theInputOfARealmOf = (alignment: string) =>
    ({ seat: 0, realm: () => ({ alignment }), view: () => ({ realms: [] }) }) as unknown as Parameters<
      typeof botFervourMult
    >[0];
  const estimate = (alignment: string, ground: string, defending: boolean) =>
    botFervourMult(
      theInputOfARealmOf(alignment),
      { player: 0 },
      LONGBOWS().map((a) => ({ ...a, race: 'Human', unitName: a.type })),
      defending,
      0,
      ground,
    );
  test("Thornwood's host in a forest or a jungle, attacking or defending: ×1.5", () => {
    expect([estimate('Druidic', 'forest', false), estimate('Druidic', 'jungle', true)]).toEqual([1.5, 1.5]);
  });
  test('on plains, or for Brackmoor: ×1', () => {
    expect([estimate('Druidic', 'plain', false), estimate('Neutral', 'forest', false)]).toEqual([1, 1]);
  });
});
