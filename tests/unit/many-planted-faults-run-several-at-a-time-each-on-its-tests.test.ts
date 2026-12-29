// The runner of a row's planted faults (tools/proof/many-planted-faults-on-their-tests.ts, npm run proof:plants), on a
// made-up repository in a temporary folder whose `vitest` is a small Node script: it is red when the planted file holds
// RED, fails in a hook on HOOK, times out on SLOW, can't compile on BROKEN, never ends on HANG, and runs no test when its test file is missing.
// - each plant gets its verdict (red, GREEN, missing, broken, timed out), in the plants' order, from copies working
//   side by side; each plant's file is put back before the next plant in its copy, so a plant never sees another's
//   change; a run that never ends is stopped at the limit; the working tree is left as it was, and the copies removed;
// - a runner ended from outside, as Vitest's --bail ends a test's process, leaves no run of its tests behind: the
//   made-up run that never ends ends once its runner is gone (B-31's sweep; on Windows Node ends it with its parent);
// - a plant whose tests are browser specs: the copy's site built with the plant in it, then the specs run by Playwright
//   on that site (KC_SITE), each copy on a port of its own; a plant that stops the build is broken (B-31's sweep);
// - the plants file: shared tests, a plant's own tests winning, and every fault named (a plant mixing Vitest tests and
//   browser specs too);
// - a plant's text replaced at the occurrence named, and the verdict read from Vitest's JSON report (a time limit as
//   Vitest 5 writes it, its error's name first, reads timed out: B-31's sweep; a test file that failed to load, or in
//   a hook, with no failed test, reads broken, never red).
// Level 1 (unit): it runs the runner on a made-up repository and small scripts (vitest, playwright, the build); no real
// test runs. Static can't: it
// runs code and processes.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import {
  planted,
  playwrightVerdictOf,
  runThePlants,
  summaryOf,
  thePlantsIn,
  verdictOf,
  type APlant,
} from '../../tools/proof/many-planted-faults-on-their-tests.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'kc-proof-plants-test-')));
const repo = path.join(tmp, 'repo');
const runsLog = path.join(tmp, 'runs.log');
const browserLog = path.join(tmp, 'browser-runs.log');
const RULE = 'export const rule = 1;\nexport const other = 1;\n';
const before = process.env['KC_FAKE_VITEST_LOG'];
const beforeBrowser = process.env['KC_FAKE_PLAYWRIGHT_LOG'];
afterAll(() => {
  if (before === undefined) delete process.env['KC_FAKE_VITEST_LOG'];
  else process.env['KC_FAKE_VITEST_LOG'] = before;
  if (beforeBrowser === undefined) delete process.env['KC_FAKE_PLAYWRIGHT_LOG'];
  else process.env['KC_FAKE_PLAYWRIGHT_LOG'] = beforeBrowser;
  fs.rmSync(tmp, { recursive: true, force: true });
});
const write = (file: string, text: string) => {
  fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
  fs.writeFileSync(path.join(repo, file), text);
};

