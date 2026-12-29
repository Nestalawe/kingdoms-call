// A page of the staging site opened in Chrome and used as a person uses it, for staging-tries.ts. It talks to Chrome by
// Chrome's own protocol (https://chromedevtools.github.io/devtools-protocol/) over Node's WebSocket.
//
// Why not Playwright, which the browser specs use: a job that reads a secret runs no npm
// (tests/static/harness.test.ts), so nothing installed from npm is there when the tries hold the test accounts'
// password. GitHub's runners come with Chrome. This holds only what the tries need: open a page, wait until it shows
// something, write in a field, press a button, say yes to a question, and keep the page's errors.
//
// Plain Node runs it, with nothing installed: erasable TypeScript only, and only node: imports and its neighbours.
// tests/browser/the-staging-tries-use-a-page-in-chrome-as-a-person-does.spec.ts tries it on a small page.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fieldOf, messageOf } from './staging.ts';

/** How long a page has to show what a step waits for, and Chrome to start or answer. */
const WAIT_MS = 60_000;
/** How often a step looks again. */
const LOOK_EVERY_MS = 200;
/** Each page's size, a computer's screen: a new window is 800 wide, and there the pages take their phone's layout. */
const A_COMPUTERS_SCREEN = { width: 1400, height: 900, deviceScaleFactor: 1, mobile: false };

const after = (ms: number) =>
  new Promise<void>((r) => {
    setTimeout(r, ms);
  });

/** A page open in Chrome, in a window of its own: no other page's sign-in reaches it. */
export interface APage {
  /** Opens an address and waits until the page has loaded. */
  open(url: string): Promise<void>;
  /** The value of a JavaScript expression in the page. Words it needs go beside it, never into it: `given[0]` on. */
  read(expression: string, ...given: string[]): Promise<unknown>;
  /** Waits until the expression is truthy, and answers its value; `what` names it when it never is. */
  waitFor(what: string, expression: string, ...given: string[]): Promise<unknown>;
  /** Writes in the field, as typed. The words are never logged. */
  write(selector: string, words: string): Promise<void>;
  /** Presses the first thing on show that matches the selector and holds the words. */
  press(selector: string, words: string): Promise<void>;
  /** The script errors the page has thrown so far. */
  readonly errors: readonly string[];
}

/** Chrome, running with no window on the screen. */
export interface AChrome {
  aNewPage: () => Promise<APage>;
  close: () => Promise<void>;
}

/** Waits until `look` answers something, looking again every LOOK_EVERY_MS; stops with `why` after `waitMs`. */
async function until<T>(look: () => Promise<T | undefined>, waitMs: number, why: () => Promise<string>): Promise<T> {
  const giveUpAt = Date.now() + waitMs;
  for (;;) {
    const seen = await look();
    if (seen !== undefined) return seen;
    if (Date.now() >= giveUpAt) throw new Error(await why());
    await after(LOOK_EVERY_MS);
  }
}

/** The protocol's connection: `ask` sends a command and answers its result; `heard` is told every event. */
async function aConnectionTo(address: string, heard: (session: unknown, method: unknown, params: unknown) => void) {
  const socket = new WebSocket(address);
  await new Promise<void>((resolve, reject) => {
    socket.addEventListener('open', () => {
      resolve();
    });
    socket.addEventListener('error', () => {
      reject(new Error("Chrome's connection didn't open"));
    });
  });
  let last = 0;
  const waiting = new Map<unknown, { resolve: (result: unknown) => void; reject: (e: Error) => void }>();
  socket.addEventListener('message', (e) => {
    const said: unknown = JSON.parse(String(e.data));
    const id = fieldOf(said, 'id');
    if (id === undefined) {
      heard(fieldOf(said, 'sessionId'), fieldOf(said, 'method'), fieldOf(said, 'params'));
      return;
    }
    const asked = waiting.get(id);
    waiting.delete(id);
    const error = fieldOf(said, 'error');
    if (error === undefined) asked?.resolve(fieldOf(said, 'result'));
    else asked?.reject(new Error(String(fieldOf(error, 'message'))));
  });
  socket.addEventListener('close', () => {
    for (const asked of waiting.values()) asked.reject(new Error('Chrome closed'));
    waiting.clear();
  });
  return {
    ask: (method: string, params: object = {}, session?: string) =>
      new Promise<unknown>((resolve, reject) => {
        const id = ++last;
        waiting.set(id, { resolve, reject });
        socket.send(JSON.stringify({ id, method, params, ...(session === undefined ? {} : { sessionId: session }) }));
      }),
    hangUp: () => {
      socket.close();
    },
  };
}

