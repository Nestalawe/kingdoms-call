// Where an agent's time goes: reads this repository's Claude Code sessions on this computer (each session's transcript,
// and its helper agents' under it) and prints the hours spent on each kind of work: the tests, the lint, the type
// check, the balance matrix, CI, waiting for a person, the model's own time. It prints totals only: never a command,
// a file's name or any text of a session, which may hold a player's report (CLAUDE.md, "Never" 4).
//
// npx tsx tools/where-the-time-goes/where-the-time-goes.ts [--since YYYY-MM-DD] [--dir <sessions folder>]
//
// The sessions folders are Claude Code's: ~/.claude/projects/<a folder's path, each character but a letter or a
// digit written as "-">, one for the main checkout and one for each of its worktrees, inside the checkout
// (.claude/worktrees/<name>) or in a folder elsewhere; it reads them all, from any of them. A shell command, Bash's or PowerShell's, is counted by its kind; the kinds under
// 0.1 h share one line. --since defaults to seven days ago. A call's time runs from the agent asking for it to its
// result; a background command's to the notice that it ended, on a line of its own ("..., in the background"), for the
// agent may have worked on meanwhile; the model's time from a result to the agent's next step; a person's from the agent's reply to their next
// message (main sessions only, and a gap under 2 hours: a longer one is a person away, not a wait; a gap over 12
// hours is a night, for the rest). Helper agents run side by side, so the
// hours add up to more than the clock's. The skill `speeding-up-the-work-safely` says what to do with them.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { z } from 'zod';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const A_NIGHT_S = 12 * 3600;
const A_PERSON_AWAY_S = 2 * 3600;

