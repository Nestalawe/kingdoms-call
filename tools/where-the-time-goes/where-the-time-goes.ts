// Where an agent's time goes: reads this repository's Claude Code sessions on this computer (each session's transcript,
// and its helper agents' under it) and prints the hours spent on each kind of work: the tests, the lint, the type
// check, the balance matrix, CI, waiting for a person, the model's own time. It prints totals only: never a command,
// a file's name or any text of a session, which may hold a player's report (CLAUDE.md, "Never" 4).
//
// npx tsx tools/where-the-time-goes/where-the-time-goes.ts [--since YYYY-MM-DD] [--dir <sessions folder>]
//
// The sessions folders are Claude Code's: ~/.claude/projects/<a folder's path, each character but a letter or a
// digit written as "-">, one for the main checkout and one for each of its worktrees (.claude/worktrees/<name>); it
// reads them all, from either. A shell command, Bash's or PowerShell's, is counted by its kind; the kinds under
// 0.1 h share one line. --since defaults to seven days ago. A call's time runs from the agent asking for it to its
// result; the model's time from a result to the agent's next step; a person's from the agent's reply to their next
// message (main sessions only, and a gap under 2 hours: a longer one is a person away, not a wait; a gap over 12
// hours is a night, for the rest). Helper agents run side by side, so the
// hours add up to more than the clock's. The skill `speeding-up-the-work-safely` says what to do with them.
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
}

export const noTotals = (): Totals => ({ byKind: new Map(), modelSeconds: 0, waitingForAPersonSeconds: 0 });

const aBlock = z.looseObject({ type: z.string() });
const aToolUse = z.object({ type: z.literal('tool_use'), id: z.string(), name: z.string(), input: z.unknown() });
const aToolResult = z.object({ type: z.literal('tool_result'), tool_use_id: z.string() });
const anEntry = z.looseObject({
  type: z.string(),
  timestamp: z.string(),
  message: z.looseObject({ content: z.union([z.string(), z.array(aBlock)]) }).optional(),
  origin: z.looseObject({ kind: z.string() }).optional(),
});

/** One transcript's time, added to `totals`: its entries from `since` (an ISO date) on. A helper agent's transcript
 *  counts no person's wait (no person talks to it). A line that isn't an entry is passed over. */
export function addTheTimeOfATranscript(totals: Totals, text: string, since: string, aHelper: boolean): Totals {
  const asked = new Map<string, { at: number; kind: string }>();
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
        if (call.kind === 'Agent' || at - call.at > A_NIGHT_S) continue;
        const sum = totals.byKind.get(call.kind) ?? { seconds: 0, calls: 0 };
        totals.byKind.set(call.kind, { seconds: sum.seconds + at - call.at, calls: sum.calls + 1 });
      }
      // a person's own message: not a result, nor a notice Claude Code or another session sends (a finished
      // background task, a heartbeat, a hook's or another session's message), which carry another origin
      const aPerson = !aResult && entry.data.origin?.kind === 'human';
      if (aPerson && !aHelper && last?.was === 'the agent' && at - last.at < A_PERSON_AWAY_S)
        totals.waitingForAPersonSeconds += at - last.at;
      last = { at, was: aPerson ? 'a person' : 'a result' };
    }
  }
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
  ].join('\n');
}

/** Claude Code's name for a folder's sessions: each character but a letter or a digit written as "-". */
const theNameOf = (folder: string) => folder.replace(/[^a-zA-Z0-9]/g, '-');

/** Of Claude Code's sessions folders (`names`), this repository's: the main checkout's and each of its worktrees'
 *  (`<checkout>/.claude/worktrees/<name>`), whichever of them `root` is. */
export function theSessionsFolders(root: string, names: readonly string[]): string[] {
  const checkout = theNameOf(root.replace(/[\\/]\.claude[\\/]worktrees[\\/][^\\/]+[\\/]?$/, ''));
  return names.filter((n) => n === checkout || n.startsWith(`${checkout}--claude-worktrees-`));
}

const THE_PROJECTS = path.join(os.homedir(), '.claude', 'projects');

function main(args: string[]): number {
  const flag = (name: string) => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const since = flag('--since') ?? new Date(Date.now() - 7 * 86_400_000).toISOString().slice(0, 10);
  const given = flag('--dir');
  const dirs = given
    ? [given]
    : fs.existsSync(THE_PROJECTS)
      ? theSessionsFolders(ROOT, fs.readdirSync(THE_PROJECTS)).map((n) => path.join(THE_PROJECTS, n))
      : [];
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
      .map((f) => ({ file: path.join(dir, f), aHelper: f.includes('subagents') })),
  );
  for (const { file, aHelper } of files) addTheTimeOfATranscript(totals, fs.readFileSync(file, 'utf8'), since, aHelper);
  console.log(`${String(files.length)} transcripts in ${String(dirs.length)} folders, from ${since}.`);
  console.log(theTable(totals));
  return 0;
}

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) process.exitCode = main(process.argv.slice(2));
