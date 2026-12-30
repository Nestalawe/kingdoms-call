// R-255: in a game begun with three realms or fewer, the order form offers "Declare war" against each realm met and not
// yet at war, beside the Reckoning and Concede, and has no "Diplomacy — declarations this turn" section. A Treat an
// older draft held is dropped. Safe Start still withdraws the declaration until it ends. A game whose report doesn't say
// it may only declare war (one begun with four realms or more, or before R-255) keeps its diplomacy section.
// Each realm a Divine realm crusades against (R-285) is labelled on its own row of the list; a war-only list leaves out
// the realms at war, so there it stands under the list.
// What the report hands the form is unit/a-game-begun-with-three-realms-or-fewer-may-only-declare-war.test.ts.
// Level 4 (page): the form is the player portal's own code (buildOrdersForm, which draws the realm's block and fills it
// through _renderDiplomacyInto into the page's own orders column), so the page's template is needed with its modules: the
// portal booted in jsdom (tests/lib/boot.ts) on the fake Db at an older database, so it stops at
// its notice with every module loaded and the orders column in the page, the form built from a hand-made report.
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { bootJsdom, readPage, type PageWindow } from '../lib/boot.ts';
import { makeAFakeDb } from '../lib/fake-db.ts';

const errs: string[] = [];
let P: PageWindow;
let doc: Document;
const call = (name: string, ...args: unknown[]): unknown => {
  const f: unknown = P[name];
  if (typeof f !== 'function') throw new Error(`the page has no function ${name}`);
  return Reflect.apply(f, undefined, args);
};
const stage = (code: string): unknown => P.eval(code);
const settle = (ms = 150): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

beforeAll(async () => {
  P = bootJsdom(readPage('kingdoms-call-player-portal.html'), {
    supabase: { createClient: () => ({}) },
    db: makeAFakeDb(['20261010000000']).db,
    url: 'https://example.org/p',
    setup(w) {
      w.addEventListener('error', (e) => errs.push(e.error?.stack ?? e.message));
      w.console.error = () => undefined;
      w.console.warn = () => undefined;
      w.console.log = () => undefined;
    },
  }).window;
  doc = P['document'] as Document;
  await settle(600);
  const bootErrors = errs.map((e) => e.split(' (database')[0]).join('; ');
  if (bootErrors !== 'The game is being updated. Try again in a few minutes.')
    throw new Error(`the page booted with other errors: ${bootErrors}`);
  errs.length = 0;
});
afterAll(() => {
  P.close();
});

const aHero = { id: 1, name: 'Ser Aldric', alive: true, skills: { melee: 2 }, armies: [], items: [], locationId: 3 };
/** The realms met, as the report's Diplomacy card lists them: one Neutral, one at war, one conceded, one extinguished
 *  (war may be declared on the conceded one, so the form lists it; before, it did not). */
const KNOWN = [
  { index: 1, name: 'Fernholt', color: '#900', alignment: 'Good', relation: 'neutral' },
  { index: 2, name: 'Duskmarch', color: '#090', alignment: 'Evil', relation: 'enemy' },
  { index: 3, name: 'Greywater', color: '#009', alignment: 'Neutral', relation: 'neutral', conceded: true },
  { index: 4, name: 'Ashmere', color: '#099', alignment: 'Neutral', relation: 'neutral', eliminated: true },
];
/** The form built for turn 7 from a report whose Diplomacy card is `diplomacy`, with the draft `draft`; what the
 *  realm's block reads, the declarations its buttons offer, and the choices left pending. */
async function theFormFor(
  diplomacy: Record<string, unknown>,
  draft: Record<string, unknown> = {},
  kingdom: Record<string, unknown> = { alignment: 'Good' },
) {
  stage(
    `currentReport = ${JSON.stringify({ turnNumber: 6, _liveTurn: 7, kingdom, characters: [aHero], diplomacy })}; diploChoices = {};`,
  );
  call('buildOrdersForm', [aHero], false, JSON.stringify({ forTurn: 7, ...draft }), 7);
  await settle(200);
  const top = doc.getElementById('orders-realm-top');
  const buttons = [...doc.querySelectorAll('#orders-diplomacy button')].map((b) => b.getAttribute('onclick'));
  return {
    text: top?.textContent ?? '',
    buttons,
    pending: JSON.parse(JSON.stringify(stage('diploChoices'))) as unknown,
    reckoningAndConcede: [!!doc.getElementById('reckoning-wrap'), !!doc.getElementById('concede-wrap')],
  };
}

