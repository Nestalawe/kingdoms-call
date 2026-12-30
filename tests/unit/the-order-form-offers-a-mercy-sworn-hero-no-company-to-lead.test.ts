// The order form offers a Mercy-sworn hero no company to lead (the Vow of Mercy's bond). The turn
// refuses a Recruit Armies that would bring companies to his own column and any Pick Up Army of his
// (theVowWhoseBondForbidsAHeroToLeadCompanies, read from the vow's row); the order form, asking the same rule through
// src/shared/, leaves Pick Up Army off his order list and "this character" off his recruit's Muster to, so he can still
// recruit into the garrison or for a comrade beside him. A hero of no vow, or of another vow, is offered both.
// Level 1 (unit): the order list's file and order-targets.ts import in Node; their functions are called on a
// staged report and hero, the field written into a jsdom document set as the page's own. A page test would boot the
// whole page to reach each.
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootJsdom } from '../lib/boot.ts';

type TheTargets = typeof import('../../src/ui/player/order-targets.ts');
type TheList =
  typeof import('../../src/ui/player/the-order-forms-ledger-practice-note-order-list-and-magic-levels-on-the-orders-handed-them.ts');
let page: Document;
let T: TheTargets;
let L: TheList;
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
  L =
    await import('../../src/ui/player/the-order-forms-ledger-practice-note-order-list-and-magic-levels-on-the-orders-handed-them.ts');
});
afterEach(() => {
  g['currentReport'] = null;
});

/** A made-up hero of a Good realm in Ashmere (7), sworn to `vow` (null: none). */
const aHero = (vow: string | null) => ({
  id: 'h1',
  name: 'Dame Elin',
  player: 0,
  locationId: 7,
  locationName: 'Ashmere',
  skills: {},
  vow,
});
/** A comrade of hers beside her in Ashmere. */
const comrade = { id: 'h2', name: 'Ser Callan', player: 0, locationId: 7, locationName: 'Ashmere', skills: {} };
/** A Good realm's report: the two heroes, and Ashmere, a province of the realm's where Militia are raised. */
const aReport = (vow: string | null) => ({
  kingdom: { alignment: 'Good' },
  characters: [aHero(vow), comrade],
  provinceOrderData: { 7: { canRecruit: true, name: 'Ashmere', armyTypes: [{ type: 'Militia', maxPerTurn: 2 }] } },
});
/** The places the recruit's Muster to offers the hero sworn to `vow`. */
const theMusterTo = (vow: string | null): string[] => {
  const report = aReport(vow);
  g['currentReport'] = report;
  const box = page.createElement('template');
  box.innerHTML = String(T.buildTargetField(aHero(vow), 1, { action: 'Recruit Armies' }));
  return [...box.content.querySelectorAll('select.po-recruit-dest option')].map((o) => o.getAttribute('value') ?? '');
};

describe("the Vow of Mercy's bond on the order form", () => {
  test('a Mercy-sworn hero is not offered Pick Up Army; a hero of no vow, or of the Lore, is', () => {
    expect(L.theOrdersTheFormOffersAHero(aReport('mercy'), aHero('mercy'))).not.toContain('Pick Up Army');
    expect(L.theOrdersTheFormOffersAHero(aReport(null), aHero(null))).toContain('Pick Up Army');
    expect(L.theOrdersTheFormOffersAHero(aReport('lore'), aHero('lore'))).toContain('Pick Up Army');
  });
  test("a Mercy-sworn hero's recruit musters to the garrison or to a comrade, never to himself", () => {
    expect(theMusterTo('mercy')).toEqual(['to:h2', 'to:garrison']);
    expect(theMusterTo(null)).toEqual(['to:self', 'to:h2', 'to:garrison']);
  });
});