/** Starts Chrome (`program`) and connects to it. `close` stops it and removes its profile. */
export async function chromeStarted(program: string): Promise<AChrome> {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-staging-tries-'));
  const chrome = spawn(
    program,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--no-default-browser-check',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );
  let couldNotStart: string | undefined;
  chrome.on('error', (e) => {
    couldNotStart = e.message;
  });
  const ended = new Promise<void>((resolve) => {
    chrome.on('exit', () => {
      resolve();
    });
    chrome.on('error', () => {
      resolve();
    });
  });
  const stopChrome = async () => {
    chrome.kill();
    await ended;
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  };

  try {
    // Chrome writes the port it took, and its connection's path, into its profile.
    const address = await until(
      () => {
        if (couldNotStart !== undefined) throw new Error(`Chrome didn't start: ${couldNotStart}`);
        const file = path.join(profile, 'DevToolsActivePort');
        const [port, where] = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n') : [];
        return Promise.resolve(port && where ? `ws://127.0.0.1:${port}${where}` : undefined);
      },
      WAIT_MS,
      () => Promise.resolve(`Chrome (${program}) didn't start in ${String(WAIT_MS / 1000)} s`),
    );
    const { aNewPage, close } = await chromeAt(address);
    return {
      aNewPage,
      close: async () => {
        await close();
        await stopChrome();
      },
    };
  } catch (e) {
    await stopChrome();
    throw e;
  }
}

/** Connects to a Chrome already running, at its connection's address (ws://…). `waitMs`: how long each wait lasts.
 *  `close` ends the connection and leaves Chrome running. */
export async function chromeAt(address: string, waitMs = WAIT_MS): Promise<AChrome> {
  // What each page hears of its own session.
  const listeners = new Map<unknown, (method: unknown, params: unknown) => void>();
  const { ask, hangUp } = await aConnectionTo(address, (session, method, params) =>
    listeners.get(session)?.(method, params),
  );

  const aNewPage = async (): Promise<APage> => {
    const context = fieldOf(await ask('Target.createBrowserContext'), 'browserContextId');
    const target = fieldOf(
      await ask('Target.createTarget', { url: 'about:blank', browserContextId: context }),
      'targetId',
    );
    const session = String(
      fieldOf(await ask('Target.attachToTarget', { targetId: target, flatten: true }), 'sessionId'),
    );
    const errors: string[] = [];
    listeners.set(session, (method, params) => {
      if (method === 'Runtime.exceptionThrown') {
        const details = fieldOf(params, 'exceptionDetails');
        const thrown = fieldOf(fieldOf(details, 'exception'), 'description');
        errors.push(String(thrown ?? fieldOf(details, 'text')));
      }
      // A question the page asks (confirm), or a notice (alert): yes. A connection lost here shows in the next step.
      if (method === 'Page.javascriptDialogOpening')
        ask('Page.handleJavaScriptDialog', { accept: true }, session).catch(() => undefined);
    });
    await ask('Page.enable', {}, session);
    await ask('Runtime.enable', {}, session);
    await ask('Emulation.setDeviceMetricsOverride', A_COMPUTERS_SCREEN, session);

    const read = async (expression: string, ...given: string[]): Promise<unknown> => {
      const page = fieldOf(await ask('Runtime.evaluate', { expression: 'globalThis' }, session), 'result');
      const answer = await ask(
        'Runtime.callFunctionOn',
        {
          objectId: fieldOf(page, 'objectId'),
          functionDeclaration: `function (...given) { return (${expression}); }`,
          arguments: given.map((value) => ({ value })),
          awaitPromise: true,
          returnByValue: true,
          userGesture: true,
        },
        session,
      );
      const thrown = fieldOf(answer, 'exceptionDetails');
      if (thrown !== undefined)
        throw new Error(String(fieldOf(fieldOf(thrown, 'exception'), 'description') ?? fieldOf(thrown, 'text')));
      return fieldOf(fieldOf(answer, 'result'), 'value');
    };
    const waitFor = async (what: string, expression: string, ...given: string[]): Promise<unknown> => {
      let lastError = '';
      return until(
        async () => {
          try {
            const seen = await read(expression, ...given);
            if (seen) return seen;
          } catch (e) {
            // the page is loading, or doesn't hold it yet
            lastError = ` (${messageOf(e).split('\n')[0] ?? ''})`;
          }
          return undefined;
        },
        waitMs,
        async () => {
          const shown = await read('document.body.innerText').catch(() => 'nothing that can be read');
          const words = String(shown).replace(/\s+/g, ' ').trim().slice(0, 600);
          return `the page never showed ${what}${lastError}. It shows: ${words}`;
        },
      );
    };
    return {
      errors,
      read,
      waitFor,
      open: async (url) => {
        const failed = fieldOf(await ask('Page.navigate', { url }, session), 'errorText');
        if (typeof failed === 'string') throw new Error(`${url} didn't open: ${failed}`);
        await waitFor(`${url} loaded`, `document.readyState === 'complete' && location.href !== 'about:blank'`);
      },
      write: async (selector, words) => {
        await waitFor(
          `the field ${selector}`,
          '(() => { const f = document.querySelector(given[0]); if (!f?.checkVisibility()) return false; f.focus(); f.select(); return document.activeElement === f; })()',
          selector,
        );
        await ask('Input.insertText', { text: words }, session);
      },
      press: async (selector, words) => {
        await waitFor(
          `"${words}" to press (${selector})`,
          '(() => { const b = [...document.querySelectorAll(given[0])].find((x) => x.checkVisibility() && !x.disabled && x.textContent.includes(given[1])); if (!b) return false; setTimeout(() => b.click(), 0); return true; })()',
          selector,
          words,
        );
      },
    };
  };
  return {
    aNewPage,
    close: () => {
      hangUp();
      return Promise.resolve();
    },
  };
}
