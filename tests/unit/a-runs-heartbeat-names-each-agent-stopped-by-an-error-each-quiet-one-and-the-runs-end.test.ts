// A run's heartbeat (tools/a-runs-heartbeat/): from the run's log and the session's transcripts, what each case
// needs on a beat, in the run file's order: an agent stopped by an error is resumed by a message to the same agent,
// a quiet one is asked, a conductor stopped by an error recovers from the log, and a run that has ended deletes the
// job. An agent that has handed back its report needs nothing. Every path comes from the arguments.
// Level 1 (unit): the tool's functions on made-up files in a temporary folder; no session or agent runs.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import {
  readTheBeat,
  theHeartbeatsCommand,
  whatTheBeatNeeds,
} from '../../tools/a-runs-heartbeat/what-a-run-needs-on-each-heartbeat.ts';

const NOW = '2026-01-10T03:00:00.000Z';
const minutesBefore = (minutes: number) => new Date(Date.parse(NOW) - minutes * 60_000).toISOString();

let folder = '';
let log = '';
let session = '';

const line = (entry: Record<string, unknown>) => JSON.stringify(entry);
const step = (minutes: number) =>
  line({
    type: 'assistant',
    timestamp: minutesBefore(minutes),
    message: { role: 'assistant', stop_reason: 'tool_use', content: [{ type: 'tool_use', name: 'Bash' }] },
  });
const apiError = (minutes: number) =>
  line({
    type: 'assistant',
    timestamp: minutesBefore(minutes),
    isApiErrorMessage: true,
    message: { role: 'assistant', content: [{ type: 'text', text: 'Overloaded' }] },
  });
const handback = (minutes: number) =>
  line({
    type: 'assistant',
    timestamp: minutesBefore(minutes),
    message: { role: 'assistant', stop_reason: 'tool_use', content: [{ type: 'tool_use', name: 'SubagentHandback' }] },
  });
const toolResult = (minutes: number) =>
  line({
    type: 'user',
    timestamp: minutesBefore(minutes),
    message: { role: 'user', content: [{ type: 'tool_result' }] },
  });

function anAgent(id: string, description: string, lines: string[]) {
  const agents = path.join(session, 'subagents');
  mkdirSync(agents, { recursive: true });
  writeFileSync(path.join(agents, `agent-${id}.jsonl`), lines.join('\n') + '\n');
  writeFileSync(path.join(agents, `agent-${id}.meta.json`), JSON.stringify({ description }));
}

beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), 'kc-a-runs-heartbeat-'));
  log = path.join(folder, 'the-runs-log.txt');
  session = path.join(folder, 'a-made-up-session');
  mkdirSync(session);
  writeFileSync(log, 'heartbeat job job-7\nrow 1 started\nrow 1 commit 2 pushed\n');
  writeFileSync(path.join(folder, 'a-made-up-session.jsonl'), [step(50), toolResult(49)].join('\n') + '\n');
  anAgent('stopped', 'row 1: the Ironvale docs', [step(40), apiError(35)]);
  anAgent('quiet', 'row 2: the Saltmere tool', [step(70), toolResult(45)]);
  anAgent('working', 'row 3: the Duskmoor rulings', [step(6), toolResult(5)]);
  anAgent('finished', 'row 0: the scoping', [step(90), handback(89), toolResult(89)]);
});

afterEach(() => {
  rmSync(folder, { recursive: true, force: true });
});

