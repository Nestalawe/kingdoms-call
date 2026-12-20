import {
  theHitPointsTheGiftsOfHisRealmsRaceGiveAHero,
  theNameOfTheGiftSetAsideThatWouldSetAHerosHitPoints,
} from '../rules/the-registry-of-the-race-gifts.ts';
import { KC_GRAND_DESIGNS, MONSTERS_P } from '../../content/kingdoms-call-data.ts';
import { kcRng } from '../rng.ts';
import {
  dedupeItemsByName,
  theLevelAHerosSkillCountsAt,
  theTrainedLevelOfAHerosSkillThatCounts,
} from '../rules-on-plain-values/the-level-a-heros-skill-counts-at-and-his-items-each-name-once.ts';
import { activeItems } from '../items/equipment.ts';
import { theLevelsARealmsAlignmentRaisesAHerosSkillBy } from '../rules/the-registry-of-alignment-abilities.ts';
import { theVowAHeroHolds } from '../rules-on-plain-values/the-vow-a-hero-holds-and-the-vows-still-free-among-his-realms-heroes.ts';
import { theAlignmentARealmReadsAs } from '../rules-on-plain-values/the-alignment-a-realm-reads-as-its-own-or-the-one-a-realm-of-none-reads-as.ts';
import {
  theTrainedLevelAHeroCounts,
  type AHeroAsTheKingsArmReadsHim,
} from '../rules-on-plain-values/the-kings-arm-the-trained-level-a-hero-counts-while-it-is-lent.ts';
import { theCompanionsOfAHero } from '../rules-on-plain-values/a-heros-companions-the-other-living-heroes-of-his-realm-and-its-allies-in-his-province.ts';
import type { AHeroAsHisItemsAreRead, AnItemAsTheSlotsReadIt } from '../items/equipment.ts';
import { DISC_BY_ID, discMaxHpFor, discMaxHpPartsFor } from '../discoveries.ts';
import {
  theAuraAHerosItemsSpread,
  theMaximumHpAHerosItemsAdd,
  whatEachOfAHerosItemsAddsToHisMaximumHp,
} from '../rules/the-registry-of-magic-item-effects.ts';
import type {
  TheAuraAnItemSpreads,
  TheSituationAHerosSkillIsReadIn,
} from '../rules/the-registry-of-content-effects.ts';

// Its types (plan P1-10b10): each parameter typed as wide as the body's guards (plan P1-10's Decision 2), so each guard
// stays. A table read by any name is read through a typed local inside its function.
/** One source of a skill's bonus, as the portals colour it. */
export interface ASourceOfASkillsBonus {
  readonly label: string;
  readonly delta: number;
  readonly kind: 'item' | 'curse' | 'aura' | 'alignment';
}
/** A skill's level and what makes it up (skillBonusBreakdown's result, which the portal and the prose read): its
 *  total and bonus are there for a hero, not for none. */
export interface ASkillsLevelAndItsSources {
  base: number;
  items: number;
  aura: number;
  curse: number;
  /** The levels the rules of his realm's alignment add (B-09b: R-260, R-261). */
  rules: number;
  readonly sources: ASourceOfASkillsBonus[];
  total?: number;
  bonus?: number;
}
/** A hero as his skill's level is read: his skills and curses, where he stands and whose he is, and his items. His id
 *  is only compared with an aura's bearer's: a fight's copy of a Hunting Rumours hero holds it as words, and a fighter
 *  may hold none (effStat's callers, plan P1-10b18). */
interface AHeroAsHisSkillIsRead extends AHeroAsHisItemsAreRead<AnItemAsTheSlotsReadIt>, AHeroAsTheKingsArmReadsHim {
  readonly skills?: Readonly<Partial<Record<string, number>>> | null | undefined;
  readonly _curses?: Readonly<Partial<Record<string, number>>> | null | undefined;
  readonly location?: number | null | undefined;
  readonly player?: number | null | undefined;
  readonly alive?: boolean | undefined;
  readonly id?: number | string | null | undefined;
  readonly name?: string | undefined;
  /** The vow he swore (B-09b, Swear a Vow), as the save holds it: none for no vow. */
  readonly vow?: string | null | undefined;
}
/** A realm as the max-HP helpers read it: as the discoveries read it (its race among them). */
type ARealmAsTheMaxHpReadsIt = NonNullable<Parameters<typeof discMaxHpFor>[0]>;
/** The realms the max-HP helpers are given, or none. */
type TheRealmsAsTheMaxHpReadsThem = readonly (ARealmAsTheMaxHpReadsIt | null | undefined)[] | null | undefined;
/** A hero as his hit points are read and written: as the discoveries read him, his race and realm, his items, his
 *  earned pool, his maximum and current HP. */
