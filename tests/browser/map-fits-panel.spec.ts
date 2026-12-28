// The map panel shows the whole map and scrolls when zoomed in: an 8×7 map's bottom rows aren't cut off by the foot of
// the window, and a zoomed map scrolls. Were the desktop panel switch to clear the map column's inline display:flex,
// the column would fall back to a block, the map grow past the panel (which hides overflow) and never become a
// scroller.
// Layout only exists in a real browser, so this is a Chromium page test. The report comes from a real
// turn on a made-up 8×7 world (jsdom GM portal, seeded); no database.
import { expect, test, type Page } from '@playwright/test';
import type { ThePlayersWorld } from '../lib/fake-db.ts';
import { bootScenario } from '../lib/scenario.ts';
import { timeLimitGivenAsANumber } from '../lib/time-limits.ts';
import { playerPortalSignedIn } from './started.ts';
import { handThePageTheFakeDb } from './the-fake-db-handed-to-chromium.ts';

// The turn is played once for the file, before its tests: they run one after another in one worker (the config runs
// tests side by side, and each worker would play the turn again). Its page gets the seed the script's (its process's
// first page) got from KC_SEED, whatever else this worker has booted (tests/lib/boot.ts).
test.describe.configure({ mode: 'default' });
/** The GM portal booted, a world made and one turn played in jsdom: about 20 s alone on a Windows laptop, 25 s to 30 s
 *  beside the other specs. */
const THE_STAGED_TURN_MS = 90_000;
let rep: Record<string, unknown> | null = null;

test.beforeAll(async () => {
  test.setTimeout(timeLimitGivenAsANumber(THE_STAGED_TURN_MS).timeout);
  const sc = await bootScenario({ seed: (Number(process.env['KC_SEED']) >>> 0) + 0x10000 });
  const res = await sc.turn({ realms: 2, cols: 8, rows: 7 });
  rep = sc.W.buildTurnReport(sc.W.playerView(res.S2, 0));
});

interface Seen {
  phone: boolean;
  hexes: number;
  mapH: number;
  panelH: number;
  fit: number;
  legendInside?: boolean;
  scrollX: boolean;
  scrollY: boolean;
  lastRowReached: boolean;
}

// The player's world the fake holds (tests/lib/fake-db.ts), signed in as u0: no game yet, no dispatch, no read mark.
const WORLD: ThePlayersWorld = {
  me: 'u0',
  names: [{ id: 'u0', name: 'Test GM' }],
  games: [],
  realms: [],
  dispatchRefused: null,
  readsOfAnotherAccountsRealms: [],
  dispatches: [],
  readMarks: [],
};

// Run in the page as the script had it: the player's game, with the report as its turn report (handed over as data).
const STAGE = (rep: Record<string, unknown> | null): void => {
  const D: unknown = Reflect.get(window, 'kcTheFakesWorld');
  // the script's rep.turnNumber||1, read through a helper typed boolean
  const given: unknown = rep?.['turnNumber'];
  const truthy = (v: unknown): boolean => Boolean(v);
  const turn = truthy(given) ? given : 1;
  const games: unknown = typeof D === 'object' && D !== null ? Reflect.get(D, 'games') : null;
  const realms: unknown = typeof D === 'object' && D !== null ? Reflect.get(D, 'realms') : null;
  if (!Array.isArray(games) || !Array.isArray(realms)) throw new Error('the fake holds no world');
  games.push({
    id: 'G1',
    name: 'Test',
    gm_user_id: 'gm1',
    status: 'active',
    turn,
    max_players: 2,
  });
  realms.push({
    id: 'gp0',
    game_id: 'G1',
    player_index: 0,
    user_id: 'u0',
    display_name: 'Aldoria',
    orders_submitted: false,
    orders: null,
    turn_report: JSON.stringify(rep),
  });
};

