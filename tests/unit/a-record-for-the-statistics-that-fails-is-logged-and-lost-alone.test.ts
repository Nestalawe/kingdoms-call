// The statistics' one door and what sorts what it files (docs/traps.md, "Hooks in the turn path must never fail a
// turn"): a record that can't be made, or can't be filed, is lost alone, with a warning in the browser's log; the
// records beside it are kept, in the turn's order, and nothing is thrown.
//
// Level 1 (unit): recordForTheStatistics and theStatisticsOfTheTurn called directly on a made-up telemetry. That a whole
// turn carries on to the same end: tests/scenario/a-fault-in-the-statistics-never-stops-a-turn-and-is-logged.test.ts.
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import '../lib/the-whole-engine.ts';
import type { TurnTelemetry } from '../../src/engine/turn/context.ts';
import {
  recordForTheStatistics,
  type TheFactForTheStatistics,
} from '../../src/engine/turn/events-and-their-audiences.ts';
import { theStatisticsOfTheTurn } from '../../src/views/the-statistics-of-the-turn.ts';

const warned: unknown[][] = [];
beforeEach(() => {
  warned.length = 0;
  vi.spyOn(console, 'warn').mockImplementation((...words: unknown[]) => void warned.push(words));
});
afterEach(() => {
  vi.restoreAllMocks();
});

const aSpell = (spell: string): TheFactForTheStatistics => ({
  kind: 'a spell worked in a battle or a duel, for the statistics',
  record: { ph: 0, pi: 0, charId: 7, spell, school: 'white', lvl: 1, chance: 40, ok: true, ctx: 'battle' },
});
const aTelemetry = (): TurnTelemetry => ({ pre: {}, orders: {}, factsInTheTurnsOrder: [] });

test('a record that throws as it is made is lost alone, and logged', () => {
  const telemetry = aTelemetry();
  const theFault = new Error('no such hero');
  recordForTheStatistics({ _tel: telemetry }, () => aSpell('Heal'));
  recordForTheStatistics({ _tel: telemetry }, () => {
    throw theFault;
  });
  recordForTheStatistics({ _tel: telemetry }, () => aSpell('Bless Unit'));
  expect(theStatisticsOfTheTurn(telemetry).spells.map((s) => s.spell)).toEqual(['Heal', 'Bless Unit']);
  expect(warned).toEqual([['statistics: a record was lost:', theFault]]);
});

test('a record that can’t be filed is logged, and nothing is thrown', () => {
  recordForTheStatistics({ _tel: {} as TurnTelemetry }, () => aSpell('Heal'));
  expect(warned).toHaveLength(1);
  expect(warned[0]?.[1]).toBeInstanceOf(TypeError);
});

test('a filed record that can’t be read after the turn is lost alone, and logged: the reports are still built', () => {
  const telemetry = aTelemetry();
  telemetry.factsInTheTurnsOrder.push(aSpell('Heal'), null as unknown as TheFactForTheStatistics, aSpell('Bless Unit'));
  expect(theStatisticsOfTheTurn(telemetry).spells.map((s) => s.spell)).toEqual(['Heal', 'Bless Unit']);
  expect(warned).toHaveLength(1);
  expect(warned[0]?.[0]).toBe('statistics: a record was lost:');
});