describe('a game begun with three realms or fewer: the form offers only "Declare war"', () => {
  test('"Declare war" against the realm met and not at war, beside the Reckoning and Concede; no diplomacy section', async () => {
    const f = await theFormFor({ alliancesAllowed: false, warOnly: true, known: KNOWN });
    expect({
      declareWar: f.text.includes('Declare war'),
      diplomacySection: f.text.includes('Diplomacy — declarations this turn'),
      reckoning: f.text.includes('Call the Reckoning'),
      concede: f.text.includes('Concede'),
      reckoningAndConcede: f.reckoningAndConcede,
      buttons: f.buttons,
      named: ['Fernholt', 'Duskmarch', 'Greywater'].filter((n) => f.text.includes(n)),
      peace: /Propose Peace|Propose Alliance/.test(f.text),
    }).toEqual({
      declareWar: true,
      diplomacySection: false,
      reckoning: true,
      concede: true,
      reckoningAndConcede: [true, true],
      buttons: ['setDiploChoice(1,"enemy")', 'setDiploChoice(3,"enemy")'],
      named: ['Fernholt', 'Greywater'],
      peace: false,
    });
    expect(errs).toEqual([]);
  });
  test('a Treat an older draft held is dropped; its war stays pending', async () => {
    const f = await theFormFor(
      { alliancesAllowed: false, warOnly: true, known: KNOWN },
      { diplomacy: { 1: 'enemy', 2: 'treat' } },
    );
    expect({ pending: f.pending, says: f.text.includes('Pending this turn: Declare War — Fernholt') }).toEqual({
      pending: { 1: 'enemy' },
      says: true,
    });
  });
  test('with every realm met at war or extinguished, it says there is no realm left to declare war on', async () => {
    const f = await theFormFor({ alliancesAllowed: false, warOnly: true, known: [KNOWN[1], KNOWN[3]] });
    expect({ buttons: f.buttons, says: f.text.includes('there is no realm left to declare war on') }).toEqual({
      buttons: [],
      says: true,
    });
  });
  test('Safe Start still withdraws the declaration until it ends', async () => {
    const f = await theFormFor({ alliancesAllowed: false, warOnly: true, safeStartUntil: 8, known: KNOWN });
    expect({ buttons: f.buttons, safeStart: f.text.includes('Safe Start') }).toEqual({ buttons: [], safeStart: true });
  });
});

describe('a game whose report does not say it may only declare war keeps its diplomacy section', () => {
  test('a game of three begun before R-255: peace offered to the realm at war, war to the Neutral one and to the one that conceded', async () => {
    const f = await theFormFor({ alliancesAllowed: false, warOnly: false, known: KNOWN });
    expect({
      diplomacySection: f.text.includes('Diplomacy — declarations this turn'),
      buttons: f.buttons,
    }).toEqual({
      diplomacySection: true,
      buttons: ['setDiploChoice(1,"enemy")', 'setDiploChoice(2,"treat")', 'setDiploChoice(3,"enemy")'],
    });
  });
});

describe("the realms a Divine realm crusades against are named in the realm's block", () => {
  const atWar = [KNOWN[0], KNOWN[1], { ...KNOWN[0], index: 5, name: 'Osterholt', relation: 'enemy' }];
  const crusades = [
    { against: 2, since: 4 },
    { against: 5, since: 6 },
  ];
  const rows = () =>
    [...doc.querySelectorAll('#orders-diplomacy strong')]
      .filter((name) => atWar.some((k) => k?.name === name.textContent))
      .map((name) => [
        name.textContent,
        [...(name.parentElement?.querySelectorAll('.pill') ?? [])]
          .map((x) => x.textContent)
          .find((x) => x.includes('crusade')) ?? false,
      ]);
  const lines = () => [...doc.querySelectorAll('#orders-realm-top #orders-crusades > div')].map((x) => x.textContent);
  test('every one of them, with its turn: on its own row of the list, or under a war-only list, which leaves it out', async () => {
    await theFormFor({ alliancesAllowed: true, known: atWar }, {}, { alignment: 'Divine', crusades });
    expect(rows()).toEqual([
      ['Fernholt', false],
      ['Duskmarch', '✠ Your crusade, since turn 4'],
      ['Osterholt', '✠ Your crusade, since turn 6'],
    ]);
    expect(lines(), 'named once').toEqual([]);
    const named = ['Duskmarch, proclaimed in turn 4', 'Osterholt, proclaimed in turn 6'].map(
      (x) => `✠ Crusade against ${x}`,
    );
    await theFormFor({ alliancesAllowed: false, warOnly: true, known: atWar }, {}, { alignment: 'Divine', crusades });
    expect(lines()).toEqual(named);
  });
  test('a Divine realm with no crusade, and a realm of another creed, see nothing new', async () => {
    await theFormFor({ alliancesAllowed: true, known: atWar }, {}, { alignment: 'Divine', crusades: [] });
    expect(doc.getElementById('orders-crusades')).toBeNull();
    await theFormFor({ alliancesAllowed: true, known: atWar });
    expect(doc.getElementById('orders-crusades')).toBeNull();
  });
});