// Run in the page as the script had it: shows the map the way a player would, then measures it.
const SHOW_AND_MEASURE = `(async()=>{
  const wait=ms=>new Promise(res=>setTimeout(res,ms));
  const phone=window.innerWidth<821;
  if(phone) setMobileView('map');
  else { setDeskView('left','report'); await wait(100); setDeskView('left','map'); } // the switch that broke it
  await wait(300);
  const cont=document.getElementById('report-map-container');
  const panel=phone?cont:document.getElementById('desk-left');
  const hexes=[...document.querySelectorAll('#report-map-svg g[data-prov] polygon')];
  const inside=(a,b)=>a.top>=b.top-1&&a.bottom<=b.bottom+1&&a.left>=b.left-1&&a.right<=b.right+1;
  const visible=()=>{ const c=cont.getBoundingClientRect(), pn=panel.getBoundingClientRect();
    return hexes.filter(h=>{ const b=h.getBoundingClientRect(); return inside(b,c)&&inside(b,pn)&&b.bottom<=window.innerHeight+1; }).length; };
  const out={phone,hexes:hexes.length,mapH:cont.clientHeight,panelH:panel.getBoundingClientRect().height,fit:visible()};
  if(!phone){ const lg=(document.getElementById('map-legend')||document.querySelector('#rp-map-col > div:last-child')).getBoundingClientRect(), pn=panel.getBoundingClientRect();
    out.legendInside=lg.bottom<=pn.bottom+1; mapZoom(0.5); mapZoom(0.5); await wait(200); } // zoom to 2×
  out.scrollX=cont.scrollWidth>cont.clientWidth+4; out.scrollY=cont.scrollHeight>cont.clientHeight+4;
  // Scroll to the far corner: the last row must come into view.
  cont.scrollTop=cont.scrollHeight; cont.scrollLeft=cont.scrollWidth; await wait(100);
  const last=hexes.map(h=>h.getBoundingClientRect()).sort((a,b)=>b.bottom-a.bottom)[0];
  const c=cont.getBoundingClientRect(), pn=panel.getBoundingClientRect();
  out.lastRowReached=!!last&&last.bottom<=Math.min(c.bottom,pn.bottom,window.innerHeight)+1;
  return out;
})()`;

test('the staged report carries an 8×7 world', () => {
  expect(rep?.['worldMeta']).toMatchObject({ cols: 8, rows: 7 });
});

for (const [label, viewport] of [
  ['laptop', { width: 1280, height: 720 }],
  ['desktop', { width: 1400, height: 900 }],
  ['wide', { width: 1920, height: 1080 }],
] as const) {
  test.describe(label, () => {
    test.use({ viewport });

    test('the whole map fits the panel at 1×, and the zoomed map scrolls to its bottom row', async ({ page }) => {
      const r = await open(page);
      expect.soft(r.hexes, 'the map draws every province of the 8×7 world').toBeGreaterThanOrEqual(56);
      expect.soft(r.fit, 'at 1× the whole map is inside the panel and the window').toBe(r.hexes);
      expect.soft(r.mapH, 'the map gets a fair share of the panel').toBeGreaterThanOrEqual(r.panelH * 0.35);
      expect.soft(r.legendInside, 'the legend ends inside the panel').toBe(true);
      expect.soft({ x: r.scrollX, y: r.scrollY }, 'the zoomed map scrolls left/right and up/down').toEqual({
        x: true,
        y: true,
      });
      expect.soft(r.lastRowReached, 'scrolling to the foot of the map brings its bottom row into view').toBe(true);
    });
  });
}

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 800 }, hasTouch: true });

  test('the map scrolls to its bottom row', async ({ page }) => {
    const r = await open(page);
    expect.soft(r.hexes, 'the map draws every province of the 8×7 world').toBeGreaterThanOrEqual(56);
    expect.soft({ x: r.scrollX, y: r.scrollY }, 'the phone map scrolls left/right and up/down').toEqual({
      x: true,
      y: true,
    });
    expect.soft(r.lastRowReached, 'scrolling to the foot of the map brings its bottom row into view').toBe(true);
  });
});

// Opens the player's report of the staged turn and measures the map. Fails on any page error.
async function open(page: Page): Promise<Seen> {
  const errs: string[] = [];
  await handThePageTheFakeDb(page, WORLD);
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto('/kingdoms-call-player-portal.html');
  await playerPortalSignedIn(page);
  await page.evaluate(STAGE, rep);
  await page.evaluate('openReport("gp0")');
  // The report is open once its map is drawn.
  await page.waitForFunction(() => document.querySelector('#report-map-svg g[data-prov] polygon') !== null);
  const r = await page.evaluate<Seen>(SHOW_AND_MEASURE);
  expect(errs, 'page errors').toEqual([]);
  return r;
}
