// Every link, anchor and path the guides name is there: the guides an agent starts from must not point at things that
// aren't. Moved from the old script tests/docs.test.js (P1-14z), check for check.
// Level 0 (static): it reads files and nothing runs; a link has no code to call, so no lower level exists.
// - Every relative link in CLAUDE.md, README.md, docs/**/*.md, tests/README.md, the list of tests, the PR template and
//   the Claude Code skills (each Markdown file under the folder tests/the-docs-budgets.json names as "skills") reaches
//   an existing file, and a #anchor into a Markdown file matches one of its headings (GitHub's anchors).
// - Every `site/…`, `src/…`, `tests/…`, `tools/…`, `docs/…`, `.github/…` or `.claude/…` path written in backticks
//   exists (site/ is built first: npm test builds it). Globs and placeholders such as `**`, `<name>` or `NNN` are
//   skipped.
// - Every `npm run <script>` (and `npm test`) a skill names, in backticks or in fenced code, is a script of
//   package.json: a skill tells a session what to run (B-17al); and every option it passes after `npm run <script> --`
//   is one the script's tool reads with parseArgs (B-17am: the skill that plays a realm names claude-turn's options).
// - HTML comments (the PR template's hints) and fenced code aren't read, but for a skill's commands. Nothing outside
//   the repository is fetched.
// A skill's frontmatter is checked by tests/static/a-skills-frontmatter-holds-only-its-name-and-its-description.test.ts,
// and how big the docs read first may grow by tests/static/the-docs-an-agent-reads-first-stay-within-their-budgets.test.ts.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

function markdownFilesUnder(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const p = path.join(dir, entry.name);
    return entry.isDirectory() ? markdownFilesUnder(p) : entry.name.endsWith('.md') ? [p] : [];
  });
}

const BUDGETS = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests', 'the-docs-budgets.json'), 'utf8')) as {
  skills: { folder: string };
};
const THE_SKILLS = markdownFilesUnder(path.join(ROOT, BUDGETS.skills.folder));
const THE_GUIDES = [
  'CLAUDE.md',
  'README.md',
  'tests/README.md',
  'tests/every-test-its-level-and-what-it-checks.md',
  '.github/pull_request_template.md',
]
  .map((f) => path.join(ROOT, f))
  .concat(markdownFilesUnder(path.join(ROOT, 'docs')), THE_SKILLS);

/** GitHub's heading anchors: lower case, punctuation dropped, spaces to hyphens, repeats get -1, -2, … */
function theHeadingAnchorsOf(text: string): Set<string> {
  const seen = new Map<string, number>();
  const anchors = new Set<string>();
  let fence = false;
  for (const line of text.split('\n')) {
    if (/^\s*```/.test(line)) fence = !fence;
    const heading = fence ? null : /^#{1,6}\s+(.*?)\s*#*\s*$/.exec(line);
    if (!heading) continue;
    const base = (heading[1] ?? '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s_-]/gu, '')
      .replace(/\s/g, '-');
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    anchors.add(n ? `${base}-${String(n)}` : base);
  }
  return anchors;
}

const THE_SCRIPTS_COMMANDS = (
  JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as { scripts: Record<string, string> }
).scripts;
const THE_SCRIPTS = Object.keys(THE_SCRIPTS_COMMANDS);

/** Each option a text passes to an npm script, as "<script> --<option>": the words after `npm run <script> --` up to
 *  the end of its backticks or its line (a fenced line ending in `\` carries on to the next). */
function theOptionsPassedIn(text: string): string[] {
  return [...text.replace(/\\\n/g, ' ').matchAll(/\bnpm run ([\w:.-]+) -- ([^`\n]*)/g)].flatMap(([, script, rest]) =>
    [...(rest ?? '').matchAll(/(?:^|\s)(--[a-z][\w-]*)/g)].map(([, option]) => `${script ?? ''} ${option ?? ''}`),
  );
}

/** The options a script's tool takes, by the keys of its `parseArgs({ options: … })`; null when its command runs no
 *  tool of tools/ or the tool reads no options that way (nothing to check against). */
function theOptionsTheScriptTakes(script: string): string[] | null {
  const tool = /\btools\/[\w/.-]+\.ts\b/.exec(THE_SCRIPTS_COMMANDS[script] ?? '')?.[0];
  const source = tool === undefined ? '' : fs.readFileSync(path.join(ROOT, tool), 'utf8');
  const start = source.indexOf('parseArgs({');
  if (start < 0) return null;
  const [block = ''] = source.slice(start).split(/\n\s*\}\);/);
  return [...block.matchAll(/^\s*'?([a-z][\w-]*)'?:\s*\{\s*type:/gm)].map(([, option]) => option ?? '');
}

/** Each npm script a text names (`npm run <script>`, and `npm test` as the script "test"), once each. */
function theScriptsNamedIn(text: string): string[] {
  const named = [...text.matchAll(/\bnpm (?:run (?!--)([\w:.-]+)|(test)\b)/g)].map(
    ([, run, test]) => run ?? test ?? '',
  );
  return [...new Set(named)];
}

const anchorsOfFile = (file: string): Set<string> => theHeadingAnchorsOf(fs.readFileSync(file, 'utf8'));

/** A guide's text with its HTML comments removed (until none is left, so a comment inside another goes too) and
 *  its fenced code left out. */
