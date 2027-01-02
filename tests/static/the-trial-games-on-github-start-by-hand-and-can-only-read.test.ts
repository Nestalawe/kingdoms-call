// The trial games' workflow (.github/workflows/trial-games.yml) plays the balance matrix on GitHub for a session that
// tries a change: it starts only by hand, its jobs may only read and hold no secret, nothing in it commits, pushes or
// writes on GitHub, and it plays every part of each set it is asked for.
// Level 0 (static): it reads the workflow's text; a workflow has no code a test could call. That the games are played
// and joined: the balance runner's own tests (tests/unit/the-balance-matrix-in-parts-joins-into-one-run.test.ts).
// - Each rule holds of the workflow, and each is broken by a planted copy.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';

const text = fs.readFileSync(
  path.resolve(import.meta.dirname, '..', '..', '.github', 'workflows', 'trial-games.yml'),
  'utf8',
);

/** What breaks the trial games' rules in a workflow's text ([] when all hold). Comments don't count. */
function problemsIn(workflow: string): string[] {
  const code = workflow.replace(/^\s*#.*$/gm, '').replace(/\n{2,}/g, '\n');
  const problems: string[] = [];
  if (!/^on:\n {2}workflow_dispatch:\n(?: {4,}.*\n)*(?=\S)/m.test(code))
    problems.push('it starts otherwise than by hand');
  if (!/^permissions:\n {2}contents: read\n(?=\S)/m.test(code) || code.match(/^\s*permissions:/gm)?.length !== 1)
    problems.push('its jobs may do more than read');
  if (/\bsecrets\b|github\.token|GITHUB_TOKEN|GH_TOKEN/.test(code)) problems.push('it holds a secret or a token');
  if (/^ {4}environment:/m.test(code)) problems.push('it runs in an environment');
  if (/\bgit\s+(commit|push|tag)\b|\bgh\s|\bcurl\b/.test(code)) problems.push('it commits, pushes or calls GitHub');
  if (
    (code.match(/uses: actions\/checkout@/g) ?? []).length !== (code.match(/persist-credentials: false/g) ?? []).length
  )
    problems.push('a checkout keeps its credentials');
  const parts = /^ {8}part: \[([\d, ]+)\]$/m.exec(code)?.[1]?.split(', ') ?? [];
  const of = /--shard \$\{\{ matrix\.part \}\}\/(\d+)/.exec(code)?.[1];
  if (!parts.length || parts.join() !== Array.from({ length: Number(of) }, (_, i) => String(i + 1)).join())
    problems.push('a part of a set is not played');
  return problems;
}

describe("the trial games' workflow", () => {
  test('starts by hand, only reads, commits nothing, and plays every part', () => {
    expect(problemsIn(text)).toEqual([]);
  });

  test.each([
    ['on:\n', 'on:\n  push:\n', 'it starts otherwise than by hand'],
    ['permissions:\n  contents: read\n', 'permissions:\n  contents: write\n', 'its jobs may do more than read'],
    [
      '    timeout-minutes:',
      '    permissions:\n      actions: write\n    timeout-minutes:',
      'its jobs may do more than read',
    ],
    [
      '      - run: npm ci\n',
      '      - run: npm ci\n        env:\n          K: ${{ secrets.K }}\n',
      'it holds a secret or a token',
    ],
    ['    timeout-minutes:', '    environment: production\n    timeout-minutes:', 'it runs in an environment'],
    ['      - run: npm ci\n', '      - run: git push\n', 'it commits, pushes or calls GitHub'],
    ['          persist-credentials: false\n', '', 'a checkout keeps its credentials'],
    ['part: [1, 2, 3]', 'part: [1, 2]', 'a part of a set is not played'],
  ])('a copy with %j made %j is refused', (from, to, problem) => {
    expect(text, 'the plant changed nothing').toContain(from);
    expect(problemsIn(text.replace(from, () => to))).toEqual([problem]);
  });
});
