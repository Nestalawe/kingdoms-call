import { kcRng } from '../rng.ts';
import { monsterCat } from '../rules-on-plain-values/a-guardians-kind-and-the-label-a-player-reads-it-by.ts';
import { guardianCanUseItem } from '../items/tiers-and-hoards.ts';
import { ensureLairHoard } from '../world/tables.ts';
import { isLegendaryItem } from '../rules-on-plain-values/items-slots-races-and-who-may-use-them.ts';
import {
  anItemIsACombatItem,
  whatAHoardsItemDoesForTheGuardianWhoWieldsIt,
} from '../rules/the-registry-of-magic-item-effects.ts';
import { anItemIsWornAsArmour } from '../rules-on-plain-values/the-effects-a-held-item-carries.ts';
import { theApproachesAGuardiansPerksTurn } from '../rules/the-registry-of-guardian-perks.ts';
import { guardianPassives } from '../heroes/skills-and-hp.ts';
import { pcArmourMerge, transferableItems } from './helpers.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { aCopyMadeThroughJson } from '../rules-on-plain-values/a-copy-made-through-json-and-typed-as-its-original.ts';
import { d100 } from '../dice-and-army-names.ts';
import {
  KC_A_FIGHTERS_HIT_POINTS_AS_HE_ENTERS_A_PERSONAL_COMBAT,
  KC_A_GUARDIANS_HIDDEN_TRAITS_IN_PERSONAL_COMBAT,
  KC_A_LAIR_GUARDIANS_FIGHT,
} from '../../content/kingdoms-call-data.ts';
import { pushBattlecry } from '../battle/battle-report-lines-and-force-markers.ts';
import {
  autoEncounterPlan,
  pcApplyFx,
  pcCharCombatant,
  pcHasRanged,
  pcMonsterCombatant,
  theLineOfASwornHerosVowThatLiftsHisSkillsInAFight,
  theLineOfAHerosCompanionsWhoRaiseHisMeleeInAFight,
} from './speed-encounter-plans-and-combatants.ts';
import { resolvePersonalCombat } from './resolve-personal-combat.ts';
import { DUEL_FLEE_DROP } from './duels-and-character-encounters.ts';
import { narrateAll, narrate } from '../turn/events-and-their-audiences.ts';
import {
  aGuardianAsItsKindIsRead,
  aListAsTheLineTellsIt,
  theNamesAsTheLineTellsThem,
} from './the-facts-a-personal-combats-lines-record.ts';
import type { TurnContext } from '../turn/context.ts';
import type { NarrativeLine } from '../turn/events-and-their-audiences.ts';
import type { Character, Item } from '../../schemas/saved-game-state.ts';
import type { AGuardianAsHisFighterIsBuilt, AHeroAsAFightTakesHim } from './helpers.ts';

/** A guardian as its traits are read (monsterTraits): its name, kind, perks, weakness and speed. */
type AGuardianAsItsTraitsAreRead = Pick<
  AGuardianAsHisFighterIsBuilt,
  'name' | 'cat' | 'passives' | 'passive' | 'weak' | 'speed'
>;
/** A lair's guardian as a fight at his lair reads and writes him (pcBuildGuardian, simulateLairOdds, resolveEncounter):
 *  a lair's guardian, a copy of one, or the creature a lair of none is fought as. His hit points are written back after
 *  a fight, and his treasure marked stolen. */
interface ALairsGuardian extends AGuardianAsHisFighterIsBuilt {
  readonly name: string;
  hp?: number | undefined;
  _hpFull?: number | null | undefined;
  readonly minG?: number | undefined;
  readonly maxG?: number | undefined;
  _treasureStolen?: boolean | undefined;
}
/** A lair as its guardian is fought there (pcBuildGuardian, simulateLairOdds): its guardian and the hoard he takes up,
 *  which ensureLairHoard stocks first (a stocked hoard is marked `_hoardV2`; a ritual site has none). */
interface ALairAsItsGuardianIsFoughtThere {
  readonly name?: string | undefined;
  readonly monster?: ALairsGuardian | null | undefined;
  readonly _hoardV2?: boolean | undefined;
  readonly ritualSite?: boolean | undefined;
  readonly barrow?: boolean | undefined;
  hoardItems?: Item[] | null | undefined;
}
/** A lair as a hero fights its guardian there (resolveEncounter): its name, its guardian and its hoard. */
interface ALairAsAHeroFightsAtIt extends ALairAsItsGuardianIsFoughtThere {
  readonly name: string;
}
/** A hero as the rout's dropped item reads him: his items, guarded (a hero an untyped caller stages may have none). */
interface AHeroAsTheRoutsDropGuardsHim {
  items?: Item[] | null | undefined;
}
/** A hoard's item as the guardian who wields it reads its effect (an item an untyped caller stages may have none). */
interface AnItemAsItsEffectIsGuarded {
  readonly effect?: Item['effect'] | null | undefined;
}