function theProseOf(text: string): string {
  let prose = text;
  for (let previous: string | undefined; previous !== prose;) {
    previous = prose;
    prose = prose.replace(/<!--[\s\S]*?-->/g, '');
  }
  return prose.replace(/^\s*```[\s\S]*?^\s*```/gm, '');
}

interface WhatAGuideNames {
  checked: number;
  problems: string[];
}

/** What is wrong with the links and the backticked paths of one guide. */
function theBrokenLinksAndPathsOf(file: string): WhatAGuideNames {
  const shown = path.relative(ROOT, file);
  if (!fs.existsSync(file)) return { checked: 0, problems: [`${shown}: missing`] };
  const prose = theProseOf(fs.readFileSync(file, 'utf8'));
  const problems: string[] = [];
  let checked = 0;
  for (const [, target = ''] of prose.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^[a-z]+:/i.test(target)) continue; // https:, mailto:
    checked++;
    const [rel, hash] = target.split('#');
    const dest = rel ? path.resolve(path.dirname(file), rel) : file;
    if (!fs.existsSync(dest)) problems.push(`${shown}: link to ${target}: no such file`);
    else if (hash && dest.endsWith('.md') && !anchorsOfFile(dest).has(hash))
      problems.push(`${shown}: link to ${target}: no heading with that anchor`);
  }
  for (const [, p = ''] of prose.matchAll(/`((?:site|src|tests|tools|docs|\.github|\.claude)\/[^`\s]*)`/g)) {
    if (/[*<>]|NNN/.test(p)) continue;
    checked++;
    if (!fs.existsSync(path.join(ROOT, p))) problems.push(`${shown}: \`${p}\` doesn't exist`);
  }
  return { checked, problems };
}

describe('every link, anchor and path the guides name is there', () => {
  test("GitHub's anchors: punctuation dropped, spaces to hyphens, a repeat numbered, a fenced heading left out", () => {
    expect([
      ...theHeadingAnchorsOf('# The rules\n## Dice: from kcRng()\n## The rules\n```\n# not a heading\n```\n'),
    ]).toEqual(['the-rules', 'dice-from-kcrng', 'the-rules-1']);
  });

  test('a comment that a removal leaves behind and fenced code are not read', () => {
    expect(theProseOf('a <!<!-- x -->-- y --> b\n```\n[gone](nowhere.md)\n```\nc')).toBe('a  b\n\nc');
  });

  test('a script named is read from `npm run <script>` and `npm test`, never from `npm ci`, `npx` or an option', () => {
    expect(
      theScriptsNamedIn(
        '`npm run claude-turn -- --game bots-05` then `npm test`, `npm ci`, `npx vitest`, `npm run --silent check`, npm run check',
      ),
    ).toEqual(['claude-turn', 'test', 'check']);
  });

  test('every npm command a skill names is a script of package.json', () => {
    const missing = THE_SKILLS.flatMap((file) =>
      theScriptsNamedIn(fs.readFileSync(file, 'utf8'))
        .filter((script) => !THE_SCRIPTS.includes(script))
        .map((script) => `${path.relative(ROOT, file)}: npm run ${script}: no such script in package.json`),
    );
    expect(missing).toEqual([]);
  });

  test('an option passed is read from `npm run <script> -- …`, a fenced line carried on by `\\` included', () => {
    expect(
      theOptionsPassedIn(
        '`npm run claude-turn -- --game scripted-05 --realm 0 --out <folder>` and `npm run check`, then\n' +
          '```\nnpm run claude-turn -- --turn 2 \\\n  --orders o.json --record game.json\n```\n',
      ),
    ).toEqual([
      'claude-turn --game',
      'claude-turn --realm',
      'claude-turn --out',
      'claude-turn --turn',
      'claude-turn --orders',
      'claude-turn --record',
    ]);
  });

  test("a script's options are read from its tool's parseArgs, and a tool with none gives none to check", () => {
    expect(theOptionsTheScriptTakes('claude-turn')).toEqual(expect.arrayContaining(['orders', 'record', 'replay']));
    expect(theOptionsTheScriptTakes('claude-turn')).not.toContain('play');
    expect(theOptionsTheScriptTakes('build')).toBeNull();
  });

  test('every option a skill passes to an npm script is one its tool takes', () => {
    const unknown = THE_SKILLS.flatMap((file) =>
      theOptionsPassedIn(fs.readFileSync(file, 'utf8')).flatMap((passed) => {
        const [script = '', option = ''] = passed.split(' ');
        const takes = theOptionsTheScriptTakes(script);
        return takes === null || takes.includes(option.slice(2))
          ? []
          : [`${path.relative(ROOT, file)}: npm run ${script} -- ${option}: the tool takes no such option`];
      }),
    );
    expect(unknown).toEqual([]);
  });

  test('every relative link reaches a file and a heading, and every backticked path exists', () => {
    const found = THE_GUIDES.map(theBrokenLinksAndPathsOf);
    expect(found.flatMap((f) => f.problems)).toEqual([]);
    // The guides are read: today 258 files, 2,819 links and paths.
    expect(THE_GUIDES.length).toBeGreaterThan(200);
    expect(found.reduce((sum, f) => sum + f.checked, 0)).toBeGreaterThan(2000);
  });
});