interface AHeroAsHisHitPointsAreRead
  extends AHeroAsHisItemsAreRead<AnItemAsTheSlotsReadIt>, NonNullable<Parameters<typeof discMaxHpFor>[1]> {
  readonly player?: number | null | undefined;
  readonly id?: number | undefined;
  readonly name?: string | undefined;
  alive?: boolean | undefined;
  hpEarned?: number | null | undefined;
  maxHp?: number | null | undefined;
  hp?: number | null | undefined;
}
/** A held discovery as the retirement reads and refreshes it: its id, or the row it holds. */
interface ADiscoveryAsItIsHeld {
  readonly id: string;
  name?: string | undefined;
  category?: string | undefined;
  desc?: string | undefined;
}
/** A realm as the retirement reads it: its discoveries, tested with `Array.isArray` and written back, and the name of
 *  the Wonder it raised, if any. */
interface ARealmAsTheRetirementReadsIt {
  discoveries?: (string | ADiscoveryAsItIsHeld | null | undefined)[] | null | undefined;
  readonly gdName?: string | null | undefined;
}
/** The Wonders' words by their names (KC_GRAND_DESIGNS's rows). */
const THE_WONDERS_WORDS_BY_NAME: ReadonlyMap<string, string> = new Map(
  Object.values(KC_GRAND_DESIGNS).map((w) => [w.name, w.desc]),
);
/** A guardian of the table as the guardians' pass reads it: a row may lack its specials, perks or weakness. */
interface AGuardiansRow {
  readonly name: string;
  readonly hp: number;
  readonly melee: number;
  readonly archery: number;
  readonly spells?: unknown;
  readonly passives?: unknown;
  readonly weak?: unknown;
}
/** A lair's guardian as the guardians' pass rewrites it from the table. */
interface AGuardianAsThePassRewritesIt {
  readonly name: string;
  hp?: number | undefined;
  melee?: number | undefined;
  archery?: number | undefined;
  _hpFull?: unknown;
  spells?: unknown;
  passive?: unknown;
  passives?: unknown;
  weak?: unknown;
}
/** A province as the guardians' pass reads it: its features (a gap among them, or none), each with its guardian. */
interface AProvinceAsTheGuardiansPassReadsIt {
  readonly features?:
    | readonly (
        | {
            readonly cleared?: boolean | undefined;
            readonly monster?: AGuardianAsThePassRewritesIt | null | undefined;
          }
        | null
        | undefined
      )[]
    | null
    | undefined;
}
/** The state as the guardians' pass reads and marks it. */
interface TheStateAsTheGuardiansPassReadsIt {
  readonly world?:
    { readonly provinces?: readonly AProvinceAsTheGuardiansPassReadsIt[] | null | undefined } | null | undefined;
  _guardiansV2?: boolean | undefined;
  _guardiansVer?: number | undefined;
}
/** A hero carried over to the earned-HP pool, as the max-HP pass notes him for the GM. */
interface AHeroCarriedOverAsTheMaxHpPassNotesHim {
  readonly charId: number | undefined;
  readonly player: number;
  readonly old: number;
  readonly nu: number | null | undefined;
}
/** A hero whose maximum HP fell when his realm's gift was set aside (R-431), as the max-HP pass notes him for his
 *  realm: by how much, his maximum now, and the gift's name. */
interface AHeroWhoseMaximumAGiftSetAsideCutAsTheMaxHpPassNotesHim {
  readonly charId: number | undefined;
  readonly player: number;
  readonly by: number;
  readonly nu: number | null | undefined;
  readonly theGift: string;
}
/** The state as the max-HP pass reads and marks it. */
interface TheStateAsTheMaxHpPassReadsIt extends TheStateAsTheGuardiansPassReadsIt {
  readonly players?: TheRealmsAsTheMaxHpReadsThem;
  readonly characters?: readonly (AHeroAsHisHitPointsAreRead | null | undefined)[] | null | undefined;
  _maxHpV2?: boolean | undefined;
  _maxHpV3?: boolean | undefined;
  _maxHpMigration?: AHeroCarriedOverAsTheMaxHpPassNotesHim[] | undefined;
  _maxHpAGiftSetAsideCut?: AHeroWhoseMaximumAGiftSetAsideCutAsTheMaxHpPassNotesHim[] | undefined;
}

