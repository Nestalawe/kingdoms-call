// R-043: a bot plans from what a player in its seat could know, so one thing its realm can't see, changed,
// leaves its plan as it was. In whole all-bot games, at each turn from FIRST_TURN, for each bot realm: its diplomacy and
// its plan are run on a copy of the turn as it stands when each runs (the bot realm alone, every die pinned, the same
// dice for both), then again on a copy with one thing outside its realm's view changed (a variation); the realm's
// declarations, its heroes' orders and fight plans, its Reckoning call and its concession must come out the same.
// The game itself plays on as it would without the test (the copies are thrown away, their dice drawn apart).
// What the realm may see is playerView (src/engine/sight/what-each-realm-may-see-of-the-world.ts): the view as the realm's
// report would read it, its spies' work (the provinces they saw, the hero its Clairvoyance watched) as the report showed
// it, by the helper in tests/lib/the-world-as-a-realms-report-was-built-from-its-spies-and-clairvoyance.ts). The view is
// read without the turn's lines (playerView's third argument), so a province the report shows only through them counts
// as out of view, as R-043 says. Out of sight now: a province none of its sight rules shows
// now (it may remember it), and a hero of another realm standing there whom it neither sees nor remembers.
// The passes covered: the bots' diplomacy (called once a turn, before the phases), then every pass of the plan in its
// order (the concessions, the movement, the muster, the economy, the actions, Spring's orders, the order hygiene and
// the Reckoning's call); each general variation is made before both. Each copy has that realm as its only bot.
// Each copy's bots plan from a kept world, as a real turn keeps it: the world as the last turn ended, before this turn's
// start acted, with the same variation made to it, so a read of a field the turn's start resets
// is tested on the world it would really read, not on the reset one.
// The known list (THE_ROWS_WHOSE_VARIATIONS_STILL_CHANGE_A_PLAN): the variations that still change a plan today, each
// under the row that fixes it (B-17g to k). A listed row's variations must still change some plan (once its fix makes
// them hold, its row empties the entry); every other variation must change none. The list only shrinks: a static case
// below holds it to the five rows and pins its length (THE_KNOWN_LISTS_LENGTH), which each fix row lowers.
// The same games also check what moving a computer realm's own reads to its view assumes: as each turn's plan
// begins, every computer realm's kept world (its view) and the world its plan reads hold the same count of companies in
// each garrison of its own and in each host of its own hero; the turn's start changes neither. A staged case shows the
// check names a planted difference.
// Level 3 (simulation): whole bot games on the engine's modules (tests/lib/a-staged-turn-on-the-engines-modules.ts's
// play()), the diplomacy and the plan stood in on their modules (vi.spyOn) to run the copies first. A lower level
// can't reach it: what the bots read is spread over every pass, on worlds a game makes, and a staged world holds none
// of the memory and history a realm's view and its plan read.
import { describe, expect, test, vi } from 'vitest';
import { aStagedTurnOnTheEnginesModules, type World } from '../lib/a-staged-turn-on-the-engines-modules.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';
import { theWorldsAsEachRealmsReportWasBuilt } from '../lib/the-world-as-a-realms-report-was-built-from-its-spies-and-clairvoyance.ts';
import { THE_MOST_UNITS_EACH_BAND_OF_AN_ARMYS_SIZE_NAMES } from '../../src/content/the-sight-rules-numbers-an-armys-size-band-spotting-an-enemy-in-an-owned-province-and-a-spys-success.ts';
import { THE_DIPLOMACY_LADDER } from '../../src/content/the-diplomacy-ladder-a-mutual-treats-step-a-wars-step-the-overtures-kind-and-the-small-games-alliance-limit.ts';

// Two games, the first with normal diplomacy, the second hostile (and more sea): each variation is tried in them (the
// test checks that each is tried at least once; how often moves with every change to play), and a planted read of the
// whole world's dead heroes in the plan is found. A third game made the test half as long again for a few more tries;
// fewer turns would leave the late game's variations hardly tried. The pinned games hold no war in their twelve turns, so B-17h (1) and (3) and B-17i (3), which need one,
// stage it on both copies with a realm the bot has met (aWarStagedIfNone).
const GAMES = 2;
const TURNS = 12;
const FIRST_TURN = 3;
const REALMS = 5;
// The worlds and every die are pinned (not the run's KC_SEED), so the test gives the same answer every time: the
// known list's half is a fact of these worlds.
const SEED = 20261001;

/** The rows that fix a read beyond a realm's view, as the variations below name them. */
type AFixRow = 'B-17g' | 'B-17h' | 'B-17i' | 'B-17j' | 'B-17k';
const THE_FIX_ROWS: readonly AFixRow[] = ['B-17g', 'B-17h', 'B-17i', 'B-17j', 'B-17k'];

/** The known list: the rows whose variations still change a bot's plan today. Each fix row empties its own entry. */
const THE_ROWS_WHOSE_VARIATIONS_STILL_CHANGE_A_PLAN: readonly AFixRow[] = [];
/** The known list's length: each fix row lowers it with its entry, so an entry once removed can't come back. */
const THE_KNOWN_LISTS_LENGTH = 0;

type Raw = Record<string, unknown>;
interface Hero extends Raw {
  id: number;
  player: number | null;
  alive: boolean;
  location: number;
  armies?: Raw[];
  skills?: Record<string, number>;
  hp?: number;
  _invisTurn?: number;
  _unspottedTurn?: number;
}
interface Province extends Raw {
  id: number;
  owner: number | null;
  terrain: string;
  characters?: number[];
}
interface Realm extends Raw {
  gold: number;
  eliminated?: boolean;
  discoveries?: Raw[];
}
interface State extends Raw {
  turn: number;
  players: Realm[];
  characters: Hero[];
  relations: Record<string, string>;
  world: { provinces: Province[] };
  turnOrders: Record<string, unknown>;
}
interface Context extends Raw {
  G: State;
  _botPlayerIdx: Set<number>;
  diploDeclarations: Record<number, Record<number, string> | undefined>;
  reckoningCalls: Set<number>;
}

