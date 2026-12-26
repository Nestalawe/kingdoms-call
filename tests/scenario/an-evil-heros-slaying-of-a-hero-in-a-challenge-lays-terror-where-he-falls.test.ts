// An Evil realm's hero who slays a hero lays one stack of his realm's Terror on the province where the hero fell, as
// long as the slayer's own realm doesn't hold it (R-308, R-321). Here in the duel before a battle: Captain Mord of
// Grimholt
// (Evil) challenges Sir Holt of Esterhold (Neutral) as he marches into Fernwick, Esterhold's province, and Sir Holt
// accepts and falls. Grimholt alone is told, with its realm's name (only an Evil realm sees Terror, R-102; the line
// names its realm), and the Terror is on Fernwick after the turn, Grimholt's.
// Level 2 (scenario): the challenge, the duel, the death and the battle after it all live inside the turn, played on
// the engine's modules (tests/lib/a-staged-turn-on-the-engines-modules.ts), on a world made from KC_SEED. Not lower:
// the slaying reaches the Terror through the duel before the battle, the death (handleHeroDeath) and the turn's line to
// the slayer's realm. The duel's outcome is made certain by a stand-in on resolveDuel (a vi.spyOn on
// engine/personal-combat/duels-and-character-encounters.ts, which the battle calls from another file): Captain Mord's
// challenge is won and Sir Holt is slain, so the outcome does not depend on the dice. Captain Mord marches with one
// Green company against Sir Holt's six Elite ones, so Grimholt's host loses the battle after the duel, lays no Terror
// of its own and takes nothing: Fernwick stays Esterhold's, and its one stack is the slaying's.
import { expect, test, vi } from 'vitest';
import { aStagedTurnOnTheEnginesModules, order, plan, type Line } from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface Province {
  id: number;
  name: string;
  terrain: string;
  col: number;
  row: number;
  owner?: number | null;
  characters?: number[];
  _terrorStacks?: number;
  _terrorisedBy?: number;
  [key: string]: unknown;
}
interface Character {
  id: number;
  name: string;
  player: number | null;
  alive?: boolean;
  isKing?: boolean;
  location: number;
  locationName?: string;
  [key: string]: unknown;
}
interface World {
  players: { name?: string }[];
  relations: Record<string, string>;
  characters: Character[];
  world: { cols: number; rows: number; provinces: Province[] };
}

test("an Evil realm's hero who slays a hero in a challenge lays a stack of his realm's Terror where he fell", async () => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const duels = await import('../../src/engine/personal-combat/duels-and-character-encounters.ts');
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const staged: { slayer: number | null } = { slayer: null };
  const theDuelsStood: string[] = [];
  vi.spyOn(duels, 'resolveDuel').mockImplementation((_tc, challenger, challenged) => {
    if (challenger.id !== staged.slayer) return { winner: null, loser: null };
    theDuelsStood.push(`${challenger.name} over ${challenged.name}`);
    challenged.hp = 0;
    return { winner: challenger, loser: challenged };
  });

  const land = (p: Province | null | undefined): p is Province => p != null && p.terrain !== 'sea';
  const place = (S: World, c: Character, p: Province) => {
    S.world.provinces.forEach((q) => {
      q.characters = (q.characters ?? []).filter((id) => id !== c.id);
    });
    p.characters = [...(p.characters ?? []), c.id];
    c.location = p.id;
    c.locationName = p.name;
  };
  const r = sc.turn<World, { mord: Character; holt: Character; fernwick: Province }>({
    cols: 10,
    rows: 6,
    seaPct: 10,
    alignments: ['Evil', 'Neutral'],
    prepare(S) {
      const mord = S.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
      const holt = S.characters.find((c) => c.alive && c.player === 1 && !c.isKing);
      // Fernwick: a province of Esterhold's beside a land province, the first such; Captain Mord is put beside it
      const fernwick = S.world.provinces.find(
        (q) =>
          land(q) &&
          q.owner === 1 &&
          (getNeighborsP(q, S.world.cols, S.world.rows, S.world.provinces) as (Province | null)[]).some(
            (y) => land(y) && y.id !== q.id && y.owner !== 1,
          ),
      );
      const beside =
        fernwick &&
        (getNeighborsP(fernwick, S.world.cols, S.world.rows, S.world.provinces) as (Province | null)[]).find(
          (y): y is Province => land(y) && y.id !== fernwick.id && y.owner !== 1,
        );
      if (!mord || !holt || !fernwick || !beside)
        throw new Error("could not stage: no hero in either realm, or no province of realm 1's beside other land");
      const [grimholt, esterhold] = S.players;
      if (!grimholt || !esterhold) throw new Error('could not stage: the world has fewer than two realms');
      grimholt.name = 'Grimholt';
      esterhold.name = 'Esterhold';
      S.relations = { ...S.relations, '0-1': 'enemy' };
      // everyone else off both provinces; neither holds a garrison or a guard
      S.characters = S.characters.filter(
        (c) => c === mord || c === holt || (c.location !== fernwick.id && c.location !== beside.id),
      );
      [fernwick, beside].forEach((p) => {
        p.characters = (p.characters ?? []).filter((id) => S.characters.some((c) => c.id === id));
        Object.assign(p, { neutralDefenders: [], npcArmies: 0, garrisonArmies: [], features: [] });
      });
      Object.assign(fernwick, { name: 'Fernwick' });
      Object.assign(beside, { owner: 0 });
      Object.assign(mord, {
        name: 'Captain Mord',
        items: [],
        hpEarned: 200,
        hp: 999,
        maxHp: 999,
        encounterPlan: { tactics: ['ME', 'ME', 'ME', 'ME', 'ME'], duelStance: 'challenge' },
        armies: [{ type: 'Militia', quality: 'Green', unitName: 'the Grim Levy' }],
      });
      Object.assign(holt, {
        name: 'Sir Holt',
        items: [],
        encounterPlan: { tactics: ['ME', 'ME', 'ME', 'ME', 'ME'], duelStance: 'accept' },
        armies: Array.from({ length: 6 }, (_, k) => ({
          type: 'Men-at-Arms',
          quality: 'Elite',
          unitName: `the Fernwick Guard ${String(k + 1)}`,
        })),
      });
      place(S, mord, beside);
      place(S, holt, fernwick);
      staged.slayer = mord.id;
      return { mord, holt, fernwick };
    },
    orders: (_S, c) => ({ [c.mord.id]: plan(order('move', c.fernwick.id)) }),
  });
  const fernwick = r.extra.fernwick;
  const after = (r.S2['world'] as World['world']).provinces[fernwick.id];
  const L: Line[] = r.log;
  expect(theDuelsStood, 'the stand-in is reached: Captain Mord wins the duel').toEqual(['Captain Mord over Sir Holt']);
  expect(after?.owner, 'the staging: Grimholt loses the battle after the duel, and Fernwick stays Esterhold’s').toBe(1);
  const told = L.filter((e) => (e.text ?? '').startsWith("💀 Grimholt's Terror falls on Fernwick"));
  expect(
    told.map((e) => [e.text, e['targets']]),
    'one line, naming the slayer and the slain, to Grimholt alone',
  ).toEqual([
    [
      "💀 Grimholt's Terror falls on Fernwick, where Captain Mord slew Sir Holt — the armies defending there fight demoralised against Grimholt and its allies, for three turns or until the province changes hands.",
      [0],
    ],
  ]);
  expect(
    { stacks: after?._terrorStacks, by: after?._terrorisedBy },
    "one stack of Grimholt's Terror on Fernwick after the turn",
  ).toEqual({ stacks: 1, by: 0 });
});