// The kinds of a shell command, the first that matches; a command that runs several is counted as its first kind.
const THE_KINDS_OF_A_COMMAND: readonly (readonly [string, RegExp])[] = [
  ['waiting (sleep, a loop)', /\bsleep\b|\buntil\b/],
  ['the browser specs', /playwright/],
  ["the balance matrix, the league, Claude's turns", /\bbalance\b|claude-turn|\bleague\b/],
  ['npm run check', /npm run check\b|checking-the-code\/check/],
  ['the tests', /\bvitest\b|\bnpm (run )?test\b/],
  ['lint', /eslint|npm run lint\b/],
  ['the type check', /\btsc\b|typecheck/],
  ['formatting', /prettier|npm run format/],
  ['CI and pull requests (gh)', /(^|[\s;&|(])gh\s/],
  ['git', /(^|[\s;&|(])git\s/],
];

/** The kind of one call an agent made: a tool's name, or a shell command's kind. */
export function theKindOfACall(tool: string, input: unknown): string {
  if (tool === 'AskUserQuestion') return 'waiting for a person (a question)';
  if (tool !== 'Bash' && tool !== 'PowerShell') return tool;
  const command = z.object({ command: z.string() }).safeParse(input);
  if (!command.success) return 'other commands';
  return THE_KINDS_OF_A_COMMAND.find(([, pattern]) => pattern.test(command.data.command))?.[0] ?? 'other commands';
}

export interface Totals {
  /** Seconds and calls, by kind. */
  byKind: Map<string, { seconds: number; calls: number }>;
  /** The model's own time: from a result or a message to the agent's next step. */
  modelSeconds: number;
  /** A person's time: from the agent's reply to their next message. */
  waitingForAPersonSeconds: number;
  /** The background commands whose end isn't written (the session stopped first): they have no time. */
  backgroundCommandsWithNoEnd: number;
}

export const noTotals = (): Totals => ({
  byKind: new Map(),
  modelSeconds: 0,
  waitingForAPersonSeconds: 0,
  backgroundCommandsWithNoEnd: 0,
});

const aBlock = z.looseObject({ type: z.string() });
const aToolUse = z.object({ type: z.literal('tool_use'), id: z.string(), name: z.string(), input: z.unknown() });
const aToolResult = z.object({
  type: z.literal('tool_result'),
  tool_use_id: z.string(),
  content: z.unknown().optional(),
});
const anEntry = z.looseObject({
  type: z.string(),
  timestamp: z.string(),
  message: z.looseObject({ content: z.union([z.string(), z.array(aBlock)]) }).optional(),
  origin: z.looseObject({ kind: z.string() }).optional(),
  content: z.unknown().optional(),
  attachment: z.looseObject({ prompt: z.unknown().optional() }).optional(),
});

/** What Claude Code answers at once for a command that runs on in the background: asked for there, or moved there. */
const WENT_TO_THE_BACKGROUND =
  /^Command (running in background|was moved to the background|did not complete within .{1,40} and was moved)/;
const theTextOf = z.union([
  z.string(),
  z.array(z.looseObject({ text: z.string() })).transform((t) => t[0]?.text ?? ''),
]);
const wentToTheBackground = (content: unknown) =>
  WENT_TO_THE_BACKGROUND.test(theTextOf.safeParse(content).data?.trimStart() ?? '');

/** The call a notice says has ended, or null. A main session's transcript has the notice as it arrives (a queue's
 *  entry) and again as a message; a helper's as an attachment. One with no status is sent while the command runs. */
function theCallThatEnded(entry: z.infer<typeof anEntry>): string | null {
  for (const text of [entry.content, entry.attachment?.prompt, entry.message?.content]) {
    if (typeof text !== 'string' || !text.trimStart().startsWith('<task-notification>')) continue;
    if (text.includes('<status>')) return /<tool-use-id>([^<]+)</.exec(text)?.[1] ?? null;
  }
  return null;
}

/** One transcript's time, added to `totals`: its entries from `since` (an ISO date) on. A helper agent's transcript
 *  counts no person's wait (no person talks to it). A line that isn't an entry is passed over. */
export function addTheTimeOfATranscript(totals: Totals, text: string, since: string, aHelper: boolean): Totals {
  const asked = new Map<string, { at: number; kind: string }>();
  const inTheBackground = new Map<string, { at: number; kind: string }>();
  const count = (kind: string, seconds: number) => {
    if (seconds > A_NIGHT_S) return;
    const sum = totals.byKind.get(kind) ?? { seconds: 0, calls: 0 };
    totals.byKind.set(kind, { seconds: sum.seconds + seconds, calls: sum.calls + 1 });
  };
  let last: { at: number; was: 'the agent' | 'a result' | 'a person' } | null = null;
  for (const line of text.split('\n')) {
    let json: unknown;
    try {
      json = JSON.parse(line);
    } catch {
      continue;
    }
    const entry = anEntry.safeParse(json);
    if (!entry.success || entry.data.timestamp < since) continue;
    const at = Date.parse(entry.data.timestamp) / 1000;
    const content = entry.data.message?.content;
    const blocks = Array.isArray(content) ? content : [];
    const ended = theCallThatEnded(entry.data);
    const command = ended === null ? undefined : inTheBackground.get(ended);
    if (ended !== null && command) {
      inTheBackground.delete(ended);
      count(`${command.kind}, in the background`, at - command.at);
    }
    if (entry.data.type === 'assistant') {
      if (last && last.was !== 'the agent' && at - last.at < A_NIGHT_S) totals.modelSeconds += at - last.at;
      for (const block of blocks) {
        const use = aToolUse.safeParse(block);
        if (use.success) asked.set(use.data.id, { at, kind: theKindOfACall(use.data.name, use.data.input) });
      }
      last = { at, was: 'the agent' };
    } else if (entry.data.type === 'user') {
      let aResult = false;
      for (const block of blocks) {
        const result = aToolResult.safeParse(block);
        const call = result.success ? asked.get(result.data.tool_use_id) : undefined;
        if (!result.success || !call) continue;
        asked.delete(result.data.tool_use_id);
        aResult = true;
        if (wentToTheBackground(result.data.content)) inTheBackground.set(result.data.tool_use_id, call);
        else if (call.kind !== 'Agent') count(call.kind, at - call.at);
      }
      // a person's own message: not a result, nor a notice Claude Code or another session sends (a finished
      // background task, a heartbeat, a hook's or another session's message), which carry another origin
      const aPerson = !aResult && entry.data.origin?.kind === 'human';
      if (aPerson && !aHelper && last?.was === 'the agent' && at - last.at < A_PERSON_AWAY_S)
        totals.waitingForAPersonSeconds += at - last.at;
      last = { at, was: aPerson ? 'a person' : 'a result' };
    }
  }
  totals.backgroundCommandsWithNoEnd += inTheBackground.size;
  return totals;
}

/** Under this, a kind is counted in one line with the other small ones. */
const A_SMALL_KIND_S = 0.05 * 3600;

/** The totals as a table, the longest kind first: hours, share of the calls' time, calls, the average call. The kinds
 *  that round to under 0.1 h share one last line. */
export function theTable(totals: Totals): string {
  const all = [...totals.byKind.values()].reduce((sum, k) => sum + k.seconds, 0) || 1;
  const hours = (s: number) => (s / 3600).toFixed(1).padStart(6);
  const kinds = [...totals.byKind.entries()].sort(([a, x], [b, y]) => y.seconds - x.seconds || a.localeCompare(b));
  const small = kinds.filter(([, k]) => k.seconds < A_SMALL_KIND_S).map(([, k]) => k);
  const rows = kinds
    .filter(([, k]) => k.seconds >= A_SMALL_KIND_S)
    .map(
      ([kind, k]) =>
        `${hours(k.seconds)} h ${((100 * k.seconds) / all).toFixed(0).padStart(3)}%  ${String(k.calls).padStart(5)} calls, ` +
        `${String(Math.round(k.seconds / k.calls)).padStart(4)} s each  ${kind}`,
    );
  return [
    `The model's own time: ${hours(totals.modelSeconds).trim()} h. Waiting for a person (gaps under 2 h): ${hours(totals.waitingForAPersonSeconds).trim()} h.`,
    'The calls, by kind (helper agents run side by side, so these add up to more than the clock):',
    ...rows,
    ...(small.length > 0
      ? [
          `${String(small.length)} other kinds, under 0.1 h each: ` +
            `${hours(small.reduce((s, k) => s + k.seconds, 0)).trim()} h, ` +
            `${String(small.reduce((s, k) => s + k.calls, 0))} calls`,
        ]
      : []),
    ...(totals.backgroundCommandsWithNoEnd > 0
      ? [`${String(totals.backgroundCommandsWithNoEnd)} background commands whose end isn't written: no time counted`]
      : []),
  ].join('\n');
}

/** Claude Code's name for a folder's sessions: each character but a letter or a digit written as "-". */
const theNameOf = (folder: string) => folder.replace(/[^a-zA-Z0-9]/g, '-');

/** A path to compare: "/" between its folders, no case (Windows writes one path in several ways). */
const toCompare = (folder: string) => folder.replaceAll('\\', '/').replace(/\/$/, '').toLowerCase();

/** One of Claude Code's sessions folders: its name, and the folder its first session started in, where it says. */
export interface ASessionsFolder {
  name: string;
  startedIn: string | null;
}

/** Of Claude Code's sessions folders, this repository's: the main checkout's (the first of git's `worktrees`) and each
 *  worktree's. A worktree since removed is known by where it stood: in the checkout's .claude/worktrees, or in a
 *  folder that holds a worktree git still lists and has the checkout's own name (the desktop app keeps its worktrees
 *  in <a folder of the person's choice>/<the checkout's name>/). */
export function theSessionsFolders(worktrees: readonly string[], folders: readonly ASessionsFolder[]): string[] {
  const [checkout = ''] = worktrees;
  const paths = worktrees.map(toCompare);
  const theCheckoutsName = path.posix.basename(paths[0] ?? '');
  const homes = paths
    .map((p) => path.posix.dirname(p))
    .filter((home) => path.posix.basename(home) === theCheckoutsName);
  const isOurs = ({ name, startedIn }: ASessionsFolder) => {
    if (name === theNameOf(checkout) || name.startsWith(`${theNameOf(checkout)}--claude-worktrees-`)) return true;
    const started = startedIn === null ? null : toCompare(startedIn);
    return started !== null && (paths.includes(started) || homes.some((home) => started.startsWith(`${home}/`)));
  };
  return folders.filter(isOurs).map((f) => f.name);
}

/** The worktrees git lists for this repository, the main checkout first. */
function theWorktrees(): string[] {
  const list = execFileSync('git', ['worktree', 'list', '--porcelain'], { cwd: ROOT, encoding: 'utf8' });
  return [...list.matchAll(/^worktree (.+)$/gm)].map((m) => m[1] ?? '');
}

/** The folder a sessions folder's first session started in: the first `cwd` its transcripts give. */
function whereItStarted(dir: string): string | null {
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.jsonl'))) {
    const cwd = /"cwd":("(?:[^"\\]|\\.)*")/.exec(fs.readFileSync(path.join(dir, file), 'utf8'))?.[1];
    if (cwd) return z.string().parse(JSON.parse(cwd));
  }
  return null;
}

