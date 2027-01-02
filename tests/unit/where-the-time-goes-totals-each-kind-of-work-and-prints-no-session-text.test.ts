// Where the time goes (tools/where-the-time-goes/): a transcript's time is summed by kind of work, and the
// table holds totals only, never a command or any text of a session (a session may hold a player's report).
// - A shell command's kind: the first kind that matches (a sleep, the tests, the lint, the type check, CI's `gh`, git);
//   another tool by its name; a question to the person as a person's wait.
// - A made-up transcript: a call's time runs from the agent's step to its result; the model's from a result to the
//   next step; a person's from the agent's reply to their message, only when Claude Code marks it a person's
//   (origin "human"), not a finished task's notice, and only in a main session, under 2 hours.
// - A PowerShell command is counted by its kind, as a Bash one is.
// - The table names the kinds and the hours, and none of the transcript's commands or words; the kinds under 0.1 h
//   share one line.
// - A background command: its time runs to the notice that it ended, not to the result that says it started, in a
//   main session and a helper's; asked for in the background or moved there later; on its own line of the table. One
//   whose end isn't written is counted in one line, without a time.
// - The sessions folders: the main checkout's and each worktree's, inside the checkout or outside it, one since
//   removed too; never another repository's whose path starts the same.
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
/** A background command's first result: it comes at once, and says where the command went. */
const wentToTheBackground = (s: number, id: string, words: string) =>
  JSON.stringify({
    type: 'user',
    timestamp: at(s),
    message: { content: [{ type: 'tool_result', tool_use_id: id, content: words }] },
  });
const notice = (id: string, status = '<status>completed</status>') =>
  `<task-notification>\n<task-id>t1</task-id>\n<tool-use-id>${id}</tool-use-id>\n${status}\n</task-notification>`;
/** The notice that a background command ended, as a main session's transcript has it when it arrives. */
const ended = (s: number, id: string) =>
  JSON.stringify({ type: 'queue-operation', operation: 'enqueue', timestamp: at(s), content: notice(id) });
/** The same notice as a helper's transcript has it. */
const endedForAHelper = (s: number, id: string) =>
  JSON.stringify({ type: 'attachment', timestamp: at(s), attachment: { type: 'queued_command', prompt: notice(id) } });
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

describe("a background command's time", () => {
  const theTests = { id: 'a', name: 'Bash', input: { command: 'npm test' } };
  const STARTED = 'Command running in background with ID: t1.';

  test.each([
    ['asked for in the background', STARTED],
    [
      'moved there by its time limit',
      'Command did not complete within its 120s timeout and was moved to the background',
    ],
    ['moved there by a message', 'Command was moved to the background (ID: t1)'],
  ])('%s: it runs to the notice of its end', (_, words) => {
    const transcript = [agent(0, theTests), wentToTheBackground(1, 'a', words), agent(5), ended(600, 'a')].join('\n');
    const totals = addTheTimeOfATranscript(noTotals(), transcript, '2026-12-08', false);
    expect(Object.fromEntries(totals.byKind)).toEqual({
      'the tests, in the background': { seconds: 600, calls: 1 },
    });
    // the model: from the first result to its next step; the notice itself is no step
    expect(totals.modelSeconds).toBe(4);
  });

  test("a helper's runs to its own form of the notice, and one written twice counts once", () => {
    const transcript = [
      agent(0, theTests),
      wentToTheBackground(1, 'a', STARTED),
      endedForAHelper(300, 'a'),
      endedForAHelper(400, 'a'),
    ].join('\n');
    const totals = addTheTimeOfATranscript(noTotals(), transcript, '2026-12-08', true);
    expect(totals.byKind.get('the tests, in the background')).toEqual({ seconds: 300, calls: 1 });
  });

  test('a notice with no status, sent while the command still runs, is not its end', () => {
    const stillRunning = JSON.stringify({ type: 'queue-operation', timestamp: at(50), content: notice('a', '') });
    const transcript = [agent(0, theTests), wentToTheBackground(1, 'a', STARTED), stillRunning, ended(90, 'a')];
    const totals = addTheTimeOfATranscript(noTotals(), transcript.join('\n'), '2026-12-08', false);
    expect(totals.byKind.get('the tests, in the background')).toEqual({ seconds: 90, calls: 1 });
  });

  test("one whose end isn't written has no time, and the table says how many there are", () => {
    const transcript = [agent(0, theTests), wentToTheBackground(1, 'a', STARTED)].join('\n');
    const totals = addTheTimeOfATranscript(noTotals(), transcript, '2026-12-08', false);
    expect(totals.byKind.size).toBe(0);
    expect(theTable(totals)).toContain("1 background commands whose end isn't written: no time counted");
  });
});

describe("this repository's sessions folders", () => {
  const CHECKOUT = 'C:/work/kingdoms-call';
  // the worktrees git lists: the main checkout first, one inside it, one in a folder of worktrees elsewhere
  const worktrees = [
    CHECKOUT,
    `${CHECKOUT}/.claude/worktrees/upbeat-mahavira-61f0b9`,
    'E:/Trees/kingdoms-call/kind-hopper',
  ];
  const folder = (name: string, startedIn: string | null) => ({ name, startedIn });

  test("the main checkout's, and each worktree's inside it, one since removed too", () => {
    const ours = [
      folder('C--work-kingdoms-call', String.raw`C:\work\kingdoms-call`),
      folder('C--work-kingdoms-call--claude-worktrees-b-09b-good-part-1-f94c80', null),
      folder('C--work-kingdoms-call--claude-worktrees-upbeat-mahavira-61f0b9', null),
    ];
    expect(theSessionsFolders(worktrees, ours)).toEqual(ours.map((f) => f.name));
  });

  test("a worktree's outside the checkout, one since removed too", () => {
    const ours = [
      folder('E--Trees-kingdoms-call-kind-hopper', String.raw`E:\Trees\kingdoms-call\kind-hopper`),
      folder('E--Trees-kingdoms-call-gone-since', String.raw`e:\Trees\kingdoms-call\gone-since`),
    ];
    expect(theSessionsFolders(worktrees, ours)).toEqual(ours.map((f) => f.name));
  });

  test('another repository whose path starts the same is not this one', () => {
    const others = [
      folder('C--work-kingdoms-call-old', String.raw`C:\work\kingdoms-call-old`),
      folder('C--work-another-game', String.raw`C:\work\another-game`),
      folder('E--Trees-kingdoms-call-old-kind-hopper', String.raw`E:\Trees\kingdoms-call-old\kind-hopper`),
      folder('E--Trees-another-game-kind-hopper', String.raw`E:\Trees\another-game\kind-hopper`),
    ];
    expect(theSessionsFolders(worktrees, others)).toEqual([]);
  });

  test("a worktree beside other projects makes none of its neighbours this repository's", () => {
    const beside = [CHECKOUT, 'C:/work/kingdoms-call-hero-hire'];
    const folders = [
      folder('C--work-kingdoms-call-hero-hire', String.raw`C:\work\kingdoms-call-hero-hire`),
      folder('C--work-another-game', String.raw`C:\work\another-game`),
    ];
    expect(theSessionsFolders(beside, folders)).toEqual(['C--work-kingdoms-call-hero-hire']);
  });
});
