// The engine is pure: resolveTurn, and what it hands the shell for after the save (the Spy-stealth step,
// and what the reports read), and the reports (the views' buildReports, in the same bundle), run
// in a bare Node vm, loaded the one way (tests/lib/engine.ts). The test plays a whole game of the balance matrix there
// (scripted-05: realm 0 is a player's, on the matrix's scripted orders, and the other three are bots), from world
// generation to the end, each turn's state the next turn's input and every turn building its reports, as the shell
// plays it on the page (src/ui/gm/turn-shell.ts: each turn's seed drawn from the dice, the time of the run stamped).
// Then it plants faults in a copy of src/.
// - It is the matrix's own game: each turn's state, GM log and report hash as the committed baseline holds
//   them (tests/balance/baseline/matrix.json), words included. So the engine alone and the GM page play the same game,
//   whichever way the page is built. Only the shell's own work,
//   the statistics rows and the database writes, isn't compared: there is no shell here.
// - Date and Math.random are stand-ins, and document and sb tripwires: each notes the reach, then throws, so a reach is
//   seen even when a try in the engine swallows the throw. The engine reaches none of them. (window stays undefined,
//   so the bots' test hooks behind `typeof window`, __botDiag, __botHyg and __botChoices, stay off.)
// - The engine says nothing on console.warn or console.error, where a failure a try caught would show.
// - A turn changes no global but the dice (kcRng's slot) and the four caches the turn seeds afresh at its start
//   (seedUsedHeroNames, seedUsedArmyNames): every table is read-only, and no new global appears.
// - Each fault planted in the copy turns it red: Date.now(), Math.random(), document and sb, in the resolution and in
//   the reports; and a write to a table and a new global, which the check of the globals sees.
// - Claude's turn tool replays the same game in the vm: a bot realm's report for a turn hashes as every
//   realm's baseline (tests/balance/baseline/reports.json) holds it, beside the view it was built from.
// - A committed recording (tests/fixtures/the-games-claudes-tools-recorded-turn-by-turn/, scripted-05's
//   realm 0, turn 1 the matrix's and turns 2 to 7 played by Claude with its skill) replays to the hash it ends
//   on, with nobody choosing; with one turn's
//   orders taken out the replay ends elsewhere, so the replay sends the recorded orders, not the scripted ones; with
//   one hero's recorded name changed, and a card's named beside it, it reports that hero's misfit alone; and written out again it is the committed file's
//   text, byte for byte. The
//   hash moves with play: `npm run balance:update` rewrites it with the baselines (`claude-turn --replay <file>
//   --update`). CI replays on Linux a recording made on Windows.
// Level 1 (unit): the engine alone, with no page. It plays a whole game, world generation included, so that as much of
// the engine runs as a game reaches.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// The engine is pure: a whole game of the balance matrix (`scripted-05`: realm 0 on the scripted orders, three
// bots), from world generation to the end, played in the bare `vm` through `lib/engine.ts`, each turn's `resolveTurn`
// and then its Spy-stealth step and the views' `buildReports` on what the turn hands over (`whatTheReportsRead`),
// as the shell plays it on the page (each turn's seed from the dice, the run's time stamped; first the one
// number the GM page draws as it loads). It is the matrix's own game: each turn's state, GM log and report,
// words included, hash as `tests/balance/baseline/matrix.json` holds them (the shell's statistics rows and writes
// aren't compared: there is no shell); one draw fewer before the world, or another starting HP, turns it red. `Date`
// and `Math.random` are stand-ins and `document` and `sb` tripwires, each noting the reach and throwing, so a reach a
// `try` swallows is still seen: the game reaches none, and says nothing on `console.warn` or `console.error`. A turn
// changes no global but the four caches it seeds afresh at its start (`_usedHeroNames`, `_usedHeroFirsts`,
// `_usedHeroEpithets`, `_usedArmyUnitNames`): the tables are read-only, and no new global appears. The
// reports are built once a turn (`whatTheReportsRead` hands over once). Planted on a copy of `src/`: `Date.now()`,
// `Math.random()`, `document` and `sb`, each in the resolution and in the reports, turn it red, and so do a write to a
// table and a new global. The game's setup is `lib/matrix-game.ts` (which sets up any game of the matrix for the
// every-realm half). Level 1: the engine alone, over a whole game, so that as much of it runs as a game
// reaches. TypeScript, in `unit/`
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { readBaseline, readReports } from '../../tools/balance/baseline.ts';
import {
  playHash,
  proseHash,
  TURN_COLUMNS,
  turnHashes,
  withoutStamps,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/hash.ts';
import { MAX_TURNS, SCRIPTED_REALM } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import { ROOT } from '../../tools/building-the-site/build.ts';
import {
  aRealmsTurnReplayed,
  theGameToReplay,
} from '../../tools/claudes-turns/a-realms-turn-replayed-from-its-seed-in-the-engines-vm.ts';
import {
  theRecordingAsText,
  theRecordingIn,
  theRecordingReplayed,
} from '../../tools/claudes-turns/a-played-game-recorded-turn-by-turn-and-replayed-exactly.ts';
import { engineEntryFiles } from '../../tools/the-sites-pages/pages.ts';
import { loadEngine } from '../lib/engine.ts';
import { GAME, newWorld, PAGE_DRAWS_AS_IT_LOADS, slotRows, stampedAsTheShellSaves } from '../lib/matrix-game.ts';
import { plantBefore } from '../lib/source.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

/** The caches a turn seeds afresh at its start, so they carry nothing from one turn to the next. */
const RESEEDED = ['_usedHeroNames', '_usedHeroFirsts', '_usedHeroEpithets', '_usedArmyUnitNames'];

// Run in the vm once it has loaded: the clock and Math.random become stand-ins that note the reach and throw,
// document and sb tripwires that do the same, and the console quiet but for warnings and errors, which are noted.
const TRIPWIRES = `(reaches, said)=>{
  const reach=(what)=>{ reaches.push(what); return what; };
  const noClock=(how)=>{ throw new Error('the engine read the clock: '+reach(how)); };
  function NoDate(){ noClock('new Date()'); }
  NoDate.now=()=>noClock('Date.now()'); NoDate.parse=()=>noClock('Date.parse()'); NoDate.UTC=()=>noClock('Date.UTC()');
  globalThis.Date=NoDate;
  Math.random=()=>{ throw new Error('the engine drew from '+reach('Math.random()')); };
  for(const name of ['document','sb']) Object.defineProperty(globalThis,name,{get(){ throw new ReferenceError(reach(name)+' is not defined'); }});
  const tell=(how)=>(...a)=>{ said.push(how+': '+a.map(String).join(' ')); };
  globalThis.console={log(){},info(){},debug(){},warn:tell('warn'),error:tell('error')};
}`;

interface Report {
  playerIndex?: unknown;
}

interface Resolved {
  state: string;
  log: unknown[];
  spyStealthAndInvisibilityStampedForTheReports(): void;
  whatTheReportsRead(): unknown;
}

interface Engine {
  engine: vm.Context;
  /** What the engine reached for that it may not: 'Date.now()', 'document', … */
  reaches: string[];
  /** What it said on console.warn and console.error. */
  said: string[];
  resolveTurn(state: string, rows: unknown, turn: number, seed?: number): Resolved;
  /** The views' buildReports (src/views/every-realms-report-and-the-lines-each-realm-reads.ts), as the shell calls it. */
  buildReports(whatTheReportsRead: unknown): {
    reports: { gp: { player_index?: unknown }; report: Report }[];
    tel: unknown;
    /** The GM's log in words, as the views write it for the shell to save. */
    gmLog: unknown[];
  };
}

/** The hash columns the engine writes, and so the ones compared with the baseline: all but the shell's statistics rows
 *  and database writes. */
const ENGINE_COLUMNS = TURN_COLUMNS.filter((c) => c !== 'telemetry' && c !== 'writes');
const engineColumnsOf = (hashes: string) => {
  const all = hashes.split(' ');
  return ENGINE_COLUMNS.map((c) => `${c} ${all[TURN_COLUMNS.indexOf(c)] ?? ''}`).join(', ');
};

/** The shell's work around each turn that the matrix's hashes see (src/ui/gm/turn-shell.ts): the turn's seed, the
 *  page's next number as a 32-bit integer (0 read as 1); and the run's time stamped in the world's turn mode
 *  (stampedAsTheShellSaves). */
const shellSeed = (engine: vm.Context) => vm.runInContext('Math.floor(kcRng()*2**32)||1', engine) as number;

/** The engine, loaded the one way (from `src`, by default this checkout's src/), with the tripwires set. */
function pureEngine(src?: string): Engine {
  const engine = loadEngine(src === undefined ? { seed: GAME.seed } : { seed: GAME.seed, src });
  const reaches: string[] = [];
  const said: string[] = [];
  (vm.runInContext(TRIPWIRES, engine) as (r: string[], s: string[]) => void)(reaches, said);
  const resolveTurn = vm.runInContext('resolveTurn', engine) as Engine['resolveTurn'];
  const buildReports = vm.runInContext('buildReports', engine) as Engine['buildReports'];
  return { engine, reaches, said, resolveTurn, buildReports };
}

/** Every top-level variable the data file and the engine declare. (Its functions are code: the only ones that carry
 *  anything are kcRng's and kcClock's, and that is the dice and the clock.) */
function engineVariables(): string[] {
  const names: string[] = [];
  for (const file of engineEntryFiles()) {
    // TypeScript's parser, so a file with type annotations reads too;
    // exported or not, a variable statement is the same node
    const tree = ts.createSourceFile(
      file,
      fs.readFileSync(path.join(ROOT, 'src', file), 'utf8'),
      ts.ScriptTarget.Latest,
    );
    for (const statement of tree.statements)
      if (ts.isVariableStatement(statement))
        for (const d of statement.declarationList.declarations) if (ts.isIdentifier(d.name)) names.push(d.name.text);
  }
  return names;
}

/** A function that gives each of `names` as JSON (a Set or a Map as its entries), read in the vm. A top-level `let` or
 *  `const` is no property of the vm's global object, so only code that names it can read it: the names go into that
 *  code as plain identifiers, nothing else, and the values come back in the same order. */
function snapshotOf({ engine }: Engine, names: string[]): () => Record<string, string> {
  const notIdentifiers = names.filter((n) => !/^[A-Za-z_$][\w$]*$/.test(n));
  if (notIdentifiers.length) throw new Error(`not plain identifiers: ${notIdentifiers.join(' ')}`);
  const values = vm.runInContext(
    `()=>{ const plain=(k,x)=>x instanceof Set?{set:[...x]}:x instanceof Map?{map:[...x]}:x;
      return [${names.join(',')}].map((v)=>JSON.stringify(v,plain)); }`,
    engine,
  ) as () => string[];
  return () => {
    const now = values();
    return Object.fromEntries(names.map((n, i) => [n, now[i] ?? '']));
  };
}

describe('a whole game, played in the bare vm', () => {
  const played = {
    turns: 0,
    /** Each turn's reports: the realm each was built for. */
    reports: [] as unknown[][],
    /** Each turn's new state, as the turn it now stands on. */
    nextTurns: [] as number[],
    logLines: [] as number[],
    /** Each turn's hashes, as the balance matrix keeps them (tools/the-seeded-games-their-setup-and-their-figures/hash.ts). */
    hashes: [] as string[],
    secondCall: '',
    /** The engine's globals a turn changed, and the turns it changed them in. */
    changed: new Map<string, number[]>(),
    added: [] as string[],
    reaches: [] as string[],
    said: [] as string[],
  };

  beforeAll(
    () => {
      const e = pureEngine();
      const names = engineVariables();
      const snapshot = snapshotOf(e, names);
      const globals = vm.runInContext('()=>Object.getOwnPropertyNames(globalThis)', e.engine) as () => string[];
      for (let i = 0; i < PAGE_DRAWS_AS_IT_LOADS; i++) vm.runInContext('kcRng()', e.engine);
      let state = newWorld(e.engine);
      const before = new Set(globals());
      let was = snapshot();
      for (let turn = 1; turn <= MAX_TURNS; turn++) {
        if ((JSON.parse(state) as { gameOver?: unknown }).gameOver) break;
        const resolved = e.resolveTurn(state, slotRows(e.engine, state, turn), turn, shellSeed(e.engine));
        resolved.spyStealthAndInvisibilityStampedForTheReports();
        const { reports, gmLog } = e.buildReports(resolved.whatTheReportsRead());
        if (turn === 1) {
          try {
            e.buildReports(resolved.whatTheReportsRead());
          } catch (err) {
            played.secondCall = String((err as { message?: unknown }).message); // the vm's own Error, not this realm's
          }
        }
        played.turns++;
        played.reports.push(reports.map((r) => [r.gp.player_index, r.report.playerIndex]));
        played.nextTurns.push((JSON.parse(resolved.state) as { turn: number }).turn);
        played.logLines.push(gmLog.length);
        const now = snapshot();
        for (const n of names) if (now[n] !== was[n]) played.changed.set(n, [...(played.changed.get(n) ?? []), turn]);
        was = now;
        state = stampedAsTheShellSaves(resolved.state);
        const mine = reports.find((r) => r.gp.player_index === SCRIPTED_REALM);
        played.hashes.push(
          turnHashes({
            state: JSON.parse(state) as unknown,
            gmLog: JSON.parse(JSON.stringify(gmLog)) as unknown[],
            telemetry: [],
            report: mine ? (JSON.parse(JSON.stringify(mine.report)) as Record<string, unknown>) : null,
            writes: [],
          }),
        );
      }
      played.added = globals().filter((n) => !before.has(n));
      played.reaches = e.reaches;
      played.said = e.said;
    },
    timeLimitForTheWork({ matrixGamesPlayed: 1 }).timeout,
  );

  test('every turn resolves and builds its reports, and the reports are built once', () => {
    expect(played.turns, 'the game played on past its first turn').toBeGreaterThan(1);
    expect(played.nextTurns).toEqual(played.nextTurns.map((_, i) => i + 2));
    expect(
      played.logLines.every((n) => n > 0),
      'every turn has a GM log',
    ).toBe(true);
    expect(played.reports, "one report a turn, the player's, for its own realm").toEqual(
      played.nextTurns.map(() => [[SCRIPTED_REALM, SCRIPTED_REALM]]),
    );
    expect(played.secondCall).toBe('buildReports() runs once a turn');
  });

  test("it is the balance matrix's game: each turn's state, GM log and report hash as the baseline holds them", () => {
    const kept = readBaseline('A').find((g) => g.id === GAME.id);
    expect(kept, `the baseline has ${GAME.id}`).toBeDefined();
    expect(played.hashes.map(engineColumnsOf)).toEqual((kept?.turns ?? []).map(engineColumnsOf));
  });

  test('it reaches no clock, no Math.random, no screen and no database, and says nothing on the console', () => {
    expect(played.reaches).toEqual([]);
    expect(played.said).toEqual([]);
  });

  test('a turn changes no global but the four caches it seeds afresh, and adds none', () => {
    expect([...played.changed.keys()].filter((n) => !RESEEDED.includes(n))).toEqual([]);
    expect(played.added).toEqual([]);
  });
});

describe('a fault planted in a copy of src/ turns it red', () => {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-purity-'));
  afterAll(() => {
    fs.rmSync(copy, { recursive: true, force: true });
  });
  fs.cpSync(path.join(ROOT, 'src'), copy, { recursive: true });
  // Where each fault goes, found by the syntax tree (tests/lib/source.ts): in
  // resolveTurn, just before the five phases (the statement that takes the turn's log from its context), and at the
  // start of the reports (buildReports, in the views: the statement
  // that lists the played realms).
  const AT = {
    resolution: { file: 'engine/run-turn.ts', fn: 'resolveTurn', before: 'turnLog' },
    reports: {
      file: 'views/every-realms-report-and-the-lines-each-realm-reads.ts',
      fn: 'buildReports',
      before: 'activePlayers',
    },
  };
  const world = newWorld(pureEngine().engine);
  // Each fault uses what it reads: the bundler leaves out a call it knows has no effect when nothing reads its result
  // (`Date.now();` on its own), as it would any such call in the engine.
  const FAULTS = [
    ['Date.now()', "if (!Date.now()) throw new Error('no time');", 'the engine read the clock: Date.now()'],
    ['Math.random()', "if (Math.random() > 1) throw new Error('no dice');", 'the engine drew from Math.random()'],
    ['document', 'document.title;', 'document is not defined'],
    ['sb', "sb.from('games');", 'sb is not defined'],
  ] as const;
  const A_TABLE_AND_A_GLOBAL = 'a write to a table, and a new global';
  // Every fault is planted in the one copy, so its engine is bundled once, not once a fault; each lies behind a switch
  // of its own (a global its test sets, once the engine has loaded), so a test runs its own fault and no other.
  const SWITCH = 'kcTheFaultSwitchedOn';
  const switched = (place: keyof typeof AT, fault: string, line: string) =>
    `if (globalThis.${SWITCH} === ${JSON.stringify(`${place}: ${fault}`)}) { ${line} }`;
  const everyFaultIn = (place: keyof typeof AT) =>
    FAULTS.map(([reach, line]) => switched(place, reach, line)).join('\n');
  const plant = (place: keyof typeof AT, lines: string, imports = '') => {
    const { file, fn, before } = AT[place];
    const code = fs.readFileSync(path.join(copy, file), 'utf8');
    // (`imports` at the file's top: a module reaches another's table only by importing it)
    fs.writeFileSync(path.join(copy, file), imports + plantBefore(code, file, fn, before, lines));
  };
  beforeAll(() => {
    plant(
      'resolution',
      `${everyFaultIn('resolution')}\n${switched('resolution', A_TABLE_AND_A_GLOBAL, 'SKILL_LABELS.planted=1; globalThis.kcPlanted=1;')}`,
      "import { SKILL_LABELS } from './army-tables.ts';\n",
    );
    plant('reports', everyFaultIn('reports'));
    pureEngine(copy);
  });
  /** The planted copy's engine, fresh, with that one fault switched on (or none). */
  const planted = (place: keyof typeof AT, fault: string): Engine => {
    const e = pureEngine(copy);
    vm.runInContext(`globalThis.${SWITCH} = ${JSON.stringify(`${place}: ${fault}`)}`, e.engine);
    return e;
  };
  /** One turn resolved, and its reports built. */
  const aTurnAndItsReports = (e: Engine) => {
    const resolved = e.resolveTurn(world, slotRows(e.engine, world, 1), 1);
    resolved.spyStealthAndInvisibilityStampedForTheReports();
    e.buildReports(resolved.whatTheReportsRead());
  };

  test('with none switched on, the copy reaches nothing: each red below is its own fault’s', () => {
    const e = planted('resolution', 'none');
    aTurnAndItsReports(e);
    expect(e.reaches).toEqual([]);
  });

  // A tripwire on a global name can be read more than once for one reach (node:vm looks the name up on its global
  // object), so the reaches are compared as a set.
  test.each(FAULTS)('planted %s in the resolution', (reach, _line, error) => {
    const e = planted('resolution', reach);
    expect(() => e.resolveTurn(world, slotRows(e.engine, world, 1), 1)).toThrow(error);
    expect(new Set(e.reaches)).toEqual(new Set([reach]));
  });

  test.each(FAULTS)('planted %s in the reports', (reach, _line, error) => {
    const e = planted('reports', reach);
    const resolved = e.resolveTurn(world, slotRows(e.engine, world, 1), 1);
    resolved.spyStealthAndInvisibilityStampedForTheReports();
    expect(() => e.buildReports(resolved.whatTheReportsRead())).toThrow(error);
    expect(new Set(e.reaches)).toEqual(new Set([reach]));
  });

  test('planted a write to a table, and a new global: the turn changes the one and adds the other', () => {
    const e = planted('resolution', A_TABLE_AND_A_GLOBAL);
    const snapshot = snapshotOf(e, engineVariables());
    const globals = vm.runInContext('()=>Object.getOwnPropertyNames(globalThis)', e.engine) as () => string[];
    const [was, had] = [snapshot(), new Set(globals())];
    aTurnAndItsReports(e);
    const now = snapshot();
    expect(Object.keys(now).filter((n) => now[n] !== was[n] && !RESEEDED.includes(n))).toEqual(['SKILL_LABELS']);
    expect(globals().filter((n) => !had.has(n))).toEqual(['kcPlanted']);
  });
});

describe('Claude’s turn tool replays the matrix’s own game (B-17aj)', () => {
  // (the first seven turns of one of the matrix's games)
  test(
    'a bot realm’s report for turn 8 hashes as every realm’s baseline holds the report turn 7 wrote',
    timeLimitForTheWork({ matrixGamesPlayed: 1 }),
    () => {
      const read = aRealmsTurnReplayed(theGameToReplay(GAME.id), 1, 8);
      const kept = readReports('A').find((g) => g.id === GAME.id)?.turns[6];
      const report = withoutStamps(read.report);
      expect(kept?.split(' ').find((each) => each.startsWith('1:'))).toBe(`1:${playHash(report)}/${proseHash(report)}`);
      expect(read.isBot).toBe(true);
      expect(read.view['realm']).toBe(1);
      expect(read.view['turn']).toBe(read.report['turnNumber']);
    },
  );
});

describe('a recorded game replays exactly (B-17ak2)', () => {
  const file = path.join(
    ROOT,
    'tests/fixtures/the-games-claudes-tools-recorded-turn-by-turn/scripted-05-realm-0-turns-2-to-7-played-by-claude-with-the-skill-that-plays-a-realm.json',
  );
  // Three tests, one replay each (a matrix game's first turns): the three together ran past one test's time limit.
  test('the committed recording ends on its hash', timeLimitForTheWork({ matrixGamesPlayed: 1 }), () => {
    const recording = theRecordingIn(file);
    expect(theRecordingAsText(recording)).toBe(fs.readFileSync(file, 'utf8'));
    const replayed = theRecordingReplayed(recording);
    expect(replayed.misfits).toEqual([]);
    expect(replayed.savedGameHash, 'npm run balance:update rewrites it when play changes').toBe(
      recording.savedGameHash,
    );
  });
  test('without one turn’s orders the recording ends elsewhere', timeLimitForTheWork({ matrixGamesPlayed: 1 }), () => {
    const recording = theRecordingIn(file);
    const [one, two, three, ...rest] = recording.turns;
    if (!one || !two || !three) throw new Error('the recording holds fewer than three turns');
    const sent = { ...(three.sent as Record<string, unknown>), orders: {} };
    const dropped = theRecordingReplayed({ ...recording, turns: [one, two, { ...three, sent }, ...rest] });
    expect(dropped.savedGameHash).not.toBe(recording.savedGameHash);
  });
  test(
    'a renamed hero is a misfit, a card named beside him is not',
    timeLimitForTheWork({ matrixGamesPlayed: 1 }),
    () => {
      const recording = theRecordingIn(file);
      const [one, two, three, ...rest] = recording.turns;
      if (!one || !two || !three) throw new Error('the recording holds fewer than three turns');
      const [id, name] = Object.entries(two.chose.names)[0] ?? [];
      if (id === undefined || name === undefined) throw new Error('the recording’s turn 2 names no hero');
      // a hero hired, raised or charmed this turn is no hero of the game yet, under his card's id
      const cards = {
        hired_99_via_0_ph0: 'Odo the Drifter',
        resurrect_98_via_0_ph1: 'Brin',
        charm_97_via_0_ph2: 'Wenna',
      };
      const names = { ...two.chose.names, [id]: name + ' the Other', ...cards };
      const renamed = { ...two, chose: { ...two.chose, names } };
      const drifted = theRecordingReplayed({ ...recording, turns: [one, renamed, three, ...rest] });
      expect(drifted.misfits).toEqual([`turn 2: the recording names hero ${id} ${name} the Other, but he is ${name}`]);
    },
  );
});
