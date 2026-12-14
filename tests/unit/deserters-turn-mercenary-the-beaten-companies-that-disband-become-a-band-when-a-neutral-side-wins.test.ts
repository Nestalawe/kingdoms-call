// Deserters turn mercenary (B-09k item 8, R-386): when a Neutral realm's side wins a battle (its hero's host, or its
// garrison with no hero: R-164), each beaten company that would disband in defeat (a Green company that would drop a
// tier further) becomes a mercenary band in the battle's province, at Green, that any realm may hire, and a line says
// so. A skeletal company never does (R-215). When any other side wins, the beaten companies disband as before.
// Called directly: both battles (combatVsChar, combatVsNPC: tests/lib/a-battle-called-directly.ts) on a world the
// engine makes from KC_SEED, their fates staged as the Victor's Choice's test stages them (no company dies, every
// beaten company that can drop a step does, none rises), the world's bands read after.
// Level 1 (unit): the battles called directly; no turn is played. Not lower: the band is made inside each battle's
// beaten step, from the companies on the field and the victor's realm. Not higher: a whole turn adds nothing the
// battle called directly doesn't show, and no matrix game stages a beaten Green company on these dice.
import '../lib/the-whole-engine.ts';
import { afterEach, describe, expect, test, vi } from 'vitest';
import * as fates from '../../src/engine/battle/fates.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { doesARealmsAlignmentTurnTheBeatenDesertersMercenary } from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';
import {
  aBattleAgainstTheProvince,
  aBattleBetweenHeroes,
  aFieldAndTheGroundBesideIt,
  attackFrom,
  aWorld,
  type Character,
  type Province,
  type World,
  companies,
  MELEE_AND_NO_DUEL,
  own,
  place,
  theTurnsContext,
} from '../lib/a-battle-called-directly.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

afterEach(() => {
  vi.restoreAllMocks();
});

/** The fates staged: no company dies or rises, and every beaten company that can drop a step does. */
function theFatesStaged(): void {
  const theRealFates = fates.rollUnitFates;
  vi.spyOn(fates, 'rollUnitFates').mockImplementation((force, o) =>
    theRealFates(
      force,
      o.won
        ? { ...o, dieAt: () => 0, promoteTo: () => 0 }
        : { ...o, dieAt: () => 0, demoteAt: () => 1, promoteTo: () => 0 },
    ),
  );
}

/** The world's bands: each one's name, quality and province. */
const theBands = (G: World) => (G.mercenaries ?? []).map((m) => [m.unitName, m.quality, m.location]);

/** The lines that tell a company deserted to the bands. */
const theDesertions = (narrative: readonly unknown[]) =>
  narrative.filter(
    (l) =>
      typeof l === 'object' &&
      l !== null &&
      'kind' in l &&
      l.kind === 'a beaten company deserts to the mercenary bands',
  );

/** Two realms at war, their alignments pinned, each's king; the field realm 1 holds, realm 0's ground beside it. */
function twoKings(alignments: readonly [string, string]): {
  G: World;
  A: Character;
  B: Character;
  field: Province;
  from: Province;
} {
  const G = aWorld(SEED);
  G.relations['0-1'] = 'enemy';
  G.mercenaries = [];
  alignments.forEach((alignment, i) => {
    const realm = G.players[i];
    if (!realm) throw new Error('could not stage: no realm ' + String(i));
    realm.alignment = alignment;
    realm['discoveries'] = [];
  });
  const [A, B] = [0, 1].map((pi) => G.characters.find((c) => c.alive && c.isKing && c.player === pi));
  if (!A || !B) throw new Error('could not stage: no king in realm 0 or 1');
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, field, 1);
  own(G, from, 0);
  for (const k of [A, B]) {
    k.items = [];
    k.encounterPlan = MELEE_AND_NO_DUEL();
  }
  return { G, A, B, field, from };
}

/** The battle between the kings, realm 0's attacking, on the staged fates and a die of a half. */
function theKingsFight(s: ReturnType<typeof twoKings>) {
  place(s.G, s.B, s.field);
  attackFrom(s.G, s.A, s.from, s.field);
  theFatesStaged();
  const was = kcRng.use(() => 0.5);
  try {
    return aBattleBetweenHeroes(theTurnsContext(s.G), s.A, s.B, s.field);
  } finally {
    kcRng.use(was);
  }
}

