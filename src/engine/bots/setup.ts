import { THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS } from '../../content/kingdoms-call-data.ts';
import {
  THE_BOTS_STARTING_SKILLS_BY_ALIGNMENT,
  THE_COMPUTER_REALMS_NAMES_BY_CREED_AND_RACE,
} from '../../content/the-worlds-making-its-name-pools-sea-features-wild-beasts-fleets-skill-pools-and-the-bots-realms.ts';
import { kcRng } from '../rng.ts';
import { RACES_P, TEMPERS_P } from '../world/tables.ts';
import { ALIGNMENTS_P, alignDistP } from '../rules-on-plain-values/alignments-and-a-wandering-heros-hire-wage.ts';
import { theAlignmentsOnlyOneRealmAGameMayHold } from '../rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts';
import {
  THE_WANDERERS_NAME,
  _toRoman,
  _usedHeroEpithets,
  _usedHeroFirsts,
  _usedHeroNames,
  keepAHerosNameBack,
  nextHeroName,
} from '../names.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { BOT_ALLY_ALIGN_DIST } from './intel.ts';
import { gameMetaOf } from '../rules-on-plain-values/a-games-settings-read-from-its-row.ts';
import type { GamesRowWithSettings } from '../rules-on-plain-values/a-games-settings-read-from-its-row.ts';
import { theOneThePickFell } from '../orders/spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import { THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** A games row as its setup-phase settings are read: its `meta`, its `game_state` (JSON or parsed) and its seats. */
interface AGamesRowAsItsSetUpIsRead extends GamesRowWithSettings {
  readonly game_state?: unknown;
  readonly max_players?: number | null | undefined;
}
/** A field of a value parsed from JSON, read as JavaScript reads `value[key]`: for `null` or `undefined`, the TypeError
 *  that read throws. */
function fieldAsJavaScriptReadsIt(value: unknown, key: string): unknown {
  if (value === null || value === undefined) {
    throw new TypeError(`Cannot read properties of ${String(value)} (reading '${key}')`);
  }
  return Reflect.get(Object(value), key);
}
/** A setup's settings as they are held, else none (`x || {}`). */
function aSetUpOrNone(held: unknown): unknown {
  if (held) return held;
  return {};
}
/** A human's setup as the bots' set-up reads it: his alignment, if he has chosen one, and his realm's and his king's
 *  names, which no computer realm or king takes (R-495). */
interface AHumansSetupAsTheBotsReadIt {
  readonly alignment?: string | null | undefined;
  readonly kingdomName?: string | null | undefined;
  readonly kingName?: string | null | undefined;
}
/** A bot realm's setup, as the world's making takes it. */
interface ABotRealmsSetup {
  readonly id: number;
  readonly isBot: true;
  readonly kingName: string;
  readonly kingdomName: string;
  readonly race: string;
  readonly alignment: string;
  readonly temper: string;
  readonly skills: Readonly<Partial<Record<string, number>>>;
}

