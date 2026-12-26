// R-477 (it widens R-259): every realm sees a local chieftain who leads companies in a province next to
// one it holds, as it sees another realm's hero there: his name and the rough size of his host (R-110's five bands),
// nothing more (no race, creed, temper or fame: Q399). His small chance to slip by unseen doesn't hide a host (Q400), and
// a guarded sea next to its coast counts as land does (Q401). A chieftain with no companies isn't seen this way, and one
// beside a hero of the realm's own is shown as any hero beside the realm's own is.
// What a realm's turn data says (buildTurnReport, src/views/turn-report.ts, on what the realm may see: playerView): the
// heroes it sees (heroesItSees, which the bots read too: R-043), the map's characters in the province next to its land
// (worldMeta's "border" tier) and the hero sightings (the report's Local Chieftains).
//
// Level 1 (unit): playerView and buildTurnReport called on a world the engine makes on its modules
// (tests/lib/a-staged-turn-on-the-engines-modules.ts) from KC_SEED, realm 0 holding only its capital (and, for the sea,
// one coastal province the test gives it), every hero of realm 0 at home. Not lower: what a realm sees is computed from
// the whole world.
import { expect, test } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface Unit {
  type: string;
  quality: string;
}
interface Character {
  id: number;
  name: string;
  player: number | null;
  alive: boolean;
  location: number;
  armies: Unit[];
  _isNeutralGuard?: boolean;
  _unspottedTurn?: number | null;
  [key: string]: unknown;
}
interface Province {
  id: number;
  row: number;
  col: number;
  terrain: string;
  owner: number | null;
  characters: number[];
  [key: string]: unknown;
}
interface World {
  turn: number;
  players: { name: string; homeProvinceId: number; provinces?: number[] }[];
  characters: Character[];
  world: { cols: number; rows: number; provinces: Province[] };
}
interface SeenHero {
  id: number;
  armyBand?: string;
  isNeutralGuard?: boolean;
  race?: unknown;
  alignment?: unknown;
  temper?: unknown;
  topSkill?: unknown;
}
interface View {
  heroesItSees: SeenHero[];
}
interface Report {
  worldMeta?: { provinces?: ({ id: number; characters?: { id: number; armyBand?: string }[] } | null)[] };
  heroSightings?: { type: string; name: string; armyBand?: string; text: string }[];
}

const army = (n: number): Unit[] =>
  Array.from({ length: n }, () => ({ type: 'Shieldwall Levies', quality: 'Average' }));

async function stage() {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { buildTurnReport } = await import('../../src/views/turn-report.ts');
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const { S } = sc.world({ realms: 2 });
  const G = S as unknown as World;
  const P = G.world.provinces;
  const near = (p: Province) =>
    (getNeighborsP(p as never, G.world.cols, G.world.rows, P as never) as unknown as Province[]).filter(Boolean);
  const moveTo = (c: Character, p: Province) => {
    const old = P[c.location];
    if (old) old.characters = old.characters.filter((id) => id !== c.id);
    if (!p.characters.includes(c.id)) p.characters.push(c.id);
    c.location = p.id;
  };
  const home0 = P[G.players[0]?.homeProvinceId ?? -1];
  if (!home0) throw new Error("could not stage: realm 0's capital");
  const held = () => new Set(P.filter((p) => p.owner === 0).map((p) => p.id));
  const chieftainIn = (p: Province) =>
    G.characters.find((c) => c.alive && c.player === null && c._isNeutralGuard === true && c.location === p.id);
  // a chieftain of his own province, on land next to realm 0's capital
  const beside = near(home0).find((p) => p.terrain !== 'sea' && !held().has(p.id) && chieftainIn(p));
  const chief = beside ? chieftainIn(beside) : undefined;
  if (!beside || !chief) throw new Error("could not stage: a chieftain's province next to realm 0's capital");
  G.characters
    .filter((c) => c.alive && c.player === 0)
    .forEach((c) => {
      moveTo(c, home0);
    });
  chief._unspottedTurn = null;
  const view = (): View => playerView(S as never, 0, null as never) as unknown as View;
  const report = (): Report => buildTurnReport(playerView(S as never, 0, null as never)) as unknown as Report;
  const seenIn = (v: View, c: Character) => v.heroesItSees.find((h) => h.id === c.id);
  const onTheMapAt = (rep: Report, c: Character) =>
    (rep.worldMeta?.provinces?.find((r) => r?.id === c.location)?.characters ?? []).find((x) => x.id === c.id);
  const sighted = (rep: Report, c: Character) => (rep.heroSightings ?? []).find((s) => s.name === c.name);
  return { G, P, near, held, home0, beside, chief, moveTo, chieftainIn, view, report, seenIn, onTheMapAt, sighted };
}

