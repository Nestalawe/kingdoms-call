// Every link, anchor and path the guides name is there: the guides an agent starts from must not point at things that
// aren't.
// Level 0 (static): it reads files and asks git, and nothing runs; a link has no code to call, so no lower level exists.
// - Every relative link in CLAUDE.md, README.md, docs/**/*.md, tests/README.md, the list of tests, the PR template,
//   the READMEs of supabase/ and tools/ and the Claude Code skills (each Markdown file under the folder
//   tests/the-docs-budgets.json names as "skills") reaches a file, and a #anchor into a Markdown file matches one of
//   its headings (GitHub's anchors).
// - Every `site/…`, `src/…`, `tests/…`, `tools/…`, `docs/…`, `.github/…` or `.claude/…` path written in backticks
//   exists. Globs and placeholders such as `**`, `<name>` or `NNN` are skipped.
// - A path or a link counts only if git keeps it: tracked, or new and not ignored. A file git ignores (the local
//   settings file in .claude/, say) is on one computer only, so it passed there and failed in CI (KD-639); now it fails
//   on every computer, as a scratch repository shows. site/ is the exception: the build writes it and git ignores it,
//   so a path in it is checked on the disk (npm test builds it first).
// - Each topic file of docs/architecture/ is linked from docs/ARCHITECTURE.md, and each file of docs/ways-of-working/
//   from its README, so the reading order reaches every guide.
// - A link's label doesn't mislead: a label that names a file (`tests/README.md`, traps.md, `docs/rulings/`, "CLAUDE.md's
//   rules") opens that file, or for a folder its README; a `Detail` link opens the heading of the same title as the one
//   it sits under. Other labels (a phrase, a ruling's id, a term linked to the glossary) are free (the
//   maintainers' answer of 24 December 2026).
// - Every `npm run <script>` (and `npm test`) a skill names, in backticks or in fenced code, is a script of
//   package.json: a skill tells a session what to run; and every option it passes after `npm run <script> --` is
//   one the script's tool reads with parseArgs (the skill that plays a realm names claude-turn's options).
// - HTML comments (the PR template's hints) and fenced code aren't read, but for a skill's commands. Nothing outside
//   the repository is fetched.
// A skill's frontmatter is checked by tests/static/a-skills-frontmatter-holds-only-its-name-and-its-description.test.ts,
// and how big the docs read first may grow by tests/static/the-docs-an-agent-reads-first-stay-within-their-budgets.test.ts.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, test } from 'vitest';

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
  'supabase/README.md',
]
  .map((f) => path.join(ROOT, f))
  .concat(
    markdownFilesUnder(path.join(ROOT, 'docs')),
    markdownFilesUnder(path.join(ROOT, 'tools')).filter((f) => path.basename(f) === 'README.md'),
    THE_SKILLS,
  );

/** The paths git keeps in a repository, with / between their parts: each file it tracks or would track (new and not
 *  ignored), and each folder that holds one. */
function thePathsGitKeeps(root: string): Set<string> {
  const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
    .split('\0')
    .filter(Boolean);
  const kept = new Set<string>();
  for (const file of files) {
    const parts = file.split('/');
    for (let n = 1; n <= parts.length; n++) kept.add(parts.slice(0, n).join('/'));
  }
  return kept;
}
const THE_PATHS_GIT_KEEPS = thePathsGitKeeps(ROOT);

/** Whether a path inside the repository is there for every computer: on the disk and kept by git, or under site/
 *  (built, and ignored by git) on the disk. */
function isThereForEveryone(root: string, kept: Set<string>, absolute: string): boolean {
  if (!fs.existsSync(absolute)) return false;
  const rel = path.relative(root, absolute).split(path.sep).join('/').replace(/\/$/, '');
  if (rel === '' || rel === 'site' || rel.startsWith('site/')) return true;
  return rel.startsWith('..') || kept.has(rel);
}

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

/** The file a link's label names, if it names one: its first word, backticks and a closing "'s" or punctuation
 *  dropped, when that word is a path (it holds a /) or a file name (it ends in an extension); null for a phrase. */
