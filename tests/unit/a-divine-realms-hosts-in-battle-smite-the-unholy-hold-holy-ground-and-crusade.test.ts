// A Divine realm's hosts in battle (B-09d): Smite the Unholy (item 6, R-290). Smite: a host or a garrison (R-164) of a
// Divine realm fights at ×1.5 against the forces of an Evil realm and ×1.75 against an Undead realm's, attacking or
// defending; "Evil forces" are the forces of a realm of that creed (R-290), so a neutral guard, of no realm, is smitten
// by none. It is one of the side's force-wide factors, multiplied with the battle's others (R-258). Holy defence (item
// 7, R-284): the same host or garrison defending a consecrated province of its own realm fights at ×1.5 against any
// attacker, in the defenders' position, multiplied with Smite.
// Staged on a world of three bot realms made by the engine from a fixed seed: realm 0's hero attacks a field realm 1
// holds (or no realm holds), either its king's host (combatVsChar) or its garrison alone (combatVsNPC); each side's
// factor is read from its strength ladder's force-wide modifiers, and the lines from the battle's facts. Every die is a
// fixed stream's (kcRng.use).
// Level 1 (unit): each battle called directly, no turn played. Not lower: the factor sits inside each battle's
// stages, which read both sides' realms. Not higher: a whole turn adds nothing the rule reads.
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

// A world of three bot realms, made by the engine from a fixed seed, kept as JSON: each case stages a fresh copy.
kcRng.seed(1);
const THE_WORLD = JSON.stringify(
  generateNewGame(
    generateBotSetups([], 3, 0).map((b) => ({ ...b, gamePlayerId: 'gp' + String(b.id), name: b.kingdomName })),
    { cols: 10, rows: 6 },
    999,
    { seaPct: 10 },
  ),
);

type ARealmStaged = World['players'][number] & { consecratedProvIds?: number[] };

/** The battle staged: realm 0's hero attacks a field realm 1 holds (or nobody holds: `against a guard`), defended by
 *  realm 1's king (`between two hosts`), its garrison alone, or a neutral guard's companies; the realms of the creeds
 *  given, at war. `holy`: the field is realm 1's consecrated ground. Returns each side's factor of the ladder's
 *  `reason` (1 for none), and the lines whose kind holds `word`. */
function aBattle(o: {
  battle: 'between two hosts' | 'against the garrison' | 'against a guard';
  creeds: [string, string];
  reason: string;
  word: string;
  holy?: boolean;
}) {
  const G = JSON.parse(THE_WORLD) as World;
  G.players.forEach((p, i) => {
    p.alignment = o.creeds[i] ?? 'Neutral';
  });
  G.relations = { '0-1': 'enemy' };
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, field, o.battle === 'against a guard' ? null : 1);
  const theDefendersRealm: ARealmStaged | undefined = G.players[1];
  if (theDefendersRealm && o.holy) theDefendersRealm.consecratedProvIds = [field.id];
  const hero = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const king = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
  if (!hero || !king) throw new Error('the world has no king in realm 0 or realm 1');
  for (const c of [hero, king])
    Object.assign(c, { items: [], skills: {}, alignment: 'Neutral', encounterPlan: MELEE_AND_NO_DUEL() });
  hero.armies = companies('Shieldwall Levies', 3, 'Average');
  attackFrom(G, hero, from, field);
  const was = kcRng.use(kcRngStream(7));
  let narrative: readonly NarrativeLine[];
  try {
    if (o.battle === 'between two hosts') {
      king.armies = companies('Shieldwall Levies', 3, 'Average');
      place(G, king, field);
      narrative = aBattleBetweenHeroes(theTurnsContext(G, 1), hero, king, field).narrative;
    } else {
      field.garrisonArmies = companies('Shieldwall Levies', 3, 'Average');
      field.neutralDefenders = field.garrisonArmies;
      narrative = aBattleAgainstTheProvince(theTurnsContext(G, 1), hero, field, null).narrative;
    }
  } finally {
    kcRng.use(was);
  }
  // each side's force-wide modifiers, as its strength ladder tells them (the attacker's first)
  const sides = narrative.flatMap((line) => {
    const fact = line as { kind?: string; theForceWideModifiers?: readonly { reason: string; m: number }[] };
    if (fact.kind === 'the strength ladder has no force-wide modifiers') return [1];
    return fact.kind === "the strength ladder's force-wide modifiers"
      ? [(fact.theForceWideModifiers ?? []).find((x) => x.reason === o.reason)?.m ?? 1]
      : [];
  });
  return {
    attacker: sides[0],
    defender: sides[1],
    lines: narrative.flatMap((l) => {
      const kind = (l as { kind?: string }).kind ?? '';
      return kind.includes(o.word) ? [kind] : [];
    }),
  };
}

