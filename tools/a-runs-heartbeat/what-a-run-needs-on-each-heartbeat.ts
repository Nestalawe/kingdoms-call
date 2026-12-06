// npx tsx tools/a-runs-heartbeat/what-a-run-needs-on-each-heartbeat.ts --log <the run's log> --session <the session's
// folder> [--quiet-after-minutes N] [--now <ISO time>]: what a run no one watches needs on a heartbeat, in the order
// docs/ways-of-working/a-run-no-one-watches-before-leaving-it-its-heartbeat-and-its-note.md gives the cases.
//
// It reads, and never writes:
// - the run's log, a text file: a line `heartbeat job <id>` names the recurring job, a line that is only `run ended`
//   ends the run, and its last line says where the run stands;
// - the session's folder, as Claude Code keeps it: the conductor's transcript beside it (`<folder>.jsonl`), and each
//   agent's in `<folder>/subagents/agent-<id>.jsonl`, with its description in `agent-<id>.meta.json`. A transcript is
//   one JSON entry a line; each entry has its time, and an entry the service failed on says `isApiErrorMessage`.
//   Claude Code keeps a session's folder in the projects folder under `.claude` in the user's home folder (on Windows,
//   under %USERPROFILE%), in a folder named from the clone's path. These fields aren't a published format: a new
//   version of Claude Code can change them, and the test's made-up transcripts say which ones this tool needs.
//
// Each agent is finished (it called SubagentHandback, the tool that hands its report back: the only sign read),
// stopped by an error (its last entry is one), quiet (no entry for longer than --quiet-after-minutes, 30 unless
// given), or working. It prints a line for each case that needs the conductor, or one line saying none does. Every
// path comes from the arguments, and it starts no program, so it runs the same on Windows, macOS and Linux.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

export type AnAgentsState = 'finished' | 'stopped by an error' | 'quiet' | 'working';

export interface ATranscriptOnTheBeat {
  state: AnAgentsState;
  lastStep: string;
  minutesSince: number;
}

export interface AnAgentOnTheBeat extends ATranscriptOnTheBeat {
  id: string;
  description: string;
}

export interface TheBeat {
  runEnded: boolean;
  heartbeatJob: string | undefined;
  logsLastLine: string;
  conductor: ATranscriptOnTheBeat | undefined;
  agents: AnAgentOnTheBeat[];
}

export interface WhereTheBeatReads {
  log: string;
  session: string;
  now: string;
  quietAfterMinutes: number;
}

const anEntry = z.object({
  type: z.string().optional(),
  timestamp: z.string().optional(),
  isApiErrorMessage: z.boolean().optional(),
  message: z
    .object({
      content: z.union([z.string(), z.array(z.object({ type: z.string(), name: z.string().optional() }).loose())]),
    })
    .loose()
    .optional(),
});
type AnEntry = z.infer<typeof anEntry>;

const anAgentsMeta = z.object({ description: z.string().optional() }).loose();

// A line that isn't whole JSON (a transcript read while its last entry is half written) is skipped.
function theJsonOf(line: string): unknown {
  try {
    return JSON.parse(line);
  } catch {
    return undefined;
  }
}

function theEntries(file: string): AnEntry[] {
  const entries: AnEntry[] = [];
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (line.trim() === '') continue;
    const parsed = anEntry.safeParse(theJsonOf(line));
    if (parsed.success) entries.push(parsed.data);
  }
  return entries;
}

const handsBack = (entry: AnEntry) =>
  Array.isArray(entry.message?.content) &&
  entry.message.content.some((part) => part.type === 'tool_use' && part.name === 'SubagentHandback');

function readATranscript(file: string, now: number, quietAfterMinutes: number): ATranscriptOnTheBeat | undefined {
  const timed = theEntries(file).filter((entry) => entry.timestamp !== undefined);
  const last = timed.at(-1);
  if (last?.timestamp === undefined) return undefined;
  const minutesSince = Math.floor((now - Date.parse(last.timestamp)) / 60_000);
  const state: AnAgentsState = timed.some(handsBack)
    ? 'finished'
    : last.isApiErrorMessage === true
      ? 'stopped by an error'
      : minutesSince > quietAfterMinutes
        ? 'quiet'
        : 'working';
  return { state, lastStep: last.timestamp, minutesSince };
}

