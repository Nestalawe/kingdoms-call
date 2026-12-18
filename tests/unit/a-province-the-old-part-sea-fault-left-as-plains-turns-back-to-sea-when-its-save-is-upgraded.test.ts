// R-217: before #859, a sea parted and then flooded in one turn could end the turn as 'plains', a ground no table
// knows (the plain's key is 'plain'), and it stayed so in the save. The save's upgrade to version 5 turns such a
// province back to sea, once: the province itself, the ground a spell still at work would give back at the turn's end
// (`_flood.orig`, `_partSea.orig`), and each realm's memory of the province (`_provMemory`). Nobody is moved and no
// owner changes (a maintainer's answer of 19 December 2026). The step draws no dice and is safe to repeat.
//
// Level 1 (unit): the upgrade called on a made world; a static test can't upgrade a save, and no turn is needed.
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import '../lib/the-whole-engine.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_SAVED_GAMES_VERSION_THIS_BUILD_WRITES } from '../../src/engine/saves/the-saved-games-version-this-build-writes.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';

const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

type AProvince = GameState['world']['provinces'][number] & {
  _flood?: { orig: string; turn: number };
  _partSea?: { orig: string; turn: number; blockFleetsFromPhase: number };
};
type ARealmsMemory = Record<string, { terrain: string }>;

/** A world of three bot realms, as a save of version 4. */
function aSaveOfVersion4(): GameState {
  kcRng.seed(3);
  const G: unknown = generateNewGame(
    generateBotSetups([], 3, 0).map((b) => ({ ...b, gamePlayerId: 'gp' + String(b.id), name: b.kingdomName })),
    { cols: 8, rows: 7 },
    0,
    { seaPct: 20 },
  );
  const save = G as GameState;
  save.schemaVersion = 4;
  return save;
}
const provinces = (G: GameState): AProvince[] => G.world.provinces;
const must = <T>(x: T | undefined, what: string): T => {
  if (x === undefined) throw new Error(`the staging holds no ${what}`);
  return x;
};

describe("a running game (a save of version 4) is upgraded: the old Part Sea fault's 'plains' turn back to sea", () => {
  test("a province left as 'plains' is sea again; a plain, a forest and a sea stay as they were", () => {
    const G = aSaveOfVersion4();
    const theGullNarrows = must(
      provinces(G).find((p) => p.terrain === 'sea'),
      'sea',
    );
    theGullNarrows.terrain = 'plains';
    const others = provinces(G)
      .filter((p) => p !== theGullNarrows)
      .map((p) => [p.id, p.terrain]);
    upgradeGameState(G);
    expect([G.schemaVersion, theGullNarrows.terrain]).toEqual([THE_SAVED_GAMES_VERSION_THIS_BUILD_WRITES, 'sea']);
    expect(
      provinces(G)
        .filter((p) => p !== theGullNarrows)
        .map((p) => [p.id, p.terrain]),
    ).toEqual(others);
    expect(new Set(others.map(([, ground]) => ground)).has('plain'), 'the staging holds a true plain').toBe(true);
  });

  test("the ground a spell at work would give back, and each realm's memory of the province, turn back with it", () => {
    const G = aSaveOfVersion4();
    const [flooded, parted, remembered] = provinces(G).filter((p) => p.terrain !== 'sea');
    const a = must(flooded, 'first land province');
    const b = must(parted, 'second land province');
    const c = must(remembered, 'third land province');
    a.terrain = 'sea';
    a._flood = { orig: 'plains', turn: 1 };
    b.terrain = 'plain';
    b._partSea = { orig: 'plains', turn: 1, blockFleetsFromPhase: 2 };
    const realm = must(G.players[0] ?? undefined, 'realm 0') as { _provMemory?: ARealmsMemory };
    realm._provMemory = { [String(c.id)]: { terrain: 'plains' }, [String(a.id)]: { terrain: 'forest' } };
    upgradeGameState(G);
    expect([a._flood.orig, b._partSea.orig, realm._provMemory]).toEqual([
      'sea',
      'sea',
      { [String(c.id)]: { terrain: 'sea' }, [String(a.id)]: { terrain: 'forest' } },
    ]);
  });

  test('nobody is moved and no owner changes: the province keeps its owner, its garrison and the heroes in it', () => {
    const G = aSaveOfVersion4();
    const home = must(
      provinces(G).find((p) => p.owner === 0 && G.characters.some((c) => c.location === p.id)),
      'province of realm 0 with a hero in it',
    );
    home.terrain = 'plains';
    const before = JSON.stringify([
      home.owner,
      home.garrisonArmies,
      home.characters,
      G.characters.map((c) => [c.id, c.location]),
    ]);
    upgradeGameState(G);
    expect(home.terrain).toBe('sea');
    expect(
      JSON.stringify([home.owner, home.garrisonArmies, home.characters, G.characters.map((c) => [c.id, c.location])]),
    ).toBe(before);
  });

  test('the upgrade draws no dice for it, and a second upgrade changes nothing', () => {
    const G = aSaveOfVersion4();
    must(
      provinces(G).find((p) => p.terrain === 'sea'),
      'sea',
    ).terrain = 'plains';
    const plain = structuredClone(aSaveOfVersion4());
    kcRng.seed(7);
    upgradeGameState(plain);
    const after = kcRng();
    kcRng.seed(7);
    upgradeGameState(G);
    expect(kcRng()).toBe(after);
    const once = JSON.stringify(G);
    upgradeGameState(G);
    expect(JSON.stringify(G)).toBe(once);
  });
});