// ══ BOT PLAYERS — Phase 1: existence & identity ════
// GM-controlled bot realms. Phase 1 generates a bot's identity and persists its row; bots do NOT
// act yet (they had no orders then, so runTurn defaulted their characters to Defend; today they plan each turn and
// send it through the player portal's door). A bot is marked
// by an `isBot:true` flag INSIDE its game_players.turn_report JSON — no Supabase column is required
// (an unknown insert column would be rejected). Bot rows have user_id === null.
// A game's slot as the turn hands it (any value: a bot's has no user, and its report says so).
export function isBotRow(p: unknown): boolean {
  if (!p || fieldAsJavaScriptReadsIt(p, 'user_id')) return false;
  // Disk-IO (2026-09-25): the game list and the auto-turn watcher now fetch slots WITHOUT
  // turn_report (it is the biggest column in the table). On such a row the only rows with no
  // user_id are bots — commitTurn0 deletes every user_id-null row before it inserts the bots, and
  // a human's row always carries a user_id — so a missing turn_report field reads as a bot.
  const report = fieldAsJavaScriptReadsIt(p, 'turn_report');
  if (report === undefined) return true;
  try {
    const r: unknown = typeof report === 'string' ? JSON.parse(report) : report;
    if (r && fieldAsJavaScriptReadsIt(r, 'isBot') === true) return true;
  } catch {
    // a report that isn't JSON reads as a human's
  }
  return false;
}
// Read {botCount, allBot} from a game's setup-phase config (stored in game_state at creation).
export function botConfigFor(game: AGamesRowAsItsSetUpIsRead) {
  let cfg: unknown = gameMetaOf(game) ?? {};
  if (!fieldAsJavaScriptReadsIt(cfg, 'v')) {
    try {
      cfg = typeof game.game_state === 'string' ? JSON.parse(game.game_state) : aSetUpOrNone(game.game_state);
    } catch {
      // a setup that isn't JSON keeps the settings read so far
    }
  }
  const maxP = (game.max_players ?? 0) || 0;
  const allBot = fieldAsJavaScriptReadsIt(cfg, 'allBot') === true;
  const botCount = allBot
    ? maxP
    : Math.max(0, Math.min(parseInt(String(fieldAsJavaScriptReadsIt(cfg, 'botCount'))) || 0, maxP));
  return { botCount, allBot };
}
// Read {private, invited[]} from a game's setup-phase game_state. Games with no `visibility` key
// (all pre-existing games, and every game once it goes active) read as Public with no invite list.
export function gameVisibility(game: AGamesRowAsItsSetUpIsRead) {
  let cfg: unknown = gameMetaOf(game) ?? {};
  if (!fieldAsJavaScriptReadsIt(cfg, 'v')) {
    try {
      cfg = typeof game.game_state === 'string' ? JSON.parse(game.game_state) : aSetUpOrNone(game.game_state);
    } catch {
      // a setup that isn't JSON keeps the settings read so far
    }
  }
  const isPrivate = fieldAsJavaScriptReadsIt(cfg, 'visibility') === 'private';
  const invited = fieldAsJavaScriptReadsIt(cfg, 'invited');
  return { private: isPrivate, invited: isPrivate && Array.isArray(invited) ? invited : [] };
}
// Alignment → four starting skill points (content's row says how they are chosen).
export const BOT_SKILL_BUILD = THE_BOTS_STARTING_SKILLS_BY_ALIGNMENT;
// Divine & Undead are one-per-game — the human join rule's rows (player portal UNIQUE_ALIGNS_CHECK).
export const BOT_UNIQUE_ALIGNS = theAlignmentsOnlyOneRealmAGameMayHold();
// A computer realm's name, by its creed and race (R-494: content's table).
export const BOT_KINGDOM_NAMES = THE_COMPUTER_REALMS_NAMES_BY_CREED_AND_RACE;
/** The realms' names a game holds already, as a name is compared (its case and its spaces at either end aside): the
 *  players' realms' (R-495) and the computer realms' named so far. generateBotSetups empties it first. */
export const _usedBotKingdomNames = new Set<string>();
/** A realm's name as it is compared with another: its case and its spaces at either end aside. */
function aRealmsNameAsItIsCompared(name: string) {
  return name.trim().toLowerCase();
}
/** A computer realm's name, from its creed's and race's list (R-494): one die picks among the names no realm holds yet;
 *  with none left, it picks one of the list and adds the first numeral free ("The Black Maw Horde II"). A creed or a
 *  race the table doesn't hold reads as a realm of none's. */