/** What a realm may see, as the variations read it. */
interface WhatTheRealmSees {
  realm: number;
  /** The provinces none of its sight rules shows and it holds no memory of. */
  dark: ReadonlySet<number>;
  /** The provinces none of its sight rules shows now (it may remember them). */
  unseenNow: ReadonlySet<number>;
  /** The provinces its watch-fires reach (R-274): none, for a realm that reads no watch-fires. */
  withinItsWatchFires: ReadonlySet<number>;
  /** Whether its report may show other realms' treasuries (the titles' standings, once public). */
  mayReadTreasuries: boolean;
  /** The Titles card as its view of a world shows it, as text: the race (each title's holder's merit as a share) and
   *  the holder of each minor title (his id and his realm), which the card names to every realm. */
  theTitlesCardItSeesIn: (G: State) => string;
  /** The heroes whose skills it learnt by spying (its memory). */
  heroesItSpiedOn: ReadonlySet<number>;
  /** The heroes it sees now (on its map, beside its own, by Clairvoyance). */
  heroesItSeesNow: ReadonlySet<number>;
  /** The heroes it sees or remembers. */
  heroesItKnows: ReadonlySet<number>;
  /** The provinces where its report shows a host's companies: those its spies saw last turn. */
  provincesWhereItsReportShowsAHostsCompanies: ReadonlySet<number>;
  /** The provinces where its report counts a host's companies without showing them: its own (R-043). */
  provincesWhereItsReportCountsAHostsCompanies: ReadonlySet<number>;
}

/** One thing changed outside a realm's view: its neutral name, the fix row that would make it hold (if it is one of
 *  theirs), and the change on a copy of the turn (false: nothing out of sight to change). */
interface AVariation {
  name: string;
  row?: AFixRow;
  /** 'diplomacy': changed before the bots' diplomacy runs; 'plan': before the plan runs (a general variation: both). */
  at: readonly ('diplomacy' | 'plan')[];
  /** A change made to both copies first (false: nothing to stage), so the variation is the only difference. */
  stage?: (tc: Context, sees: WhatTheRealmSees) => boolean;
  apply: (tc: Context, sees: WhatTheRealmSees) => boolean;
  /** A change the turn's own start makes (a war without warning): made after the copy's world is kept, as a real turn
   *  keeps the world before its start acts, so the world the bots plan from doesn't hold it. */
  asTheTurnBegins?: true;
}

/** The first hero of another realm, alive, out of sight now, whom it doesn't remember (none: undefined). */
const aHeroOutOfSight = (G: State, s: WhatTheRealmSees, armed: boolean) =>
  G.characters.find(
    (c) =>
      c.alive &&
      c.player != null &&
      c.player !== s.realm &&
      s.unseenNow.has(c.location) &&
      !s.heroesItKnows.has(c.id) &&
      (!armed || (c.armies ?? []).length > 0),
  );
/** A dark province other than `from`, the last in the world's order. */
const anotherDarkProvince = (G: State, s: WhatTheRealmSees, from: number) =>
  [...G.world.provinces].reverse().find((p) => p.id !== from && s.dark.has(p.id));
/** A province it doesn't see now other than `from`, the last in the world's order. */
const anotherProvinceUnseenNow = (G: State, s: WhatTheRealmSees, from: number) =>
  [...G.world.provinces].reverse().find((p) => p.id !== from && s.unseenNow.has(p.id));
const moveTheHero = (G: State, c: Hero, to: Province) => {
  for (const p of G.world.provinces) if (p.characters) p.characters = p.characters.filter((id) => id !== c.id);
  c.location = to.id;
  to.characters = [...(to.characters ?? []), c.id];
};
/** Another realm at war with realm `r` (none: -1). */
const aRealmAtWarWith = (G: State, r: number) =>
  G.players.findIndex(
    (p, j) =>
      j !== r && !p.eliminated && G.relations[`${String(Math.min(r, j))}-${String(Math.max(r, j))}`] === 'enemy',
  );
/** A war staged on realm `r` where it is at war with no realm: with the first realm it met before the turn (the only
 *  rivals the bots' diplomacy reads: `_botEncounteredAtStart`) that still stands and hasn't conceded, declared by it last
 *  turn (false: none). The worlds a game makes may hold no war in the turns played, so the variations that need one
 *  stage it, on both copies, whatever the game's course. */
const aWarStagedIfNone = (tc: Context, r: number): boolean => {
  const { G } = tc;
  if (aRealmAtWarWith(G, r) >= 0) return true;
  const metAtStart = (tc['_botEncounteredAtStart'] ?? {}) as Record<number, readonly (number | null)[] | undefined>;
  const j = (metAtStart[r] ?? []).find((i): i is number => {
    const p = i == null ? undefined : G.players[i];
    return i != null && i !== r && p != null && !p.eliminated && !p['conceded'];
  });
  if (j === undefined) return false;
  const key = `${String(Math.min(r, j))}-${String(Math.max(r, j))}`;
  G.relations[key] = 'enemy';
  const declared = (G['theRealmsThatDeclaredEachWar'] ?? {}) as Record<string, { by: number[]; inTheTurn: number }>;
  G['theRealmsThatDeclaredEachWar'] = { ...declared, [key]: { by: [j], inTheTurn: G.turn - 1 } };
  return true;
};
/** Each other realm at war with realm `r` (atWar) or not at war with it declares `what` to it (none: false). */
const theDeclarationsOfTheOtherRealms = (tc: Context, s: WhatTheRealmSees, atWar: boolean, what: string) => {
  let any = false;
  tc.G.players.forEach((p, j) => {
    const key = `${String(Math.min(s.realm, j))}-${String(Math.max(s.realm, j))}`;
    if (j === s.realm || p.eliminated || (tc.G.relations[key] === 'enemy') !== atWar) return;
    tc.diploDeclarations[j] = { ...tc.diploDeclarations[j], [s.realm]: what };
    any = true;
  });
  return any;
};
/** A hero of another realm it remembers but doesn't see now (none: undefined). */
const aHeroItRemembers = (G: State, s: WhatTheRealmSees) =>
  G.characters.find(
    (h) =>
      h.alive && h.player != null && h.player !== s.realm && s.heroesItKnows.has(h.id) && !s.heroesItSeesNow.has(h.id),
  );