test('a chieftain leading a host next to your land is seen, with his name and his host’s rough size only', async () => {
  const { chief, beside, view, report, seenIn, onTheMapAt, sighted } = await stage();
  chief.armies = army(11);
  const seen = seenIn(view(), chief);
  expect(
    {
      band: seen?.armyBand,
      guard: seen?.isNeutralGuard,
      more: ['race', 'alignment', 'temper', 'topSkill'].filter((k) => seen && k in seen),
    },
    'among the heroes the realm sees: a large host (10 to 15 companies), and nothing of his race, creed, temper or fame',
  ).toEqual({ band: 'a large host', guard: true, more: [] });
  const rep = report();
  expect(onTheMapAt(rep, chief)?.armyBand, '…on the map, beside your land').toBe('a large host');
  const s = sighted(rep, chief);
  expect(
    { type: s?.type, band: s?.armyBand, text: s?.text },
    '…and among the Local Chieftains of the report, with words that name no race or creed',
  ).toEqual({
    type: 'neutral_guard',
    band: 'leads a large host',
    text: `Local chieftain ${chief.name} is in ${String(beside['name'])}, and leads a large host.`,
  });
});

test('his chance to slip by unseen does not hide a chieftain leading a host next to your land (Q400)', async () => {
  const { G, chief, view, seenIn } = await stage();
  chief.armies = army(3);
  chief._unspottedTurn = G.turn;
  expect(seenIn(view(), chief)?.armyBand).toBe('a modest band');
});

test('a chieftain with no companies next to your land is not seen this way', async () => {
  const { chief, view, seenIn } = await stage();
  chief.armies = [];
  expect(seenIn(view(), chief)).toBeUndefined();
});

test('a guarded sea next to your coast shows its chieftain’s fleet (Q401)', async () => {
  const { G, P, near, held, chief, moveTo, view, seenIn } = await stage();
  // a sea with a chieftain, as a world made before R-515 has (a new world's seas have none), and a land province
  // beside it that realm 0 is given; no other land of realm 0 touches the sea
  const sea = P.find(
    (p) =>
      p.terrain === 'sea' &&
      !near(p).some((n) => held().has(n.id)) &&
      near(p).some((n) => n.terrain !== 'sea' && n.owner == null),
  );
  const coast = sea ? near(sea).find((n) => n.terrain !== 'sea' && n.owner == null) : undefined;
  const guard = G.characters.find((c) => c.alive && c.player === null && c._isNeutralGuard === true && c !== chief);
  if (!sea || !coast || !guard) throw new Error('could not stage: a sea with unheld land beside it, and a chieftain');
  moveTo(guard, sea);
  guard.armies = army(2);
  guard._unspottedTurn = null;
  expect(seenIn(view(), guard), 'before realm 0 holds the coast').toBeUndefined();
  coast.owner = 0;
  G.players[0]?.provinces?.push(coast.id);
  expect(seenIn(view(), guard)?.armyBand, 'once it holds the coast').toBe('a small escort (a few units)');
});

test('a chieftain beside a hero of your own is shown as he always was: his race and creed too', async () => {
  const { G, chief, beside, moveTo, view, seenIn } = await stage();
  chief.armies = army(2);
  const mine = G.characters.find((c) => c.alive && c.player === 0);
  if (!mine) throw new Error('could not stage: a hero of realm 0');
  moveTo(mine, beside);
  const seen = seenIn(view(), chief);
  expect({ race: seen?.race != null, alignment: seen?.alignment != null }).toEqual({ race: true, alignment: true });
});
