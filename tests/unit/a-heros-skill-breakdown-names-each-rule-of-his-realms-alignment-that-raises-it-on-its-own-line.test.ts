// A hero's skill breakdown names each rule of his realm's alignment that raises it, on its own line (R-526): the
// levels an Undead realm's barrows add to its heroes' Necromancy are labelled as barrows, with their count, not lumped
// under "Undead alignment"; and so are every creed's rules that raise a skill beside its alignment skill (Good's
// Fellowship of the Table and its vows, Neutral's Guilds). The cast line, which tells what his realm's alignment added,
// adds every such source and names each. Read through skillBonusBreakdown (the report's effective skills) and
// theLevelsHisRealmsAlignmentAddsAsALineTellsIt (the cast line's fact), on staged made-up heroes.
// Level 1 (unit): the engine's functions called on staged values. Not lower: the sources are built by the registry's
// runner, which no static check can run. Not higher: a turn adds nothing the breakdown reads.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { theLevelsHisRealmsAlignmentAddsAsALineTellsIt } from '../../src/engine/heroes/effective-skills-and-hidden-heroes.ts';
import { skillBonusBreakdown } from '../../src/engine/heroes/skills-and-hp.ts';

/** A made-up hero of realm 0, with his trained skills. */
const aHero = (id: number, name: string, skills: Readonly<Record<string, number>>, more: object = {}) => ({
  id,
  name,
  player: 0,
  location: 3,
  alive: true,
  alignment: 'Neutral',
  skills,
  items: [],
  ...more,
});
const theSourcesOf = (b: { readonly sources: readonly { label: string; delta: number; kind?: string }[] }) =>
  b.sources.map((s) => `${s.kind ?? ''}: +${String(s.delta)} ${s.label}`);

test("an Undead realm's hero of Necromancy 1 with two barrows held: its alignment +1 and its barrows +2, each named", () => {
  const hero = aHero(7, 'Mother Sable', { necromancy: 1 });
  const b = skillBonusBreakdown(hero, 'necromancy', [hero], 'Undead', 'any', null, true, 2);
  expect({ rules: b.rules, total: b.total, sources: theSourcesOf(b) }).toEqual({
    rules: 3,
    total: 4,
    sources: ['alignment: +1 Undead alignment', 'alignment: +2 Barrows held (2)'],
  });
});
test('with one barrow held the count reads (1), and with none there is no barrows line', () => {
  const hero = aHero(7, 'Mother Sable', { necromancy: 1 });
  expect([
    theSourcesOf(skillBonusBreakdown(hero, 'necromancy', [hero], 'Undead', 'any', null, true, 1)),
    theSourcesOf(skillBonusBreakdown(hero, 'necromancy', [hero], 'Undead', 'any', null, true, 0)),
  ]).toEqual([
    ['alignment: +1 Undead alignment', 'alignment: +1 Barrows held (1)'],
    ['alignment: +1 Undead alignment'],
  ]);
});
test("a Neutral realm's hero: Sage by its alignment, Spy by its Guilds", () => {
  const hero = aHero(7, 'Ser Vell', { sage: 2, spy: 2 });
  expect([
    theSourcesOf(skillBonusBreakdown(hero, 'sage', [hero], 'Neutral')),
    theSourcesOf(skillBonusBreakdown(hero, 'spy', [hero], 'Neutral')),
  ]).toEqual([['alignment: +1 Neutral alignment'], ['alignment: +1 Guilds']]);
});
test('a Good commander in a battle with one companion of Tactical 2: its alignment and the Fellowship of the Table, each named', () => {
  const commander = aHero(7, 'Ser Vell', { tactical: 2 });
  const companion = aHero(8, 'Dame Orla', { tactical: 2 });
  expect(
    theSourcesOf(skillBonusBreakdown(commander, 'tactical', [commander, companion], 'Good', 'in a battle', null)),
  ).toEqual(['alignment: +1 Good alignment', 'alignment: +1 Fellowship of the Table']);
});
test("a Good realm's hero under the Vow of the Lore: his Sage's level is named by the vow", () => {
  const hero = aHero(7, 'Ser Vell', { sage: 1 }, { vow: 'lore' });
  const sources = theSourcesOf(skillBonusBreakdown(hero, 'sage', [hero], 'Good'));
  expect(sources).toEqual(['alignment: +1 Vow of the Lore']);
});
test('the cast line adds every source of his realm and names each: +3 from Undead alignment and Barrows held (2)', () => {
  const hero = aHero(7, 'Mother Sable', { necromancy: 1 });
  const barrow = {
    owner: 0,
    terrain: 'plains',
    features: [{ name: 'The Low Mound', barrow: true, discovered: true, discoveredBy: [0] }],
  };
  const turn = {
    G: {
      turn: 4,
      characters: [hero],
      players: [{ alignment: 'Undead' }],
      world: { provinces: [barrow, { ...barrow, features: [{ ...barrow.features[0], name: 'The High Mound' }] }] },
    },
  };
  expect(theLevelsHisRealmsAlignmentAddsAsALineTellsIt(turn, hero, 'necromancy')).toEqual({
    label: 'Undead alignment and Barrows held (2)',
    delta: 3,
  });
});
