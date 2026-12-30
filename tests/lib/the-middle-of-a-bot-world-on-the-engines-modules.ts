// The middle of a bot world (the turn's board's stage, tests/lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-
// modules.ts), made on the engine's modules, imported
// directly, with no vm: for unit tests of the bots' passes and judgements, which take the world (G) and nothing else.
// Three bot realms on a 10×8 map the engine makes from a seed; the province at row 4, column 5 (X), its six
// neighbours (ring1) and theirs (ring2) are open plain, unowned and unvisited, with no garrison, guard or lair, and no
// realm's home (one the seed's world put there stands far from the middle instead); nobody stands
// anywhere and nobody has orders. Realms 0 and 1 are at war, 0 and 2 allied, 1 and 2 at peace.
//
//   const b = aBotBoard(SEED);
//   b.own(b.X, 0);
//   const king = b.hero({ player: 0, at: b.X, king: true, troops: 3 });
//   botDuelStance(theInputAComputerRealmPlansFrom(b.G, 0), king, forecast);
//
// The bots read the world through their own caches, keyed by the world object, so every board is a fresh world. A seed
// gives the same board whatever was made before it: the names already given are cleared, each seed's world is
// made once a file, and the dice and the heroes' numbers start where making that world leaves them.
import './the-whole-engine.ts';
import { vi } from 'vitest';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { _usedBotKingdomNames, generateBotSetups } from '../../src/engine/bots/setup.ts';
import { _usedHeroEpithets, _usedHeroFirsts, _usedHeroNames } from '../../src/engine/names.ts';
import { _usedArmyUnitNames } from '../../src/engine/dice-and-army-names.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { getNeighborsP, hexDistP } from '../../src/engine/world/map-helpers.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';

export interface Unit {
  type: string;
  quality: string;
  race: string;
  unitName: string;
  [key: string]: unknown;
}
export interface Province {
  id: number;
  row: number;
  col: number;
  name: string;
  terrain: string;
  owner: number | null;
  tax: number;
  characters: number[];
  garrisonArmies: Unit[];
  neutralDefenders: Unit[];
  [key: string]: unknown;
}
export interface Character {
  id: number;
  name: string;
  player: number | null;
  isKing: boolean;
  alive: boolean;
  location: number;
  armies: Unit[];
  skills: Record<string, number>;
  hp: number;
  maxHp: number;
  [key: string]: unknown;
}
export interface World {
  turn: number;
  relations: Record<string, string>;
  players: { name: string; provinces: number[]; [key: string]: unknown }[];
  characters: Character[];
  turnOrders: Record<string, unknown[]>;
  world: { cols: number; rows: number; provinces: Province[] };
  [key: string]: unknown;
}
export interface HeroSpec {
  player: number | null;
  at: Province;
  /** Companies of Men-at-Arms, Average, Human. */
  troops?: number;
  king?: boolean;
  skills?: Record<string, number>;
  hp?: number;
}

const quietly = <T>(body: () => T): T => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  try {
    return body();
  } finally {
    log.mockRestore();
    warn.mockRestore();
  }
};
const must = <T>(v: T | null | undefined, what: string): T => {
  if (v == null) throw new Error('could not stage: no ' + what);
  return v;
};
let nextId = 9000;
/** The engine's lists of the names already given, which carry over from world to world. */
const THE_NAMES_GIVEN: readonly Set<unknown>[] = [
  _usedBotKingdomNames,
  _usedHeroNames,
  _usedHeroFirsts,
  _usedHeroEpithets,
  _usedArmyUnitNames,
];
/** Each seed's world as the engine made it, the dice it drew and the names it gave, kept once a file. */
const theWorldsMade = new Map<
  number,
  { readonly theWorld: string; readonly theDiceDrawn: number; readonly theNamesGiven: readonly unknown[][] }
>();
/** The engine's world for a seed, made once; the dice and the names given are left as making it leaves them. */
function theWorldOfASeed(seed: number): string {
  const kept = theWorldsMade.get(seed);
  const theDice = kcRngStream(seed);
  if (kept) {
    for (let n = 0; n < kept.theDiceDrawn; n++) theDice();
    kcRng.use(theDice);
    THE_NAMES_GIVEN.forEach((list, i) => {
      list.clear();
      (kept.theNamesGiven[i] ?? []).forEach((name) => list.add(name));
    });
    return kept.theWorld;
  }
  // a board starts with no name given, whatever was made before it
  THE_NAMES_GIVEN.forEach((list) => {
    list.clear();
  });
  let theDiceDrawn = 0;
  kcRng.use(() => {
    theDiceDrawn++;
    return theDice();
  });
  try {
    const setups = generateBotSetups([], 3, 0).map((s) => ({
      ...s,
      gamePlayerId: 'gp' + String(s.id),
      name: s.kingdomName,
    }));
    const theWorld = JSON.stringify(quietly(() => generateNewGame(setups, { cols: 10, rows: 8 }, 999, {})));
    theWorldsMade.set(seed, { theWorld, theDiceDrawn, theNamesGiven: THE_NAMES_GIVEN.map((list) => [...list]) });
    return theWorld;
  } finally {
    kcRng.use(theDice);
  }
}

