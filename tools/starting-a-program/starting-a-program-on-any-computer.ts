// Starting npm, and a package's program from node_modules, the same way on Windows, macOS and Linux.
//
// node_modules/.bin/<name> is a shell script on macOS and Linux; on Windows npm puts a <name>.cmd beside it. Node's
// child_process starts neither on Windows without a shell (it can't run the script, and since Node 20.12 it refuses a
// .cmd with no shell), so `execFileSync('npm', …)` and `execFileSync('node_modules/.bin/knip', …)` fail there with
// ENOENT. Every shim only runs Node on the package's own JavaScript file, so this starts that file with this Node
// (process.execPath) directly: one way, on every computer, that CI's Linux runs too.
//
// No import.meta here: Playwright loads tests/setup/global.ts, which imports this, as CommonJS.
// tests/static/every-program-is-started-in-a-way-windows-can-run-too.test.ts keeps the bare forms out.
import fs from 'node:fs';
import path from 'node:path';

/** What to pass to execFileSync, spawnSync, spawn or execFile: the program, then its arguments. */
export interface Command {
  file: string;
  args: string[];
}

/** Node running the program `bin` of the package `pkg` installed in `root`'s node_modules, with `args`. */
export function packageProgram(root: string, pkg: string, bin: string, args: readonly string[] = []): Command {
  const dir = path.join(root, 'node_modules', pkg);
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')) as {
    bin?: string | Record<string, string>;
  };
  const entry = typeof manifest.bin === 'string' ? manifest.bin : manifest.bin?.[bin];
  if (!entry) throw new Error(`The package ${pkg} has no program named ${bin}.`);
  return { file: process.execPath, args: [path.join(dir, entry), ...args] };
}

/** npm with `args`. On Windows, Node running npm's own script, which the Node installer puts beside node.exe; elsewhere
 *  the npm on the PATH, as before. */
export function npm(args: readonly string[]): Command {
  if (process.platform !== 'win32') return { file: 'npm', args: [...args] };
  const cli = path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
  return { file: process.execPath, args: [cli, ...args] };
}