// ── PERSONAL COMBAT: LAIR GUARDIANS AND THE ODDS (plan P1-08f: lifted out of resolveTurn) ────
// What a guardian's nature makes it weak or strong against (monsterTraits), the guardian as a combatant
// (pcBuildGuardian), the odds Hunting Rumours reads to a hero (simulateLairOdds) and a hero's fight with a lair's
// guardian (resolveEncounter). pcBuildGuardian, simulateLairOdds and resolveEncounter take the turn's context first
// (src/engine/turn/context.ts); monsterTraits reads no turn state. The bands the odds are read in (rumourOddsBand) are
// on plain values (src/engine/rules-on-plain-values/).
// Derive a monster's combat weaknesses/resistances and closing speed from its nature, so that
// different strategies suit different monsters (no single dominant encounter plan).
// mods.melee/archery/spell — <1 resists that approach, >1 is vulnerable to it
// pacifiable — a beast that Talk (Druid) can turn aside
// closeRounds — rounds to reach melee (fast 1 / medium 2 / slow 3): the archer's window
export function monsterTraits(m: AGuardianAsItsTraitsAreRead) {
  const n = (m.name ?? '').toLowerCase();
  const mods = { melee: 1, archery: 1, spell: 1 };
  // category-driven (name regex only refines flyers/armour and covers legacy saves).
  const cat = monsterCat(m);
  const undead = cat === 'undead';
  const demon = cat === 'fiend';
  const flyer =
    /harpy|wasp|bat|wyvern|eagle|roc\b|manticore|dragon|wyrm|drake|griffon|sprite|pixie|storm eagle|vulture|chimera|sphinx|banshee|dracolich|imp/.test(
      n,
    );
  const armoured =
    cat === 'giant' ||
    cat === 'construct' ||
    /knight|basilisk|rock|stone|gargoyle|ironclad|carapace|turtle|crab|colossus|mummif/.test(n);
  const beast = cat === 'beast' || cat === 'vermin';
  const theTraits = KC_A_GUARDIANS_HIDDEN_TRAITS_IN_PERSONAL_COMBAT;
  // Sept 2026 guardian balance pass: the melee swings were the main driver of tier outliers
  // (armoured giants and constructs at ×0.65 melee were effectively 50% tougher than their HP;
  // beasts at ×1.2 were paper). Narrowed to ×0.8 / ×1.1; the spell and arrow swings keep their
  // flavour.
  if (undead) {
    mods.spell += theTraits.theRiseAnUndeadsSpellTakes;
    mods.archery -= theTraits.theFallAnUndeadsArrowTakes;
  } // magic-vulnerable, arrows pass through bone
  if (demon) {
    mods.spell += theTraits.theRiseAFiendsSpellTakes;
  } // holy/magic bites deeper (Holy Symbol also ×1.5)
  if (flyer) {
    mods.archery += theTraits.theRiseAFlyersArrowTakes;
  } // shot out of the sky
  if (armoured) {
    mods.melee -= theTraits.theFallAnArmouredGuardiansBladeTakes;
    mods.spell += theTraits.theRiseAnArmouredGuardiansSpellTakes;
  } // blades turn aside; magic ignores armour
  if (beast && !undead) {
    mods.melee += theTraits.theRiseABeastsBladeTakes;
  } // soft-bodied, blades bite
  // 2026-10-08 (Toby item 4): A GUARDIAN NEVER RESISTS AND IS WEAK TO THE SAME THING, and what is
  // on its card wins. These hidden multipliers are never shown to a player, so where one pushes
  // against the creature's passive (its hide turns blows, it shrugs off arrows or spells) or
  // against its weakness (arrows, a school of magic), the hidden one is dropped.
  {
    // guardianPassives keeps only the perks that have riders, so each `fx` is there; the approaches his perks turn are
    // the guardian perks' registry's (plan P1-19ai)
    const _fxs = guardianPassives(m).map((p) => p.fx),
      kind = m.weak?.kind,
      turned = theApproachesAGuardiansPerksTurn(_fxs);
    if (turned.melee) mods.melee = Math.min(1, mods.melee);
    if (turned.archery) mods.archery = Math.min(1, mods.archery);
    if (turned.spell) mods.spell = Math.min(1, mods.spell);
    if (kind === 'archery') mods.archery = Math.max(1, mods.archery);
    if (kind === 'school') mods.spell = Math.max(1, mods.spell);
  }
  const approaches: readonly (keyof typeof mods)[] = ['melee', 'archery', 'spell']; // the order `for (k in mods)` read
  for (const k of approaches)
    mods[k] = Math.max(theTraits.theLeastOfEachApproach, Math.min(theTraits.theMostOfEachApproach, mods[k]));
  const pacifiable = beast && !undead && !demon;
  // the table read by any speed; it holds no 0, so `??` gives what `||` gave (its figures: content's row, B-06bp)
  const closeRoundsBySpeed: Readonly<Partial<Record<string, number>>> = theTraits.theRoundsToReachMeleeByHisPace;
  const closeRounds =
    closeRoundsBySpeed[(m.speed ?? '') || 'medium'] ?? theTraits.theRoundsToReachMeleeAtAPaceTheTableHoldsNot;
  return { mods, pacifiable, closeRounds };
}

