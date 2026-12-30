// The order form's Discover Lost Ruin field offers every class of site the turn reads, barrows among them (R-535): the
// four grades of lair, the ritual sites and the barrows, with Weak chosen when the hero has named none.
// Level 1 (unit): order-targets.ts imports in Node; its field is called on a staged report and hero, written into a
// jsdom document set as the page's own. A page test would boot the whole page to reach the one field.
import { afterEach, beforeAll, expect, test } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootJsdom } from '../lib/boot.ts';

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

/** The classes the field offers a made-up explorer in Ashmere (7), and the one it has chosen. */
const theClasses = (target?: string) => {
  const hero = { id: 'h1', name: 'Captain Vesk', player: 0, locationId: 7, locationName: 'Ashmere', skills: {} };
  g['currentReport'] = { kingdom: { alignment: 'Undead' }, characters: [hero] };
  const box = page.createElement('template');
  box.innerHTML = String(T.buildTargetField(hero, 1, { action: 'Discover Lost Ruin', ...(target ? { target } : {}) }));
  const options = [...box.content.querySelectorAll('option')];
  return {
    offered: options.map((o) => [o.getAttribute('value'), o.textContent]),
    chosen: options.filter((o) => o.hasAttribute('selected')).map((o) => o.getAttribute('value')),
  };
};

test('the field offers the four grades of lair, the ritual sites and the barrows, Weak first chosen', () => {
  expect(theClasses()).toEqual({
    offered: [
      ['Weak', 'Weak lairs'],
      ['Moderate', 'Moderate lairs'],
      ['Powerful', 'Powerful lairs'],
      ['Legendary', 'Legendary lairs'],
      ['Ritual', 'Ritual sites'],
      ['Barrow', 'Barrows'],
    ],
    chosen: ['Weak'],
  });
});

test('an order drafted for barrows keeps them chosen', () => {
  expect(theClasses('Barrow').chosen).toEqual(['Barrow']);
});
