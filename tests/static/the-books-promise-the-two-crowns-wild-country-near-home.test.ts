// The books promise what world generation gives (R-561): a Druidic king has at least one land Creature province within
// two provinces of home, and an Evil king a land Monster province, where the map allows. The rulebook says so in both
// crowns' entries and in the chapter on the world, and the player portal's Druidic and Evil blurbs say the same; none
// says "always", and the rulebook tells of no wild province beside one of its own kind, which can't happen (R-441).
//
// Level 0 (static): the books' words, read, not run (the rulebook as built, the player portal's strings from src/ by
// their syntax tree: tests/lib/source.ts). What a new world gives is checked on generated worlds, and on staged islands, by
// tests/unit/the-two-crowns-have-wild-country-within-two-provinces.test.ts.
import { expect, test } from 'vitest';
import { readPage } from '../lib/boot.ts';
import { pageStrings } from '../lib/source.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const ALWAYS = /always (?:has wild country|at least one)/;

test('the rulebook promises both crowns their wild country within two provinces, where the map allows', () => {
  const rules = readPage('kingdoms-call-rules.html');
  expect(
    rules.match(
      /at least one (Creature|Monster) province lies within two provinces of your home, again where the map allows/g,
    ) ?? [],
  ).toHaveLength(2);
  expect(rules).toContain(
    'A Druidic or Evil realm has wild country of its kind within two provinces of home, where the map allows.',
  );
  expect(rules).not.toMatch(ALWAYS);
  expect(rules).not.toContain('even if it then borders another of that kind');
});

test("the player portal's Druidic and Evil blurbs say the same", timeLimitForTheWork({ everyFileReads: 1 }), () => {
  const portal = pageStrings('kingdoms-call-player-portal.html').join('\n');
  expect(portal).toMatch(
    /At least one Creature province lies within two provinces of your home, where the map allows\./,
  );
  expect(portal).toMatch(
    /You begin beside a Monster province you can lead from turn one, where the map allows, and at least one lies within two provinces of your home, again where the map allows\./,
  );
  expect(portal).not.toMatch(ALWAYS);
});
