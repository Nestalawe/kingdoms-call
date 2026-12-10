// A Good realm allies with no Evil or Undead realm (R-275, B-09c2 item 8), on every pair of creeds: the rule the turn's
// diplomacy, its first stage, the bots and the Diplomacy card all read (`mayRealmsOfTheseAlignmentsBeAllied`, through
// the player portal's door to the engine's rules), from its row (`a-good-realm-allies-with-no-evil-or-undead-realm`):
// a pair is barred exactly when one realm is Good and the other Evil or Undead, whichever way round; every other pair
// of the seven creeds, a creed with itself, and a realm of none or of a creed no row names, may ally. Where each reader
// acts on it, the cases do: lib/diplomacy-and-victory-cases.ts (a Treat refused, peace still made),
// lib/before-the-first-phase-cases.ts (a standing alliance dropped to peace, told to both), lib/bot-diplomacy-cases.ts
// (the bots' Treats) and unit/the-maps-relation-names-and-the-diplomacy-cards-buttons-on-each-state-word-for-word.
// Level 1 (unit): one function on plain values; no world.
import { describe, expect, test } from 'vitest';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { KC_ALIGNMENTS } from '../../src/content/kingdoms-call-data.ts';
import { mayRealmsOfTheseAlignmentsBeAllied } from '../../src/shared/the-engines-rules-the-player-portal-shares.ts';

const BARRED = new Set(['Good|Evil', 'Good|Undead', 'Evil|Good', 'Undead|Good']);

describe('a Good realm allies with no Evil or Undead realm (R-275)', () => {
  test("the row: Good's, acting against Evil and Undead", () => {
    const row = ALIGNMENT_ABILITIES['a-good-realm-allies-with-no-evil-or-undead-realm'];
    expect([row.howItIsUsed, row.alignment, row.theCreedsItActsAgainst, row.theNumbers]).toEqual([
      'always on',
      'Good',
      ['Evil', 'Undead'],
      {},
    ]);
  });

  test.for(KC_ALIGNMENTS.flatMap((one) => KC_ALIGNMENTS.map((other) => [one, other] as const)))(
    'a realm of %s and a realm of %s',
    ([one, other]) => {
      expect(mayRealmsOfTheseAlignmentsBeAllied(one, other)).toBe(!BARRED.has(`${one}|${other}`));
    },
  );

  test.for([undefined, null, '', 'Chaotic'])('a Good realm and a realm of the creed %s may ally', (none) => {
    expect([
      mayRealmsOfTheseAlignmentsBeAllied('Good', none),
      mayRealmsOfTheseAlignmentsBeAllied(none, 'Evil'),
    ]).toEqual([true, true]);
  });
});
