// The automatic tries of a pull request on the staging site, run by .github/workflows/staging.yml once the site is up:
//   node .github/scripts/staging-tries.ts
// They use the site in Chrome as people do, signed in as staging's test accounts, so that a maintainer's list on a
// pull request holds only what a person must judge:
//   1. each page opens with no script error, and its footer names the pull request's commit
//   2. the Game Master signs in, starts the tries' own game (Turn 0) and resolves its first turn
//   3. a player signs in, sees his games and reads that turn's report
//   4. the Overlord signs in and sees the accounts and the games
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

/** The game the tries play, as the seed names it, and the realm of the player who reads its report. */
const THE_TRIES_GAME = 'Staging test: The Automatic Tries';
const THE_PLAYERS_REALM = 'Testmark';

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
  await page.press('#sec-auth button', 'Sign');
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
    name: 'The Game Master signs in, starts a game (Turn 0) and resolves its first turn',
    run: async (chrome, { password }) => {
      const page = await signedIn(chrome, 'kingdoms-call-gm-portal.html', 'gm', password);
      await page.press('.game-card', THE_TRIES_GAME);
      await page.press('button', 'Run Turn 0');
      await page.press('button', 'Generate World');
      await page.waitFor('Turn 0 complete', HOLDS, '#detail-msg', 'Turn 0 complete!');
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
    name: "A player signs in, sees his games and reads the turn's report",
    run: async (chrome, { password }) => {
      const page = await signedIn(chrome, 'kingdoms-call-player-portal.html', 'player1', password);
      await page.waitFor('his other game', HOLDS, '#my-games-list .game-card', 'Staging test: Two Realms');
      await page.press('#my-games-list .game-card', THE_TRIES_GAME);
      await page.waitFor("Turn 2's report", HOLDS, '#report-title', `${THE_TRIES_GAME} — Turn 2`);
      await page.waitFor('his realm in the report', HOLDS, '#sec-report', THE_PLAYERS_REALM);
      await page.waitFor('his provinces', "document.querySelector('#report-provinces').children.length > 0");
      await page.waitFor('the map', "document.querySelector('#report-map-svg').children.length > 0");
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