export function aBotBoard(seed: number) {
  // each board's heroes are numbered from the same start, whatever boards came before it
  nextId = 9000;
  const made: unknown = JSON.parse(theWorldOfASeed(seed));
  const G = made as World;
  // a game begun before R-255 (no mark): its three realms keep their diplomacy, which the cases staged on it pin; R-255's
  // own tests mark it (unit/a-game-begun-with-three-realms-or-fewer-may-only-declare-war)
  Reflect.deleteProperty(G, 'diplomacyWarOnly');
  G.relations = { '0-1': 'enemy', '0-2': 'allied', '1-2': 'neutral' };
  // the three realms have met, as their relations say: a card each for the other two (a realm reads one it never met as
  // neutral)
  G.players.forEach((p, i) => {
    p['_encountered'] = G.players.flatMap((_, j) => (j === i ? [] : [j]));
  });
  G.characters = [];
  G.turnOrders = {};
  G['mercenaries'] = [];
  const ps = G.world.provinces;
  ps.forEach((p) => {
    p.characters = [];
    // the graves a new world seeds (R-350) lifted: a case's board holds only the graves its case lays
    Reflect.deleteProperty(p, 'battleGraves');
  });
  const nbrs = (p: Province): Province[] =>
    (getNeighborsP(p, G.world.cols, G.world.rows, ps) as (Province | null)[]).filter(
      (q): q is Province => q != null && q.id !== p.id,
    );
  const X = must(
    ps.find((p) => p.row === 4 && p.col === 5),
    'middle province',
  );
  const ring1 = nbrs(X);
  const ring2 = [...new Set(ring1.flatMap(nbrs))].filter((p) => p !== X && !ring1.includes(p));
  const near = [X, ...ring1, ...ring2];
  // no province there is a realm's home: a home can't be bought by Trade Pact nor blighted, whoever holds it. A realm
  // whose home the seed's world put there has it, held by nobody, on the free land furthest from the middle
  const howFar = (p: Province): number => hexDistP(X, p, G.world.cols);
  G.players.forEach((pl) => {
    if (!near.some((p) => p.id === pl['homeProvinceId'])) return;
    const theHomesNow = G.players.map((other) => other['homeProvinceId']);
    pl['homeProvinceId'] = must(
      ps
        .filter((p) => !near.includes(p) && p.owner === null && p.terrain !== 'sea' && !theHomesNow.includes(p.id))
        .sort((a, b) => howFar(b) - howFar(a) || a.id - b.id)[0],
      'free land beyond the rings for a home',
    ).id;
  });
  near.forEach((p) =>
    Object.assign(p, {
      terrain: 'plain',
      owner: null,
      features: [],
      garrisonArmies: [],
      neutralDefenders: [],
      npcArmies: 0,
      // visited by no realm: a visit the seed's world left there would put the ring beside it in that realm's sight
      visitedBy: [],
      // nor explored: a realm starts with its home wholly mapped, and the seed's world may put a home here (moved above)
      exploredBy: {},
    }),
  );
  G.players.forEach((pl) => {
    pl.provinces = pl.provinces.filter((id) => !near.some((p) => p.id === id));
  });
  /** Gives `p` to realm `pi` (or to nobody). */
  const own = (p: Province, pi: number | null): void => {
    G.players.forEach((pl) => {
      pl.provinces = pl.provinces.filter((id) => id !== p.id);
    });
    p.owner = pi;
    if (pi != null) must(G.players[pi], 'realm ' + String(pi)).provinces.push(p.id);
  };
  /** Stands a new hero of `player` in `at`, leading `troops` companies of Men-at-Arms. */
  const hero = (s: HeroSpec): Character => {
    const id = ++nextId;
    const c: Character = {
      id,
      name: `Hero ${String(id)}`,
      isKing: !!s.king,
      player: s.player,
      race: 'Human',
      alignment: 'Neutral',
      temper: 'Cautious',
      hp: s.hp ?? 20,
      maxHp: s.hp ?? 20,
      skills: s.skills ?? { melee: 2, tactical: 2, march: 1, spy: 0 },
      aptitude: {},
      armies: Array.from({ length: s.troops ?? 0 }, (_, k) => ({
        type: 'Men-at-Arms',
        quality: 'Average',
        race: 'Human',
        unitName: `Men-at-Arms #${String(id)}.${String(k)}`,
      })),
      items: [],
      location: s.at.id,
      locationName: s.at.name,
      alive: true,
      merits: 0,
      spellsUsedThisTurn: [],
    };
    G.characters.push(c);
    s.at.characters.push(id);
    return c;
  };
  /** The world as the engine's functions take it. */
  const state = (): GameState => made as GameState;
  return { G, state, X, ring1, ring2, nbrs, own, hero, must };
}
export type BotBoard = ReturnType<typeof aBotBoard>;
