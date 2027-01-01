// ── The saved game state's schemas ────
// What a game's saved state (games.state, the JSON resolveTurn takes and gives back) holds, as Zod schemas: the types
// of the world come from them (z.infer), so one definition types the code and checks a save at load. Their shape comes
// from every saved state of both balance matrix sets (120 games, 2,687 states, each folded into one tree), tidied by
// hand: one schema for a
// shape met in several places (an army in a hero's column, a garrison, a lair's guard or a battle's graves; a hero's
// skill levels; an item held or in a hoard), a record for an object keyed by numbers or by a monster's name. A field
// is optional where some states lack it and nullable where one holds null.
//
// Beside what the matrix writes, they hold the fields the code reads and writes that the matrix's states don't hold,
// and the fields live saves hold that the matrix's never do (the player portal's hero order, the GM page's fields, the
// marks the code keeps). An array the matrix holds only empty has `z.unknown()` for its element.
//
// Objects are z.object, so a type has exactly the keys named and a misspelt field fails to compile. Parsing with them
// drops a key they don't name; their strict version (the-strict-version-of-a-schema.ts) refuses it, for the tests
// (tests/lib/strict-schema.ts) and for the check of a saved game at load (where-a-saved-game-differs-from-
// this-builds-schema.ts, which the save's upgrade calls; a save that differs still plays, and the GM is told). That is
// the one value import of src/schemas/ from src/: every other is `import type` (tests/static/pages-build.test.ts,
// .dependency-cruiser.mts).
import { z } from 'zod';
import type { KC_ITEM_SLOT_CAP } from '../content/kingdoms-call-data.ts';
import { CharacterIdSchema, ProvinceIdSchema, RealmIndexSchema } from './ids-of-provinces-heroes-and-realms.ts';
import type { TheTurnsOrders } from './orders-a-realm-submits.ts';

export const SkillLevelsSchema = z.object({
  melee: z.number().optional(),
  archery: z.number().optional(),
  tactical: z.number().optional(),
  march: z.number().optional(),
  naval: z.number().optional(),
  sage: z.number().optional(),
  spy: z.number().optional(),
  thief: z.number().optional(),
  druid: z.number().optional(),
  explorer: z.number().optional(),
  white: z.number().optional(),
  psychic: z.number().optional(),
  illusory: z.number().optional(),
  elemental: z.number().optional(),
  necromancy: z.number().optional(),
});
export type SkillLevels = z.infer<typeof SkillLevelsSchema>;

export const SkillFlagsSchema = z.object({
  melee: z.boolean().optional(),
  archery: z.boolean().optional(),
  tactical: z.boolean().optional(),
  march: z.boolean().optional(),
  naval: z.boolean().optional(),
  sage: z.boolean().optional(),
  spy: z.boolean().optional(),
  thief: z.boolean().optional(),
  druid: z.boolean().optional(),
  explorer: z.boolean().optional(),
  white: z.boolean().optional(),
  psychic: z.boolean().optional(),
  illusory: z.boolean().optional(),
  elemental: z.boolean().optional(),
  necromancy: z.boolean().optional(),
});

/** The eight slots an item is worn in: those the slots' room table (KC_ITEM_SLOT_CAP) names, every one and no other
 *  (the compiler holds the two together: a slot left out or one more fails to compile). An item in a slot the table
 *  doesn't name would have no room the engine could count. */
const THE_SLOTS_AN_ITEM_IS_WORN_IN = {
  weapon: true,
  armour: true,
  shield: true,
  cloak: true,
  helm: true,
  ring: true,
  amulet: true,
  combat: true,
} as const satisfies Record<keyof typeof KC_ITEM_SLOT_CAP, true>;

export const ItemSchema = z.object({
  name: z.string(),
  // text, as the content's rows type it, but only a slot of the eight
  slot: z
    .string()
    .refine((slot) => Object.hasOwn(THE_SLOTS_AN_ITEM_IS_WORN_IN, slot), 'a slot the room table does not name')
    .optional(),
  desc: z.string(),
  lore: z.string(),
  effect: z.object({
    stat: z.string(),
    bonus: z.number().optional(),
    spell: z.string().optional(),
    ward: z.string().optional(),
    pct: z.number().optional(),
    use: z.string().optional(),
    hitPen: z.number().optional(),
    dmg: z.array(z.number()).optional(),
    toHitReduce: z.number().optional(),
    below: z.number().optional(),
    pc: z
      .object({
        ward: z.string().optional(),
        amt: z.number().optional(),
        pct: z.number().optional(),
        dmgBonus: z.number().optional(),
        hitBonus: z.number().optional(),
        burn: z.number().optional(),
        drain: z.number().optional(),
        aura: z.number().optional(),
        hits: z.number().optional(),
      })
      .optional(),
    temper: z.string().optional(),
    doubleVs: z.array(z.string()).optional(),
    amt: z.number().optional(),
    absorb: z.number().optional(),
    hits: z.number().optional(),
    stun: z.number().optional(),
    fleeBonus: z.number().optional(),
    vs: z.array(z.string()).optional(),
    archery: z.number().optional(),
    rounds: z.number().optional(),
    melee: z.number().optional(),
    times: z.number().optional(),
    images: z.number().optional(),
    dot: z.array(z.number()).optional(),
    reflect: z.number().optional(),
    hitBonus: z.number().optional(),
  }),
  tier: z.number(),
  id: z.number(),
  equipped: z.boolean().optional(),
  _score: z.number().optional(),
  _variantOf: z.string().optional(),
  alignment: z.string().optional(),
  exploreMove: z.number().optional(),
  landFullAtSea: z.boolean().optional(),
  race: z.string().optional(),
  _stolenTurn: z.number().optional(),
  emberTwo: z.boolean().optional(),
  fleetStr: z.number().optional(),
  _unscorable: z.boolean().optional(),
  primalStrike: z.number().optional(),
  drumTierUp: z.boolean().optional(),
});
export type Item = z.infer<typeof ItemSchema>;