// The made-up `vitest run <files> --maxWorkers=N --reporter=json --outputFile.json=FILE`: a report in Vitest's shape.
const FAKE_VITEST = `#!/usr/bin/env node
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const out = args.find((a) => a.startsWith('--outputFile.json=')).slice('--outputFile.json='.length);
const files = args.filter((a) => a.startsWith('tests/') && fs.existsSync(a));
const src = fs.readFileSync('src/rule.js', 'utf8');
fs.appendFileSync(process.env.KC_FAKE_VITEST_LOG, process.cwd() + '\\n');
const report = (status, assertionResults, message) => ({ testResults: files.map((f) => ({
  name: path.join(process.cwd(), f), status, message, assertionResults })) });
const done = (r, code) => { fs.writeFileSync(out, JSON.stringify(r)); process.exit(code); };
const one = (status, failureMessages) => [{ fullName: 'the rule holds', status, failureMessages }];
// A run that never ends while its runner lives: once the runner is gone (ended from outside, as Vitest's --bail ends a
// test's process), it ends too, so no test run leaves one behind. Its runner's id: its parent's when it started.
const runner = process.ppid;
const runnerGone = () => { try { process.kill(runner, 0); return process.ppid !== runner; } catch { return true; } };
if (src.includes('HANG')) {
  fs.writeFileSync(process.env.KC_FAKE_VITEST_LOG + '.hang', String(process.pid));
  setInterval(() => { if (runnerGone()) process.exit(1); }, 200);
}
else if (!files.length) done({ testResults: [] }, 1);
else if (src.includes('BROKEN')) done(report('failed', [], 'Transform failed with 1 error:\\nsrc/rule.js:1:5: ERROR'), 1);
else if (src.includes('HOOK')) {
  // As Vitest reports a hook inside a describe: no message in the JSON; its words only from the default reporter.
  if (args.includes('--reporter=default')) console.log('Error: Hook timed out in 45000ms.');
  done(report('failed', one('skipped', []), ''), 1);
}
else if (src.includes('SLOW')) done(report('failed', one('failed', ['TestTimeoutError: Test timed out in 5000ms.\\nIf this is'])), 1);
else if (src.includes('RED')) done(report('failed', one('failed', ['AssertionError: expected 2 to be 1'])), 1);
else done(report('passed', one('passed', [])), 0);
`;

// The made-up build (`npm run build`): the site is src/ copied, and a source holding NOBUILD stops it.
const FAKE_BUILD = `const fs = require('fs');
const src = fs.readFileSync('src/rule.js', 'utf8');
if (src.includes('NOBUILD')) { console.error('the build failed'); process.exit(1); }
fs.mkdirSync('site', { recursive: true });
fs.writeFileSync('site/rule.js', src);
`;

// The made-up `playwright test <specs> --workers=N --reporter=json`, its report in PLAYWRIGHT_JSON_OUTPUT_NAME: it reads
// the site in KC_SITE, and writes down where it ran, the port it was given and the site it read.
const FAKE_PLAYWRIGHT = `#!/usr/bin/env node
const fs = require('fs'), path = require('path');
const specs = process.argv.slice(2).filter((a) => a.startsWith('tests/') && fs.existsSync(a));
const site = process.env.KC_SITE;
fs.appendFileSync(process.env.KC_FAKE_PLAYWRIGHT_LOG, [process.cwd(), process.env.KC_PORT, site].join(' ') + '\\n');
const page = fs.readFileSync(path.join(site, 'rule.js'), 'utf8');
const status = page.includes('RED') ? 'failed' : page.includes('SLOW') ? 'timedOut' : 'passed';
const error = status === 'failed' ? { message: 'Error: expect(locator).toHaveText(expected) failed' } : undefined;
const suites = specs.map((s) => ({ title: s, specs: [{ title: 'the page shows the rule',
  tests: [{ results: [{ status, error }] }] }] }));
fs.writeFileSync(process.env.PLAYWRIGHT_JSON_OUTPUT_NAME, JSON.stringify({ suites, errors: [] }));
process.exit(status === 'passed' ? 0 : 1);
`;

beforeAll(() => {
  write('src/rule.js', RULE);
  write('tests/rule.test.ts', '// the made-up test\n');
  write('tests/browser/rule.spec.ts', '// the made-up browser spec\n');
  write('scripts/build.js', FAKE_BUILD);
  write('package.json', JSON.stringify({ private: true, scripts: { build: 'node scripts/build.js' } }));
  write('.gitignore', 'node_modules/\nsite/\n');
  write(
    'node_modules/@playwright/test/package.json',
    JSON.stringify({ name: '@playwright/test', bin: { playwright: 'cli.cjs' } }),
  );
  write('node_modules/@playwright/test/cli.cjs', FAKE_PLAYWRIGHT);
  // A package, as npm installs one: the runner starts its program as Node running the file its package.json names.
  write('node_modules/vitest/package.json', JSON.stringify({ name: 'vitest', bin: { vitest: 'vitest.cjs' } }));
  write('node_modules/vitest/vitest.cjs', FAKE_VITEST);
  execFileSync('git', ['init', '-q', repo]);
  process.env['KC_FAKE_VITEST_LOG'] = runsLog;
  process.env['KC_FAKE_PLAYWRIGHT_LOG'] = browserLog;
});