// ── EFFECTIVE SKILL ────
// Every bonus that changes what a character's skill IS: equipped items, the Crown of Command aura
// (+1 to all skills while the bearer — or a co-located ally of the same realm — carries it), and the
// Curse spell's temporary reduction. Capped 0..5, as skills always are for effect purposes.
// runTurn's effStat() delegates here, and the player report renders from the SAME function, so what a
// player is shown can never drift from what the engine actually uses. `chars` is the character list
// to search for an aura bearer (runTurn passes G.characters, the report passes
// gameState.characters). The level it counts at, and his items each name once, are rules on plain values (plan
// P1-11e32). `theAlignmentOfHisRealm` is the alignment of the realm he serves (R-260: theAlignmentOfTheRealmAHeroServes;
// none for a hero of no realm): the levels its rules add count as an item's bonus does (B-09b, R-261), and a rule that
// raises it only in one situation (a vow's lair, its personal combat) counts where `theSituation` names it ('any': the
// report, and every reader that names none). In a battle, the rules are handed the trained levels of his companions
// (R-268: theCompanionsOfAHero, among `chars`, his realm's allies read from `theRelations`, a save's relations; none:
// his own realm's heroes alone), which Fellowship of the Table counts (B-09c1, R-267). They are handed the barrows his
// realm holds (B-09h, R-335: theBarrowsARealmHolds, from the world or the realm's view; 0 where a reader hands none).
export function skillBonusBreakdown(
  c: AHeroAsHisSkillIsRead | null | undefined,
  stat: string,
  chars: (AHeroAsHisSkillIsRead | null | undefined)[] | null | undefined,
  theAlignmentOfHisRealm: string | null | undefined,
  theSituation: TheSituationAHerosSkillIsReadIn = 'any',
  theRelations: Readonly<Partial<Record<string, string>>> | null | undefined = null,
  hisCompanionsCount = true,
  theBarrowsHisRealmHolds = 0,
) {
  // his trained level, as the King's Arm leaves it (B-09c1, R-473: his own and the king's in a skill lent him, or 0 in one he lent)
  const out: ASkillsLevelAndItsSources = {
    base: c ? theTrainedLevelAHeroCounts(c, stat) : 0,
    items: 0,
    aura: 0,
    curse: 0,
    rules: 0,
    sources: [],
  };
  if (!c) return out;
  // every source carries a `kind` so the portals can colour-code where a bonus comes from (item /
  // aura / title / perk / discovery / curse) instead of running them all together into one
  // anonymous "+3".
  dedupeItemsByName(activeItems(c)).forEach((it) => {
    if (it.effect?.stat === stat && it.effect.bonus) {
      out.items += it.effect.bonus;
      out.sources.push({ label: it.name || 'an item', delta: it.effect.bonus, kind: 'item' });
    }
  });
  // the curses read by any skill's name
  const curses: Readonly<Partial<Record<string, number>>> = c._curses ?? {};
  const _cur = Number(curses[stat]) || 0;
  if (_cur) {
    out.curse = -_cur;
    out.sources.push({ label: 'Curse', delta: -_cur, kind: 'curse' });
  }
  if (c.location != null && Array.isArray(chars)) {
    // the first hero of his realm in his province whose items spread an aura (the items' registry, plan P1-19p)
    let bearer: AHeroAsHisSkillIsRead | null = null;
    let theAura: TheAuraAnItemSpreads | null = null;
    for (const o of chars) {
      if (!(o?.alive && o.player === c.player && o.location === c.location)) continue;
      theAura = theAuraAHerosItemsSpread(activeItems(o));
      if (theAura) {
        bearer = o;
        break;
      }
    }
    if (bearer && theAura) {
      out.aura = theAura.theLevelsItAddsToEverySkill;
      out.sources.push({
        label: bearer.id === c.id ? theAura.itsName : `${theAura.itsName} (${String(bearer.name)})`,
        delta: theAura.theLevelsItAddsToEverySkill,
        kind: 'aura',
      });
    }
  }
  // the levels the rules of his realm's alignment add (the alignment abilities' registry, B-09b): never his trained level.
  // A hero who serves no realm (a wanderer, a neutral guard) has none (R-260), though a realm of no creed reads as Neutral
  out.rules =
    c.player == null
      ? 0
      : theLevelsARealmsAlignmentRaisesAHerosSkillBy(theAlignmentOfHisRealm, {
          theSkill: stat,
          theTrainedLevel: out.base,
          theSituation,
          theVowHeHolds: theVowAHeroHolds(c),
          theTrainedLevelsOfHisCompanions:
            hisCompanionsCount && theSituation === 'in a battle'
              ? theCompanionsOfAHero(c, chars, theRelations).map((o) => theTrainedLevelAHeroCounts(o, stat))
              : [],
          // each companion's skill as it counts anywhere ('any' asks no companion again, so no loop); his realm's rules read by
          // the alignment handed here when he serves the same realm, else by none: the realms' alignments aren't handed in,
          // and no realm's rule raises Melee anywhere today (B-09c1 item 4)
          theEffectiveLevelsOfHisCompanions:
            hisCompanionsCount && theSituation === "against a lair's guardians"
              ? theCompanionsOfAHero(c, chars, theRelations).map(
                  (o) =>
                    skillBonusBreakdown(
                      o,
                      stat,
                      chars,
                      o.player === c.player ? theAlignmentOfHisRealm : undefined,
                      'any',
                    ).total ?? 0,
                )
              : [],
          theBarrowsHisRealmHolds,
        });
  if (out.rules)
    out.sources.push({
      label: `${theAlignmentARealmReadsAs(theAlignmentOfHisRealm)} alignment`,
      delta: out.rules,
      kind: 'alignment',
    });
  const _trained = theTrainedLevelOfAHerosSkillThatCounts(stat, out.base);
  out.total = theLevelAHerosSkillCountsAt(stat, out.base, out.items, out.aura, out.curse, out.rules);
  out.bonus = out.total - _trained; // what the extras are actually WORTH
  return out;
}
export function effSkillOf(
  c: AHeroAsHisSkillIsRead | null | undefined,
  stat: string,
  chars: (AHeroAsHisSkillIsRead | null | undefined)[] | null | undefined,
  theAlignmentOfHisRealm: string | null | undefined,
  theSituation: TheSituationAHerosSkillIsReadIn = 'any',
  theRelations: Readonly<Partial<Record<string, string>>> | null | undefined = null,
  theBarrowsHisRealmHolds = 0,
) {
  return skillBonusBreakdown(
    c,
    stat,
    chars,
    theAlignmentOfHisRealm,
    theSituation,
    theRelations,
    true,
    theBarrowsHisRealmHolds,
  ).total;
}
/** The levels a hero's companions add to his skill in a situation (B-09c1: Fellowship of the Table, R-268): his skill
 *  as it counts there, less as it would count with no companion beside him (his realm's rules handed none). */
