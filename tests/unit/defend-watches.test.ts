// The Defend watch (a stage of resolveTurn), called directly on the engine's modules.
// Each case is staged on the middle of a bot world made by the engine: a province, its six neighbours and theirs, all
// open plain and empty but for the heroes staged there; realms 0 and 1 at war, 0 and 2 allied, 1 and 2 at peace.
// Properties (fast-check, seeded from KC_SEED) over made-up watches:
// - inDefendZone: the watch covers the province the hero stands in and its neighbours, and nothing while it is off.
// - defendBattleLocked: a hero is held only where a battle is unresolved and an armed foe (an enemy, a neutral host or
//   a leaderless one) still stands with him.
// - defendAnswerUnitGain: when an enemy raises a host in a province of a realm, the generals of that realm on watch next
//   door (a Good realm's, up to 2 provinces away: R-470) ride in, each once, if they lead troops, have a point of
//   movement of the right kind for each province of the way, can make each crossing, pass through no province where an
//   enemy host stands and are held by no battle; "would he answer?" (the dry run) names the same generals and changes
//   nothing.
// - runDefendReactions: a general rides out at most once a phase, only into a province of his realm next door (a Good
//   realm's, up to 2 provinces away: R-470) that an enemy column is marching into, the heaviest such threat, spending a
//   point for each province of the way; one whose own province is the target holds it.
//   Only the columns of realms at war with his own count, their strength alone (staged too: a realm at peace with his
//   marching beside the foe); a way he has no point of the right kind for is no way, so a lighter threat he can reach
//   calls him, in both passes.
//   Where the heaviest threat is one he can't ride to and a lighter one is, he rides to the lighter (R-512); staged too,
//   for columns marching in and for hosts standing in his watch.
//   Each of the two properties gives the realms their creeds, and always plays a few boards of its own first, so that
//   each kind of ride is played at every seed.
// - runReinforcementArrivals: a column marching into its own province, which an enemy column will reach first, is
//   hurried in ahead of it, spending one point; a faster column is left to march as it would.
// - Good's Defend answers the ally's land (R-277), staged: a Good general rides out to his ally's province next door at
//   each of the three answers; one of another creed, the ally of a Good realm, or one at peace with the foe stays.
//   One who rides out to a host standing in the ally's province and wins leaves it the ally's, and the ally reads the
//   battle (the dice pinned).
// - Call the Mist bars a rival's Defend (R-382), staged: a general stays out of his realm's province beside a
//   ritual site sacred to a Pagan realm whose king called the mist, at each of the three answers; an ally's rides out.
// Staged: the ride-out to a host already standing in the watch (runDefendMaterializedReactions), the lone hero's ambush
// (runDefendAmbush, the first die pinned), and what a general is told when his ride-out met no battle
// (reconcileDefendRideOuts). A general on drowned ground with no fleet is told once a phase he is stranded; one whose fleet has no
// sea moves left stays in silence, at both answers that read the water.
// Level 1 (unit): each function is called on a context made in the test; nothing else of the turn runs. The balance
// matrix calls each of them, but never runs the ride-in to a raised host, the battle with a host standing in the watch,
// a column hurried in, or a ride-out that met no battle (V8 coverage); here they are called directly. The
// scenario tests a-defend-order-is-done-once-it-has-brought-its-general-to-battle and
// a-general-on-defend-who-leads-ships-never-rides-overland stage some of them in whole turns.
// R-119: the lone hero's ambush passes over a hero whose Invisibility holds, and falls on the next quarry;
// a realm that watches him by Clairvoyance still lies in wait for him.
// Each line of the watch that no matrix game reaches, on its value (every die pinned): a general held by an unresolved
// battle told of the province threatened, the lines
// of a phase filed in it, a hero with no crossing recorded going by land in all four passes, the column hurried in
// (a realm listed once, a commander fallen since never marched), a host in the watch commanded by its better captain
// and routing together, a beaten general's ships left on his own ground and their mark cleared, ground a host has just taken won back unless a leaderless host of it stands there, and an
// ambusher with no plan fighting with his sword.
import '../lib/the-whole-engine.ts';
import fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import {
  aFreshTurnsContextOnTheWorld,
  botWorld,
  loadTheEngineOnItsModules,
  quietEngineLog,
  type TurnContext,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { timeLimitForPropertyRuns } from '../lib/time-limits.ts';

// fast-check's run count (tests/setup/fast-check.ts): 100, or 1,000 under KC_FULL. Each property's time limit is 50
// ms an input, so npm test's 100 keep Vitest's 5 s and KC_FULL's 1,000 get 50 s (tests/lib/time-limits.ts).
const RUNS = fc.readConfigureGlobal().numRuns ?? 100;

interface Unit {
  type: string;
  quality: string;
  race: string;
  unitName: string;
}
interface Province {
  id: number;
  row: number;
  col: number;
  name: string;
  terrain: string;
  owner: number | null;
  characters: number[];
  visitedBy?: number[];
  _battleUnresolved?: boolean;
  _hadBattleThisTurn?: boolean;
  _takenByUnitGain?: { turn: number; ph: number; from: number };
  [key: string]: unknown;
}
interface Character {
  id: number;
  name: string;
  player: number | null;
  isKing: boolean;
  alive: boolean;
  location: number;
  armies: Unit[];
  skills: Record<string, number>;
  _defend?: { active: boolean };
  _defendReactedPhase?: number;
  _defendRideOut?: { ph: number; provId: number; fromId: number; names: string[] };
  _attackedFrom?: number;
  _encounteredThisPhase?: number | null;
  _enteredProvThisPhase?: number;
  _leaderlessHost?: boolean;
  [key: string]: unknown;
}
interface World {
  turn: number;
  relations: Record<string, string>;
  players: { provinces: number[]; alignment?: string }[];
  characters: Character[];
  turnOrders: Record<number, ({ action: string; target?: string } | null)[]>;
  world: { cols: number; rows: number; provinces: Province[] };
}
interface Intent {
  c: Character;
  id: number;
  player: number;
  action: string;
  fromId: number;
  toId: number | null;
  dest: Province | null;
  cancelled: boolean;
  cancelReason: string | null;
}
type Intents = Map<number, Intent>;
interface Line {
  type: string;
  text: string;
  charId: number | null;
  provinceId: number | null;
}

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const WORLD = botWorld(engine, 3, { cols: 12, rows: 8 }, { seaPct: 20 });
const PH = 2;
// (the engine's own modules, fresh with it)
const theDefendWatch = await import('../../src/engine/units/defend-ride-outs-ambushes-and-reinforcements.ts');
const theIntents = await import('../../src/engine/turn/phase-intents-and-dependency-ordering.ts');
const { armyTotalStr: theTotalStrengthAsItsModuleExportsIt } =
  await import('../../src/engine/battle/best-commander.ts');
const { effStat: theEffectiveSkillAsItsModuleExportsIt } =
  await import('../../src/engine/heroes/effective-skills-and-hidden-heroes.ts');
const inDefendZone = theDefendWatch.inDefendZone as unknown as (
  tc: TurnContext,
  c: Character,
  P: Province | null,
) => boolean;
const inDefendZoneOfReach = theDefendWatch.inDefendZone as unknown as (
  tc: TurnContext,
  c: Character,
  P: Province | null,
  theProvincesHeRidesOutAcross: number,
) => boolean;
const defendBattleLocked = theDefendWatch.defendBattleLocked as unknown as (
  tc: TurnContext,
  c: Character,
  here: Province,
) => boolean;
const defendAnswerUnitGain = theDefendWatch.defendAnswerUnitGain as unknown as (
  tc: TurnContext,
  raiser: Character,
  prov: Province,
  ph: number,
  dryRun?: boolean,
) => Character[];
const runDefendReactions = theDefendWatch.runDefendReactions as unknown as (
  tc: TurnContext,
  ph: number,
  intents: Intents,
) => void;
const reconcileDefendRideOuts = theDefendWatch.reconcileDefendRideOuts as unknown as (
  tc: TurnContext,
  ph: number,
) => void;
const runDefendMaterializedReactions = theDefendWatch.runDefendMaterializedReactions as unknown as (
  tc: TurnContext,
  ph: number,
) => void;
const runDefendAmbush = theDefendWatch.runDefendAmbush as unknown as (tc: TurnContext, ph: number) => void;
const runReinforcementArrivals = theDefendWatch.runReinforcementArrivals as unknown as (
  tc: TurnContext,
  ph: number,
  intents: Intents,
) => void;
const buildPhaseIntents = theIntents.buildPhaseIntents as unknown as (tc: TurnContext, ph: number) => Intents;
const isHostileInvasion = theIntents.isHostileInvasion as unknown as (tc: TurnContext, it: Intent) => boolean;
const phaseInitCompare = theIntents.phaseInitCompare as unknown as (
  tc: TurnContext,
  ph: number,
) => (a: Character, b: Character) => number;
const armyTotalStr = theTotalStrengthAsItsModuleExportsIt as unknown as (
  tc: TurnContext,
  c: Character,
  prov: Province,
) => number;
const effStat = theEffectiveSkillAsItsModuleExportsIt as unknown as (
  tc: TurnContext,
  c: Character,
  stat: string,
) => number;
const getNeighborsP = engine.getNeighborsP as unknown as (
  p: Province,
  cols: number,
  rows: number,
  ps: Province[],
) => Province[];
const kcRng: { use(next: () => number): () => number } = engine.kcRng;
/** The turn's lines in words, as the views write them and the GM's log stores them (theTurnsLinesInWords):
 *  the Defend watch's lines are facts, their words there alone. */
const theTurnsLinesInWords = engine.theTurnsLinesInWords as unknown as (log: unknown) => { gmLog: Line[] };

const must = <T>(x: T | undefined | null, what: string): T => {
  if (x == null) throw new Error('missing ' + what);
  return x;
};
/** Runs `body` with the first die the engine draws pinned to `first` ([0, 1)), the rest from the dice as they were. */
function firstDie<T>(first: number, body: () => T): T {
  let pinned = true;
  const was = kcRng.use(() => {
    if (!pinned) return was();
    pinned = false;
    return first;
  });
  try {
    return body();
  } finally {
    kcRng.use(was);
  }
}

// ── The board ────
let nextId = 9000;
/** A fresh turn's context in phase PH on the bot world, with its middle cleared: the province at row 4, column 5 (X),
 *  its neighbours (ring1) and theirs (ring2) are open plain, unowned, with no garrison, guard or lair; nobody stands
 *  anywhere (every character is gone) and nobody has orders. */
function board() {
  const tc = aFreshTurnsContextOnTheWorld(engine, WORLD);
  tc._currentPhase = PH;
  tc._logCtx.phase = PH;
  const G = tc.G as unknown as World;
  G.relations = { '0-1': 'enemy', '0-2': 'allied', '1-2': 'neutral' };
  G.characters = [];
  G.turnOrders = {};
  const ps = G.world.provinces;
  ps.forEach((p) => {
    p.characters = [];
  });
  const nbrs = (p: Province) => getNeighborsP(p, G.world.cols, G.world.rows, ps);
  const X = must(
    ps.find((p) => p.row === 4 && p.col === 5),
    'the middle province',
  );
  const ring1 = nbrs(X);
  const ring2 = [...new Set(ring1.flatMap(nbrs))].filter((p) => p !== X && !ring1.includes(p));
  const near = [X, ...ring1, ...ring2];
  near.forEach((p) =>
    Object.assign(p, {
      terrain: 'plain',
      owner: null,
      features: [],
      garrisonArmies: [],
      neutralDefenders: [],
      npcArmies: 0,
    }),
  );
  G.players.forEach((pl) => {
    pl.provinces = pl.provinces.filter((id) => !near.some((p) => p.id === id));
  });
  const own = (p: Province, pi: number | null) => {
    G.players.forEach((pl) => {
      pl.provinces = pl.provinces.filter((id) => id !== p.id);
    });
    p.owner = pi;
    if (pi != null) must(G.players[pi], 'realm ' + String(pi)).provinces.push(p.id);
  };
  const lines = () => theTurnsLinesInWords(tc.turnLog).gmLog;
  return { tc, G, X, ring1, ring2, near, nbrs, own, lines };
}
type Board = ReturnType<typeof board>;

interface HeroSpec {
  player: number | null;
  at: Province;
  troops?: number;
  naval?: boolean;
  watch?: boolean;
  land?: number;
  sea?: number;
  king?: boolean;
  skills?: Record<string, number>;
}
/** Stands a new hero of `player` in `at`: `troops` companies of Men-at-Arms (with a fleet if `naval`), on a Defend watch
 *  if `watch`, with `land` and `sea` points of movement left (sea points count only with a fleet or for a hero with none,
 *  as the turn sets them). */
function hero(b: Board, s: HeroSpec): Character {
  const id = ++nextId;
  const armies: Unit[] = Array.from({ length: s.troops ?? 0 }, (_, k) => ({
    type: 'Men-at-Arms',
    quality: 'Average',
    race: 'Human',
    unitName: `Men-at-Arms #${String(id)}.${String(k)}`,
  }));
  if (s.naval)
    armies.push({ type: 'Galleon Fleet', quality: 'Average', race: 'Human', unitName: `Fleet #${String(id)}` });
  const c: Character = {
    id,
    name: `Hero ${String(id)}`,
    isKing: !!s.king,
    player: s.player,
    race: 'Human',
    alignment: 'Divine',
    temper: 'Cautious',
    hp: 20,
    maxHp: 20,
    skills: s.skills ?? { melee: 2, tactical: 2, march: 1 },
    aptitude: {},
    armies,
    items: [],
    location: s.at.id,
    locationName: s.at.name,
    alive: true,
    merits: 0,
    spellsUsedThisTurn: [],
    ...(s.watch ? { _defend: { active: true } } : {}),
  };
  b.G.characters.push(c);
  s.at.characters.push(id);
  const pools = b.tc as unknown as Record<string, Record<number, unknown>>;
  must(pools['movePoints'], 'movePoints')[id] = s.land ?? 1;
  must(pools['seaMovePoints'], 'seaMovePoints')[id] = s.sea ?? 0;
  must(pools['seaMoveActive'], 'seaMoveActive')[id] = !!s.naval && (s.sea ?? 0) > 0;
  must(pools['seaCap'], 'seaCap')[id] = s.naval ? 'all' : 'land';
  return c;
}
const points = (b: Board, c: Character) => {
  const pools = b.tc as unknown as Record<string, Record<number, number>>;
  return { land: pools['movePoints']?.[c.id] ?? 0, sea: pools['seaMovePoints']?.[c.id] ?? 0 };
};
const move = (b: Board, c: Character, to: Province) => {
  b.G.turnOrders[c.id] = [null, null, null, null, null];
  must(b.G.turnOrders[c.id], 'orders')[PH] = { action: 'Move', target: `prov:${String(to.id)}` };
};
const linesOf = (b: Board, c: Character) => b.lines().filter((l) => l.charId === c.id);

// ── The watch zone and the unresolved battle ────
describe('the watch zone and the battle that holds a general', () => {
  test('inDefendZone: the province the hero stands in and its neighbours, while the watch is on', () => {
    const b = board();
    const all = b.G.world.provinces;
    for (const at of b.near) {
      const c = hero(b, { player: 0, at, watch: true });
      const zone = new Set([at.id, ...b.nbrs(at).map((p) => p.id)]);
      expect(all.filter((P) => inDefendZone(b.tc, c, P)).map((P) => P.id)).toEqual(
        all.filter((P) => zone.has(P.id)).map((P) => P.id),
      );
      expect(inDefendZone(b.tc, c, null)).toBe(false);
      c._defend = { active: false };
      expect(all.some((P) => inDefendZone(b.tc, c, P))).toBe(false);
      delete c._defend;
      expect(all.some((P) => inDefendZone(b.tc, c, P))).toBe(false);
    }
  });

  const other = fc.record({
    player: fc.constantFrom<number | null>(null, 0, 1, 1, 2),
    state: fc.constantFrom('alive', 'alive', 'fallen', 'leaderless host'),
    troops: fc.nat(2),
  });
  test(
    'defendBattleLocked: only an unresolved battle with an armed foe still standing there holds him',
    timeLimitForPropertyRuns(RUNS, 50),
    () => {
      const seen = { held: 0, free: 0 };
      fc.assert(
        fc.property(fc.array(other, { maxLength: 4 }), fc.boolean(), (others, unresolved) => {
          const b = board();
          const c = hero(b, { player: 0, at: b.X, troops: 1, watch: true });
          if (unresolved) b.X._battleUnresolved = true;
          const foes = others.map((o) => {
            const e = hero(b, { player: o.player, at: b.X, troops: o.troops });
            if (o.state !== 'alive') e.alive = false;
            if (o.state === 'leaderless host') e._leaderlessHost = true;
            return { e, o };
          });
          const want =
            unresolved &&
            foes.some(({ o }) => o.state !== 'fallen' && o.troops > 0 && (o.player === null || o.player === 1));
          expect(defendBattleLocked(b.tc, c, b.X)).toBe(want);
          seen[want ? 'held' : 'free']++;
        }),
      );
      expect(seen.held).toBeGreaterThan(0);
      expect(seen.free).toBeGreaterThan(0);
    },
  );
});

// ── The ways a general on Defend may ride, as the rules write them (the two properties' model of the ride) ────
/** What a column holds: companies that march on land, ships, or both. */
interface AColumn {
  readonly landCompanies: boolean;
  readonly ships: boolean;
}
/** Whether a march takes the column from one province into the next (the rulebook's Defend section, "Ground he cannot
 *  cross"): only a fleet takes to the sea or leaves it (a land host on flooded ground is stranded), ships alone can't
 *  land, and no column with ships goes from land to land. */
const aMarchMayGo = (column: AColumn, from: Province, to: Province) =>
  column.ships === (from.terrain === 'sea' || to.terrain === 'sea') && (to.terrain === 'sea' || column.landCompanies);
/** The ways a general on Defend may ride from `from` to another province: straight there from next door; with none, a
 *  Good realm's also through one province where no host of a realm at war with his stands (R-470: up to 2 provinces, as
 *  a march). Each way is the provinces after `from`, the last the one he rides to; empty: he may not ride there. */
function theWaysHeMayRide(
  b: Board,
  o: {
    readonly from: Province;
    readonly to: Province;
    readonly creed: string;
    readonly column: AColumn;
    readonly anEnemyHostStandsIn: (p: Province) => boolean;
  },
): Province[][] {
  if (o.from === o.to) return [];
  const next = b.nbrs(o.from);
  if (next.includes(o.to) && aMarchMayGo(o.column, o.from, o.to)) return [[o.to]];
  if (o.creed !== 'Good') return [];
  return next
    .filter(
      (m) =>
        m !== o.to &&
        b.nbrs(m).includes(o.to) &&
        aMarchMayGo(o.column, o.from, m) &&
        aMarchMayGo(o.column, m, o.to) &&
        !o.anEnemyHostStandsIn(m),
    )
    .map((m) => [m, o.to]);
}
/** What a way costs (R-470): a point for each province of it, a sea point for a step that leaves or enters the sea. */
function theCostOfAWay(from: Province, way: readonly Province[]): { land: number; sea: number } {
  const bySea = way.filter((p, i) => p.terrain === 'sea' || (way[i - 1] ?? from).terrain === 'sea').length;
  return { land: way.length - bySea, sea: bySea };
}
/** The province he comes in from at the end of a way: the last he rides through, or the one he stood in. */
const theProvinceHeComesInFrom = (from: Province, way: readonly Province[]) => (way[way.length - 2] ?? from).id;

// ── A host raised in the watch: the generals within reach ride in at once ────
const watcher = fc.record({
  player: fc.constantFrom(0, 0, 0, 2),
  where: fc.constantFrom('ring1', 'ring1', 'ring1', 'X', 'ring2', 'ring2', 'ring2'),
  slot: fc.nat(17),
  watch: fc.constantFrom(true, true, true, false),
  troops: fc.constantFrom(0, 1, 1, 2),
  naval: fc.constantFrom(false, false, true),
  seaGround: fc.constantFrom(false, false, false, true),
  land: fc.constantFrom(0, 1, 2, 2),
  sea: fc.constantFrom(0, 1, 2, 2),
  reacted: fc.constantFrom(false, false, false, false, true),
  fledInMercy: fc.constantFrom(false, false, false, false, false, true),
  heldByBattle: fc.constantFrom(false, false, false, false, true),
});
const raising = fc.record({
  raiser: fc.constantFrom(1, 1, 1, 1, 2, 0),
  veiled: fc.constantFrom(false, false, false, false, true),
  creed: fc.constantFrom('Good', 'Good', 'Neutral'),
  watchers: fc.array(watcher, { minLength: 1, maxLength: 5 }),
});
type Raising = typeof raising extends fc.Arbitrary<infer T> ? T : never;
/** A general of a Good realm on watch with 2 points of each kind, next door or two provinces away; `bySea`, he leads a
 *  fleet on the sea, and the middle is under water too, held by a host of his realm with no watch. */
const aGoodGeneral = (where: 'ring1' | 'ring2', { bySea = false } = {}): [Raising] => {
  const plain = { reacted: false, fledInMercy: false, heldByBattle: false };
  const his = { player: 0, slot: 0, troops: 1, naval: bySea, seaGround: bySea, land: 2, sea: 2, ...plain } as const;
  const watchers: Raising['watchers'] = [{ ...his, where, watch: true }];
  if (bySea) watchers.push({ ...his, where: 'X', watch: false });
  return [{ raiser: 1, veiled: false, creed: 'Good', watchers }];
};
/** The boards the property plays before the seed's own, at every seed, so that each kind of ride is always played. */
const THE_BOARDS_ALWAYS_RAISED = [aGoodGeneral('ring1'), aGoodGeneral('ring2'), aGoodGeneral('ring2', { bySea: true })];
/** A host of `raiser` raised in the middle province, realm 0's as all round it is; realm 0 of the creed given, the
 *  others Neutral; the watchers given stand round it. */
function stageRaising(r: Raising) {
  const b = board();
  b.G.players.forEach((pl, i) => {
    pl.alignment = i === 0 ? r.creed : 'Neutral';
  });
  b.X.visitedBy = [];
  b.own(b.X, 0);
  b.near
    .filter((p) => p !== b.X)
    .forEach((p) => {
      b.own(p, 0);
    });
  const raiser = hero(b, { player: r.raiser, at: b.X, troops: 2 });
  if (r.veiled) Object.assign(raiser, { _veilTurn: b.G.turn, _veilCastPhase: PH });
  const ws = r.watchers.map((w) => {
    const at =
      w.where === 'X' ? b.X : must((w.where === 'ring1' ? b.ring1 : b.ring2)[w.slot % 6], 'a province near the middle');
    if (w.seaGround) at.terrain = 'sea';
    const d = hero(b, {
      player: w.player,
      at,
      troops: w.troops,
      naval: w.naval,
      watch: w.watch,
      land: w.land,
      sea: w.sea,
    });
    if (w.reacted) d._defendReactedPhase = PH;
    if (w.fledInMercy) d['_mercyFledTurn'] = b.G.turn;
    if (w.heldByBattle) {
      at._battleUnresolved = true;
      hero(b, { player: 1, at, troops: 1 });
    }
    return d;
  });
  return { b, raiser, ws };
}

describe('a host raised in the watch (defendAnswerUnitGain)', () => {
  test('the generals within reach who can answer ride in, each once: from next door, a Good realm’s from up to 2 provinces away (R-470); the dry run names them and changes nothing', () => {
    const seen = { rodeFromNextDoor: 0, rodeAcrossOneProvince: 0, rodeAcrossOneProvinceBySea: 0, stayed: 0 };
    fc.assert(
      fc.property(raising, (r) => {
        const { b, raiser, ws } = stageRaising(r);
        const before = JSON.stringify([b.G, b.tc['movePoints'], b.tc['seaMovePoints']]);
        const asked = defendAnswerUnitGain(b.tc, raiser, b.X, PH, true).map((d) => d.id);
        expect(JSON.stringify([b.G, b.tc['movePoints'], b.tc['seaMovePoints']])).toBe(before);
        expect(b.lines()).toEqual([]);
        // who can answer, as the rule says
        const raisable = r.raiser === 1 && !r.veiled;
        const startsAt = new Map(ws.map((d) => [d.id, must(b.G.world.provinces[d.location], 'his province')]));
        const startPts = new Map(ws.map((d) => [d.id, points(b, d)]));
        const theirHosts = new Set(
          b.G.characters.filter((e) => e.player === 1 && e.armies.length > 0).map((e) => e.location),
        );
        // the ways each may ride there with the points he has
        const ways = new Map(
          ws.map((d, i) => {
            const w = must(r.watchers[i], 'watcher');
            const from = must(startsAt.get(d.id), 'his province');
            const all = theWaysHeMayRide(b, {
              from,
              to: b.X,
              creed: r.creed,
              column: { landCompanies: w.troops > 0, ships: w.naval },
              anEnemyHostStandsIn: (p) => theirHosts.has(p.id),
            });
            const covered = all.filter((way) => {
              const cost = theCostOfAWay(from, way);
              return cost.land <= w.land && cost.sea <= w.sea;
            });
            return [d.id, covered] as const;
          }),
        );
        const can = ws.filter((d, i) => {
          const w = must(r.watchers[i], 'watcher');
          return (
            raisable &&
            w.player === 0 &&
            w.watch &&
            !w.reacted &&
            !w.fledInMercy &&
            !must(startsAt.get(d.id), 'his province')._battleUnresolved && // held by the battle where he stands (an enemy column is staged with it)
            must(ways.get(d.id), 'his ways').length > 0
          );
        });
        const rode = defendAnswerUnitGain(b.tc, raiser, b.X, PH).map((d) => d.id);
        expect(rode).toEqual(can.map((d) => d.id));
        expect(asked).toEqual(rode);
        // each rider is in the province, listed there and no longer where he stood, came in by a way he may ride, has
        // spent a point of the right kind a province of it and is told once; everyone else is where he was, with his
        // points
        const told = (d: Character) => linesOf(b, d).filter((l) => l.text.startsWith(`🛡 ${d.name} is standing watch`));
        const after = (d: Character) => {
          const from = must(startsAt.get(d.id), 'his province');
          const cameIn = d._attackedFrom;
          const hisWays = must(ways.get(d.id), 'his ways');
          return {
            at: d.location,
            listed: [b.X.characters.filter((id) => id === d.id).length, from.characters.includes(d.id)],
            from: hisWays.some((way) => theProvinceHeComesInFrom(from, way) === cameIn)
              ? 'by a way he may ride'
              : cameIn,
            reacted: d._defendReactedPhase,
            points: points(b, d),
            told: told(d).length,
          };
        };
        const expected = (d: Character, i: number) => {
          const from = must(startsAt.get(d.id), 'his province');
          const was = must(startPts.get(d.id), 'his points');
          const w = must(r.watchers[i], 'watcher');
          if (!rode.includes(d.id))
            return {
              at: from.id,
              listed: [from === b.X ? 1 : 0, true],
              from: undefined,
              reacted: w.reacted ? PH : undefined,
              points: was,
              told: 0,
            };
          const way = must(ways.get(d.id)?.[0], 'his way'); // (of two ways, each costs the same)
          const cost = theCostOfAWay(from, way);
          seen[
            way.length === 1
              ? 'rodeFromNextDoor'
              : cost.sea > 0
                ? 'rodeAcrossOneProvinceBySea'
                : 'rodeAcrossOneProvince'
          ]++;
          return {
            at: b.X.id,
            listed: [1, false],
            from: 'by a way he may ride',
            reacted: PH,
            points: { land: was.land - cost.land, sea: was.sea - cost.sea },
            told: 1,
          };
        };
        expect(ws.map(after)).toEqual(ws.map(expected));
        expect(b.X.visitedBy?.includes(0) ?? false).toBe(rode.length > 0);
        seen.stayed += ws.length - rode.length;
        // once each: a second call in the same phase sends nobody more
        expect(defendAnswerUnitGain(b.tc, raiser, b.X, PH)).toEqual([]);
      }),
      { numRuns: 300, examples: THE_BOARDS_ALWAYS_RAISED },
    );
    for (const [what, times] of Object.entries(seen)) expect({ what, seen: times > 0 }).toEqual({ what, seen: true });
  });

  test('a general with ships and troops on the sea next door answers by sea, with a sea point', () => {
    const b = board();
    b.own(b.X, 0);
    const A = must(b.ring1[0], 'A');
    A.terrain = 'sea';
    const d = hero(b, { player: 0, at: A, troops: 2, naval: true, watch: true, land: 0, sea: 1 });
    const raiser = hero(b, { player: 1, at: b.X, troops: 2 });
    expect(defendAnswerUnitGain(b.tc, raiser, b.X, PH).map((r) => r.id)).toEqual([d.id]);
    expect([d.location, points(b, d)]).toEqual([b.X.id, { land: 0, sea: 0 }]);
  });
});

// ── Columns on the march: the ride-out before the marches, and the column hurried in ────
const column = fc.record({
  player: fc.constantFrom(0, 0, 1, 1, 1, 2),
  where: fc.constantFrom('X', 'ring1', 'ring1', 'ring2'),
  slot: fc.nat(17),
  to: fc.nat(5),
  troops: fc.constantFrom(1, 1, 2, 3),
  march: fc.nat(3),
  land: fc.constantFrom(0, 1, 1, 2, 2, 3),
  watch: fc.boolean(),
});
const creed = fc.constantFrom('Good', 'Good', 'Neutral');
const marching = fc.record({
  creeds: fc.tuple(creed, creed, creed),
  columns: fc.array(column, { minLength: 2, maxLength: 7 }),
  owners: fc.array(fc.constantFrom<number | null>(0, 0, 0, 1, 2, null), { minLength: 25, maxLength: 25 }),
});
type Marching = typeof marching extends fc.Arbitrary<infer T> ? T : never;
// Where the column of the boards below marches from the first province beside the middle: that province's neighbours in
// the map's order, by their place in it.
const INTO_THE_MIDDLE = 5;
const INTO_A_PROVINCE_BESIDE_THE_MIDDLE = 3;
// (with a second way in, through a province where no column stands: its neighbour in place 0 has none, as the only way
// there goes through the one where the column itself stands)
const INTO_A_PROVINCE_TWO_FROM_THE_MIDDLE_WITH_AN_OPEN_WAY_IN = 1;
/** All the land realm 0's, a Good realm: its general on watch in the middle with `land` points, and realm 1's column
 *  marching from the first province beside him, `to` one of the places above. */
const aGoodGeneralAndAColumn = (land: 1 | 2, to: number): [Marching] => [
  {
    creeds: ['Good', 'Neutral', 'Neutral'],
    columns: [
      { player: 0, where: 'X', slot: 0, to: 0, troops: 1, march: 0, land, watch: true },
      { player: 1, where: 'ring1', slot: 0, to, troops: 1, march: 0, land: 1, watch: false },
    ],
    owners: Array.from({ length: 25 }, () => 0),
  },
];
/** The same land and general with one point left, and two columns of realm 1 marching from the first province beside
 *  him: three companies into a province two from the middle, which an open way leads to but his one point can't
 *  reach, and one into a province beside the middle, which it can (R-512). */
const aGoodGeneralAHeavierColumnOutOfReachAndALighterNextDoor: [Marching] = [
  {
    creeds: ['Good', 'Neutral', 'Neutral'],
    columns: [
      { player: 0, where: 'X', slot: 0, to: 0, troops: 1, march: 0, land: 1, watch: true },
      {
        player: 1,
        where: 'ring1',
        slot: 0,
        to: INTO_A_PROVINCE_TWO_FROM_THE_MIDDLE_WITH_AN_OPEN_WAY_IN,
        troops: 3,
        march: 0,
        land: 1,
        watch: false,
      },
      {
        player: 1,
        where: 'ring1',
        slot: 0,
        to: INTO_A_PROVINCE_BESIDE_THE_MIDDLE,
        troops: 1,
        march: 0,
        land: 1,
        watch: false,
      },
    ],
    owners: Array.from({ length: 25 }, () => 0),
  },
];
/** The boards the property plays before the seed's own, at every seed, so that each kind of answer is always played: he
 *  holds his gate, rides next door, rides across one province, stays for want of a second point, and rides next door
 *  to a lighter column when the heaviest is out of his reach. */
const THE_BOARDS_ALWAYS_MARCHED = [
  aGoodGeneralAndAColumn(2, INTO_THE_MIDDLE),
  aGoodGeneralAndAColumn(2, INTO_A_PROVINCE_BESIDE_THE_MIDDLE),
  aGoodGeneralAndAColumn(2, INTO_A_PROVINCE_TWO_FROM_THE_MIDDLE_WITH_AN_OPEN_WAY_IN),
  aGoodGeneralAndAColumn(1, INTO_A_PROVINCE_TWO_FROM_THE_MIDDLE_WITH_AN_OPEN_WAY_IN),
  aGoodGeneralAHeavierColumnOutOfReachAndALighterNextDoor,
];
/** Columns of the three realms, each of the creed given, around the middle: each on a Move to a neighbour, or on a
 *  Defend watch, standing. The world beyond the near provinces is unowned plain. */
function stageMarching(m: Marching) {
  const b = board();
  b.G.players.forEach((pl, i) => {
    pl.alignment = must(m.creeds[i], 'a creed');
    pl.provinces = [];
  });
  b.G.world.provinces.forEach((p) => {
    p.terrain = 'plain';
    p.owner = null;
  });
  b.near.forEach((p, i) => {
    b.own(p, m.owners[i % m.owners.length] ?? null);
  });
  const cs = m.columns.map((k) => {
    const at = k.where === 'X' ? b.X : must((k.where === 'ring1' ? b.ring1 : b.ring2)[k.slot % 6], 'a province');
    const c = hero(b, {
      player: k.player,
      at,
      troops: k.troops,
      watch: k.watch,
      land: k.land,
      skills: { melee: 1, tactical: 1, march: k.march },
    });
    if (!k.watch) move(b, c, must(b.nbrs(at)[k.to % b.nbrs(at).length], 'a neighbour'));
    return c;
  });
  return { b, cs };
}

// Shield of the Realm's ride-out (R-264): a host of a Good realm on Defend rides out up to two provinces to a
// province of its realm an enemy column marches into, a march of a move point a province, never through a province
// where an enemy host stands; a host of any other creed only next door.
describe("Shield of the Realm's ride-out (B-09b, R-264): a Good realm's host on Defend rides out up to 2 provinces", () => {
  /** Realm 0 of the creed given holds P, two provinces from the middle, where its general stands on watch with the land
   *  points given; realm 1's column marches into P from beside it. With `blocked`, a host of realm 1 stands in every
   *  province between the middle and P. Returns the general, the board and P. */
  const theRide = (alignment: string, { blocked = false, land = 2 } = {}) => {
    const b = board();
    b.G.players.forEach((pl, i) => {
      (pl as { alignment?: string }).alignment = i === 0 ? alignment : 'Neutral';
    });
    const P = must(b.ring2[0], 'a province two from the middle');
    b.own(P, 0);
    const between = b.ring1.filter((m) => b.nbrs(m).includes(P));
    const d = hero(b, { player: 0, at: b.X, troops: 2, watch: true, land });
    if (blocked) for (const m of between) hero(b, { player: 1, at: m, troops: 1 });
    const from = must(
      b.nbrs(P).find((q) => q !== b.X && !b.ring1.includes(q) && b.ring2.includes(q)),
      'a province beside P, two from the middle',
    );
    const e = hero(b, { player: 1, at: from, troops: 2 });
    move(b, e, P);
    runDefendReactions(b.tc, PH, buildPhaseIntents(b.tc, PH));
    return { b, d, e, P, between };
  };

  test('a Good general two provinces away rides out to it, spending a point a province, and stands there first', () => {
    const { b, d, e, P } = theRide('Good');
    expect(d.location).toBe(P.id);
    expect(points(b, d)).toEqual({ land: 0, sea: 0 });
    expect(d._defendReactedPhase).toBe(PH);
    expect(linesOf(b, d).map((l) => l.text)).toEqual([
      `🛡 Shield of the Realm — ${d.name} is standing watch — word reaches them that ${e.name} is crossing into ${P.name}, 2 provinces away. They break camp at once and ride to meet the threat.`,
    ]);
  });

  test('a Neutral general two provinces away stays: his watch reaches only next door', () => {
    const { b, d } = theRide('Neutral');
    expect(d.location).toBe(b.X.id);
    expect(points(b, d)).toEqual({ land: 2, sea: 0 });
    expect(linesOf(b, d)).toEqual([]);
  });

  test('a Good general stays where an enemy host stands in every province on the way', () => {
    const { b, d, between } = theRide('Good', { blocked: true });
    expect(between.length).toBeGreaterThan(0);
    expect(d.location).toBe(b.X.id);
    expect(points(b, d)).toEqual({ land: 2, sea: 0 });
    expect(linesOf(b, d)).toEqual([]);
  });

  test('a Good general with one point left stays: the ride costs a point a province', () => {
    const { b, d } = theRide('Good', { land: 1 });
    expect(d.location).toBe(b.X.id);
    expect(points(b, d)).toEqual({ land: 1, sea: 0 });
  });

  test('a Good general whose own province is marched on too holds it, and rides nowhere', () => {
    const b = board();
    b.G.players.forEach((pl, i) => {
      (pl as { alignment?: string }).alignment = i === 0 ? 'Good' : 'Neutral';
    });
    const P = must(b.ring2[0], 'a province two from the middle');
    b.own(P, 0);
    b.own(b.X, 0);
    const d = hero(b, { player: 0, at: b.X, troops: 2, watch: true, land: 2 });
    const from = must(
      b.nbrs(P).find((q) => q !== b.X && !b.ring1.includes(q) && b.ring2.includes(q)),
      'a province beside P, two from the middle',
    );
    move(b, hero(b, { player: 1, at: from, troops: 2 }), P);
    move(b, hero(b, { player: 1, at: must(b.ring1[3], 'a neighbour of the middle'), troops: 1 }), b.X);
    runDefendReactions(b.tc, PH, buildPhaseIntents(b.tc, PH));
    expect(d.location).toBe(b.X.id);
    expect(linesOf(b, d).map((l) => l.text)).toEqual([
      `${d.name} holds ${b.X.name} rather than march to its neighbours — the enemy is already at this gate.`,
    ]);
  });

  test("a Good general's watch reaches two provinces, a Neutral one's next door (the zone the bots read too)", () => {
    const b = board();
    const c = hero(b, { player: 0, at: b.X, watch: true });
    const zone = (reach: number) =>
      b.near
        .filter((P) => inDefendZoneOfReach(b.tc, c, P, reach))
        .map((P) => P.id)
        .sort((x, y) => x - y);
    expect(zone(2)).toEqual(b.near.map((P) => P.id).sort((x, y) => x - y));
    expect(zone(1)).toEqual([b.X, ...b.ring1].map((P) => P.id).sort((x, y) => x - y));
  });
});

// The strongest column he can reach (R-512): a general on Defend answers the heaviest threat of those he can ride to.
// One he can't reach (too few points for the way, or no open way) never pins him: he rides to a weaker one he can.
describe('a general on Defend rides to the strongest threat he can reach, never held by one he can’t (R-512)', () => {
  /** Realm 0, a Good realm, holds Far, two provinces from the middle, and Near, beside the middle and not beside Far;
   *  its general keeps watch in the middle with one land point: enough for Near, too few for Far. The heavier host of
   *  realm 1 comes to Far and the lighter to Near, as `answer` says. He leads 12 companies and every die is a middling
   *  one, so he stands where he rode after a battle. */
  const theWatch = (answer: 'columns marching in' | 'hosts standing there') => {
    const b = board();
    b.G.players.forEach((pl, i) => {
      (pl as { alignment?: string }).alignment = i === 0 ? 'Good' : 'Neutral';
    });
    const Far = must(b.ring2[0], 'a province two from the middle');
    const Near = must(
      b.ring1.find((p) => !b.nbrs(p).includes(Far)),
      'a province beside the middle, not beside Far',
    );
    b.own(Far, 0);
    b.own(Near, 0);
    const d = hero(b, { player: 0, at: b.X, troops: 12, watch: true, land: 1 });
    const besideIt = (P: Province) =>
      must(
        b.nbrs(P).find((q) => q !== Far && q !== Near && b.ring2.includes(q)),
        'a province beside it, two from the middle',
      );
    const [heavier, lighter] =
      answer === 'columns marching in'
        ? [hero(b, { player: 1, at: besideIt(Far), troops: 6 }), hero(b, { player: 1, at: besideIt(Near), troops: 2 })]
        : [hero(b, { player: 1, at: Far, troops: 6 }), hero(b, { player: 1, at: Near, troops: 2 })];
    if (answer === 'columns marching in') {
      move(b, heavier, Far);
      move(b, lighter, Near);
      runDefendReactions(b.tc, PH, buildPhaseIntents(b.tc, PH));
    } else
      allDice(0.5, () => {
        runDefendMaterializedReactions(b.tc, PH);
      });
    return { b, d, Far, Near, lighter };
  };

  test.each(['columns marching in', 'hosts standing there'] as const)(
    'with one point left, six companies two provinces away and two next door, he rides next door (%s)',
    (answer) => {
      const { b, d, Far, Near } = theWatch(answer);
      expect({ at: d.location, points: points(b, d), reacted: d._defendReactedPhase }).toEqual({
        at: Near.id,
        points: { land: 0, sea: 0 },
        reacted: PH,
      });
      expect(Far.characters.includes(d.id)).toBe(false);
    },
  );

  test('he is told of the column he rides to meet, not of the one he can’t reach', () => {
    const { b, d, Near, lighter } = theWatch('columns marching in');
    expect(linesOf(b, d).map((l) => l.text)).toEqual([
      `🛡 ${d.name} is standing watch — word reaches them that ${lighter.name} is crossing into ${Near.name}. They break camp at once and march to meet the threat.`,
    ]);
  });
});

// A host raised or summoned in place, as far as a march (R-470, R-471: R-264 and R-277 widened): a Good realm's host on
// Defend rides out to a host that appears in a province of its realm, or of its ally, up to 2 provinces away, at both
// answers that meet one (the moment it is raised, and after every order), as it rides to a column marching in: a march
// of a move point a province, never through a province where an enemy host stands. A host of another creed answers only
// next door.
describe('a Good host on Defend rides out to a host raised in place up to 2 provinces away (R-470, R-471)', () => {
  type InPlace = 'a host raised there' | 'a host standing there';
  /** Realm 0 of the creed given, on watch at the middle with the land points given; P, two provinces away, is realm
   *  0's (or, with `theAllysLand`, realm 2's, its ally); a host of realm 1 appears in P as `answer` says. With
   *  `blocked`, a host of realm 1 stands in every province between. He gives battle to a host standing there as he
   *  arrives, and a beaten host falls back: he leads 12 companies against 2 and every die is a middling one, so he wins
   *  in any world, and stands where he rode. */
  const theRideToAHostInPlace = (
    alignment: string,
    answer: InPlace,
    { blocked = false, land = 2, theAllysLand = false } = {},
  ) => {
    const b = board();
    b.G.players.forEach((pl, i) => {
      (pl as { alignment?: string }).alignment = i === 0 ? alignment : 'Neutral';
    });
    b.G.relations = { '0-1': 'enemy', '0-2': 'allied', '1-2': 'enemy' };
    const P = must(b.ring2[0], 'a province two from the middle');
    b.own(P, theAllysLand ? 2 : 0);
    const between = b.ring1.filter((m) => b.nbrs(m).includes(P));
    const d = hero(b, { player: 0, at: b.X, troops: 12, watch: true, land });
    if (blocked) for (const m of between) hero(b, { player: 1, at: m, troops: 1 });
    const foe = hero(b, { player: 1, at: P, troops: 2 });
    if (answer === 'a host raised there') defendAnswerUnitGain(b.tc, foe, P, PH);
    else
      allDice(0.5, () => {
        runDefendMaterializedReactions(b.tc, PH);
      });
    return { b, d, P, between, rode: d.location === P.id };
  };
  const IN_PLACE: readonly InPlace[] = ['a host raised there', 'a host standing there'];

  test('a Good general two provinces away rides out to it at both answers, spending a point a province', () => {
    for (const answer of IN_PLACE) {
      const { b, d, P, between } = theRideToAHostInPlace('Good', answer);
      expect({ answer, at: d.location, points: points(b, d), reacted: d._defendReactedPhase }).toEqual({
        answer,
        at: P.id,
        points: { land: 0, sea: 0 },
        reacted: PH,
      });
      expect(between.map((m) => m.id)).toContain(d._attackedFrom);
    }
  });

  test("a Good general rides out as far to a host raised in his ally's province", () => {
    expect(IN_PLACE.map((a) => theRideToAHostInPlace('Good', a, { theAllysLand: true }).rode)).toEqual([true, true]);
  });

  test('a Neutral general two provinces away stays: his watch reaches only next door', () => {
    for (const answer of IN_PLACE) {
      const { b, d } = theRideToAHostInPlace('Neutral', answer);
      expect({ answer, at: d.location, points: points(b, d) }).toEqual({
        answer,
        at: b.X.id,
        points: { land: 2, sea: 0 },
      });
    }
  });

  test('a Good general stays where an enemy host stands on every way, or with one point left', () => {
    const blocked = IN_PLACE.map((a) => theRideToAHostInPlace('Good', a, { blocked: true }).rode);
    const onePoint = IN_PLACE.map((a) => theRideToAHostInPlace('Good', a, { land: 1 }).rode);
    expect({ blocked, onePoint }).toEqual({ blocked: [false, false], onePoint: [false, false] });
  });
});

// Good's Defend answers the ally's land (R-277; R-264 widened): a host of a Good realm on Defend rides out to its
// ally's province too, against a realm at war with both, at each of the watch's three answers: a column marching in, a
// host raised there, a host standing there. A host of another creed, or whose realm isn't at war with the foe, stays;
// and a host of the Good realm's ally doesn't ride out to the Good realm's land.
describe("Good's Defend answers the ally's land (B-09c2, R-277)", () => {
  /** Realm 0 of the creed given (realm 2, its ally, of the other), on watch at the middle; A, next door, is realm 2's
   *  (or, with `theGoodRealmsLand`, realm 0 is the ally of a Good realm 2 holding A); realm 1 is at war with realm 2,
   *  and with realm 0 unless `atPeaceWithTheFoe`. */
  const theAlliesLand = (
    creeds: [string, string],
    { atPeaceWithTheFoe = false }: { atPeaceWithTheFoe?: boolean } = {},
  ) => {
    const b = board();
    b.G.players.forEach((pl, i) => {
      (pl as { alignment?: string }).alignment = i === 0 ? creeds[0] : i === 2 ? creeds[1] : 'Neutral';
    });
    b.G.relations = { '0-1': atPeaceWithTheFoe ? 'neutral' : 'enemy', '0-2': 'allied', '1-2': 'enemy' };
    const A = must(b.ring1[0], 'A');
    b.own(A, 2);
    const d = hero(b, { player: 0, at: b.X, troops: 2, watch: true, land: 2 });
    return { b, A, d };
  };
  const whatHeDoes = (
    creeds: [string, string],
    answer: 'a column marching in' | 'a host raised there' | 'a host standing there',
    o: { atPeaceWithTheFoe?: boolean } = {},
  ) => {
    const { b, A, d } = theAlliesLand(creeds, o);
    if (answer === 'a column marching in') {
      const from = must(
        b.nbrs(A).find((q) => q !== b.X && !b.ring1.includes(q)),
        'a province beside A, two from the middle',
      );
      const e = hero(b, { player: 1, at: from, troops: 1 });
      move(b, e, A);
      runDefendReactions(b.tc, PH, buildPhaseIntents(b.tc, PH));
    } else if (answer === 'a host raised there') {
      const raiser = hero(b, { player: 1, at: A, troops: 2 });
      defendAnswerUnitGain(b.tc, raiser, A, PH);
    } else {
      hero(b, { player: 1, at: A, troops: 1 });
      runDefendMaterializedReactions(b.tc, PH);
    }
    return { rode: d.location === A.id, told: linesOf(b, d).map((l) => l.text), d, A };
  };
  const ANSWERS = ['a column marching in', 'a host raised there', 'a host standing there'] as const;

  test('a Good general rides out to his ally’s province at each of the three answers', () => {
    expect(ANSWERS.map((a) => whatHeDoes(['Good', 'Neutral'], a).rode)).toEqual([true, true, true]);
    const { told, d, A } = whatHeDoes(['Good', 'Neutral'], 'a column marching in');
    expect(
      told.some(
        (t) =>
          t.startsWith(`🛡 ${d.name} is standing watch`) &&
          t.includes(`crossing into ${A.name}, a province of their ally`),
      ),
    ).toBe(true);
  });

  test('a Good general who rides out to his ally’s province and wins leaves it his ally’s, and the ally reads the battle', () => {
    // he leads 12 companies against 1 and every die is a fixed middling roll, so the battle is the same each time
    const { b, A, d } = theAlliesLand(['Good', 'Neutral']);
    d.armies = Array.from({ length: 12 }, (_, k) => ({
      type: 'Men-at-Arms',
      quality: 'Average',
      race: 'Human',
      unitName: `Men-at-Arms of the watch ${String(k)}`,
    }));
    hero(b, { player: 1, at: A, troops: 1 });
    const was = kcRng.use(() => 0.5);
    try {
      runDefendMaterializedReactions(b.tc, PH);
    } finally {
      kcRng.use(was);
    }
    const theLog = b.tc.turnLog as unknown as { fact?: { kind?: string }; targets?: (number | null)[] }[];
    // (a host raised there attacks him in its own battle, and a column marching in in the march's: a defender's win
    // there moves no province's owner, and its owner reads them already)
    expect({
      rode: d.location === A.id,
      owner: A.owner,
      theAllyReadsTheBattle: theLog.some((l) => l.fact?.kind === 'a battle is decided' && l.targets?.includes(2)),
    }).toEqual({ rode: true, owner: 2, theAllyReadsTheBattle: true });
  });

  test('a general of another creed, the ally of a Good realm, or one at peace with the foe stays', () => {
    const anotherCreed = ANSWERS.map((a) => whatHeDoes(['Neutral', 'Neutral'], a).rode);
    const theAllyOfAGoodRealm = ANSWERS.map((a) => whatHeDoes(['Neutral', 'Good'], a).rode);
    const atPeace = ANSWERS.map((a) => whatHeDoes(['Good', 'Neutral'], a, { atPeaceWithTheFoe: true }).rode);
    expect({ anotherCreed, theAllyOfAGoodRealm, atPeace }).toEqual({
      anotherCreed: [false, false, false],
      theAllyOfAGoodRealm: [false, false, false],
      atPeace: [false, false, false],
    });
  });
});

// Call the Mist (R-382): while a Pagan king's mist holds, no host on Defend of a realm but his and its
// allies rides out into a province it covers (a woken ritual site sacred to his realm, and the provinces beside it),
// at any of the watch's three answers; his own realm's and its allies' hosts ride out as they would without it.
describe('Call the Mist bars a rival’s Defend from the provinces it covers (B-09j, R-382)', () => {
  /** Realm 0 on watch at the middle, of the relation to realm 2 given; A, next door, is realm 0's, beside B (two from
   *  the middle), which holds the Grey Ring, a ritual site sacred to realm 2 (Pagan); realm 1 is at war with both, and
   *  realm 2's king has called the mist unless `noMist`. */
  const theMist = (o: { toThePagan?: string; noMist?: boolean } = {}) => {
    const b = board();
    b.G.players.forEach((pl, i) => {
      (pl as { alignment?: string }).alignment = i === 2 ? 'Pagan' : 'Neutral';
      if (i === 2 && !o.noMist) (pl as { _mistThisTurn?: boolean })._mistThisTurn = true;
    });
    b.G.relations = { '0-1': 'enemy', '0-2': o.toThePagan ?? 'neutral', '1-2': 'enemy' };
    const A = must(b.ring1[0], 'A');
    b.own(A, 0);
    const B = must(
      b.nbrs(A).find((q) => q !== b.X && !b.ring1.includes(q)),
      'a province beside A, two from the middle',
    );
    B['features'] = [{ name: 'the Grey Ring', ritualSite: true, sacredTo: 2, discovered: true, cleared: false }];
    const d = hero(b, { player: 0, at: b.X, troops: 2, watch: true, land: 2 });
    return { b, A, B, d };
  };
  const whatHeDoes = (
    answer: 'a column marching in' | 'a host raised there' | 'a host standing there',
    o: { toThePagan?: string; noMist?: boolean } = {},
  ) => {
    const { b, A, B, d } = theMist(o);
    if (answer === 'a column marching in') {
      const e = hero(b, { player: 1, at: B, troops: 1 });
      move(b, e, A);
      runDefendReactions(b.tc, PH, buildPhaseIntents(b.tc, PH));
    } else if (answer === 'a host raised there') {
      const raiser = hero(b, { player: 1, at: A, troops: 2 });
      defendAnswerUnitGain(b.tc, raiser, A, PH);
    } else {
      hero(b, { player: 1, at: A, troops: 1 });
      runDefendMaterializedReactions(b.tc, PH);
    }
    return d.location === A.id;
  };
  const ANSWERS = ['a column marching in', 'a host raised there', 'a host standing there'] as const;

  test('without the mist he rides out to his realm’s province beside the Grey Ring; in it, he stays', () => {
    expect({
      noMist: ANSWERS.map((a) => whatHeDoes(a, { noMist: true })),
      inTheMist: ANSWERS.map((a) => whatHeDoes(a)),
    }).toEqual({ noMist: [true, true, true], inTheMist: [false, false, false] });
  });
  test('a host of the Pagan realm’s ally rides out into the mist as before', () => {
    expect(ANSWERS.map((a) => whatHeDoes(a, { toThePagan: 'allied' }))).toEqual([true, true, true]);
  });
});

describe('the ride-out before the marches (runDefendReactions)', () => {
  // The rule as the rulebook's Defend section and R-470 write it. In the relations staged no realm is at war with two
  // that are allied, so no one rides to an ally's land here (R-471): it has its own cases above.
  test('a general rides at most once, into his realm’s province the heaviest enemy column he can reach enters (R-512): next door, a Good realm’s up to 2 provinces away (R-470)', () => {
    const seen = {
      rodeNextDoor: 0,
      rodeAcrossOneProvince: 0,
      held: 0,
      stayed: 0,
      stayedForNoWay: 0,
      rodeToALighterHeCouldReach: 0,
    };
    // the kinds of answer seen once the boards always played are done (fast-check plays its examples first)
    let onTheBoardsAlwaysPlayed: Partial<typeof seen> = {};
    let boardsPlayed = 0;
    fc.assert(
      fc.property(marching, (m) => {
        if (boardsPlayed++ === THE_BOARDS_ALWAYS_MARCHED.length) onTheBoardsAlwaysPlayed = { ...seen };
        const { b, cs } = stageMarching(m);
        const intents = buildPhaseIntents(b.tc, PH);
        const invasions = [...intents.values()].filter((it) => isHostileInvasion(b.tc, it));
        const theStrengthOf = new Map(
          invasions.map((inv) => [inv, armyTotalStr(b.tc, inv.c, must(inv.dest, 'dest'))] as const),
        );
        const start = new Map(cs.map((c) => [c.id, { at: c.location, pts: points(b, c) }]));
        runDefendReactions(b.tc, PH, intents);
        cs.forEach((c, i) => {
          const s = must(start.get(c.id), 'start');
          const here = must(b.G.world.provinces[s.at], 'his province');
          // the generals ride one after another, in the order they are listed: those before him have ridden
          const anEnemyHostStandsIn = (p: Province) =>
            cs.some(
              (e, j) =>
                b.G.relations[[c.player, e.player].sort().join('-')] === 'enemy' &&
                (j < i ? e.location : start.get(e.id)?.at) === p.id,
            );
          // the columns of the realms at war with his alone: one at peace with his never calls him
          const threat = new Map<number, number>();
          for (const inv of invasions)
            if (b.G.relations[[c.player, inv.player].sort().join('-')] === 'enemy')
              threat.set(
                must(inv.toId, 'a target'),
                (threat.get(inv.toId ?? -1) ?? 0) + must(theStrengthOf.get(inv), 'its strength'),
              );
          // the provinces of his realm that those columns march into, within his reach, and the ways he may ride there
          // with the points he has
          const within = (P: Province) =>
            b.nbrs(here).some((n) => n === P || (m.creeds[c.player ?? -1] === 'Good' && b.nbrs(n).includes(P)));
          const threatened = [...threat.keys()]
            .map((id) => must(b.G.world.provinces[id], 'province'))
            .filter(
              (P) =>
                P !== here &&
                within(P) &&
                P.owner === c.player &&
                !invasions.some((inv) => inv.toId === P.id && inv.player === c.player),
            )
            .map((P) => ({
              P,
              str: threat.get(P.id) ?? 0,
              ways: theWaysHeMayRide(b, {
                from: here,
                to: P,
                creed: m.creeds[c.player ?? -1] ?? '',
                column: { landCompanies: true, ships: false },
                anEnemyHostStandsIn,
              }).filter((way) => theCostOfAWay(here, way).land <= s.pts.land),
            }));
          const heCanRideTo = threatened.filter((t) => t.ways.length > 0);
          const theHeaviestOf = (ts: typeof threatened) => Math.max(...ts.map((t) => t.str));
          const now = must(b.G.world.provinces[c.location], 'where he is');
          const holds = linesOf(b, c).filter((l) => l.text.includes(` holds ${here.name} rather than march`)).length;
          const got = {
            at: c.location,
            reacted: c._defendReactedPhase,
            points: points(b, c),
            from: c._attackedFrom,
            rideOut: c._defendRideOut
              ? [c._defendRideOut.ph, c._defendRideOut.provId === c.location, c._defendRideOut.fromId]
              : null,
            listed: [now.characters.includes(c.id), here.characters.includes(c.id)],
            holds,
          };
          const stays = {
            at: s.at,
            reacted: undefined as number | undefined,
            points: s.pts,
            from: undefined as number | undefined,
            rideOut: null as unknown,
            listed: [true, true],
            holds: 0,
          };
          /** Each ride to the heaviest of the threats he can ride to: the province, the way in and what it cost. */
          const rides = heCanRideTo
            .filter((t) => t.str === theHeaviestOf(heCanRideTo))
            .flatMap((t) =>
              t.ways.map((way) => ({
                at: t.P.id,
                reacted: PH,
                points: { ...s.pts, land: s.pts.land - theCostOfAWay(here, way).land },
                from: theProvinceHeComesInFrom(here, way),
                rideOut: [PH, true, s.at],
                listed: [true, false],
                holds: 0,
              })),
            );
          const onWatch = !!c._defend?.active && s.pts.land > 0 && invasions.length > 0;
          // his own province is the target: he holds it, and that is his reaction
          const holdsHisGate = onWatch && threat.has(here.id);
          const mayRide = onWatch && !holdsHisGate && rides.length > 0;
          // (where the heaviest threat in his watch is one he can't ride to and a lighter one is, he rides to the
          // lighter: R-512)
          const want = holdsHisGate ? [{ ...stays, reacted: PH, holds: 1 }] : mayRide ? rides : [stays];
          expect(want).toContainEqual(got);
          if (mayRide && theHeaviestOf(threatened) > theHeaviestOf(heCanRideTo)) seen.rodeToALighterHeCouldReach++;
          if (holdsHisGate) seen.held++;
          else if (c.location === s.at) seen[onWatch && threatened.length > 0 ? 'stayedForNoWay' : 'stayed']++;
          else seen[b.nbrs(here).includes(now) ? 'rodeNextDoor' : 'rodeAcrossOneProvince']++;
        });
      }),
      { numRuns: 400, examples: THE_BOARDS_ALWAYS_MARCHED },
    );
    // each kind on those boards alone, so no kind waits on the seed's own
    for (const what of Object.keys(seen))
      expect(onTheBoardsAlwaysPlayed, `on the boards always played: ${what}`).toHaveProperty(
        what,
        expect.toSatisfy((times: number) => times > 0),
      );
  });

  // Realms 1 and 2 are at war with each other; realm 2 is at peace with realm 0, whose general keeps watch.
  describe('the columns of realms at war with his alone call him', () => {
    /** Realm 0's general keeps watch in the middle; B, next door, is realm 0's, and a hero of realm 1 stands there with
     *  a company. */
    const theWatchBesideAForeignQuarrel = (at: 'next door' | 'where he stands') => {
      const b = board();
      b.G.relations = { '0-1': 'neutral', '0-2': 'neutral', '1-2': 'enemy' };
      const B = must(b.ring1[0], 'B');
      b.own(b.X, 0);
      b.own(B, 0);
      const target = at === 'next door' ? B : b.X;
      const from = must(
        b.nbrs(target).find((q) => q !== b.X && q !== B),
        'a province beside it',
      );
      const d = hero(b, { player: 0, at: b.X, troops: 2, watch: true, land: 1 });
      hero(b, { player: 1, at: target, troops: 1 });
      const marcher = hero(b, { player: 2, at: from, troops: 5 });
      move(b, marcher, target);
      return { b, B, d, marcher };
    };

    test.each(['next door', 'where he stands'] as const)(
      'he neither rides out to nor holds his gate against a column of a realm at peace with his (%s)',
      (at) => {
        const { b, d } = theWatchBesideAForeignQuarrel(at);
        const intents = buildPhaseIntents(b.tc, PH);
        expect([...intents.values()].filter((it) => isHostileInvasion(b.tc, it)).length).toBe(1); // it marches on a foe
        runDefendReactions(b.tc, PH, intents);
        expect({ at: d.location, reacted: d._defendReactedPhase, told: linesOf(b, d).map((l) => l.text) }).toEqual({
          at: b.X.id,
          reacted: undefined,
          told: [],
        });
      },
    );

    test("a peaceful realm's column adds nothing to a threat: he rides to the heavier of his enemies' columns, told of them alone", () => {
      const { b, B, d } = theWatchBesideAForeignQuarrel('next door'); // five companies at peace with him march into B
      b.G.relations['0-1'] = 'enemy';
      const C = must(
        b.ring1.find((p) => p !== B && !b.nbrs(B).includes(p)),
        'C, next door and not beside B',
      );
      b.own(C, 0);
      const besideIt = (P: Province) =>
        must(
          b.nbrs(P).find((q) => b.ring2.includes(q) && q.characters.length === 0),
          'a province beside it, two from the middle',
        );
      const light = hero(b, { player: 1, at: besideIt(B), troops: 1 });
      move(b, light, B);
      const heavy = hero(b, { player: 1, at: besideIt(C), troops: 2 });
      move(b, heavy, C);
      runDefendReactions(b.tc, PH, buildPhaseIntents(b.tc, PH));
      expect(d.location).toBe(C.id);
      expect(d._defendRideOut?.names).toEqual([heavy.name]);
    });
  });

  // A general with points of one kind left (here a sea point, spent by nothing) can't pay for a ride on land, next
  // door as two provinces away: the lighter threat he can pay for is the one he answers (R-512).
  test.each(['columns marching in', 'hosts standing there'] as const)(
    'a heavier threat next door whose march he has no point for never holds him from a lighter one he can reach (%s)',
    (answer) => {
      const b = board();
      const A = must(b.ring1[0], 'A, a sea province');
      A.terrain = 'sea';
      const C = must(
        b.ring1.find((p) => p !== A && !b.nbrs(A).includes(p)),
        'C, on land and not beside A',
      );
      b.own(A, 0);
      b.own(C, 0);
      // his host flies, so it crosses land and sea alike; it has a land point left and no sea point
      const d = hero(b, { player: 0, at: b.X, troops: 0, watch: true, land: 1, sea: 0 });
      d.armies = Array.from({ length: 12 }, (_, k) => ({
        type: 'Griffons',
        quality: 'Average',
        race: 'Human',
        unitName: `Griffons ${String(k)}`,
      }));
      must((b.tc as unknown as Record<string, Record<number, string>>)['seaCap'], 'seaCap')[d.id] = 'all';
      const besideIt = (P: Province) =>
        must(
          b.nbrs(P).find((q) => b.ring2.includes(q)),
          'a province beside it, two from the middle',
        );
      const inPlace = answer === 'hosts standing there';
      const heavier = hero(b, { player: 1, at: inPlace ? A : besideIt(A), troops: 6, naval: true, sea: 1 });
      const lighter = hero(b, { player: 1, at: inPlace ? C : besideIt(C), troops: 1 });
      if (inPlace)
        allDice(0.5, () => {
          runDefendMaterializedReactions(b.tc, PH);
        });
      else {
        move(b, heavier, A);
        move(b, lighter, C);
        runDefendReactions(b.tc, PH, buildPhaseIntents(b.tc, PH));
      }
      expect({ reacted: d._defendReactedPhase, land: points(b, d).land, inC: C.characters.includes(d.id) }).toEqual({
        reacted: PH,
        land: 0,
        inC: true,
      });
    },
  );

  test('a general on drowned ground without a fleet is told he is stranded, and stays', () => {
    const b = board();
    const [A, B] = [must(b.ring1[0], 'A'), b.X];
    b.own(B, 0);
    A.terrain = 'sea';
    const d = hero(b, { player: 0, at: A, troops: 2, watch: true, land: 1 });
    const e = hero(b, {
      player: 1,
      at: must(
        b.ring1.find((p) => b.nbrs(B).includes(p) && p !== A),
        'E',
      ),
      troops: 2,
    });
    move(b, e, B);
    runDefendReactions(b.tc, PH, buildPhaseIntents(b.tc, PH));
    expect(d.location).toBe(A.id);
    expect(linesOf(b, d).map((l) => l.text)).toEqual([
      `${d.name} is stranded by the waters covering ${A.name} — without a fleet their troops cannot march out, and hold what ground remains.`,
    ]);
  });

  test('a general on drowned ground is told he is stranded once a phase, at whichever answer reads him first', () => {
    const b = board();
    const [A, B] = [must(b.ring1[0], 'A'), b.X];
    b.own(B, 0);
    A.terrain = 'sea';
    const d = hero(b, { player: 0, at: A, troops: 2, watch: true, land: 1 });
    const from = must(
      b.ring1.find((p) => b.nbrs(B).includes(p) && p !== A),
      'E',
    );
    move(b, hero(b, { player: 1, at: from, troops: 2 }), B);
    const toldIn = (ph: number) =>
      told(b).filter((f) => f.kind === 'a defender on drowned ground is stranded and cannot ride out' && f.phase === ph)
        .length;
    runDefendReactions(b.tc, PH, buildPhaseIntents(b.tc, PH));
    runDefendMaterializedReactions(b.tc, PH);
    expect(toldIn(PH)).toBe(1);
    // the phase after, still under water, he is told again, once
    runDefendMaterializedReactions(b.tc, PH + 1);
    expect(toldIn(PH + 1)).toBe(1);
    expect(d.location).toBe(A.id);
  });

  // A general at sea who leads a fleet with no sea moves left this phase (his land points not spent) stays, as a host
  // on land with no points left does: in silence, never told he has no fleet. At both answers that read the water.
  test.each(['a column marching in', 'a host standing there'] as const)(
    'a general at sea whose fleet has no sea moves left stays, told nothing (%s)',
    (answer) => {
      const b = board();
      const [A, B] = [must(b.ring1[0], 'A'), b.X];
      b.own(B, 0);
      A.terrain = 'sea';
      const d = hero(b, { player: 0, at: A, troops: 2, naval: true, watch: true, land: 1, sea: 0 });
      // his fleet sails this turn, but its points are spent
      must((b.tc as unknown as Record<string, Record<number, boolean>>)['seaMoveActive'], 'seaMoveActive')[d.id] = true;
      if (answer === 'a column marching in') {
        const e = hero(b, {
          player: 1,
          at: must(
            b.ring1.find((p) => b.nbrs(B).includes(p) && p !== A),
            'E',
          ),
          troops: 2,
        });
        move(b, e, B);
        runDefendReactions(b.tc, PH, buildPhaseIntents(b.tc, PH));
      } else {
        hero(b, { player: 1, at: B, troops: 1 });
        runDefendMaterializedReactions(b.tc, PH);
      }
      expect(d.location).toBe(A.id);
      expect(linesOf(b, d).map((l) => l.text)).toEqual([]);
    },
  );
});

// Columns racing for the middle province: most march into it from next door, some lead no troops, and the middle is
// usually realm 0's, so a column of its own racing an enemy one is common.
const racer = fc.record({
  player: fc.constantFrom(0, 0, 1, 1, 2),
  slot: fc.nat(5),
  toMiddle: fc.constantFrom(true, true, true, false),
  to: fc.nat(5),
  troops: fc.constantFrom(0, 1, 1, 2),
  march: fc.nat(3),
  land: fc.constantFrom(0, 1, 1, 2),
});
const racing = fc.record({
  middle: fc.constantFrom<number | null>(0, 0, 0, 1, 2, null),
  racers: fc.array(racer, { minLength: 2, maxLength: 6 }),
});
function stageRacing(r: typeof racing extends fc.Arbitrary<infer T> ? T : never) {
  const b = board();
  b.own(b.X, r.middle);
  const cs = r.racers.map((k) => {
    const at = must(b.ring1[k.slot], 'a neighbour of the middle');
    const c = hero(b, {
      player: k.player,
      at,
      troops: k.troops,
      land: k.land,
      skills: { melee: 1, tactical: 1, march: k.march },
    });
    move(b, c, k.toMiddle ? b.X : must(b.nbrs(at)[k.to % b.nbrs(at).length], 'a neighbour'));
    return c;
  });
  return { b, cs };
}

describe('the column hurried in (runReinforcementArrivals)', () => {
  test('a column marching into its own province is hurried in only when an enemy column would reach it first', () => {
    const seen = { hurried: 0, faster: 0 };
    fc.assert(
      fc.property(racing, (r) => {
        const { b, cs } = stageRacing(r);
        const intents = buildPhaseIntents(b.tc, PH);
        const invasions = [...intents.values()].filter((it) => isHostileInvasion(b.tc, it));
        const cmp = phaseInitCompare(b.tc, PH);
        const start = new Map(cs.map((c) => [c.id, { at: c.location, pts: points(b, c) }]));
        const want = [...intents.values()].filter((it) => {
          if (it.action !== 'move' || !it.dest || it.c.armies.length === 0) return false;
          if (it.dest.owner !== it.player) return false;
          const racers = invasions.filter((inv) => inv.toId === it.toId && inv.player !== it.player);
          if (racers.length === 0) return false;
          if (racers.every((inv) => cmp(it.c, inv.c) < 0)) {
            seen.faster++;
            return false;
          }
          return must(start.get(it.id), 'start').pts.land > 0;
        });
        runReinforcementArrivals(b.tc, PH, intents);
        const hurried = [...intents.values()].filter((it) => it.cancelled);
        expect(hurried.map((it) => it.id)).toEqual(want.map((it) => it.id));
        // each hurried column stands in the province it marched for, its Move spent and one land point gone, and the
        // realm is told once (the line is filed under no hero's order); every other column is where it was
        const after = (it: Intent) => ({
          at: it.c.location,
          reason: it.cancelReason,
          from: it.c._attackedFrom,
          points: points(b, it.c),
          told: b.lines().filter((l) => l.text.startsWith(`${it.c.name} force-marches into `) && l.charId === null)
            .length,
        });
        const expected = (it: Intent) => {
          const s = must(start.get(it.id), 'start');
          return hurried.includes(it)
            ? { at: it.toId, reason: 'reinforced', from: s.at, points: { ...s.pts, land: s.pts.land - 1 }, told: 1 }
            : { at: s.at, reason: null, from: undefined, points: s.pts, told: 0 };
        };
        expect([...intents.values()].map(after)).toEqual([...intents.values()].map(expected));
        seen.hurried += hurried.length;
      }),
      { numRuns: 400 },
    );
    expect(seen.hurried).toBeGreaterThan(0);
    expect(seen.faster).toBeGreaterThan(0);
  });
});

// ── A host standing in the watch: the battle after every order (runDefendMaterializedReactions) ────
describe('a host standing in the watch (runDefendMaterializedReactions)', () => {
  function stageHost() {
    const b = board();
    const [A, B] = [b.X, must(b.ring1[0], 'B')];
    b.own(A, 0);
    b.own(B, 0);
    const d = hero(b, { player: 0, at: A, troops: 3, watch: true, land: 2 });
    return { b, A, B, d };
  }

  test('a general rides out to the enemy host next door in his own province, once, and gives battle', () => {
    const { b, A, B, d } = stageHost();
    const e = hero(b, { player: 1, at: B, troops: 1 });
    runDefendMaterializedReactions(b.tc, PH);
    const told = b.lines().map((l) => l.text);
    expect(told).toContain(
      `🛡 ${d.name} stands watch — word comes that an enemy host has risen in ${B.name}. They break camp and march to meet it.`,
    );
    expect(told).toContain(`⚔ ${d.name} falls upon ${e.name}'s host in ${B.name}!`);
    expect(points(b, d)).toEqual({ land: 1, sea: 0 });
    expect(d._attackedFrom).toBe(A.id);
    expect(d._defendReactedPhase).toBe(PH);
    expect(B._hadBattleThisTurn).toBe(true);
    expect(b.tc['_combatSkillProv']).toBeNull();
    // one reaction a phase: a second pass sends him nowhere and fights nothing
    const n = b.lines().length;
    const at = d.location;
    runDefendMaterializedReactions(b.tc, PH);
    expect(b.lines().length).toBe(n);
    expect(d.location).toBe(at);
  });

  test('a host where he stands is met there: no march, no point spent', () => {
    const { b, A, d } = stageHost();
    hero(b, { player: 1, at: A, troops: 1 });
    runDefendMaterializedReactions(b.tc, PH);
    expect(b.lines().map((l) => l.text)).toContain(
      `🛡 ${d.name} stands watch as an enemy host takes shape in ${A.name} — they form their line to give battle.`,
    );
    expect(points(b, d)).toEqual({ land: 2, sea: 0 });
    expect(A._hadBattleThisTurn).toBe(true);
  });

  test('he rides to the heavier of two hosts', () => {
    const { b, d } = stageHost();
    const [B, C] = [must(b.ring1[0], 'B'), must(b.ring1[3], 'C')];
    b.own(C, 0);
    hero(b, { player: 1, at: B, troops: 1 });
    const heavy = hero(b, { player: 1, at: C, troops: 3 });
    runDefendMaterializedReactions(b.tc, PH);
    expect(b.lines().map((l) => l.text)).toContain(`⚔ ${d.name} falls upon ${heavy.name}'s host in ${C.name}!`);
    expect(C._hadBattleThisTurn).toBe(true);
    expect(B._hadBattleThisTurn).toBeUndefined();
  });

  test('he never rides into a province that isn’t his, unless the host has just taken it from him', () => {
    for (const [owner, taken, rides] of [
      [2, false, false],
      [null, false, false],
      [1, false, false],
      [1, true, true],
    ] as const) {
      const { b, B, d } = stageHost();
      b.own(B, owner);
      if (taken) B._takenByUnitGain = { turn: b.G.turn, ph: PH, from: 0 };
      hero(b, { player: 1, at: B, troops: 1 });
      runDefendMaterializedReactions(b.tc, PH);
      expect([owner, taken, b.lines().length > 0, points(b, d).land]).toEqual([owner, taken, rides, rides ? 1 : 2]);
    }
  });

  test('a general held by nothing stays when the host is a friend’s, the province is contested, or he has no point left', () => {
    const cases: [string, (s: ReturnType<typeof stageHost>) => void][] = [
      [
        'an ally’s host',
        (s) => {
          hero(s.b, { player: 2, at: s.B, troops: 2 });
        },
      ],
      [
        'a realm at peace',
        (s) => {
          hero(s.b, { player: 1, at: s.B, troops: 2 });
          s.b.G.relations['0-1'] = 'neutral';
        },
      ],
      [
        'a contested province',
        (s) => {
          hero(s.b, { player: 1, at: s.B, troops: 2 });
          s.B._battleUnresolved = true;
        },
      ],
      [
        'no point left',
        (s) => {
          hero(s.b, { player: 1, at: s.B, troops: 2 });
          Object.assign(must(s.b.tc['movePoints'] as Record<number, number>, 'pools'), { [s.d.id]: 0 });
        },
      ],
      [
        'reacted already',
        (s) => {
          hero(s.b, { player: 1, at: s.B, troops: 2 });
          s.d._defendReactedPhase = PH;
        },
      ],
      [
        'an enemy hero with no troops',
        (s) => {
          hero(s.b, { player: 1, at: s.B, troops: 0 });
        },
      ],
    ];
    for (const [what, set] of cases) {
      const s = stageHost();
      set(s);
      runDefendMaterializedReactions(s.b.tc, PH);
      expect([what, s.d.location, s.b.lines().length]).toEqual([what, s.A.id, 0]);
    }
  });
});

// ── The lone hero's ambush (runDefendAmbush) ────
type Foe = Omit<HeroSpec, 'at'> & { at: 'B' | 'C' | 'far'; stayed?: boolean; extra?: Record<string, unknown> };
/** A lone hero of realm 0 on watch in the middle (Spy `spy`; a king if `king`), and the foes given, in B or C (two of
 *  its neighbours) or two provinces out, each having marched this phase into the province it stands in unless
 *  `stayed`. */
function stageAmbush(spy: number, foes: Foe[], king = false) {
  const b = board();
  const where = { B: must(b.ring1[0], 'B'), C: must(b.ring1[3], 'C'), far: must(b.ring2[0], 'far') };
  const c = hero(b, { player: 0, at: b.X, watch: true, king, skills: { spy, melee: 3 } });
  const es = foes.map((f) => {
    const at = where[f.at];
    const e = hero(b, { ...f, at });
    if (!f.stayed) e._enteredProvThisPhase = at.id;
    Object.assign(e, f.extra ?? {});
    return e;
  });
  return { b, c, es, ...where };
}
const ambushOdds = (b: Board) => b.lines().filter((l) => l.text.startsWith('📊 Ambush'));

describe('the ambush of a hero with no troops on watch (runDefendAmbush)', () => {
  test('the chance is 10% and 9% a level of Spy, at most 90%, halved against a hero leading troops', () => {
    for (let spy = 0; spy <= 9; spy++)
      for (const guarded of [false, true]) {
        const s = stageAmbush(spy, [{ player: 1, at: 'B', troops: guarded ? 1 : 0 }]);
        firstDie(0.999, () => {
          runDefendAmbush(s.b.tc, PH);
        });
        const skill = effStat(s.b.tc, s.c, 'spy');
        const base = Math.min(90, 10 + skill * 9);
        const chance = guarded ? Math.floor(base / 2) : base;
        const quarry = must(s.es[0], 'foe').name;
        expect(ambushOdds(s.b).map((l) => l.text)).toEqual([
          `📊 Ambush — ${s.c.name} (Spy ${String(skill)}) lies in wait for ${quarry}${guarded ? ' (guarded — halved)' : ''}: ${String(chance)}% [roll 100 ✗]`,
        ]);
      }
  });

  test('a missed ambush spends the watch for the phase; nobody moves or fights', () => {
    const s = stageAmbush(5, [{ player: 1, at: 'B' }]);
    firstDie(0.999, () => {
      runDefendAmbush(s.b.tc, PH);
    });
    const e = must(s.es[0], 'foe');
    expect(s.b.lines().map((l) => l.text)).toContain(
      `${s.c.name} watches ${e.name} pass through ${s.B.name} but cannot find the opening to strike.`,
    );
    expect([s.c.location, s.c._defendReactedPhase, s.c._encounteredThisPhase, e._encounteredThisPhase]).toEqual([
      s.b.X.id,
      PH,
      undefined,
      undefined,
    ]);
  });

  test('a sprung ambush closes on the quarry and forces the fight; the watch is done', () => {
    const s = stageAmbush(5, [{ player: 1, at: 'B' }]);
    s.B.visitedBy = []; // (in some worlds it lies beside another realm's home, which has visited it)
    // every die after the ambush's own is a middling one: neither hero flees the fight (he who flees runs next door)
    allDice(0.5, () => {
      firstDie(0, () => {
        runDefendAmbush(s.b.tc, PH);
      });
    });
    const e = must(s.es[0], 'foe');
    expect(s.b.lines().map((l) => l.text)).toContain(
      `⚔ ${s.c.name} springs from cover and sets upon ${e.name} in ${s.B.name}!`,
    );
    expect({
      at: s.c.location,
      listed: [s.B.characters.includes(s.c.id), s.b.X.characters.includes(s.c.id)],
      visited: s.B.visitedBy,
      fought: [s.c._encounteredThisPhase, e._encounteredThisPhase],
      theirOneOfThePhase: [s.c['_foughtAPersonalCombatThisPhase'], e['_foughtAPersonalCombatThisPhase']],
      reacted: s.c._defendReactedPhase,
      watching: s.c.alive && s.c._defend?.active,
      battle: s.B._hadBattleThisTurn, // a personal fight, not a battle
      skillProvince: s.b.tc['_combatSkillProv'],
    }).toEqual({
      at: s.B.id,
      listed: [true, false],
      visited: [0],
      fought: [e.id, s.c.id],
      theirOneOfThePhase: [true, true],
      reacted: PH,
      watching: false,
      battle: undefined,
      skillProvince: null,
    });
  });

  test('the quarry: a king only for a king, and first; then the heaviest column', () => {
    const quarry = (foes: Foe[], king = false) => {
      const s = stageAmbush(3, foes, king);
      firstDie(0.999, () => {
        runDefendAmbush(s.b.tc, PH);
      });
      const line = must(ambushOdds(s.b)[0], 'the odds line').text;
      return s.es.findIndex((e) => line.includes(` lies in wait for ${e.name}`));
    };
    const column: Foe = { player: 1, at: 'B', troops: 1 };
    expect(quarry([column, { player: 1, at: 'C', king: true }])).toBe(0);
    expect(quarry([column, { player: 1, at: 'C', king: true }], true)).toBe(1);
    expect(quarry([column, { player: 1, at: 'C', troops: 3 }])).toBe(1);
    expect(quarry([{ player: 1, at: 'C', troops: 3 }, column])).toBe(0);
  });

  test('Invisibility (R-119): the ambush passes him by and falls on the next quarry; a realm that watches him by Clairvoyance still lies in wait for him', () => {
    // The waiter is a king, so a lone king is his first quarry, ahead of a column (R-158: the spell hides only a hero
    // who leads no armies, so the hidden quarry leads none).
    const quarry = (watched: boolean) => {
      const s = stageAmbush(
        3,
        [
          { player: 1, at: 'B', king: true },
          { player: 1, at: 'C', troops: 3 },
        ],
        true,
      );
      const unseen = must(s.es[0], 'the lone king');
      Object.assign(unseen, { _invisTurn: s.b.G.turn });
      if (watched) Object.assign(must(s.b.G.players[0], 'realm 0'), { _clairCharThisTurn: unseen.id });
      firstDie(0.999, () => {
        runDefendAmbush(s.b.tc, PH);
      });
      const line = must(ambushOdds(s.b)[0], 'the odds line').text;
      return s.es.findIndex((e) => line.includes(` lies in wait for ${e.name}`));
    };
    expect([quarry(false), quarry(true)]).toEqual([1, 0]);
  });

  test('no ambush of a hero who did not march in, is vanished or invisible, was already fought, or is not an enemy; nor by an armed one', () => {
    const cases: [string, Foe[], ((s: ReturnType<typeof stageAmbush>) => void)?][] = [
      ['stood still', [{ player: 1, at: 'B', stayed: true }]],
      ['vanished', [{ player: 1, at: 'B', extra: { _vanishTurn: 1 } }]],
      ['invisible (R-119)', [{ player: 1, at: 'B', extra: { _invisTurn: 1 } }]],
      ['already fought', [{ player: 1, at: 'B', extra: { _encounteredThisPhase: 1 } }]],
      ['a personal combat fought (R-548)', [{ player: 1, at: 'B', extra: { _foughtAPersonalCombatThisPhase: true } }]],
      [
        'a watcher who has fought one (R-548)',
        [{ player: 1, at: 'B' }],
        (s) => {
          s.c['_foughtAPersonalCombatThisPhase'] = true;
        },
      ],
      ['at peace', [{ player: 2, at: 'B' }]],
      ['a king', [{ player: 1, at: 'B', king: true }]],
      ['too far', [{ player: 1, at: 'far' }]],
      [
        'an armed watcher',
        [{ player: 1, at: 'B' }],
        (s) => {
          s.c.armies.push({ type: 'Men-at-Arms', quality: 'Average', race: 'Human', unitName: 'Men-at-Arms #0' });
        },
      ],
      [
        'watched already',
        [{ player: 1, at: 'B' }],
        (s) => {
          s.c._defendReactedPhase = PH;
        },
      ],
    ];
    for (const [what, foes, set] of cases) {
      const s = stageAmbush(5, foes);
      set?.(s);
      firstDie(0, () => {
        runDefendAmbush(s.b.tc, PH);
      });
      expect([what, s.b.lines().length, s.c.location]).toEqual([what, 0, s.b.X.id]);
    }
  });
});

// ── What a general is told when his ride-out met no battle (reconcileDefendRideOuts) ────
describe('a ride-out that met no battle (reconcileDefendRideOuts)', () => {
  function stageRideOut() {
    const b = board();
    const [A, P] = [b.X, must(b.ring1[0], 'P')];
    b.own(A, 0);
    b.own(P, 0);
    const d = hero(b, { player: 0, at: P, troops: 2, watch: true });
    d._defendRideOut = { ph: PH, provId: P.id, fromId: A.id, names: ['Hero One'] };
    return { b, P, d };
  }
  test('no enemy came: he is told they never crossed the border', () => {
    const { b, P, d } = stageRideOut();
    reconcileDefendRideOuts(b.tc, PH);
    expect(linesOf(b, d).map((l) => l.text)).toEqual([
      `🛡 ${d.name} reaches ${P.name} in battle order, but Hero One never crossed the border — no battle is fought, and they hold ${P.name} for the rest of the season.`,
    ]);
    expect(d._defendRideOut).toBeUndefined();
  });
  test('an enemy column stands there unfought: the contest is settled next phase', () => {
    const { b, P, d } = stageRideOut();
    hero(b, { player: 1, at: P, troops: 1 });
    reconcileDefendRideOuts(b.tc, PH);
    expect(linesOf(b, d).map((l) => l.text)).toEqual([
      `🛡 ${d.name} stands in ${P.name} facing an enemy column, but no battle was joined this season — the contest will be settled next phase.`,
    ]);
  });
  test('a veiled enemy is not seen: the general reads that nobody came', () => {
    const { b, P, d } = stageRideOut();
    const e = hero(b, { player: 1, at: P, troops: 1 });
    Object.assign(e, { _veilTurn: b.G.turn, _veilCastPhase: PH });
    reconcileDefendRideOuts(b.tc, PH);
    expect(linesOf(b, d).map((l) => l.text)[0]).toContain('never crossed the border');
  });
  test('a battle was fought, the ride-out was an earlier phase’s, or he fell back: nothing is said', () => {
    const fought = stageRideOut();
    (fought.b.tc['battleCommanders'] as Record<string, number[]>)[`${String(fought.P.id)}@${String(PH)}`] = [
      fought.d.id,
    ];
    const earlier = stageRideOut();
    must(earlier.d._defendRideOut, 'ride-out').ph = PH - 1;
    const away = stageRideOut();
    away.d.location = away.b.X.id;
    for (const s of [fought, earlier, away]) {
      reconcileDefendRideOuts(s.b.tc, PH);
      expect(s.b.lines()).toEqual([]);
      expect(s.d._defendRideOut).toBeUndefined();
    }
  });
});

// ── The lines of the watch no game of the balance matrix reaches, each on its value ──
/** Runs `body` with every die the engine draws pinned to `die` ([0, 1)). */
function allDice<T>(die: number, body: () => T): T {
  const was = kcRng.use(() => die);
  try {
    return body();
  } finally {
    kcRng.use(was);
  }
}
/** Each line of the log: its fact's kind and fields, and its phase. */
/** A line of the log as these cases read it: its fact's kind and fields, and its phase. */
interface ALineTold {
  readonly kind: string;
  readonly phase: unknown;
  readonly [field: string]: unknown;
}
const told = (b: Board): ALineTold[] =>
  b.tc.turnLog.map((l) => ({ ...(l['fact'] as { kind: string }), phase: l['phase'] }));
/** A general of realm 0 on watch in A (realm 0's), the province P beside it realm 0's too, and an enemy column (realm
 *  1's) marching into P from Q, beside P; the phase's intents. */
function stageAnInvasion(b: Board, staged: (d: Character, A: Province) => void = () => undefined) {
  const A = b.X;
  const P = must(b.ring1[0], 'P');
  const Q = must(
    b.nbrs(P).find((p) => p.id !== A.id && !b.nbrs(A).some((n) => n.id === p.id)),
    'Q',
  );
  b.own(A, 0);
  b.own(P, 0);
  const d = hero(b, { player: 0, at: A, troops: 3, watch: true, land: 2 });
  const e = hero(b, { player: 1, at: Q, troops: 2, land: 2 });
  move(b, e, P);
  staged(d, A);
  return { A, P, Q, d, e, intents: buildPhaseIntents(b.tc, PH) };
}

/** Forgets the crossing recorded for a hero this turn (a hero with none recorded crosses by land). */
const noCrossingRecorded = (b: Board, c: Character) => {
  Reflect.deleteProperty(b.tc['seaCap'] as object, c.id);
};

describe('the watch: the lines of a phase, a hero with no crossing recorded (P1-10b34)', () => {
  test('a general held by an unresolved battle where he stands is told so, of the province threatened, in the phase', () => {
    const b = board();
    const s = stageAnInvasion(b, (_d, A) => {
      A._battleUnresolved = true;
      hero(b, { player: 1, at: A, troops: 1 });
    });
    runDefendReactions(b.tc, PH, s.intents);
    expect(told(b)).toEqual([
      {
        kind: 'a defender held by an unresolved battle cannot ride out',
        heroName: s.d.name,
        provinceName: s.A.name,
        threatenedProvinceName: s.P.name,
        phase: PH,
      },
    ]);
  });

  test('a ride-out that faced a column unfought, and a line formed where he stands, are told in the phase', () => {
    const b = board();
    const [A, P] = [b.X, must(b.ring1[0], 'P')];
    b.own(A, 0);
    b.own(P, 0);
    const d = hero(b, { player: 0, at: P, troops: 2, watch: true });
    d._defendRideOut = { ph: PH, provId: P.id, fromId: A.id, names: ['Hero One'] };
    hero(b, { player: 1, at: P, troops: 1 });
    reconcileDefendRideOuts(b.tc, PH);
    const g = board();
    g.own(g.X, 0);
    hero(g, { player: 0, at: g.X, troops: 3, watch: true, land: 2 });
    hero(g, { player: 1, at: g.X, troops: 1 });
    allDice(0.5, () => {
      runDefendMaterializedReactions(g.tc, PH);
    });
    expect([
      told(b).map((f) => [f.kind, f.phase]),
      told(g)
        .filter((f) => f.kind === 'a defender forms his line against a host taking shape where he stands')
        .map((f) => f.phase),
    ]).toEqual([[['a defender rides out and faces a column but no battle is joined', PH]], [PH]]);
  });

  test('with no crossing recorded he goes by land alone: he never rides out, rides in, or is hurried onto the water', () => {
    const rides = (() => {
      const b = board();
      const s = stageAnInvasion(b, (d) => {
        noCrossingRecorded(b, d);
        must(b.ring1[0], 'P').terrain = 'sea';
        (b.tc['seaMovePoints'] as Record<number, number>)[d.id] = 1;
      });
      (b.tc['seaMovePoints'] as Record<number, number>)[s.e.id] = 1;
      runDefendReactions(b.tc, PH, buildPhaseIntents(b.tc, PH));
      return s.d.location === s.P.id;
    })();
    const ridesIn = (() => {
      const b = board();
      b.own(b.X, 0);
      b.X.terrain = 'sea';
      const A = must(b.ring1[0], 'A');
      const d = hero(b, { player: 0, at: A, troops: 2, watch: true, sea: 1 });
      noCrossingRecorded(b, d);
      const raiser = hero(b, { player: 1, at: b.X, troops: 2 });
      return defendAnswerUnitGain(b.tc, raiser, b.X, PH).length > 0 || d.location === b.X.id;
    })();
    const ridesToAHost = (() => {
      const b = board();
      const B = must(b.ring1[0], 'B');
      b.own(b.X, 0);
      b.own(B, 0);
      B.terrain = 'sea';
      const d = hero(b, { player: 0, at: b.X, troops: 3, watch: true, land: 2, sea: 1 });
      noCrossingRecorded(b, d);
      hero(b, { player: 1, at: B, troops: 1 });
      allDice(0.5, () => {
        runDefendMaterializedReactions(b.tc, PH);
      });
      return d.location === B.id;
    })();
    const hurried = (() => {
      const b = board();
      const P = b.X;
      const [Q, R] = [must(b.ring1[0], 'Q'), must(b.ring1[3], 'R')];
      b.own(P, 0);
      P.terrain = 'sea';
      const c = hero(b, { player: 0, at: Q, troops: 2, sea: 1, skills: { melee: 0, tactical: 0, march: 0 } });
      const e = hero(b, { player: 1, at: R, troops: 2, sea: 1, skills: { melee: 9, tactical: 9, march: 9 } });
      move(b, c, P);
      move(b, e, P);
      noCrossingRecorded(b, c);
      const intents = buildPhaseIntents(b.tc, PH);
      runReinforcementArrivals(b.tc, PH, intents);
      return c.location === P.id;
    })();
    expect([rides, ridesIn, ridesToAHost, hurried]).toEqual([false, false, false, false]);
  });
});

describe('the column hurried in: a realm already listed, a commander fallen since (P1-10b34)', () => {
  /** A column of realm 0 marching from Q into its own P (X), an enemy column (realm 1's, faster) marching in from R. */
  const stageARace = () => {
    const b = board();
    const P = b.X;
    const [Q, R] = [must(b.ring1[0], 'Q'), must(b.ring1[3], 'R')];
    b.own(P, 0);
    const c = hero(b, { player: 0, at: Q, troops: 2, skills: { melee: 0, tactical: 0, march: 0 } });
    const e = hero(b, { player: 1, at: R, troops: 2, skills: { melee: 9, tactical: 9, march: 9 } });
    move(b, c, P);
    move(b, e, P);
    return { b, P, Q, c, intents: buildPhaseIntents(b.tc, PH) };
  };
  test("a realm already among the province's visitors is listed once", () => {
    const { b, P, c, intents } = stageARace();
    P.visitedBy = [0];
    runReinforcementArrivals(b.tc, PH, intents);
    expect([c.location, P.visitedBy]).toEqual([P.id, [0]]);
  });
  test('a commander who has fallen since the intents were drawn up is never marched', () => {
    const { b, Q, c, intents } = stageARace();
    c.alive = false;
    runReinforcementArrivals(b.tc, PH, intents);
    expect([c.location, intents.get(c.id)?.cancelled]).toEqual([Q.id, false]);
  });
});

describe('a host standing in the watch: who commands it, its rout, the ground won back (P1-10b34)', () => {
  /** A general of realm 0 (12 companies) on watch in X, his realm's B beside it, where `foes` of realm 1 stand; realm 1
   *  holds C, beside B, where a beaten host of it falls back. */
  const stageAHost = () => {
    const b = board();
    const B = must(b.ring1[0], 'B');
    const C = must(
      b.nbrs(B).find((p) => p.id !== b.X.id && !b.nbrs(b.X).some((n) => n.id === p.id)),
      'C',
    );
    b.own(b.X, 0);
    b.own(B, 0);
    b.own(C, 1);
    const d = hero(b, { player: 0, at: b.X, troops: 12, watch: true, land: 2 });
    return { b, B, C, d };
  };
  test('a companion of the heaviest host who commands better takes command, the line naming both', () => {
    const { b, B } = stageAHost();
    const quarry = hero(b, { player: 1, at: B, troops: 3, skills: { melee: 0, tactical: 0, march: 0 } });
    const captain = hero(b, { player: 1, at: B, troops: 1, skills: { melee: 2, tactical: 9, march: 1 } });
    allDice(0.5, () => {
      runDefendMaterializedReactions(b.tc, PH);
    });
    expect(told(b).find((f) => f.kind === 'the most seasoned captain takes command of the combined host')).toEqual({
      kind: 'the most seasoned captain takes command of the combined host',
      leaderName: captain.name,
      provName: B.name,
      previousCommanderName: quarry.name,
      phase: PH,
    });
  });
  test('the ships a beaten general leaves on his own ground are no longer his, and carry no mark into the save', () => {
    const { b, d } = stageAHost();
    const ships = { type: 'Galleon Fleet', quality: 'Elite', race: 'Human', unitName: 'the Grey Hulls' };
    d.armies = [...d.armies.slice(0, 3), ships]; // the plain round him holds no water: the ships can't follow him
    hero(b, { player: 1, at: b.X, troops: 12 });
    allDice(0.5, () => {
      runDefendMaterializedReactions(b.tc, PH);
    });
    expect(d.location).not.toBe(b.X.id);
    expect(d.armies).not.toContain(ships);
    expect(b.X['garrisonArmies']).toEqual([ships]);
    expect('_navalHold' in ships).toBe(false);
  });
  test('the beaten companions rout with the host: they leave the province', () => {
    const { b, B, C } = stageAHost();
    hero(b, { player: 1, at: B, troops: 1 });
    const companion = hero(b, { player: 1, at: B, troops: 1 });
    allDice(0.5, () => {
      runDefendMaterializedReactions(b.tc, PH);
    });
    expect([companion.location, B.characters.includes(companion.id), C.characters.includes(companion.id)]).toEqual([
      C.id,
      false,
      true,
    ]);
  });
  test('a province a host has just taken is won back from its realm, unless a leaderless host of it still stands there', () => {
    const wonBack = (leaderless: number | null) => {
      const { b, B } = stageAHost();
      b.own(B, 1);
      B._takenByUnitGain = { turn: b.G.turn, ph: PH, from: 0 };
      hero(b, { player: 1, at: B, troops: 1 });
      if (leaderless !== null)
        Object.assign(hero(b, { player: 1, at: B, troops: leaderless }), { alive: false, _leaderlessHost: true });
      allDice(0.5, () => {
        runDefendMaterializedReactions(b.tc, PH);
      });
      return [B.owner, b.G.players[1]?.provinces.includes(B.id), !Object.hasOwn(B, '_takenByUnitGain')];
    };
    expect([wonBack(null), wonBack(0), wonBack(1)]).toEqual([
      [0, false, true],
      [0, false, true],
      [1, true, false],
    ]);
  });
});

describe('the ambush: an ambusher with no plan of his own (P1-10b34)', () => {
  test('he sets upon his quarry with his sword (Melee)', () => {
    const s = stageAmbush(5, [{ player: 1, at: 'B' }]);
    allDice(0, () => {
      runDefendAmbush(s.b.tc, PH);
    });
    expect([
      s.c['encounterPlan'],
      told(s.b)
        .map((f) => f.kind)
        .slice(2, 7),
    ]).toEqual([
      undefined,
      [
        'the attacker meets the defender in a personal encounter',
        'one fighter has the initiative',
        'a fighter advances and the combatants close',
        'a fighter advances and the combatants close',
        'a fighter attacks with a roll to hit',
      ],
    ]);
  });
});