export function botKingdomName(alignment: string, race: string) {
  // the table read by any creed's name, then a creed's lists by any race's
  const namesOf: Readonly<Partial<Record<string, (typeof BOT_KINGDOM_NAMES)[keyof typeof BOT_KINGDOM_NAMES]>>> =
    BOT_KINGDOM_NAMES;
  const ofTheCreed = namesOf[alignment] ?? BOT_KINGDOM_NAMES[THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS];
  const ofARace: Readonly<Partial<Record<string, readonly string[]>>> = ofTheCreed;
  const pool = ofARace[race] ?? ofTheCreed[THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS];
  const free = pool.filter((nm) => !_usedBotKingdomNames.has(aRealmsNameAsItIsCompared(nm)));
  let nm: string;
  if (free.length) nm = theOneThePickFell(free[Math.floor(kcRng() * free.length)]);
  else {
    const base = theOneThePickFell(pool[Math.floor(kcRng() * pool.length)]);
    let n = 2;
    do {
      nm = `${base} ${_toRoman(n)}`;
      n++;
    } while (_usedBotKingdomNames.has(aRealmsNameAsItIsCompared(nm)));
  }
  _usedBotKingdomNames.add(aRealmsNameAsItIsCompared(nm));
  return nm;
}
// Pick a bot alignment: spread across the field, never duplicate a unique alignment already taken.
export function pickBotAlignment(takenCounts: Readonly<Partial<Record<string, number>>>) {
  const used = new Set(Object.keys(takenCounts).filter((a) => Number(takenCounts[a]) > 0));
  const legal = ALIGNMENTS_P.filter((a) => !(BOT_UNIQUE_ALIGNS.includes(a) && used.has(a)));
  const unused = legal.filter((a) => !used.has(a));
  const pool = unused.length ? unused : legal.filter((a) => !BOT_UNIQUE_ALIGNS.includes(a));
  const safePool = pool.length ? pool : [THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS];
  let bestN = Infinity;
  safePool.forEach((a) => {
    const n = takenCounts[a] ?? 0;
    if (n < bestN) bestN = n;
  });
  const ties = safePool.filter((a) => (takenCounts[a] ?? 0) === bestN);
  return theOneThePickFell(ties[Math.floor(kcRng() * ties.length)]);
}
// ── THE ALIGNMENTS BESIDE PLAYERS: EVEN ACROSS ALL THE REALMS (R-516) ────
// With players in the game the computer realms' alignments are dealt one seat at a time, by three rules in order:
//
// 1. The alignments only one realm a game may hold go together. If a realm holds some of them and others are free,
//    the seat takes a free one (a player's lone realm of one is met by a computer realm of the other, even with one
//    computer realm). If none is held, a seat may take one only while enough seats are left for all of them: the
//    computer realms hold them all or none.
// 2. Even across all the realms, the players' counted: of the alignments the seat may take, only those the fewest
//    realms hold.
// 3. Among those, each player's shorter column first. A computer realm within BOT_ALLY_ALIGN_DIST steps of a
//    player's creed offers him a Treat every turn (a future ally); one farther off weighs war and peace by
//    botWarAssess (src/engine/bots/war.ts). A candidate is charged, for each player, the column it would join:
//
//    cost = Σ_players ( candidate is that player's friend ? friendsSoFar[h] : foesSoFar[h] )
//
//    The least cost wins, and one die settles what is still tied.
//
// `slotsLeft` is the number of computer realms still to be dealt, this one counted. `humanAligns` empty (an
// all-bot game) → pickBotAlignment, whose dice stay as they were.
export function pickBotAlignmentBalanced(
  takenCounts: Readonly<Partial<Record<string, number>>>,
  humanAligns: readonly string[] | null | undefined,
  friends: readonly number[],
  foes: readonly number[],
  slotsLeft: number,
) {
  if (!humanAligns?.length) return pickBotAlignment(takenCounts);
  const heldBy = (a: string) => takenCounts[a] ?? 0;
  const isOneAGame = (a: string) => BOT_UNIQUE_ALIGNS.includes(a);
  const oneAGame = ALIGNMENTS_P.filter(isOneAGame);
  const free = oneAGame.filter((a) => heldBy(a) === 0);
  const someAreHeld = free.length < oneAGame.length;
  const legal =
    someAreHeld && free.length
      ? free
      : ALIGNMENTS_P.filter((a) => !isOneAGame(a) || (!someAreHeld && slotsLeft >= oneAGame.length));
  const pool = legal.length ? legal : [THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS];
  const fewest = Math.min(...pool.map(heldBy));
  let best: { readonly cost: number; readonly ties: string[] } | null = null;
  for (const a of pool.filter((b) => heldBy(b) === fewest)) {
    let cost = 0;
    humanAligns.forEach((ha, h) => {
      const friendly = alignDistP(a, ha) <= BOT_ALLY_ALIGN_DIST();
      cost += friendly ? (friends[h] ?? 0) : (foes[h] ?? 0);
    });
    if (!best || cost < best.cost) best = { cost, ties: [a] };
    else if (cost === best.cost) best.ties.push(a);
  }
  if (best === null) throw new TypeError("Cannot read properties of null (reading 'ties')"); // the pool holds one
  return theOneThePickFell(best.ties[Math.floor(kcRng() * best.ties.length)]);
}
// Generate `count` bot setup objects, given the ids startIndex..startIndex+count-1 (the GM page's Turn 0 then seats
// them in the lowest free seats: src/ui/gm/turn-zero.ts). humanSetups are counted with the bots, so the alignments are
// even across all the realms (R-516, above); their realms' names and their kings' names are kept back (R-495). The
// names given before are forgotten first, so the same dice and the same players give the same names whatever was
// drawn up before.
export function generateBotSetups(
  humanSetups: readonly AHumansSetupAsTheBotsReadIt[] | null | undefined,
  count: number,
  startIndex: number,
): ABotRealmsSetup[] {
  const takenCounts: Partial<Record<string, number>> = {};
  (humanSetups ?? []).forEach((s) => {
    if (s.alignment) takenCounts[s.alignment] = (takenCounts[s.alignment] ?? 0) + 1;
  });
  const humanAligns = (humanSetups ?? [])
    .map((s) => asItsGuardReadsIt(s)?.alignment)
    .filter((a): a is string => Boolean(a));
  const friends = humanAligns.map(() => 0),
    foes = humanAligns.map(() => 0);
  const bots: ABotRealmsSetup[] = [];
  // The names given before are forgotten (another game drawn up in this sitting), as the world's making forgets them
  // (S0). Then the wanderer's name is kept back, as S0 keeps it, so no computer king takes his first name or his
  // epithet; and each player's realm's name and king's name, so no computer realm or king takes them (R-495).
  _usedBotKingdomNames.clear();
  _usedHeroNames.clear();
  _usedHeroFirsts.clear();
  _usedHeroEpithets.clear();
  keepAHerosNameBack(THE_WANDERERS_NAME);
  (humanSetups ?? []).forEach((s) => {
    if (s.kingdomName) _usedBotKingdomNames.add(aRealmsNameAsItIsCompared(s.kingdomName));
    if (s.kingName) keepAHerosNameBack(s.kingName);
  });
  for (let i = 0; i < count; i++) {
    const alignment = pickBotAlignmentBalanced(takenCounts, humanAligns, friends, foes, count - i);
    humanAligns.forEach((ha, h) => {
      if (alignDistP(alignment, ha) <= BOT_ALLY_ALIGN_DIST()) friends[h] = Number(friends[h]) + 1;
      else foes[h] = Number(foes[h]) + 1;
    });
    takenCounts[alignment] = (takenCounts[alignment] ?? 0) + 1;
    const race = theOneThePickFell(RACES_P[Math.floor(kcRng() * RACES_P.length)]);
    const temper = theOneThePickFell(TEMPERS_P[Math.floor(kcRng() * TEMPERS_P.length)]);
    // the builds read by any alignment's name
    const buildOf: Readonly<Partial<Record<string, Readonly<Partial<Record<string, number>>>>>> = BOT_SKILL_BUILD;
    const skills = { ...(buildOf[alignment] ?? BOT_SKILL_BUILD[THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS]) };
    bots.push({
      id: startIndex + i,
      isBot: true,
      kingName: nextHeroName(alignment),
      kingdomName: botKingdomName(alignment, race),
      race,
      alignment,
      temper,
      skills,
    });
  }
  return bots;
}
