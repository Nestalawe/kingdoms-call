// The realms the max-HP helpers fall back on when they are given none (plan P1-09b): `maxHpPlayers`, one state object
// in src/engine/heroes/skills-and-hp.ts. It was a top-level `let`, _MAXHP_PLAYERS, that two other files assigned (world
// generation, and the turn's stage after the phases); once the engine is modules (P1-09d) no file may assign another's
// binding, so they set the object's one field instead. Here:
// - it is one object from the moment the engine loads, with no realms yet, and stays that object: only its field
//   changes;
// - a new world sets it to the world's realms (generateNewGame), and a turn's save upgrade to the turn's
//   (migrateMaxHpV2);
// - the helpers read it when they are given no realms: a hero of a realm that holds Thick Hides (+2 maximum HP) has
//   17 HP, and 15 while it holds no realms. (Before R-431 set Iron constitution aside, an Orc's 18 showed it.)
// (The stage after the phases sets it too: tests/unit/after-the-phases-called-directly.test.ts.) Each check fails on a
// planted fault: world generation not setting the field, the save upgrade not setting it, a helper not reading it.
// Level 1 (unit): the engine alone, on its modules (since P1-14m; the bare vm before), fresh for this file.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import {
  botWorld,
  loadTheEngineOnItsModules,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';

interface Realm {
  race?: string;
  discoveries?: { id: string }[];
}

// the run's seed (npm test sets KC_SEED; the nightly varies it), 1 when none is set
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const engine = await loadTheEngineOnItsModules({ seed: SEED });
// (the engine's own module, fresh with it)
const theHpModule = await import('../../src/engine/heroes/skills-and-hp.ts');

describe('maxHpPlayers, the realms the max-HP helpers fall back on', () => {
  const holder = () => theHpModule.maxHpPlayers as unknown as { players: Realm[] | null };
  const first = holder();

  test('it is one object as the engine loads, holding no realms yet', () => {
    expect(first).toEqual({ players: null });
  });

  test("a new world sets it to the world's realms", () => {
    const world = JSON.parse(botWorld(engine, 3, { cols: 10, rows: 6 })) as { players: Realm[] };
    expect(holder()).toBe(first);
    expect(JSON.stringify(first.players)).toBe(JSON.stringify(world.players));
  });

  test("a turn's save upgrade sets it to the turn's realms", () => {
    const save = JSON.parse(botWorld(engine, 2, { cols: 10, rows: 6 })) as { players: Realm[] };
    (theHpModule.migrateMaxHpV2 as unknown as (gs: unknown) => void)(save);
    expect(holder()).toBe(first);
    expect(first.players).toBe(save.players);
  });

  test('the helpers read it when they are given no realms', () => {
    const computeMaxHp = theHpModule.computeMaxHp as unknown as (ch: unknown, players?: unknown) => number;
    const orc = { race: 'Orcish', player: 0, hpEarned: 0, items: [] };
    const elf = { race: 'Elven', player: 1, hpEarned: 0, items: [] };
    /** Realm 0 holds Thick Hides (ro08: +2 maximum HP for every hero in its service); realm 1 holds nothing. */
    const theRealms = [
      { race: 'Orcish', discoveries: [{ id: 'ro08' }] },
      { race: 'Elven', discoveries: [] },
    ];
    first.players = theRealms;
    expect([computeMaxHp(orc), computeMaxHp(elf)]).toEqual([17, 15]);
    first.players = null;
    expect(computeMaxHp(orc)).toBe(15);
    expect(computeMaxHp(orc, theRealms), 'given the realms, it reads those').toBe(17);
  });
});
