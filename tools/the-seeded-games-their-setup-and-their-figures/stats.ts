// The statistics half of the balance matrix: per game, the figures a rule change moves, from
// the telemetry (turn_events: `outcomes`, `pre` and `post`), the GM log and the saved state. The chase figures come
// from the GM log's lines by the kind each is stored with (the kinds below): a kind the engine
// renames is a type error here, and a kind its lines no longer carry shows as a scripted case that never happens, and
// the run fails.
//
// Every statistic is a pair [sum, count] for one game, so the figure for many games is sum of sums / sum of counts:
// "attacker won" is [battles won, battles fought], "battles fought" is [battles, 1] (a mean per game), a figure that
// doesn't apply to a game is [0, 0]. Resampling whole games (paired.ts) then needs nothing else. A statistic's name is
// its base, or its base and a slice: 'battles: attacker won | by terrain: hills'.

import type { LineFact } from '../../src/engine/turn/events-and-their-audiences.ts';

export type Stat = [sum: number, count: number];
export type Stats = Record<string, Stat>;

/** The bases that are counts per game: a game that lacks one of their slices had none, [0, 1]. Any other statistic a
 *  game lacks didn't apply to it, [0, 0]. */
export const PER_GAME = new Set([
  'battles: fought',
  'battles: provinces left unresolved',
  'lairs: attempts',
  'heroes: deaths',
  'spells: cast',
  'items: gained',
  'titles: held at the end',
  'chases: Encounter orders',
  'chases: waited for a battle',
]);
/** The grades of a lair's guardian, weakest first, and the turn the climb up them is read at. */
export const THE_GRADES_OF_A_LAIR = ['Weak', 'Moderate', 'Powerful', 'Legendary'] as const;
export const THE_TURN_THE_CLIMB_IS_READ_AT = 20;
/** A game's yes or no, by grade: whether any realm's hero had beaten a guardian of the grade by that turn. */
export const A_GUARDIAN_BEATEN_BY_THE_TURN = `lairs: a guardian beaten by turn ${String(THE_TURN_THE_CLIMB_IS_READ_AT)}`;
/** The first turn any realm's hero beat a guardian of the grade: a mean over the games in which one fell. */
export const THE_FIRST_TURN_A_GUARDIAN_WAS_BEATEN = 'lairs: the first turn a guardian was beaten';
export const baseOf = (key: string): string => key.split(' | ')[0] ?? key;
/** A game's value for `key`, with a missing one filled in (PER_GAME). */
export const valueOf = (s: Stats, key: string): Stat => s[key] ?? [0, PER_GAME.has(baseOf(key)) ? 1 : 0];