function theFileALabelNames(label: string): string | null {
  const [first = ''] = label.replace(/`/g, '').trim().split(/\s+/);
  const word = first.replace(/['’]s$/, '').replace(/[,:;)]+$/, '');
  return word.includes('/') || /\.[a-z]{2,4}$/i.test(word) ? word : null;
}

/** Whether a file a label names is the one its link opens (the destination with / between its parts, from the root):
 *  the same path or the same file name, or, for a README, its folder. */
function theLabelNamesTheDestination(named: string, destination: string): boolean {
  const name = named.replace(/^(?:\.\.?\/)+/, '').replace(/\/$/, '');
  const dest = destination.replace(/\/$/, '');
  const folder = dest.endsWith('/README.md') ? dest.slice(0, -'/README.md'.length) : null;
  const same = (a: string): boolean => a === name || a.endsWith(`/${name}`);
  return same(dest) || (folder !== null && same(folder)) || (!name.includes('/') && path.posix.basename(dest) === name);
}

/** What is wrong with the labels of one guide's links: a label naming another file than the one it opens, and a
 *  `Detail` link to a heading not of the same title as the one it sits under. `shown` is the guide as reported, and
 *  `destinationOf` gives a link's destination from the root (null for an outside link). */
function theMisleadingLabelsIn(
  text: string,
  shown: string,
  destinationOf: (target: string) => string | null,
): string[] {
  const problems: string[] = [];
  let under = '';
  for (const line of theProseOf(text).split('\n')) {
    const heading = /^#{1,6}\s+(.*?)\s*#*\s*$/.exec(line);
    if (heading) under = heading[1] ?? '';
    for (const [, label = '', target = ''] of line.matchAll(/\[([^\]]*)\]\(([^)\s]+)\)/g)) {
      const destination = destinationOf(target);
      if (destination === null) continue;
      if (label === 'Detail') {
        const anchor = (target.split('#')[1] ?? '').replace(/-\d+$/, '');
        if (anchor !== [...theHeadingAnchorsOf(`# ${under}`)][0])
          problems.push(`${shown}: [Detail](${target}) sits under "${under}", so it opens a heading of that title`);
        continue;
      }
      const named = theFileALabelNames(label);
      if (named !== null && !theLabelNamesTheDestination(named, destination))
        problems.push(`${shown}: [${label}](${target}) names ${named} but opens ${destination}`);
    }
  }
  return problems;
}

