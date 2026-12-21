// Each creed and race has at least ten computer-realm names of its own (R-494): the content's table holds a list for
// each of the seven creeds and the four humanoid races (28 lists), each of at least ten names; no name is in two lists or
// twice in one (as a name is compared: its case and its spaces at either end aside, R-495), none has spaces at either
// end, and none holds "Barrow" (the barrows are places on the map, batch E).
// Level 0 (static): the content's table, read as data; nothing of the game runs.
import { expect, test } from 'vitest';
import { KC_ALIGNMENTS, KC_HUMANOID_RACES } from '../../src/content/kingdoms-call-data.ts';
import { THE_COMPUTER_REALMS_NAMES_BY_CREED_AND_RACE } from '../../src/content/the-worlds-making-its-name-pools-sea-features-wild-beasts-fleets-skill-pools-and-the-bots-realms.ts';

const THE_FEWEST_NAMES_A_LIST_HOLDS = 10;
const PAIRS = KC_ALIGNMENTS.flatMap((creed) => KC_HUMANOID_RACES.map((race) => [creed, race] as const));

test('there is a list for each of the 28 creeds and races', () => {
  expect(PAIRS.length).toBe(28);
  expect(Object.keys(THE_COMPUTER_REALMS_NAMES_BY_CREED_AND_RACE).sort()).toEqual([...KC_ALIGNMENTS].sort());
  for (const creed of KC_ALIGNMENTS) {
    expect(Object.keys(THE_COMPUTER_REALMS_NAMES_BY_CREED_AND_RACE[creed]).sort(), creed).toEqual(
      [...KC_HUMANOID_RACES].sort(),
    );
  }
});

test.for(PAIRS)('%s %s: at least ten names', ([creed, race]) => {
  expect(THE_COMPUTER_REALMS_NAMES_BY_CREED_AND_RACE[creed][race].length).toBeGreaterThanOrEqual(
    THE_FEWEST_NAMES_A_LIST_HOLDS,
  );
});

test('no name is in two lists or twice in one, none has spaces at either end, and none holds "Barrow"', () => {
  const all = PAIRS.flatMap(([creed, race]) => THE_COMPUTER_REALMS_NAMES_BY_CREED_AND_RACE[creed][race]);
  const compared = all.map((name) => name.trim().toLowerCase());
  const twice = compared.filter((name, i) => compared.indexOf(name) !== i);
  expect(twice, 'names given twice').toEqual([]);
  expect(
    all.filter((name) => name !== name.trim()),
    'names with spaces at either end',
  ).toEqual([]);
  expect(
    all.filter((name) => /barrow/i.test(name)),
    'names holding "Barrow"',
  ).toEqual([]);
  expect(all.length).toBeGreaterThanOrEqual(280);
});
