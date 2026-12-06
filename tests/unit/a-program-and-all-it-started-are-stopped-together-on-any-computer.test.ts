// A program started by startStoppable is stopped by stopWithAllItStarted together with every program it started, on
// the computer the test runs on: macOS and Linux by its process group, Windows by taskkill and, once the program has
// ended, by what Windows records as each leftover's parent (tools/starting-a-program/stopping-a-program-and-all-it-
// started.ts). The mutant scorer and the planted-faults runner stop their stages this way.
// - A program still running: it and the program it started are stopped.
// - A program that has ended: what it left running is stopped.
// - A program it didn't start is left alone.
// Level 1 (unit): it starts real Node programs, which a static test can't; each is a few lines of Node, no game.
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, expect, test } from 'vitest';
import {
  startStoppable,
  stopWithAllItStarted,
} from '../../tools/starting-a-program/stopping-a-program-and-all-it-started.ts';

const tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'kc-stop-test-')));
const strays: number[] = [];
afterAll(() => {
  for (const pid of strays) {
    try {
      process.kill(pid, 'SIGKILL');
    } catch {
      // gone
    }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
});

/** Node code that starts a Node program that never ends, writes its id to `pidFile`, then waits or ends. On Windows
 *  the child is detached: Node there stops a program's other children when it ends, so only a detached one can be left
 *  running. On macOS and Linux it stays in the group, where a program's children stay. */
const startingForever = (pidFile: string, then: 'wait' | 'end') =>
  `const c = require('child_process').spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'],
     { stdio: 'ignore', detached: process.platform === 'win32', windowsHide: true });
   require('fs').writeFileSync(${JSON.stringify(pidFile)}, String(c.pid));
   ${then === 'wait' ? 'setInterval(() => {}, 1000);' : 'c.unref();'}`;

const alive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};
/** Whether `pid` is gone within a second: the stop is sent at once, the system reaps it soon after. */
async function goneSoon(pid: number): Promise<boolean> {
  const until = performance.now() + 1_000;
  while (alive(pid) && performance.now() < until) await new Promise((resolve) => setTimeout(resolve, 20));
  return !alive(pid);
}
/** Waits until `file` exists (the program wrote its child's id), and reads the id. */
async function idIn(file: string): Promise<number> {
  const until = performance.now() + 3_000;
  while (!fs.existsSync(file) && performance.now() < until) await new Promise((resolve) => setTimeout(resolve, 20));
  const pid = Number(fs.readFileSync(file, 'utf8'));
  strays.push(pid);
  return pid;
}
const ended = (child: ChildProcess) =>
  new Promise<void>((resolve) => {
    if (child.exitCode !== null || child.signalCode !== null) resolve();
    else
      child.on('exit', () => {
        resolve();
      });
  });

test('a program still running is stopped with the program it started', async () => {
  const pidFile = path.join(tmp, 'running.pid');
  const child = startStoppable({ file: process.execPath, args: ['-e', startingForever(pidFile, 'wait')] }, {});
  if (child.pid !== undefined) strays.push(child.pid);
  const grandchild = await idIn(pidFile);
  stopWithAllItStarted(child, 'SIGKILL');
  await ended(child);
  expect(await goneSoon(grandchild)).toBe(true);
});

test('what a program leaves running when it ends is stopped after it, and a program it never started is not', async () => {
  const pidFile = path.join(tmp, 'left.pid');
  const other = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore' });
  if (other.pid !== undefined) strays.push(other.pid);
  const child = startStoppable({ file: process.execPath, args: ['-e', startingForever(pidFile, 'end')] }, {});
  const grandchild = await idIn(pidFile);
  await ended(child);
  expect(alive(grandchild)).toBe(true);
  stopWithAllItStarted(child, 'SIGKILL');
  expect(await goneSoon(grandchild)).toBe(true);
  expect(other.pid !== undefined && alive(other.pid)).toBe(true);
  other.kill('SIGKILL');
});
