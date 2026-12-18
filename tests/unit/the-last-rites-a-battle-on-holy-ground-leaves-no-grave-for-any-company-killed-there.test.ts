// The Last Rites (B-09e, R-303): every company killed in a battle in a province that was a Divine realm's consecrated
// ground when the battle began leaves no grave, on either side, even when the battle takes the province and so breaks
// its holiness; graves already there stay, and the battle's line says the dead had their last rites. The same battle on
// ground that isn't holy leaves its graves as before. (The province's capture, which breaks its holiness, comes after
// the battle, by the Move order.) Both kinds of battle: between two heroes' hosts (combatVsChar)
// and against a province's garrison (combatVsNPC). The Iron Throne of Skulls raises none of the dead either (R-435):
// `ironThroneRaise`, handed the battle's Last Rites (each battle hands it its own), its dice fixed at 0 so every rise
// lands, raises none where they are said and each slain foe where they are not.
// Staged on a world of three bot realms made by the engine from a fixed seed: realm 0's hero attacks a field realm 1
// (Divine) holds, its king's host or its garrison alone defending; one old grave lies there already. Every die is a
// fixed stream's (kcRng.use).
// Level 1 (unit): each battle called directly, no turn played. Not lower: whether the field was holy is decided as the
// battle begins and read where its dead are counted, stages apart. Not higher: a whole turn adds nothing the rule reads.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { KC_ALIGNMENTS } from '../../src/content/kingdoms-call-data.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import { doesARealmsAlignmentLayTheDeadOfItsHolyGroundToRest } from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';
import { ironThroneRaise } from '../../src/engine/battle/blood-harvest-and-iron-throne.ts';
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

type ARealmStaged = World['players'][number] & { consecratedProvIds?: number[] };
const THE_OLD_GRAVE = { type: 'Militia', quality: 'Green', race: 'Human', unitName: 'the Old Fallen' };
const THE_LINE = 'the Last Rites lay the dead of a battle to rest';

/** The battle staged: realm 0's hero (with `atk` companies) attacks a field Divine realm 1 holds, defended by its king's
 *  host or its garrison alone (`def` companies); `holy`: the field is realm 1's consecrated ground. The field's graves
 *  after it, the companies killed, and the Last Rites' lines. */
function aBattle(o: {
  battle: 'between two hosts' | 'against the garrison';
  holy: boolean;
  atk: [type: string, n: number, quality: string];
  def: [type: string, n: number, quality: string];
}) {
  const G = JSON.parse(THE_WORLD) as World;
  G.players.forEach((p, i) => {
    p.alignment = i === 1 ? 'Divine' : 'Neutral';
  });
  G.relations = { '0-1': 'enemy' };
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, field, 1);
  const theDefendersRealm: ARealmStaged | undefined = G.players[1];
  if (theDefendersRealm) theDefendersRealm.consecratedProvIds = o.holy ? [field.id] : [];
  const theField = field as typeof field & { battleGraves?: unknown[] };
  theField.battleGraves = [{ ...THE_OLD_GRAVE }];
  const hero = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const king = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
  if (!hero || !king) throw new Error('the world has no king in realm 0 or realm 1');
  for (const c of [hero, king])
    Object.assign(c, { items: [], skills: {}, alignment: 'Neutral', encounterPlan: MELEE_AND_NO_DUEL() });
  hero.armies = companies(...o.atk);
  attackFrom(G, hero, from, field);
  const was = kcRng.use(kcRngStream(7));
  let narrative: readonly NarrativeLine[];
  const theDefenders = companies(...o.def);
  try {
    if (o.battle === 'between two hosts') {
      king.armies = theDefenders;
      place(G, king, field);
      narrative = aBattleBetweenHeroes(theTurnsContext(G, 1), hero, king, field).narrative;
    } else {
      field.garrisonArmies = theDefenders;
      field.neutralDefenders = field.garrisonArmies;
      narrative = aBattleAgainstTheProvince(theTurnsContext(G, 1), hero, field, null).narrative;
    }
  } finally {
    kcRng.use(was);
  }
  const killed = narrative.filter((l) => {
    const f = l as { kind?: string; fate?: string };
    return f.kind === "a unit's fate in the battle" && (f.fate === 'dies' || f.fate === 'is cut down with no escape');
  }).length;
  return {
    graves: (theField.battleGraves ?? []).map((g) => (g as { unitName?: string }).unitName),
    killed,
    rites: narrative.flatMap((l) => {
      const f = l as { kind?: string; theCompanies?: number };
      return f.kind === THE_LINE ? [f.theCompanies] : [];
    }),
  };
}