const plant = (name: string, old: string, replacement: string, extra: Partial<APlant> = {}): APlant => ({
  name,
  file: 'src/rule.js',
  old,
  new: replacement,
  occurrence: 0,
  tests: ['tests/rule.test.ts'],
  ...extra,
});

describe('the runner', () => {
  test(
    'gives each plant its verdict from copies side by side, each plant on its own, a run that never ends stopped, and the tree left as it was',
    timeLimitForTheWork({ toolRuns: 1 }),
    async () => {
      const plants = [
        plant('a guarded line', 'rule = 1', 'rule = 1 /* RED */'),
        plant('an unguarded line', 'other = 1', 'other = 2'),
        plant('a text not there', 'nowhere', 'x'),
        plant('the second occurrence', '= 1', '= 1 /* RED */', { occurrence: 1 }),
        plant('a third occurrence', '= 1', '= 2', { occurrence: 2 }),
        plant('a file not there', 'rule', 'x', { file: 'src/gone.js' }),
        plant('a plant that breaks the file', 'rule = 1', 'rule = BROKEN'),
        plant('only a time limit failed', 'rule = 1', 'rule = SLOW'),
        plant('a run that never ends', 'rule = 1', 'rule = HANG'),
        plant('the tests named are not there', 'rule = 1', 'rule = 2', { tests: ['tests/nothing.test.ts'] }),
        plant('another unguarded line', 'rule = 1', 'rule = 3'),
        plant('a hook that fails', 'rule = 1', 'rule = HOOK'),
      ];
      const here = path.join(tmp, 'results');
      const heard: string[] = [];
      const { results, copies } = await runThePlants({
        repo,
        plants,
        here,
        jobs: 2,
        limitS: 5,
        onResult: (r) => heard.push(r.name),
      });
      expect(results.map((r) => [r.name, r.verdict])).toEqual([
        ['a guarded line', 'red'],
        ['an unguarded line', 'GREEN'],
        ['a text not there', 'missing'],
        ['the second occurrence', 'red'],
        ['a third occurrence', 'missing'],
        ['a file not there', 'missing'],
        ['a plant that breaks the file', 'broken'],
        ['only a time limit failed', 'timed out'],
        ['a run that never ends', 'timed out'],
        ['the tests named are not there', 'broken'],
        ['another unguarded line', 'GREEN'],
        ['a hook that fails', 'broken'],
      ]);
      expect(fs.readFileSync(path.join(here, '012-a-hook-that-fails.log'), 'utf8')).toContain('Hook timed out');
      expect(results[0]?.red).toEqual(['the rule holds']);
      expect(results[8]?.note).toBe('stopped at the limit');
      expect(results[9]?.note).toMatch(/^no test ran/);
      expect([...heard].sort()).toEqual(plants.map((p) => p.name).sort());
      // two copies did the work, side by side; both are gone, and the working tree is as it was
      const cwds = new Set(fs.readFileSync(runsLog, 'utf8').trim().split('\n'));
      expect(copies).toHaveLength(2);
      // (by folder name: the system's temporary folder can be reached by two paths, /var and /private/var on macOS)
      expect([...cwds].map((c) => path.basename(c)).sort()).toEqual(copies.map((c) => path.basename(c)).sort());
      for (const copy of copies) expect(fs.existsSync(copy)).toBe(false);
      expect(fs.readFileSync(path.join(repo, 'src/rule.js'), 'utf8')).toBe(RULE);
      expect(fs.readdirSync(here).filter((f) => f.endsWith('.log'))).toHaveLength(9);
      expect(summaryOf(results).split('\n')[0]).toBe('red 2 of 12');
    },
  );
});