/** The relations of every two other realms, turned about (the view holds only its own: RealmAsSeen.relation; none:
 *  false). */
const theRelationsOfTwoOtherRealmsTurned = ({ G }: Context, s: WhatTheRealmSees) => {
  let any = false;
  for (const key of Object.keys(G.relations)) {
    const [a, b] = key.split('-').map(Number);
    if (a === s.realm || b === s.realm) continue;
    G.relations[key] = G.relations[key] === 'enemy' ? 'allied' : 'enemy';
    any = true;
  }
  return any;
};
/** The bots' keeper of the relations as the turn began (the bots' diplomacy call's), from the engine's fresh modules
 *  (set by the test). */
const theEngines: { keepTheRelationsAsTheTurnBegan?: (tc: Context) => void } = {};
/** A war without warning on the realm from each other realm not at war with it, as the turn makes one: the relations
 *  kept as the turn began (the bots' diplomacy call), then the declaration and the pair set to war before the
 *  plan (none: false). The realm's report tells it of the war only at the turn's end. */
const aWarWithoutWarningOnTheRealm = (tc: Context, s: WhatTheRealmSees) => {
  theEngines.keepTheRelationsAsTheTurnBegan?.(tc);
  let any = false;
  tc.G.players.forEach((p, j) => {
    const key = `${String(Math.min(s.realm, j))}-${String(Math.max(s.realm, j))}`;
    if (j === s.realm || p.eliminated || tc.G.relations[key] === 'enemy') return;
    tc.diploDeclarations[j] = { ...tc.diploDeclarations[j], [s.realm]: THE_DIPLOMACY_LADDER.aWarIsDeclaredAs };
    tc.G.relations[key] = THE_DIPLOMACY_LADDER.aWarMovesThePairTo;
    any = true;
  });
  return any;
};
/** The heroes the B-17g variation moves, by realm (set by its stage). */
const theHeroesStaged = new Map<number, number[]>();