/** This repository's sessions folders on this computer. */
function theFoldersToRead(): string[] {
  if (!fs.existsSync(THE_PROJECTS)) return [];
  const folders = fs
    .readdirSync(THE_PROJECTS, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => ({ name: d.name, startedIn: whereItStarted(path.join(THE_PROJECTS, d.name)) }));
  return theSessionsFolders(theWorktrees(), folders).map((n) => path.join(THE_PROJECTS, n));
}

const THE_PROJECTS = path.join(os.homedir(), '.claude', 'projects');

function main(args: string[]): number {
  const flag = (name: string) => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const since = flag('--since') ?? new Date(Date.now() - 7 * 86_400_000).toISOString().slice(0, 10);
  const given = flag('--dir');
  const dirs = given ? [given] : theFoldersToRead();
  if (dirs.length === 0 || !dirs.every((d) => fs.existsSync(d))) {
    console.error(`No sessions folder for this repository under ${THE_PROJECTS}: give one with --dir.`);
    return 1;
  }
  const totals = noTotals();
  const files = dirs.flatMap((dir) =>
    fs
      .readdirSync(dir, { recursive: true, encoding: 'utf8' })
      .filter((f) => f.endsWith('.jsonl'))
      .sort()
      .map((f) => ({ file: path.join(dir, f), aHelper: f.includes('subagents') }))
      // one last written before `since` has nothing from it on: not worth its reading (they run to gigabytes)
      .filter(({ file }) => fs.statSync(file).mtime.toISOString() >= since),
  );
  for (const { file, aHelper } of files) addTheTimeOfATranscript(totals, fs.readFileSync(file, 'utf8'), since, aHelper);
  console.log(`${String(files.length)} transcripts in ${String(dirs.length)} folders, from ${since}.`);
  console.log(theTable(totals));
  return 0;
}

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) process.exitCode = main(process.argv.slice(2));