export const ArmySchema = z.object({
  type: z.string(),
  quality: z.string(),
  race: z.string(),
  unitName: z.string(),
  _notable: z.boolean().optional(),
  _isSkeletal: z.boolean().optional(),
  _phTag: z.string().optional(),
  _orcAtkWinTurn: z.number().optional(),
  _wildHuntUntilTurn: z.number().optional(),
  _plagueImmune: z.boolean().optional(),
  _tacUp: z.boolean().optional(),
  _drumUp: z.boolean().optional(),
  _died: z.boolean().optional(),
  _meritTallied: z.boolean().optional(),
  _garrisonOf: z.number().optional(),
  // Condottieri (R-393): a company a Neutral realm hired from a mercenary band, set by the hire (Recruit
  // Armies) and kept for the rest of the game, whoever leads it; both battles read it. Absent on a company hired
  // by a build that recorded none, and on every other company.
  hiredByTheLeague: z.boolean().optional(),
  // Fields the matrix's states don't hold, written by the code (each read by a type-checked file)
  // Evil terror: the strength a defending unit keeps while terror grips it, set as a battle starts
  _terrorMult: z.number().optional(),
  // an illusory unit (Illusory magic's phantom troops)
  _phantom: z.boolean().optional(),
  // (read by Wraith's Touch) a company of Wraiths raised by Raise Wraiths
  _isWraith: z.boolean().optional(),
  // Fields a human realm's orders and the orders no bot gives save
  // a wild beast that answered a Wild Calling: written by older builds, read by nothing; kept so an older save still loads
  _pacified: z.boolean().optional(),
});
export type Army = z.infer<typeof ArmySchema>;

export const FailStreakSchema = z.object({ turn: z.number(), n: z.number() });
/** The practices a hero failed in a turn, counted skill by skill (R-572). A save from before that count holds `n`, one
 *  number for every skill, of a turn already over: nothing reads it, and his next practice writes the record anew. */
export const PracticeFailStreakSchema = z.object({
  turn: z.number(),
  bySkill: z.partialRecord(z.string(), z.number()).optional(),
  n: z.number().optional(),
});

export const BotIntelHeroSchema = z.object({
  turn: z.number(),
  provId: z.number(),
  units: z.number(),
  name: z.string(),
  player: z.number(),
  isKing: z.boolean(),
  strength: z.number(),
  skillsKnown: z.boolean(),
});
export type BotIntelHero = z.infer<typeof BotIntelHeroSchema>;

