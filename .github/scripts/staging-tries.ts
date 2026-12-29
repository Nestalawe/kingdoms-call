// The automatic tries of a pull request on the staging site, run by .github/workflows/staging.yml once the site is up:
//   node .github/scripts/staging-tries.ts
// They use the site in Chrome as people do, signed in as staging's test accounts, so that a maintainer's list on a
// pull request holds only what a person must judge:
//   1. each page opens with no script error, and its footer names the pull request's commit
//   2. the Game Master signs in and starts the tries' own game (Turn 0)
//   3. each player signs in, sees his games, reads the first turn's report and sends his orders
//   4. the Game Master resolves the turn, which the page allows once every player's orders are in
//   5. a player reads the next turn's report
//   6. the Overlord signs in and sees the accounts and the games
// They play "Staging test: The Automatic Tries" (supabase/seeds/staging.sql), so the games a maintainer tries by hand
// stay as they were made. A try that fails turns the "staging tries" check red, saying what the page showed instead;
// the site stays up.
//
// Staging only: they open no other site, and stop before anyone signs in unless the page says it talks to staging's own
// database. The accounts' password (the staging environment's STAGING_TEST_PASSWORD secret) is written in the sign-in
// forms and nowhere else.
//
// Plain Node runs it, with nothing installed (a-page-in-chrome.ts says why): erasable TypeScript only.
import { appendFileSync } from 'node:fs';
import { chromeStarted, type AChrome, type APage } from './a-page-in-chrome.ts';
import { deployedIn, messageOf, orWhenEmpty, SITE, stagingRef, waitForThePages } from './staging.ts';

/** The game the tries play, as the seed names it, and its players: each one's account and realm. */
const THE_TRIES_GAME = 'Staging test: The Automatic Tries';
const THE_PLAYERS = [
  ['player1', 'Testmark'],
  ['player2', 'Trialholme'],
] as const;

const THE_PAGES = [
  'index.html',
  'kingdoms-call-player-portal.html',
  'kingdoms-call-gm-portal.html',
  'kingdoms-call-leaderboard.html',
  'kingdoms-call-overlord.html',
  'kingdoms-call-rules.html',
  'kingdoms-call-rules-intro.html',
];

/** What the tries are told: the commit the staging site must name, and the test accounts' password. */
export interface WhatTheTriesAreTold {
  sha: string;
  password: string;
}

/** A try: what it shows, in words for the run's page, and what it does. */
export interface ATry {
  readonly name: string;
  readonly run: (chrome: AChrome, told: WhatTheTriesAreTold) => Promise<void>;
}

/** Whether something on show matches a selector (given first) and holds some words (given second). */
const HOLDS =
  '[...document.querySelectorAll(given[0])].some((x) => x.checkVisibility() && x.textContent.includes(given[1]))';

/** Stops when the page has thrown a script error. */
function noErrorOn(page: APage, name: string): void {
  if (page.errors.length) throw new Error(`${name} threw a script error: ${page.errors.join(' | ').slice(0, 600)}`);
}

/** Opens a page of the staging site and signs a test account in, once the page has said its database is staging's. */
async function signedIn(chrome: AChrome, file: string, account: string, password: string): Promise<APage> {
  const page = await chrome.aNewPage();
  await page.open(SITE + file);
  const database = await page.waitFor("the database's address", 'KC_CONFIG.env === "staging" && KC_CONFIG.supabaseUrl');
  stagingRef(String(database)); // stops at any other address, the live one's too
  await page.write('#si-email', `${account}@kingdoms-call.test`);
  await page.write('#si-password', password);
  await page.press('#sec-auth .btn', 'Sign');
  return page;
}

/** Signs the Game Master in and opens the tries' game. */
async function theGmsGame(chrome: AChrome, password: string): Promise<APage> {
  const page = await signedIn(chrome, 'kingdoms-call-gm-portal.html', 'gm', password);
  await page.press('.game-card', THE_TRIES_GAME);
  return page;
}

/** Signs a player in, opens the tries' game, and waits for all of a turn's report: its realm, provinces and map. */
async function aPlayersReport(
  chrome: AChrome,
  [account, realm]: (typeof THE_PLAYERS)[number],
  turn: number,
  password: string,
): Promise<APage> {
  const page = await signedIn(chrome, 'kingdoms-call-player-portal.html', account, password);
  await page.waitFor('his other game', HOLDS, '#my-games-list .game-card', 'Staging test: Two Realms');
  await page.press('#my-games-list .game-card', THE_TRIES_GAME);
  await page.waitFor(
    `Turn ${String(turn)}'s report`,
    HOLDS,
    '#report-title',
    `${THE_TRIES_GAME} — Turn ${String(turn)}`,
  );
  await page.waitFor('his realm in the report', HOLDS, '#sec-report', realm);
  await page.waitFor('his provinces', "document.querySelector('#report-provinces').children.length > 0");
  await page.waitFor('the map', "document.querySelector('#report-map-svg').children.length > 0");
  return page;
}

