// Unpacking a tar archive the same way with whichever `tar` comes first on the PATH. macOS, Linux and Windows each have
// one; Git Bash on Windows (where Claude Code runs the hooks) puts GNU tar first, which reads the colon of `C:\...` as
// another computer's name ("Cannot connect to C: resolve failed"). So tar runs in the archive's folder and is given the
// archive's name alone: no path, no colon.
// tests/unit/an-archive-is-unpacked-with-whichever-tar-comes-first.test.ts checks it.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { Command } from './starting-a-program-on-any-computer.ts';

/** tar unpacking `archive` in the folder that holds it: the command, and the folder to run it in. */
export const tarUnpacking = (archive: string): Command & { cwd: string } => ({
  file: 'tar',
  args: ['-xf', path.basename(archive)],
  cwd: path.dirname(archive),
});

/** Unpacks `archive` into the folder that holds it, and removes it. */
export function unpackWhereItIs(archive: string): void {
  const { file, args, cwd } = tarUnpacking(archive);
  execFileSync(file, args, { cwd });
  fs.rmSync(archive);
}