export interface Battle {
  ph: number;
  prov: number;
  terrain: string;
  kind: string;
  atkPi: number | null;
  atkChar: number;
  defPi: number | null;
  defChar: number;
  won: boolean;
  atkLost: number;
  defLost: number;
  side: 'atk' | 'def';
  /** Each side's strength as the battle counted it (read by the bots' way of play). */
  atkStr?: number;
  defStr?: number;
}
export interface LairFight {
  pi: number;
  power: string;
  won: boolean;
  fled: boolean;
  killed: boolean;
  /** Its phase and its hero (read where a king's death is set against the lair he died in). */
  ph?: number;
  charId?: number;
}
export interface Death {
  ph: number;
  charId: number;
  how: string;
  /** The fallen's realm, whether he was king, where he fell, and his killer's realm (none for no killer or a hero of
   *  no realm): read by the bots' heroes and kings lost. */
  pi?: number | null;
  king?: boolean;
  prov?: number | null;
  killerPi?: number | null;
}
export interface Spell {
  pi: number;
  school: string;
  ok: boolean;
}
export interface Snapshot {
  gold: number;
  provinces: number;
  str: number;
  titles?: unknown[];
  characters?: { id: number; units?: { t: string }[]; skills?: Record<string, number> }[];
  /** Its provinces that aren't sea, its living characters, and whether it conceded (telRealmSnapshot's): read by the
   *  bots' results. */
  land?: number;
  chars?: number;
  conceded?: boolean;
  /** Its tax and its companies, led and in garrisons (telRealmSnapshot's): read by the bots' way of play. */
  tax?: number;
  units?: number;
}
/** One turn_events row: one realm, one turn. */
export interface TelemetryRow {
  turn: number;
  player_index: number;
  orders?: { chars?: Record<string, { ph?: ({ a?: string } | null)[] }> };
  pre: Snapshot;
  post: Snapshot;
  outcomes: {
    battles: { list: Battle[] };
    encounters: { list: LairFight[] };
    deaths: { list: Death[] };
    spells: { list: Spell[] };
    delta: { items: number };
    /** The provinces the realm gained in the turn. */
    captures?: { gained?: number };
  };
}
export interface GameOver {
  turn: number;
  byReckoning?: boolean;
  byElimination?: boolean;
  byConcession?: boolean;
  /** The realm the end crowns (the victory's `winner`); none where the end names none. Read only by the bots'
   *  results. */
  winner?: number | null;
  /** Each realm's row on the final standings, by its index: the Reckoning's score. */
  standings?: readonly { index: number; score: number }[];
}
export interface GameRecord {
  telemetry: TelemetryRow[];
  /** Every GM log line of the game. */
  gmLog: { text?: unknown; kind?: unknown }[];
  /** Provinces with an unresolved battle in the saved state, after each turn. */
  unresolved: number[];
  gameOver: GameOver | null;
}

/** The kind of a GM log line, as the GM log stores it beside the line's words. */
export type TheKindOfAStoredLine = LineFact['kind'];

/** The kinds of GM log line the chase figures are read from (the GM portal's advancePursuit): a hunter setting out on
 *  an Encounter Character order, the catch roll, the quarry slipping away from it, a chase held by a battle. */
export const THE_KINDS_OF_LINE_THE_CHASE_FIGURES_ARE_READ_FROM: Readonly<
  Record<'chaseStart' | 'chaseRoll' | 'chaseMissed' | 'chaseWaited', ReadonlySet<TheKindOfAStoredLine>>
> = {
  chaseStart: new Set<TheKindOfAStoredLine>(['a hunter sets out to run down his quarry']),
  chaseRoll: new Set<TheKindOfAStoredLine>(['a chaser rolls to close on his quarry']),
  chaseMissed: new Set<TheKindOfAStoredLine>(["a chaser's quarry slips away"]),
  chaseWaited: new Set<TheKindOfAStoredLine>([
    'a chaser with a battle on his hands holds the chase over',
    'a chaser closes on his quarry on ground already a battlefield',
  ]),
};

/** GM log line `line` is stored with one of `kinds`. */
export function aStoredLineOfOneOfTheKinds(
  line: GameRecord['gmLog'][number],
  kinds: ReadonlySet<TheKindOfAStoredLine>,
): boolean {
  const theKinds: ReadonlySet<unknown> = kinds;
  return theKinds.has(line.kind);
}

/** How often each scripted case happened in a game: what bots never do, or too rarely to measure. The balance run (tools/balance/run.ts) fails
 *  a run in which a case never happened, unless a required scenario gives it (run.ts's CASES_A_REQUIRED_SCENARIO_GIVES). */
export interface Cases {
  /** The scripted chaser set out after an enemy on an Encounter Character order. */
  encounter: number;
  /** A scripted chase held by an unresolved battle where the chaser stood or caught up (advancePursuit's "must
   *  wait"): 0 times in 144 bot games at scoping. Counted and printed, but required of the named scenario
   *  `a-chase-held-by-an-unresolved-battle`, not of the games: they meet it only by luck. */
  battleChase: number;
}
export const CASE_NAMES: Record<keyof Cases, string> = {
  encounter: 'Encounter Character',
  battleChase: 'a chase held by an unresolved battle',
};

