// A beaten guard's company that disbands leaves no mark in the province's defenders (KD-021, met by set B's
// `scripted-07` once P1-23ao, #907, moved the dice). A guard-led battle is fought on a copy of the guard's companies;
// the battle's caller then puts back the province's own list of defenders, which holds the very same companies.
// When the guard is beaten, erodeGuardSurvivors may wear a Green company below Green: it disbands, and the guard's
// host drops it. Its `_disbanded` mark was left on the company, which the province's list still holds, so the save
// kept a field its schema doesn't know, and the next turn's save check refused to run.
// Staged: a guard of two Warg Riders companies (one Green), the province's list holding the same two; the dice fed in
// order (the Green one stays, is worn down and disbands; the other stays and holds). Checked: the guard keeps the
// other company alone, the province's list parses strictly as the save's schema (no `_disbanded`), and the dice
// drawn are the four given.
// Why: the save check (P1-15f8) stops a live game's turn on such a field; no lower test reaches the mark, and the
// matrix meets it only in one game of set B.
// Level 1 (unit): erodeGuardSurvivors called directly on a staged guard and province, the dice fed (kcRng.use); no turn
// is played. Not lower: the mark is a value the code writes, which a syntax tree can't evaluate; not higher: the
// battle before it adds only more dice.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import {
  GUARD_DEMOTE_CHANCE,
  GUARD_FLIGHT_CHANCE,
  erodeGuardSurvivors,
} from '../../src/engine/battle/hosts-gained-in-a-province.ts';
import { ArmySchema } from '../../src/schemas/saved-game-state.ts';
import type { Army } from '../../src/schemas/saved-game-state.ts';
import { strictIssues } from '../lib/strict-schema.ts';

describe("a beaten guard's company that disbands (KD-021)", () => {
  test("leaves no mark on the province's list of defenders, which holds the same companies", () => {
    const green: Army = { type: 'Warg Riders', quality: 'Green', race: 'Orcish', unitName: 'the Iron-Fang Mounted' };
    const average: Army = { type: 'Warg Riders', quality: 'Average', race: 'Orcish', unitName: 'the Cruel Cavalry' };
    const guard = { name: 'Mosswen of the Deep Forest', armies: [green, average] };
    const prov = { id: 66, name: 'Gashreach', terrain: 'plain', neutralDefenders: [green, average] };
    const tc = { G: { mercenaries: [] } };
    // each company: its flight die (at its chance: it stays), then its wear die (under its chance: worn down, the
    // Green one disbands; at its chance: it holds)
    const dice = [GUARD_FLIGHT_CHANCE, 0, GUARD_FLIGHT_CHANCE, GUARD_DEMOTE_CHANCE];
    let drawn = 0;
    const was = kcRng.use(() => dice[drawn++] ?? Number.NaN);
    let kept: Army[];
    try {
      kept = erodeGuardSurvivors(
        ...([tc, guard, prov, guard.armies, () => undefined, 'Rowan', false, guard.armies] as unknown as Parameters<
          typeof erodeGuardSurvivors
        >),
      );
    } finally {
      kcRng.use(was);
    }
    expect(drawn).toBe(4);
    expect(kept.map((a) => a.unitName)).toEqual(['the Cruel Cavalry']);
    expect(prov.neutralDefenders.flatMap((a) => strictIssues(ArmySchema, a))).toEqual([]);
  });
});
