// R-476 (the batch "Good alignment", item 7): the player portal's Diplomacy card tells a realm allied with a Good realm,
// each turn the alliance stands, what binds them, in the words the turn's line used when it was sealed: shared sight,
// the Good realm's hosts riding out on Defend to the other's land, the ×1.25 in each other's defence, the gifts of
// friendship and the just war. A realm the reader is allied with and neither is Good, or a Good realm not allied, gets
// no note. The words are the turn's (tests/lib/diplomacy-and-victory-cases.ts's `bonds`, which the turn's own test reads).
//
// Level 4 (page): the card is the player portal's own code (_renderDiplomacyInto), in modules that load the portal's
// start-up, so only the booted page reaches it: the portal booted in jsdom (tests/lib/boot.ts) on the fake database
// (tests/lib/fake-db.ts), the card drawn from a hand-made report. A lower level can't run the card.
import { afterAll, beforeAll, expect, test } from 'vitest';
import { bootJsdom, DB_VERSION, readPage, type PageWindow } from '../lib/boot.ts';
import { makeAFakeDb } from '../lib/fake-db.ts';
import { bonds } from '../lib/diplomacy-and-victory-cases.ts';

const errs: string[] = [];
let P: PageWindow;
beforeAll(async () => {
  P = bootJsdom(readPage('kingdoms-call-player-portal.html'), {
    supabase: { createClient: () => ({}) },
    db: makeAFakeDb([DB_VERSION]).db,
    setup(w) {
      w.addEventListener('error', (e) => errs.push(e.error?.stack ?? e.message));
      w.console.error = (...a: unknown[]) => errs.push('console.error: ' + a.map(String).join(' '));
      w.console.warn = () => undefined;
      w.console.log = () => undefined;
    },
  }).window;
  await new Promise((resolve) => setTimeout(resolve, 400));
});
afterAll(() => {
  P.close();
});

/** The card's text for the reader of the creed given, by each realm known: its name and what its entry says. */
function theCard(theReadersCreed: string): (name: string) => string {
  const render = P['_renderDiplomacyInto'] as (el: Element, report: unknown, editable: boolean) => void;
  const el = (P['document'] as Document).createElement('div');
  const known = [
    { index: 0, name: 'Highmoor', color: '#900', alignment: 'Good', relation: 'allied' },
    { index: 2, name: 'Fernholt', color: '#090', alignment: 'Neutral', relation: 'allied' },
    { index: 3, name: 'Ashvale', color: '#009', alignment: 'Good', relation: 'neutral' },
  ];
  render(el, { kingdom: { alignment: theReadersCreed }, diplomacy: { alliancesAllowed: true, known } }, true);
  const entries = [...el.querySelectorAll(':scope > div')].map((d) => d.textContent.replace(/\s+/g, ' '));
  return (name) => entries.find((t) => t.trimStart().startsWith(name)) ?? '';
}

test("a Neutral realm's card: its Good ally's entry says what binds them; its other ally's and a Good stranger's don't", () => {
  const entry = theCard('Neutral');
  expect({
    theGoodAlly: entry('Highmoor').includes(bonds('Highmoor', 'the other')),
    theNeutralAlly: entry('Fernholt').includes('bound by'),
    theGoodStranger: entry('Ashvale').includes('bound by'),
  }).toEqual({ theGoodAlly: true, theNeutralAlly: false, theGoodStranger: false });
  expect(errs, 'player page errors 0').toEqual([]);
});

test("a Good realm's card: each ally's entry says it, with whose hosts ride out", () => {
  const entry = theCard('Good');
  expect({
    theGoodAlly: entry('Highmoor').includes(bonds('Highmoor', 'both')),
    theNeutralAlly: entry('Fernholt').includes(bonds('Fernholt', 'the reader')),
  }).toEqual({ theGoodAlly: true, theNeutralAlly: true });
});