/** The scripted cases one turn's GM log `log` meets for the scripted realm's plan (scripted.ts): Encounter, its
 *  chaser setting out; and a chase held by a battle, once a turn for each hero whose chase waited (a held chase is
 *  logged again in each phase it waits). Each read from a line of its hero, by the line's kind. */
export function theScriptedCasesOfATurn(
  log: readonly { charId?: unknown; kind?: unknown }[],
  plan: { chaser: { heroId: number } | null; battleChases: readonly { heroId: number }[] },
): Cases {
  const by = (id: number, kinds: ReadonlySet<TheKindOfAStoredLine>) =>
    log.some((e) => e.charId === id && aStoredLineOfOneOfTheKinds(e, kinds));
  const { chaseStart, chaseWaited } = THE_KINDS_OF_LINE_THE_CHASE_FIGURES_ARE_READ_FROM;
  return {
    encounter: plan.chaser && by(plan.chaser.heroId, chaseStart) ? 1 : 0,
    battleChase: [plan.chaser, ...plan.battleChases].filter((c) => c && by(c.heroId, chaseWaited)).length,
  };
}

/** The most common unit type in an army, ties to the one met first; 'none' for no army. */
export function leadingUnit(units: { t: string }[] | undefined): string {
  const counts = new Map<string, number>();
  for (const u of units ?? []) counts.set(u.t, (counts.get(u.t) ?? 0) + 1);
  let best = 'none';
  let n = 0;
  for (const [t, k] of counts) {
    if (k > n) {
      best = t;
      n = k;
    }
  }
  return best;
}

