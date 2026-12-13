// Hidden Paths (B-09i item 10; R-361, R-362, R-256): a Druidic realm's king's order, free, once a turn, given anywhere.
// For the rest of the turn and its views (until the next turn's orders), his host is hidden whenever it stands in a
// forest or jungle province: from the sight that shows a rival's host next to a realm's land, and from Good's
// Watch-fires. A realm still sees him in a province it holds, beside its own hero, or by a spell. Refused to a king of
// another creed, to a hero who is not the king, and a second time in a turn.
// Level 1 (unit): the resolver called directly on a world the engine makes from a fixed seed
// (tests/lib/a-battle-called-directly.ts), and what a realm may see (playerView) on a world the engine makes on its
// modules (tests/lib/a-staged-turn-on-the-engines-modules.ts). Not lower: what a realm sees is computed from the whole
// world, and the order writes the realm's mark. No dice.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { aWorld, companies, place, theTurnsContext } from '../lib/a-battle-called-directly.ts';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
// the resolver, or null before it is written (so each case fails on its own)
const theResolver =
  await import('../../src/engine/orders/alignment/hidden-paths-a-druidic-kings-order-to-hide-his-host-in-the-woods.ts').catch(
    () => null,
  );
const { movePoolsPerTurnTrackersEspionageResetsAndTheSaveSweepsBeforeTheBotsPlan: theTurnsStart } =
  await import('../../src/engine/turn/before-the-first-phase-war-without-warning-research-choices-messages-move-pools-and-default-defend.ts');

type Facts = ({ kind: string } & Record<string, unknown>)[];

describe('the order: the realm’s mark, once a turn, the king of a Druidic realm alone', () => {
  /** Thornwood (realm 0, Druidic unless another creed is given); King Alder and Warden Fenn of Thornwood. */
  const thornwood = (creed = 'Druidic') => {
    const G = aWorld(SEED);
    G.players.forEach((realm, i) => {
      realm.alignment = i === 0 ? creed : 'Neutral';
    });
    const realm = G.players[0];
    const king = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
    const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
    const home = G.world.provinces.find((p) => p.owner === 0);
    if (!realm || !king || !hero || !home) throw new Error('the world has no realm 0, king, hero and province');
    Object.assign(realm, { name: 'Thornwood' });
    Object.assign(king, { name: 'King Alder', armies: companies('Yeoman Longbows', 4, 'Average') });
    Object.assign(hero, { name: 'Warden Fenn' });
    place(G, king, home);
    place(G, hero, home);
    return { G, realm, king, hero, tc: theTurnsContext(G, 1) };
  };
  type Thornwood = ReturnType<typeof thornwood>;
  const give = (r: Thornwood, giver = r.king): Facts => {
    if (!theResolver) throw new Error('Hidden Paths has no resolver');
    const before = r.tc.turnLog.length;
    theResolver.resolveHiddenPathsOrder(r.tc as never, giver as never, r.G.players[0] as never);
    return r.tc.turnLog.slice(before).map((l) => l['fact'] as { kind: string } & Record<string, unknown>);
  };
  const marked = (r: Thornwood) => r.realm['_hiddenPathsThisTurn'] === true;

  test('King Alder takes the hidden paths: the realm is marked, and a line says so', () => {
    const r = thornwood();
    expect([give(r).map((f) => f.kind), marked(r)]).toEqual([['the king takes the hidden paths'], true]);
  });
  test('a second time in the turn: refused, as each kind of king’s order (R-256)', () => {
    const r = thornwood();
    give(r);
    expect(give(r).map((f) => f.kind)).toEqual(["the king has already given a king's order of this kind this turn"]);
  });
  test('Warden Fenn, not the king: refused; a king of another creed (Good): refused; neither marks the realm', () => {
    const r = thornwood();
    const good = thornwood('Good');
    expect([give(r, r.hero).map((f) => f.kind), marked(r), give(good).map((f) => f.kind), marked(good)]).toEqual([
      ['only the king walks the hidden paths'],
      false,
      ['only a Druidic crown walks the hidden paths'],
      false,
    ]);
  });
  test('the next turn’s start lifts the mark: the host is seen again unless the king gives it again', () => {
    const r = thornwood();
    give(r);
    theTurnsStart(r.tc as never);
    expect(marked(r)).toBe(false);
  });
});

interface Unit {
  type: string;
  quality: string;
}
interface Character {
  id: number;
  name: string;
  player: number | null;
  isKing: boolean;
  alive: boolean;
  location: number;
  armies: Unit[];
  _unspottedTurn?: number | null;
  [key: string]: unknown;
}
interface Province {
  id: number;
  name: string;
  terrain: string;
  owner: number | null;
  characters: number[];
  [key: string]: unknown;
}
interface Realm {
  name: string;
  alignment: string;
  homeProvinceId: number;
  provinces?: number[];
  _provMemory?: Record<string, unknown>;
  [key: string]: unknown;
}
interface World {
  players: Realm[];
  characters: Character[];
  relations?: Record<string, string>;
  world: { cols: number; rows: number; provinces: Province[] };
}