const NONE = { attacker: 1, defender: 1, lines: [] };

describe('Smite the Unholy (item 6, R-290)', () => {
  const smite = (battle: Parameters<typeof aBattle>[0]['battle'], creeds: [string, string]) =>
    aBattle({ battle, creeds, reason: 'smite-the-unholy', word: 'smites the unholy' });
  const THE_ATTACKERS = "the attacker's host smites the unholy";
  const THE_DEFENDERS = "the defender's host smites the unholy";
  const THE_GARRISONS = "a realm's garrison smites the unholy";
  test('between two hosts: a Divine host attacking an Evil realm’s ×1.5, an Undead realm’s ×1.75', () => {
    expect(smite('between two hosts', ['Divine', 'Evil'])).toEqual({
      attacker: 1.5,
      defender: 1,
      lines: [THE_ATTACKERS],
    });
    expect(smite('between two hosts', ['Divine', 'Undead'])).toEqual({
      attacker: 1.75,
      defender: 1,
      lines: [THE_ATTACKERS],
    });
  });
  test('between two hosts: a Divine host defending against an Undead realm’s ×1.75', () => {
    expect(smite('between two hosts', ['Undead', 'Divine'])).toEqual({
      attacker: 1,
      defender: 1.75,
      lines: [THE_DEFENDERS],
    });
  });
  test('none against a realm of another creed, nor for a realm not Divine', () => {
    expect(smite('between two hosts', ['Divine', 'Neutral'])).toEqual(NONE);
    expect(smite('between two hosts', ['Divine', 'Divine'])).toEqual(NONE);
    expect(smite('between two hosts', ['Good', 'Evil'])).toEqual(NONE);
  });
  test('against a province’s defenders: a Divine host attacking an Evil realm’s garrison ×1.5', () => {
    expect(smite('against the garrison', ['Divine', 'Evil'])).toEqual({
      attacker: 1.5,
      defender: 1,
      lines: [THE_ATTACKERS],
    });
  });
  test('a Divine realm’s garrison (R-164) holding against an Undead host ×1.75', () => {
    expect(smite('against the garrison', ['Undead', 'Divine'])).toEqual({
      attacker: 1,
      defender: 1.75,
      lines: [THE_GARRISONS],
    });
  });
  test('a neutral guard, of no realm, is smitten by none', () => {
    expect(smite('against a guard', ['Divine', 'Undead'])).toEqual(NONE);
  });
});

describe('Holy defence (item 7, R-284)', () => {
  // the defenders' position, with and without the field consecrated: Holy defence is its ratio, the rest the same
  const hold = (battle: Parameters<typeof aBattle>[0]['battle'], creeds: [string, string], holy: boolean) =>
    aBattle({ battle, creeds, holy, reason: 'defenders-position', word: 'holy ground' });
  const theEdge = (battle: Parameters<typeof aBattle>[0]['battle'], creeds: [string, string]) => {
    const on = hold(battle, creeds, true);
    const off = hold(battle, creeds, false);
    return { edge: Math.round(((on.defender ?? 1) / (off.defender ?? 1)) * 1000) / 1000, lines: on.lines };
  };
  test('a Divine host defending its consecrated province fights ×1.5, against any attacker', () => {
    expect(theEdge('between two hosts', ['Neutral', 'Divine'])).toEqual({
      edge: 1.5,
      lines: ["the defender's host defends holy ground"],
    });
  });
  test('a Divine realm’s garrison (R-164) holding its consecrated province ×1.5', () => {
    expect(theEdge('against the garrison', ['Good', 'Divine'])).toEqual({
      edge: 1.5,
      lines: ['the defenders of a province defend holy ground'],
    });
  });
  test('none for a realm not Divine, though its list held the province', () => {
    expect(theEdge('between two hosts', ['Neutral', 'Good'])).toEqual({ edge: 1, lines: [] });
    expect(theEdge('against the garrison', ['Neutral', 'Good'])).toEqual({ edge: 1, lines: [] });
  });
  test('it multiplies with Smite the Unholy (R-258): an Undead host meets ×1.75 and ×1.5 together', () => {
    expect(theEdge('between two hosts', ['Undead', 'Divine']).edge).toBe(1.5);
    expect(hold('between two hosts', ['Undead', 'Divine'], true).lines).toEqual([
      "the defender's host defends holy ground",
    ]);
    expect(
      aBattle({
        battle: 'between two hosts',
        creeds: ['Undead', 'Divine'],
        holy: true,
        reason: 'smite-the-unholy',
        word: 'smites',
      }).defender,
    ).toBe(1.75);
  });
});
