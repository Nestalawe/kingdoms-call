// An Evil realm's force with a Monster company fights in savage fury (B-09f item 4, R-313): ×1.5 attacking and ×1.25
// defending, one of the side's force-wide factors, multiplied with the battle's others (R-258), no longer a fervour
// that zeal outranks. A garrison of the realm with a Monster in it and no hero to lead it has it too (R-313). A host of
// another creed, or an Evil host with no Monster, has none.
// Staged on a world of three bot realms made by the engine from a fixed seed: realm 0's hero attacks a field realm 1
// holds, either its king's host (combatVsChar) or its garrison alone (combatVsNPC); each side's factors are read from
// its strength ladder's force-wide modifiers ('savage-fury', and 'fanaticism' to show the fury left it), and the lines
// from the battle's facts. Every die is a fixed stream's (kcRng.use).
// Level 1 (unit): each battle called directly, no turn played. Not lower: the factor sits inside each battle's stages,
// which read both sides' realms and forces. Not higher: a whole turn adds nothing the rule reads.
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

const TROLLS_AND_LEVIES = () => [
  ...companies('Cave Trolls', 1, 'Average'),
  ...companies('Shieldwall Levies', 2, 'Average'),
];
const LEVIES = () => companies('Shieldwall Levies', 3, 'Average');

/** The battle staged: realm 0's hero attacks a field realm 1 holds, defended by realm 1's king (`between two hosts`)
 *  or by its garrison alone; each realm's creed and each side's force given. Returns each side's savage fury and
 *  fanaticism factors (1 for none) and the savage fury lines the battle wrote. */
function aBattle(o: {
  battle: 'between two hosts' | 'against the garrison';
  creeds: [string, string];
  attackers: ReturnType<typeof companies>;
  defenders: ReturnType<typeof companies>;
}) {
  const G = JSON.parse(THE_WORLD) as World;
  G.players.forEach((p, i) => {
    p.alignment = o.creeds[i] ?? 'Neutral';
  });
  G.relations = { '0-1': 'enemy' };
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, field, 1);
  const hero = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const king = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
  if (!hero || !king) throw new Error('the world has no king in realm 0 or realm 1');
  for (const c of [hero, king])
    Object.assign(c, { items: [], skills: {}, alignment: 'Neutral', encounterPlan: MELEE_AND_NO_DUEL() });
  hero.armies = o.attackers;
  attackFrom(G, hero, from, field);
  const was = kcRng.use(kcRngStream(7));
  let narrative: readonly NarrativeLine[];
  try {
    if (o.battle === 'between two hosts') {
      king.armies = o.defenders;
      place(G, king, field);
      narrative = aBattleBetweenHeroes(theTurnsContext(G, 1), hero, king, field).narrative;
    } else {
      field.garrisonArmies = o.defenders;
      field.neutralDefenders = field.garrisonArmies;
      narrative = aBattleAgainstTheProvince(theTurnsContext(G, 1), hero, field, null).narrative;
    }
  } finally {
    kcRng.use(was);
  }
  // each side's force-wide modifiers, as its strength ladder tells them (the attacker's first)
  const sides = narrative.flatMap((line) => {
    const fact = line as { kind?: string; theForceWideModifiers?: readonly { reason: string; m: number }[] };
    if (fact.kind === 'the strength ladder has no force-wide modifiers') return [{ fury: 1, zeal: 1 }];
    const of = (reason: string) => (fact.theForceWideModifiers ?? []).find((x) => x.reason === reason)?.m ?? 1;
    return fact.kind === "the strength ladder's force-wide modifiers"
      ? [{ fury: of('savage-fury'), zeal: of('fanaticism') }]
      : [];
  });
  return {
    attacker: sides[0],
    defender: sides[1],
    lines: narrative.flatMap((l) => {
      const kind = (l as { kind?: string }).kind ?? '';
      return kind.includes('savage fury') ? [kind] : [];
    }),
  };
}

const NO_FACTOR = { fury: 1, zeal: 1 };
const A_SIDES_LINE = "a side's monsters are driven to savage fury";

describe('in the battle between two hosts', () => {
  test('an Evil host with a Monster attacking: ×1.5, apart from its fanaticism', () => {
    expect(
      aBattle({
        battle: 'between two hosts',
        creeds: ['Evil', 'Neutral'],
        attackers: TROLLS_AND_LEVIES(),
        defenders: LEVIES(),
      }),
    ).toEqual({ attacker: { fury: 1.5, zeal: 1 }, defender: NO_FACTOR, lines: [A_SIDES_LINE] });
  });
  test('an Evil host with a Monster defending: ×1.25', () => {
    expect(
      aBattle({
        battle: 'between two hosts',
        creeds: ['Neutral', 'Evil'],
        attackers: LEVIES(),
        defenders: TROLLS_AND_LEVIES(),
      }),
    ).toEqual({ attacker: NO_FACTOR, defender: { fury: 1.25, zeal: 1 }, lines: [A_SIDES_LINE] });
  });
  test('none: an Evil host with no Monster; a host of another creed with a Monster', () => {
    expect(
      aBattle({ battle: 'between two hosts', creeds: ['Evil', 'Evil'], attackers: LEVIES(), defenders: LEVIES() }),
    ).toEqual({ attacker: NO_FACTOR, defender: NO_FACTOR, lines: [] });
    expect(
      aBattle({
        battle: 'between two hosts',
        creeds: ['Neutral', 'Druidic'],
        attackers: TROLLS_AND_LEVIES(),
        defenders: TROLLS_AND_LEVIES(),
      }),
    ).toEqual({ attacker: NO_FACTOR, defender: NO_FACTOR, lines: [] });
  });
});

describe('in the battle against a province’s defenders', () => {
  test('an Evil host with a Monster attacking a garrison: ×1.5', () => {
    expect(
      aBattle({
        battle: 'against the garrison',
        creeds: ['Evil', 'Neutral'],
        attackers: TROLLS_AND_LEVIES(),
        defenders: LEVIES(),
      }),
    ).toEqual({
      attacker: { fury: 1.5, zeal: 1 },
      defender: NO_FACTOR,
      lines: ["the attacker's monsters are driven to savage fury"],
    });
  });
  test('an Evil garrison with a Monster and no hero, defending: ×1.25 (R-313)', () => {
    expect(
      aBattle({
        battle: 'against the garrison',
        creeds: ['Neutral', 'Evil'],
        attackers: LEVIES(),
        defenders: TROLLS_AND_LEVIES(),
      }),
    ).toEqual({
      attacker: NO_FACTOR,
      defender: { fury: 1.25, zeal: 1 },
      lines: ["a realm's garrison's monsters are driven to savage fury"],
    });
  });
});