export function theLevelsAHerosCompanionsAddToHisSkill(
  c: AHeroAsHisSkillIsRead | null | undefined,
  stat: string,
  chars: (AHeroAsHisSkillIsRead | null | undefined)[] | null | undefined,
  theAlignmentOfHisRealm: string | null | undefined,
  theSituation: TheSituationAHerosSkillIsReadIn,
  theRelations: Readonly<Partial<Record<string, string>>> | null | undefined,
): number {
  return (
    (skillBonusBreakdown(c, stat, chars, theAlignmentOfHisRealm, theSituation, theRelations).total ?? 0) -
    (skillBonusBreakdown(c, stat, chars, theAlignmentOfHisRealm, theSituation, theRelations, false).total ?? 0)
  );
}
/** A realm as the alignment of the realm a hero serves is read: its alignment. */
interface ARealmAsItsAlignmentIsRead {
  readonly alignment?: string | null | undefined;
}
/** The alignment of the realm a hero serves (R-260: a Good hero is every hero serving a Good realm, whatever his own
 *  creed), as the realms hold it, or none for a hero of no realm. */
export function theAlignmentOfTheRealmAHeroServes(
  realms: readonly (ARealmAsItsAlignmentIsRead | null | undefined)[] | null | undefined,
  c: { readonly player?: number | null | undefined } | null | undefined,
): string | null | undefined {
  return c?.player == null ? undefined : realms?.[c.player]?.alignment;
}

// ── MAXIMUM HP ── a character's maximum HP is an earned pool again.
// max HP = start (15; 18 for an Orcish character of an Orcish realm) + hpEarned + item bonuses + ro08.
// hpEarned grows ONLY through personal combat — see rollHpGain. 2026-10-09 (Toby item 16): every roll
// GAINS; the roll only sets how much: 1–3 while the earned base is under 40, 1–2 from 40, 1 from 50
// (+5 on each shoulder for the Orcish edge). The old shrinking chance of any gain at all is gone.
// A winner adds +1 (awardHpRoll). Skills no longer drive HP.
// The Orcish edge (18 at the start, each band 5 higher) is Iron constitution's row of the race gifts (B-06af).
export const HPGAIN_START = 15,
  HPGAIN_MIGRATE_CLAMP = 60;
