// The ancestors' watch over every fallen king (B-09j item 17; R-384, as the maintainer answered after the PR, 14
// December 2026): when a Pagan realm's next king falls, the king before him passes beyond recall, as he always has
// (only the most recent fallen king may be raised; his grave leaves the world's graveyard), yet his realm still keeps
// watch where he lies. Played through the engine's own handling of a hero's death (handleHeroDeath): King Brannoc of
// Hollowmere falls and is borne to his home; Hollowmere then loses its home and holds only Fernholm, far from it; its
// next monarch falls and is borne to Fernholm.
// Level 1 (unit): handleHeroDeath and the watch's rule (theProvincesTheAncestorsWatch) on a world of two bot realms the
// engine makes from a fixed seed (tests/lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts). Not lower:
// the grave is written by the death's handling, which reads the realm, its land and its earlier king. No dice decide
// anything here.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import {
  aFreshTurnsContextOnTheWorld,
  botWorld,
  loadTheEngineOnItsModules,
  quietEngineLog,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';

interface Province {
  id: number;
  name: string;
  terrain: string;
  owner: number | null;
  characters?: number[];
  [key: string]: unknown;
}
interface Character {
  id: number;
  name: string;
  player: number | null;
  isKing?: boolean;
  alive: boolean;
  location: number;
  [key: string]: unknown;
}
interface Realm {
  name: string;
  alignment: string;
  provinces: number[];
  _resurrectableMonarchId?: number | null;
  [key: string]: unknown;
}
interface World {
  players: Realm[];
  characters: Character[];
  heroGraveyard?: { id: number; player: number | null; _monarch?: boolean }[];
  world: { cols: number; rows: number; provinces: Province[] };
}

// the run's seed (npm test sets KC_SEED; the nightly varies it), 1 when none is set
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const engine = await loadTheEngineOnItsModules({ seed: SEED });
quietEngineLog(engine);
const { handleHeroDeath } = await import('../../src/engine/heroes/hero-death-and-leaderless-hosts.ts');
const { theProvincesTheAncestorsWatch } =
  await import('../../src/engine/sight/the-ancestors-watch-a-pagan-realm-keeps-where-its-heroes-fell.ts');
const { homeProvinceIdFor } = await import('../../src/engine/grand-design.ts');
const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');

test('King Brannoc passes beyond recall when the next monarch falls, but Hollowmere still watches his home; only the last can be raised', () => {
  const tc = aFreshTurnsContextOnTheWorld(engine, botWorld(engine, 2, { cols: 10, rows: 6 }, { seaPct: 10 }));
  const G = tc.G as unknown as World;
  const P = G.world.provinces;
  const near = (p: Province) =>
    (getNeighborsP(p as never, G.world.cols, G.world.rows, P as never) as unknown as Province[]).filter(Boolean);
  const hollowmere = G.players[0];
  const homeId = homeProvinceIdFor(tc.G, 0);
  const home = homeId == null ? undefined : P[homeId];
  const brannoc = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const wenna = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  const fernholm = P.find(
    (q) => q.terrain !== 'sea' && q.owner == null && q !== home && home && !near(home).includes(q),
  );
  if (!hollowmere || !home || !brannoc || !wenna || !fernholm)
    throw new Error('could not stage: Hollowmere, its home, its king, a hero and Fernholm');
  Object.assign(hollowmere, { name: 'Hollowmere', alignment: 'Pagan' });
  Object.assign(brannoc, { name: 'King Brannoc', skills: {}, items: [], hp: 0 });
  Object.assign(wenna, { name: 'Seer Wenna', skills: {}, items: [], hp: 0 });
  Object.assign(fernholm, { name: 'Fernholm' });
  const watched = () => {
    const w = theProvincesTheAncestorsWatch(tc.G as never, 0);
    return { home: w.has(home.id), fernholm: w.has(fernholm.id) };
  };
  const theKingsGraves = () => (G.heroGraveyard ?? []).filter((g) => g.player === 0 && g._monarch).map((g) => g.id);

  // King Brannoc falls at home, and is borne there
  brannoc.location = home.id;
  handleHeroDeath(tc as never, brannoc as never, null, {});
  const afterTheFirst = { watched: watched(), graves: theKingsGraves(), raisable: hollowmere._resurrectableMonarchId };

  // Hollowmere loses its home and holds Fernholm alone; Seer Wenna wears the crown, and falls there
  home.owner = 1;
  fernholm.owner = 0;
  hollowmere.provinces = [fernholm.id];
  G.characters.forEach((c) => {
    if (c.player === 0) c.isKing = c === wenna;
  });
  wenna.location = fernholm.id;
  handleHeroDeath(tc as never, wenna as never, null, {});
  const afterTheSecond = { watched: watched(), graves: theKingsGraves(), raisable: hollowmere._resurrectableMonarchId };

  expect({ afterTheFirst, afterTheSecond }).toEqual({
    afterTheFirst: { watched: { home: true, fernholm: false }, graves: [brannoc.id], raisable: brannoc.id },
    // Brannoc's grave has left the graveyard (beyond recall), Wenna's alone may be raised, and both are watched
    afterTheSecond: { watched: { home: true, fernholm: true }, graves: [wenna.id], raisable: wenna.id },
  });
});
