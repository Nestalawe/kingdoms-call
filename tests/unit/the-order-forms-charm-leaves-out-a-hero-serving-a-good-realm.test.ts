// The order form's Charm leaves out a hero serving a Good realm (Loyal hearts, R-260). The turn refuses
// a Charm on any hero whose realm's creed is Loyal hearts' (doesARealmsAlignmentShieldItsHeroesFromCharm, the registry's
// runner); the order form's list of a Charm's marks leaves him out, its note on an empty list and the spell's hint say
// so, and the portal's copy of the rule (src/ui/player/the-words-the-player-portal-writes-of-an-alignments-rule-read-
// from-its-rows.ts) gives the runner's answer for every creed and a realm of none.
// Level 1 (unit): titles.ts imports in Node; its spell field is called on a staged report, written into a
// jsdom document set as the page's own. A page test would boot the whole page to reach the one field.
import '../lib/the-whole-engine.ts';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootJsdom } from '../lib/boot.ts';
import { KC_ALIGNMENTS } from '../../src/content/kingdoms-call-data.ts';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { doesARealmsAlignmentShieldItsHeroesFromCharm } from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';

type TheTitles = typeof import('../../src/ui/player/titles.ts');
type TheHints = typeof import('../../src/ui/player/the-hints-the-order-form-shows-below-each-spell.ts');
type TheWords =
  typeof import('../../src/ui/player/the-words-the-player-portal-writes-of-an-alignments-rule-read-from-its-rows.ts');
let page: Document;
let titles: TheTitles;
let hints: TheHints;
let words: TheWords;
const g = globalThis as unknown as Record<string, unknown>;

beforeAll(async () => {
  const { window } = bootJsdom('<!doctype html><html><body><div id="here"></div></body></html>');
  page = window['document'] as Document;
  Object.assign(globalThis, {
    window,
    document: page,
    HTMLInputElement: window['HTMLInputElement'],
    HTMLSelectElement: window['HTMLSelectElement'],
    HTMLElement: window['HTMLElement'],
    Element: window['Element'],
    Node: window['Node'],
    KC_CONFIG: { supabaseUrl: 'https://example.org', supabaseKey: 'a-made-up-key' },
    supabase: { createClient: () => ({}) },
  });
  titles = await import('../../src/ui/player/titles.ts');
  hints = await import('../../src/ui/player/the-hints-the-order-form-shows-below-each-spell.ts');
  words =
    await import('../../src/ui/player/the-words-the-player-portal-writes-of-an-alignments-rule-read-from-its-rows.ts');
});
afterEach(() => {
  g['currentReport'] = null;
});

const THE_LOYAL_CREED = ALIGNMENT_ABILITIES['loyal-hearts'].alignment;
const ANOTHER_CREED = KC_ALIGNMENTS.find((a) => a !== THE_LOYAL_CREED) ?? '';

/** A made-up caster of realm 0, in Ashmere (7). */
const caster = { id: 'h1', name: 'Mira the Wise', player: 0, locationId: 7, locationName: 'Ashmere', skills: {} };
/** A lone hero standing in Ashmere, of the realm `player` (null: a wanderer). */
const aLoneHero = (id: string, name: string, player: number | null) => ({
  id,
  name,
  player,
  alive: true,
  locationId: 7,
  locationName: 'Ashmere',
  isKing: false,
  armies: 0,
});
/** A report where realm 0 has met realm 1 (of the loyal creed) and realm 2 (of another). */
const aReport = (marks: readonly ReturnType<typeof aLoneHero>[]) => ({
  characters: [caster],
  visibleChars: marks,
  allKingdoms: [
    { index: 0, name: 'Westmarch' },
    { index: 1, name: 'Highhold' },
    { index: 2, name: 'Duskfen' },
  ],
  diplomacy: {
    known: [
      { index: 1, name: 'Highhold', alignment: THE_LOYAL_CREED },
      { index: 2, name: 'Duskfen', alignment: ANOTHER_CREED },
    ],
  },
});
/** The options of the Charm's field the form builds for the caster on `report`, after its "— Target character —". */
const theCharmsOptions = (report: ReturnType<typeof aReport>) => {
  g['currentReport'] = report;
  const box = page.createElement('template');
  box.innerHTML = String(titles.spellSecondaryHtml(report, caster, 1, 'Charm', ''));
  return [...box.content.querySelectorAll('option')].slice(1).map((o) => ({ value: o.value, text: o.textContent }));
};

describe('the Charm order on the order form', () => {
  test("a hero serving a Good realm is not offered as a Charm's mark; a rival of another creed and a wanderer are", () => {
    const offered = theCharmsOptions(
      aReport([aLoneHero('g1', 'Ser Callan', 1), aLoneHero('n1', 'Vesna', 2), aLoneHero('w1', 'Old Tam', null)]),
    ).map((o) => o.value);
    expect(offered, 'the Good realm’s hero').not.toContain('g1');
    expect(offered, 'the rival of another creed').toContain('n1');
    expect(offered, 'the wanderer').toContain('w1');
  });
  test('with only a hero serving a Good realm beside him, the empty list says why, naming the creed from its row', () => {
    const [only] = theCharmsOptions(aReport([aLoneHero('g1', 'Ser Callan', 1)]));
    expect(only?.value).toBe('');
    expect(only?.text).toContain(`serving a ${THE_LOYAL_CREED} realm`);
  });
  test("the Charm's hint names the heroes of a Good realm among those it can't take", () => {
    expect(hints.SPELL_HINTS.Charm).toContain(`heroes serving a ${THE_LOYAL_CREED} realm`);
  });
});

describe("the portal's copy of Loyal hearts gives the turn's answer", () => {
  test.for([...KC_ALIGNMENTS, '', null, undefined])('for %s', (theAlignment) => {
    expect(words.doesARealmsCreedKeepItsHeroesFromACharm(theAlignment)).toBe(
      doesARealmsAlignmentShieldItsHeroesFromCharm(theAlignment),
    );
  });
});