/** The files of a folder (its Markdown, the index itself left out) that no link of the index reaches. */
function theFilesNoLinkReaches(index: string, folder: string): string[] {
  const reached = new Set(
    [...theProseOf(fs.readFileSync(index, 'utf8')).matchAll(/\]\(([^)\s#]+)(?:#[^)\s]*)?\)/g)].map(([, target = '']) =>
      path.resolve(path.dirname(index), target),
    ),
  );
  return fs
    .readdirSync(folder)
    .filter((name) => name.endsWith('.md'))
    .map((name) => path.join(folder, name))
    .filter((file) => file !== index && !reached.has(file))
    .map((file) => path.relative(ROOT, file).split(path.sep).join('/'));
}

/** What is wrong with the links and the backticked paths of one guide in a repository, given the paths git keeps
 *  there. */
function theBrokenLinksAndPathsOf(file: string, root = ROOT, kept = THE_PATHS_GIT_KEEPS): WhatAGuideNames {
  const shown = path.relative(root, file).split(path.sep).join('/');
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
    else if (!isThereForEveryone(root, kept, dest)) problems.push(`${shown}: link to ${target}: git ignores it`);
    else if (hash && dest.endsWith('.md') && !anchorsOfFile(dest).has(hash))
      problems.push(`${shown}: link to ${target}: no heading with that anchor`);
  }
  for (const [, p = ''] of prose.matchAll(/`((?:site|src|tests|tools|docs|\.github|\.claude)\/[^`\s]*)`/g)) {
    if (/[*<>]|NNN/.test(p)) continue;
    checked++;
    const dest = path.join(root, p);
    if (!fs.existsSync(dest)) problems.push(`${shown}: \`${p}\` doesn't exist`);
    else if (!isThereForEveryone(root, kept, dest)) problems.push(`${shown}: \`${p}\` is ignored by git`);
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
    const found = THE_GUIDES.map((file) => theBrokenLinksAndPathsOf(file));
    expect(found.flatMap((f) => f.problems)).toEqual([]);
    // The guides are read: today 317 files, 3,563 links and paths, the READMEs of supabase/ and tools/ among them.
    expect(THE_GUIDES.length).toBeGreaterThan(300);
    expect(THE_GUIDES).toContain(path.join(ROOT, 'supabase', 'README.md'));
    expect(THE_GUIDES).toContain(path.join(ROOT, 'tools', 'proof', 'README.md'));
    expect(found.reduce((sum, f) => sum + f.checked, 0)).toBeGreaterThan(3000);
  });

  describe('a path git ignores fails on every computer, not only in CI (KD-639)', () => {
    let scratch = '';
    afterEach(() => {
      if (scratch) fs.rmSync(scratch, { recursive: true, force: true });
      scratch = '';
    });

    test('in a scratch repository, a file on the disk that .gitignore names fails as a path and as a link', () => {
      scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-the-guides-paths-git-keeps-'));
      execFileSync('git', ['init', '-q'], { cwd: scratch });
      fs.mkdirSync(path.join(scratch, 'docs'));
      fs.writeFileSync(path.join(scratch, '.gitignore'), 'docs/only-on-this-computer.md\n');
      fs.writeFileSync(path.join(scratch, 'docs', 'only-on-this-computer.md'), '# Mine\n');
      fs.writeFileSync(path.join(scratch, 'docs', 'kept.md'), '# Kept\n');
      fs.writeFileSync(
        path.join(scratch, 'docs', 'guide.md'),
        '`docs/kept.md` and [kept.md](kept.md); `docs/only-on-this-computer.md` and [mine](only-on-this-computer.md)\n',
      );
      const found = theBrokenLinksAndPathsOf(
        path.join(scratch, 'docs', 'guide.md'),
        scratch,
        thePathsGitKeeps(scratch),
      );
      expect(found.checked).toBe(4);
      expect(found.problems).toEqual([
        'docs/guide.md: link to only-on-this-computer.md: git ignores it',
        'docs/guide.md: `docs/only-on-this-computer.md` is ignored by git',
      ]);
    });

    test('a path under site/, which the build writes and git ignores, is checked on the disk', () => {
      expect(THE_PATHS_GIT_KEEPS.has('site')).toBe(false);
      expect(isThereForEveryone(ROOT, THE_PATHS_GIT_KEEPS, path.join(ROOT, 'site'))).toBe(true);
      expect(isThereForEveryone(ROOT, THE_PATHS_GIT_KEEPS, path.join(ROOT, 'site', 'no-such-page.html'))).toBe(false);
    });
  });

  test('each topic file is linked from ARCHITECTURE.md, and each file of the ways of working from its index', () => {
    expect(
      theFilesNoLinkReaches(path.join(ROOT, 'docs', 'ARCHITECTURE.md'), path.join(ROOT, 'docs', 'architecture')),
    ).toEqual([]);
    expect(
      theFilesNoLinkReaches(
        path.join(ROOT, 'docs', 'ways-of-working', 'README.md'),
        path.join(ROOT, 'docs', 'ways-of-working'),
      ),
    ).toEqual([]);
  });

  test('a label names a file by a path or a file name, and a phrase, an id or a heading names none', () => {
    expect(
      ['`tests/README.md`', 'traps.md', "CLAUDE.md's rules", '`docs/rulings/`', 'its topic file', 'R-043', 'how'].map(
        theFileALabelNames,
      ),
    ).toEqual(['tests/README.md', 'traps.md', 'CLAUDE.md', 'docs/rulings/', null, null, null]);
    expect(theLabelNamesTheDestination('traps.md', 'docs/traps.md')).toBe(true);
    expect(theLabelNamesTheDestination('docs/rulings/', 'docs/rulings/README.md')).toBe(true);
    expect(theLabelNamesTheDestination('../CLAUDE.md', 'CLAUDE.md')).toBe(true);
    expect(theLabelNamesTheDestination('tests/README.md', 'docs/architecture/the-balance-matrix.md')).toBe(false);
  });

  test('a label naming another file, and a Detail link to a heading of another title, mislead', () => {
    const destinationOf = (target: string): string | null =>
      /^[a-z]+:/i.test(target) ? null : (target.split('#')[0] ?? '');
    expect(
      theMisleadingLabelsIn(
        '## Dice come from kcRng\n[Detail](a.md#dice-come-from-kcrng), [traps.md](docs/traps.md#x), [how](b.md)\n' +
          '## The save\n[Detail](a.md#dice-come-from-kcrng) and [`tests/README.md`](docs/the-balance-matrix.md)\n',
        'guide.md',
        destinationOf,
      ),
    ).toEqual([
      'guide.md: [Detail](a.md#dice-come-from-kcrng) sits under "The save", so it opens a heading of that title',
      'guide.md: [`tests/README.md`](docs/the-balance-matrix.md) names tests/README.md but opens docs/the-balance-matrix.md',
    ]);
  });

  test("no guide's link label misleads", () => {
    const problems = THE_GUIDES.flatMap((file) =>
      theMisleadingLabelsIn(
        fs.readFileSync(file, 'utf8'),
        path.relative(ROOT, file).split(path.sep).join('/'),
        (target) => {
          if (/^[a-z]+:/i.test(target)) return null;
          const [rel = ''] = target.split('#');
          return path
            .relative(ROOT, rel ? path.resolve(path.dirname(file), rel) : file)
            .split(path.sep)
            .join('/');
        },
      ),
    );
    expect(problems).toEqual([]);
  });
});
