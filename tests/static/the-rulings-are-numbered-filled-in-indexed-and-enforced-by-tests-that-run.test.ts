// The rulings are numbered, filled in, indexed and enforced by tests that run: docs/rulings/ is where the maintainers'
// rulings live (CLAUDE.md says so), and it stays in step with itself.
// Level 0 (static): it reads files and nothing runs; a ruling's file has no code to call, so no lower level exists.
// - Files are R-NNN-short-name.md, numbered 1…N with no gaps or repeats, each titled "# R-NNN: …".
// - Each gives Decided (a date), Status (Confirmed, Decided, not built, To confirm or Superseded), Source and Enforced
//   by; a Superseded ruling names the ruling that replaced it.
// - A ruling is "Decided, not built" exactly when its Note says "not yet built": an answer becomes a ruling at once,
//   and the pull request that builds it sets "Confirmed" (docs/rulings/README.md, "Status").
// - Enforced by is "no test yet" or links, and every linked test exists and runs in npm test: a Vitest test in
//   tests/<level>/ (vitest.config.mts runs each level's; the levels are tests/setup/the-test-levels.mts's), or an
//   access-rule test file in supabase/tests/database/.
// - The index lists every ruling once, with the title of the file's heading and the file's status, flagged "(open question)" exactly when the file has an
//   Open point. The index is one file a topic, docs/rulings/the-index-<topic>.md: docs/rulings/README.md's "## Index"
//   links each once, and holds no ruling's row itself. CLAUDE.md points at docs/rulings/.
// - No public file (CLAUDE.md, docs/, src/, tests/ but this one) points at the private plan's questions or decisions
//   in so many words: a reader of the public repository can't open the plan, so a ruling's source states the question
//   in one line, then the answer.
// Links themselves are checked by tests/static/every-link-anchor-and-path-the-guides-name-is-there.test.ts.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// `docs/rulings/` stays in step: files R-001… with no gaps, each with its four fields; "Decided, not built" exactly
// when the Note says not yet built; a Superseded ruling names its successor; each test named exists and runs; the index
// (one file a topic, each linked once from the README) lists each ruling once with its status and open flag; CLAUDE.md
// points at it; no public file points at the plan's questions or decisions
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { LEVELS } from '../setup/the-test-levels.mts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const DIR = path.join(ROOT, 'docs', 'rulings');
const README = path.join(DIR, 'README.md');
const THE_README = fs.existsSync(README) ? fs.readFileSync(README, 'utf8') : '';
/** A topic's file of the index: the-index-<topic>.md. */
const isATopicsFile = (f: string): boolean => /^the-index-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(f);
const THE_TOPICS_FILES = fs.readdirSync(DIR).filter(isATopicsFile).sort();
/** The files the README's "## Index" links, in its order. */
const THE_TOPICS_LINKED = [...(THE_README.split(/^## Index$/m)[1] ?? '').matchAll(/\]\((the-index-[^)#]+\.md)\)/g)].map(
  (m) => m[1] ?? '',
);
/** The index: every topic's file, one after the other. */
const INDEX = THE_TOPICS_FILES.map((f) => fs.readFileSync(path.join(DIR, f), 'utf8')).join('\n');
const STATUSES = ['Confirmed', 'Decided, not built', 'To confirm', 'Superseded'];

/** A Vitest test is tests/<level>/<name>.test.ts. */
const aVitestFile = (name: string): string | undefined =>
  LEVELS.map((level) => `tests/${level}/${name}.test.ts`).find((f) => fs.existsSync(path.join(ROOT, f)));

const THE_RULINGS = fs
  .readdirSync(DIR)
  .filter((f) => f !== 'README.md' && !isATopicsFile(f) && f.endsWith('.md'))
  .sort();

/** What is wrong with one ruling's file (its name, fields, tests and index row), and its number when it has one. */
function whatIsWrongWithARuling(f: string): { number: number | null; problems: string[] } {
  const m = /^R-(\d{3})-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.exec(f);
  if (!m) return { number: null, problems: [`${f}: not named R-NNN-short-name.md`] };
  const digits = m[1] ?? '';
  const id = `R-${digits}`;
  const problems: string[] = [];
  const text = fs.readFileSync(path.join(DIR, f), 'utf8');
  const field = (k: string): string | null => {
    const x = new RegExp(`^- \\*\\*${k}:\\*\\* (.+)$`, 'm').exec(text);
    return x ? (x[1] ?? '').trim() : null;
  };
  if (!text.startsWith(`# ${id}: `)) problems.push(`${f}: the first line should be "# ${id}: <title>"`);
  const decided = field('Decided');
  const status = field('Status');
  const source = field('Source');
  const enforced = field('Enforced by');
  if (!decided || !/^\d{4}-\d{2}-\d{2}\b/.test(decided))
    problems.push(`${f}: Decided should start with a date (YYYY-MM-DD)`);
  if (status === null || !STATUSES.includes(status))
    problems.push(`${f}: Status is "${String(status)}", not one of ${STATUSES.join(', ')}`);
  if (!source) problems.push(`${f}: no Source`);
  const notBuilt = /^\*\*Note:\*\*.*\bnot yet built\b/m.test(text);
  if (notBuilt !== (status === 'Decided, not built'))
    problems.push(
      `${f}: Status is "${String(status)}", but its Note ${notBuilt ? 'says' : "doesn't say"} "not yet built" (the one goes with the other)`,
    );
  if (status === 'Superseded' && !/R-\d{3}/.test(text.split('\n').slice(1).join('\n')))
    problems.push(`${f}: Superseded, but names no ruling that replaced it`);
  if (!enforced) problems.push(`${f}: no Enforced by`);
  else if (enforced !== 'no test yet') {
    const links = [...enforced.matchAll(/\[`([^`]+)`\]\(([^)]+)\)/g)];
    if (!links.length) problems.push(`${f}: Enforced by is neither "no test yet" nor a list of linked tests`);
    for (const [, name = '', href = ''] of links) {
      const sql = name.endsWith('.sql');
      if (sql) {
        if (!fs.existsSync(path.join(ROOT, 'supabase', 'tests', 'database', name)))
          problems.push(`${f}: no access-rule test ${name}`);
      } else if (!aVitestFile(name))
        problems.push(`${f}: ${name} is not a test npm test runs (tests/<level>/${name}.test.ts)`);
      const target = sql ? name : (aVitestFile(name) ?? `${name}.test.ts`);
      if (!href.endsWith(target)) problems.push(`${f}: the link for ${name} points at ${href}`);
    }
  }
  const rows = INDEX.split('\n').filter((l) => l.startsWith(`| [${id}](${f}) |`));
  if (rows.length !== 1)
    return {
      number: Number(digits),
      problems: [...problems, `${f}: listed ${String(rows.length)} times in the index's topic files (should be once)`],
    };
  const cells = (rows[0] ?? '').split('|').map((c) => c.trim());
  const open = /^\*\*Open:\*\*/m.test(text);
  const want = `${String(status)}${open ? ' (open question)' : ''}`;
  const title = (text.split('\n')[0] ?? '').replace(/^# R-\d{3}: /, '').trim();
  if (cells[2] !== title)
    problems.push(`${f}: the index's title is "${String(cells[2])}", the file's heading says "${title}"`);
  if (cells[4] !== want) problems.push(`${f}: the index says "${String(cells[4])}", the file says "${want}"`);
  return { number: Number(digits), problems };
}

// The words that point at the private plan's questions and decisions, in every public file but this one.
const THE_PLANS_WORDS = /\bplan (?:questions?|decisions?)\b/gi;
const walk = (dir: string): string[] =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { withFileTypes: true })
        .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
    : [];
const THE_PUBLIC_FILES = [
  path.join(ROOT, 'CLAUDE.md'),
  ...['docs', 'src', 'tests'].flatMap((d) => walk(path.join(ROOT, d))),
].filter((f) => f !== import.meta.filename && /\.(md|ts|mts|js|mjs|cjs|json|html|css|sql|txt)$/.test(f));

describe('the rulings are numbered, filled in, indexed and enforced by tests that run', () => {
  test('docs/rulings/README.md is there, and the levels are read', () => {
    expect(fs.existsSync(README), 'docs/rulings/README.md is missing').toBe(true);
    expect(LEVELS.length, 'tests/setup/the-test-levels.mts: no LEVELS').toBeGreaterThan(0);
  });

  test('each ruling is named, titled and filled in, its tests run, and the index lists it once with its status', () => {
    const found = THE_RULINGS.map(whatIsWrongWithARuling);
    const numbers = found.flatMap((r) => (r.number === null ? [] : [r.number]));
    const numbering = numbers.flatMap((n, i) =>
      n === i + 1
        ? []
        : [`numbering: expected R-${String(i + 1).padStart(3, '0')}, found R-${String(n).padStart(3, '0')}`],
    );
    const listed = (INDEX.match(/^\| \[R-\d{3}\]/gm) ?? []).length;
    const theCount =
      listed === THE_RULINGS.length
        ? []
        : [`the index lists ${String(listed)} rulings; there are ${String(THE_RULINGS.length)} files`];
    expect([...found.flatMap((r) => r.problems), ...numbering, ...theCount]).toEqual([]);
    expect(THE_RULINGS.length).toBeGreaterThan(150);
  });

  test("the README's index links each topic's file once, and holds no ruling's row itself", () => {
    expect(THE_TOPICS_FILES.length, 'docs/rulings/: no the-index-<topic>.md file').toBeGreaterThan(0);
    const linkedTwice = THE_TOPICS_LINKED.filter((f, i) => THE_TOPICS_LINKED.indexOf(f) !== i);
    expect([
      ...THE_TOPICS_FILES.filter((f) => !THE_TOPICS_LINKED.includes(f)).map(
        (f) => `${f}: not linked from the README's index`,
      ),
      ...THE_TOPICS_LINKED.filter((f) => !THE_TOPICS_FILES.includes(f)).map(
        (f) => `the README's index links ${f}, not a file`,
      ),
      ...linkedTwice.map((f) => `the README's index links ${f} twice`),
      ...(THE_README.match(/^\| \[R-\d{3}\].*$/gm) ?? []).map(
        (row) => `the README holds a ruling's row: ${row.slice(0, 40)}`,
      ),
    ]).toEqual([]);
  });

  test('CLAUDE.md points at docs/rulings/', () => {
    expect(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')).toContain('docs/rulings/');
  });

  test("no public file points at the plan's questions or decisions", () => {
    const found = THE_PUBLIC_FILES.flatMap((f) =>
      fs
        .readFileSync(f, 'utf8')
        .split('\n')
        .flatMap((line, i) =>
          (line.match(THE_PLANS_WORDS) ?? []).map(
            (m) =>
              `${path.relative(ROOT, f)}:${String(i + 1)} says "${m}": state the question in one line, then the answer`,
          ),
        ),
    );
    expect(found).toEqual([]);
  });
});