// Resolves a full encounter between a character and a feature monster.
// All of the fighting is delegated to the unified personal-combat engine — this function
// handles only the framing (scene description) and the feature-level consequences
// (treasure stolen, monster cleared, hero slain).
// Returns {won, fled, damageToHero, heroHpAfter, heroKilled, narrative:[...strings]} ── THE
// GUARDIAN AS A COMBATANT (2026-09-17 (late)) ── factored out of resolveEncounter so the Hunting
// Rumours simulation builds the guardian EXACTLY as a real lair fight does — hoard items wielded,
// nature-based vulnerabilities, pacifiable flag. `m` may be the live feature.monster (a real
// fight) or a deep copy of it (a simulation); the hoard is read from the feature either way.
export function pcBuildGuardian(
  turnContext: Pick<TurnContext, 'G'>,
  feature: ALairAsItsGuardianIsFoughtThere,
  m: ALairsGuardian,
  narrative?: NarrativeLine[] | null,
) {
  const { G } = turnContext;
  narrative ??= [];
  const traits = monsterTraits(m);
  const mon = pcMonsterCombatant(m);
  // a guardian that can wield the hoard's magic brings it into the fight — skill items raise its
  // Melee/Archery/HP, combat-use items are drunk/read when the moment is right.
  ensureLairHoard(feature, G);
  {
    const _wield = (feature.hoardItems ?? []).filter((it) => guardianCanUseItem(m, it));
    if (_wield.length) {
      mon.wielded = _wield;
      const combatItems: Item[] = [];
      mon.combatItems = combatItems;
      mon._hpItemBonus = 0;
      _wield.forEach((it) => {
        const theItemAsGuarded: AnItemAsItsEffectIsGuarded = it;
        const e: Partial<Item['effect']> = theItemAsGuarded.effect ?? {};
        const _does = whatAHoardsItemDoesForTheGuardianWhoWieldsIt(it); // its hit points and its gauntlets: the items' registry (plan P1-19s)
        if (e.stat === 'melee') mon.melee = (mon.melee || 0) + (Number(e.bonus) || 0);
        else if (e.stat === 'archery') mon.archery = (mon.archery || 0) + (Number(e.bonus) || 0);
        else if (_does.theHpItAddsAtFullHealth !== undefined && mon.hp >= mon.maxHp) {
          mon.maxHp += _does.theHpItAddsAtFullHealth;
          mon.hp += _does.theHpItAddsAtFullHealth;
          mon._hpItemBonus = (mon._hpItemBonus ?? 0) + _does.theHpItAddsAtFullHealth; // 0 above, a number since
        } else if (anItemIsACombatItem(it)) combatItems.push(it);
        else if (anItemIsWornAsArmour(it)) mon.arm = pcArmourMerge(mon.arm, e, it.name); // a guardian in the hoard's armour
        if (e.pc) pcApplyFx(mon, e.pc, it.name); // a guardian wearing a new rider item feels it too
        if (_does.itDrivesHisBlowsHome) mon.gauntlets = true;
      });
      narrate(narrative, {
        kind: "the guardian has turned the hoard's magic to its own use",
        mName: m.name,
        wieldedItemNames: theNamesAsTheLineTellsThem(_wield),
      });
    }
  }
  // The monster's nature decides what hurts it: blades, arrows or magic.
  mon.vuln = { melee: traits.mods.melee, archery: traits.mods.archery, spell: traits.mods.spell };
  mon.pacifiable = traits.pacifiable;
  return mon;
}