/** Brackmoor (realm 0, Good) holds its capital alone, with every hero of its own there, at war with Thornwood (realm
 *  1, Druidic); King Alder of Thornwood leads 4 companies. The land provinces 1 and 2 off Brackmoor's land (`ring1`,
 *  `ring2`), forest, both remembered by Brackmoor (its watch-fires reach the second). */
async function stage() {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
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
  const brackmoor = G.players[0];
  const thornwood = G.players[1];
  const home0 = P[brackmoor?.homeProvinceId ?? -1];
  const alder = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
  if (!brackmoor || !thornwood || !home0 || !alder) throw new Error("could not stage: two realms and realm 1's king");
  P.forEach((p) => {
    if (p.owner === 0 && p.id !== home0.id) p.owner = null;
  });
  Object.assign(brackmoor, { name: 'Brackmoor', alignment: 'Good', provinces: [home0.id], _provMemory: {} });
  Object.assign(thornwood, { name: 'Thornwood', alignment: 'Druidic' });
  G.relations = { ...G.relations, '0-1': 'enemy' };
  const distance = new Map<number, number>([[home0.id, 0]]);
  let frontier = [home0];
  for (let d = 1; d <= 2; d++) {
    const next: Province[] = [];
    frontier.forEach((p) => {
      near(p).forEach((n) => {
        if (distance.has(n.id)) return;
        distance.set(n.id, d);
        next.push(n);
      });
    });
    frontier = next;
  }
  const aLandProvinceAt = (d: number) => {
    const p = P.find((q) => distance.get(q.id) === d && q.terrain !== 'sea' && q.owner == null);
    if (!p) throw new Error(`could not stage: a land province ${String(d)} off Brackmoor's land`);
    return p;
  };
  const ring1 = aLandProvinceAt(1);
  const ring2 = aLandProvinceAt(2);
  for (const c of G.characters.filter((x) => x.alive && x.player === 0)) moveTo(c, home0);
  Object.assign(alder, {
    name: 'King Alder',
    armies: Array.from({ length: 4 }, () => ({ type: 'Yeoman Longbows', quality: 'Average' })),
    _unspottedTurn: null,
  });
  for (const p of [ring1, ring2]) {
    p.terrain = 'forest';
    (brackmoor._provMemory ??= {})[String(p.id)] = {
      turn: 1,
      phase: 1,
      name: p.name,
      terrain: p.terrain,
      race: null,
      tax: 3,
      armyTypes: [],
      features: [],
      owner: p.owner,
      ownerName: null,
      ownerColor: null,
      isHomeCapitalOfOwner: false,
    };
  }
  /** How Brackmoor's view shows King Alder: his host's rough size, or none where it doesn't see him. */
  const brackmoorSees = () =>
    playerView(S as never, 0, null as never).heroesItSees.find((h) => h.id === alder.id)?.armyBand ?? 'not seen';
  const takeTheHiddenPaths = (taken = true) => {
    if (taken) thornwood['_hiddenPathsThisTurn'] = true;
    else Reflect.deleteProperty(thornwood, '_hiddenPathsThisTurn');
  };
  return { home0, alder, ring1, ring2, moveTo, brackmoorSees, takeTheHiddenPaths };
}

describe('the sight: hidden in forest and jungle from the border sight and the Watch-fires (R-361, R-362)', () => {
  test('King Alder’s host of 4 in Greywood (forest) next to Brackmoor: seen as a modest band; on the hidden paths, not seen', async () => {
    const { alder, ring1, moveTo, brackmoorSees, takeTheHiddenPaths } = await stage();
    moveTo(alder, ring1);
    const without = brackmoorSees();
    takeTheHiddenPaths();
    expect([without, brackmoorSees()]).toEqual(['a modest band', 'not seen']);
  });
  test('on the hidden paths in Fernholm (plains) next to Brackmoor: seen; in jungle: hidden', async () => {
    const { alder, ring1, moveTo, brackmoorSees, takeTheHiddenPaths } = await stage();
    moveTo(alder, ring1);
    takeTheHiddenPaths();
    ring1.terrain = 'plains';
    const onThePlains = brackmoorSees();
    ring1.terrain = 'jungle';
    expect([onThePlains, brackmoorSees()]).toEqual(['a modest band', 'not seen']);
  });
  test('two provinces off, where Brackmoor’s Watch-fires reach: seen without the order, hidden with it', async () => {
    const { alder, ring2, moveTo, brackmoorSees, takeTheHiddenPaths } = await stage();
    moveTo(alder, ring2);
    const without = brackmoorSees();
    takeTheHiddenPaths();
    expect([without, brackmoorSees()]).toEqual(['a modest band', 'not seen']);
  });
  test('in a province Brackmoor holds, beside its own heroes: seen, the hidden paths or not', async () => {
    const { home0, alder, moveTo, brackmoorSees, takeTheHiddenPaths } = await stage();
    moveTo(alder, home0);
    home0.terrain = 'forest';
    takeTheHiddenPaths();
    expect(brackmoorSees()).toBe('a modest band');
  });
});
