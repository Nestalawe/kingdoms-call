// Starting a program so that it, and every program it starts, can be stopped together, the same way on Windows, macOS
// and Linux. The mutant scorer (tools/mutants/run.ts) and the planted-faults runner
// (tools/proof/many-planted-faults-on-their-tests.ts) stop a stage at its time limit, and stop what a command leaves
// running once it ends.
// - macOS and Linux: the program leads a process group of its own (detached), and a signal to the group (a negative
//   process id) reaches every program in it, even once its leader has ended.
// - Windows has no process groups. A program still running is stopped with everything it started by Windows' own
//   `taskkill /T /F`. Once it has ended, what it left running is found by its parent's process id, which Windows keeps
//   on each process after the parent ends; a process started before the program can't be its child, so one whose id
//   Windows reused is left alone. Each search starts PowerShell (about half a second), so it runs only once a program
//   has ended, not while it runs. A signal can't be sent on Windows: every stop is at once.
// tests/unit/a-program-and-all-it-started-are-stopped-together-on-any-computer.test.ts checks both, on the computer it
// runs on.
import { spawn, spawnSync, type ChildProcess, type SpawnOptions } from 'node:child_process';
import type { Command } from './starting-a-program-on-any-computer.ts';

const ON_WINDOWS = process.platform === 'win32';
const startedAt = new WeakMap<ChildProcess, number>();

/** Starts `command` so that stopWithAllItStarted can stop it and everything it starts. Detached on macOS and Linux (a
 *  process group of its own); on Windows not (a detached program there opens a window of its own). */
export function startStoppable(command: Command, options: SpawnOptions): ChildProcess {
  const child = spawn(command.file, command.args, { ...options, detached: !ON_WINDOWS, windowsHide: true });
  startedAt.set(child, Date.now());
  return child;
}

/** The ids of the programs that `pid` started and left running, started at `since` (ms) or later: on Windows only. */
function leftRunningBy(pid: number, since: number): number[] {
  const query =
    `Get-CimInstance Win32_Process -Filter "ParentProcessId=${String(pid)}" | ` +
    `ForEach-Object { "$($_.ProcessId) $([DateTimeOffset]::new($_.CreationDate).ToUnixTimeMilliseconds())" }`;
  const r = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', query], {
    encoding: 'utf8',
    windowsHide: true,
  });
  return r.stdout
    .split(/\r?\n/)
    .map((line) => line.trim().split(' ').map(Number))
    .filter(([id, ms]) => id !== undefined && ms !== undefined && id > 0 && ms >= since)
    .map(([id]) => id ?? 0);
}

/** Stops every program on Windows' list of `pid` and what it started (taskkill /T /F); one already gone is no error. */
function taskkill(pid: number): void {
  spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
}

/** Stops `child`, started by startStoppable, and every program it started, even once `child` itself has ended: what it
 *  started may still run. `signal` is sent on macOS and Linux; on Windows every stop is at once. */
export function stopWithAllItStarted(child: ChildProcess, signal: NodeJS.Signals): void {
  const pid = child.pid;
  if (pid === undefined) return;
  if (!ON_WINDOWS) {
    try {
      process.kill(-pid, signal);
    } catch {
      // Already gone.
    }
    return;
  }
  const ended = child.exitCode !== null || child.signalCode !== null;
  if (!ended) {
    taskkill(pid);
    return;
  }
  // A second's slack: Windows' start time and Node's clock are read apart.
  for (const left of leftRunningBy(pid, (startedAt.get(child) ?? 0) - 1_000)) taskkill(left);
}