export const CharacterSchema = z.object({
  id: CharacterIdSchema,
  name: z.string(),
  isKing: z.boolean(),
  player: RealmIndexSchema.nullable(),
  race: z.string(),
  alignment: z.string(),
  temper: z.string(),
  hp: z.number(),
  maxHp: z.number().positive(),
  skills: SkillLevelsSchema,
  // every skill, each hero rolls them all at birth
  aptitude: SkillLevelsSchema.required(),
  armies: z.array(ArmySchema),
  items: z.array(ItemSchema),
  location: ProvinceIdSchema,
  alive: z.boolean(),
  merits: z.number(),
  taxBonus: z.number(),
  pay: z.number(),
  spellsUsedThisTurn: z.array(z.unknown()),
  locationName: z.string(),
  hpEarned: z.number().optional(),
  startingHero: z.boolean().optional(),
  _unkillable: z.boolean().optional(),
  _isNeutralGuard: z.boolean().optional(),
  _itemsAtTurnStart: z.array(z.string()).optional(),
  _servedRealms: z.array(z.number()).optional(),
  // the realms whose hero ever slew him, counted from batch C's update (R-486, R-487): copied onto his grave. Optional,
  // so an older save meets it
  _slainByRealms: z.array(z.number()).optional(),
  // the realm that raised him and slew him once, which pays his whole wage twice over while he serves it (R-486). Optional,
  // so an older save meets it
  _paysDoubleTo: z.number().nullable().optional(),
  // the vow a hero of a Good realm swore by Swear a Vow: 'quest', 'banner', 'champion', 'mercy' or 'lore'
  // (THE_VOWS), kept until he dies, when it is cleared. Optional, so an older save meets it
  vow: z.string().optional(),
  encounterPlan: z
    .object({
      tactics: z.array(z.string()).optional(),
      notes: z.string().optional(),
      _auto: z.boolean().optional(),
      // a realm's plan, as the player portal sends it and the merge keeps it, holds tactics, notes and a duel stance; an
      // older save's Evil conquest doctrine is read and ignored (no rule reads it); a bot's plan marks the
      // stance it chose itself
      duelStance: z.string().optional(),
      evilMode: z.string().optional(),
      // a Good realm's hero's Victor's Choice: 'mercy', 'parole' or 'tend-the-wounded'; none reads as Parole
      // (R-265). Optional, so an older save meets it
      victorsChoice: z.string().optional(),
      _botStance: z.boolean().optional(),
      // a Neutral realm's hero's Take captives (R-400): false when his realm turned it off; none reads as
      // on. Optional, so an older save meets it
      takeCaptives: z.boolean().optional(),
      _botTactics: z.boolean().optional(),
      // a computer realm's one lair hero, whose own stance stands against a wild province's chieftain (R-585).
      // Optional, so an older save meets it
      _botDuelsAChieftain: z.boolean().optional(),
    })
    .optional(),
  _hpAtPhaseStart: z.number().nullable().optional(),
  tm: z
    .object({
      marshal: z.number(),
      sea: z.number(),
      monster: z.number(),
      holyCasts: z.number(),
      darkCasts: z.number(),
      // counted by older builds; no rule reads it (R-504): a new record starts it at 0, a fall cuts it with the rest
      featuresFound: z.number(),
      discoveries: z.number(),
      spyActions: z.number(),
      explored: z.number(),
      monsterHost: z.number(),
      wildHost: z.number(),
      duelKills: z.number().optional(),
    })
    .optional(),
  _attackedFrom: z.number().optional(),
  _sgLog: z
    .object({
      turn: z.number(),
      phaseNo: z.number().nullable(),
      phaseSkills: SkillFlagsSchema,
      provSkills: z.record(z.string(), SkillFlagsSchema),
      turnGains: SkillLevelsSchema,
      turnSkills: SkillFlagsSchema,
      gainedPhases: z.record(z.string(), z.boolean()).optional(),
    })
    .optional(),
  _sgPending: z.null().optional(),
  _xpFirstEntry: z.array(z.number()).optional(),
  _phantoms: z.array(z.unknown()).optional(),
  _practiceFailStreak: PracticeFailStreakSchema.optional(),
  _botRole2: z.string().optional(),
  _botRole: z.string().optional(),
  _defend: z
    .object({
      centre: z.number(),
      active: z.boolean(),
      setPhase: z.number(),
      carried: z.boolean(),
      preActivated: z.boolean().optional(),
    })
    .optional(),
  _neutralXpTurn: z.number().optional(),
  _enteredProvThisPhase: z.number().optional(),
  _amphibiousAssault: z.boolean().optional(),
  _hireAlignWage: z.number().optional(),
  hiredInPhase: z.number().optional(),
  _seaLandingAt: z.object({ turn: z.number(), prov: z.number() }).optional(),
  _foughtStalledBattlePhase: z.number().optional(),
  _researchFailStreak: FailStreakSchema.optional(),
  _botLadder: z.object({ retryAt: z.number().optional() }).optional(),
  _botLairKills: z
    // any realm's hero who clears a lair, of each grade
    .object({
      Weak: z.number().optional(),
      Moderate: z.number().optional(),
      Powerful: z.number().optional(),
      Legendary: z.number().optional(),
    })
    .optional(),
  _gravesSensedTurn: z.number().optional(),
  _gravesSensedIds: z.array(z.number()).optional(),
  _botPost: z.number().optional(),
  // a computer realm's host that lost half its companies is on its way home to raise more
  _botGoesHomeToRaiseCompanies: z.boolean().optional(),
  _defendReactedPhase: z.number().optional(),
  _charmedTurn: z.number().optional(),
  _charmImmuneTurn: z.number().optional(),
  _charmResist: z.number().optional(),
  _invisTurn: z.number().optional(),
  _unspottedTurn: z.number().optional(),
  _spySpotted: z.object({ turn: z.number(), ids: z.array(z.number()) }).optional(),
  // the phase is the turn's _currentPhase, null outside the phases (the matrix's states hold a number)
  _defendSpent: z.object({ turn: z.number(), ph: z.number().nullable() }).optional(),
  killedThisTurn: z.boolean().optional(),
  _mercyFledTurn: z.number().optional(),
  _justDefeated: z.boolean().optional(),
  _spyDisguised: z.boolean().optional(),
  _isHeir: z.boolean().optional(),
  _crownedTurn: z.number().optional(),
  _pendingSkillAllocation: z.number().optional(),
  _fallenOrderNoted: z.boolean().optional(),
  _encounteredThisPhase: z.number().optional(),
  // he has fought his one personal combat of the phase (R-548); the phase's start wipes it
  _foughtAPersonalCombatThisPhase: z.boolean().optional(),
  _pursuit: z.object({ targetId: z.number(), active: z.boolean(), setPhase: z.number() }).optional(),
  _masteryOrderUsed: z
    .object({
      sabotage: z.number().optional(),
      forced_march: z.number().optional(),
      lightning_advance: z.number().optional(),
      chart_unknown: z.number().optional(),
      grand_stratagem: z.number().optional(),
      grand_heist: z.number().optional(),
      blockade: z.number().optional(),
      // the order dispatch stamps each mastery order (MASTERY_ORDER_KEYS) before the hero's skill is checked
      challenge: z.number().optional(),
      rampage: z.number().optional(),
      rain_of_arrows: z.number().optional(),
      snipers_mark: z.number().optional(),
      feigned_retreat: z.number().optional(),
      raid_coast: z.number().optional(),
      research_breakthrough: z.number().optional(),
      grand_design: z.number().optional(),
      assassinate: z.number().optional(),
      vanish: z.number().optional(),
      awaken_grove: z.number().optional(),
      wild_calling: z.number().optional(),
      discover_ruin: z.number().optional(),
    })
    .optional(),
  _lightningAdvanceTurn: z.number().optional(),
  _divineReturn: z.boolean().optional(),
  // an Undead king who fell waits to rise at a barrow his realm holds (Lichdom: R-342, R-343)
  _lichReturn: z.boolean().optional(),
  _grandStratagemTurn: z.number().optional(),
  _grandHeistTurn: z.number().optional(), // an older save's: nothing writes or reads it
  // Fields the matrix's states don't hold, written by the code (each read by a type-checked file)
  // Raid the Coast: the turn a hero gave the order, and the landing a pooled host carries it for
  _raidCoastTurn: z.number().optional(),
  _raidCarriedAt: z.object({ turn: z.number(), prov: z.number() }).optional(),
  // a hero a Charm seized for the rest of the turn, and the realm he serves again at its end
  _charmTempControl: z.boolean().optional(),
  _charmOriginalPlayer: RealmIndexSchema.nullable().optional(),
  // a fallen commander whose host fights on under a captain
  _leaderlessHost: z.boolean().optional(),
  // the turn the hero worked Vanish (Thief 9)
  _vanishTurn: z.number().optional(),
  // the turn the hero fled a fight with another hero and went to ground (R-533): he hides until the turn ends.
  // Optional, so an older save meets it
  _fledAFightTurn: z.number().optional(),
  // Lend the King's Arm (R-473): on the hero lent it, the skill, the king's trained level in it, and the turn;
  // on the king, the skill and the turn. The new turn takes both away. Optional, so an older save meets it
  _theKingsArm: z.object({ skill: z.string(), level: z.number(), turn: z.number() }).optional(),
  _theArmHeLent: z.object({ skill: z.string(), turn: z.number() }).optional(),
  // the turn the hero ordered a Feigned Retreat (Tactical 7)
  _feignedRetreatTurn: z.number().optional(),
  // Fields live saves hold that the matrix's never do, each kept by its writer
  // the turn Mass Confusion took the commander's Tactical for his next battle
  _massConfusedTurn: z.number().optional(),
  // each mastery spell (a school's spells of level 7 and 9) the hero worked, and the turn: each once a turn
  _masterySpellUsed: z.record(z.string(), z.number()).optional(),
  // the turn a realm released the hero into the wilds
  _releasedTurn: z.number().optional(),
  // Veil (Illusory 9): the turn and the phase the hero drew it, hidden for that phase and the next
  _veilTurn: z.number().optional(),
  _veilCastPhase: z.number().optional(),
  // Fields a human realm's orders and the orders no bot gives save
  // the realm that released the hero into the wilds (Release Hero)
  _releasedBy: z.number().optional(),
  // a hero held captive (Ransom, R-400 to R-408): the realm and the hero holding him, and the turn he was taken.
  // Cleared when he is ransomed, freed or released. Optional, so an older save meets it
  captive: z.object({ realm: RealmIndexSchema, captor: CharacterIdSchema, turn: z.number() }).optional(),
});
export type Character = z.infer<typeof CharacterSchema>;