describe("a run's heartbeat", () => {
  test('reads each agent: stopped by an error, quiet, working, or finished, with its minutes since its last step', () => {
    const beat = readTheBeat({ log, session, now: NOW, quietAfterMinutes: 30 });
    const byId = Object.fromEntries(beat.agents.map((a) => [a.id, a]));
    expect(byId['stopped']).toMatchObject({ state: 'stopped by an error', minutesSince: 35 });
    expect(byId['quiet']).toMatchObject({ state: 'quiet', minutesSince: 45, description: 'row 2: the Saltmere tool' });
    expect(byId['working']).toMatchObject({ state: 'working', minutesSince: 5 });
    expect(byId['finished']).toMatchObject({ state: 'finished' });
    expect(beat.heartbeatJob).toBe('job-7');
    expect(beat.runEnded).toBe(false);
    expect(beat.logsLastLine).toBe('row 1 commit 2 pushed');
    expect(beat.conductor).toMatchObject({ state: 'quiet', minutesSince: 49 });
  });

  test('says what each case needs, in order: the stopped first, then the quiet; the working and finished need nothing', () => {
    const lines = whatTheBeatNeeds(readTheBeat({ log, session, now: NOW, quietAfterMinutes: 30 }));
    expect(lines).toHaveLength(3);
    expect(lines[0]).toMatch(/^Resume agent stopped \(row 1: the Ironvale docs\).*same agent.*never a fresh one/);
    expect(lines[1]).toMatch(/^Ask agent quiet \(row 2: the Saltmere tool\)/);
    expect(lines[2]).toMatch(/^The conductor has been quiet for 49 minutes/);
    expect(lines.join('\n')).not.toMatch(/working|finished/);
  });

  test("a conductor stopped by an error recovers from the run's log, its last line quoted", () => {
    writeFileSync(path.join(folder, 'a-made-up-session.jsonl'), [step(20), apiError(19)].join('\n') + '\n');
    const lines = whatTheBeatNeeds(readTheBeat({ log, session, now: NOW, quietAfterMinutes: 30 }));
    expect(lines.at(-1)).toMatch(/^The conductor stopped on an error.*recover.*"row 1 commit 2 pushed"/);
  });

  test('a run whose log says it ended needs one thing: the job deleted by its id', () => {
    writeFileSync(log, 'heartbeat job job-7\nrow 3 pushed\nrun ended\n');
    expect(whatTheBeatNeeds(readTheBeat({ log, session, now: NOW, quietAfterMinutes: 30 }))).toEqual([
      'The run has ended: delete the heartbeat job job-7.',
    ]);
  });

  test('a transcript cut halfway through a line is read up to its last whole entry', () => {
    anAgent('cut', 'row 4: the Ashfold note', [step(8), toolResult(7), '{"type":"assistant","timestamp":"2026-01-']);
    const beat = readTheBeat({ log, session, now: NOW, quietAfterMinutes: 30 });
    expect(beat.agents.find((a) => a.id === 'cut')).toMatchObject({ state: 'working', minutesSince: 7 });
  });

  test('only a line that is just `run ended` ends the run, not a line that mentions it', () => {
    writeFileSync(log, 'heartbeat job job-7\nrow 2 waits until the run ended last night is read\n');
    expect(readTheBeat({ log, session, now: NOW, quietAfterMinutes: 30 }).runEnded).toBe(false);
    writeFileSync(log, 'heartbeat job job-7\nrow 3 pushed\n  run ended  \n');
    expect(readTheBeat({ log, session, now: NOW, quietAfterMinutes: 30 }).runEnded).toBe(true);
  });

  test('an agent resumed after an error, and working again, needs nothing', () => {
    anAgent('stopped', 'row 1: the Ironvale docs', [step(40), apiError(35), toolResult(4), step(3)]);
    const beat = readTheBeat({ log, session, now: NOW, quietAfterMinutes: 30 });
    expect(beat.agents.find((a) => a.id === 'stopped')).toMatchObject({ state: 'working', minutesSince: 3 });
    expect(whatTheBeatNeeds(beat).join('\n')).not.toMatch(/Resume/);
  });

  test('--quiet-after-minutes sets how long a step may take before an agent counts as quiet', () => {
    const at60 = theHeartbeatsCommand([
      '--log',
      log,
      '--session',
      session,
      '--now',
      NOW,
      '--quiet-after-minutes',
      '60',
    ]);
    expect(at60.join('\n')).not.toMatch(/^Ask agent quiet/m);
    expect(at60.join('\n')).not.toMatch(/conductor has been quiet/);
    const at4 = theHeartbeatsCommand(['--log', log, '--session', session, '--now', NOW, '--quiet-after-minutes', '4']);
    expect(at4.join('\n')).toMatch(/^Ask agent working \(row 3: the Duskmoor rulings\)/m);
    expect(() => theHeartbeatsCommand(['--log', log, '--session', session, '--quiet-after-minutes', 'soon'])).toThrow(
      /--quiet-after-minutes/,
    );
  });

  test("a session folder that isn't there is refused by name, never read as a beat with nothing to do", () => {
    const mistyped = path.join(folder, 'a-made-up-sesion');
    expect(() => theHeartbeatsCommand(['--log', log, '--session', mistyped, '--now', NOW])).toThrow(/a-made-up-sesion/);
  });

  test('a beat with nothing to do says so', () => {
    rmSync(path.join(session, 'subagents'), { recursive: true });
    writeFileSync(path.join(folder, 'a-made-up-session.jsonl'), step(2) + '\n');
    expect(whatTheBeatNeeds(readTheBeat({ log, session, now: NOW, quietAfterMinutes: 30 }))).toEqual([
      'Nothing needs the conductor on this beat.',
    ]);
  });

  test('the command takes every path as an argument, and refuses to run without them', () => {
    expect(theHeartbeatsCommand(['--log', log, '--session', session, '--now', NOW])).toHaveLength(3);
    expect(() => theHeartbeatsCommand(['--session', session])).toThrow(/--log/);
    expect(() => theHeartbeatsCommand(['--log', log])).toThrow(/--session/);
    expect(() => theHeartbeatsCommand(['--log', path.join(folder, 'no-such-log'), '--session', session])).toThrow(
      /no-such-log/,
    );
  });
});
