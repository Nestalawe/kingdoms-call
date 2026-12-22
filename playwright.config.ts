// Playwright Test runs the browser specs (tests/browser/*.spec.ts) in Chromium: npx playwright test. The site is
// served from one folder, as deployed, by tests/browser/server.ts: site/, or the copy in $KC_SITE (e.g. a
// deliberately broken one).
//
// The same answer every time, as in vitest.config.mts: Node pinned (tests/setup/global.ts), time zone and locale
// fixed in Node and in the browser, the seed fixed (KC_SEED; the default in tests/setup/fixed.mts), no retries and no
// .only. A failing spec keeps its trace (npx playwright show-trace test-results/…/trace.zip).
import { defineConfig } from '@playwright/test';
import { DEFAULT_SEED, FIXED } from './tests/setup/fixed.mts';

// Set before the workers start, so they start with them (tests/lib/boot.ts reads KC_SEED when it loads).
Object.assign(process.env, FIXED, { KC_SEED: (process.env['KC_SEED'] ?? '') || DEFAULT_SEED });
// The port the site is served on: 4173, or KC_PORT's (the planted-faults runner gives each copy of the tree its own).
const PORT = Number(process.env['KC_PORT'] ?? '') || 4173;

export default defineConfig({
  testDir: 'tests/browser',
  // Playwright compiles the TypeScript it loads to CommonJS, where import.meta can't be written. tests/lib/boot.ts is an
  // ES module that finds its folder through import.meta, as plain Node runs it for the old scripts, so Playwright leaves
  // it to Node, which strips its types itself.
  build: { external: ['**/tests/lib/boot.ts'] },
  globalSetup: './tests/setup/global.ts',
  retries: 0,
  forbidOnly: true,
  fullyParallel: true,
  reporter: process.env['CI'] ? [['list'], ['github']] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${String(PORT)}`,
    browserName: 'chromium',
    locale: 'en-US',
    timezoneId: 'UTC',
    trace: 'retain-on-failure',
  },
  webServer: {
    // Node with tsx loaded, rather than node_modules/.bin/tsx: one command that macOS, Linux and Windows all run, and
    // knip reads (it finds tests/browser/server.ts through it).
    command: `node --import tsx tests/browser/server.ts ${String(PORT)}`,
    url: `http://127.0.0.1:${String(PORT)}/index.html`,
    // Never another server already on the port: it might be serving another copy of the site.
    reuseExistingServer: false,
  },
});