export const ProvinceSchema = z.object({
  id: ProvinceIdSchema,
  row: z.number(),
  col: z.number(),
  name: z.string(),
  terrain: z.string(),
  tax: z.number(),
  race: z.string().nullable(),
  population: z.number(),
  owner: RealmIndexSchema.nullable(),
  features: z.array(
    z.object({
      name: z.string(),
      tier: z.string().optional(),
      monster: z
        .object({
          name: z.string(),
          cat: z.string(),
          desc: z.string(),
          hp: z.number(),
          power: z.string(),
          melee: z.number(),
          archery: z.number(),
          speed: z.string(),
          minG: z.number(),
          maxG: z.number(),
          spells: z.array(
            z.object({
              name: z.string(),
              school: z.string(),
              dmgW: z.number(),
              effect: z.string(),
              castChance: z.number(),
              flavour: z.string(),
            }),
          ),
          passives: z.array(
            z.object({
              name: z.string(),
              fx: z.object({
                ward: z.string().optional(),
                pct: z.number().optional(),
                aura: z.number().optional(),
                amt: z.number().optional(),
                school: z.string().optional(),
                drain: z.number().optional(),
                burn: z.number().optional(),
                dmgBonus: z.number().optional(),
                hitBonus: z.number().optional(),
              }),
              desc: z.string(),
            }),
          ),
          weak: z.object({ kind: z.string(), key: z.string(), name: z.string(), desc: z.string() }),
          _hpFull: z.number().optional(),
        })
        .nullable(),
      discovered: z.boolean(),
      cleared: z.boolean(),
      treasure: z.number(),
      hoardItems: z.array(ItemSchema).optional(),
      _hoardV2: z.boolean().optional(),
      _hoardGoldOrig: z.number().optional(),
      discoveredBy: z.array(z.number()).optional(),
      _rumourOdds: z
        .record(z.string(), z.object({ turn: z.number(), charId: z.number(), band: z.number(), rating: z.number() }))
        .optional(),
      ritualSite: z.boolean().optional(),
      // a woken ritual site (R-368): the Pagan realm it is sacred to (its index), the realm that woke it or the
      // last to supplant it; none: not woken
      sacredTo: z.number().optional(),
      // a barrow (R-333): a site with no guardian, placed when an Undead realm plays; never cleared
      barrow: z.boolean().optional(),
      _stolenItems: z.array(z.string()).optional(),
      _pickedCleanBy: z.array(z.number()).optional(),
      // Fields the matrix's states don't hold, written by the code (each read by a type-checked file)
      // a feature found before discoveries were kept by realm (an old save): every realm keeps it
      _legacyAll: z.boolean().optional(),
      // Fields live saves hold that the matrix's never do, each kept by its writer
      // a lair hidden by Hide Lairs, and the realm that hid it, until it fades (20% a turn)
      _hidden: z.boolean().optional(),
      _hiddenBy: z.number().optional(),
    }),
  ),
  npcArmies: z.number(),
  neutralDefenders: z.array(ArmySchema),
  explored: z.number(),
  characters: z.array(z.number()),
  armyTypes: z.array(z.string()),
  garrisonArmies: z.array(ArmySchema),
  visitedBy: z.array(z.number()),
  exploredBy: z.record(z.string(), z.number()).optional(),
  _homePairIds: z.array(z.number()).optional(),
  _carryOnRounds: z.number().optional(),
  _hadBattleThisTurn: z.boolean().optional(),
  battleGraves: z.array(ArmySchema).optional(),
  _battleUnresolved: z.boolean().optional(),
  // (R-250) the realm whose host began the battle against the province's guard (or its leaderless garrison) still
  // unresolved: only it and its allies fight it on
  _battleBegunBy: z.number().optional(),
  _blessedTurn: z.number().optional(),
  _blessWardTurn: z.number().optional(),
  _blessWardBy: z.number().optional(),
  _blessWardPct: z.number().optional(),
  _blessedMult: z.number().optional(),
  _combatPlayersThisTurn: z.array(z.number()).optional(),
  _takenByUnitGain: z.object({ turn: z.number(), ph: z.number(), from: z.number() }).optional(),
  // (R-314) the Night Attack an Evil king's order made on the province: the turn, the phase and his realm; the
  // battle his realm's host opens there in that phase is fought by night (src/engine/battle/a-battle-fought-by-night.ts)
  _nightAttack: z.object({ turn: z.number(), ph: z.number(), by: z.number() }).optional(),
  _plaguedTurn: z.number().optional(),
  _plagueLevel: z.number().optional(),
  _plagueCaster: z.number().optional(),
  _illusoryTerrain: z.object({ caster: z.number(), fake: z.string(), appliedTurn: z.number() }).optional(),
  _riteTurn: z.number().optional(),
  _earthquakeNoTax: z.number().optional(),
  _terrorStacks: z.number().optional(),
  _terrorTurn: z.number().optional(),
  _terrorisedBy: z.number().optional(),
  _terrorPct: z.number().optional(),
  // the turn each stack of Terror was laid on, the oldest first (R-530); a running game's Terror saved without it
  // fades all together, three turns after _terrorTurn
  _terrorLaidOnTurns: z.array(z.number()).optional(),
  _evilConqTurn: z.number().optional(),
  _sabotagedForTurn: z.number().optional(),
  _blockadeTurn: z.number().optional(),
  // the realm of the hero who threw the Blockade (null for a hero who serves none; the matrix's states hold a number)
  _blockadeBy: z.number().nullable().optional(),
  _richSurveyed: z.boolean().optional(),
  // Fields the matrix's states don't hold, written by the code (read by the realm's view)
  // the Wonder of the age raised here (the Grand Design order): its realm, its name, its alignment, the turn it rose
  grandDesign: z
    .object({ owner: RealmIndexSchema, name: z.string(), alignment: z.string(), builtTurn: z.number() })
    .optional(),
  // (read by the realm's view, for its tax forecast) the last turn of an Enslave's resentment (−1 tax)
  _enslavedUntil: z.number().optional(),
  // the tax an earthquake still takes from the province
  // Fields live saves hold that the matrix's never do, each kept by its writer
  // neutral defenders whose guard fell in a duel, fighting on unled until the province is taken
  _leaderlessDefenders: z.boolean().optional(),
  // Sanctuary (White 7): the turn the province was warded, and the realm that warded it
  _sanctuaryTurn: z.number().optional(),
  _sanctuaryBy: z.number().optional(),
  // Cataclysm: the province's tax ruined for good
  _taxDestroyed: z.boolean().optional(),
});
export type Province = z.infer<typeof ProvinceSchema>;
/** A province's feature: a lair, a ruin, a ritual site. */
export type ProvinceFeature = Province['features'][number];

