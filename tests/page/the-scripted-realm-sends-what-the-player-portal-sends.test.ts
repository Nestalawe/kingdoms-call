// The balance matrix's scripted realm sends what the player portal sends (plan P1-15e2; P1-15e's Decision 2). The
// scripted realm's orders are built by a typed copy of the portal's payload
// (tools/the-seeded-games-their-setup-and-their-figures/the-orders-the-player-portal-sends.ts) from the choices it makes
// on the saved state (tools/the-seeded-games-their-setup-and-their-figures/scripted.ts). Here the portal itself is booted
// on the realm's turn report for each state of two scripted games of set A (scripted-05, and scripted-06, the one
// whose scripted realm is Evil), plus one state with what the games don't reach staged on it, and given the same choices
// through its form: each order through its select and onActionChange, each target through its field and its change
// (the Encounter Character list, the Recruit Armies boxes; P1-15e3: the Spy, Search Lair, Hire Hero, Research and
// Practice Skill fields, a hire's card made by its change and its plan driven as a hero's), the plan through its inputs (each tactic's button, the pre-battle school's picker,
// the battle cry, the duel stance, an Evil realm's conquest doctrine), the heir's points through allocateHeirSkill, a
// research lead through its radio button, a declaration through its button (the choices given by Claude's turn tool's
// own theChoicesGivenToTheForm, so the one way the tool gives a realm's choices is held here on every kind; each
// order the form takes). What the portal writes to the realm's row must deep-equal the copy's payload. A choice the form doesn't offer leaves its field empty (or its button disabled),
// so the test also proves the copy gives only what the form offers. Each kind of choice the copy makes is asserted to
// happen at least once.
//
// The states and reports are the matrix's: each game is played in the engine's vm as tools/balance/every-realm.ts plays
// the matrix's games (tests/lib/matrix-game.ts), and the report for a state is the one the turn before wrote, after its
// Spy stealth (the first turn's, which no turn wrote, and the staged state's are built by the views on the world, as
// Turn 0's is).
//
// Level 4 (page): the payload is assembled from the form's DOM (its selects, hidden inputs and the page's globals), so
// only the booted portal can say what it sends. One page booted once, about 1 s, then about 0.2 s a state.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// The balance matrix's scripted realm sends what the player portal sends (P1-15e's Decision 2): the portal booted once
// (jsdom, on a client of the test's own that reads the game's row and the realm's slot, and saves its orders as
// submit_orders does), then, for each
// state of `scripted-05` and `scripted-06` (set A; the Evil one), played on the engine's modules imported directly, and
// the states with what those games don't reach staged (a research pair, an heir, the column arranged in another order
// than the world's, a hero at a mastery's level; and, P1-15e3, the spare heroes beside a wandering hero who will serve,
// beside a rival realm's hero (at peace, and at war on turn 6), by a Weak lair they know with Sage 1 on five turns running, and in the orders for turn
// 6; and a realm met and at peace on turn 6), 48 states in all, the realm's report opened and the form given the scripted realm's choices
// (`tools/the-seeded-games-their-setup-and-their-figures/scripted.ts`) as a player gives them: each order through its select and `onActionChange`, its target
// through its field and its change (the Encounter Character list, the Recruit Armies boxes, the Spy, Search Lair, Hire
// Hero, Research and Practice Skill fields; a hire's card made by its field's change and its plan driven as a hero's),
// each tactic through its button, the school through its picker, the battle cry, the duel stance and the doctrine
// through their inputs, the heir's points through `allocateHeirSkill`, the research lead and the declaration through
// their buttons; the payload the portal writes deep-equals the copy's
// (`tools/the-seeded-games-their-setup-and-their-figures/the-orders-the-player-portal-sends.ts`), with no page error. A choice the form doesn't offer leaves
// its field empty, so the copy gives only what the form offers. Each kind of choice is asserted to happen at least
// once. Planted portals (the stance sent as the default: 43 of 43 states red; the doctrine dropped: the 24 of
// `scripted-06`; the school put first: 42; a fallen hero's orders dropped: the 2 with one) and planted copies (the line
// without its target: 43; the column in the world's order: the staged state) each turn it red (P1-15e2's figures, on
// its 43 states); P1-15e3's too: a planted copy without a Spy's ` — on <name>` (9 states red), a Search Lair's `prov`
// (8) or the hire card (2), and a planted portal without the same three (9, 8; the card's line `Defend`: 2); on the
// base it can't load (no copy). Level 4: the payload is assembled from the form's DOM; about 0.1 s a state. TypeScript,
// in `page/`
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { DISC_BY_ID } from '../../src/engine/discoveries.ts';
import { relKeyOf } from '../../src/engine/rules-on-plain-values/how-two-realms-stand-the-key-of-the-pair-and-the-state-its-entry-holds.ts';
import { L79_ORDERS } from '../../src/ui/player/l79-orders.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';
import { bootJsdom, readPage, type PageWindow } from '../lib/boot.ts';
import { theChoicesGivenToTheForm } from '../../tools/claudes-turns/the-orders-the-booted-form-offers-a-realms-heroes.ts';
import { PAGE_DRAWS_AS_IT_LOADS, setupsOf, slotRowsJsonOf, stampedAsTheShellSaves } from '../lib/matrix-game.ts';
import {
  MAP_SIZES,
  matrix,
  MAX_TURNS,
  SCRIPTED_REALM,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import {
  heroesBesideHim,
  planFor,
  scriptedChoices,
  type State,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/scripted.ts';
import type { WhatTheRealmChose } from '../../src/schemas/what-a-realm-chooses-in-the-orders-form-and-the-parts-of-the-saved-state-the-form-reads.ts';
import {
  theHeroesTheFormLists,
  theOrdersThePlayerPortalSends,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/the-orders-the-player-portal-sends.ts';

/** One state the portal is driven on: the saved state the turn will load, and the realm's report on it. */
interface AState {
  name: string;
  turn: number;
  state: State;
  report: Record<string, unknown>;
}
type Report = Record<string, unknown>;

/** Each state of `id` (set A), with the scripted realm's report on it, played on the engine's modules; and a function
 *  that builds the scripted realm's report on a state with no turn (as Turn 0's is built), with the same modules. */
async function statesOf(id: string): Promise<{ states: AState[]; reportOn: (state: State) => Report }> {
  const spec = matrix('A').find((g) => g.id === id);
  const size = MAP_SIZES[spec?.realms ?? 0];
  if (!spec || !size) throw new Error(`no game ${id} in set A`);
  const sc = await aStagedTurnOnTheEnginesModules({ seed: spec.seed });
  const { kcRng } = await import('../../src/engine/rng.ts');
  const { generateNewGame } = await import('../../src/engine/world/generate.ts');
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { buildTurnReport } = await import('../../src/views/turn-report.ts');
  const reportOn = (state: State): Report =>
    JSON.parse(
      JSON.stringify(buildTurnReport(playerView(structuredClone(state) as unknown as GameState, SCRIPTED_REALM))),
    ) as Report;
  for (let i = 0; i < PAGE_DRAWS_AS_IT_LOADS; i++) kcRng();
  const made = generateNewGame(setupsOf(spec) as Parameters<typeof generateNewGame>[0], { ...size }, 0, {
    seaPct: spec.seaPct,
  }) as Record<string, unknown>;
  Object.assign(made, {
    turnMode: { mode: 'manual', time: '20:00', everyDays: 1, nextDeadlineAt: null, turnRanAt: null },
    botDifficulty: 'hard',
    botDiplomacy: spec.diplomacy,
  });
  let state = JSON.stringify(made);
  let report = reportOn(JSON.parse(state) as State);
  const states: AState[] = [];
  for (let t = 1; t <= MAX_TURNS; t++) {
    const S = JSON.parse(state) as State & { gameOver?: unknown };
    if (S.gameOver) break;
    states.push({ name: `${id}, turn ${String(S.turn)}`, turn: S.turn, state: S, report });
    const played = sc.play(state, JSON.parse(slotRowsJsonOf(spec, state, S.turn)) as unknown[]);
    state = stampedAsTheShellSaves(JSON.stringify(played.S2));
    report = played.reports[SCRIPTED_REALM] ?? {};
  }
  return { states, reportOn };
}

/** At least `atLeast` living heroes of the scripted realm besides its king in `S`, staged whatever the game's course: a
 *  copy of one of its own for each missing (a hero, or else the king, as no king), unarmed and with nothing in hand,
 *  under a made-up name, standing where the one copied stands. */
function withSpareHeroesStaged(S: State, atLeast: number, name: string): void {
  const mine = S.characters.filter((c) => c.alive && c.player === SCRIPTED_REALM);
  const like = mine.find((c) => !c.isKing) ?? mine[0];
  if (!like) throw new Error(`${name}: the realm has no hero to copy`);
  let nextId = Math.max(...S.characters.map((c) => c.id)) + 1;
  for (let n = mine.filter((c) => !c.isKing).length; n < atLeast; n++) {
    const copy = structuredClone(like);
    Object.assign(copy, { id: nextId++, name: `Staged Hero ${String(n)}`, isKing: false, _isHeir: false });
    Object.assign(copy, { items: [], armies: [] });
    S.characters.push(copy);
    const there = S.world.provinces[copy.location];
    if (there) there.characters = [...(there.characters ?? []), copy.id];
  }
}

/** `from` with what the two scripted games don't reach staged on the scripted realm (a research pair only after a
 *  discovery, an heir is crowned only when a king falls, no scripted realm reorders its column, no scripted hero
 *  reaches a mastery's level, and a world may give the realm no thief): a research pair, an heir with points to spend,
 *  the column arranged in another order than the world's, its last hero at Tactical 7 (Feigned Retreat), moved where no one stands beside him if anyone does, and Thief 1 for
 *  the first hero whose plan this turn takes the Steal tactic (a plan is the hero's id and the turn's, no dice); its
 *  report built by the views. */
function withWhatTheGamesDontReachStaged(from: AState, reportOn: (state: State) => Report): AState {
  const S = structuredClone(from.state);
  withSpareHeroesStaged(S, 1, from.name); // an heir, whatever the game's course
  const mine = S.characters.filter((c) => c.alive && c.player === SCRIPTED_REALM);
  const king = mine.find((c) => c.isKing);
  const heir = mine.find((c) => !c.isKing);
  const realm = S.players[SCRIPTED_REALM];
  if (!king || !heir || !realm) throw new Error(`${from.name}: no king, no other hero, or no realm to stage on`);
  realm.pendingDiscoveryChoices = [
    {
      key: `rc${String(S.turn - 1)}_${String(king.id)}_2`,
      options: Object.keys(DISC_BY_ID).slice(0, 2),
      ...{ turn: S.turn - 1, charId: king.id, charName: king.name ?? '', category: '' },
    },
  ];
  Object.assign(heir, { _isHeir: true, _pendingSkillAllocation: 4 });
  // the master: the last hero but the king, moved to the first land province where no one stands beside him if anyone
  // does where he is (a hero beside him is spied on first, whatever his level)
  const master = mine.filter((c) => !c.isKing).at(-1);
  if (!master) throw new Error(`${from.name}: no hero but the king to stage a master on`);
  for (const to of [master.location, ...S.world.provinces.filter((p) => p.terrain !== 'sea').map((p) => p.id)]) {
    const was = S.world.provinces[master.location];
    if (was?.characters) was.characters = was.characters.filter((id) => id !== master.id);
    const now = S.world.provinces[to];
    if (now) now.characters = [...(now.characters ?? []), master.id];
    master.location = to;
    if (heroesBesideHim(S, SCRIPTED_REALM, master).length === 0) break;
  }
  if (heroesBesideHim(S, SCRIPTED_REALM, master).length > 0)
    throw new Error(`${from.name}: no land province where no one stands beside the master`);
  master.skills = { ...master.skills, tactical: 7 };
  const thief = mine.find((c) => planFor({ ...c, skills: { ...c.skills, thief: 1 } }, S.turn).tactics.includes('ST'));
  if (!thief) throw new Error(`${from.name}: no hero whose plan on turn ${String(S.turn)} takes the Steal tactic`);
  thief.skills = { ...thief.skills, thief: 1 };
  // the column as the player arranged it: not the world's order, which the games' own columns keep
  realm.heroOrder = mine.map((c) => String(c.id)).reverse();
  return {
    name: `${from.name}, a research pair, an heir, an arrangement, a master and a thief staged`,
    turn: S.turn,
    state: S,
    report: reportOn(S),
  };
}

/** States made from `from` on which each of the spare heroes' orders (P1-15e3) is given whatever the games' dice: the
 *  realm at peace (so no hero chases), its heroes but the king (two at least: a copy of one of its own for each
 *  missing) unarmed in a province of its own where no one else stands (anyone there moved out), and then: a
 *  wandering hero beside them who will serve (a rival's hero made one where none is left; one hires him, the other
 *  spies on him); a rival's hero beside them (each spies on him); a Weak lair they know there and Sage 1, on five turns running (each order
 *  of the rest in turn: Search Lair, Research, Practice Skill, Explore, Rest); the orders for turn 6 (a release); and
 *  turn 6 again with a realm that holds land met and at peace (the declaration of war, whatever the games' course).
 *  Each report built by the views. */
function theSpareHeroesOrdersStaged(from: AState, reportOn: (state: State) => Report): AState[] {
  const moveTo = (S: State, c: State['characters'][number], to: number) => {
    const was = S.world.provinces[c.location];
    if (was?.characters) was.characters = was.characters.filter((id) => id !== c.id);
    const now = S.world.provinces[to];
    if (now) now.characters = [...(now.characters ?? []), c.id];
    c.location = to;
  };
  const staged = (what: string, stage: (S: State, home: number) => void, turn = from.turn): AState => {
    const S = structuredClone(from.state);
    S.turn = turn;
    S.relations = {};
    const realm = S.players[SCRIPTED_REALM];
    const othersIn = (id: number) =>
      S.characters.filter((c) => c.alive && c.player !== SCRIPTED_REALM && c.location === id);
    // A province of the realm's own with no one else in it, staged whatever the game's course: the first that's
    // free, or else its first, with the others standing there moved to another province.
    const own = realm?.provinces ?? [];
    const home = own.find((id) => othersIn(id).length === 0) ?? own[0];
    if (home == null) throw new Error(`${from.name}: the realm holds no province to stage on`);
    const elsewhere = S.world.provinces.find((p) => p.id !== home && p.terrain !== 'sea');
    if (!elsewhere) throw new Error(`${from.name}: no other province to move the others to`);
    for (const c of othersIn(home)) moveTo(S, c, elsewhere.id);
    withSpareHeroesStaged(S, 2, from.name);
    const spare = S.characters.filter((c) => c.alive && c.player === SCRIPTED_REALM && !c.isKing);
    for (const c of spare) {
      moveTo(S, c, home);
      c.armies = [];
    }
    stage(S, home);
    return { name: `${from.name}, ${what} staged`, turn, state: S, report: reportOn(S) };
  };
  const alignment = from.state.players[SCRIPTED_REALM]?.alignment;
  const beside = (S: State, home: number, c: State['characters'][number] | undefined, who: string) => {
    if (!c) throw new Error(`${from.name}: no ${who} to stage`);
    moveTo(S, c, home);
    Object.assign(c, { armies: [], items: [], _invisTurn: undefined, _unspottedTurn: undefined });
  };
  return [
    staged('a wandering hero beside the spare heroes', (S, home) => {
      // a wanderer, whatever the game's course: where every one has been hired or fallen, a rival's hero made one
      const wanderer =
        S.characters.find((c) => c.alive && c.player === null && !c._isNeutralGuard) ??
        S.characters.find((c) => c.alive && c.player != null && c.player !== SCRIPTED_REALM && !c.isKing);
      if (wanderer) Object.assign(wanderer, { player: null, _isNeutralGuard: false });
      beside(S, home, wanderer, 'wandering hero');
      // no Spy to slip by with, and of the realm's own alignment: he will serve
      Object.assign(wanderer ?? {}, { skills: { melee: 1 }, alignment, _justDefeated: false });
    }),
    staged('a rival realm’s hero beside the spare heroes', (S, home) => {
      const rival = S.characters.find((c) => c.alive && c.player != null && c.player !== SCRIPTED_REALM && !c.isKing);
      beside(S, home, rival, 'rival realm’s hero');
    }),
    staged(
      'a rival realm’s hero at war beside the spare heroes, turn 6',
      (S, home) => {
        // the realm at war with his, so its first hero sets out after him (Encounter Character)
        const rival = S.characters.find((c) => c.alive && c.player != null && c.player !== SCRIPTED_REALM && !c.isKing);
        beside(S, home, rival, 'rival realm’s hero');
        if (rival?.player == null) throw new Error(`${from.name}: no rival realm’s hero to stage`);
        S.relations = { [relKeyOf(SCRIPTED_REALM, rival.player)]: 'enemy' };
      },
      6,
    ),
    ...[0, 1, 2, 3, 4].map((i) =>
      staged(
        `a Weak lair the spare heroes know and Sage 1, turn ${String(from.turn + i)}`,
        (S, home) => {
          const p = S.world.provinces[home];
          const like = S.world.provinces.flatMap((q) => q.features ?? []).find((f) => !f.ritualSite);
          if (!p || !like) throw new Error(`${from.name}: no lair to copy`);
          const lair = structuredClone(like);
          Object.assign(lair, { cleared: false, tier: 'Weak', discoveredBy: [SCRIPTED_REALM] });
          if (lair.monster) lair.monster.power = 'Weak';
          p.features = [...(p.features ?? []), lair];
          for (const c of S.characters.filter((x) => x.player === SCRIPTED_REALM && !x.isKing))
            c.skills = { ...c.skills, sage: 1 };
        },
        from.turn + i,
      ),
    ),
    staged('the orders for turn 6', () => undefined, 6),
    staged('a hero fallen this turn', (S) => {
      // a spare hero killed in this turn's fighting: the form still lists him, with no order to give (staged)
      const fallen = S.characters.find((c) => c.alive && c.player === SCRIPTED_REALM && !c.isKing);
      if (!fallen) throw new Error(`${from.name}: no hero to stage as fallen`);
      Object.assign(fallen, { alive: false, killedThisTurn: true });
    }),
    staged(
      'a realm met and at peace, turn 6',
      (S) => {
        const realm = S.players[SCRIPTED_REALM];
        const other = S.world.provinces.find(
          (p) => p.owner != null && p.owner !== SCRIPTED_REALM && p.terrain !== 'sea',
        );
        if (!realm || other?.owner == null) throw new Error(`${from.name}: no other realm holding land to meet`);
        realm._encountered = [other.owner];
      },
      6,
    ),
  ];
}

const fifth = await statesOf('scripted-05');
const sixth = await statesOf('scripted-06');
const turn5 = fifth.states.find((s) => s.turn === 5);
if (!turn5) throw new Error('scripted-05 has no turn 5');
const STATES = [
  ...fifth.states,
  ...sixth.states,
  withWhatTheGamesDontReachStaged(turn5, fifth.reportOn),
  ...theSpareHeroesOrdersStaged(turn5, fifth.reportOn),
];
const choicesOf = (s: AState): WhatTheRealmChose => scriptedChoices(s.state, SCRIPTED_REALM, s.turn).chose;

// ── The page, on a stand-in database of its own ──
// Two rows the form reads and writes (the game, and the scripted realm's slot), on a client that answers every other
// read with nothing; no fake database (lib/fake-db.ts), which this test needs no more of.
type Row = Record<string, unknown>;
const slot: Row = {
  id: 'gp0',
  game_id: 'G1',
  user_id: 'u0',
  player_index: SCRIPTED_REALM,
  display_name: 'Realm0',
  orders_submitted: false,
  orders: null,
  turn_report: '{}',
};
const game: Row = {
  id: 'G1',
  name: 'Matrix',
  gm_user_id: 'gm1',
  status: 'active',
  turn: 1,
  max_players: 4,
  max_turns: 0,
  block_eliminated_msgs: false,
};
const TABLES: Record<string, Row[]> = { games: [game], game_players: [slot] };

/** A client that reads and updates TABLES' rows by `eq`, saves the realm's orders as submit_orders does, and answers
 *  every other call with nothing. */
function aClientOnTwoRows(): unknown {
  const query = (table: string) => {
    const where: [string, unknown][] = [];
    let change: Row | null = null;
    const rows = () => (TABLES[table] ?? []).filter((r) => where.every(([k, v]) => r[k] === v));
    const answer = () => {
      if (change) for (const r of rows()) Object.assign(r, change);
      return { data: change ? null : rows().map((r) => ({ ...r })), error: null };
    };
    const q: Record<string, unknown> = {
      eq: (k: string, v: unknown) => (where.push([k, v]), q),
      update: (values: Row) => ((change = values), q),
      single: () => Promise.resolve({ data: rows()[0] ? { ...rows()[0] } : null, error: null }),
      maybeSingle: () => Promise.resolve({ data: rows()[0] ? { ...rows()[0] } : null, error: null }),
      then: (resolve: (r: unknown) => unknown, reject: (e: unknown) => unknown) =>
        Promise.resolve(answer()).then(resolve, reject),
    };
    for (const m of ['select', 'neq', 'in', 'is', 'not', 'or', 'gt', 'gte', 'lt', 'lte', 'order', 'limit', 'range'])
      q[m] = () => q;
    for (const m of ['insert', 'upsert', 'delete']) q[m] = () => q;
    return q;
  };
  const session = { user: { id: 'u0', email: 'player@example.com' } };
  const channel = { on: () => channel, subscribe: () => channel, unsubscribe: () => undefined };
  return {
    from: query,
    // submit_orders as the order form calls it: the realm the account holds in the game keeps the orders sent (null:
    // kept) and whether they're submitted (null: kept). This test checks what the form sends, not the function's checks.
    rpc: (fn: string, args: Row) => {
      const realm = (TABLES['game_players'] ?? []).find(
        (r) => fn === 'submit_orders' && r['game_id'] === args['p_game'] && r['user_id'] === session.user.id,
      );
      if (realm && args['p_orders'] !== null) realm['orders'] = args['p_orders'];
      if (realm && args['p_submitted'] !== null) realm['orders_submitted'] = args['p_submitted'];
      return Promise.resolve({ data: null, error: null });
    },
    auth: {
      getSession: () => Promise.resolve({ data: { session }, error: null }),
      getUser: () => Promise.resolve({ data: { user: session.user }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => undefined } } }),
    },
    channel: () => channel,
    removeChannel: () => undefined,
  };
}

let W: PageWindow;
const errors: string[] = [];

beforeAll(async () => {
  const client = aClientOnTwoRows();
  W = bootJsdom(readPage('kingdoms-call-player-portal.html'), {
    supabase: { createClient: () => client },
    setup(w) {
      w.addEventListener('error', (e) => errors.push(e.error?.stack ?? e.message));
      w.onunhandledrejection = (e) => errors.push(String(e.reason));
      w.console.error = (...a) => errors.push('console.error: ' + a.map(String).join(' '));
      w.console.warn = () => undefined;
      w.console.log = () => undefined;
      w['alert'] = (m: unknown) => errors.push('alert: ' + String(m));
      w['scrollTo'] = () => undefined; // jsdom has no scrolling: the mobile view scrolls to the report
    },
  }).window;
  await new Promise((r) => setTimeout(r, 900));
  // The page's short timers (a field rebuilt "once the DOM exists", the research box) are queued and run in order at
  // the end of each step, as tests/lib/screens.ts does; long ones (polls) are dropped.
  W.eval(`window.__kcQ=[];window.__kcN=0;
    window.setTimeout=(f,ms,...a)=>{ if(ms>=1000) return 0; const id=++window.__kcN; window.__kcQ.push({f,a,ms:+ms||0,id}); return id; };
    window.clearTimeout=id=>{ window.__kcQ=window.__kcQ.filter(t=>t.id!==id); };
    window.__kcRun=()=>{ for(let r=0;r<20&&window.__kcQ.length;r++){ const q=window.__kcQ.splice(0).sort((x,y)=>x.ms-y.ms||x.id-y.id);
      for(const t of q){ if(typeof t.f==='function') t.f(...t.a); } } };`);
}, 10_000);
afterAll(() => {
  W.close();
});

/** What the portal writes to the realm's row for `s`, given the realm's choices through its form. */
async function whatThePortalSends(s: AState): Promise<unknown> {
  game['turn'] = s.turn;
  Object.assign(slot, { turn_report: JSON.stringify(s.report), orders: null, orders_submitted: false });
  errors.length = 0;
  await W.eval(`(async()=>{ await openReport('gp0'); window.__kcRun(); })()`);
  // the choices given as a player gives them, by the way Claude's turn tool gives them (one way, for both)
  const verdicts = await theChoicesGivenToTheForm(W, choicesOf(s));
  await W.eval(`(async()=>{ await doSubmitOrders(); window.__kcRun(); })()`);
  expect(errors).toEqual([]);
  expect(
    Object.values(verdicts)
      .flat()
      .filter((v) => v !== 'taken'),
  ).toEqual([]);
  expect(slot['orders_submitted']).toBe(true);
  return JSON.parse(String(slot['orders']));
}

describe('the portal, given the scripted realm’s choices, sends what the copy sends', () => {
  test.for(STATES.map((s) => [s.name, s] as const))('%s', async ([, s]) => {
    const copy = JSON.parse(
      JSON.stringify(theOrdersThePlayerPortalSends(s.state, SCRIPTED_REALM, s.turn, choicesOf(s))),
    ) as unknown;
    expect(await whatThePortalSends(s)).toEqual(copy);
  });
});

describe('each kind of choice the copy makes is driven at least once', () => {
  const each = STATES.map((s) => ({ s, chose: choicesOf(s) }));
  const plans = each.flatMap(({ chose }) => Object.values(chose.plans));
  const picked = each.flatMap(({ chose }) => Object.values(chose.orders).flatMap((o) => o.filter((x) => x != null)));
  const gave = (action: string, target?: (t: string) => boolean): boolean =>
    picked.some((o) => o.action === action && (!target || target(o.target)));
  // A Spy's target, read in the state the order was given in: a hero can be a wanderer in one state and a realm's in
  // another (hired, released), so a set of every state's wanderers would miscount him.
  const spiedOn = (wanderer: boolean): boolean =>
    each.some(({ s, chose }) =>
      Object.values(chose.orders).some((o) =>
        o.some((x) => {
          if (x?.action !== 'Spy' || !x.target.startsWith('char:')) return false;
          const c = s.state.characters.find((y) => `char:${String(y.id)}` === x.target);
          return c != null && (c.player == null) === wanderer;
        }),
      ),
    );
  const kinds: [string, boolean][] = [
    ['an Encounter Character order', gave('Encounter Character')],
    ['a Recruit Armies order', gave('Recruit Armies')],
    ['a Spy on a wandering hero', spiedOn(true)],
    ['a Spy on a rival realm’s hero', spiedOn(false)],
    ['a Search Lair order', gave('Search Lair')],
    [
      'a Hire Hero order, with its card’s plan',
      gave('Hire Hero') && each.some(({ chose }) => Object.keys(chose.plans).some((id) => id.startsWith('hired_'))),
    ],
    ['a Release Hero order', gave('Release Hero')],
    ['an Explore order', gave('Explore')],
    ['a Rest order', gave('Rest')],
    ['a Practice Skill order', gave('Practice Skill')],
    ['a Research order', gave('Research')],
    ['a mastery', picked.some((o) => o.action in L79_ORDERS)],
    [
      'a hero fallen this turn',
      each.some(({ s }) => theHeroesTheFormLists(s.state, SCRIPTED_REALM).some((c) => !c.alive)),
    ],
    [
      'two heroes or more in the column',
      each.some(({ s }) => theHeroesTheFormLists(s.state, SCRIPTED_REALM).length > 1),
    ],
    [
      'the column in an arrangement that isn’t the world’s order',
      each.some(({ s }) => {
        const column = theHeroesTheFormLists(s.state, SCRIPTED_REALM).map((c) => c.id);
        return column.join() !== [...column].sort((a, b) => a - b).join();
      }),
    ],
    ['an heir’s points', each.some(({ chose }) => Object.values(chose.heirPoints).some((p) => p.length > 0))],
    ['a research lead kept', each.some(({ chose }) => Object.keys(chose.discoveryChoices).length > 0)],
    ['a declaration of war', each.some(({ chose }) => Object.values(chose.diplomacy).includes('enemy'))],
    ['three tactics', plans.some((p) => p.tactics.length === 3)],
    ['the Steal tactic', plans.some((p) => p.tactics.includes('ST'))],
    ['a pre-battle school', plans.some((p) => p.school !== '')],
    ['a battle cry', plans.some((p) => p.notes !== '')],
    ...['challenge', 'accept', 'refuse'].map((d): [string, boolean] => [
      `the duel stance ${d}`,
      plans.some((p) => p.duelStance === d),
    ]),
  ];
  test.for(kinds)('%s', ([, happened]) => {
    expect(happened).toBe(true);
  });
});
