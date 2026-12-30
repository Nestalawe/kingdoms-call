// No person is named in the docs, or in what the tools and CI say, outside the roles table: they say "a maintainer",
// "the maintainers", or "the owner" where only the owner holds the rights
// (docs/ways-of-working/who-does-what-…-the-owners-keys.md, "The roles"). Without it a name creeps back in, and with it
// the habit of sending each kind of question to one person: before this test, the docs, CLAUDE.md, the pull request
// template and supabase/README.md named a person 598 times (at 990f2af2).
// Level 0 (static): it reads files and nothing runs.
// - The people are read from the roles table: the first word of each "Who" cell that gives a GitHub login, and the
//   login. So the test holds no name itself, and a maintainer added to the table is checked at once.
// - No line names one (any case, as a whole word), but the roles table's own rows, in: a Markdown file under docs/,
//   .github/ or .claude/skills/; CLAUDE.md, the root README.md, tests/README.md, supabase/README.md and each README.md
//   under tools/; and every other file under .github/ and tools/ (the workflows, the scripts and the messages they
//   post, the dangerous paths, the hooks); and every page of the site (src/*.html), whose messages people read. The
//   site's and the repository's addresses are not names. A skill is read as a session reads the docs, so it says
//   "a maintainer" or "the owner" too.
// - No Markdown file under docs/ has a name in its path.
// Not checked here: the scripts in src/, tests/ and the database (B-32g's row).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const ROLES_FILE = 'docs/ways-of-working/who-does-what-the-roles-the-review-by-kind-and-the-owners-keys.md';
const SKILLS = '.claude/skills';

const exists = (file: string): boolean => fs.existsSync(path.join(ROOT, file));
const read = (file: string): string => (exists(file) ? fs.readFileSync(path.join(ROOT, file), 'utf8') : '');
const filesUnder = (folder: string): string[] =>
  exists(folder)
    ? fs
        .readdirSync(path.join(ROOT, folder), { recursive: true, encoding: 'utf8' })
        .map((f) => `${folder}/${f.split(path.sep).join('/')}`)
        .filter((f) => !f.includes('/node_modules/') && fs.statSync(path.join(ROOT, f)).isFile())
        .sort()
    : [];
const markdownUnder = (folder: string): string[] => filesUnder(folder).filter((f) => f.endsWith('.md'));
const notMarkdownUnder = (folder: string): string[] => filesUnder(folder).filter((f) => !f.endsWith('.md'));

/** The roles table's rows: the lines of the table under "## The roles" in the roles file. */
function theRolesTablesRows(): string[] {
  const lines = read(ROLES_FILE).split('\n');
  const start = lines.findIndex((line) => line === '## The roles');
  if (start < 0) return [];
  const after = lines.slice(start + 1);
  const end = after.findIndex((line) => line.startsWith('## '));
  return (end < 0 ? after : after.slice(0, end)).filter((line) => line.startsWith('|'));
}

const ROWS = theRolesTablesRows();

/** Each person of the roles table: the first word of the "Who" cell, and the GitHub login beside it. */
const PEOPLE: { name: string; login: string }[] = ROWS.flatMap((row) => {
  const who = row.split('|')[2]?.trim() ?? '';
  const login = /GitHub `([^`]+)`/.exec(who)?.[1];
  const name = /^([A-Z][a-z]+)\b/.exec(who)?.[1];
  return login && name ? [{ name, login }] : [];
});

const escaped = (word: string): string => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const WORDS = PEOPLE.flatMap((p) => [p.name, p.login]).map(escaped);
const A_NAME = new RegExp(`\\b(?:${WORDS.join('|') || '(?!)'})\\b`, 'gi');
/** The site's address (<login>.github.io/kingdoms-call) and the repository's (<login>/kingdoms-call). */
const AN_ADDRESS = new RegExp(
  `\\b(?:${PEOPLE.map((p) => escaped(p.login)).join('|') || '(?!)'})(?:\\.github\\.io)?/kingdoms-call\\b`,
  'gi',
);

/** The site's pages: a message one shows says "the GM", or "a maintainer". */
const THE_PAGES = fs
  .readdirSync(path.join(ROOT, 'src'))
  .filter((f) => f.endsWith('.html'))
  .map((f) => `src/${f}`);

const SCANNED = [
  'CLAUDE.md',
  'README.md',
  'tests/README.md',
  'supabase/README.md',
  ...markdownUnder('docs'),
  ...markdownUnder('.github'),
  ...markdownUnder(SKILLS),
  ...markdownUnder('tools').filter((f) => f.endsWith('/README.md')),
  ...notMarkdownUnder('.github'),
  ...notMarkdownUnder('tools'),
  ...THE_PAGES,
];
/** Each file's lines, read as this file loads: a test's time limit holds no reading, which is slow on a busy computer. */
const THE_LINES_OF_EACH_FILE = SCANNED.map((file) => ({ file, lines: read(file).split('\n') }));
const THE_DOCS = markdownUnder('docs');

describe('no person is named in the docs outside the roles table', () => {
  test('the roles table is read, with at least two people (a misread table would let every name through)', () => {
    expect(exists(ROLES_FILE), ROLES_FILE).toBe(true);
    expect(PEOPLE.length).toBeGreaterThanOrEqual(2);
    expect(SCANNED.length).toBeGreaterThan(100);
    for (const file of [
      'README.md',
      'tests/README.md',
      '.github/dangerous-paths',
      'tools/hooks/before-stop.ts',
      'src/kingdoms-call-overlord.html',
    ]) {
      expect(SCANNED, file).toContain(file);
    }
  });

  test('no line names a person, but the roles table', () => {
    const rows = new Set(ROWS);
    const found = THE_LINES_OF_EACH_FILE.flatMap(({ file, lines }) =>
      lines.flatMap((line, i) => {
        if (file === ROLES_FILE && rows.has(line)) return [];
        const names = line.replace(AN_ADDRESS, '').match(A_NAME) ?? [];
        return names.map((n) => `${file}:${String(i + 1)} ${n}`);
      }),
    );
    expect(found, 'Write "a maintainer", "the maintainers", or "the owner" for admin rights').toEqual([]);
  });

  test('no file under docs/ has a name in its path', () => {
    expect(THE_DOCS.filter((f) => (f.match(A_NAME) ?? []).length > 0)).toEqual([]);
  });
});