export const RealmSchema = z.object({
  id: RealmIndexSchema,
  name: z.string(),
  kingName: z.string(),
  _isBot: z.boolean(), // whether a bot held the seat as the world was made: nothing reads it (the slot rows say who plays)
  color: z.string(),
  race: z.string(),
  alignment: z.string(),
  temper: z.string(),
  gold: z.number(),
  king: z.number(),
  heroes: z.array(z.number()),
  provinces: z.array(z.number()),
  homeProvinceId: z.number(),
  merits: z.number(),
  _encountered: z.array(z.number()),
  consecratedProvIds: z.array(z.number()).optional(),
  _spiedProvincesLastTurn: z.array(z.number()).optional(),
  _spiedProvincesThisTurn: z.array(z.number()).optional(),
  // the hero the realm watches with Clairvoyance this turn (the matrix's states hold only null)
  _clairCharThisTurn: z.number().nullable().optional(),
  // Hidden Paths (R-362): the king took the hidden paths this turn; the turn's start lifts it. Optional, so an
  // older save meets it
  _hiddenPathsThisTurn: z.boolean().optional(),
  // Call the Mist (R-382): the king called the mist this turn; the turn's start lifts it. Optional, so an older
  // save meets it
  _mistThisTurn: z.boolean().optional(),
  _spiedHeroSkills: z
    .record(
      z.string(),
      z.object({
        name: z.string(),
        isKing: z.boolean(),
        // null for a hero of no alignment or race on record (Clairvoyance writes `|| null`)
        alignment: z.string().nullable(),
        race: z.string().nullable(),
        // a wandering hero's realm is null; Clairvoyance learns his skills alone, without items or companies
        kingdom: z.string().nullable(),
        skills: SkillLevelsSchema,
        items: z.array(z.string()).optional(),
        armies: z.array(z.object({ type: z.string(), quality: z.string(), unitName: z.string() })).optional(),
        turn: z.number(),
      }),
    )
    .optional(),
  _botLandPrev: z.number().optional(),
  _botLandSeenTurn: z.number().optional(),
  _botIntel: z
    .object({ generals: z.record(z.string(), BotIntelHeroSchema), heroes: z.record(z.string(), BotIntelHeroSchema) })
    .optional(),
  _botTitles: z.array(z.string()).optional(),
  _provMemory: z
    .record(
      z.string(),
      z.object({
        turn: z.number(),
        phase: z.number(),
        name: z.string(),
        terrain: z.string(),
        race: z.string().nullable(),
        tax: z.number(),
        armyTypes: z.array(z.string()),
        features: z.array(
          z.object({
            name: z.string(),
            cleared: z.boolean(),
            ritualSite: z.boolean(),
            // a barrow: a province remembered by a build without barrows holds none
            barrow: z.boolean().optional(),
            // the realm a woken ritual site was sacred to when the province was last seen, by its name (R-370)
            sacredToRealmName: z.string().optional(),
            power: z.string(),
          }),
        ),
        owner: z.number().nullable(),
        ownerName: z.string().nullable(),
        ownerColor: z.string().nullable(),
        isHomeCapitalOfOwner: z.boolean(),
      }),
    )
    .optional(),
  seenCharIntel: z
    .record(
      z.string(),
      z.object({
        id: z.number(),
        name: z.string(),
        isKing: z.boolean(),
        race: z.string(),
        alignment: z.string(),
        player: z.number().nullable(),
        isWandering: z.boolean(),
        lastSeenTurn: z.number(),
        lastLocId: z.number(),
        lastLocName: z.string(),
      }),
    )
    .optional(),
  _lastWages: z
    .object({
      turn: z.number(),
      armyWages: z.number(),
      heroWages: z.number(),
      hostLeaderG: z.number(),
      heroWageDisc: z.number(),
      orcSpoilsG: z.number(),
      discUpkeepG: z.number(),
    })
    .optional(),
  _overturesIn: z.array(z.object({ from: z.number(), kind: z.string() })).optional(),
  // whether the realm waited for an heir: written by older builds, read by nothing; kept so an older save still loads
  heirPending: z.boolean().optional(),
  knownDeadHeroIds: z.array(z.number()).optional(),
  seenDeadHeroIds: z.array(z.unknown()).optional(),
  // the turn the realm's king last gave a Call to Arms: written by older builds; read by nothing (its
  // record is _theTurnEachKingsOrderWasLastGiven's)
  _calledToArmsTurn: z.number().optional(),
  // the turn the realm's king last gave each kind of king's order, by the order's key (R-256: each kind once a turn)
  _theTurnEachKingsOrderWasLastGiven: z.record(z.string(), z.number()).optional(),
  // a Divine realm's crusades (Proclaim Crusade: R-285 to R-287): each the realm it is against and the turn it was
  // proclaimed in; and the gold the realm collected at its last Early Winter, a crusade's price is a share of. Optional,
  // so an older save meets them
  crusades: z.array(z.object({ against: z.number(), since: z.number() })).optional(),
  _goldCollectedAtTheLastEarlyWinter: z.number().optional(),
  // Embargo (R-391): the last turn whose Early Winter an Embargo laid on this realm covers. Optional, so an
  // older save meets it
  _embargoedUntil: z.number().optional(),
  _botStall: z.number().optional(),
  _botWar: z.record(z.string(), z.object({ since: z.number().optional(), peaceAt: z.number().optional() })).optional(),
  // the battles this realm's heroes led in the turn just played, as its report told them (ABattleAHeroLed, in
  // src/engine/world/the-news-the-world-keeps-of-each-battle-between-two-realms.ts)
  _theBattlesItsHeroesLed: z
    .array(
      z.object({
        t: z.number(),
        p: z.number(),
        o: z.number().nullable(),
        h: z.number(),
        a: z.number(),
        w: z.number(),
        n: z.number(),
        l: z.number(),
        s: z.number(),
      }),
    )
    .optional(),
  // R-462: the steps along the ley this realm's heroes took in the turn just played, as its report told them
  // (AStepAlongTheLey, in src/engine/world/the-steps-along-the-ley-a-realms-heroes-took-in-the-turn-just-played.ts).
  // Optional, so an older save meets it
  _theStepsAlongTheLeyItsHeroesTook: z.array(z.object({ t: z.number(), h: z.number(), p: z.number() })).optional(),
  // the battles between two realms this realm fought, as its report told them, kept as the world keeps their news (R-242)
  _botBattlesItFought: z
    .array(
      z.object({
        t: z.number(),
        p: z.number(),
        a: z.number(),
        d: z.number(),
        w: z.number(),
        al: z.number(),
        dl: z.number(),
      }),
    )
    .optional(),
  discoveries: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        category: z.string(),
        desc: z.string(),
        turnDiscovered: z.number(),
        // the Grand Design's discovery: the province its Wonder stands in
        provinceId: z.number().optional(),
        provinceName: z.string().optional(),
      }),
    )
    .optional(),
  pendingDiscoveryChoices: z
    .array(
      z.object({
        key: z.string(),
        turn: z.number(),
        charId: z.number(),
        charName: z.string(),
        category: z.string(),
        options: z.array(z.string()),
      }),
    )
    .optional(),
  forgottenDiscoveries: z.array(z.string()).optional(),
  _knownWeak: z.record(z.string(), z.boolean()).optional(),
  _lairRumours: z
    .record(
      z.string(),
      z.object({
        turn: z.number(),
        gold: z.number(),
        items: z.array(z.string()),
        stolen: z.array(z.string()),
        wields: z.array(z.string()),
      }),
    )
    .optional(),
  _itemsFoundByCat: z
    .object({
      trinket: z.number().optional(),
      helm: z.number().optional(),
      ring: z.number().optional(),
      amulet: z.number().optional(),
      cloak: z.number().optional(),
      weapon: z.number().optional(),
      shield: z.number().optional(),
      armour: z.number().optional(),
      combat: z.number().optional(),
    })
    .optional(),
  _graveIntel: z
    .record(
      z.string(),
      z.object({
        turn: z.number(),
        detail: z.array(z.object({ k: z.string(), n: z.number() })).nullable(),
        detailTurn: z.number().nullable(),
        detailPartial: z.boolean(),
      }),
    )
    .optional(),
  _resurrectableMonarchId: z.number().nullable().optional(),
  // where each of its kings lies who passed beyond recall when a later king fell (his grave left the graveyard): its
  // ancestors still watch there (R-384); none in an older save, or while no king of it has passed so
  _gravesOfItsKingsBeyondRecall: z.array(z.object({ id: CharacterIdSchema, location: ProvinceIdSchema })).optional(),
  conceded: z.boolean().optional(),
  concededTurn: z.number().optional(),
  // the turn a realm that conceded left the world (R-576: its land, heroes, units and captives settled, once only).
  // None on a realm that conceded: it is due, at the next turn's start. Optional, so an older save meets it
  leftTheWorldOnTurn: z.number().optional(),
  // the rivals its watch caught prying: written by older builds, read by nothing; kept so an older save still loads
  _spiedOnThisTurn: z
    .array(
      z.object({
        provId: z.number(),
        provName: z.string(),
        byPlayer: z.number(),
        byName: z.string(),
        turn: z.number(),
      }),
    )
    .optional(),
  _botSpyMemo: z.record(z.string(), z.number()).optional(),
  _eliminated: z.boolean().optional(),
  _eliminatedTurn: z.number().optional(),
  botGrudges: z.array(z.number()).optional(),
  // a rival realm → the turn the bot let its grudge rest (the matrix holds it only empty)
  _botGrudgeTruce: z.record(z.string(), z.number()).optional(),
  // Fields live saves hold that the matrix's never do, each kept by its writer
  // the order of the realm's heroes on the player portal, as ids in text: the portal sends it with every submission
  // and the merge keeps it (the matrix's scripted realm never sends one)
  heroOrder: z.array(z.string()).optional(),
  // a realm the GM removed from the game in play (the GM page's removePlayer): it concedes
  _gmRemoved: z.boolean().optional(),
  // Fields a human realm's orders and the orders no bot gives save
  // the realm's Grand Design: the province its Wonder stands in, and the Wonder's name
  gdProvinceId: z.number().optional(),
  gdName: z.string().optional(),
});
export type Realm = z.infer<typeof RealmSchema>;