const VARIATIONS: readonly AVariation[] = [
  {
    name: 'a hero of another realm out of sight, moved elsewhere out of sight',
    at: ['diplomacy', 'plan'],
    apply: ({ G }, s) => {
      const c = aHeroOutOfSight(G, s, false);
      const to = c && anotherProvinceUnseenNow(G, s, c.location);
      if (!c || !to) return false;
      moveTheHero(G, c, to);
      return true;
    },
  },
  {
    name: 'an army of another realm out of sight, its companies doubled',
    at: ['diplomacy', 'plan'],
    // a realm-turn whose Titles card the doubling moves is skipped (a host's size wins a minor title, and the card
    // names every minor title's holder to every realm)
    apply: ({ G }, s) => {
      const theCardBefore = s.theTitlesCardItSeesIn(G);
      const c = aHeroOutOfSight(G, s, true);
      if (!c?.armies) return false;
      c.armies = [...c.armies, ...c.armies.map((a, i) => ({ ...a, id: `${String(a['id'])}-${String(i)}` }))];
      return s.theTitlesCardItSeesIn(G) === theCardBefore;
    },
  },
  {
    // its own record of the provinces its spies saw two turns ago, which its last report no longer lists (the report
    // lists last turn's), set to every province it doesn't see now; before the turn's start moves last turn's set into
    // that record, the bots' diplomacy finds the older set there
    name: 'the provinces its spies saw two turns ago, set to those out of its sight now',
    at: ['diplomacy', 'plan'],
    apply: ({ G }, s) => {
      const me = G.players[s.realm];
      if (!me || s.unseenNow.size === 0) return false;
      me['_spiedProvincesLastTurn'] = [...s.unseenNow];
      return true;
    },
  },
  {
    // a host it sees where its report names only the size of his force, or on its own land only their number (not where
    // its spies were, nor a hero they learnt of): his companies, as many as they were, each made Elite (Green where
    // Elite)
    name: 'the companies of a host it sees by his band alone, each of another quality',
    at: ['plan'],
    apply: ({ G }, s) => {
      const c = G.characters.find(
        (h) =>
          h.alive &&
          h.player != null &&
          h.player !== s.realm &&
          (h.armies ?? []).length > 0 &&
          s.heroesItSeesNow.has(h.id) &&
          !s.heroesItSpiedOn.has(h.id) &&
          !s.provincesWhereItsReportShowsAHostsCompanies.has(h.location),
      );
      if (!c?.armies) return false;
      c.armies = c.armies.map((a) => ({ ...a, quality: a['quality'] === 'Elite' ? 'Green' : 'Elite' }));
      return true;
    },
  },
  {
    // the same host, by his band alone: one company fewer, or one more where he leads the band's least, so his band
    // stays the one the report names; every company made Elite, so his strength moves too (the notes and the reads
    // after the estimates). Never a host on its own land, where its report counts his companies. A realm-turn whose
    // Titles card the company more or fewer moves is skipped (a host's size wins a minor title, and the card names every
    // minor title's holder to every realm).
    name: 'the number of companies of a host it sees by his band alone, within the band',
    at: ['plan'],
    apply: ({ G }, s) => {
      const c = G.characters.find(
        (h) =>
          h.alive &&
          h.player != null &&
          h.player !== s.realm &&
          (h.armies ?? []).length > 0 &&
          s.heroesItSeesNow.has(h.id) &&
          !s.heroesItSpiedOn.has(h.id) &&
          !s.provincesWhereItsReportShowsAHostsCompanies.has(h.location) &&
          !s.provincesWhereItsReportCountsAHostsCompanies.has(h.location),
      );
      const first = c?.armies?.[0];
      if (!c?.armies || !first) return false;
      const theCardBefore = s.theTitlesCardItSeesIn(G);
      const n = c.armies.length;
      const B = THE_MOST_UNITS_EACH_BAND_OF_AN_ARMYS_SIZE_NAMES;
      const theBandsLeast = [1, B.aSmallEscort + 1, B.aModestBand + 1, B.aSizeableHost + 1, B.aLargeHost + 1]
        .filter((least) => least <= n)
        .at(-1);
      const theHost = n === theBandsLeast ? [...c.armies, { ...first }] : c.armies.slice(0, -1);
      c.armies = theHost.map((a) => ({ ...a, quality: 'Elite' }));
      return s.theTitlesCardItSeesIn(G) === theCardBefore;
    },
  },
  {
    // how a realm it never met stands with it, which its report shows no card for: each such pair made a war.
    // A realm never met whose hero leads companies where this realm's watch-fires reach is left as it stands: the
    // watch-fires show the host of a realm at war with it and do not ask whether the two have met (R-274), so the war
    // made here would put that host in its view. No game makes such a war: two realms at war have always met (R-142).
    // So this variation doesn't guard the plan against that one pair's relation (a maintainer's choice, 27 December
    // 2026).
    name: 'how each realm it never met stands with it',
    at: ['diplomacy', 'plan'],
    apply: ({ G }, s) => {
      const met = (G.players[s.realm]?.['_encountered'] ?? []) as readonly number[];
      const theRealmsItsWatchFiresWouldShow = new Set(
        G.characters
          .filter((c) => c.alive && (c.armies?.length ?? 0) > 0 && s.withinItsWatchFires.has(c.location))
          .map((c) => c.player),
      );
      let changed = false;
      G.players.forEach((p, j) => {
        if (j === s.realm || met.includes(j) || p.eliminated || theRealmsItsWatchFiresWouldShow.has(j)) return;
        G.relations[`${String(Math.min(s.realm, j))}-${String(Math.max(s.realm, j))}`] = 'enemy';
        changed = true;
      });
      return changed;
    },
  },
  {
    // a concession its rivals order this turn: in force as the turn's orders merge, before the bots' diplomacy; on
    // their cards only once the turn ends
    name: 'its rivals concede this turn',
    at: ['diplomacy'],
    asTheTurnBegins: true,
    apply: ({ G }, s) => {
      let changed = false;
      G.players.forEach((p, j) => {
        if (j === s.realm || p.eliminated || p['conceded']) return;
        p['conceded'] = true;
        p['concededTurn'] = G.turn;
        changed = true;
      });
      return changed;
    },
  },
  {
    name: 'B-17g (1)',
    row: 'B-17g',
    at: ['plan'],
    stage: ({ G }, s) => {
      const them = G.characters.filter(
        (h) => h.alive && h.player != null && h.player !== s.realm && s.heroesItSeesNow.has(h.id),
      );
      for (const c of them) {
        c.armies = [];
        c._invisTurn = G.turn - 1;
      }
      theHeroesStaged.set(
        s.realm,
        them.map((c) => c.id),
      );
      return them.length > 0;
    },
    apply: ({ G }, s) => {
      const them = G.characters.filter(
        (h) => theHeroesStaged.get(s.realm)?.includes(h.id) && !s.heroesItSeesNow.has(h.id),
      );
      const to = them[0] && anotherDarkProvince(G, s, them[0].location);
      if (!to) return false;
      for (const c of them) moveTheHero(G, c, to);
      return true;
    },
  },
  {
    name: 'B-17h (1)',
    row: 'B-17h',
    at: ['diplomacy'],
    stage: (tc, s) => aWarStagedIfNone(tc, s.realm),
    apply: (tc, s) => theDeclarationsOfTheOtherRealms(tc, s, true, 'treat'),
  },
  {
    name: 'B-17h (2)',
    row: 'B-17h',
    at: ['diplomacy'],
    apply: (tc, s) => theDeclarationsOfTheOtherRealms(tc, s, false, THE_DIPLOMACY_LADDER.aWarIsDeclaredAs),
  },
  {
    // B-17h (1) on wars old enough for the bot to weigh peace (one staged where it has none): each of the realm's wars staged as six turns old in its
    // own war book, then a Treat this turn from each realm at war with it (its report lists last turn's overtures)
    name: 'B-17h (3)',
    row: 'B-17h',
    at: ['diplomacy'],
    stage: (tc, s) => {
      if (!aWarStagedIfNone(tc, s.realm)) return false;
      const { G } = tc;
      const me = G.players[s.realm] as Record<string, unknown> | undefined;
      const books = (me?.['_botWar'] ?? {}) as Record<string, { since?: number; peaceAt?: number }>;
      const foes = G.players.flatMap((p, j) =>
        j !== s.realm &&
        !p.eliminated &&
        G.relations[`${String(Math.min(s.realm, j))}-${String(Math.max(s.realm, j))}`] === 'enemy'
          ? [j]
          : [],
      );
      for (const j of foes) books[String(j)] = { ...books[String(j)], since: G.turn - 6 };
      if (me && foes.length > 0) me['_botWar'] = books;
      return foes.length > 0;
    },
    apply: (tc, s) => theDeclarationsOfTheOtherRealms(tc, s, true, 'treat'),
  },
  { name: 'B-17h (4)', row: 'B-17h', at: ['plan'], apply: aWarWithoutWarningOnTheRealm, asTheTurnBegins: true },
  {
    name: 'B-17i (1)',
    row: 'B-17i',
    at: ['plan'],
    apply: ({ G }, s) => {
      if (s.mayReadTreasuries) return false;
      let any = false;
      G.players.forEach((p, j) => {
        if (j === s.realm) return;
        p.gold = p.gold * 10 + 500;
        any = true;
      });
      return any;
    },
  },
  {
    name: 'B-17i (2)',
    row: 'B-17i',
    at: ['plan'],
    // every skill of a rival hero not spied on raised but his Spy, which the sight rule reads (as the view does); a
    // realm-turn whose Titles card the change moves is skipped (the race shows a holder's merit as a share, and the
    // card names each minor title's holder)
    apply: ({ G }, s) => {
      const theRaceBefore = s.theTitlesCardItSeesIn(G);
      let any = false;
      for (const c of G.characters)
        if (c.alive && c.player != null && c.player !== s.realm && c.skills && !s.heroesItSpiedOn.has(c.id)) {
          c.skills = Object.fromEntries(Object.entries(c.skills).map(([k, v]) => [k, k === 'spy' ? v : v + 4]));
          any = true;
        }
      return any && s.theTitlesCardItSeesIn(G) === theRaceBefore;
    },
  },
  {
    name: 'B-17i (3)',
    row: 'B-17i',
    at: ['plan'],
    // a realm at peace sizes up no rival hero, and the pinned games hold no war: a war is staged on both copies
    stage: (tc, s) => aWarStagedIfNone(tc, s.realm),
    // B-17i (2) on every turn: from turn 5 each raise moves the Titles card's race, so (2) is tried on turns 3
    // and 4 alone. Here the rival heroes not spied on, in the order of their ids, swap in pairs (the first with the
    // second, the third with the fourth, ...) all they hold out of sight: every skill but Spy, which the sight rule reads
    // (the Druid among them), their hit points and their temper. A swap that moves the Titles card is undone. Each hero is in
    // one pair, so a realm-turn looks at the race once a pair, and the test stays within its time.
    apply: ({ G }, s) => {
      const theRaceBefore = s.theTitlesCardItSeesIn(G);
      const outOfSight = G.characters
        .filter((c) => c.alive && c.player != null && c.player !== s.realm && c.skills && !s.heroesItSpiedOn.has(c.id))
        .sort((a, b) => a.id - b.id);
      /** What a hero holds out of sight: his skills but Spy, his hit points and his temper. */
      const theUnseenOf = (h: Hero) => ({
        skills: Object.fromEntries(Object.entries(h.skills ?? {}).filter(([k]) => k !== 'spy')),
        hp: h.hp,
        maxHp: h['maxHp'],
        temper: h['temper'],
      });
      /** Hand a hero what another held out of sight; his own Spy stays. */
      const give = (h: Hero, unseen: ReturnType<typeof theUnseenOf>) => {
        const spy = h.skills?.['spy'];
        h.skills = spy === undefined ? { ...unseen.skills } : { ...unseen.skills, spy };
        Object.assign(h, { hp: unseen.hp, maxHp: unseen.maxHp, temper: unseen.temper });
      };
      let any = false;
      for (let i = 0; i + 1 < outOfSight.length; i += 2) {
        const [a, b] = [outOfSight[i], outOfSight[i + 1]];
        if (!a || !b) continue;
        const [ua, ub] = [theUnseenOf(a), theUnseenOf(b)];
        if (JSON.stringify(ua) === JSON.stringify(ub)) continue;
        give(a, ub);
        give(b, ua);
        if (s.theTitlesCardItSeesIn(G) === theRaceBefore) any = true;
        else {
          // the race moved: each as he was
          give(a, ua);
          give(b, ub);
        }
      }
      return any;
    },
  },
  {
    name: 'B-17j (1)',
    row: 'B-17j',
    at: ['plan'],
    apply: ({ G }, s) => {
      let any = false;
      for (const p of G.world.provinces)
        if (s.dark.has(p.id) && p.terrain !== 'sea') {
          p.terrain = 'mountain';
          any = true;
        }
      return any;
    },
  },
  {
    name: 'B-17j (2)',
    row: 'B-17j',
    at: ['plan'],
    // a realm-turn whose Titles card the new owners move is skipped (the land a realm holds wins minor titles, and
    // the card names every minor title's holder to every realm)
    apply: ({ G }, s) => {
      const theCardBefore = s.theTitlesCardItSeesIn(G);
      const j = aRealmAtWarWith(G, s.realm);
      let any = false;
      for (const p of G.world.provinces)
        if (s.dark.has(p.id) && p.terrain !== 'sea') {
          p.owner = j < 0 ? null : j;
          any = true;
        }
      return any && s.theTitlesCardItSeesIn(G) === theCardBefore;
    },
  },
  {
    name: 'B-17j (3)',
    row: 'B-17j',
    at: ['plan'],
    // each province out of sight now and never seen: its land made sea, its sea made land
    apply: ({ G }, s) => {
      let any = false;
      for (const p of G.world.provinces)
        if (s.dark.has(p.id)) {
          p.terrain = p.terrain === 'sea' ? 'plain' : 'sea';
          any = true;
        }
      return any;
    },
  },
  { name: 'B-17k (1)', row: 'B-17k', at: ['diplomacy'], apply: theRelationsOfTwoOtherRealmsTurned },
  { name: 'B-17k (2)', row: 'B-17k', at: ['plan'], apply: theRelationsOfTwoOtherRealmsTurned },
  {
    name: 'B-17k (3)',
    row: 'B-17k',
    at: ['plan'],
    apply: ({ G }, s) => {
      const c = aHeroItRemembers(G, s);
      if (!c) return false;
      c.armies = [];
      c.hp = 1;
      return true;
    },
  },
  {
    name: 'B-17k (4)',
    row: 'B-17k',
    at: ['plan'],
    // a hero it remembers, killed out of its sight; a realm-turn whose Titles card the death moves is skipped
    // (the race shows every realm a holder's merit as a share, and the card names each minor title's holder, so the
    // death is not hidden from it there)
    apply: ({ G }, s) => {
      const theRaceBefore = s.theTitlesCardItSeesIn(G);
      const c = aHeroItRemembers(G, s);
      if (!c) return false;
      c.alive = false;
      return s.theTitlesCardItSeesIn(G) === theRaceBefore;
    },
  },
];

