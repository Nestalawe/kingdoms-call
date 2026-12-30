// R-476 (the batch "Good alignment", item 7): what binds an alliance with a Good realm is written twice: in the turn's
// line when the alliance is sealed (src/views/prose/the-words-of-diplomacy-and-victorys-lines.ts) and on the player
// portal's Diplomacy card each turn it stands (src/ui/player/the-words-the-player-portal-writes-of-an-alignments-rule-
// read-from-its-rows.ts), each from the alignments' rows. This holds the two together: the portal's copy of whose creed
// binds the alliance gives the turn's answer for every pair of creeds, and its note says the turn's words.
//
// Level 1 (unit): the two functions and the two rules, called on plain values; no page and no turn (the note's markup is
// read as text by jsdom's parser, tests/lib/boot.ts's bootJsdom, as a browser reads it).
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { KC_ALIGNMENTS } from '../../src/content/kingdoms-call-data.ts';
import { whoseCreedBindsAnAllianceWithTheGoodCreedsBonds } from '../../src/engine/rules-on-plain-values/a-good-realm-and-its-ally-defend-each-others-land.ts';
import { theBondsOfAnAllianceWithAGoodRealm } from '../../src/views/prose/the-words-of-diplomacy-and-victorys-lines.ts';
import {
  theBondsOfThisAllianceOnTheDiplomacyCard,
  whoseCreedBindsThisAlliance,
} from '../../src/ui/player/the-words-the-player-portal-writes-of-an-alignments-rule-read-from-its-rows.ts';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootJsdom } from '../lib/boot.ts';

describe("the portal's copy of a Good alliance's bonds", () => {
  test('whose creed binds it: the turn’s answer for every pair of creeds, and none for a pair with no Good realm', () => {
    const creeds = [...KC_ALIGNMENTS, '', null];
    const differ = creeds.flatMap((r) =>
      creeds
        .filter((o) => whoseCreedBindsThisAlliance(r, o) !== whoseCreedBindsAnAllianceWithTheGoodCreedsBonds(r, o))
        .map((o) => `${String(r)} with ${String(o)}`),
    );
    expect(differ).toEqual([]);
    expect(whoseCreedBindsThisAlliance('Neutral', 'Divine')).toBeNull();
  });

  test('its note says the turn’s words, whoever is Good', () => {
    // (the note's text as a browser reads its markup)
    const asABrowserReadsIt = (html: unknown) =>
      (bootJsdom(`<body>${String(html)}</body>`).window['document'] as Document).body.textContent;
    for (const who of ['the other', 'the reader', 'both'] as const)
      expect(asABrowserReadsIt(theBondsOfThisAllianceOnTheDiplomacyCard('Highmoor', who))).toBe(
        theBondsOfAnAllianceWithAGoodRealm('Highmoor', who),
      );
  });
});