export const GraveSchema = z.object({
  id: CharacterIdSchema,
  name: z.string(),
  player: RealmIndexSchema.nullable(),
  race: z.string(),
  alignment: z.string(),
  temper: z.string(),
  skills: SkillLevelsSchema,
  maxHp: z.number().positive(),
  isKing: z.boolean(),
  killedOnTurn: z.number(),
  location: ProvinceIdSchema,
  served: z.array(z.number()),
  // the realms whose hero ever slew him, as his record held them when he fell (R-486). Optional, so an older save meets it
  slainBy: z.array(z.number()).optional(),
  // the realm that released the hero, if one did
  _releasedBy: z.number().nullable(),
  _monarch: z.boolean().optional(),
  _divineLost: z.boolean().optional(),
  // the realm whose hero took this Divine hero's soul, while it is bound (the soul taken: R-344, R-345)
  _soulBoundBy: z.number().int().optional(),
  // the turn the soul was freed, his return counted from it as if he had just fallen (R-346, R-347)
  _soulFreedOnTurn: z.number().int().optional(),
});
export type Grave = z.infer<typeof GraveSchema>;

export const MajorTitleHolderSchema = z.object({
  playerIndex: z.number().nullable(),
  charId: z.number().nullable(),
  merit: z.number(),
  prize: z.number(),
  name: z.string(),
});
export type MajorTitleHolder = z.infer<typeof MajorTitleHolderSchema>;