export const HPGAIN_S1 = 40,
  HPGAIN_S2 = 50;
// The realms the max-HP helpers fall back on when they are given none: a field of one state object, not a top-level
// `let` (plan P1-09b), so that once the engine is modules (P1-09d) the files that set it change a field, never another
// file's binding. P1-10 passes the realms in and removes it.
export const maxHpPlayers: { players: TheRealmsAsTheMaxHpReadsThem } = { players: null }; // set by runTurn / generateNewGame so module-level callers can see the realm races
/** The hit points the gifts of his realm's race give a hero (Iron constitution's), or nothing. */
function theHitPointsHisRealmsRaceGivesAHero(
  ch: AHeroAsHisHitPointsAreRead | null | undefined,
  players: TheRealmsAsTheMaxHpReadsThem,
) {
  const pl = players ?? maxHpPlayers.players ?? [];
  return ch?.player != null
    ? theHitPointsTheGiftsOfHisRealmsRaceGiveAHero(pl[ch.player]?.race, { theHerosRace: ch.race })
    : null;
}
export function maxHpIsOrc(ch: AHeroAsHisHitPointsAreRead | null | undefined, players: TheRealmsAsTheMaxHpReadsThem) {
  return theHitPointsHisRealmsRaceGivesAHero(ch, players) !== null;
}
export function hpStartOf(ch: AHeroAsHisHitPointsAreRead | null | undefined, players: TheRealmsAsTheMaxHpReadsThem) {
  return theHitPointsHisRealmsRaceGivesAHero(ch, players)?.theHitPointsAtTheStart ?? HPGAIN_START;
}
// The earned base: start + pool, before any item/discovery bonus. This is what the gain curve
// reads.
export function hpEarnedBase(ch: AHeroAsHisHitPointsAreRead | null | undefined, players: TheRealmsAsTheMaxHpReadsThem) {
  return hpStartOf(ch, players) + Math.max(0, Math.round(Number(ch?.hpEarned) || 0));
}
export function itemMaxHpBonus(ch: AHeroAsHisItemsAreRead<AnItemAsTheSlotsReadIt> | null | undefined) {
  return theMaximumHpAHerosItemsAdd(activeItems(ch)); // the items' registry (plan P1-19p)
}
export function computeMaxHp(ch: AHeroAsHisHitPointsAreRead | null | undefined, players: TheRealmsAsTheMaxHpReadsThem) {
  if (!ch) return HPGAIN_START;
  // realm-wide `maxHp` discoveries (ro08 Thick Hides) add a flat amount on top.
  const _plHp = ch.player != null ? (players ?? maxHpPlayers.players ?? [])[ch.player] : null;
  const _discHp = _plHp ? discMaxHpFor(_plHp, ch) : 0;
  return hpEarnedBase(ch, players) + itemMaxHpBonus(ch) + _discHp;
}
/** What a hero's maximum HP has beyond what he earned: a discovery of his realm's, or an item he holds (R-249: the line
 *  telling his maximum changing names it). */
export interface ACauseOfAHerosMaximumHp {
  kind: 'discovery' | 'item';
  name: string;
}
/** A hero's maximum HP in its parts, as computeMaxHp adds them: what he earned (his race's start and his pool), and
 *  what each discovery and item adds, by `discovery:<id>` and `item:<name>`. */
export interface AHerosMaximumHpInItsParts {
  earned: number;
  added: Map<string, { cause: ACauseOfAHerosMaximumHp; hp: number }>;
}
/** A hero's maximum HP in its parts (their sum is computeMaxHp's): the discoveries first, then the items. */
export function theMaximumHpInItsParts(
  ch: AHeroAsHisHitPointsAreRead,
  players: TheRealmsAsTheMaxHpReadsThem,
): AHerosMaximumHpInItsParts {
  const added = new Map<string, { cause: ACauseOfAHerosMaximumHp; hp: number }>();
  const add = (key: string, cause: ACauseOfAHerosMaximumHp, hp: number) => {
    added.set(key, { cause, hp: (added.get(key)?.hp ?? 0) + hp });
  };
  const pl = ch.player != null ? (players ?? maxHpPlayers.players ?? [])[ch.player] : null;
  for (const d of discMaxHpPartsFor(pl, ch)) add('discovery:' + d.id, { kind: 'discovery', name: d.name }, d.hp);
  for (const it of whatEachOfAHerosItemsAddsToHisMaximumHp(activeItems(ch)))
    add('item:' + it.theItem, { kind: 'item', name: it.theItem }, it.theHp);
  return { earned: hpEarnedBase(ch, players), added };
}
/** What changed between two readings of a hero's maximum HP in its parts, beyond what he earned: how far the
 *  discoveries and items moved it, those that add more now (gained) and those that add less (lost), in the order the
 *  later reading holds them, then the earlier. */
