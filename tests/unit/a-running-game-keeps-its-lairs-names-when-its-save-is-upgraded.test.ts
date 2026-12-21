// Batch E, item 10 (R-497): running games keep their worlds. The lairs renamed by item 10 (no lair is called a Barrow,
// R-496) are renamed only in new worlds: a saved game, upgraded as the GM page upgrades it before a turn, keeps every
// lair's name, the old names with "Barrow" included. Each save fixture (tests/fixtures/saves/version-<n>.json, a
// made-up game of three bot realms, several holding "Barrow of the Nameless" and "Barrow of the Black Oath") is
// upgraded by upgradeGameState, and every name a lair with a guardian held in a province is still held there. The
// upgrade may add a feature (a version-4 save gains its barrows, R-331); it renames none. A save from before thematic
// lair names (no `_lairNamesV3`) is renamed once from today's pools, as it always was; every fixture holds the flag.
//
// Level 1 (unit): the upgrade is a function of a save; a static test can't upgrade a save. Red with the upgrade's
// thematic renaming made to run on every save (its `_lairNamesV3` guard taken out).
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// For each save fixture, upgraded by `upgradeGameState`, every province still holds each name its lairs with a
// guardian held before (a multiset: an added feature is allowed, a renamed or lost lair is not).
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import '../lib/the-whole-engine.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_SAVED_GAMES_VERSION_THIS_BUILD_WRITES } from '../../src/engine/saves/the-saved-games-version-this-build-writes.ts';

/** A save as the upgrade takes it. */
type Save = Parameters<typeof upgradeGameState>[0];
const FIXTURES = path.join(import.meta.dirname, '../fixtures/saves');
const VERSIONS = Array.from({ length: THE_SAVED_GAMES_VERSION_THIS_BUILD_WRITES + 1 }, (_, v) => v);

/** The names of each province's lairs with a guardian, province by province. */
function theLairsNames(save: Save): string[][] {
  return save.world.provinces.map((p) =>
    p.features.flatMap((f) => (!f.ritualSite && !f.barrow && f.monster && f.name ? [f.name] : [])),
  );
}

/** The names `before` holds that `after` no longer does, each as many times as it is missing. */
function missing(before: readonly string[], after: readonly string[]): string[] {
  const left = [...after];
  return before.filter((name) => {
    const at = left.indexOf(name);
    if (at < 0) return true;
    left.splice(at, 1);
    return false;
  });
}

test.for(VERSIONS)('the save of version %i, upgraded, keeps every lair name', (version) => {
  const json = fs.readFileSync(path.join(FIXTURES, `version-${String(version)}.json`), 'utf8');
  const save = JSON.parse(json) as Save;
  const before = theLairsNames(save);
  expect(before.flat().length, 'the save holds lairs').toBeGreaterThan(50);
  upgradeGameState(save);
  const after = theLairsNames(save);
  const lost = before.flatMap((names, id) =>
    missing(names, after[id] ?? []).map((name) => `province ${String(id)}: ${name}`),
  );
  expect(lost).toEqual([]);
});
