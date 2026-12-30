// The count of each alignment ability's use (tools/the-seeded-games-their-setup-and-their-figures/) is type-checked in
// little memory: the compiler, checking it and what it imports, stays under a heap of 1,000 MB. It holds about 515 MB.
// A guard there that narrows the union of every line's fact to a kind not known yet makes the compiler pair every kind
// with the kind asked for: over 1,300 MB, and more than 100 s, in each process that reads the types. ESLint's do, two
// side by side in CI, and one ran out of memory there. The fact goes to the guard as `unknown` instead.
//
// Level 0 (static): the compiler reads the file and nothing runs; a lower level has nothing to read. The check is the
// heap's ceiling, not the time taken, so a busy computer doesn't change its outcome. It needs the compiler in a process
// of its own, since the ceiling is a process's.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, expect, test } from 'vitest';
import { ROOT } from '../../tools/building-the-site/build.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const THE_COUNT =
  'tools/the-seeded-games-their-setup-and-their-figures/the-count-of-each-alignment-abilitys-use-by-its-key.ts';
const THE_HEAPS_CEILING_MB = 1_000;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-types-in-little-memory-'));
afterAll(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

test(
  "the count of each alignment ability's use is type-checked in a heap of 1,000 MB",
  timeLimitForTheWork({ typeScriptPrograms: 4 }),
  () => {
    const config = path.join(tmp, 'tsconfig.json');
    fs.writeFileSync(
      config,
      JSON.stringify({
        extends: path.join(ROOT, 'tsconfig.json'),
        compilerOptions: { typeRoots: [path.join(ROOT, 'node_modules/@types')] },
        include: [],
        files: [path.join(ROOT, THE_COUNT), path.join(ROOT, 'src/globals.d.ts')],
      }),
    );
    const tsc = path.join(ROOT, 'node_modules/typescript/bin/tsc');
    const r = spawnSync(
      process.execPath,
      [`--max-old-space-size=${String(THE_HEAPS_CEILING_MB)}`, tsc, '--noEmit', '-p', config],
      { cwd: ROOT, encoding: 'utf8', ...timeLimitForTheWork({ typeScriptPrograms: 3 }) },
    );
    expect({ status: r.status, signal: r.signal }, `${r.stdout}${r.stderr}`.slice(-2_000)).toEqual({
      status: 0,
      signal: null,
    });
  },
);
