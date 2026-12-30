// The order form offers a Lore-sworn hero Practice only of his magic and Sage (the Vow of the Lore's
// bond). The turn refuses a Practice of a skill the bond lets no rise (theVowWhoseBondForbidsASkillToRise, read from the
// vow's row); the order form's Practice Skill field, asking the same rule through src/shared/, lists only the skills he
// may still raise: the five schools of magic and Sage. A hero of no vow, or of another vow, is offered every skill.
// Level 1 (unit): order-targets.ts imports in Node; its field is called on a staged report and hero, written
// into a jsdom document set as the page's own. A page test would boot the whole page to reach the one field.
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootJsdom } from '../lib/boot.ts';
import { KC_SKILLS } from '../../src/content/kingdoms-call-data.ts';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';

type TheTargets = typeof import('../../src/ui/player/order-targets.ts');
let page: Document;
let T: TheTargets;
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
});
afterEach(() => {
  g['currentReport'] = null;
});

/** A made-up hero of a Good realm in Ashmere (7), sworn to `vow` (null: none), with a little of everything. */
const aHero = (vow: string | null) => ({
  id: 'h1',
  name: 'Brother Osric',
  player: 0,
  locationId: 7,
  locationName: 'Ashmere',
  skills: { white: 2, melee: 3, sage: 1 },
  vow,
});
/** The skills the Practice Skill field offers the hero sworn to `vow`. */
const thePractices = (vow: string | null): string[] => {
  g['currentReport'] = { kingdom: { alignment: 'Good' }, characters: [aHero(vow)] };
  const box = page.createElement('template');
  box.innerHTML = String(T.buildTargetField(aHero(vow), 1, { action: 'Practice Skill' }));
  return [...box.content.querySelectorAll('option')].map((o) => o.getAttribute('value') ?? '');
};

describe("the Vow of the Lore's bond on the order form", () => {
  test('a Lore-sworn hero is offered Practice only of the skills his row lets rise: his magic and Sage', () => {
    const theSkillsThatMayRise: readonly string[] = ALIGNMENT_ABILITIES['the-vow-of-the-lore'].theSkillsItRaises;
    expect(thePractices('lore')).toEqual(KC_SKILLS.filter((s) => theSkillsThatMayRise.includes(s)));
    expect(thePractices('lore')).not.toContain('melee');
  });
  test('a hero of no vow, or of Mercy, is offered every skill', () => {
    expect(thePractices(null)).toEqual([...KC_SKILLS]);
    expect(thePractices('mercy')).toEqual([...KC_SKILLS]);
  });
});