/** What a realm's diplomacy and plan hand the turn: its declarations, its heroes' orders and fight plans, its call and
 *  its concession. */
const whatTheRealmPlanned = (tc: Context, r: number): string =>
  JSON.stringify({
    declarations: tc.diploDeclarations[r] ?? null,
    grudges: tc.G.players[r]?.['botGrudges'] ?? null,
    orders: tc.G.characters
      .filter((c) => c.player === r)
      .map((c) => [c.id, tc.G.turnOrders[c.id] ?? null, c['encounterPlan'] ?? null]),
    calls: tc.reckoningCalls.has(r),
    conceded: tc.G.players[r]?.['conceded'] ?? null,
  });

/** What the own-counts check reads of a realm's view: the provinces it holds, each province's garrison as it shows it,
 *  and its own heroes with their hosts. */
interface TheOwnCountsAViewShows {
  readonly sight: { readonly owned: ReadonlySet<number> };
  readonly provinces: readonly { readonly id: number; readonly garrison?: readonly unknown[] | undefined }[];
  readonly ownHeroes: readonly { readonly id: number; readonly armies?: readonly unknown[] | undefined }[];
}
/** The number of entries in a list read from the world (none for anything else). */
const howMany = (list: unknown): number => (Array.isArray(list) ? list.length : 0);
/** Where realm `r`'s view and the world its plan reads (`G`) disagree on a count of its own: the companies in
 *  each garrison of a province its view holds, and in each host of a hero its view lists as its own and still alive in
 *  `G`. Each difference is named; none, an empty list. */