// ── HUNTING RUMOURS: THE ODDS (2026-09-17 (late), Toby item 3) ────
// "The likelihood the hero has of defeating the guardian" is MEASURED, not estimated: the real
// personal-combat engine fights the lair RUMOUR_SIM_FIGHTS times in the background, on deep
// copies of the hero and the guardian, and the kill rate is banded into one of five narrative
// lines. A kill is the only success — death, flight, a 20-round draw and a mercy plea all leave
// the guardian on its hoard. The hero fights as they stand TODAY (current HP, current kit, their
// own Encounter Plan if they have set one, else the standard plan an unordered character fights
// with).
//
// ISOLATION. Every combat write goes through `ref` (hp, mercy items, _mercyFledTurn, skill gains
// in trySkillGain, _selfHealUsed, _hpFull) — so both combatants are built from JSON copies with
// ids no live character carries. The two writes that reach OUTSIDE the refs are guarded here:
// `_pcSimulating` mutes trySkillGain, and pcLearnWeakness's realm-level record is snapshotted and
// restored, so a weakness that happens to bite in the sandbox teaches the realm nothing.
export const RUMOUR_SIM_FIGHTS = KC_A_LAIR_GUARDIANS_FIGHT.theFightsTheRumourOfALairsOddsStages;
// (`_pcSimulating` itself is declared beside trySkillGain, above every call site, so it can never be read in its TDZ.)
export function simulateLairOdds(
  turnContext: TurnContext,
  c: Character | null | undefined,
  feature: ALairAsAHeroFightsAtIt | null | undefined,
  fights?: number,
) {
  const { G } = turnContext;
  fights = (fights ?? 0) || RUMOUR_SIM_FIGHTS; // 0 and NaN fight the full count, as `||` gave
  const m0 = feature?.monster;
  if (!c || !feature || !m0) return null; // no lair, no guardian: `feature && feature.monster` gave none
  const pl = c.player != null ? G.players[c.player] : null;
  const knownWeakBefore = pl ? aCopyMadeThroughJson(pl._knownWeak ?? {}) : null;
  const _prevSim = turnContext._pcSimulating;
  turnContext._pcSimulating = true;
  let wins = 0,
    ran = 0;
  try {
    const heroSrc = aCopyMadeThroughJson(c);
    // a plan of their own if set; else the standard unordered-character plan
    const ownTactics = c.encounterPlan?.tactics;
    const ownPlan = Array.isArray(ownTactics) && ownTactics.length ? ownTactics.slice() : null;
    for (let i = 0; i < fights; i++) {
      // the copy's id is a string: the fighter's hero may be such a copy (AHeroAsAFightTakesHim)
      const hc: AHeroAsAFightTakesHim = aCopyMadeThroughJson(heroSrc);
      hc.id = `rumour_sim_${String(i)}`; // no live character carries this id
      hc._theHeroItStandsFor = c.id; // so the hero himself is never the copy's companion (Fellowship of the Table, B-09c1)
      hc.encounterPlan = { tactics: ownPlan ?? autoEncounterPlan(turnContext, hc), duelStance: 'accept', _auto: true };
      const mc = aCopyMadeThroughJson(m0);
      mc._hpFull ??=
        (mc.hp ?? 0) ||
        KC_A_FIGHTERS_HIT_POINTS_AS_HE_ENTERS_A_PERSONAL_COMBAT.theMostHpOfAGuardianWhoseRecordHoldsNone;
      mc.hp = mc._hpFull;
      const hero = pcCharCombatant(turnContext, hc, "against a lair's guardians");
      const tactics = hc.encounterPlan.tactics;
      if (!tactics) throw new TypeError("Cannot read properties of undefined (reading 'slice')"); // set just above
      hero.tactics = tactics.slice();
      hero._vsGuardian = true;
      const mon = pcBuildGuardian(turnContext, feature, mc, []);
      const res = asItsGuardReadsIt(
        resolvePersonalCombat(turnContext, hero, mon, {
          maxRounds: KC_A_LAIR_GUARDIANS_FIGHT.theMostRoundsItRuns,
          feature,
        }),
      );
      ran++;
      if (res?.winner === hero && !res.fledBy && !res.parley && !res.stoleBy) wins++;
    }
  } catch (e) {
    console.warn('simulateLairOdds failed', e);
  } finally {
    turnContext._pcSimulating = _prevSim;
    if (pl && knownWeakBefore) pl._knownWeak = aCopyMadeThroughJson(knownWeakBefore);
  }
  if (!ran) return null;
  return { pct: Math.round((100 * wins) / ran), wins, fights: ran };
}