export function readTheBeat({ log, session, now, quietAfterMinutes }: WhereTheBeatReads): TheBeat {
  if (!existsSync(log)) throw new Error(`The run's log isn't there: ${log}`);
  if (!existsSync(session)) throw new Error(`The session's folder isn't there: ${session}`);
  const at = Date.parse(now);
  const lines = readFileSync(log, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
  const heartbeatJob = lines
    .map((line) => /\bheartbeat job (\S+)/.exec(line)?.[1])
    .filter((id) => id !== undefined)
    .at(-1);
  const conductorsTranscript = session.replace(/[\\/]+$/, '') + '.jsonl';
  const agentsFolder = path.join(session, 'subagents');
  const agents: AnAgentOnTheBeat[] = [];
  if (existsSync(agentsFolder)) {
    for (const name of readdirSync(agentsFolder).sort()) {
      const id = /^agent-(.+)\.jsonl$/.exec(name)?.[1];
      if (id === undefined) continue;
      const transcript = readATranscript(path.join(agentsFolder, name), at, quietAfterMinutes);
      if (transcript === undefined) continue;
      const metaFile = path.join(agentsFolder, `agent-${id}.meta.json`);
      const meta = existsSync(metaFile)
        ? anAgentsMeta.safeParse(JSON.parse(readFileSync(metaFile, 'utf8')))
        : undefined;
      agents.push({ id, description: meta?.data?.description ?? '', ...transcript });
    }
  }
  return {
    runEnded: lines.some((line) => line.toLowerCase() === 'run ended'),
    heartbeatJob,
    logsLastLine: lines.at(-1) ?? '',
    conductor: existsSync(conductorsTranscript)
      ? readATranscript(conductorsTranscript, at, quietAfterMinutes)
      : undefined,
    agents,
  };
}

const named = (agent: AnAgentOnTheBeat) =>
  `agent ${agent.id}${agent.description === '' ? '' : ` (${agent.description})`}`;

export function whatTheBeatNeeds(beat: TheBeat): string[] {
  if (beat.runEnded)
    return [`The run has ended: delete the heartbeat job ${beat.heartbeatJob ?? '(its id is not in the log)'}.`];
  const needs: string[] = [];
  for (const agent of beat.agents.filter((a) => a.state === 'stopped by an error'))
    needs.push(
      `Resume ${named(agent)}: it stopped on an error ${String(agent.minutesSince)} minutes ago. Look at its branch, then send ` +
        'the same agent a message with where it stood and what to do next; never a fresh one.',
    );
  for (const agent of beat.agents.filter((a) => a.state === 'quiet'))
    needs.push(`Ask ${named(agent)} what it is doing: its last step was ${String(agent.minutesSince)} minutes ago.`);
  if (beat.conductor?.state === 'stopped by an error')
    needs.push(
      `The conductor stopped on an error ${String(beat.conductor.minutesSince)} minutes ago: recover from the run's log, ` +
        `whose last line is "${beat.logsLastLine}".`,
    );
  else if (beat.conductor?.state === 'quiet')
    needs.push(
      `The conductor has been quiet for ${String(beat.conductor.minutesSince)} minutes: the run's log's last line is ` +
        `"${beat.logsLastLine}".`,
    );
  return needs.length === 0 ? ['Nothing needs the conductor on this beat.'] : needs;
}

function theArgument(args: string[], name: string): string | undefined {
  const at = args.indexOf(name);
  return at === -1 ? undefined : args[at + 1];
}

export function theHeartbeatsCommand(args: string[]): string[] {
  const log = theArgument(args, '--log');
  if (log === undefined) throw new Error("--log <the run's log> is needed");
  const session = theArgument(args, '--session');
  if (session === undefined) throw new Error("--session <the session's folder> is needed");
  const quiet = Number(theArgument(args, '--quiet-after-minutes') ?? '30');
  if (!Number.isFinite(quiet) || quiet <= 0) throw new Error('--quiet-after-minutes takes a number of minutes');
  const now = theArgument(args, '--now') ?? new Date().toISOString();
  if (Number.isNaN(Date.parse(now))) throw new Error('--now takes a time, such as 2026-01-10T03:00:00Z');
  return whatTheBeatNeeds(readTheBeat({ log, session, now, quietAfterMinutes: quiet }));
}

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) {
  try {
    for (const line of theHeartbeatsCommand(process.argv.slice(2))) console.log(line);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
