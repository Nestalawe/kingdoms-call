// Starting npm, npx, and a package's program from node_modules, the same way on Windows, macOS and Linux.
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

/** npm or npx with `args`. On Windows, `node` running its own script, which the Node installer puts beside node.exe;
 *  elsewhere the one on the PATH. */
function npmsOwn(name: 'npm' | 'npx', args: readonly string[], platform: NodeJS.Platform, node: string): Command {
  if (platform !== 'win32') return { file: name, args: [...args] };
  const cli = path.join(path.dirname(node), 'node_modules', 'npm', 'bin', `${name}-cli.js`);
  return { file: node, args: [cli, ...args] };
}

/** npm with `args`, on any computer. */
export const npm = (args: readonly string[]): Command => npmsOwn('npm', args, process.platform, process.execPath);

/** npx with `args`, on any computer: `platform` and `node` are this one's, unless a test names another's. */
export const npx = (
  args: readonly string[],
  platform: NodeJS.Platform = process.platform,
  node = process.execPath,
): Command => npmsOwn('npx', args, platform, node);

/** The Supabase CLI's version, pinned as everywhere else. */
export const THE_PINNED_SUPABASE_CLI = '2.120.0';

/** The Supabase CLI asked for the local Supabase's status, as JSON (its address and its own keys). */
export const theLocalSupabasesStatus = (): Command =>
  npx(['--yes', `supabase@${THE_PINNED_SUPABASE_CLI}`, 'status', '-o', 'json']);
