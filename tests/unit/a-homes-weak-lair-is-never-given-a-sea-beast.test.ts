// A home's weak lair is never given a sea beast (KD-424). The world's making makes sure each king's home holds a weak
// lair (S9, src/engine/world/the-worlds-making/s09-each-home-tailored-and-its-king-and-heroes-made.ts): it gives the
// lair a Weak beast drawn from every Weak beast but the sea's. The sea's beasts are the one list the lairs' grading
// and the sea's own stages read, `SEA_GUARDIAN_NAMES` (src/engine/names.ts); the guarantee once read a shorter list of
// its own, so seven weak sea beasts (a Reef Piranha Swarm, a Drowned Deckhand…) could keep a land lair.
//
// Level 1 (unit): the guarantee's pool, read from the function S9 draws from, beside the beasts' table. Not lower: the
// pool is the table filtered by the sea's list, both data. Not through a made world: the lairs' grading (S17) redraws
// every guardian before the world is handed on, so a made world never shows S9's draw; and which beast a seed draws is
// luck, where the pool holds or not.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { MONSTERS_P } from '../../src/content/kingdoms-call-data.ts';
import { SEA_GUARDIAN_NAMES } from '../../src/engine/names.ts';
import { theBeastsAHomesWeakLairMayBeGiven } from '../../src/engine/world/the-worlds-making/s09-each-home-tailored-and-its-king-and-heroes-made.ts';

test("a home's weak lair may be given every Weak beast of the land, and no beast of the sea", () => {
  const names = theBeastsAHomesWeakLairMayBeGiven().map((m) => m.name);
  expect(names.filter((n) => SEA_GUARDIAN_NAMES.has(n))).toEqual([]);
  expect(names).toEqual(
    MONSTERS_P.filter((m) => m.power === 'Weak' && !SEA_GUARDIAN_NAMES.has(m.name)).map((m) => m.name),
  );
  expect(names.length).toBeGreaterThan(0);
});
