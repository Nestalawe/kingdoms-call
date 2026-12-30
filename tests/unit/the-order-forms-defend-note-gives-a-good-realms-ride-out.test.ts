// The order form's Defend note gives a Good realm's ride-out (Shield of the Realm, R-264). The turn lets
// a Good realm's host on Defend ride out across up to its row's provinces to a province of its realm under attack
// (theProvincesARealmsHostOnDefendRidesOutAcross, the registry's runner); the order form's note under a Defend order of
// a hero leading companies says so for a Good realm, with the row's number, and not for another creed. The portal's
// copy of the reach (src/ui/player/the-words-the-player-portal-writes-of-an-alignments-rule-read-from-its-rows.ts)
// gives the runner's answer for every creed. By R-277, a Good realm's host answers its ally's
// land too, at the watch's next door and at the longer ride-out, and the note says so; another creed's doesn't.
// Level 1 (unit): order-targets.ts imports in Node; its target field is called on a staged report and hero,
// written into a jsdom document set as the page's own. A page test would boot the whole page to reach the one note.
import '../lib/the-whole-engine.ts';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootJsdom } from '../lib/boot.ts';
import { KC_ALIGNMENTS } from '../../src/content/kingdoms-call-data.ts';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { theProvincesARealmsHostOnDefendRidesOutAcross } from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';
import { doesAHostOnDefendOfThisAlignmentRideOutToItsAllysLand } from '../../src/engine/rules-on-plain-values/a-good-realm-and-its-ally-defend-each-others-land.ts';

type TheFile = typeof import('../../src/ui/player/order-targets.ts');
let page: Document;
let T: TheFile;
let words: typeof import('../../src/ui/player/the-words-the-player-portal-writes-of-an-alignments-rule-read-from-its-rows.ts');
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
  T = await import('../../src/ui/player/order-targets.ts');
  words =
    await import('../../src/ui/player/the-words-the-player-portal-writes-of-an-alignments-rule-read-from-its-rows.ts');
});
afterEach(() => {
  g['currentReport'] = null;
});

const THE_SHIELD = ALIGNMENT_ABILITIES['shield-of-the-realm'];
const THE_REACH = THE_SHIELD.theNumbers.theProvincesADefendRidesOut.value;
const ANOTHER_CREED = KC_ALIGNMENTS.find((a) => a !== THE_SHIELD.alignment) ?? '';

/** A made-up general in Ashmere (7), leading one company. */
const general = {
  id: 'h1',
  name: 'Ser Vell',
  player: 0,
  locationId: 7,
  locationName: 'Ashmere',
  skills: {},
  armies: [{ type: 'Spearmen', quality: 'Average' }],
};
/** The words of the Defend note the form writes for the general of a realm of `theAlignment`. */
const theDefendNote = (theAlignment: string): string => {
  g['currentReport'] = {
    kingdom: { alignment: theAlignment },
    characters: [general],
    worldMeta: { provinces: [{ id: 7, name: 'Ashmere', neighbors: [] }] },
  };
  const box = page.createElement('template');
  box.innerHTML = String(T.buildTargetField(general, 1, { action: 'Defend' }));
  return box.content.textContent.replace(/\s+/g, ' ');
};

describe('the Defend order on the order form', () => {
  test(`a Good realm's general is told his host answers an attack as far as ${String(THE_REACH)} provinces away, from the row`, () => {
    expect(theDefendNote(THE_SHIELD.alignment)).toContain(`as far as ${String(THE_REACH)} provinces away`);
  });
  test("another creed's general is not", () => {
    expect(theDefendNote(ANOTHER_CREED)).not.toContain('provinces away');
  });
  test("a Good realm's general is told he answers his ally's land too, next door and on the longer ride-out, to a host marching in or raised in place (R-471)", () => {
    const theNote = theDefendNote(THE_SHIELD.alignment);
    expect([
      theNote.includes('a neighbouring province of yours or of your ally'),
      theNote.includes('a province of yours or of your ally, or raised or summoned inside one, as far as'),
    ]).toEqual([true, true]);
    expect(theDefendNote(ANOTHER_CREED)).not.toContain('your ally');
  });
});

describe("the portal's copy of the ride-out gives the turn's answer", () => {
  test.for([...KC_ALIGNMENTS, '', null, undefined])('for %s', (theAlignment) => {
    expect(words.theProvincesAHostOnDefendRidesOutAcrossByItsCreed(theAlignment)).toBe(
      theProvincesARealmsHostOnDefendRidesOutAcross(theAlignment),
    );
    expect(words.doesAHostOnDefendOfThisCreedAnswerItsAllysLand(theAlignment)).toBe(
      doesAHostOnDefendOfThisAlignmentRideOutToItsAllysLand(theAlignment),
    );
  });
});
