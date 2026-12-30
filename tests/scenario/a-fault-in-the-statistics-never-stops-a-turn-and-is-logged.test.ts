// A fault in the statistics never stops a turn (docs/traps.md, "Hooks in the turn path must never fail a turn"): with
// every record the turn files for its statistics made to fail, the turn ends with the world, the GM's log and the
// reports it has with none failing, and each fault is a warning in the browser's log. A fault anywhere else (the GM's
// log, planted the same way) still stops the turn.
//
// The turn holds each kind of record that once stopped it: realm 0's king conquers a free plain beside his home, his
// battle opening with a spell; a hero casts Bless Province; a hero searches a lair.
//
// Level 2 (scenario): one real turn on a staged world, from KC_SEED. Not lower: that the turn carries on, through every
// caller, to the same end shows only in a turn. The door by itself, and the views' sorting of the records:
// tests/unit/a-record-for-the-statistics-that-fails-is-logged-and-lost-alone.test.ts.
import { expect, test, vi } from 'vitest';
import type { TurnContext } from '../../src/engine/turn/context.ts';
import { aStagedTurnOnTheEnginesModules, order, plan } from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface Unit {
  type: string;
  quality: string;
  unitName: string;
}
interface Character {
  id: number;
  player: number | null;
  alive?: boolean;
  isKing?: boolean;
  location: number;
  armies?: Unit[];
  items?: unknown[];
  skills?: Record<string, number>;
  encounterPlan?: { tactics: string[]; duelStance?: string };
}
interface Province {
  id: number;
  row: number;
  col: number;
  terrain: string;
  owner: number | null;
  characters: number[];
  features?: { monster?: unknown; cleared?: boolean; discovered?: boolean }[];
  [key: string]: unknown;
}
interface Staged {
  characters: Character[];
  world: { cols: number; rows: number; provinces: Province[] };
}

const companies = (n: number, quality: string): Unit[] =>
  Array.from({ length: n }, (_, i) => ({ type: 'Heavy Infantry', quality, unitName: `Testmere Company ${String(i)}` }));

/** The staged turn, played on fresh modules. `plant` is handed the turn's context as the turn begins; `warned` holds
 *  what the turn wrote as warnings. */
async function theTurn(plant?: (turnContext: Pick<TurnContext, '_tel' | 'turnLog'>) => void) {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const context = await import('../../src/engine/turn/context.ts');
  const warned: string[] = [];
  const createTurnContext = context.createTurnContext;
  // called from run-turn.ts, so the stand-in reaches the turn
  const theStandIn = vi.spyOn(context, 'createTurnContext').mockImplementation((...args) => {
    vi.mocked(console.warn).mockImplementation((...words: unknown[]) => void warned.push(words.map(String).join(' ')));
    const turnContext = createTurnContext(...args);
    plant?.(turnContext);
    return turnContext;
  });
  try {
    const played = sc.turn<
      Staged,
      { king: Character; caster: Character; searcher: Character; field: Province; lair: number }
    >({
      realms: 2,
      seaPct: 10,
      prepare(S) {
        const { provinces, cols, rows } = S.world;
        const mine = S.characters.filter((c) => c.alive && c.player === 0);
        const king = mine.find((c) => c.isKing);
        const [caster, searcher] = mine.filter((c) => !c.isKing);
        const home = provinces.find((p) => p.id === king?.location);
        if (!king || !caster || !searcher || !home) throw new Error("could not stage: realm 0's king, heroes and home");
        const beside = getNeighborsP(home as never, cols, rows, provinces as never) as unknown as Province[];
        const field = beside.find((p) => p.owner === null && p.terrain !== 'sea');
        const lair = (home.features ?? []).findIndex((f) => f.monster && !f.cleared);
        const itsFeature = home.features?.[lair];
        if (!field || !itsFeature) throw new Error('could not stage: a free land province and a lair beside the king');
        itsFeature.discovered = true;
        S.characters = S.characters.filter((c) => c.player !== null || c.location !== field.id);
        const defenders = companies(1, 'Green');
        Object.assign(field, {
          terrain: 'plain',
          characters: [],
          features: [],
          garrisonArmies: [],
          npcArmies: 1,
          _leaderlessDefenders: true, // a company with no chieftain fights on
          neutralDefenders: defenders,
          armyTypes: ['Heavy Infantry'],
        });
        for (const c of [king, caster, searcher]) {
          const was = provinces.find((p) => p.id === c.location);
          if (was) was.characters = was.characters.filter((id) => id !== c.id);
          home.characters.push(c.id);
          c.location = home.id;
          c.items = [];
          c.armies = [];
        }
        king.armies = companies(6, 'Elite');
        king.skills = { ...king.skills, elemental: 5 };
        king.encounterPlan = { tactics: ['CS:elemental', 'ME', 'ME', 'ME', 'ME'], duelStance: 'refuse' };
        caster.skills = { ...caster.skills, white: 5 };
        searcher.encounterPlan = { tactics: ['ME', 'ME', 'ME', 'ME', 'ME'], duelStance: 'refuse' };
        return { king, caster, searcher, field, lair };
      },
      orders: (S, x) => ({
        [x.king.id]: plan(order('move', x.field.id)),
        [x.caster.id]: plan(order('cast_spell', 'Bless Province', x.caster.location)),
        [x.searcher.id]: plan(order('search', x.lair)),
      }),
    });
    expect(theStandIn, 'the stand-in on the context was reached').toHaveBeenCalledTimes(1);
    return { played, warned };
  } finally {
    vi.restoreAllMocks();
  }
}

test("a turn whose every record for the statistics fails ends as it would have, each fault in the browser's log", async () => {
  const sound = await theTurn();
  const { battles, encounters, captures, spells } = sound.played.collected as Record<string, { ctx?: string }[]>;
  expect(battles?.length, 'staged: a battle').toBeGreaterThan(0);
  expect(encounters?.length, 'staged: a lair fought').toBeGreaterThan(0);
  expect(captures?.length, 'staged: a province taken').toBeGreaterThan(0);
  expect(spells?.filter((s) => s.ctx === 'battle').length, 'staged: a spell worked in a battle').toBeGreaterThan(0);
  expect(spells?.filter((s) => s.ctx === undefined).length, 'staged: a spell cast by the order').toBeGreaterThan(0);

  let failed = 0;
  const faulty = await theTurn(({ _tel }) => {
    _tel.factsInTheTurnsOrder.push = () => {
      failed++;
      throw new Error('a planted fault in the statistics');
    };
  });
  expect(failed, 'every record failed').toBeGreaterThanOrEqual(5);
  expect(faulty.played.S2).toEqual(sound.played.S2);
  expect(faulty.played.log).toEqual(sound.played.log);
  expect(faulty.played.reports).toEqual(sound.played.reports);
  expect(faulty.warned.filter((w) => w.includes('a planted fault in the statistics'))).toHaveLength(failed);
  expect(sound.warned.filter((w) => w.startsWith('statistics:'))).toEqual([]);
});

test("a fault outside the statistics still stops the turn: the GM's log failing where a record did", async () => {
  await expect(
    theTurn(({ turnLog }) => {
      turnLog.push = () => {
        throw new Error("a planted fault in the turn's log");
      };
    }),
  ).rejects.toThrow("a planted fault in the turn's log");
});
