// Claude Code hook, after every Edit or Write (.claude/settings.json, PostToolUse): the type check (incremental),
// ESLint and Prettier on the edited file. On a failure it exits 2, so Claude Code hands the errors straight back to
// the agent. Under 10 s; most edits take about 1 s. They run in the checkout that holds the file, a worktree's too, so
// lint finds the file as that checkout's eslint-suppressions.json names it. A file outside this repository is left alone.
import fs from 'node:fs';
import path from 'node:path';
import { format, lint, report, ROOT, typecheck } from '../checking-the-code/check.ts';
import { theCheckoutToCheckAFileIn } from '../checking-the-code/the-checkout-a-file-is-in.ts';
import { readInput } from './input.ts';

async function main(): Promise<number> {
  const file = (await readInput()).tool_input?.file_path;
  if (!file) return 0;
  const edited = path.resolve(ROOT, file);
  if (!fs.existsSync(edited)) return 0;
  const at = theCheckoutToCheckAFileIn(edited, ROOT);
  if (!at) return 0;
  const rel = path.relative(at.root, edited);
  fs.mkdirSync(at.cache, { recursive: true });
  const steps = await Promise.all([typecheck(at), lint([rel], at), format([rel], at)]);
  if (steps.every((s) => s.ok)) return 0;
  process.stderr.write(`Checks after editing ${rel}:\n${report(steps)}\n`);
  return 2;
}

void main().then((code) => {
  process.exitCode = code;
});
