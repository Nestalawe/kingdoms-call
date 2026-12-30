// A package's program from node_modules, started with variables set, the same way on Windows, macOS and Linux:
//
//   tsx tools/starting-a-program/a-program-started-with-variables-set.ts KC_FULL=1 vitest run
//
// A script of package.json can't write `KC_FULL=1 vitest run`: npm hands it to the computer's own shell, and Windows'
// reads the variable as a program's name. The program has its package's name (vitest, prettier). It writes to the same
// screen, and its exit code is this one's.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { packageProgram } from './starting-a-program-on-any-computer.ts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

/** The words of the command read: each `NAME=value` first, then the program's name, then its arguments as they are. */
export function theProgramAndItsVariables(words: readonly string[]): {
  variables: Record<string, string>;
  program: string;
  args: string[];
} {
  const isAVariable = (word: string) => /^[A-Za-z_]\w*=/.test(word);
  const first = words.findIndex((word) => !isAVariable(word));
  const program = words[first];
  if (program === undefined)
    throw new Error('Name a program after the variables: KC_FULL=1 vitest run, for one (NAME=value …, program, …).');
  const variables = Object.fromEntries(
    words.slice(0, first).map((word) => [word.slice(0, word.indexOf('=')), word.slice(word.indexOf('=') + 1)]),
  );
  return { variables, program, args: words.slice(first + 1) };
}

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) {
  const { variables, program, args } = theProgramAndItsVariables(process.argv.slice(2));
  const command = packageProgram(ROOT, program, program, args);
  const { status, error } = spawnSync(command.file, command.args, {
    stdio: 'inherit',
    env: { ...process.env, ...variables },
  });
  if (error) throw error;
  // ended by a signal, it has no exit code: a failure
  process.exitCode = status ?? 1;
}
