// The Supabase CLI is started the same way on Windows, macOS and Linux : the dev server's
// `npm run dev -- config` (tools/the-dev-server/dev.ts) and the access layer's tests (tests/setup/the-local-supabase.ts)
// ask the local Supabase for its status through tools/starting-a-program/.
// - npx is started as Node running npx's own script on Windows, where Node can't start npx by name; that script is on
//   this computer when it is Windows.
// - The command asks for the status of the CLI's pinned version, as JSON, and never stops to ask a question.
// Level 1 (unit): the commands built; nothing is started. Static can't: it runs code.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { npx, theLocalSupabasesStatus } from '../../tools/starting-a-program/starting-a-program-on-any-computer.ts';

const NODE = path.join('a folder', 'node.exe');

test('on Windows npx is Node running its own script, beside the Node installed; elsewhere, npx by name', () => {
  expect(npx(['a-package'], 'win32', NODE)).toEqual({
    file: NODE,
    args: [path.join('a folder', 'node_modules', 'npm', 'bin', 'npx-cli.js'), 'a-package'],
  });
  for (const platform of ['darwin', 'linux'] as const)
    expect(npx(['a-package'], platform, NODE)).toEqual({ file: 'npx', args: ['a-package'] });
});

test('npx has its own script on this computer, when Node runs it', () => {
  const { file, args } = npx(['--version']);
  const itsScript = file === process.execPath ? args.slice(0, 1) : [];
  expect(itsScript.filter((script) => !fs.existsSync(script))).toEqual([]);
});

test("the local Supabase's status is asked of the pinned CLI, as JSON, with no question asked", () => {
  const { args } = theLocalSupabasesStatus();
  expect(args.slice(-5)).toEqual(['--yes', 'supabase@2.120.0', 'status', '-o', 'json']);
});