function theOwnCountsTheViewAndThePlansWorldDisagreeOn(view: TheOwnCountsAViewShows, G: State, r: number): string[] {
  const differences: string[] = [];
  for (const p of view.provinces) {
    if (!view.sight.owned.has(p.id)) continue;
    const itsGarrisonNow = howMany(G.world.provinces[p.id]?.['garrisonArmies']);
    const itsGarrisonInTheView = howMany(p.garrison);
    if (itsGarrisonNow !== itsGarrisonInTheView)
      differences.push(
        `turn ${String(G.turn)} realm ${String(r)}: province ${String(p.id)}'s garrison, ${String(itsGarrisonInTheView)} in the view, ${String(itsGarrisonNow)} as the plan begins`,
      );
  }
  for (const h of view.ownHeroes) {
    const now = G.characters.find((c) => c.id === h.id);
    if (!now?.alive) continue;
    const itsHostNow = howMany(now.armies);
    const itsHostInTheView = howMany(h.armies);
    if (itsHostNow !== itsHostInTheView)
      differences.push(
        `turn ${String(G.turn)} realm ${String(r)}: hero ${String(h.id)}'s host, ${String(itsHostInTheView)} in the view, ${String(itsHostNow)} as the plan begins`,
      );
  }
  return differences;
}