export const THE_TRIES: readonly ATry[] = [
  {
    name: "Each page opens with no script error, and its footer names the pull request's commit",
    run: async (chrome, { sha }) => {
      for (const file of THE_PAGES) {
        const page = await chrome.aNewPage();
        await page.open(SITE + file);
        await page.waitFor(
          `the staging line naming ${sha.slice(0, 7)} on ${file}`,
          "document.getElementById('kc-staging-footer')?.textContent.includes(given[0])",
          sha.slice(0, 7),
        );
        noErrorOn(page, file);
      }
    },
  },
  {
    name: 'The Game Master signs in and starts a game (Turn 0)',
    run: async (chrome, { password }) => {
      const page = await theGmsGame(chrome, password);
      await page.press('button', 'Run Turn 0');
      await page.press('button', 'Generate World');
      await page.waitFor('Turn 0 complete', HOLDS, '#detail-msg', 'Turn 0 complete!');
      noErrorOn(page, "the GM's page");
    },
  },
  {
    name: "Each player signs in, reads the first turn's report and sends his orders",
    run: async (chrome, { password }) => {
      for (const player of THE_PLAYERS) {
        const page = await aPlayersReport(chrome, player, 1, password);
        await page.waitFor('his order form', "document.querySelector('#orders-form').children.length > 0");
        await page.press('#desk-right .desk-tabs button', 'Orders'); // the right-hand panel opens on the report
        await page.press('#orders-submit-wrap button', 'Submit Orders');
        // With a season left without an order the page asks first; he sends them as they are.
        const said = await page.waitFor(
          'his orders sent, or the question whether to send them unfinished',
          "document.querySelector('#orders-card').textContent.match(/Submit Anyway|Orders submitted/)?.[0]",
        );
        if (said === 'Submit Anyway') await page.press('#orders-submit-wrap button', 'Submit Anyway');
        await page.waitFor('his orders sent', HOLDS, '#orders-card', 'Orders submitted');
        noErrorOn(page, `${player[0]}'s page`);
      }
    },
  },
  {
    name: "The Game Master resolves the turn, every player's orders in",
    run: async (chrome, { password }) => {
      const page = await theGmsGame(chrome, password);
      await page.press('#detail-run-turn-btn', 'Resolve Turn');
      await page.waitFor('Turn 1 resolved', HOLDS, '#detail-msg', 'Turn 1 resolved!');
      if (await page.read(HOLDS, '#detail-msg .msg-error', ''))
        throw new Error(
          `the turn resolved with a warning: ${String(await page.read("document.querySelector('#detail-msg').innerText"))}`,
        );
      noErrorOn(page, "the GM's page");
    },
  },
  {
    name: "A player reads the next turn's report",
    run: async (chrome, { password }) => {
      const page = await aPlayersReport(chrome, THE_PLAYERS[0], 2, password);
      noErrorOn(page, "the player's page");
    },
  },
  {
    name: 'The Overlord signs in and sees the accounts and the games',
    run: async (chrome, { password }) => {
      const page = await signedIn(chrome, 'kingdoms-call-overlord.html', 'overlord', password);
      await page.waitFor('the test accounts', HOLDS, '#accounts', 'Test Player 1');
      await page.waitFor('the games', HOLDS, '#games', THE_TRIES_GAME);
      noErrorOn(page, "the Overlord's page");
    },
  },
];

/** Runs the tries in order. One that fails doesn't stop the next, so one run shows every problem. Answers a line a try,
 *  and how many failed. */
export async function runTheTries({
  chrome,
  told,
  tries = THE_TRIES,
  log = (line: string) => {
    console.log(line);
  },
}: {
  chrome: AChrome;
  told: WhatTheTriesAreTold;
  tries?: readonly ATry[];
  log?: (line: string) => unknown;
}): Promise<{ lines: string[]; failed: number }> {
  const lines: string[] = [];
  let failed = 0;
  for (const { name, run } of tries) {
    let line = `✅ ${name}.`;
    try {
      await run(chrome, told);
    } catch (e) {
      failed++;
      // GitHub hides the secret in its logs; it is taken out here too, as the run's summary is a page of its own.
      line = `❌ ${name}: ${messageOf(e).replaceAll(told.password, '(the password)')}`;
    }
    log(line);
    lines.push(line);
  }
  return { lines, failed };
}

async function main() {
  const env = process.env;
  const sha = env['PR_SHA'] ?? '';
  const password = env['STAGING_TEST_PASSWORD'] ?? '';
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error("the tries need PR_SHA, the commit's full hash");
  if (!password) throw new Error('The staging environment has no STAGING_TEST_PASSWORD secret, so no one can sign in.');
  const up = await waitForThePages({
    sha,
    fetchDeployed: async () => {
      const r = await fetch(`${SITE}staging.json?tries=${sha}-${String(Date.now())}`, { cache: 'no-store' });
      if (!r.ok) throw new Error(`the site answered ${String(r.status)}`);
      return deployedIn(await r.json());
    },
  });
  if (!up) throw new Error(`${SITE} doesn't name ${sha.slice(0, 7)} yet, so nothing was tried: run this job again`);
  const chrome = await chromeStarted(orWhenEmpty(env['CHROME'], 'google-chrome'));
  try {
    const { lines, failed } = await runTheTries({ chrome, told: { sha, password } });
    const summary = env['GITHUB_STEP_SUMMARY'];
    if (summary) appendFileSync(summary, `### The automatic tries on staging\n\n- ${lines.join('\n- ')}\n`);
    if (failed)
      throw new Error(`${String(failed)} of the ${String(lines.length)} tries failed: the lines above say which`);
  } finally {
    await chrome.close();
  }
}

if (import.meta.main)
  main().catch((e: unknown) => {
    console.error(`::error title=staging tries::${messageOf(e)}`);
    process.exitCode = 1;
  });