export function resolveEncounter(
  turnContext: TurnContext,
  c: Character,
  feature: ALairAsAHeroFightsAtIt,
  prov: { readonly name: string },
  tactics: string[] | null | undefined,
  effStat: unknown,
  rng: (min: number, max: number) => number,
  player: unknown,
) {
  const { G } = turnContext;
  const theFight = KC_A_LAIR_GUARDIANS_FIGHT;
  const m: ALairsGuardian = feature.monster ?? {
    name: 'creature',
    hp: theFight.theHpOfTheStandInGuardianOfALairWithNone,
    power: '',
    minG: 1,
    maxG: theFight.theMostGoldOfTheStandInGuardiansHoard,
  };
  const narrative: NarrativeLine[] = [];
  const startHp = c.hp || theFight.theHpAHeroOfNoneIsReadAsEnteringWith;
  const traits = monsterTraits(m);

  // ── Opening description ──
  narrate(narrative, {
    kind: 'the hero enters the feature',
    cName: c.name,
    featureName: feature.name,
    provName: prov.name,
  });
  const monsterPower = m.power ?? '';
  // Describe the creature by its FULL stature, not its current (possibly wounded) health, so the
  // description doesn't shrink just because someone else bloodied it earlier this turn.
  const monFullHp =
    m._hpFull ??
    ((m.hp ?? 0) || KC_A_FIGHTERS_HIT_POINTS_AS_HE_ENTERS_A_PERSONAL_COMBAT.theMostHpOfAGuardianWhoseRecordHoldsNone);
  const monHp = m.hp ?? monFullHp;
  narrate(narrative, {
    kind: 'within lurks the guardian blocking the path',
    mPower: m.power,
    mName: m.name,
    mKind: aGuardianAsItsKindIsRead(m),
    monsterPower,
  });
  if (monHp < monFullHp) {
    narrate(narrative, {
      kind: 'the guardian is already wounded by someone before',
      cName: c.name,
      monHp,
      monFullHp,
    });
  }
  pushBattlecry(narrative, c, `the ${m.name}`);
  // a sworn hero's vow that lifts his skills against a lair's guardians (B-09b: the Quest) says so
  const theVowsLine = theLineOfASwornHerosVowThatLiftsHisSkillsInAFight(turnContext, c, "against a lair's guardians");
  if (theVowsLine) narrate(narrative, theVowsLine);
  // a hero whose companions raise his Melee there (B-09c1: Fellowship of the Table) says so
  const theCompanionsLine = theLineOfAHerosCompanionsWhoRaiseHisMeleeInAFight(
    turnContext,
    c,
    "against a lair's guardians",
  );
  if (theCompanionsLine) narrate(narrative, theCompanionsLine);

  // ── Build both sides and hand the fight to the engine ──
  const hero = pcCharCombatant(turnContext, c, "against a lair's guardians");
  if (Array.isArray(tactics) && tactics.length) hero.tactics = tactics.slice();
  // this fight is against a lair guardian. Nothing reads the mark now (KD-203): every hit, in every fight, is held to
  // half the target's most HP (R-248, aHitHeldToHalfHisMostHp).
  hero._vsGuardian = true;
  const mon = pcBuildGuardian(turnContext, feature, m, narrative);
  narrate(narrative, {
    kind: "the guardian's speed and plan",
    mName: m.name,
    monSpeedName: mon.speedName,
    monFightsAtRange: pcHasRanged(mon),
    guardianTactics: aListAsTheLineTellsIt(mon.tactics.slice(0, theFight.theActionsOfTheGuardiansPlanTheLineNames)),
  });

  const res = resolvePersonalCombat(turnContext, hero, mon, {
    maxRounds: KC_A_LAIR_GUARDIANS_FIGHT.theMostRoundsItRuns,
    feature,
  });
  narrateAll(narrative, res.narrative);

  // ── Outcome ──
  let won = false,
    fled = false;
  // A beast talked down by parley is pacified, not slain (R-157): the search gives half the Monster-Bane merit and no
  // earned hit points.
  const pacified = res.parley;
  if (res.parley) {
    won = true;
    narrate(narrative, { kind: 'after tense negotiations the guardian agrees', mName: m.name });
  } else if (res.stoleBy === hero) {
    // Escaped with the loot: the hero withdraws safely but the creature still holds the site.
    fled = true;
    m._treasureStolen = true;
    narrate(narrative, { kind: 'the hero slips away with the prize', cName: c.name, mName: m.name });
  } else if (res.fledBy === hero) {
    fled = true;
    narrate(narrative, { kind: 'the hero turns and flees from the guardian', cName: c.name, mName: m.name });
    // a character who flees a lair guardian has the same DUEL_FLEE_DROP chance of dropping one
    // magic item in the scramble as when fleeing a duel. Anything dropped joins the lair's
    // hoardItems — it is treasure for whoever finally clears the lair, and the guardian wields it
    // in every later fight (the wield block above rebuilds from hoardItems on each encounter).
    {
      // read as the guards read them (a hero or a world an untyped caller stages may hold no id or list)
      const theHeroAsGuarded: { readonly id?: Character['id'] | null | undefined } = c;
      const theStateAsGuarded: { readonly characters?: readonly (Character | null | undefined)[] | null | undefined } =
        G;
      const theRealHero =
        theHeroAsGuarded.id != null ? (theStateAsGuarded.characters ?? []).find((r) => r?.id === c.id) : undefined;
      const _realC: AHeroAsTheRoutsDropGuardsHim = theRealHero ?? c; // a hero found is an object: `||` gave him
      const _pool = transferableItems(_realC.items ?? []);
      if (_pool.length) {
        const _roll = d100(),
          _chance = Math.round(DUEL_FLEE_DROP * 100);
        narrate(narrative, {
          kind: 'the runner scrambles clear with a chance of dropping something',
          runnerName: c.name,
          chance: _chance,
          roll: _roll,
        });
        if (_roll <= _chance) {
          const _it = _pool[Math.floor(kcRng() * _pool.length)];
          if (!_it) throw new TypeError('Cannot convert undefined or null to object'); // the index is within the pool
          _realC.items = (_realC.items ?? []).filter((x) => x !== _it);
          if (c !== _realC && Array.isArray(c.items))
            c.items = c.items.filter(
              (x: Item | null | undefined) => x !== _it && !(x?.name === _it.name && x.tier === _it.tier),
            );
          delete _it.equipped;
          ensureLairHoard(feature, G);
          feature.hoardItems = (feature.hoardItems ?? []).concat([_it]);
          narrate(narrative, {
            kind: 'in the rout the hero drops an item into the hoard',
            cName: c.name,
            itName: _it.name,
            itIsLegendary: isLegendaryItem(_it),
            mName: m.name,
            theGuardianCanUseIt: guardianCanUseItem(m, _it),
          });
        }
      }
    }
  } else if (res.winner === hero) {
    won = true;
    narrate(narrative, {
      kind: 'with a final effort the guardian is defeated',
      aDecisiveBlow: rng(0, 1),
      mName: m.name,
    });
  } else if (res.winner === mon) {
    narrate(narrative, { kind: 'the hero falls to their knees overwhelmed', cName: c.name, mName: m.name });
  } else {
    narrate(narrative, {
      kind: 'neither the hero nor the guardian gains the upper hand',
      cName: c.name,
      mName: m.name,
      cName2: c.name,
    });
  }

  // ── 2026-09-10: the guardian heals to FULL at the end of every combat. Wounds no longer carry
  // between searches in a turn — each challenger faces the creature whole.
  if (!won) {
    // m is the lair's guardian or the stand-in above: never missing
    m._hpFull ??=
      (m.hp ?? 0) || KC_A_FIGHTERS_HIT_POINTS_AS_HE_ENTERS_A_PERSONAL_COMBAT.theMostHpOfAGuardianWhoseRecordHoldsNone;
    m.hp = m._hpFull;
    const theGuardiansHp = asItsGuardReadsIt(res.bHp);
    if (theGuardiansHp != null && theGuardiansHp < mon.maxHp - (Number(mon._hpItemBonus) || 0))
      narrate(narrative, { kind: 'the guardian draws back into its lair', mName: m.name });
  }

  const heroHp = res.aHp;
  c.hp = Math.max(0, heroHp);
  const heroKilled = heroHp <= 0;
  const damageToHero = Math.max(0, startHp - heroHp);
  return { won, fled, pacified, damageToHero, heroHpAfter: Math.max(0, heroHp), heroKilled, narrative };
}
