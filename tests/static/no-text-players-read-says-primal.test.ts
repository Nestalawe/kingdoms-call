// R-038: "Primal" is not a word players read. Player-facing text says "Creature" or "Monster" (or "the wild"), never
// "primal"; internal identifiers keep it (a unit class `primal`, the beasts' race tag, PRIMAL_ARMY_DEFS_P). This reads
// every name, description, lore and flavour the content gives a player (every table of the content's data file,
// walked to the end: discoveries, items, spells, units, titles, the masteries' lines), the order form's spell hints,
// and both rulebooks as built, their tags taken out; none may say "primal", in any case (batch 5: Primal Accord became
// Wild Accord and Primal Fury Wild Fury, and nine texts were reworded).
//
// Level 0 (static): the content is plain data, the hints' module imports only the content, the books are read; nothing
// runs. The claim is about words, so no lower level holds it.
import { expect, test } from 'vitest';
import * as CONTENT from '../../src/content/kingdoms-call-data.ts';
import { SPELL_HINTS } from '../../src/ui/player/the-hints-the-order-form-shows-below-each-spell.ts';
import { readPage } from '../lib/boot.ts';

/** The fields of the content that hold words a player reads. */
const THE_WORDS_A_PLAYER_READS = new Set(['name', 'desc', 'lore', 'flavour', 'hint']);

/** Every string a player reads in `value`, with where it is: a field named above, and the masteries' lines. */
function wordsIn(value: unknown, where: string, out: [string, string][]): [string, string][] {
  if (Array.isArray(value)) value.forEach((v, i) => wordsIn(v, `${where}[${String(i)}]`, out));
  else if (value !== null && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) {
      if (typeof v === 'string' && (THE_WORDS_A_PLAYER_READS.has(k) || where.startsWith('MASTERY_UNLOCKS')))
        out.push([`${where}.${k}`, v]);
      else wordsIn(v, `${where}.${k}`, out);
    }
  return out;
}

const stripped = (page: string) =>
  readPage(page).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]*>/g, ' ');

test('no name, description, lore or flavour of the content says "primal"', () => {
  const words = Object.entries(CONTENT).flatMap(([name, table]) => wordsIn(table, name, []));
  expect(words.length, 'the content holds words a player reads').toBeGreaterThan(1000);
  expect(words.filter(([, text]) => /primal/i.test(text))).toEqual([]);
});

test('no spell hint of the order form says "primal"', () => {
  expect(Object.entries(SPELL_HINTS).filter(([, text]) => /primal/i.test(text))).toEqual([]);
});

test.for(['kingdoms-call-rules.html', 'kingdoms-call-rules-intro.html'])('%s never says "primal"', (page) => {
  expect(stripped(page).match(/.{0,60}primal.{0,60}/gi) ?? []).toEqual([]);
});