export function whatTheDiscoveriesAndItemsChanged(
  before: AHerosMaximumHpInItsParts,
  after: AHerosMaximumHpInItsParts,
): { by: number; gained: ACauseOfAHerosMaximumHp[]; lost: ACauseOfAHerosMaximumHp[] } {
  let by = 0;
  const gained: ACauseOfAHerosMaximumHp[] = [];
  const lost: ACauseOfAHerosMaximumHp[] = [];
  const seen = new Set<string>();
  for (const [key, part] of [...after.added, ...before.added]) {
    if (seen.has(key)) continue;
    seen.add(key);
    const d = (after.added.get(key)?.hp ?? 0) - (before.added.get(key)?.hp ?? 0);
    if (d === 0) continue;
    by += d;
    (d > 0 ? gained : lost).push(part.cause);
  }
  return { by, gained, lost };
}
// The gain curve. Returns {lo, hi}: how much the NEXT roll gains, given the current earned base.
export function hpGainBand(ch: AHeroAsHisHitPointsAreRead | null | undefined, players: TheRealmsAsTheMaxHpReadsThem) {
  const base = hpEarnedBase(ch, players),
    sh = theHitPointsHisRealmsRaceGivesAHero(ch, players)?.theShiftOfTheHardeningsBands ?? 0;
  if (base < HPGAIN_S1 + sh) return { lo: 1, hi: 3 };
  if (base < HPGAIN_S2 + sh) return { lo: 1, hi: 2 };
  return { lo: 1, hi: 1 };
}
// Roll a maximum-HP gain for a REAL character and apply it (the rise heals into the new headroom).
// Every roll gains (item 16); the roll is only the amount. Returns {gain, maxHp}. `why` is only used
// for the note.
export function rollHpGain(
  ch: AHeroAsHisHitPointsAreRead | null | undefined,
  players: TheRealmsAsTheMaxHpReadsThem,
  why: string | null | undefined,
) {
  if (!ch || ch.alive === false) return { gain: 0, maxHp: ch ? ch.maxHp : 0 };
  const band = hpGainBand(ch, players);
  const gain = Math.floor(kcRng() * (band.hi - band.lo + 1)) + band.lo;
  ch.hpEarned = Math.max(0, Math.round(Number(ch.hpEarned) || 0)) + gain;
  syncMaxHp(ch, players);
  return { gain, maxHp: ch.maxHp, why: why ?? '' };
}
// Bring ch.maxHp in line with the formula. A rise heals current HP by the rise (new headroom is
// filled); a fall clamps current HP to the new maximum (never below 1 for a living character).
// Returns the change (0 when nothing moved).
export function syncMaxHp(ch: AHeroAsHisHitPointsAreRead | null | undefined, players: TheRealmsAsTheMaxHpReadsThem) {
  if (!ch) return 0;
  const nu = computeMaxHp(ch, players),
    old = ch.maxHp ?? nu;
  if (nu === old) {
    ch.maxHp ??= nu;
    return 0;
  }
  ch.maxHp = nu;
  if (ch.hp != null) {
    if (nu > old) ch.hp = Math.min(nu, ch.hp + (nu - old));
    else ch.hp = Math.max(ch.alive === false ? 0 : Math.min(1, ch.hp), Math.min(ch.hp, nu));
  }
  return nu - old;
}
// Retired Sage discoveries (never recycle an id — add to this set, never remove from it).
// sd34 'Mounted Couriers' retired 2026-09-21: it never fired (no pre-order reaches the hire phase's own slot).
// ag05 'Muster Rolls' retired in B-09b (R-263): Call to Arms, the order it raised, is no more.
// ad03 'Holy Sites' retired in B-09d (R-288): Consecrate has no limit for it to raise.
export const RETIRED_DISCOVERY_IDS = new Set(['sd34', 'ag05', 'ad03']);
export function retireDiscoveries(
  gs:
    | {
        readonly players?: readonly (ARealmAsTheRetirementReadsIt | null | undefined)[] | null | undefined;
        _retiredDiscoveries?: number | undefined;
      }
    | null
    | undefined,
) {
  let n = 0;
  // the retired ids read by any held discovery's id, or by none (in none of them)
  const retired: ReadonlySet<string | undefined> = RETIRED_DISCOVERY_IDS;
  (gs?.players ?? []).forEach((pl) => {
    if (!pl || !Array.isArray(pl.discoveries)) return;
    const before = pl.discoveries.length;
    pl.discoveries = pl.discoveries.filter((d) => !retired.has(typeof d === 'string' ? d : d?.id));
    n += before - pl.discoveries.length;
    // 2026-09-21 rebalance: the stored name / field / text of a held discovery is refreshed from the
    // master table, so a realm that found it under the old numbers reads what it does NOW.
    pl.discoveries.forEach((d) => {
      if (!d || typeof d !== 'object') return;
      const m = DISC_BY_ID[d.id];
      if (m) {
        d.name = m.name;
        d.category = m.category;
        d.desc = m.desc;
      }
      // B-27: a built Wonder (its entry 'gd') reads its table's words now, by the name the realm raised it under; a name
      // the table no longer holds keeps the words it was raised with
      const theWondersWords = d.id === 'gd' && pl.gdName != null ? THE_WONDERS_WORDS_BY_NAME.get(pl.gdName) : undefined;
      if (theWondersWords !== undefined) d.desc = theWondersWords;
    });
  });
  if (gs) gs._retiredDiscoveries = (Number(gs._retiredDiscoveries) || 0) + n;
  return n;
}
// Migration: any living character without an earned pool gets one from their current maximum —
// earned base = maxHp minus item/discovery bonuses, clamped to HPGAIN_MIGRATE_CLAMP
// (60), pool = base − start. Saves made under the derived-HP formula keep their figures (never reset);
// characters created since (hp 15) simply get pool 0. Runs every turn (cheap) so a hero spawned or
// hired mid-turn is always initialised; the one-time chronicle note fires only on the first pass.
export function migrateMaxHpV2(gs: TheStateAsTheMaxHpPassReadsIt | null | undefined) {
  if (!gs) return;
  maxHpPlayers.players = gs.players ?? [];
  const first = !gs._maxHpV3;
  (gs.characters ?? []).forEach((ch) => {
    if (!ch?.alive) return;
    if (ch.hpEarned == null) {
      const old = (ch.maxHp ?? 0) || HPGAIN_START;
      // the realms were set just above, so `?.` never meets none
      const _pl = ch.player != null ? maxHpPlayers.players?.[ch.player] : null;
      const bonuses = itemMaxHpBonus(ch) + (_pl ? discMaxHpFor(_pl, ch) : 0);
      const base = Math.min(HPGAIN_MIGRATE_CLAMP, old - bonuses);
      ch.hpEarned = Math.max(0, Math.round(base - hpStartOf(ch, gs.players)));
      const d = syncMaxHp(ch, gs.players);
      if (first && d !== 0 && ch.player != null) {
        gs._maxHpMigration ??= [];
        gs._maxHpMigration.push({ charId: ch.id, player: ch.player, old, nu: ch.maxHp });
      }
    } else {
      // in step with the rules as they stand: a maximum that falls here fell with a rule, not in play. Where a gift
      // of his realm's race, set aside, would set his hit points, he is noted for his realm to be told (R-431)
      const d = syncMaxHp(ch, gs.players);
      const theGift =
        d < 0 && ch.player != null
          ? theNameOfTheGiftSetAsideThatWouldSetAHerosHitPoints(maxHpPlayers.players?.[ch.player]?.race, {
              theHerosRace: ch.race,
            })
          : null;
      if (theGift !== null && ch.player != null) {
        gs._maxHpAGiftSetAsideCut ??= [];
        gs._maxHpAGiftSetAsideCut.push({ charId: ch.id, player: ch.player, by: -d, nu: ch.maxHp, theGift });
      }
    }
  });
  gs._maxHpV2 = true;
  gs._maxHpV3 = true;
  migrateLairGuardiansV2(gs);
}
// guardian HP rescaled. Uncleared lairs in older saves adopt the current table stats for their
// creature (matched by name) — once only.
// A guardian's perks: `passives` (2026-10-14, batch item 7: one per grade, Weak 1 … Legendary 4); version 2's step
// turns an older save's single `passive` into the list.
export function guardianPassives<APerk extends { readonly fx?: unknown }>(
  m: { readonly passives?: (APerk | null | undefined)[] | null | undefined } | null | undefined,
): APerk[] {
  if (!m) return [];
  if (Array.isArray(m.passives)) return m.passives.filter((p): p is APerk => !!p?.fx);
  return [];
}
export const GUARDIAN_TABLE_VER = 20; // 20 (2026-10-14, batch item 7): every guardian has one perk per grade (`passives`: Weak 1, Moderate 2, Powerful 3, Legendary 4), each scaled to its grade, many of them wards against a school of magic. · 19 (2026-10-14, batch item 4): every guardian special's castChance ×1.5, rounded, capped at 95 (was 35–70%, now 53–95%). · 18 (2026-10-08, Toby item 4): no guardian resists and is weak to the same thing — Rust-Mite Swarm now Elementally Frail, Sphinx Open to Arrows, Lich Acolyte keeps Hallowed Bane (every undead is open to White) and trades its spell ward for Hollow Bones (arrows deal 3 less), Dire Rat Old Enemy: Dwarven. · 17 (2026-09-29, Toby): HP BANDS NARROWED and the top three cut to ~75% — Weak 11–17, Moderate 19–25, Powerful 32–42, Legendary 53–65 (each guardian keeps its rank within its tier). 16: 16: HP BANDS WIDENED — Weak 10–18, Moderate 22–38, Powerful 41–59, Legendary 65–95. Same band midpoints as 15 but a wider internal spread (so HP still separates guardians inside a band) and smaller gaps between bands (4 / 3 / 6). Remapped from the v13 spread, not from 15, so no resolution was lost to the intermediate rounding. Supersedes 15 and 14. · 14: EVERY GUARDIAN'S HP +50% (all 110, rounded half up; nothing else touched — melee, archery, specials, passives, weaknesses and gold all unchanged). Percentage caps (GUARDIAN_HIT_CAP_FRAC, GUARDIAN_BODY_CAP_PCT) scale with it automatically. · 13: THE LADDER RE-TUNE — every band re-cut to a fixed benchmark hero at a 95% kill rate (Weak: 15 HP, no items, Melee 3/Archery 2 or Melee 4/Archery 1 + a school at 1 · Moderate: 30 HP, 5 tier-1 items, Melee 6 + school 3 · Powerful: 45 HP, tier-2 kit, Melee 7 + school 5 · Legendary: 60 HP, tier-3 kit, Melee 9 + school 7), each band keeping its internal order, hardest ~95% and softest ~99%; hp / melee / castChance / dmgBonus moved, nothing else (see claude/KC-guardian-ladder.md) · 12: no guardian routs a hero any more — Banshee, Elder Dragon and Archdemon trade their courage tests for a stagger, a pinning gaze and a sin-weighing that halves current HP · 11: band re-balance — the six hardest Powerful guardians drop meleeDR 3→2, the six softest rise to melee 6, flat melee damage reduction now ladders 1 / 2 / 2 / 4 by band (no Moderate keeps a 3), and every Legendary gains body, +5 damage a blow (Kraken +7) and castChance +10 · 10: every guardian gained a `weak` (exploitable weakness) · 9: every special castChance +20 (50–75%) · 8: Weak HP 15–20, five Weak passives stripped · 7: Weak-tier meleeDR passives capped at 1 · 6: skills on the 1–9 ladder, every guardian has an active + a passive · 5: dmgW weights // bump whenever MONSTERS_P stats change so live worlds adopt the new figures
export function migrateLairGuardiansV2(gs: TheStateAsTheGuardiansPassReadsIt | null | undefined) {
  if (!gs?.world) return;
  if ((gs._guardiansVer ?? 0) >= GUARDIAN_TABLE_VER) return; // NaN and 0 are both below it
  const byName: Partial<Record<string, AGuardiansRow>> = {};
  MONSTERS_P.forEach((m) => {
    byName[m.name] = m;
  });
  (gs.world.provinces ?? []).forEach((p) => {
    (p.features ?? []).forEach((f) => {
      if (!f || f.cleared || !f.monster) return;
      const t = byName[f.monster.name];
      if (!t) return;
      f.monster.hp = t.hp;
      f.monster.melee = t.melee;
      f.monster.archery = t.archery;
      delete f.monster._hpFull;
      if (t.spells) f.monster.spells = JSON.parse(JSON.stringify(t.spells));
      else delete f.monster.spells; // v5: specials carry dmgW weights now
      delete f.monster.passive; // v20 (batch item 7): one perk per grade, in `passives`
      if (t.passives) f.monster.passives = JSON.parse(JSON.stringify(t.passives));
      else delete f.monster.passives;
      if (t.weak) f.monster.weak = JSON.parse(JSON.stringify(t.weak));
      else delete f.monster.weak; // v10: exploitable weaknesses
    });
  });
  gs._guardiansV2 = true;
  gs._guardiansVer = GUARDIAN_TABLE_VER;
}
