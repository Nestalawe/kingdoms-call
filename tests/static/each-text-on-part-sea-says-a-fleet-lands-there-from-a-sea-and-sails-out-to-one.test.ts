// A parted sea is land for the turn (R-536): a fleet may land there only from an adjacent sea and sail out only to one.
// The spell's text, the order form's hint and both places in the rulebook say so, and none says that fleets are barred.
//
// Level 0 (static): the words, read, not run. What a fleet does there is played by tests/lib/cast-spell-order-cases.ts
// ("a parted sea is land to a fleet"), which also holds the report's two lines.
import { expect, test } from 'vitest';
import { SPELL_DEFS_P } from '../../src/content/kingdoms-call-data.ts';
import { SPELL_HINTS } from '../../src/ui/player/the-hints-the-order-form-shows-below-each-spell.ts';
import { readPage } from '../lib/boot.ts';

const RULEBOOK = readPage('kingdoms-call-rules.html').split('\n');
const THE_TEXTS = {
  "the spell's text": SPELL_DEFS_P['Part Sea'].desc,
  "the order form's hint": SPELL_HINTS['Part Sea'],
  "the rulebook's chapter on the sea": RULEBOOK.find((l) => l.includes('reshape the map for a turn')) ?? '',
  "the rulebook's table of spells": RULEBOOK.find((l) => l.includes('<td><strong>Part Sea</strong>')) ?? '',
};

test.each(Object.entries(THE_TEXTS))('%s says how a fleet may come and go, and bars none', (_where, text) => {
  expect({
    says: text.includes('a fleet may land there only from an adjacent sea, and sail out only to one'),
    bars: /no fleet|fleets cannot/i.test(text),
  }).toEqual({ says: true, bars: false });
});