export function gameStats(g: GameRecord): Stats {
  const s: Stats = {};
  const add = (key: string, sum: number, count: number) => {
    const v = s[key] ?? [0, 0];
    v[0] += sum;
    v[1] += count;
    s[key] = v;
  };
  // A count per game (PER_GAME): the game counts once, whatever the figure.
  const perGame = (key: string, n: number) => {
    if (!PER_GAME.has(baseOf(key))) throw new Error(`${key}: not a count per game (PER_GAME)`);
    add(key, n, 0);
  };
  const share = (key: string, yes: boolean) => {
    add(key, yes ? 1 : 0, 1);
  };

  // Battles, each counted once: from the attacker's row, or the defender's when the attacker is neutral (each realm's
  // row lists the battles it fought, from its side).
  let fought = 0;
  for (const row of g.telemetry) {
    for (const b of row.outcomes.battles.list) {
      if (b.side === 'def' && b.atkPi != null) continue;
      fought++;
      const realmChar = b.side === 'atk' ? b.atkChar : b.defChar;
      const unit = leadingUnit(row.pre.characters?.find((c) => c.id === realmChar)?.units);
      share('battles: attacker won', b.won);
      share(`battles: attacker won | by kind: ${b.kind}`, b.won);
      share(`battles: attacker won | by terrain: ${b.terrain}`, b.won);
      share(`battles: attacker won | by the realm's leading unit: ${unit}`, b.won);
      add('battles: units lost by the attacker', b.atkLost, 1);
      add('battles: units lost by the defender', b.defLost, 1);
    }
  }
  perGame('battles: fought', fought);

  // Lairs: each realm's row lists its own heroes' fights.
  let lairs = 0;
  for (const row of g.telemetry) {
    for (const e of row.outcomes.encounters.list) {
      if (e.pi !== row.player_index) continue;
      lairs++;
      share('lairs: cleared', e.won);
      share(`lairs: cleared | by grade: ${e.power}`, e.won);
      share('lairs: hero fled', e.fled);
      share('lairs: hero killed', e.killed);
      perGame(`lairs: attempts | by grade: ${e.power}`, 1);
    }
  }
  perGame('lairs: attempts', lairs);
  // How far up the lairs' grades the realms' heroes climb: for each grade, whether any realm's hero had beaten such a
  // guardian by the turn (every game counts, a shorter one with the turns it had), and the first turn one fell (the
  // games in which one did).
  for (const grade of THE_GRADES_OF_A_LAIR) {
    const turns = g.telemetry.flatMap((row) =>
      row.outcomes.encounters.list.some((e) => e.pi === row.player_index && e.power === grade && e.won)
        ? [row.turn]
        : [],
    );
    const first = Math.min(...turns);
    share(`${A_GUARDIAN_BEATEN_BY_THE_TURN} | by grade: ${grade}`, first <= THE_TURN_THE_CLIMB_IS_READ_AT);
    if (turns.length) add(`${THE_FIRST_TURN_A_GUARDIAN_WAS_BEATEN} | by grade: ${grade}`, first, 1);
  }

  // Heroes' deaths: a death can be in two rows (the dead's and the killer's).
  const deaths = new Map<string, Death>();
  for (const row of g.telemetry) {
    for (const d of row.outcomes.deaths.list) deaths.set(`${String(row.turn)}:${String(d.ph)}:${String(d.charId)}`, d);
  }
  perGame('heroes: deaths', deaths.size);
  for (const d of deaths.values()) perGame(`heroes: deaths | by how: ${d.how}`, 1);

  // Spells, each from its caster's row.
  let cast = 0;
  for (const row of g.telemetry) {
    for (const sp of row.outcomes.spells.list) {
      if (sp.pi !== row.player_index) continue;
      cast++;
      share('spells: succeeded', sp.ok);
      share(`spells: succeeded | by school: ${sp.school}`, sp.ok);
    }
  }
  perGame('spells: cast', cast);

  // Realms at turns 10 and 20 and at the end (the game's last turn): a mean per realm. A game over sooner counts with
  // its last turn, so every game counts in each: two seed sets would otherwise compare different games (only the
  // longer ones reach turn 20).
  const lastTurn = Math.max(0, ...g.telemetry.map((r) => r.turn));
  for (const [when, turn] of [
    ['turn 10', Math.min(10, lastTurn)],
    ['turn 20', Math.min(20, lastTurn)],
    ['the end', lastTurn],
  ] as const) {
    for (const row of g.telemetry.filter((r) => r.turn === turn)) {
      add(`realms: gold at ${when}`, row.post.gold, 1);
      add(`realms: provinces at ${when}`, row.post.provinces, 1);
      add(`realms: army strength at ${when}`, row.post.str, 1);
    }
  }
  perGame(
    'items: gained',
    g.telemetry.reduce((n, r) => n + Math.max(0, r.outcomes.delta.items), 0),
  );
  perGame(
    'titles: held at the end',
    g.telemetry.filter((r) => r.turn === lastTurn).reduce((n, r) => n + (r.post.titles ?? []).length, 0),
  );

  // How the game ended.
  share('game: ended', g.gameOver != null);
  if (g.gameOver) {
    add('game: length in turns', g.gameOver.turn, 1);
    const how = g.gameOver.byElimination ? 'elimination' : g.gameOver.byConcession ? 'concession' : 'the Reckoning';
    for (const way of ['the Reckoning', 'elimination', 'concession']) share(`game: ended | by: ${way}`, way === how);
  }

  // Chases.
  const actions = g.telemetry.flatMap((r) =>
    Object.values(r.orders?.chars ?? {}).flatMap((c) => (c.ph ?? []).map((p) => p?.a)),
  );
  perGame('chases: Encounter orders', actions.filter((a) => a === 'encounter').length);
  const ofTheKinds = (kinds: ReadonlySet<TheKindOfAStoredLine>) =>
    g.gmLog.filter((e) => aStoredLineOfOneOfTheKinds(e, kinds)).length;
  const rolls = ofTheKinds(THE_KINDS_OF_LINE_THE_CHASE_FIGURES_ARE_READ_FROM.chaseRoll);
  const missed = ofTheKinds(THE_KINDS_OF_LINE_THE_CHASE_FIGURES_ARE_READ_FROM.chaseMissed);
  add('chases: caught', rolls - missed, rolls);
  perGame('chases: waited for a battle', ofTheKinds(THE_KINDS_OF_LINE_THE_CHASE_FIGURES_ARE_READ_FROM.chaseWaited));
  perGame(
    'battles: provinces left unresolved',
    g.unresolved.reduce((a, b) => a + b, 0),
  );

  // A count per game is the mean over the games: its count is the number of games.
  for (const v of Object.values(s)) if (v[1] === 0) v[1] = 1;
  return s;
}