describe('the registry', () => {
  test('a Neutral realm’s victory turns the deserters mercenary; no other creed’s, nor a realm of none', () => {
    expect(
      ['Neutral', 'Good', 'Evil', 'Divine', 'Undead', 'Druidic', 'Pagan', null].map((a) =>
        doesARealmsAlignmentTurnTheBeatenDesertersMercenary(a),
      ),
    ).toEqual([true, false, false, false, false, false, false, false]);
  });
});

describe('the battle between two heroes’ hosts', () => {
  test('a Neutral attacker wins: the beaten Green companies stand in the field as Green bands, a skeleton never', () => {
    const s = twoKings(['Neutral', 'Good']);
    s.A.armies = companies('Men-at-Arms', 6, 'Elite');
    s.B.armies = [
      { type: 'Shieldwall Levies', quality: 'Green', unitName: 'Levy One' },
      { type: 'Shieldwall Levies', quality: 'Green', unitName: 'Levy Two' },
      { type: 'Shieldwall Levies', quality: 'Average', unitName: 'Levy Three' },
      { type: 'Shieldwall Levies', quality: 'Green', unitName: 'the Bone Levy', _isSkeletal: true },
    ];
    const { won, narrative } = theKingsFight(s);
    expect(won, 'the Neutral king wins (staging check)').toBe(true);
    expect({ bands: theBands(s.G), told: theDesertions(narrative).length }).toEqual({
      bands: [
        ['Levy One', 'Green', s.field.id],
        ['Levy Two', 'Green', s.field.id],
      ],
      told: 2,
    });
    expect(
      s.B.armies.map((a) => [a.unitName, a.quality]),
      'the Average levy drops to Green and stays',
    ).toEqual([
      ['Levy Three', 'Green'],
      ['the Bone Levy', 'Green'],
    ]);
  });

  test('a Neutral defender wins: the beaten attacker’s Green companies become bands in the field', () => {
    const s = twoKings(['Good', 'Neutral']);
    s.A.armies = companies('Shieldwall Levies', 2, 'Green');
    s.B.armies = companies('Men-at-Arms', 6, 'Elite');
    const { won } = theKingsFight(s);
    expect(won, 'the Neutral king holds (staging check)').toBe(false);
    expect(theBands(s.G).map(([, q, at]) => [q, at])).toEqual([
      ['Green', s.field.id],
      ['Green', s.field.id],
    ]);
  });

  test('any other creed wins: the beaten Green companies disband, and no band is made', () => {
    const s = twoKings(['Good', 'Neutral']);
    s.A.armies = companies('Men-at-Arms', 6, 'Elite');
    s.B.armies = companies('Shieldwall Levies', 2, 'Green');
    const { won, narrative } = theKingsFight(s);
    expect(won, 'the Good king wins (staging check)').toBe(true);
    expect({ bands: theBands(s.G), told: theDesertions(narrative).length, left: s.B.armies.length }).toEqual({
      bands: [],
      told: 0,
      left: 0,
    });
  });
});

describe('the battle against a province’s defenders', () => {
  test('a Neutral garrison with no hero beats a hero: his Green companies become bands in the field (R-164)', () => {
    const s = twoKings(['Good', 'Neutral']);
    const hero = s.A;
    const garrison = companies('Men-at-Arms', 6, 'Elite');
    s.field.neutralDefenders = garrison;
    s.field.garrisonArmies = garrison;
    hero.armies = companies('Shieldwall Levies', 2, 'Green');
    attackFrom(s.G, hero, s.from, s.field);
    theFatesStaged();
    const was = kcRng.use(() => 0.5);
    let won: boolean;
    try {
      ({ won } = aBattleAgainstTheProvince(theTurnsContext(s.G), hero, s.field, null));
    } finally {
      kcRng.use(was);
    }
    expect(won, 'the garrison holds (staging check)').toBe(false);
    expect(theBands(s.G).map(([, q, at]) => [q, at])).toEqual([
      ['Green', s.field.id],
      ['Green', s.field.id],
    ]);
  });
});
