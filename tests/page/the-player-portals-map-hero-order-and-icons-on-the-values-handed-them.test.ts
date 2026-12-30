// The player portal's map, its popup, its icons and zoom, and the hero order: the lines of
// map.ts that the screen tours don't reach, or reach only in part (npm run proof:tours), each run here on the value that
// reaches it, so a fault planted in one is red: the fullscreen map of a staged report (a province two realms share, a
// battle still raging and a duel, a capital as last seen, graves read on an earlier turn, a province with no place),
// the popup held open and closed, a province lit from the report, an icon kind hidden, the zoom, and the hero order
// moved, grouped and written into the orders the seat holds. With them, the orders column's header on the form
// buildOrdersForm builds: "Group by location" with each hero's
// parked cards, and "Collapse all" and "Expand all" on every hero.
// Level 4 (page): map.ts loads the page's start-up (its database client), so no lower level reaches it; the portal is
// booted in jsdom (tests/lib/boot.ts) on the fake Db at an older database, so it stops at its notice with every
// module loaded, and the fake records the hero order's save (db.theOrders): through the database's
// function, for the game and the turn the form shows (P2-05).
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootJsdom, readPage, type PageWindow } from '../lib/boot.ts';
import { makeAFakeDb } from '../lib/fake-db.ts';
import { theRowOfMarks } from '../../src/ui/player/the-flags-of-the-hosts-in-a-province-and-the-row-of-marks-they-stand-in.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const writes: { game: unknown; turn: unknown; orders: unknown }[] = [];
/** What the hero order's save answers: none (saved), or a refusal in the database's words. */
let theHeroOrdersRefusal: string | null = null;
const errs: string[] = [];
let P: PageWindow;
let doc: Document;
const call = (name: string, ...args: unknown[]): unknown => {
  const f: unknown = P[name];
  if (typeof f !== 'function') throw new Error(`the page has no function ${name}`);
  return Reflect.apply(f, undefined, args);
};
const stage = (code: string): unknown => P.eval(code);
const theFakeDb = makeAFakeDb(['20261010000000']).db;

beforeAll(
  async () => {
    P = bootJsdom(readPage('kingdoms-call-player-portal.html'), {
      supabase: { createClient: () => ({}) },
      db: {
        ...theFakeDb,
        theOrders: {
          ...theFakeDb.theOrders,
          // the hero order's save, as the page's Db sends it to submit_orders: its game, its turn, its orders
          saveThisRealmsHeroOrder: (game, turn, orders) => {
            writes.push({ game, turn, orders });
            if (theHeroOrdersRefusal !== null)
              return Promise.resolve({ data: null, error: { message: theHeroOrdersRefusal }, status: 400 });
            return Promise.resolve({ data: null, error: null, status: 204 });
          },
        },
      },
      url: 'https://example.org/p',
      setup(w) {
        w.addEventListener('error', (e) => errs.push(e.error?.stack ?? e.message));
        w.console.error = () => undefined;
        w.console.warn = () => undefined;
        w.console.log = () => undefined;
      },
    }).window;
    doc = P['document'] as Document;
    await new Promise((resolve) => setTimeout(resolve, 600));
    // the one error the boot gives: the older database's notice, where the page stops
    const bootErrors = errs.map((e) => e.split(' (database')[0]).join('; ');
    if (bootErrors !== 'The game is being updated. Try again in a few minutes.')
      throw new Error(`the page booted with other errors: ${bootErrors}`);
    errs.length = 0;
  },
  timeLimitForTheWork({ pagesBooted: 1 }).timeout,
);
afterAll(() => {
  P.close();
});

const REPORT = {
  turn: 5,
  turnNumber: 5,
  kingdom: { color: '#123456' },
  playerIndex: 0,
  ownedProvinces: [{ id: 1, name: 'Home Vale', tax: 9, characters: [{ id: 'own-only', isOwn: true }] }],
  visitedProvinceIds: [2, 3],
  visibleDeadHeroes: [{ id: 'd1', name: 'Fallen', locationId: 3 }],
  graveIntel: [{ provinceId: 3, turn: 2, detail: [{ n: 1, k: 'Infantry' }] }],
  worldMeta: {
    cols: 3,
    rows: 2,
    centreCol: 1,
    provinces: [
      {
        id: 1,
        row: 0,
        col: 0,
        terrain: 'plain',
        name: 'Home Vale',
        tier: 'owned',
        characters: [{ id: 'k', isOwn: true, isKing: true, armyCount: 2 }],
        garrisonArmies: [{ type: 'Infantry' }],
      },
      {
        id: 2,
        row: 0,
        col: 1,
        terrain: 'forest',
        name: 'Shared Wood',
        tier: 'live',
        ownerName: 'Red Realm',
        ownerColor: '#a03030',
        isHomeCapitalOfOwner: true,
        battleUnresolved: true,
        hadCombat: true,
        characters: [
          { id: 'r', ownerColor: '#a03030', ownerName: 'Red Realm' },
          { id: 'b', ownerColor: '#3030a0', ownerName: 'Blue Realm' },
          { id: 'b2', ownerColor: '#3030a0', ownerName: 'Blue Realm' },
        ],
      },
      {
        id: 3,
        row: 1,
        col: 0,
        terrain: 'hill',
        name: 'Grave Hill',
        tier: 'remembered',
        ownerName: 'Red Realm',
        ownerColor: '#a03030',
        isHomeCapitalOfOwner: true,
        hadBattle: true,
        hadCombat: true,
        features: [{ name: 'Old Stones', ritualSite: true }],
        grandDesign: { name: 'A Wonder' },
      },
      { id: 4, row: 1, terrain: 'sea', name: 'No Column' },
    ],
  },
};