export const MinorTitleHolderSchema = z.object({
  charId: z.number(),
  playerIndex: z.number(),
  name: z.string(),
  perk: z.string(),
});
export type MinorTitleHolder = z.infer<typeof MinorTitleHolderSchema>;

export const MajorTitleSnapshotSchema = z.object({
  charId: z.number().nullable(),
  playerIndex: z.number().nullable(),
  kingdomLevel: z.boolean(),
});
export type MajorTitleSnapshot = z.infer<typeof MajorTitleSnapshotSchema>;

export const MinorTitleSnapshotSchema = z.object({ charId: z.number().nullable(), playerIndex: z.number().nullable() });
export type MinorTitleSnapshot = z.infer<typeof MinorTitleSnapshotSchema>;

export const MercenarySchema = ArmySchema.extend({ location: ProvinceIdSchema, isSea: z.boolean(), id: z.string() });
export type Mercenary = z.infer<typeof MercenarySchema>;

export const GameStateSchema = z.object({
  // the version of the save's shape: world generation writes it on a new world, and the upgrade
  // (src/engine/saves/upgrade-a-saved-game-and-check-it.ts) on a save from before it, which holds none (version 0)
  schemaVersion: z.number(),
  world: z.object({
    provinces: z.array(ProvinceSchema),
    cols: z.number(),
    rows: z.number(),
    seaPct: z.number(),
    // the provinces an Undead realm's hero has blighted, for good, whoever holds them (R-338 to R-340): Blight
    // the Land adds to it; a world with none blighted holds none
    blightedProvIds: z.array(z.number()).optional(),
    // the provinces an Undead realm took while consecrated, never holy again, whoever holds them (R-349)
    desecratedProvIds: z.array(z.number()).optional(),
  }),
  players: z.array(RealmSchema),
  characters: z.array(CharacterSchema),
  mercenaries: z.array(MercenarySchema),
  relations: z.record(z.string(), z.string()),
  // the first allied turn of each pair allied now, keyed as `relations` (R-278's gifts of friendship; version 3):
  // diplomacy writes it when a pair becomes allied and takes it away when they stop
  theTurnEachAllianceBegan: z.record(z.string(), z.number()),
  // the realms that declared each war standing now, keyed as `relations`, and the turn it began (R-279's just war;
  // version 3): diplomacy, and a war without warning, write it when a pair goes to war (one realm, or both that declared
  // in that turn) and take it away when they stop; a war of an older save has none
  theRealmsThatDeclaredEachWar: z.record(z.string(), z.object({ by: z.array(z.number()), inTheTurn: z.number() })),
  heroGraveyard: z.array(GraveSchema),
  turn: z.number(),
  phase: z.number(),
  maxTurns: z.number(),
  log: z.array(z.unknown()),
  // each hero's orders for the turn's five phases, cleared once the turn runs: a new game holds five nulls a hero
  turnOrders: z.record(z.string(), z.array(z.null())),
  nextItemId: z.number(),
  _awardedItems: z.array(z.string()),
  _lairNamesV3: z.boolean(),
  _lairNamesV2: z.boolean(),
  _maxHpV2: z.boolean(),
  _maxHpV3: z.boolean(),
  _guardiansV2: z.boolean(),
  _guardiansVer: z.number(),
  turnMode: z.object({
    mode: z.string(),
    time: z.string(),
    everyDays: z.number(),
    // the matrix plays every game by hand (mode 'manual'); a game on a deadline holds the next one's time
    nextDeadlineAt: z.string().nullable(),
    turnRanAt: z.string().nullable(),
  }),
  botDifficulty: z.string(),
  // required: Turn 0 writes it, and version 2's step gives an older save without it "normal", what a game without it
  // played as
  botDiplomacy: z.string(),
  // (read by the realm's view, for its diplomacy) Safe Start: no diplomacy before turn SAFE_START_TURN; the
  // matrix's games don't set it
  safeStart: z.boolean().optional(),
  // (R-255) world generation writes it on every new game: true when the game begins with three realms or fewer
  // (computer realms counted), which may then only declare war; a game saved before R-255 holds none and keeps its
  // diplomacy
  diplomacyWarOnly: z.boolean().optional(),
  // an older save's count of the heroes' "(wandering)" tags taken off; the turn keeps it on its context, and takes this
  // off at its start
  _nameRepairs: z.number().optional(),
  _titleHolders: z
    .object({
      throne: MajorTitleHolderSchema.optional(),
      vault: MajorTitleHolderSchema.optional(),
      marshal: MajorTitleHolderSchema.optional(),
      sea: MajorTitleHolderSchema.optional(),
      monster: MajorTitleHolderSchema.optional(),
      lore: MajorTitleHolderSchema.optional(),
      arch: MajorTitleHolderSchema.optional(),
      hiero: MajorTitleHolderSchema.optional(),
      necro: MajorTitleHolderSchema.optional(),
      spy: MajorTitleHolderSchema.optional(),
      carto: MajorTitleHolderSchema.optional(),
      beast: MajorTitleHolderSchema.optional(),
      wild: MajorTitleHolderSchema.optional(),
    })
    .optional(),
  _minorHolders: z
    .object({
      duelist: MinorTitleHolderSchema.optional(),
      marksman: MinorTitleHolderSchema.optional(),
      strategist: MinorTitleHolderSchema.optional(),
      swift: MinorTitleHolderSchema.optional(),
      seawolf: MinorTitleHolderSchema.optional(),
      shadow: MinorTitleHolderSchema.optional(),
      cutpurse: MinorTitleHolderSchema.optional(),
      naturalist: MinorTitleHolderSchema.optional(),
      loreseeker: MinorTitleHolderSchema.optional(),
      trailblazer: MinorTitleHolderSchema.optional(),
      colossus: MinorTitleHolderSchema.optional(),
      champion: MinorTitleHolderSchema.optional(),
      hostleader: MinorTitleHolderSchema.optional(),
      cavalier: MinorTitleHolderSchema.optional(),
      relichunter: MinorTitleHolderSchema.optional(),
      castellan: MinorTitleHolderSchema.optional(),
      warlock: MinorTitleHolderSchema.optional(),
      beastmaster: MinorTitleHolderSchema.optional(),
      ironclad: MinorTitleHolderSchema.optional(),
      widowmaker: MinorTitleHolderSchema.optional(),
    })
    .optional(),
  // the Spymaster's ledger of the turn's espionage: the turn clears it before the save (R-508), so only an older save
  // holds one (each act as words), which the next turn's start wipes
  _espionageLedger: z
    .array(
      z.object({
        byPi: z.number(),
        charId: z.number(),
        charName: z.string(),
        isKing: z.boolean(),
        provId: z.number(),
        kind: z.string(),
      }),
    )
    .optional(),
  _guardianHpV2: z.boolean().optional(),
  // a world whose barrows and ritual sites are found as lairs are (R-532): a new world from its making, a running
  // game's save once it is mended (each realm then knows the sites in the provinces it held)
  _sitesHeldKnownV1: z.boolean().optional(),
  _phaseSkillSnapshot: z.record(z.string(), SkillLevelsSchema).optional(),
  _pendingRises: z.array(z.unknown()).optional(),
  _titleGainsByPlayer: z
    .record(
      z.string(),
      z.array(
        z.object({
          scope: z.string(),
          key: z.string(),
          name: z.string(),
          charName: z.string().nullable(),
          kingdomName: z.string(),
          kingdomLevel: z.boolean().optional(),
          perk: z.string(),
          req: z.string(),
          initial: z.boolean(),
        }),
      ),
    )
    .optional(),
  _titleLossesByPlayer: z
    .record(
      z.string(),
      z.array(
        z.object({
          scope: z.string(),
          key: z.string(),
          name: z.string(),
          kingdomLevel: z.boolean(),
          vacant: z.boolean(),
          newHolderIndex: z.number().nullable(),
          newHolderName: z.string().nullable(),
          newCharName: z.string().nullable(),
        }),
      ),
    )
    .optional(),
  _titlesSnapshot: z
    .object({
      major: z.object({
        throne: MajorTitleSnapshotSchema,
        vault: MajorTitleSnapshotSchema,
        marshal: MajorTitleSnapshotSchema,
        sea: MajorTitleSnapshotSchema,
        monster: MajorTitleSnapshotSchema,
        lore: MajorTitleSnapshotSchema,
        arch: MajorTitleSnapshotSchema,
        hiero: MajorTitleSnapshotSchema,
        necro: MajorTitleSnapshotSchema,
        spy: MajorTitleSnapshotSchema,
        carto: MajorTitleSnapshotSchema,
        beast: MajorTitleSnapshotSchema,
        wild: MajorTitleSnapshotSchema,
      }),
      minor: z.object({
        duelist: MinorTitleSnapshotSchema,
        marksman: MinorTitleSnapshotSchema,
        strategist: MinorTitleSnapshotSchema,
        swift: MinorTitleSnapshotSchema,
        seawolf: MinorTitleSnapshotSchema,
        shadow: MinorTitleSnapshotSchema,
        cutpurse: MinorTitleSnapshotSchema,
        naturalist: MinorTitleSnapshotSchema,
        loreseeker: MinorTitleSnapshotSchema,
        trailblazer: MinorTitleSnapshotSchema,
        colossus: MinorTitleSnapshotSchema,
        widowmaker: MinorTitleSnapshotSchema,
        champion: MinorTitleSnapshotSchema,
        hostleader: MinorTitleSnapshotSchema,
        cavalier: MinorTitleSnapshotSchema,
        beastmaster: MinorTitleSnapshotSchema,
        ironclad: MinorTitleSnapshotSchema,
        relichunter: MinorTitleSnapshotSchema,
        castellan: MinorTitleSnapshotSchema,
        warlock: MinorTitleSnapshotSchema,
      }),
      wasPublic: z.boolean(),
    })
    .optional(),
  _phSeq: z.number().optional(),
  // (read by the Grand Heist) the parcels Send Item puts on the road this turn, which the couriers deliver
  // after the phases (a save holds the list empty): whom each is bound for, its items, who sent it and the realm he
  // serves (R-581)
  _itemDeliveries: z
    .array(
      z.object({
        toId: CharacterIdSchema,
        items: z.array(ItemSchema),
        fromName: z.string().optional(),
        fromPlayer: RealmIndexSchema.optional(),
      }),
    )
    .optional(),
  reckoningDecaySteps: z.number().optional(),
  reckoning: z
    .object({
      by: z.number(),
      bloc: z.array(z.number()),
      calledTurn: z.number(),
      resolveAtTurn: z.number(),
      thrPct: z.number(),
    })
    .optional(),
  gameOver: z
    .object({
      // no winner when every realm conceded; a win by elimination is not by the Reckoning
      winner: z.number().nullable(),
      byReckoning: z.boolean().optional(),
      byElimination: z.boolean().optional(),
      turn: z.number(),
      standings: z.array(
        z.object({
          index: z.number(),
          name: z.string(),
          color: z.string(),
          alignment: z.string(),
          score: z.number(),
          titles: z.array(z.string()),
          relics: z.number(),
        }),
      ),
      _announced: z.boolean(),
      byConcession: z.boolean().optional(),
    })
    .optional(),
  _battleNews: z
    .array(
      z.object({
        t: z.number(),
        p: z.number(),
        a: z.number(),
        d: z.number(),
        w: z.number(),
        al: z.number(),
        dl: z.number(),
      }),
    )
    .optional(),
  // Fields live saves hold that the matrix's never do, each kept by its writer
  // each Philosopher's Stone worked and gone from the world: its name, the turn, the hero and his realm
  _destroyedItems: z
    .array(z.object({ name: z.string(), turn: z.number(), by: z.string(), player: z.number() }))
    .optional(),
  // the realms the GM removed since the last turn (the GM page's removePlayer); the next turn tells and clears them
  _gmRemovedRealms: z.array(z.number()).optional(),
  // a game the GM put away (the GM page's setGameArchived), and when, as an ISO time; restoring it clears both
  archived: z.boolean().optional(),
  archivedAt: z.string().optional(),
});
/** A game's state: as its save's schema has it, but for the heroes' orders, which the turn fills while it runs. */
export type GameState = Omit<z.infer<typeof GameStateSchema>, 'turnOrders'> & { turnOrders: TheTurnsOrders };
/** A minor title's key (`duelist`, …), as the turn keeps its holder. */
export type MinorTitleKey = keyof NonNullable<GameState['_minorHolders']>;
