// The Stop hook's last message (tools/hooks/before-stop.ts, GIVE_UP: what the agent says when `npm run check` still
// fails after the hook has stopped it three times) is the sentence CLAUDE.md tells the agent to say, word for word.
// Without it the two drift apart: the hook once told the agent to name one person, while CLAUDE.md said "tell a
// maintainer".
// - The words are read from CLAUDE.md (the quoted sentence after "after three tries, say"), so the test holds no copy
//   of them, and a change to either side alone fails.
// - The sentence names a role, never a person: none of the roles table's people is in it.
// Level 1 (unit): it imports the hook's constant. Static would have to read the constant out of the hook's source.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { GIVE_UP } from '../../tools/hooks/before-stop.ts';

const ROOT = path.resolve(import.meta.dirname, '../..');
const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');

/** CLAUDE.md's text, with each line break and run of spaces read as one space (a sentence can wrap). */
const CLAUDE_MD = read('CLAUDE.md').replace(/\s+/g, ' ');
const QUOTED = /after three tries, say "([^"]+)"/.exec(CLAUDE_MD)?.[1];

/** The roles table's people: the first word of each "Who" cell that gives a GitHub login, and the login. */
const PEOPLE = read('docs/ways-of-working/who-does-what-the-roles-the-review-by-kind-and-the-owners-keys.md')
  .split('\n')
  .filter((line) => line.startsWith('|') && line.includes('GitHub `'))
  .flatMap((row) => {
    const who = row.split('|')[2]?.trim() ?? '';
    return [/^([A-Z][a-z]+)\b/.exec(who)?.[1], /GitHub `([^`]+)`/.exec(who)?.[1]].filter(
      (word): word is string => word !== undefined,
    );
  });

describe("the Stop hook's last message is the words CLAUDE.md quotes", () => {
  test('CLAUDE.md quotes the sentence to say after three tries', () => {
    expect(QUOTED, 'CLAUDE.md: \'after three tries, say "…"\'').toBeDefined();
  });

  test('the hook gives the agent the same words', () => {
    expect(GIVE_UP).toBe(QUOTED);
  });

  test('the words name a role, not a person of the roles table', () => {
    expect(PEOPLE.length).toBeGreaterThanOrEqual(2);
    const named = PEOPLE.filter((word) => new RegExp(`\\b${word}\\b`, 'i').test(GIVE_UP));
    expect(named).toEqual([]);
  });
});
