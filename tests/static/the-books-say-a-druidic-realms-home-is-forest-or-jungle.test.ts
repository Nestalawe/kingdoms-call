// B-09a, item 3: the books say what world creation now deals: a Druidic realm's home province is forest or jungle.
// The full rulebook says it in its map's guarantees and in the Druidic entry, the introduction in its table of the
// alignments, and the player portal's two Druidic blurbs (the report's and the briefing's) say the same.
//
// Level 0 (static): the books' words, read, not run (the rulebooks as built, the player portal's strings from src/ by
// their syntax tree: tests/lib/source.ts). The rule itself is checked on made worlds by
// tests/unit/a-new-worlds-druidic-realms-each-have-a-home-of-forest-or-jungle.test.ts.
import { expect, test } from 'vitest';
import { readPage } from '../lib/boot.ts';
import { pageStrings } from '../lib/source.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

test("both rulebooks say a Druidic realm's home is forest or jungle", () => {
  const rules = readPage('kingdoms-call-rules.html');
  const intro = readPage('kingdoms-call-rules-intro.html');
  expect({
    theMapsGuarantees: rules.includes("A Druidic realm's home province is always <strong>forest or jungle</strong>."),
    theDruidicEntry: rules.includes('<li>Your home province is always <strong>forest or jungle</strong>'),
    theIntroductionsTable: intro.includes('your home is forest or jungle; king starts Druid +1.'),
  }).toEqual({ theMapsGuarantees: true, theDruidicEntry: true, theIntroductionsTable: true });
});

test("the player portal's two Druidic blurbs say the same", timeLimitForTheWork({ everyFileReads: 1 }), () => {
  const portal = pageStrings('kingdoms-call-player-portal.html').join('\n');
  expect(portal.match(/Your home province is (always )?forest or jungle\./g) ?? []).toHaveLength(2);
});