const EVEN: Pick<Parameters<typeof aBattle>[0], 'atk' | 'def'> = {
  atk: ['Shieldwall Levies', 4, 'Average'],
  def: ['Shieldwall Levies', 4, 'Average'],
};
const OVERWHELMING: Pick<Parameters<typeof aBattle>[0], 'atk' | 'def'> = {
  atk: ['Men-at-Arms', 12, 'Elite'],
  def: ['Militia', 2, 'Green'],
};

describe('the Last Rites (R-303)', () => {
  for (const battle of ['between two hosts', 'against the garrison'] as const) {
    test(`${battle}: on holy ground the dead leave no grave, the old grave stays, and the line says so`, () => {
      const r = aBattle({ battle, holy: true, ...EVEN });
      expect(r.killed, 'companies were killed').toBeGreaterThan(0);
      expect(r.graves).toEqual([THE_OLD_GRAVE.unitName]);
      expect(r.rites.length, 'one line').toBe(1);
      expect(r.rites[0], 'the companies laid to rest').toBeGreaterThan(0);
    });

    test(`${battle}: the same battle on ground that isn't holy leaves its graves, and no line`, () => {
      const r = aBattle({ battle, holy: false, ...EVEN });
      expect(r.graves.length, 'the old grave and new ones').toBeGreaterThan(1);
      expect(r.graves[0]).toBe(THE_OLD_GRAVE.unitName);
      expect(r.rites).toEqual([]);
    });
  }

  // the Move order takes a won province after the battle, so its graves are left first; the holiness is read as the
  // battle begins all the same, so a capture can never come between
  test('a garrison wiped out by an overwhelming host leaves no grave either', () => {
    const r = aBattle({ battle: 'against the garrison', holy: true, ...OVERWHELMING });
    expect(r.killed, 'companies were killed').toBeGreaterThan(0);
    expect(r.graves).toEqual([THE_OLD_GRAVE.unitName]);
  });
});

test('the Last Rites stop the Iron Throne too (R-435): every rise landing, none where they are said, each foe where not', () => {
  const risen = (areSaid: boolean) => {
    const G: Record<string, unknown> = {
      turn: 2,
      players: [{ name: 'Varn', alignment: 'Evil', gold: 0, discoveries: [{ id: 'gd' }] }],
      characters: [],
    };
    const narrative: NarrativeLine[] = [];
    const was = kcRng.use(() => 0);
    try {
      ironThroneRaise({ G } as never, { player: 0, id: 4 }, companies('Shieldwall Levies', 3, 'Average'), narrative, {
        areSaid,
      });
    } finally {
      kcRng.use(was);
    }
    return [((G['_pendingRises'] as unknown[] | undefined) ?? []).length, narrative.length];
  };
  expect([risen(true), risen(false)], '[the risen, the lines]').toEqual([
    [0, 0],
    [3, 1],
  ]);
});

test("the runner: only the Divine realm's row lays the dead of its holy ground to rest", () => {
  for (const a of [...KC_ALIGNMENTS, null, undefined] as const)
    for (const isTheFieldItsHolyGround of [true, false])
      expect(
        doesARealmsAlignmentLayTheDeadOfItsHolyGroundToRest(a, { isTheFieldItsHolyGround }),
        `${String(a)}, ${String(isTheFieldItsHolyGround)}`,
      ).toBe(a === 'Divine' && isTheFieldItsHolyGround);
});
