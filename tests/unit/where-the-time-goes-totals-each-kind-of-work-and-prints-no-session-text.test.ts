// Where the time goes (B-48c, tools/where-the-time-goes/): a transcript's time is summed by kind of work, and the
// table holds totals only, never a command or any text of a session (a session may hold a player's report).
// - A shell command's kind: the first kind that matches (a sleep, the tests, the lint, the type check, CI's `gh`, git);
//   another tool by its name; a question to the person as a person's wait.
// - A made-up transcript: a call's time runs from the agent's step to its result; the model's from a result to the
//   next step; a person's from the agent's reply to their message, only when Claude Code marks it a person's
//   (origin "human"), not a finished task's notice, and only in a main session, under 2 hours.
// - A PowerShell command is counted by its kind, as a Bash one is.
// - The table names the kinds and the hours, and none of the transcript's commands or words; the kinds under 0.1 h
//   share one line.
// - The sessions folders: the main checkout's and each worktree's, from either; never another repository's whose
//   path starts the same.
// Level 1 (unit): plain text through the tool's functions. Static can't: the totals are computed.
import { describe, expect, test } from 'vitest';
import {
  addTheTimeOfATranscript,
  noTotals,
  theKindOfACall,
  theSessionsFolders,
  theTable,
} from '../../tools/where-the-time-goes/where-the-time-goes.ts';

const at = (s: number) => new Date(Date.UTC(2026, 11, 8, 9, 0, s)).toISOString();
const agent = (s: number, ...uses: { id: string; name: string; input: unknown }[]) =>
  JSON.stringify({
    type: 'assistant',
    timestamp: at(s),
    message: { content: [{ type: 'text', text: 'working' }, ...uses.map((u) => ({ type: 'tool_use', ...u }))] },
  });
const result = (s: number, id: string) =>
  JSON.stringify({
    type: 'user',
    timestamp: at(s),
    message: { content: [{ type: 'tool_result', tool_use_id: id, content: 'out' }] },
  });
const said = (s: number, kind: string, text: string) =>
  JSON.stringify({ type: 'user', timestamp: at(s), origin: { kind }, message: { content: text } });

describe("a call's kind", () => {
  test.each([
    ['npm test', 'the tests'],
    ['npx vitest run --project unit tests/unit/a.test.ts', 'the tests'],
    ['npx eslint .', 'lint'],
    ['npx tsc --noEmit', 'the type check'],
    ['gh pr checks 12 --watch', 'CI and pull requests (gh)'],
    ['sleep 60 && gh pr checks 12', 'waiting (sleep, a loop)'],
    ['git status', 'git'],
    ['ls', 'other commands'],
  ])('%s: %s', (command, kind) => {
    expect(theKindOfACall('Bash', { command })).toBe(kind);
  });

  test('another tool by its name; a question as a wait for a person', () => {
    expect(theKindOfACall('Edit', { file_path: 'a.ts' })).toBe('Edit');
    expect(theKindOfACall('AskUserQuestion', {})).toBe('waiting for a person (a question)');
  });

  test("a PowerShell command by its kind, as a shell's (Windows' agents run both)", () => {
    expect(theKindOfACall('PowerShell', { command: 'npx vitest run tests/static' })).toBe('the tests');
    expect(theKindOfACall('PowerShell', { command: 'Get-ChildItem' })).toBe('other commands');
  });
});

describe("a transcript's time", () => {
  const transcript = [
    said(0, 'human', 'Lady Ashgrove of Thornvale asks: please speed things up'),
    agent(10, { id: 'a', name: 'Bash', input: { command: 'npx eslint .' } }),
    result(70, 'a'),
    agent(75, { id: 'b', name: 'Bash', input: { command: 'npm test' } }),
    result(195, 'b'),
    agent(200),
    said(500, 'task-notification', '<task-notification>a background task finished</task-notification>'),
    agent(510),
    said(810, 'human', 'thanks'),
    'not json',
  ].join('\n');

  test('each call by its kind, the model between, and the person only for their own message', () => {
    const totals = addTheTimeOfATranscript(noTotals(), transcript, '2026-12-08', false);
    expect(Object.fromEntries(totals.byKind)).toEqual({
      lint: { seconds: 60, calls: 1 },
      'the tests': { seconds: 120, calls: 1 },
    });
    // the model: 10 (after the person) + 5 + 5 (after each result) + 10 (after the notice)
    expect(totals.modelSeconds).toBe(30);
    // the person: from the last step (510) to their message (810); the notice's 300 s is no person's
    expect(totals.waitingForAPersonSeconds).toBe(300);
  });

  test("a helper agent's transcript counts no person's wait, and entries before `since` count nothing", () => {
    expect(addTheTimeOfATranscript(noTotals(), transcript, '2026-12-08', true).waitingForAPersonSeconds).toBe(0);
    expect(addTheTimeOfATranscript(noTotals(), transcript, '2026-12-09', false).byKind.size).toBe(0);
  });

  test("the table names the kinds and the hours, and none of the session's commands or words", () => {
    const table = theTable(addTheTimeOfATranscript(noTotals(), transcript, '2026-12-08', false));
    // its two calls (60 s and 120 s) are each under 0.1 h: one line
    expect(table).toContain('2 other kinds, under 0.1 h each: 0.1 h, 2 calls');
    for (const words of ['npx eslint', 'npm test', 'Ashgrove', 'Thornvale', 'speed things up', 'thanks', 'background'])
      expect(table).not.toContain(words);
  });

  test('the kinds under 0.1 h are one line, so the table stays short', () => {
    const totals = noTotals();
    totals.byKind.set('the tests', { seconds: 7200, calls: 10 });
    totals.byKind.set('Grep', { seconds: 30, calls: 40 });
    totals.byKind.set('Glob', { seconds: 20, calls: 4 });
    const table = theTable(totals);
    expect(table).toContain('the tests');
    expect(table).not.toContain('Grep');
    expect(table).toContain('2 other kinds, under 0.1 h each: 0.0 h, 44 calls');
  });
});

describe("this repository's sessions folders", () => {
  const names = [
    'C--work-kingdoms-call',
    'C--work-kingdoms-call--claude-worktrees-b-09b-good-part-1-f94c80',
    'C--work-kingdoms-call--claude-worktrees-upbeat-mahavira-61f0b9',
    'C--work-kingdoms-call-old',
    'C--work-another-game',
  ];

  test("the main checkout's folder and each worktree's, from either", () => {
    const all = [names[0], names[1], names[2]];
    expect(theSessionsFolders('C:/work/kingdoms-call', names)).toEqual(all);
    expect(theSessionsFolders('C:/work/kingdoms-call/.claude/worktrees/upbeat-mahavira-61f0b9', names)).toEqual(all);
    const aWindowsWorktree = String.raw`C:\work\kingdoms-call\.claude\worktrees\b-09b-good-part-1-f94c80`;
    expect(theSessionsFolders(aWindowsWorktree, names)).toEqual(all);
  });

  test('another repository whose path starts the same is not this one', () => {
    expect(theSessionsFolders('C:/work/kingdoms-call', names)).not.toContain('C--work-kingdoms-call-old');
  });
});