/** The starts of the bots' results that are each a realm's yes or no [0/1, 1], so shares; the bots' other
 *  figures are means. */
export const WON_THE_GAME = 'bots: won the game';
export const HOLDS_LAND_AT_TURN = 'bots: holds land at turn ';
export const STILL_IN_THE_GAME_AT_TURN = 'bots: still in the game at turn ';
export const ABILITY_USED_AT_ALL = 'bots: ability used at all: ';
/** Of a realm's wars, those in which the two never met in battle; of its turns holding land, those its treasury ended
 *  with no gold. */
export const WARS_WITH_NO_BATTLE = 'bots: wars with no battle';
export const THE_TREASURY_ENDED_A_TURN_EMPTY = 'bots: the treasury ended a turn empty';
/** Of the provinces a realm bought with a Trade Pact, those it had lost again soon after. */
export const BOUGHT_LAND_SOON_LOST = 'bots: bought land lost within three turns';
/** Of a realm's attacks on a defender of some strength, those at these odds; and whether it cleared a lair of a grade. */
export const ATTACKS_AT_POOR_ODDS = 'bots: attacks at under 0.8 to 1';
export const ATTACKS_AT_THREE_TO_ONE = 'bots: attacks at 3 to 1 or better';
export const CLEARED_A_LAIR_OF_GRADE = 'bots: cleared a lair of grade: ';
/** Of a realm's Practice orders, those given each way; and its Hire orders for each wanderer in sight it could pay. */
export const PRACTICE_UNDER_A_MORE_SKILLED_COMRADE = 'bots: practice under a more skilled comrade';
export const PRACTICE_BESIDE_A_COMRADE_OF_HIS_LEVEL = 'bots: practice beside a comrade of his level';
export const PRACTICE_AT_THE_TOP_OF_THE_SKILL = 'bots: practice at the top of the skill';
export const PRACTICE_ALONE = 'bots: practice alone';
export const HIRE_ORDERS_FOR_EACH_WANDERER_IT_COULD_PAY = 'bots: Hire orders for each wanderer in sight it could pay';
export const THE_BOTS_SHARES: readonly string[] = [
  PRACTICE_UNDER_A_MORE_SKILLED_COMRADE,
  PRACTICE_BESIDE_A_COMRADE_OF_HIS_LEVEL,
  PRACTICE_AT_THE_TOP_OF_THE_SKILL,
  PRACTICE_ALONE,
  HIRE_ORDERS_FOR_EACH_WANDERER_IT_COULD_PAY,
  ATTACKS_AT_POOR_ODDS,
  ATTACKS_AT_THREE_TO_ONE,
  CLEARED_A_LAIR_OF_GRADE,
  BOUGHT_LAND_SOON_LOST,
  WARS_WITH_NO_BATTLE,
  THE_TREASURY_ENDED_A_TURN_EMPTY,
  WON_THE_GAME,
  STILL_IN_THE_GAME_AT_TURN,
  HOLDS_LAND_AT_TURN,
  ABILITY_USED_AT_ALL,
];

/** A share (shown as a percentage), rather than a count per game or a mean. */
export const isShare = (key: string): boolean =>
  THE_BOTS_SHARES.some((start) => baseOf(key).startsWith(start)) ||
  (!PER_GAME.has(baseOf(key)) &&
    !/^(realms: |battles: units lost |game: length |lairs: the first turn |bots: )/.test(baseOf(key)));