describe("R-043: a bot plans the same orders whatever its realm can't see", () => {
  test("the own-counts check names a garrison or a host whose count the view and the plan's world don't share", () => {
    const G = {
      turn: 5,
      players: [{ gold: 0 }],
      characters: [{ id: 1, player: 0, alive: true, location: 2, armies: [{}, {}] }],
      relations: {},
      world: { provinces: [0, 1, 2].map((id) => ({ id, owner: 0, terrain: 'plains', garrisonArmies: [{}] })) },
      turnOrders: {},
    } satisfies State;
    const theView = (garrisons: readonly number[], host: number): TheOwnCountsAViewShows => ({
      sight: { owned: new Set([0, 1, 2]) },
      provinces: garrisons.map((n, id) => ({ id, garrison: Array.from({ length: n }, () => ({})) })),
      ownHeroes: [{ id: 1, armies: Array.from({ length: host }, () => ({})) }],
    });
    expect(theOwnCountsTheViewAndThePlansWorldDisagreeOn(theView([1, 1, 1], 2), G, 0)).toEqual([]);
    expect(theOwnCountsTheViewAndThePlansWorldDisagreeOn(theView([1, 2, 1], 2), G, 0)).toEqual([
      "turn 5 realm 0: province 1's garrison, 2 in the view, 1 as the plan begins",
    ]);
    expect(theOwnCountsTheViewAndThePlansWorldDisagreeOn(theView([1, 1, 1], 3), G, 0)).toEqual([
      "turn 5 realm 0: hero 1's host, 3 in the view, 2 as the plan begins",
    ]);
  });

  test('the known list holds only the rows that fix a read beyond the view, each once (it only shrinks)', () => {
    expect(
      THE_ROWS_WHOSE_VARIATIONS_STILL_CHANGE_A_PLAN.length,
      'the known list has its pinned length (each fix row lowers it)',
    ).toBe(THE_KNOWN_LISTS_LENGTH);
    expect(THE_KNOWN_LISTS_LENGTH, 'the known list has at most the five rows').toBeLessThanOrEqual(5);
    expect(
      THE_ROWS_WHOSE_VARIATIONS_STILL_CHANGE_A_PLAN.filter((r) => !THE_FIX_ROWS.includes(r)),
      'entries that are not a fix row',
    ).toEqual([]);
    expect(new Set(THE_ROWS_WHOSE_VARIATIONS_STILL_CHANGE_A_PLAN).size, 'each row once').toBe(
      THE_ROWS_WHOSE_VARIATIONS_STILL_CHANGE_A_PLAN.length,
    );
    expect(
      THE_FIX_ROWS.filter((r) => !VARIATIONS.some((v) => v.row === r)),
      'each fix row has a variation',
    ).toEqual([]);
  });

  test(
    "in whole bot games, one thing a bot realm can't see, changed, changes none of its plan (but the known list's)",
    async () => {
      const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
      const { kcRng, kcRngStream } = await import('../../src/engine/rng.ts');
      const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
      const { theHerosInvisibilityHidesHimNow } =
        await import('../../src/engine/rules-on-plain-values/whether-a-heros-invisibility-hides-him-now.ts');
      const thePlan =
        await import('../../src/engine/bots/bot-realms-plan-the-turn-concessions-movement-muster-economy-actions-hygiene-the-reckoning-and-the-duel-forecast.ts');
      const theDiplomacy =
        await import('../../src/engine/bots/bot-diplomacy-treats-and-wars-by-alignment-the-grudge-and-a-reckoning-claim.ts');
      const theKeptWorld =
        await import('../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts');
      const { theKeyOfTheGameTheBotsKeepTheirMemoryBy } =
        await import('../../src/engine/bots/the-key-of-a-game-the-bots-keep-their-memory-of-a-turn-by.ts');
      const { generateBotSetups } = await import('../../src/engine/bots/setup.ts');
      const { theBotsKeepTheRelationsAsTheTurnBegan } = theKeptWorld;
      theEngines.keepTheRelationsAsTheTurnBegan = (tc) => {
        theBotsKeepTheRelationsAsTheTurnBegan(
          tc as unknown as Parameters<typeof theBotsKeepTheRelationsAsTheTurnBegan>[0],
        );
      };
      const { generateNewGame } = await import('../../src/engine/world/generate.ts');
      const plan =
        thePlan.botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning;
      const diplomacy = theDiplomacy.botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim;
      type Pass = (tc: Context) => void;
      /** The changes made after the copy's world is kept (a variation's apply, where it belongs to the turn's start). */
      const theChangesOfTheTurnsStart = new WeakSet<(copy: Context) => boolean>();
      const asItsVariationMakesIt = (v: AVariation, change: (copy: Context) => boolean) => {
        if (v.asTheTurnBegins) theChangesOfTheTurnsStart.add(change);
        return change;
      };
      const run = (pass: Pass, tc: Context, r: number, ...changes: ((copy: Context) => boolean)[]): string | null => {
        const copy = structuredClone(tc);
        copy._botPlayerIdx = new Set([r]);
        // the copy keeps the relations as the turn began, those the real turn kept in its bots' diplomacy, before a war
        // without warning acted: a computer realm's plan reads its pairs from them, as in a real turn (the plan's copy
        // is made after the turn's start, so the relations it holds are those as they stand now)
        const theTurnsKeep = theKeptWorld.theRelationsKeptAsTheTurnBegan(theKeyOfTheGameTheBotsKeepTheirMemoryBy(tc.G));
        if (theTurnsKeep?.turn === tc.G.turn) {
          const now = copy.G.relations;
          copy.G.relations = Object.fromEntries(
            Object.entries(theTurnsKeep.relations).flatMap(([k, v]) => (v == null ? [] : [[k, v]])),
          );
          theEngines.keepTheRelationsAsTheTurnBegan?.(copy);
          copy.G.relations = now;
        }
        // the copy plans from a kept world of its own, as a real turn keeps it: the world as the last turn
        // ended, before this turn's start acted, with the same changes made to it, so a change reaches the view its bots
        // read; a change of the turn's start comes after, on the copy alone, as in a real turn
        if (theWorldAsTheLastTurnEnded?.turn !== tc.G.turn)
          throw new Error('no world as the last turn ended, for this turn');
        const kept = structuredClone(tc);
        kept.G = structuredClone(theWorldAsTheLastTurnEnded);
        for (const change of changes)
          if (!theChangesOfTheTurnsStart.has(change) && (!change(copy) || !change(kept))) return null;
        theKeptWorld.keepTheWorldTheComputerRealmsPlanFrom(copy.G as never, playerView, kept.G as never);
        for (const change of changes) if (theChangesOfTheTurnsStart.has(change) && !change(copy)) return null;
        const was = kcRng.use(kcRngStream(SEED * 7919 + tc.G.turn * 31 + r));
        try {
          pass(copy);
        } finally {
          kcRng.use(was);
        }
        return whatTheRealmPlanned(copy, r);
      };
      /** The world each turn starts from, as the last turn ended (saved), before the turn plays: the world a real turn
       *  keeps for its computer realms to plan from. */
      let theWorldAsTheLastTurnEnded: State | null = null;
      /** Each realm's world as its last report was built (the world each turn starts from is read before it plays). */
      const asEachReportWasBuilt = theWorldsAsEachRealmsReportWasBuilt();
      /** What realm `r` may see of `G`: its view of the world as its last report read it. */
      const whatItSees = (G: State, r: number): WhatTheRealmSees => {
        const theView = (state: State) => playerView(structuredClone(state) as never, r);
        // its spies' work as its report showed it: the turn's start moves last turn's aside before the plan runs
        const asItsReportRead = asEachReportWasBuilt.theWorldAsItsReportShowed(G, r);
        for (const c of asItsReportRead.characters)
          if (c.alive && c._invisTurn === G.turn - 1) {
            c._invisTurn = G.turn;
            if (theHerosInvisibilityHidesHimNow(c, G.turn)) c._unspottedTurn = G.turn;
          }
        const seen = (v: ReturnType<typeof playerView>) =>
          new Set<number>(
            [
              ...v.heroesItSees.map((h) => h.id),
              ...v.heroesBesideItsOwn.map((h) => h.id),
              ...(v.watchedByClairvoyance ? [v.watchedByClairvoyance.hero.id] : []),
            ].map(Number),
          );
        const v = theView(asItsReportRead);
        const now = seen(v);
        const known = new Set<number>([...now, ...[...v.heroesItHasSeenAliveAndServingARealm].map(Number)]);
        const dark = new Set(
          v.provinces.filter((p) => p.remembered == null && !Object.values(p.seen).some(Boolean)).map((p) => p.id),
        );
        const unseenNow = new Set(
          v.provinces
            .filter(
              (p) =>
                !p.seen.owned &&
                !p.seen.heroThere &&
                !p.seen.spied &&
                !p.seen.spiedByItsLines &&
                !p.seen.nextToSpied &&
                !p.seen.nextToOwned &&
                !p.seen.watchedHeroThere &&
                !p.seen.aProvinceEventItReadsHappenedHere &&
                !p.seen.witnessedABattle,
            )
            .map((p) => p.id),
        );
        return {
          realm: r,
          dark,
          unseenNow,
          withinItsWatchFires: new Set(v.provinces.filter((p) => p.seen.withinTheWatchFires).map((p) => p.id)),
          mayReadTreasuries: v.titles.public,
          theTitlesCardItSeesIn: (state) => {
            const t = theView(state).titles;
            return JSON.stringify({
              race: t.race,
              minor: Object.entries(t.minor ?? {}).map(([k, h]) => [k, h?.charId, h?.playerIndex]),
            });
          },
          heroesItSpiedOn: new Set(Object.keys(G.players[r]?.['_spiedHeroSkills'] ?? {}).map(Number)),
          heroesItSeesNow: now,
          heroesItKnows: known,
          provincesWhereItsReportShowsAHostsCompanies: new Set(
            v.provinces.filter((p) => p.seen.spied).map((p) => p.id),
          ),
          provincesWhereItsReportCountsAHostsCompanies: new Set(
            v.provinces.filter((p) => p.seen.owned).map((p) => p.id),
          ),
        };
      };
      const changed = new Map<string, string[]>();
      const tried = new Map<string, number>();
      const compare = (pass: Pass, at: AVariation['at'][number], tc: Context) => {
        if (tc.G.turn < FIRST_TURN) return;
        for (const r of [...tc._botPlayerIdx].sort((a, b) => a - b)) {
          const first = run(pass, tc, r);
          const sees = whatItSees(tc.G, r);
          for (const v of VARIATIONS) {
            if (!v.at.includes(at)) continue;
            const stage = v.stage;
            const before = stage ? run(pass, tc, r, (copy) => stage(copy, sees)) : first;
            // after a stage, the variation reads the view of the staged world (a hero still seen is left as he is)
            const staged = structuredClone(tc);
            const seesAfter = stage?.(staged, sees) ? whatItSees(staged.G, r) : sees;
            const again = stage
              ? run(
                  pass,
                  tc,
                  r,
                  (copy) => stage(copy, sees),
                  asItsVariationMakesIt(v, (copy) => v.apply(copy, seesAfter)),
                )
              : run(
                  pass,
                  tc,
                  r,
                  asItsVariationMakesIt(v, (copy) => v.apply(copy, sees)),
                );
            if (again == null || before == null) continue;
            tried.set(v.name, (tried.get(v.name) ?? 0) + 1);
            if (again !== before)
              changed.set(v.name, [...(changed.get(v.name) ?? []), `turn ${String(tc.G.turn)} realm ${String(r)}`]);
          }
        }
      };
      let diplomacyRanOn = -1;
      let ownCountsChecked = 0;
      const ownCountsDiffering: string[] = [];
      vi.spyOn(theDiplomacy, 'botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim').mockImplementation(
        (tc) => {
          const c = tc as unknown as Context;
          if (diplomacyRanOn !== c.G.turn) compare(diplomacy as unknown as Pass, 'diplomacy', c);
          diplomacyRanOn = c.G.turn;
          diplomacy(tc);
        },
      );
      vi.spyOn(
        thePlan,
        'botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning',
      ).mockImplementation((tc) => {
        compare(plan as unknown as Pass, 'plan', tc as unknown as Context);
        // the own counts, as this plan begins, in each computer realm's kept world and in the world it reads
        const c = tc as unknown as Context;
        for (const r of c._botPlayerIdx) {
          const view = theKeptWorld.theViewAComputerRealmPlansFrom(c.G, r);
          if (view) {
            ownCountsChecked++;
            ownCountsDiffering.push(...theOwnCountsTheViewAndThePlansWorldDisagreeOn(view, c.G, r));
          }
        }
        plan(tc);
      });
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        for (let g = 0; g < GAMES; g++) {
          const setup = generateBotSetups([], REALMS, 0).map((b) => ({
            ...b,
            gamePlayerId: 'gp' + String(b.id),
            name: b.kingdomName,
          }));
          const made = generateNewGame(setup, { cols: 14, rows: 9 }, 999, { seaPct: 30 + 10 * g }) as unknown as World;
          made['botDifficulty'] = 'hard';
          made['botDiplomacy'] = g % 2 ? 'hostile' : 'normal';
          made['turnMode'] = { mode: 'manual', time: '20:00', everyDays: 1, nextDeadlineAt: null, turnRanAt: null };
          const rows = setup.map((sp) => ({
            id: sp.gamePlayerId,
            user_id: null,
            player_index: sp.id,
            display_name: sp.name,
            orders: null,
            orders_submitted: false,
            turn_report: JSON.stringify({ isBot: true }),
          }));
          let state = JSON.stringify(made);
          for (let t = 1; t <= TURNS; t++) {
            asEachReportWasBuilt.beforeTheTurnPlays(JSON.parse(state) as State);
            theWorldAsTheLastTurnEnded = JSON.parse(state) as State;
            state = JSON.stringify(sc.play(state, rows).S2);
          }
        }
      } finally {
        warn.mockRestore();
        vi.restoreAllMocks();
      }
      const summary = VARIATIONS.map((v) => ({
        variation: v.name,
        tried: tried.get(v.name) ?? 0,
        changed: (changed.get(v.name) ?? []).length,
        first: (changed.get(v.name) ?? [])[0] ?? null,
      }));
      expect(ownCountsChecked, "the own counts were checked in each turn's plan").toBeGreaterThan(0);
      expect(
        ownCountsDiffering,
        "the own garrisons and hosts whose counts the kept world and the plan's world don't share",
      ).toEqual([]);
      const listed = (v: AVariation) => v.row != null && THE_ROWS_WHOSE_VARIATIONS_STILL_CHANGE_A_PLAN.includes(v.row);
      expect(
        summary.filter((s) => s.tried === 0).map((s) => s.variation),
        `the variations never tried (nothing out of sight to change): ${JSON.stringify(summary)}`,
      ).toEqual([]);
      expect(
        summary.filter((s, i) => s.changed > 0 && !listed(VARIATIONS[i] as AVariation)),
        "the variations that changed a bot's plan, outside the known list",
      ).toEqual([]);
      expect(
        THE_ROWS_WHOSE_VARIATIONS_STILL_CHANGE_A_PLAN.filter(
          (row) => !summary.some((s, i) => VARIATIONS[i]?.row === row && s.changed > 0),
        ),
        `the known list's rows none of whose variations changes a plan now (the row empties its entry): ${JSON.stringify(summary)}`,
      ).toEqual([]);
    },
    timeLimitForTheWork({ matrixGamesPlayed: GAMES * 4 }).timeout,
  );
});
