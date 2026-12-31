// tools/starting-a-program/a-program-started-with-variables-set.ts, which `npm run test:full` and
// `npm run test:quarantine` start Vitest with: the variables named first are set for the program, over the ones already
// set; what follows them is the package's program and its arguments, one that holds a "=" among them; nothing named
// after the variables is refused, with how to use it. Then the tool itself, run as npm runs it: the program it starts
// reads the variable, and gives the exit code.
// Level 1 (unit): the tool's own function on made-up words, and one run of the tool on a program of one line (a
// second or two), since only a run shows that the program starts, with the variable, and its exit code comes back.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { theProgramAndItsVariables } from '../../tools/starting-a-program/a-program-started-with-variables-set.ts';
import { packageProgram } from '../../tools/starting-a-program/starting-a-program-on-any-computer.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const THE_TOOL = path.join(ROOT, 'tools/starting-a-program/a-program-started-with-variables-set.ts');

describe('a program is started with variables set, on any computer', () => {
  test('the variables first, then the program and its arguments, an "=" among them', () => {
    expect(theProgramAndItsVariables(['KC_FULL=1', 'WORDS=a=b', 'vitest', 'run', '--shard=1/2', '-t', 'x=1'])).toEqual({
      variables: { KC_FULL: '1', WORDS: 'a=b' },
      program: 'vitest',
      args: ['run', '--shard=1/2', '-t', 'x=1'],
    });
    expect(theProgramAndItsVariables(['vitest'])).toEqual({ variables: {}, program: 'vitest', args: [] });
  });

  test('no program named after the variables: refused, with how to use it', () => {
    expect(() => theProgramAndItsVariables(['KC_FULL=1'])).toThrow(/^Name a program after the variables: /);
  });

  test(
    'the tool starts the program with the variable set, and gives its exit code',
    timeLimitForTheWork({ toolRuns: 1 }),
    () => {
      const aProgram = 'process.stdout.write(String(process.env.KC_A_WORD)); process.exitCode = 3;';
      const { file, args } = packageProgram(ROOT, 'tsx', 'tsx', [THE_TOOL, 'KC_A_WORD=a=b', 'tsx', '-e', aProgram]);
      const { stdout, status } = spawnSync(file, args, { cwd: ROOT, encoding: 'utf8' });
      expect({ stdout, status }).toEqual({ stdout: 'a=b', status: 3 });
    },
  );
});
