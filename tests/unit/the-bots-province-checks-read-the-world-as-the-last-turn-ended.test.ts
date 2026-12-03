// The bots' checks of a province read the realm's view of the world as the last turn ended (B-17bi, R-043): the land,
// holder, wealth and levies of a province it sees, the provinces it remembers, the features it discovered and the
// graves it knows of come from the copy of the world the turn kept as it loaded the save, not from the world as the
// turn's start has left it. Two reads the view can't give yet stay on the world as it stands: the holder of a
// province beside only a hero of its own (B-17cb) and the true land of a province it sees only on the map (P1-23i).
// Each case keeps the world, then changes the world as it stands, and asks the checks: an answer from the changed
// world is a check still reading it.
// Level 1 (unit): the checks called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts), with the world kept as the turn keeps it. Not lower:
// the checks read a whole world and the realm's view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botBelief, botKnownFeatures, botKnowsGraves, botMapAsKnown } from '../../src/engine/bots/intel.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Realm 0 holds the middle province; a province next to it (in its view, live), and a province out of its sight with a
 *  neighbour further out of it (neither is realm 0's nor next to its land). */
function stage() {
  const b = aBotBoard(SEED);
  b.G.turn = 10;
  b.own(b.X, 0);
  const beside = b.must(b.ring1[0], 'a province next to the middle');
  const outOfSight = (p: (typeof b.G.world.provinces)[number]) =>
    p.owner !== 0 && !b.nbrs(p).some((q) => q.owner === 0);
  const farOff = b.must(
    b.G.world.provinces.find((p) => outOfSight(p) && b.nbrs(p).some(outOfSight)),
    'a province out of sight',
  );
  const outer = b.must(b.nbrs(farOff).find(outOfSight), 'a province beside it, out of sight');
  const G = b.state();
  upgradeGameState(G);
  return { b, G, beside, farOff, outer, me: b.must(b.G.players[0], 'realm 0') };
}

describe("the bots' province checks read the world as the last turn ended", () => {
  test('a province it sees: its holder, wealth and levies as the view gives them', () => {
    const { b, G, beside } = stage();
    beside.tax = 2;
    beside['armyTypes'] = ['Men-at-Arms'];
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: the realm's view still shows the middle its own and the province beside it unheld
    b.own(b.X, 1);
    b.own(beside, 1);
    beside.tax = 5;
    beside['armyTypes'] = ['Archers'];
    beside.terrain = 'hills';
    const belief = botBelief(G, 0, G.world.provinces[beside.id]);
    expect(belief?.owner, 'the holder').toBeNull();
    expect(belief?.tax, 'the wealth').toBe(2);
    expect(belief?.armyTypes, 'the levies').toEqual(['Men-at-Arms']);
    expect(belief?.terrain, 'the land').toBe('plain');
    expect(botMapAsKnown(G, 0)[beside.id]?.owner, 'the holder on its map').toBeNull();
  });

  test('a province beside only a hero of its own: the holder and the land as they stand (B-17cb, P1-23i)', () => {
    const { b, G, farOff, outer } = stage();
    b.hero({ player: 0, at: farOff });
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    b.own(outer, 2);
    outer.terrain = 'forest';
    const belief = botBelief(G, 0, G.world.provinces[outer.id]);
    expect(belief?.owner, 'the holder, read as it stands').toBe(2);
    expect(belief?.terrain, 'the land, read as it stands').toBe('forest');
    expect(botMapAsKnown(G, 0)[outer.id], 'its map').toEqual({ terrain: 'forest', owner: 2 });
  });

  test('a province it remembers or visited, a feature it discovered and the graves it knows of, as the view gives them', () => {
    const { b, G, farOff, me } = stage();
    const feature = { name: 'The Old Barrow', cleared: false, discoveredBy: [] as number[] };
    b.X['features'] = [feature];
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: a memory of the far province, a visit there, the barrow found and graves learned of
    me['_provMemory'] = { [String(farOff.id)]: { turn: 10, terrain: 'plain', owner: 1, tax: 3, armyTypes: [] } };
    feature.discoveredBy.push(0);
    farOff['visitedBy'] = [0];
    me['_graveIntel'] = { [String(farOff.id)]: { turn: 10 } };
    expect(botBelief(G, 0, G.world.provinces[farOff.id]), 'the far province, unknown to it').toBeNull();
    expect(botMapAsKnown(G, 0)[farOff.id], 'the far province on its map').toEqual({ terrain: null, owner: undefined });
    expect(botKnownFeatures(G, 0, G.world.provinces[b.X.id]), 'the barrow, not yet found').toEqual([]);
    expect(botKnowsGraves(G, 0, farOff.id), 'the graves, not yet known').toBe(false);
  });

  test('a feature it had discovered: the very feature of the world', () => {
    const { b, G } = stage();
    const hidden = { name: 'A Hidden Lair', cleared: false, discoveredBy: [] as number[] };
    const found = { name: 'A Found Shrine', cleared: false, discoveredBy: [0] };
    b.X['features'] = [hidden, found];
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const known = botKnownFeatures(G, 0, G.world.provinces[b.X.id]);
    expect(known, 'the shrine itself').toEqual([found]);
    expect(known[0], 'the same record').toBe(G.world.provinces[b.X.id]?.features[1]);
  });
});
