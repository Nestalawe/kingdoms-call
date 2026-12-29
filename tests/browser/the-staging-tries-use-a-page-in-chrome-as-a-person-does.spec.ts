// The hands of staging's automatic tries (.github/scripts/a-page-in-chrome.ts), which use the staging site in Chrome with
// nothing installed from npm. On a small made-up page: it writes in a field, presses the button on show that holds the
// words (never a hidden or a greyed one), says yes to the page's question, waits for what comes later, keeps the page's
// script errors, and gives each page a sign-in of its own. And it can fail: what never shows stops the step, naming it
// and what the page shows instead; the tries' report then has the failed try, the tries after it, and no password.
// Level 4 (Chromium): the code under test is what drives a real browser; a stand-in for the browser would test itself.
import net from 'node:net';
import { chromium, expect, test } from '@playwright/test';

const PAGE = `<!doctype html><title>made up</title>
<input id="name"><button hidden onclick="say('the hidden one')">Send it</button>
<button disabled onclick="say('the greyed one')">Send it</button>
<button onclick="if (confirm('Send?')) setTimeout(() => say('sent for ' + document.getElementById('name').value), 300)">Send it now</button>
<button onclick="throw new Error('a made-up fault')">Break</button><p id="said">nothing yet</p>
<script>function say(words) { document.getElementById('said').textContent = words; }</script>`;

// Loaded as Node loads them in the workflow: ES modules, which Playwright's own loader would make CommonJS.
const theHands = () => import('../../.github/scripts/a-page-in-chrome.ts');
const theTries = () => import('../../.github/scripts/staging-tries.ts');

/** A port nothing is on. */
const aFreePort = () =>
  new Promise<number>((resolve, reject) => {
    const server = net.createServer();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      server.close(() => {
        resolve(typeof address === 'object' && address ? address.port : 0);
      });
    });
  });

test("the staging tries' hands use a page as a person does, and say what a page never showed", async ({ baseURL }) => {
  const { chromeAt } = await theHands();
  const { runTheTries } = await theTries();
  // Playwright starts its own Chromium, as for every spec, listening on a port too; the hands connect to it there.
  const port = await aFreePort();
  const browser = await chromium.launch({ args: [`--remote-debugging-port=${String(port)}`] });
  try {
    const version: unknown = await (await fetch(`http://127.0.0.1:${String(port)}/json/version`)).json();
    const chrome = await chromeAt(String(Reflect.get(Object(version), 'webSocketDebuggerUrl')), 5000);
    const made = await chrome.aNewPage();
    await made.open(`data:text/html,${encodeURIComponent(PAGE)}`);
    // As wide as a computer's screen: on a phone's, the player's page puts the orders behind a tab.
    expect(await made.read('innerWidth')).toBe(1400);
    await made.write('#name', 'Testmark');
    await made.press('button', 'Send it');
    await made.waitFor('the words sent', "document.getElementById('said').textContent === 'sent for Testmark'");
    expect(made.errors).toEqual([]);
    // Words given beside the code reach it as they are, whatever they hold.
    const awkward = `"'\`</script>\\\u2028\${1}`;
    expect(await made.read('given[0] + given[1]', awkward, '!')).toBe(`${awkward}!`);
    await made.press('button', 'Break');
    await expect.poll(() => made.errors.join()).toContain('a made-up fault');

    // What one page keeps, another doesn't see: each account's sign-in is its own.
    const one = await chrome.aNewPage();
    await one.open(`${String(baseURL)}/index.html`);
    await one.read("localStorage.setItem('kept', 'yes')");
    const other = await chrome.aNewPage();
    await other.open(`${String(baseURL)}/index.html`);
    expect([await one.read("localStorage.getItem('kept')"), await other.read("localStorage.getItem('kept')")]).toEqual([
      'yes',
      null,
    ]);

    const { lines, failed } = await runTheTries({
      chrome,
      told: { sha: '0'.repeat(40), password: 'a-made-up-password' },
      log: () => undefined,
      tries: [
        {
          name: 'A try that fails',
          run: async (_, { password }) => {
            await made.waitFor(`the crown (${password})`, "document.getElementById('crown')");
          },
        },
        { name: 'The try after it', run: () => Promise.resolve() },
      ],
    });
    expect(failed).toBe(1);
    expect(lines[0]).toMatch(
      /^❌ A try that fails: the page never showed the crown \(\(the password\)\)\. It shows: .*sent for Testmark/,
    );
    expect(lines[1]).toBe('✅ The try after it.');
  } finally {
    await browser.close();
  }
});