describe('map.ts: the fullscreen map of a staged report', () => {
  test('the markers, their places and titles, and the map sized from its view box', () => {
    stage(`viewingReport = null; currentReport = ${JSON.stringify(REPORT)};`);
    call('showFullscreenMap');
    const svg = doc.querySelector('#map-fullscreen-modal svg');
    expect(svg?.getAttribute('viewBox')).toBe('-11 -11 184.25 121.44');
    const style = svg?.getAttribute('style') ?? '';
    expect(style).toContain('width: 1500px');
    expect(style).toContain('height: 989px');
    const hexes = [...doc.querySelectorAll('#map-fullscreen-modal g[data-prov]')].map((g) =>
      g.getAttribute('data-prov'),
    );
    expect(hexes, 'a province with no column is not drawn').toEqual(['1', '2', '3']);
    const titles = [...doc.querySelectorAll('#map-fullscreen-modal title')].map((t) => t.textContent);
    expect(titles).toContain('Garrison: 1 unit holding this province');
    expect(titles).toContain('Battle still raging here — it will carry on next turn');
    expect(titles).toContain('Battle fought here this turn');
    expect(titles.filter((t) => t.startsWith('Personal combat fought here this turn'))).toHaveLength(2);
    expect(titles).toContain("Red Realm's home capital");
    expect(titles).toContain("Red Realm's home capital — as last seen");
    expect(titles).toContain(
      'Battlefield graves were here as of turn 2 — they may since have been raised or rotted away.',
    );
    const wedges = [...doc.querySelectorAll('#map-fullscreen-modal .sym-char path')]
      .map((p) => p.getAttribute('d') ?? '')
      .filter((d) => d.includes(' A'));
    expect(wedges).toEqual([
      'M71.5,12 L71.50,7.50 A4.5,4.5 0 0,1 71.50,16.50 Z',
      'M71.5,12 L71.50,16.50 A4.5,4.5 0 0,1 71.50,7.50 Z',
    ]);
    const at = (cls: string) =>
      [...doc.querySelectorAll(`#map-fullscreen-modal .${cls}`)].map(
        (n) => `${n.getAttribute('x') ?? n.getAttribute('transform') ?? ''},${n.getAttribute('y') ?? ''}`,
      );
    expect(at('sym-battle')).toEqual(['56.36,24.2', '37.11,57.64']);
    expect(at('sym-combat')).toEqual(['64.64,24.2', '45.39,57.64']);
    expect(at('sym-capital')).toEqual(['46.86,18.81', '27.61,52.25']);
    expect(
      doc.querySelector('#map-fullscreen-modal .sym-capital text, #map-fullscreen-modal text.sym-capital'),
    ).not.toBeNull();
    const own = doc.querySelector('#map-fullscreen-modal polygon[stroke="#123456"]');
    expect(own?.getAttribute('stroke-width'), "the realm's own outline in its colour").toBe('2.5');
    const markers = [...doc.querySelectorAll('#map-fullscreen-modal .sym-char')].map((m) =>
      m.getAttribute('transform'),
    );
    expect(markers).toEqual([
      'translate(33 12) scale(0.75) translate(-33 -12)',
      'translate(71.5 12) scale(0.75) translate(-71.5 -12)',
    ]);
    expect(errs).toEqual([]);
  });

  test('a report with no map, and one with no provinces, draw only the notice or nothing', () => {
    stage(`currentReport = ${JSON.stringify({ worldMeta: null })};`);
    call('showFullscreenMap');
    expect(doc.querySelector('#map-fullscreen-modal svg text')?.textContent).toBe(
      'Map not available — awaiting Turn 0',
    );
    stage(`currentReport = ${JSON.stringify({ worldMeta: { cols: 2, rows: 1, provinces: [] } })};`);
    call('showFullscreenMap');
    expect(doc.querySelector('#map-fullscreen-modal svg')?.childNodes.length).toBe(0);
    stage(
      `currentReport = ${JSON.stringify({ worldMeta: { cols: 0, rows: 1, provinces: [{ id: 9, row: 0, col: 0, terrain: 'plain' }] } })};`,
    );
    call('showFullscreenMap');
    expect(doc.querySelectorAll('#map-fullscreen-modal g[data-prov]').length).toBe(1);
    stage('currentReport = null; viewingReport = null;');
    call('showFullscreenMap');
    expect(doc.querySelector('#map-fullscreen-modal svg')?.getAttribute('style')).toContain('height: 688px');
  });

  test('the popup: held open by a tap, kept on leaving, closed by a tap outside, Escape and its button', () => {
    stage(`currentReport = ${JSON.stringify(REPORT)};`);
    call('showFullscreenMap');
    const hex = doc.querySelector('#map-fullscreen-modal g[data-prov="2"]');
    const tt = doc.getElementById('map-tooltip');
    const MouseEv = P['MouseEvent'] as typeof MouseEvent;
    hex?.dispatchEvent(new MouseEv('click', { bubbles: true, clientX: 10, clientY: 20 }));
    expect(tt?.style.display).toBe('block');
    expect(tt?.style.pointerEvents).toBe('auto');
    expect(tt?.textContent).toContain('Shared Wood');
    expect(tt?.textContent, 'its ground and an unknown wealth').toContain('Forest · ?');
    hex?.dispatchEvent(new MouseEv('mouseleave'));
    expect(tt?.style.display, 'a popup held open stays on leaving').toBe('block');
    tt?.dispatchEvent(new MouseEv('click', { bubbles: true }));
    expect(tt?.style.display, 'a tap inside keeps it').toBe('block');
    doc.body.dispatchEvent(new MouseEv('click', { bubbles: true }));
    expect(tt?.style.display, 'a tap outside closes it').toBe('none');
    hex?.dispatchEvent(new MouseEv('mousemove', { clientX: 1, clientY: 2 }));
    expect(tt?.style.display).toBe('block');
    hex?.dispatchEvent(new MouseEv('mouseleave'));
    expect(tt?.style.display, 'a hover popup hides on leaving').toBe('none');
    hex?.dispatchEvent(new MouseEv('click', { bubbles: true }));
    doc.dispatchEvent(new (P['KeyboardEvent'] as typeof KeyboardEvent)('keydown', { key: 'Escape' }));
    expect(tt?.style.display).toBe('none');
    hex?.dispatchEvent(new MouseEv('click', { bubbles: true }));
    call('_closeMapTip');
    expect(tt?.style.display).toBe('none');
    expect(tt?.style.pointerEvents).toBe('none');
    hex?.dispatchEvent(new MouseEv('click', { bubbles: true }));
    doc.body.dispatchEvent(new (P['Event'] as typeof Event)('click', { bubbles: true }));
    expect(tt?.style.display).toBe('none');
  });

  test("the own-army banner: where the realm's own hero leads an army, never for a rival whose rough size isn't given", () => {
    // Province 1 is held, with no hero list on the map: the held province's own list is read, as the view writes it
    // (each hero's army count, a rival's too). Province 2's own hero leads an army.
    const flagged = {
      kingdom: { color: '#123456' },
      playerIndex: 0,
      ownedProvinces: [
        {
          id: 1,
          name: 'Held Vale',
          characters: [{ id: 'rival', isOwn: false, ownerName: 'Red Realm', ownerColor: '#a03030', armyCount: 3 }],
        },
        { id: 2, name: 'Home Wood' },
      ],
      worldMeta: {
        cols: 2,
        rows: 1,
        centreCol: 0,
        provinces: [
          { id: 1, row: 0, col: 0, terrain: 'plain', name: 'Held Vale', tier: 'owned' },
          {
            id: 2,
            row: 0,
            col: 1,
            terrain: 'forest',
            name: 'Home Wood',
            tier: 'owned',
            characters: [{ id: 'own', isOwn: true, armyCount: 2 }],
          },
        ],
      },
    };
    stage(`viewingReport = null; currentReport = ${JSON.stringify(flagged)};`);
    call('showFullscreenMap');
    const flags = [...doc.querySelectorAll('#map-fullscreen-modal .sym-flag')].map((f) => Number(f.getAttribute('x')));
    expect(flags, "one banner, at the bottom left of the own hero's province").toEqual([expect.closeTo(8)]);
    expect(errs).toEqual([]);
  });

  test('the bottom-left row: a fallen hero, the army banner, a Wonder and a ritual site each in a place of its own', () => {
    // The Wonder made room for a ritual site and the ritual site for the Wonder, so a province with both drew
    // the two on one spot. Each marker's place across the hex, from its x or its translate.
    const theRow = {
      kingdom: { color: '#123456' },
      playerIndex: 0,
      ownedProvinces: [{ id: 1, name: 'Moonhold' }],
      visibleDeadHeroes: [{ name: 'Sir Fallow', locationId: 1 }],
      worldMeta: {
        cols: 1,
        rows: 1,
        provinces: [
          {
            id: 1,
            row: 0,
            col: 0,
            terrain: 'forest',
            name: 'Moonhold',
            tier: 'owned',
            ownArmyHere: true,
            grandDesign: { name: 'A Wonder', active: true },
            features: [{ name: 'Old Stones', ritualSite: true }],
          },
        ],
      },
    };
    stage(`currentReport = ${JSON.stringify(theRow)};`);
    call('showFullscreenMap');
    const across = (cls: string): number[] =>
      [...doc.querySelectorAll(`#map-fullscreen-modal .${cls}`)].map((n) =>
        Number(n.getAttribute('x') ?? /translate\(([-\d.]+)/.exec(n.getAttribute('transform') ?? '')?.[1]),
      );
    const row = ['sym-dead', 'sym-flag', 'sym-wonder', 'sym-ritual'].map((c) => across(c));
    expect(
      row.map((places) => places.length),
      'each marker drawn once',
    ).toEqual([1, 1, 1, 1]);
    const xs = row.map((places) => places[0] ?? NaN);
    // (Moonhold is in the first hex, whose middle is 22 across: each mark where theRowOfMarks puts it, whose own test,
    // tests/unit/a-province-of-the-map-flies-…, checks that none covers another)
    const { across: theirPlaces } = theRowOfMarks(
      { dead: true, flag: true, otherFlag: false, wonder: true, ritual: true, barrow: false },
      false,
    );
    expect(xs, 'left to right: the fallen, the banner, the Wonder, the ritual site').toEqual(
      [theirPlaces.dead, theirPlaces.flag, theirPlaces.wonder, theirPlaces.ritual].map((x) => 22 + (x ?? NaN)),
    );
    expect(errs).toEqual([]);
  });

  test('holy ground’s sparkles stand clear of the heroes, the race’s badge and Terror’s skulls, and the name below the row', () => {
    // Moonhold is consecrated, Lady Wren stands in it with a host, and a Wonder and a ritual site stand there too: its
    // sparkles covered her marker, and the row the ends of a long name.
    const theMap = (explored: number) => ({
      kingdom: { color: '#123456' },
      playerIndex: 0,
      ownedProvinces: [{ id: 1, name: 'Moonhold' }],
      worldMeta: {
        cols: 1,
        rows: 1,
        provinces: [
          {
            id: 1,
            row: 0,
            col: 0,
            terrain: 'plain',
            name: 'Moonhold',
            tier: 'owned',
            race: 'Human',
            explored,
            consecrated: true,
            terror: { pct: 10, stacks: 3 },
            grandDesign: { name: 'A Wonder', active: true },
            features: [{ name: 'Old Stones', ritualSite: true }],
            characters: [{ id: 'w', name: 'Lady Wren', isOwn: true, armyCount: 2 }],
          },
        ],
      },
    });
    const the = (selector: string): Element => {
      const found = doc.querySelector(`#map-fullscreen-modal ${selector}`);
      if (!found) throw new Error(`the map draws no ${selector}`);
      return found;
    };
    const n = (el: Element, a: string) => Number(el.getAttribute(a));
    /** The box round an emoji as wide and as high as the widest of the computers' fonts draws it (1.18 of its size),
     *  its middle 0.35 of its size above the line it stands on. */
    const theBoxOf = (el: Element) => {
      const size = n(el, 'font-size');
      const [x, y, half] = [n(el, 'x'), n(el, 'y') - 0.35 * size, 0.59 * size];
      return { left: x - half, right: x + half, top: y - half, bottom: y + half };
    };
    for (const explored of [0, 60, 100]) {
      stage(`viewingReport = null; currentReport = ${JSON.stringify(theMap(explored))};`);
      call('showFullscreenMap');
      const sparkles = theBoxOf(the('.sym-consec'));
      const wren = the('.sym-char circle'); // drawn at three quarters of its size, its white rim one wide
      expect(sparkles.top, 'below her marker').toBeGreaterThanOrEqual(n(wren, 'cy') + 0.75 * (n(wren, 'r') + 0.5));
      const badge = the('.sym-race circle');
      expect(sparkles.bottom, 'above the badge').toBeLessThanOrEqual(n(badge, 'cy') - n(badge, 'r'));
      const theLastSkull = the('.sym-terror g:last-of-type').getAttribute('transform');
      expect(sparkles.left, 'right of the skulls').toBeGreaterThanOrEqual(
        Number(/translate\(([-\d.]+)/.exec(theLastSkull ?? '')?.[1]) + 2.8,
      );
      expect(sparkles.right, 'inside the hex, whose side is 17.75 from its middle').toBeLessThanOrEqual(22 + 17.8);
      // the name's capitals stand 2 above its line's middle, and an icon's foot 0.18 of its size below the line it stands on
      const texts = [...doc.querySelectorAll('#map-fullscreen-modal svg text')];
      const theName = texts.find((t) => t.textContent === 'Moonhold');
      if (!theName) throw new Error('the map writes no name');
      expect(theName.closest('g[data-prov]'), 'above every hex, so that none cuts it').toBeNull();
      const theNamesTop = n(theName, 'y') - 2;
      for (const mark of ['.sym-wonder', '.sym-ritual'].map(the))
        expect(theNamesTop, `${String(explored)}%: the name below the row`).toBeGreaterThanOrEqual(
          n(mark, 'y') + 0.18 * n(mark, 'font-size'),
        );
      const theShare = explored > 0 ? texts.find((t) => t.textContent === `${String(explored)}%`) : null;
      if (theShare === undefined) throw new Error('the map writes no share explored');
      const theSharesTop = theShare ? n(theShare, 'y') - 2.5 : Infinity;
      expect(theSharesTop, 'and above the share explored').toBeGreaterThanOrEqual(n(theName, 'y') + 1);
    }
    expect(errs).toEqual([]);
  });

  test('a battle’s swords and a duel’s stand clear of every hero’s marker, every other icon and the name', () => {
    // Lady Wren and a rival's hero stand in Westermarch after a battle: the swords covered the rival's face, and where
    // the province saw a duel too, the purple ones covered hers.
    const theHeroes = [
      { id: 'w', name: 'Lady Wren', isOwn: true, armyCount: 2 },
      { id: 'r', name: 'Sir Rook', ownerName: 'Grimholt', ownerColor: '#906090', armyBand: 'a modest band' },
      { id: 'm', name: 'Moth', isWanderer: true, armyBand: 'a modest band' },
      { id: 'o', name: 'Oskar', isWanderer: true, isNeutralGuard: true, armyBand: 'a modest band' },
    ];
    const theMap = (kinds: number, fights: object, stacks: number) => ({
      turnNumber: 5,
      kingdom: { color: '#123456' },
      playerIndex: 0,
      ownedProvinces: [{ id: 1, name: 'Westermarch' }],
      worldMeta: {
        cols: 1,
        rows: 1,
        provinces: [
          {
            id: 1,
            row: 0,
            col: 0,
            terrain: 'plain',
            name: 'Westermarch',
            tier: 'owned',
            race: 'Human',
            wealth: 'Rich',
            consecrated: true,
            isHomeCapitalOfOwner: true,
            ownerColor: '#123456',
            grandDesign: { name: 'A Wonder', active: true },
            characters: theHeroes.slice(0, kinds),
            ...(stacks > 0 ? { terror: { pct: 10, stacks } } : {}),
            ...fights,
          },
        ],
      },
    });
    const n = (el: Element, a: string) => Number(el.getAttribute(a));
    interface ABox {
      what: string;
      left: number;
      right: number;
      top: number;
      bottom: number;
    }
    /** The ink of a sign of a font, whose size is in ems: half its width, and how far above and below its line. */
    const ofASign = (el: Element, half: number, up: number, down: number): ABox => ({
      what: el.getAttribute('class') ?? '',
      left: n(el, 'x') - half * n(el, 'font-size'),
      right: n(el, 'x') + half * n(el, 'font-size'),
      top: n(el, 'y') - up * n(el, 'font-size'),
      bottom: n(el, 'y') + down * n(el, 'font-size'),
    });
    const ofACircle = (what: string, el: Element, scale: number): ABox => {
      const r = scale * (n(el, 'r') + 0.5);
      return {
        what,
        left: n(el, 'cx') - r,
        right: n(el, 'cx') + r,
        top: n(el, 'cy') - r,
        bottom: n(el, 'cy') + r,
      };
    };
    const all = (selector: string) => [...doc.querySelectorAll(`#map-fullscreen-modal ${selector}`)];
    for (const stacks of [0, 1, 3])
      for (const kinds of [1, 2, 3, 4])
        for (const fights of [
          { hadBattle: true },
          { battleUnresolved: true },
          { hadCombat: true },
          { hadBattle: true, hadCombat: true },
        ]) {
          stage(`viewingReport = null; currentReport = ${JSON.stringify(theMap(kinds, fights, stacks))};`);
          call('showFullscreenMap');
          const here = `${String(kinds)} kinds of heroes, ${String(stacks)} of Terror, ${JSON.stringify(fights)}`;
          // the crossed swords as Chromium draws them, with a margin for other computers' fonts
          const swords = all('.sym-battle, .sym-combat').map((el) => ofASign(el, 0.4, 0.78, 0.08));
          expect(swords, here).toHaveLength(Object.keys(fights).length);
          const markers = all('.sym-char').map((g) => {
            const disc = g.querySelector('circle');
            if (!disc) throw new Error('a marker with no disc');
            return ofACircle("a hero's marker", disc, 0.75); // drawn at three quarters of its size
          });
          expect(markers, here).toHaveLength(kinds);
          const theName = all('svg text').find((t) => t.textContent.startsWith('Westermar'));
          if (!theName) throw new Error('the map writes no name');
          const others = [
            ...markers,
            ...all('.sym-race circle').map((c) => ofACircle("the race's badge", c, 1)),
            ...all('.sym-prosper').map((c) => ofACircle('the prosperity dot', c, 1)),
            ...all('.sym-consec').map((el) => ofASign(el, 0.59, 0.94, 0.24)),
            ...all('.sym-capital').map((el) => ofASign(el, 0.5, 0.8, 0.1)),
            ...all('.sym-flag, .sym-wonder').map((el) => ofASign(el, 0.5, 0.8, 0.18)),
            // the skulls are shapes, their middle where the group is moved to
            ...all('.sym-terror > g').map((g): ABox => {
              const [, x, y] = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(g.getAttribute('transform') ?? '') ?? [];
              return {
                what: "Terror's skull",
                left: Number(x) - 2.75,
                right: Number(x) + 2.75,
                top: Number(y) - 2.75,
                bottom: Number(y) + 2.75,
              };
            }),
            { what: 'the name', left: 4, right: 40, top: n(theName, 'y') - 2, bottom: n(theName, 'y') + 2 },
          ];
          expect(others.length, here).toBe(kinds + 1 + 1 + 1 + 1 + (kinds > 1 ? 3 : 2) + stacks + 1);
          for (const [i, s] of swords.entries())
            for (const o of [...others, ...swords.slice(i + 1)])
              expect(
                s.right <= o.left || o.right <= s.left || s.bottom <= o.top || o.bottom <= s.top,
                `${here}: ${s.what} clear of ${o.what}`,
              ).toBe(true);
        }
    expect(errs).toEqual([]);
  });

  test('the flags: yours where you lead units, and the largest other host’s your report shows, none new', () => {
    // R-570: every province the report shows a host in, and those it shows none in.
    const kestrel = { id: 'k', ownerName: 'Grimholt', ownerColor: '#906090', armyBand: 'a sizeable host' };
    const orla = { id: 'o', ownerName: 'Vesk', ownerColor: '#0cb478', armyBand: 'a modest band' };
    const oskar = { id: 'c', isWanderer: true, isNeutralGuard: true, armyBand: 'a large host' };
    const mine = { id: 'm', isOwn: true, armyCount: 1 };
    const hexes: Record<string, unknown>[] = [
      { terrain: 'plain', tier: 'owned', characters: [mine, kestrel, orla] },
      { terrain: 'plain', tier: 'border', characters: [orla] },
      { terrain: 'sea', tier: 'border', characters: [oskar, kestrel] },
      { terrain: 'plain', tier: 'live', characters: [{ ...kestrel, armyBand: 'no armies' }] },
      { terrain: 'plain', tier: 'remembered', ownerName: 'Grimholt', ownerColor: '#906090' },
      { terrain: null, tier: 'unknown' },
    ];
    const theHosts = {
      kingdom: { color: '#fcb4c0' },
      playerIndex: 0,
      ownedProvinces: [],
      allKingdoms: [],
      worldMeta: { cols: 6, rows: 1, provinces: hexes.map((h, i) => ({ id: i + 1, row: 0, col: i, ...h })) },
    };
    stage(`viewingReport = null; currentReport = ${JSON.stringify(theHosts)};`);
    call('showFullscreenMap');
    const flags = [...doc.querySelectorAll('#map-fullscreen-modal .sym-flag')].map((f) => [
      Math.floor((Number(f.getAttribute('x')) - 5) / 38.5) + 1,
      f.getAttribute('fill'),
    ]);
    expect(flags, 'each flag’s province and colour').toEqual([
      [1, '#fcb4c0'],
      [1, '#906090'],
      [2, '#0cb478'],
      [3, '#b8b8b8'],
    ]);
    stage('applyMapSymLegend()');
    const legend = doc.querySelector('[data-mapsym="flag"]')?.parentElement?.textContent ?? '';
    expect(legend, 'the legend tells of the other flag').toContain('the largest other you can see');
    expect(legend).toContain("grey: a local chieftain's or a wandering hero's");
    expect(errs).toEqual([]);
  });

  test('the shadows: black behind each light icon, white behind each dark one, in the realms’ own colours too', () => {
    // One hex with every icon that has a shadow, drawn for a light realm (straw) beside a dark one (mauve), then the
    // other way round.
    const theMap = (ours: string, theirs: string) => ({
      turnNumber: 5,
      kingdom: { color: ours },
      playerIndex: 0,
      ownedProvinces: [],
      visibleDeadHeroes: [{ name: 'Sir Fallow', locationId: 1 }],
      graveIntel: [{ provinceId: 1, turn: 5, detail: [{ n: 1, k: 'Infantry' }] }],
      worldMeta: {
        cols: 1,
        rows: 1,
        provinces: [
          {
            id: 1,
            row: 0,
            col: 0,
            terrain: 'plain',
            name: 'Moonhold',
            tier: 'live',
            wealth: 'Rich',
            ownerName: 'Grimholt',
            ownerColor: theirs,
            isHomeCapitalOfOwner: true,
            ownArmyHere: true,
            hadBattle: true,
            hadCombat: true,
            consecrated: true,
            grandDesign: { name: 'A Wonder', active: true },
            features: [
              { name: 'Old Stones', ritualSite: true },
              { name: 'Barrow of Moonhold', barrow: true },
            ],
            terror: { pct: 10, stacks: 1, byYou: false, itsRealmsName: 'Grimholt', itsRealmsColour: theirs },
          },
        ],
      },
    });
    const theShades = (ours: string, theirs: string): Record<string, string | undefined> => {
      stage(`viewingReport = null; currentReport = ${JSON.stringify(theMap(ours, theirs))};`);
      call('showFullscreenMap');
      const shades: Record<string, string | undefined> = {};
      for (const n of doc.querySelectorAll('#map-fullscreen-modal svg [filter]')) {
        const its = n.closest('[class^="sym-"]')?.getAttribute('class') ?? 'no icon';
        const filter = n.getAttribute('filter') ?? '';
        shades[its] = filter.includes('rgba(0,0,0,')
          ? 'black'
          : filter.includes('rgba(255,255,255,')
            ? 'white'
            : filter;
      }
      return shades;
    };
    const theSame = {
      'sym-prosper': 'drop-shadow(0 0 1.5px #FFD700)', // its gold glow, not a shadow
      'sym-dead': 'black',
      'sym-battle': 'black',
      'sym-combat': 'black',
      'sym-consec': 'black',
      'sym-graves': 'black',
      'sym-wonder': 'black',
      'sym-ritual': 'black',
      'sym-barrow': 'black',
    };
    const STRAW = '#d8d890';
    const MAUVE = '#906090';
    expect(theShades(STRAW, MAUVE)).toEqual({
      ...theSame,
      'sym-flag': 'black',
      'sym-capital': 'white',
      'sym-terror': 'white',
    });
    expect(theShades(MAUVE, STRAW)).toEqual({
      ...theSame,
      'sym-flag': 'white',
      'sym-capital': 'black',
      'sym-terror': 'black',
    });
    expect(errs).toEqual([]);
  });

  test('a found barrow: a drawn mound at the end of the bottom-left row, in the popup, the legend and the icon buttons', () => {
    // Batch "the player report and map", item 9 (R-465): a barrow the realm has found shows on its map as a drawn
    // shape (R-004), never the ⚰ that opens a battle's losses, and its own icon button hides it.
    const theBarrow = {
      kingdom: { color: '#123456' },
      playerIndex: 0,
      ownedProvinces: [{ id: 1, name: 'Moundmere' }],
      visibleDeadHeroes: [{ name: 'Sir Fallow', locationId: 1 }],
      worldMeta: {
        cols: 2,
        rows: 1,
        provinces: [
          {
            id: 1,
            row: 0,
            col: 0,
            terrain: 'hill',
            name: 'Moundmere',
            tier: 'owned',
            ownArmyHere: true,
            grandDesign: { name: 'A Wonder', active: true },
            features: [
              { name: 'Old Stones', ritualSite: true },
              { name: 'Barrow of Moundmere', barrow: true },
            ],
          },
          { id: 2, row: 0, col: 1, terrain: 'plain', name: 'Flatfield', tier: 'owned' },
        ],
      },
    };
    stage(`currentReport = ${JSON.stringify(theBarrow)};`);
    call('showFullscreenMap');
    const barrows = [...doc.querySelectorAll('#map-fullscreen-modal .sym-barrow')];
    expect(barrows, 'one barrow, in its own province only').toHaveLength(1);
    const mound = barrows[0];
    expect(mound?.tagName, 'a drawn shape, not a font glyph').toBe('g');
    expect(mound?.querySelector('path')?.getAttribute('d')).toBe(String(stage('MAP_SYM.barrow.path')));
    expect(mound?.textContent ?? '', 'no letter or emoji of a font').toBe('');
    const across = (cls: string): number => {
      const mark = doc.querySelector(`#map-fullscreen-modal .${cls}`);
      return Number(mark?.getAttribute('x') ?? /translate\(([-\d.]+)/.exec(mark?.getAttribute('transform') ?? '')?.[1]);
    };
    // all five marks stand here, each where theRowOfMarks puts it: the barrow last
    const { across: theirPlaces } = theRowOfMarks(
      { dead: true, flag: true, otherFlag: false, wonder: true, ritual: true, barrow: true },
      false,
    );
    const theRow = (['dead', 'flag', 'wonder', 'ritual', 'barrow'] as const).map((k) => [
      across(`sym-${k}`),
      22 + (theirPlaces[k] ?? NaN),
    ]);
    for (const [drawn, itsPlace] of theRow) expect(drawn).toBeCloseTo(itsPlace ?? NaN);
    expect(theRow.map(([drawn]) => drawn)).toEqual(theRow.map(([drawn]) => drawn ?? 0).sort((a, b) => a - b));

    const hex = doc.querySelector('#map-fullscreen-modal g[data-prov="1"]');
    hex?.dispatchEvent(new (P['MouseEvent'] as typeof MouseEvent)('click', { bubbles: true, clientX: 5, clientY: 5 }));
    const tt = doc.getElementById('map-tooltip');
    expect(tt?.textContent).toContain('Barrow of Moundmere');
    expect(tt?.textContent ?? '', 'the popup draws the mound, not the losses mark').not.toContain('\u26B0');
    expect(tt?.querySelector(`svg path[d="${String(stage('MAP_SYM.barrow.path'))}"]`)).not.toBeNull();
    call('_closeMapTip');

    stage('applyMapSymLegend()'); // as the report's map fills the legend when it is drawn
    const legend = doc.querySelector('[data-mapsym="barrow"]');
    expect(legend?.querySelector('svg path'), 'the legend shows the mound').not.toBeNull();
    expect(legend?.parentElement?.textContent).toContain('Barrow');
    expect(
      (stage('MAP_ICON_TYPES') as readonly { key: string; sym?: string; label: string }[]).find(
        (t) => t.key === 'barrow',
      ),
    ).toEqual({ key: 'barrow', sym: 'barrow', label: 'Barrows' });
    expect(errs).toEqual([]);
  });

  test('Terror on a province: a small skull for each stack in its realm’s colour, clear of every other icon; the popup, the legend and the icon buttons (R-531, R-551)', () => {
    // Batch "Blight, Terror and the heroes", item 18: a province whose Terror the realm may see carries one small
    // skull for each stack, drawn shapes (R-004) in the colour of the Terror's realm (red: a realm not met), clear of the
    // prosperity dot and of every other mark, in a hex whose bottom row is full.
    const theTerror = {
      kingdom: { color: '#123456' },
      playerIndex: 0,
      ownedProvinces: [{ id: 1, name: 'Brackmoor' }],
      visibleDeadHeroes: [{ name: 'Sir Fallow', locationId: 1 }],
      graveIntel: [{ provinceId: 1, turn: 2, detail: [{ n: 1, k: 'Infantry' }] }],
      worldMeta: {
        cols: 3,
        rows: 1,
        provinces: [
          {
            id: 1,
            row: 0,
            col: 0,
            terrain: 'hill',
            name: 'Brackmoor',
            tier: 'owned',
            wealth: 'Rich',
            blighted: true,
            race: 'Human',
            ownArmyHere: true,
            hadBattle: true,
            features: [{ name: 'Old Stones', ritualSite: true }],
            grandDesign: { name: 'A Wonder' },
            terror: {
              pct: 20,
              stacks: 2,
              byYou: false,
              itsRealmsName: 'Grimholt',
              itsRealmsColour: '#8a2be2',
              theTurnsAtWhoseStartItsStacksFade: [7, 9],
            },
          },
          { id: 2, row: 0, col: 1, terrain: 'plain', name: 'Flatfield', tier: 'owned', wealth: 'Rich' },
          {
            id: 3,
            row: 0,
            col: 2,
            terrain: 'plain',
            name: 'Yarrowby',
            tier: 'owned',
            terror: { pct: 30, stacks: 3, byYou: false, itsRealmsName: null, itsRealmsColour: null },
          },
        ],
      },
    };
    stage(`currentReport = ${JSON.stringify(theTerror)};`);
    call('showFullscreenMap');
    const marks = [...doc.querySelectorAll('#map-fullscreen-modal .sym-terror')];
    expect(marks, 'one mark on each province Terror grips, none on another').toHaveLength(2);
    const mark = marks[0];
    expect(mark?.tagName, 'a drawn group, not a font glyph').toBe('g');
    const theSkulls = marks.map((m) => [...m.querySelectorAll('path')].map((p) => p.getAttribute('fill')));
    const theRed = String(stage('MAP_SYM.terror.fill'));
    expect(theSkulls, 'a skull for each stack: in Grimholt’s colour; red for a realm not met').toEqual([
      ['#8a2be2', '#8a2be2'],
      [theRed, theRed, theRed],
    ]);
    expect(mark?.querySelector('path')?.getAttribute('d')).toBe(String(stage('MAP_SYM.terror.path')));
    expect(theRed, 'never the white of a fallen hero').not.toBe(String(stage('MAP_SYM.dead.fill')));
    expect(mark?.querySelector('text'), 'no number').toBeNull();
    const theHex = doc.querySelector('#map-fullscreen-modal g[data-prov="1"]');
    const at = (n: Element | null | undefined): [number, number] => {
      const m = /translate\(([-\d.]+)[ ,]+([-\d.]+)/.exec(n?.getAttribute('transform') ?? '');
      if (m) return [Number(m[1]), Number(m[2])];
      // (a font's glyph of size s stands on its baseline: its middle is 0.4 s above)
      const y = Number(n?.getAttribute('y')) - 0.4 * Number(n?.getAttribute('font-size'));
      return n?.hasAttribute('cx')
        ? [Number(n.getAttribute('cx')), Number(n.getAttribute('cy'))]
        : [Number(n?.getAttribute('x')), y];
    };
    // each other mark of the hex (the first of its class, Brackmoor's), and half its height as drawn; a skull's is 2.8
    const theOthers: [string, number][] = [
      ['prosper', 1.75],
      ['dead', 3],
      ['flag', 3.8],
      ['wonder', 4],
      ['ritual', 4],
      ['graves', 3.2],
      ['race', 3],
      ['battle', 2.1], // (smaller under Terror)
    ];
    const theCentresOfTheSkulls = [...(mark?.querySelectorAll('g') ?? [])].map((s) => at(s));
    for (const [cls, half] of theOthers) {
      const found = doc.querySelector(`#map-fullscreen-modal .sym-${cls}`);
      const [ox, oy] = at(cls === 'race' ? found?.querySelector('circle') : found);
      expect(Number.isFinite(ox + oy), `staged: ${cls}`).toBe(true);
      for (const [tx, ty] of theCentresOfTheSkulls)
        expect(Math.max(Math.abs(tx - ox), Math.abs(ty - oy)), `a skull clear of ${cls}`).toBeGreaterThanOrEqual(
          half + 2.8,
        );
    }
    expect(doc.querySelectorAll('#map-fullscreen-modal .sym-blight').length, 'the cracked earth is drawn too').toBe(1);
    // a dark realm's skulls get a pale edge, so that they show on dark ground
    expect(['#1a1a1a', '#20386a', '#8a2be2', '#ff5a4d', undefined].map((c) => call('isADarkColour', c))).toEqual([
      true,
      true,
      false,
      false,
      false,
    ]);

    theHex?.dispatchEvent(
      new (P['MouseEvent'] as typeof MouseEvent)('click', { bubbles: true, clientX: 5, clientY: 5 }),
    );
    const tt = doc.getElementById('map-tooltip');
    expect(tt?.textContent).toContain('Terror 20% — 2 stacks of Grimholt’s');
    // a report made before R-573 still holds the turns: the popup of another realm's Terror no longer says them
    expect(tt?.textContent).toContain('against Grimholt and its allies; all go if the province changes hands');
    expect(tt?.textContent).not.toContain('begins');
    call('_closeMapTip');

    stage('applyMapSymLegend()');
    const legend = doc.querySelector('[data-mapsym="terror"]');
    expect(legend?.querySelector('svg path'), 'the legend shows the skull').not.toBeNull();
    expect(legend?.parentElement?.textContent).toContain('Terror');
    expect(
      (stage('MAP_ICON_TYPES') as readonly { key: string; sym?: string; label: string }[]).find(
        (t) => t.key === 'terror',
      ),
    ).toEqual({ key: 'terror', sym: 'terror', label: 'Terror' });
    expect(errs).toEqual([]);
  });

  test('blighted land: cracked earth drawn over the hex on every terrain, no icon, in the legend and under its icon button (R-517)', () => {
    // Batch "the report and the map", items 7 and 10: the 🥀 icon is gone; a blighted hex has dark cracks over its
    // terrain colour, drawn as shapes (R-004), under the hex's glyph, outline, name and marks, and never in the way
    // of a click.
    const TERRAINS = ['plain', 'desert', 'forest', 'jungle', 'mountain'];
    const theBlight = {
      kingdom: { color: '#123456' },
      playerIndex: 0,
      ownedProvinces: [{ id: 1, name: 'Ashfield' }],
      worldMeta: {
        cols: 4,
        rows: 2,
        provinces: [
          ...TERRAINS.map((terrain, i) => ({
            id: i + 1,
            row: i < 4 ? 0 : 1,
            col: i % 4,
            terrain,
            name: `Ash ${terrain}`,
            tier: i === 0 ? 'owned' : i % 2 ? 'live' : 'border',
            blighted: true,
            explored: 40,
          })),
          { id: 6, row: 1, col: 1, terrain: 'plain', name: 'Greenfield', tier: 'live' },
          { id: 7, row: 1, col: 2, terrain: 'plain', name: 'Holyfield', tier: 'owned', consecrated: true },
        ],
      },
    };
    stage(`currentReport = ${JSON.stringify(theBlight)};`);
    call('showFullscreenMap');
    const map = doc.querySelector('#map-fullscreen-modal svg');
    expect(map?.textContent ?? '', 'no wilted rose anywhere on the map').not.toContain('🥀');
    const hexOf = (id: number) => map?.querySelector(`g[data-prov="${String(id)}"]`);
    const drawn = TERRAINS.map((terrain, i) => {
      const hex = hexOf(i + 1);
      const cracks = hex?.querySelectorAll('.sym-blight') ?? [];
      expect(cracks, `${terrain}: one overlay, in the hex's own group`).toHaveLength(1);
      const overlay = cracks[0];
      const kinds = [...(hex?.children ?? [])].map((el) => (el === overlay ? 'cracks' : el.tagName));
      expect(kinds[0], `${terrain}: the terrain's fill stays first (a lit hex copies it)`).toBe('polygon');
      expect(kinds[1], `${terrain}: the cracks lie on the fill, under the glyph, the outline and the name`).toBe(
        'cracks',
      );
      const theName = [...(map?.querySelectorAll('text') ?? [])].find((t) =>
        t.textContent.startsWith(i === 0 ? 'Ashfield' : `Ash ${terrain}`.slice(0, 9)),
      );
      expect(
        Boolean(theName && overlay && overlay.compareDocumentPosition(theName) & 4), // 4: the name follows them
        `${terrain}: the name is drawn after them`,
      ).toBe(true);
      expect(overlay?.tagName, 'drawn shapes, not a font glyph').toBe('g');
      expect(overlay?.textContent ?? '').toBe('');
      expect(overlay?.getAttribute('pointer-events'), 'a click falls through to the hex').toBe('none');
      expect(overlay?.querySelectorAll('[id]'), 'no id: the inline and fullscreen maps share the page').toHaveLength(0);
      const paths = [...(overlay?.querySelectorAll('path') ?? [])];
      const dark = paths.at(-1);
      expect(dark?.getAttribute('stroke')).toBe('#1f171c');
      expect(dark?.getAttribute('fill')).toBe('none');
      expect(dark?.getAttribute('stroke-linejoin')).toBe('round');
      // every point of the cracks lies inside the hex once scaled to it
      const scale = Number(/scale\(([\d.]+)\)/.exec(overlay?.getAttribute('transform') ?? '')?.[1]);
      const fillPoints = (hex?.querySelector('polygon')?.getAttribute('points') ?? '')
        .split(' ')
        .map((pt) => pt.split(',').map(Number));
      const radius =
        (Math.max(...fillPoints.map((pt) => pt[1] ?? 0)) - Math.min(...fillPoints.map((pt) => pt[1] ?? 0))) / 2;
      const points = [...(dark?.getAttribute('d') ?? '').matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((m) => [
        Number(m[1]) * scale,
        Number(m[2]) * scale,
      ]);
      expect(points.length, `${terrain}: branching cracks`).toBeGreaterThan(15);
      for (const [px = 0, py = 0] of points) {
        // a pointy-top hex of this radius: inside its flat sides and its four slanted ones
        expect(Math.abs(px), `${terrain}: within the flat sides`).toBeLessThan((radius * Math.sqrt(3)) / 2);
        expect(Math.abs(py) + Math.abs(px) / Math.sqrt(3), `${terrain}: within the slanted sides`).toBeLessThan(radius);
      }
      expect(
        Math.max(...points.map((pt) => Math.abs(pt[0] ?? 0))),
        `${terrain}: they reach across the hex`,
      ).toBeGreaterThan(radius * 0.6);
      return { d: dark?.getAttribute('d'), fill: hex?.querySelector('polygon')?.getAttribute('fill') };
    });
    expect(new Set(drawn.map((h) => h.d)).size, 'the same cracks on every terrain').toBe(1);
    expect(new Set(drawn.map((h) => h.fill)).size, 'each over its own terrain colour').toBe(TERRAINS.length);
    expect(hexOf(6)?.querySelector('.sym-blight'), 'land that is not blighted has none').toBeNull();
    expect(hexOf(7)?.querySelector('.sym-blight'), 'nor has holy ground').toBeNull();
    expect(map?.querySelectorAll('.sym-consec'), 'holy ground keeps its mark').toHaveLength(1);

    // its icon button hides it, and shows cracks, not a rose; the legend names it
    expect((stage('MAP_ICON_TYPES') as readonly { key: string }[]).find((t) => t.key === 'blight')).toEqual({
      key: 'blight',
      cracks: true,
      label: 'Blighted',
    });
    expect(stage('"blight" in MAP_SYM'), 'the rose has left the symbol table').toBe(false);
    const bar = doc.getElementById('map-icon-toggles');
    if (bar) {
      bar.innerHTML = '';
      Reflect.set(bar, '_built', false);
    }
    call('buildMapIconToggles');
    const button = doc.querySelector('#map-icon-toggles button[data-icon="blight"]');
    expect(button?.textContent).toContain('Blighted');
    expect(button?.querySelector('svg path')?.getAttribute('d')).toBe(drawn[0]?.d);
    call('toggleMapIcon', 'blight');
    expect(doc.getElementById('map-icon-style')?.textContent).toBe('.sym-blight{display:none!important;}');
    call('toggleMapIcon', 'blight');
    stage('applyMapSymLegend()');
    const legend = doc.querySelector('#map-legend [data-mapcracks]');
    expect(legend?.querySelector('svg path')?.getAttribute('d')).toBe(drawn[0]?.d);
    expect(legend?.parentElement?.textContent).toContain('Blighted land');
    expect(errs).toEqual([]);
  });

  test("a province lit from the report: its hex's outline, and taken off again", () => {
    stage(`currentReport = ${JSON.stringify(REPORT)};`);
    call('showFullscreenMap');
    call('highlightMapProv', 2, true);
    const lit = [...doc.querySelectorAll('.prov-hl')];
    expect(lit).toHaveLength(1);
    const hexPoly = doc.querySelector('#map-fullscreen-modal g[data-prov="2"] polygon');
    expect(lit[0]?.getAttribute('points')).toBe(hexPoly?.getAttribute('points'));
    expect(lit[0]?.getAttribute('stroke')).toBe('#ffe27a');
    expect(lit[0]?.parentNode).toBe(doc.querySelector('#map-fullscreen-modal svg'));
    call('highlightMapProv', 2, false);
    expect(doc.querySelectorAll('.prov-hl')).toHaveLength(0);
    call('highlightMapProv', 99, true);
    expect(doc.querySelectorAll('.prov-hl')).toHaveLength(0);
  });
});

describe('map.ts: the icons and the zoom', () => {
  test('an icon kind hidden and shown again, its button dimmed and struck through', () => {
    const bar = doc.getElementById('map-icon-toggles');
    if (bar) bar.innerHTML = '<button data-icon="battle"></button><button data-icon="flag"></button>';
    call('toggleMapIcon', 'battle');
    expect(doc.getElementById('map-icon-style')?.textContent).toBe('.sym-battle{display:none!important;}');
    const [battle, flag] = [...doc.querySelectorAll('#map-icon-toggles button')].filter(
      (b) => b instanceof (P['HTMLElement'] as typeof HTMLElement),
    );
    expect(battle?.getAttribute('style')).toContain('opacity: 0.4');
    expect(battle?.getAttribute('style')).toContain('line-through');
    expect(flag?.getAttribute('style')).toContain('opacity: 1');
    call('toggleMapIcon', 'battle');
    expect(doc.getElementById('map-icon-style')?.textContent).toBe('');
    expect(battle?.getAttribute('style')).toContain('text-decoration: none');
  });

  test('the zoom sizes the map’s wrapper by the container, and 0 sets it back', () => {
    call('mapZoom', 1);
    const wrap = doc.getElementById('report-map-zoomwrap');
    expect(wrap?.style.width).toBe('616px');
    expect(wrap?.style.height).toBe('616px');
    call('mapZoom', 5);
    expect(wrap?.style.width).toBe('1232px');
    call('mapZoom', 0);
    expect(wrap?.style.width).toBe('100%');
    call('mapZoom', -1);
    expect(wrap?.style.width).toBe('100%');
  });
});

describe('map.ts: the hero order', () => {
  const blocks = () =>
    [...doc.querySelectorAll('#orders-form > .orders-char-block[data-hero]')].map((b) => b.getAttribute('data-hero'));
  const stageForm = () => {
    const form = doc.getElementById('orders-form');
    if (form)
      form.innerHTML =
        '<div class="orders-char-block" data-hero="h1"></div><div class="orders-char-block" data-hero="h2"></div><div id="under-h2"></div><div class="orders-char-block" data-hero="h3"></div>';
  };
  const lastWrite = () => {
    const w = writes.at(-1);
    const orders = w?.orders;
    return {
      game: w?.game,
      turn: w?.turn,
      orders: typeof orders === 'string' ? (JSON.parse(orders) as unknown) : orders,
    };
  };

  test('moved down and up, each card with its hero, the arrangement written into the orders the seat holds', async () => {
    stageForm();
    stage(
      `currentReport = { _liveTurn: 7, turn: 6 }; currentGamePlayer = { id: 'gp1', game_id: 'G1', orders: ${JSON.stringify(JSON.stringify({ orders: { h1: [1] }, forTurn: 4 }))} };`,
    );
    call('moveHeroBlock', 'h1', 1);
    expect(blocks()).toEqual(['h2', 'h1', 'h3']);
    expect(doc.getElementById('under-h2')?.previousElementSibling?.getAttribute('data-hero')).toBe('h2');
    expect(stage('_heroOrder.join()')).toBe('h2,h1,h3');
    expect(lastWrite(), 'for the turn the form shows, whichever the orders held name').toEqual({
      game: 'G1',
      turn: 7,
      orders: { orders: { h1: [1] }, forTurn: 4, encounterPlans: {}, heroOrder: ['h2', 'h1', 'h3'] },
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(stage('typeof currentGamePlayer.orders')).toBe('string');
    stage('currentGamePlayer.orders = { orders: { h2: [] }, encounterPlans: { h2: 1 } };');
    call('moveHeroBlock', 'h3', -1);
    expect(blocks()).toEqual(['h2', 'h3', 'h1']);
    expect(lastWrite().orders).toEqual({
      orders: { h2: [] },
      encounterPlans: { h2: 1 },
      forTurn: 7,
      heroOrder: ['h2', 'h3', 'h1'],
    });
    stage("currentGamePlayer.orders = 'not json'; currentReport = { _liveTurn: 0, turn: 6 };");
    call('moveHeroBlock', 'h2', 1);
    expect(lastWrite()).toEqual({
      game: 'G1',
      turn: 6,
      orders: { orders: {}, encounterPlans: {}, forTurn: 6, heroOrder: ['h3', 'h2', 'h1'] },
    });
    stage("currentGamePlayer.orders = ''; currentReport = null;");
    call('moveHeroBlock', 'h1', -1);
    expect(lastWrite()).toEqual({
      game: 'G1',
      turn: 1,
      orders: { orders: {}, encounterPlans: {}, forTurn: 1, heroOrder: ['h3', 'h1', 'h2'] },
    });
    stage('currentGamePlayer.orders = 5;');
    call('moveHeroBlock', 'h2', -1);
    expect(lastWrite().orders).toEqual({ orders: {}, encounterPlans: {}, forTurn: 1, heroOrder: ['h3', 'h2', 'h1'] });
    stage('currentGamePlayer.orders = [];');
    call('moveHeroBlock', 'h3', 1);
    expect(lastWrite().orders).toEqual([]);
    const before = writes.length;
    call('moveHeroBlock', 'h1', 1);
    call('moveHeroBlock', 'nobody', 1);
    expect(blocks(), 'no move past the end, or of a hero not listed').toEqual(['h2', 'h3', 'h1']);
    stage("currentGamePlayer = { id: '' };");
    call('moveHeroBlock', 'h1', -1);
    stage(
      "currentGamePlayer = { id: 'gp1', game_id: 'G1' }; document.getElementById('prev-report-banner').style.display = 'block';",
    );
    call('moveHeroBlock', 'h1', -1);
    stage("document.getElementById('prev-report-banner').style.display = '';");
    expect(writes.length, 'no write with no seat, or while a past report shows').toBe(before);
    expect(blocks()).toEqual(['h1', 'h2', 'h3']);
  });

  test("a refused save keeps the orders the seat holds and says why in the form, in the database's words", async () => {
    stageForm();
    const held = JSON.stringify({ orders: {}, encounterPlans: {}, forTurn: 5 });
    stage(
      `currentReport = { turn: 5 }; currentGamePlayer = { id: 'gp1', game_id: 'G1', orders: ${JSON.stringify(held)} };`,
    );
    stage("document.getElementById('orders-msg').innerHTML = '';");
    theHeroOrdersRefusal = "This turn's deadline has passed: orders can no longer be sent or changed.";
    call('moveHeroBlock', 'h1', 1);
    await new Promise((resolve) => setTimeout(resolve, 0));
    theHeroOrdersRefusal = null;
    expect(lastWrite().turn).toBe(5);
    expect(stage('currentGamePlayer.orders')).toBe(held);
    expect(doc.getElementById('orders-msg')?.textContent).toBe(
      "Error: This turn's deadline has passed: orders can no longer be sent or changed.",
    );
  });

  test('grouped by province, first seen first; none held where nothing moves', () => {
    stageForm();
    stage(
      `currentGamePlayer = { id: 'gp2', game_id: 'G2', orders: null }; currentReport = { turn: 3, characters: [{ id: 'h1', locationId: 11 }, { id: 'h2', locationName: 'Fen' }, { id: 'h3', locationId: 11 }] };`,
    );
    call('groupHeroesByLocation');
    expect(blocks()).toEqual(['h1', 'h3', 'h2']);
    expect(doc.getElementById('under-h2')?.previousElementSibling?.getAttribute('data-hero')).toBe('h2');
    expect(lastWrite()).toEqual({
      game: 'G2',
      turn: 3,
      orders: { orders: {}, encounterPlans: {}, forTurn: 3, heroOrder: ['h1', 'h3', 'h2'] },
    });
    const before = writes.length;
    call('groupHeroesByLocation');
    stage(
      "currentReport = { characters: [{ id: 'h1', locationName: '' }, { id: 'h3' }, { id: 'h2', locationId: 11 }] };",
    );
    call('groupHeroesByLocation');
    expect(blocks(), 'heroes with no province all stand at "?"').toEqual(['h1', 'h3', 'h2']);
    stage('currentReport = null;');
    call('groupHeroesByLocation');
    expect(writes.length).toBe(before);
    expect(errs).toEqual([]);
  });
});

// The orders column's header on the form buildOrdersForm builds:
// "Group by location" puts heroes standing in the same province next to each other, keeps each hero's injected cards
// with them, and leaves "Collapse all" and "Expand all" working on every hero. Five made-up heroes over three
// provinces, interleaved: Ashford, Brackenmoor, Ashford, Cold Fen, Brackenmoor. The steps run once, in beforeAll, in
// the order a player takes them; each check is a test of its own.
describe("the orders column's header: group by location, collapse all and expand all", () => {
  const seen: Record<string, unknown> = {};
  const errorsHere: string[] = [];
  const heroesInOrder = (): string =>
    [...doc.querySelectorAll('#orders-form > .orders-char-block[data-hero]')]
      .map((b) => b.getAttribute('data-hero'))
      .join();
  const theHeaderButton = (onclick: string): HTMLButtonElement | null =>
    doc.querySelector<HTMLButtonElement>(`#orders-sticky-top button[onclick${onclick}]`);

  beforeAll(() => {
    const errorsBefore = errs.length;
    // the page's console.error lines count as its errors here
    const quiet = P.console.error;
    P.console.error = (...a) => errorsHere.push(`console.error: ${a.map(String).join(' ')}`);
    try {
      if (typeof P['buildOrdersForm'] !== 'function') throw new Error('player portal: buildOrdersForm not found');
      const hero = (id: string, name: string, locationId: number, locationName: string, more = {}) => ({
        id,
        name,
        player: 0,
        locationId,
        locationName,
        hp: 20,
        maxHp: 20,
        armies: [],
        items: [],
        skills: {},
        effectiveSpeed: 3,
        effectiveSeaSpeed: 3,
        ...more,
      });
      const heroes = [
        hero('h1', 'Aldric', 11, 'Ashford', { isKing: true }),
        hero('h2', 'Brannoc', 12, 'Brackenmoor'),
        hero('h3', 'Corvin', 11, 'Ashford'),
        hero('h4', 'Dunmore', 13, 'Cold Fen'),
        hero('h5', 'Elspeth', 12, 'Brackenmoor'),
      ];
      const report = {
        turn: 3,
        _liveTurn: 3,
        characters: heroes,
        kingdom: { gold: 100, alignment: 'Good' },
        worldMeta: {
          provinces: [
            { id: 11, name: 'Ashford' },
            { id: 12, name: 'Brackenmoor' },
            { id: 13, name: 'Cold Fen' },
          ],
        },
      };
      stage(`currentGamePlayer = { id: 'gpx', orders: null }; currentReport = ${JSON.stringify(report)};`);
      stage('buildOrdersForm(currentReport.characters, false, null, 3)');
      seen['atFirst'] = heroesInOrder();
      // a card parked under Brannoc (as the hire, resurrect and charm cards are) must travel with him
      const parked = doc.createElement('div');
      parked.id = 'parked-under-h2';
      parked.className = 'orders-char-block';
      doc.querySelector('#orders-form > .orders-char-block[data-hero="h2"]')?.after(parked);
      const group = theHeaderButton('*="groupHeroesByLocation"');
      seen['groupButton'] = !!group;
      seen['groupFunction'] = typeof P['groupHeroesByLocation'];
      if (group) group.click();
      else stage('groupHeroesByLocation()');
      seen['grouped'] = heroesInOrder();
      seen['parkedAfter'] = doc.getElementById('parked-under-h2')?.previousElementSibling?.getAttribute('data-hero');
      seen['remembered'] = stage('_heroOrder.join()');
      const blocks = [...doc.querySelectorAll('#orders-form > .orders-char-block[data-hero]')];
      seen['firstUpOff'] = blocks[0]?.querySelector<HTMLButtonElement>('.hero-move-up')?.disabled;
      seen['lastDownOff'] = blocks.at(-1)?.querySelector<HTMLButtonElement>('.hero-move-down')?.disabled;
      if (group) group.click();
      seen['groupedTwice'] = heroesInOrder();
      const collapse = theHeaderButton(`="collapseAllSections('#orders-column',true)"`);
      const expand = theHeaderButton(`="collapseAllSections('#orders-column',false)"`);
      seen['collapseLabel'] = collapse?.textContent;
      seen['expandLabel'] = expand?.textContent;
      collapse?.click();
      seen['allFolded'] = blocks.every((b) => b.classList.contains('sec-collapsed'));
      expand?.click();
      seen['allOpen'] = blocks.every((b) => !b.classList.contains('sec-collapsed'));
    } finally {
      P.console.error = quiet;
      errorsHere.push(...errs.slice(errorsBefore));
    }
  });

  test('the form starts in the given order', () => {
    expect(seen['atFirst']).toBe('h1,h2,h3,h4,h5');
  });
  test('a "group by location" button sits in the orders header', () => {
    expect(seen['groupButton']).toBe(true);
  });
  test('groupHeroesByLocation exists', () => {
    expect(seen['groupFunction']).toBe('function');
  });
  test('heroes are grouped by province, first-seen province first, each group in its old order', () => {
    expect(seen['grouped']).toBe('h1,h3,h2,h5,h4');
  });
  test('a card parked under a hero moves with that hero', () => {
    expect(seen['parkedAfter']).toBe('h2');
  });
  test('the new arrangement is remembered like a manual reorder', () => {
    expect(seen['remembered']).toBe('h1,h3,h2,h5,h4');
  });
  test('the first ▲ and last ▼ are disabled after grouping', () => {
    expect([seen['firstUpOff'], seen['lastDownOff']]).toEqual([true, true]);
  });
  test('grouping twice changes nothing', () => {
    expect(seen['groupedTwice']).toBe('h1,h3,h2,h5,h4');
  });
  test('the collapse button says "Collapse all"', () => {
    expect(seen['collapseLabel']).toMatch(/collapse all/i);
  });
  test('the expand button says "Expand all"', () => {
    expect(seen['expandLabel']).toMatch(/expand all/i);
  });
  test('collapse all folds every hero', () => {
    expect(seen['allFolded']).toBe(true);
  });
  test('expand all opens every hero', () => {
    expect(seen['allOpen']).toBe(true);
  });
  test('no page errors', () => {
    expect(errorsHere).toEqual([]);
  });
});

describe("the popup of a province on blighted land: its tax of 1g, a Blighted line, an Undead realm's Grave Goods (R-518)", () => {
  // Batch "the report and the map", item 14: the popup showed the province's own tax (9g) on land that pays 1g, and
  // never said the land was blighted.
  const theWorldOf = (alignment: string) => ({
    kingdom: { color: '#123456', alignment },
    playerIndex: 0,
    ownedProvinces: [
      { id: 1, name: 'Ashfield', tax: 9 },
      { id: 4, name: 'Greenfield', tax: 7 },
    ],
    worldMeta: {
      cols: 4,
      rows: 1,
      provinces: [
        { id: 1, row: 0, col: 0, terrain: 'plain', name: 'Ashfield', tier: 'owned', blighted: true },
        { id: 2, row: 0, col: 1, terrain: 'forest', name: 'Ashwood', tier: 'live', blighted: true },
        { id: 3, row: 0, col: 2, terrain: 'desert', name: 'Ashsand', tier: 'border', blighted: true },
        { id: 4, row: 0, col: 3, terrain: 'plain', name: 'Greenfield', tier: 'owned', blighted: false },
      ],
    },
  });
  const thePopupOf = (id: number): string => {
    const hex = doc.querySelector(`#map-fullscreen-modal g[data-prov="${String(id)}"]`);
    const MouseEv = P['MouseEvent'] as typeof MouseEvent;
    hex?.dispatchEvent(new MouseEv('mousemove', { clientX: 1, clientY: 2 }));
    const words = (doc.getElementById('map-tooltip')?.textContent ?? '').replace(/\s+/g, ' ');
    hex?.dispatchEvent(new MouseEv('mouseleave'));
    return words;
  };

  test('a living realm: its own blighted province reads 1g/turn and says why; another it sees or borders says Blighted; unblighted land is as before', () => {
    stage(`currentReport = ${JSON.stringify(theWorldOf('Good'))};`);
    call('showFullscreenMap');
    const own = thePopupOf(1);
    expect(own).toContain('Plain · 1g/turn · Your province');
    expect(own).not.toContain('9g');
    expect(own).toContain('Blighted land: it pays 1g tax a turn, whatever it paid before');
    expect(own, 'no Grave Goods for a realm that is not Undead').not.toContain('Grave Goods');
    expect(thePopupOf(2), 'a province it sees this turn').toContain('Blighted land');
    expect(thePopupOf(3), 'a province on its border').toContain('Blighted land');
    const green = thePopupOf(4);
    expect(green).toContain('Plain · 7g/turn · Your province');
    expect(green).not.toContain('Blighted');
  });

  test('an Undead realm reads its Grave Goods too: 1g tax and 5g, 6g in all', () => {
    stage(`currentReport = ${JSON.stringify(theWorldOf('Undead'))};`);
    call('showFullscreenMap');
    const own = thePopupOf(1);
    expect(own).toContain('Plain · 1g/turn · Your province');
    expect(own).toContain(
      'Blighted land: it pays 1g tax a turn, whatever it paid before, and 5g Grave Goods each Early Winter (6g in all)',
    );
    expect(thePopupOf(2), "another realm's blighted land pays it nothing").not.toContain('Grave Goods');
    expect(thePopupOf(4)).not.toContain('Grave Goods');
    expect(errs).toEqual([]);
  });
});