describe('a plant whose tests are browser specs', () => {
  test(
    "builds the copy's site with the plant in it and runs the specs on it, each copy on a port of its own",
    timeLimitForTheWork({ toolRuns: 1 }),
    async () => {
      const spec = { tests: ['tests/browser/rule.spec.ts'] };
      const plants = [
        plant('a line the page shows', 'rule = 1', 'rule = 1 /* RED */', spec),
        plant('a line no spec reads', 'other = 1', 'other = 2', spec),
        plant('a plant that stops the build', 'rule = 1', 'rule = NOBUILD', spec),
        plant('only a time limit failed in the browser', 'rule = 1', 'rule = SLOW', spec),
      ];
      const { results, copies } = await runThePlants({ repo, plants, here: path.join(tmp, 'browser'), jobs: 2 });
      expect(results.map((r) => [r.name, r.verdict])).toEqual([
        ['a line the page shows', 'red'],
        ['a line no spec reads', 'GREEN'],
        ['a plant that stops the build', 'broken'],
        ['only a time limit failed in the browser', 'timed out'],
      ]);
      expect(results[0]?.red).toEqual(['tests/browser/rule.spec.ts › the page shows the rule']);
      expect(results[2]?.note).toMatch(/^the site didn't build/);
      // each run read its own copy's site, built after the plant, on its copy's port
      const runs = fs
        .readFileSync(browserLog, 'utf8')
        .trim()
        .split('\n')
        .map((l) => l.split(' '));
      expect(runs).toHaveLength(3);
      for (const [cwd = '', , site = ''] of runs) expect(path.basename(path.dirname(site))).toBe(path.basename(cwd));
      const portOf = new Map(runs.map(([cwd = '', port = '']) => [path.basename(cwd), port]));
      expect(new Set(portOf.values()).size).toBe(portOf.size);
      expect(copies.map((c) => path.basename(c))).toEqual(expect.arrayContaining([...portOf.keys()]));
      expect(fs.readFileSync(path.join(repo, 'src/rule.js'), 'utf8')).toBe(RULE);
    },
  );

  test('the verdict from Playwright: broken when the specs did not run or nothing reports', () => {
    const report = (errors: string[]) => JSON.stringify({ suites: [], errors: errors.map((message) => ({ message })) });
    expect(playwrightVerdictOf(report(['Error: No tests found']), 1, false).verdict).toBe('broken');
    expect(playwrightVerdictOf(report([]), 1, false).note).toMatch(/^no test ran/);
    expect(playwrightVerdictOf(null, 1, false).verdict).toBe('broken');
    expect(playwrightVerdictOf(null, 1, true).verdict).toBe('timed out');
  });
});

describe('a runner stopped from outside', () => {
  // Vitest's --bail (the mutant scorer's tests stage) ends the test's process while its runner waits on a run that never
  // ends: the made-up vitest it started must not be left running (B-31's sweep). The runner runs in a process of its
  // own, its copies in a temporary folder of the test's, and that process is ended at once, as Vitest ends it.
  const alive = (pid: number) => {
    try {
      process.kill(pid, 0);
      return true;
    } catch {
      return false;
    }
  };
  const until = async (ok: () => boolean, ms: number) => {
    const end = performance.now() + ms;
    while (!ok() && performance.now() < end) await new Promise((resolve) => setTimeout(resolve, 100));
    return ok();
  };

  test('leaves no run of its tests behind', timeLimitForTheWork({ toolRuns: 1 }), async () => {
    const own = path.join(tmp, 'stopped-from-outside');
    fs.mkdirSync(own, { recursive: true });
    const log = path.join(own, 'runs.log');
    const runner = path.join(own, 'runner.mts');
    const tools = path.resolve(import.meta.dirname, '../../tools/proof/many-planted-faults-on-their-tests.ts');
    fs.writeFileSync(
      runner,
      `import { runThePlants } from ${JSON.stringify(pathToFileURL(tools).href)};
await runThePlants({ repo: ${JSON.stringify(repo)}, here: ${JSON.stringify(path.join(own, 'results'))}, jobs: 1,
  limitS: 600, plants: [${JSON.stringify(plant('a run that never ends', 'rule = 1', 'rule = HANG'))}] });\n`,
    );
    const child = spawn(process.execPath, ['--import', 'tsx', runner], {
      cwd: path.resolve(import.meta.dirname, '../..'),
      env: { ...process.env, KC_FAKE_VITEST_LOG: log, TMPDIR: own, TEMP: own, TMP: own },
      stdio: ['ignore', fs.openSync(path.join(own, 'runner.log'), 'w'), fs.openSync(path.join(own, 'runner.log'), 'a')],
    });
    const said = () => fs.readFileSync(path.join(own, 'runner.log'), 'utf8');
    let hung = 0;
    try {
      expect(await until(() => fs.existsSync(`${log}.hang`), 15_000), said()).toBe(true);
      hung = Number(fs.readFileSync(`${log}.hang`, 'utf8'));
      expect(alive(hung)).toBe(true);
      child.kill('SIGKILL');
      expect(await until(() => !alive(hung), 3_000)).toBe(true);
    } finally {
      child.kill('SIGKILL');
      if (hung && alive(hung)) process.kill(hung, 'SIGKILL');
    }
  });
});

describe('the plants file', () => {
  test('takes shared tests, a plant’s own winning, and the first occurrence unless named', () => {
    const text = JSON.stringify({
      tests: ['tests/a.test.ts'],
      plants: [
        { name: 'one', file: 'src/a.ts', old: 'x', new: 'y' },
        { name: 'two', file: 'src/a.ts', old: 'x', new: 'z', occurrence: 2, tests: ['tests/b.test.ts'] },
      ],
    });
    expect(thePlantsIn(text)).toEqual([
      { name: 'one', file: 'src/a.ts', old: 'x', new: 'y', occurrence: 0, tests: ['tests/a.test.ts'] },
      { name: 'two', file: 'src/a.ts', old: 'x', new: 'z', occurrence: 2, tests: ['tests/b.test.ts'] },
    ]);
  });

  test('names a plant that mixes Vitest tests and browser specs', () => {
    const mixed = [
      { name: 'p', file: 'src/a.js', old: 'a', new: 'b', tests: ['tests/a.test.ts', 'tests/browser/a.spec.ts'] },
    ];
    expect(() => thePlantsIn(JSON.stringify(mixed))).toThrow(/p: it mixes Vitest tests and browser specs/);
  });

  test('names every fault: no tests, a name twice, a file outside the repository, a plant that changes nothing', () => {
    const text = JSON.stringify([
      { name: 'one', file: 'src/a.ts', old: 'x', new: 'y' },
      { name: 'one', file: '../a.ts', old: 'x', new: 'x', tests: ['tests/a.test.ts'] },
    ]);
    expect(() => thePlantsIn(text)).toThrow(
      /one: no tests named[\s\S]*one: named twice[\s\S]*isn't inside the repository[\s\S]*its new text is its old text/,
    );
    expect(() => thePlantsIn('[]')).toThrow(/no plants/);
  });

  test('replaces the occurrence named, or none when the text is not there that many times', () => {
    expect(planted('a b a b a', 'a', 'X', 0)).toBe('X b a b a');
    expect(planted('a b a b a', 'a', 'X', 2)).toBe('a b a b X');
    expect(planted('a b a b a', 'a', 'X', 3)).toBeNull();
    expect(planted('a b', 'c', 'X', 0)).toBeNull();
  });
});

describe('the verdict from a run', () => {
  const file = (status: string, assertions: { status: string; failureMessages?: string[] }[], message?: string) =>
    JSON.stringify({
      testResults: [
        {
          name: '/copy/tests/a.test.ts',
          status,
          ...(message == null ? {} : { message }),
          assertionResults: assertions.map((a, i) => ({ fullName: `case ${String(i)}`, ...a })),
        },
      ],
    });
  test('red on a failed assertion, a time limit beside it noted; timed out when only limits failed', () => {
    const mixed = file('failed', [
      { status: 'failed', failureMessages: ['AssertionError: expected 1 to be 2'] },
      { status: 'failed', failureMessages: ['Error: Test timed out in 5000ms.'] },
    ]);
    expect(verdictOf(mixed, 1, false, '/copy')).toEqual({ verdict: 'red', red: ['case 0'], note: '1 timed out too' });
    const limits = file('failed', [{ status: 'failed', failureMessages: ['Error: Hook timed out in 10000ms.'] }]);
    expect(verdictOf(limits, 1, false, '/copy').verdict).toBe('timed out');
  });

  test("a time limit as Vitest writes it (its error's name first) reads timed out, never red", () => {
    // Vitest 5 names the error TestTimeoutError or HookTimeoutError, at the start of the failure message.
    const test = file('failed', [
      { status: 'failed', failureMessages: ['TestTimeoutError: Test timed out in 5000ms.'] },
    ]);
    expect(verdictOf(test, 1, false, '/copy')).toEqual({ verdict: 'timed out', red: [], note: 'case 0' });
    const hook = file('failed', [], 'HookTimeoutError: Hook timed out in 10000ms.');
    expect(verdictOf(hook, 1, false, '/copy').verdict).toBe('timed out');
  });

  test('broken, never red, when a test file fails with no failed test: at load, in a hook, or because it does not compile', () => {
    expect(verdictOf(file('failed', [], 'Error: the rule threw at load'), 1, false, '/copy')).toEqual({
      verdict: 'broken',
      red: [],
      note: 'tests/a.test.ts: Error: the rule threw at load',
    });
    // a hook's failure leaves the file's tests skipped, and one in a describe's hook gives the file no message
    const inAHook = [{ status: 'skipped' }, { status: 'passed' }];
    expect(verdictOf(file('failed', inAHook, "EPERM: can't copy src/"), 1, false, '/copy').verdict).toBe('broken');
    expect(verdictOf(file('failed', inAHook, ''), 1, false, '/copy')).toEqual({
      verdict: 'broken',
      red: [],
      note: 'tests/a.test.ts: failed outside its tests, see its log',
    });
    expect(verdictOf(file('failed', [], 'SyntaxError: Unexpected token'), 1, false, '/copy').verdict).toBe('broken');
  });

  test('red when a test failed in one file though another failed to run, which the note says', () => {
    const both = JSON.stringify({
      testResults: [
        {
          name: '/copy/tests/a.test.ts',
          status: 'failed',
          assertionResults: [{ fullName: 'the rule holds', status: 'failed', failureMessages: ['AssertionError: no'] }],
        },
        { name: '/copy/tests/b.test.ts', status: 'failed', message: 'Error: at load', assertionResults: [] },
      ],
    });
    expect(verdictOf(both, 1, false, '/copy')).toEqual({
      verdict: 'red',
      red: ['the rule holds'],
      note: "1 test file didn't run: tests/b.test.ts: Error: at load",
    });
  });

  test('broken when nothing reports, or the run fails with every test passing', () => {
    expect(verdictOf(null, 1, false, '/copy').verdict).toBe('broken');
    expect(verdictOf('not json', 1, false, '/copy').verdict).toBe('broken');
    expect(verdictOf(file('passed', [{ status: 'passed' }]), 1, false, '/copy')).toEqual({
      verdict: 'broken',
      red: [],
      note: 'exit 1 with every test passing: see its log',
    });
  });

  test('GREEN when every test passed; timed out when the runner stopped it', () => {
    expect(verdictOf(file('passed', [{ status: 'passed' }]), 0, false, '/copy').verdict).toBe('GREEN');
    expect(verdictOf(null, 1, true, '/copy')).toEqual({ verdict: 'timed out', red: [], note: 'stopped at the limit' });
  });
});
