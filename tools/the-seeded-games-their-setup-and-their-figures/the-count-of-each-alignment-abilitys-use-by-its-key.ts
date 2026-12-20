// The count of each alignment ability's use by its key (B-17c): how the balance matrix counts, per realm per game, the
// use of each of the 99 alignment abilities (ALIGNMENT_ABILITIES, src/content/alignment-abilities-their-keys-names-
// numbers-and-words.ts). Each key has one counting rule, and a key with none fails to compile (`satisfies
// Record<AlignmentAbilitySlug, …>`):
// - by a line's kind: each line of one of its kinds, for the realm the line names in a given place (Terror's lines:
//   the realm whose Terror it is, which their fact names since B-09f; see WhereALineNamesTheRealm);
// - by an order that takes effect: each line its order writes when it does, for the realm of its actor (a line the
//   turn writes when it refuses the order is of another kind, and is no use: A14, a maintainer, 29 November);
// - by a fact: what a line's fact records (a gold sum, the realm that declared, the heroes who fought);
// - from the state: the ability's effect as the saved world shows it at the turn's end, or how it moved over the turn;
// - a stand-in from the state: what the world holds where the ability could act (companies held, beasts led), not its
//   use: B-17e treats it as not used, by name;
// - at the set-up: once for each realm the world is made with it;
// - not countable yet: the events and the state don't show its use (the reason given).
// A use is an act or the ability's own effect taking place (the run's decision, 28 November). Only the realms of the
// ability's alignment count (the undead hero in a duel: his own alignment). The count reads the
// kinds, the facts and the state, never the words players read (BOT-S6), and it changes nothing: every-realm.ts
// gathers it beside each game's reports, outside the baselines (the statistics report is B-17d's).
import { theBarrowsARealmHolds } from '../../src/engine/rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts';
import {
  ALIGNMENT_ABILITIES,
  THE_ALIGNMENT_ORDERS,
  THE_RACE_THE_RISEN_DEAD_ARE_MADE_AS,
  type AlignmentAbilitySlug,
} from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { doesTheWoodProvideForACompany } from '../../src/engine/rules-on-plain-values/the-chance-a-practice-alone-raises-a-skill-and-the-price-and-wage-a-druid-or-a-host-leader-cuts.ts';
import {
  BEAST_CMD_TYPES,
  getDruidLevel,
  theDruidAMasteryReads,
} from '../../src/engine/rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { SKILL_BENEFIT_CAP } from '../../src/engine/rules-on-plain-values/the-level-a-heros-skill-counts-at-and-his-items-each-name-once.ts';
import { theAlliesWhoseSightARealmShares } from '../../src/engine/rules-on-plain-values/a-good-realm-and-its-ally-share-their-sight-of-the-realms-both-are-at-war-with-and-have-met.ts';
import type { LineFact } from '../../src/engine/turn/events-and-their-audiences.ts';

/** A company as the count reads it. */
interface ACompany {
  readonly type?: string;
  readonly race?: string;
}
/** A hero as the count reads him. */
interface AHero {
  readonly id: number;
  readonly name?: string;
  readonly player?: number | null;
  readonly alive?: boolean;
  readonly alignment?: string;
  readonly skills?: Readonly<Record<string, number>>;
  readonly armies?: readonly ACompany[];
  /** The vow he holds (B-09b), as the save holds it. */
  readonly vow?: string;
  /** The province he stands in, by its id (B-09i: The Wood Provides). */
  readonly location?: number;
}
/** The saved world as the count reads it. */
export interface TheWorldAsTheCountReadsIt {
  readonly players: readonly { readonly alignment?: string; readonly _encountered?: readonly number[] }[];
  readonly characters?: readonly AHero[];
  /** The graves of the fallen heroes, each with the realm he served when he died (B-09j: the ancestors' watch). */
  readonly heroGraveyard?: readonly { readonly player?: number | null }[];
  readonly relations?: Readonly<Record<string, string>>;
  readonly world?: {
    /** By id (a province's place in the list is its id). */
    readonly provinces?: readonly {
      readonly owner?: number | null;
      /** Its ground (B-09i: The Wood Provides). */
      readonly terrain?: string;
      readonly battleGraves?: readonly unknown[];
      readonly features?: readonly ({ readonly barrow?: boolean } | null)[];
      readonly garrisonArmies?: readonly { readonly _isSkeletal?: boolean }[];
    }[];
    /** The provinces blighted for good (B-09h). */
    readonly blightedProvIds?: readonly number[];
  };
}
/** A line of the turn as the count reads it: its kind, its fact, the realms and heroes it names (its own hero, as emit
 *  files the hero whose order is resolving, and a line's many heroes, such as a battle's), and its province. */
export interface ALineAsTheCountReadsIt {
  readonly kind: LineFact['kind'] | null;
  readonly fact?: LineFact;
  readonly actor: number | null;
  readonly targets: readonly (number | null)[];
  readonly charId?: number | null;
  readonly charIds: readonly number[] | null;
  readonly provinceId?: number | null;
}
/** What one turn gives the count: the world before and after it, and its lines. */
export interface ATurnAsTheCountReadsIt {
  readonly before: TheWorldAsTheCountReadsIt;
  readonly after: TheWorldAsTheCountReadsIt;
  readonly lines: readonly ALineAsTheCountReadsIt[];
}

/** Where a line names the realm whose use it is: its actor, its first or its second target (a battle's lines name the
 *  attacker's realm first and the defender's second), each realm it names, or each but its actor (a battle's actor is
 *  its attacker: the defender's realm, whether or not the attacker has one). Terror's lines name the realm whose
 *  Terror it is in their fact (B-09f). The realm of the hero it names: the
 *  realm of each hero of the world as the turn begins by the name in its fact (a line a battle tells has the battle's
 *  actor, whoever's hero it names). */
type WhereALineNamesTheRealm =
  | 'its actor'
  | 'its first target'
  | 'its second target'
  | 'each realm it names'
  | 'each realm it names but its actor'
  | 'the realm whose Terror it is'
  | 'the realm of the hero it names';
/** The orders whose lines the count reads: the six alignment orders, and a Research. */
type AnOrderTheCountReads = (typeof THE_ALIGNMENT_ORDERS)[keyof typeof THE_ALIGNMENT_ORDERS]['key'] | 'research';

interface CountedByALinesKind {
  readonly by: "a line's kind";
  readonly lines: readonly { readonly kind: LineFact['kind']; readonly realm: WhereALineNamesTheRealm }[];
}
/** A line an order writes when it takes effect. */
interface ALineAnOrderWritesWhenItTakesEffect {
  readonly kind: LineFact['kind'];
  /** The line is written twice for one use (the king's line and the hired hero's own): one use for each hero its fact
   *  names. */
  readonly oneUseForEachHeroItNames?: true;
}
interface CountedByAnOrderThatTakesEffect {
  readonly by: 'an order that takes effect';
  /** The order whose lines these are: it names the rule's order, and countATurn doesn't read it (the lines alone say
   *  that an order took effect). */
  readonly order: AnOrderTheCountReads;
  /** The lines it writes when it takes effect: each a use, for the realm of its actor. */
  readonly takesEffectIn: readonly ALineAnOrderWritesWhenItTakesEffect[];
  /** The lines the turn writes when it refuses it, each order once: no use. countATurn doesn't read them (a refusal is
   *  of no kind it counts); the tests do, a unit case for each and the static test against its resolver. */
  readonly isRefusedIn: readonly LineFact['kind'][];
}
interface CountedByAFact {
  readonly by: 'a fact';
  readonly kind: LineFact['kind'];
  /** The realms whose use the line records, one entry a use. */
  readonly uses: (line: ALineAsTheCountReadsIt, turn: ATurnAsTheCountReadsIt) => readonly number[];
  /** Counted by the hero's own alignment, not his realm's. */
  readonly byTheHerosOwnAlignment?: true;
}
interface CountedFromTheState {
  readonly by: 'the state';
  /** The realm's uses in the turn. */
  readonly uses: (turn: ATurnAsTheCountReadsIt, realm: number) => number;
}
interface AStandInFromTheState {
  readonly by: 'a stand-in from the state';
  /** What the world holds where the ability could act, in the turn. */
  readonly holds: (turn: ATurnAsTheCountReadsIt, realm: number) => number;
  /** Why it is a stand-in, and what its use would be. */
  readonly why: string;
}
interface CountedAtTheSetUp {
  readonly by: 'the set-up';
  /** What the world is made with. */
  readonly what: string;
}
interface NotCountableYet {
  readonly by: 'not countable yet';
  readonly why: string;
}
/** How an ability's use is counted. */
export type HowAnAbilitysUseIsCounted =
  | CountedByALinesKind
  | CountedByAnOrderThatTakesEffect
  | CountedByAFact
  | CountedFromTheState
  | AStandInFromTheState
  | CountedAtTheSetUp
  | NotCountableYet;

/** A fact rule over the lines of one kind, its fact typed as that kind's. */
function byAFact<K extends LineFact['kind']>(
  kind: K,
  uses: (
    fact: Extract<LineFact, { kind: K }>,
    line: ALineAsTheCountReadsIt,
    turn: ATurnAsTheCountReadsIt,
  ) => readonly number[],
  byTheHerosOwnAlignment?: true,
): CountedByAFact {
  // The guard takes `unknown`: compared with the union of every line's fact, its narrowed type is past what the type
  // checker will weigh (TS2859) once the facts are as many as they are.
  const isOfTheKind = (fact: unknown): fact is Extract<LineFact, { kind: K }> =>
    typeof fact === 'object' && fact !== null && 'kind' in fact && fact.kind === kind;
  return {
    by: 'a fact',
    kind,
    uses: (line, turn) => (isOfTheKind(line.fact) ? uses(line.fact, line, turn) : []),
    ...(byTheHerosOwnAlignment ? { byTheHerosOwnAlignment } : {}),
  };
}

const theRealmOfALinesActor = (line: ALineAsTheCountReadsIt): readonly number[] =>
  line.actor === null ? [] : [line.actor];

/** A line an Explore writes, whatever it finds (B-09j: the Pagan alignment skill). */
const isALineOfAnExplore = (
  fact: LineFact | undefined,
): fact is Extract<
  LineFact,
  {
    kind:
      | 'a hero explores a province and discovers a site'
      | 'a hero explores a province and uncovers several sites'
      | 'a hero explores a province and finds no new site';
  }
> =>
  fact?.kind === 'a hero explores a province and discovers a site' ||
  fact?.kind === 'a hero explores a province and uncovers several sites' ||
  fact?.kind === 'a hero explores a province and finds no new site';

/** The zeal lines: the attacker's (a battle's, a lair's), the defender's (the consecrated ground's own line went in
 *  B-09d). */
const THE_ZEAL_LINES: CountedByALinesKind = {
  by: "a line's kind",
  lines: [
    { kind: "the attacker's forces fight with fanatical zeal", realm: 'its first target' },
    { kind: "the attacker's troops fight with fanatical zeal", realm: 'its first target' },
    { kind: "the defender's forces fight with fanatical zeal", realm: 'its second target' },
  ],
};

/** The companies a realm's living heroes lead, with their leaders. */
const theCompaniesARealmLeads = (world: TheWorldAsTheCountReadsIt, realm: number) =>
  (world.characters ?? [])
    .filter((c) => c.player === realm && c.alive === true)
    .flatMap((hero) => (hero.armies ?? []).map((company) => ({ hero, company })));

/** A duel before a battle: each Undead hero of the two who fight it (the fact's challenger and challenged, found among
 *  the heroes the battle's line lists). Personal combat in a lair or an encounter (no duel before a battle) isn't
 *  counted. */
const theUndeadHeroesInADuel = (
  fact: Extract<LineFact, { kind: 'a personal duel before the battle begins' }>,
  line: ALineAsTheCountReadsIt,
  turn: ATurnAsTheCountReadsIt,
): readonly number[] =>
  (line.charIds ?? []).flatMap((id) => {
    const hero = (turn.before.characters ?? []).find((c) => c.id === id);
    const duels = hero?.name !== undefined && (hero.name === fact.challengerName || hero.name === fact.challengedName);
    return duels && hero.alignment === 'Undead' && typeof hero.player === 'number' ? [hero.player] : [];
  });

/** A force drawn up for a battle between heroes, its header naming its commander's Tactical: its commander, found by
 *  his name among the heroes before the turn, when his trained Tactical is one Good's alignment skill raises (from its
 *  row's least level to below the ceiling, where a level more counts). */
const theCommandersWhoseTacticalTheirRealmRaises = (
  fact: Extract<LineFact, { kind: 'a force drawn up for battle' }>,
  _line: ALineAsTheCountReadsIt,
  turn: ATurnAsTheCountReadsIt,
): readonly number[] => {
  const theForce = fact.theForce;
  if (theForce.kind !== 'a hero, with the realm he serves' || !theForce.servesARealm) return [];
  if (fact.howItComesOn?.tacticalLevel == null) return [];
  const theRow = ALIGNMENT_ABILITIES['good-alignment-skill'];
  return (turn.before.characters ?? []).flatMap((c) => {
    const trained = c.skills?.[theRow.theSkillItRaises] ?? 0;
    return c.name === theForce.heroName &&
      typeof c.player === 'number' &&
      trained >= theRow.theNumbers.theLeastTrainedLevel.value &&
      trained < SKILL_BENEFIT_CAP
      ? [c.player]
      : [];
  });
};

/** The White a Bless's ward counts to (workBlessProvince: 50% + 5% a level, counted to level 5). */
const THE_LEVEL_A_BLESSS_WARD_COUNTS_TO = 5;
/** A Bless whose ward counts its caster's White (B-09d): the caster, found by his name among the heroes before the
 *  turn, when his trained White is one Divine's alignment skill raises and the ward counts the level more (from its
 *  row's least level to below the ward's count of 5). */
const theCastersWhoseWhiteTheirRealmRaises = (
  fact: Extract<LineFact, { kind: 'a province is blessed and warded' }>,
  _line: ALineAsTheCountReadsIt,
  turn: ATurnAsTheCountReadsIt,
): readonly number[] => {
  const theRow = ALIGNMENT_ABILITIES['divine-alignment-skill'];
  return (turn.before.characters ?? []).flatMap((c) => {
    const trained = c.skills?.[theRow.theSkillItRaises] ?? 0;
    return c.name === fact.heroName &&
      typeof c.player === 'number' &&
      trained >= theRow.theNumbers.theLeastTrainedLevel.value &&
      trained < THE_LEVEL_A_BLESSS_WARD_COUNTS_TO
      ? [c.player]
      : [];
  });
};
/** A skeletal company Skeletal Armies raises from the graves (B-09g, R-330): the caster, found by his name among the
 *  heroes before the turn, when his trained Necromancy is one Undead's alignment skill raises (from its row's least
 *  level): the cast's chance read the level more, and so did the count it raises. */
const theCastersWhoseNecromancyTheirRealmRaises = (
  fact: Extract<LineFact, { kind: 'a skeletal company rises from the graves' }>,
  _line: ALineAsTheCountReadsIt,
  turn: ATurnAsTheCountReadsIt,
): readonly number[] => {
  const theRow = ALIGNMENT_ABILITIES['undead-alignment-skill'];
  return (turn.before.characters ?? []).flatMap((c) => {
    const trained = c.skills?.[theRow.theSkillItRaises] ?? 0;
    return c.name === fact.heroName &&
      typeof c.player === 'number' &&
      trained >= theRow.theNumbers.theLeastTrainedLevel.value
      ? [c.player]
      : [];
  });
};
/** A skeletal company Skeletal Armies raises from the graves while the caster's realm holds a barrow (B-09h, R-335): the
 *  caster, found by his name among the heroes before the turn, when his trained Necromancy is one the barrows raise
 *  (from its row's least level) and his realm holds a barrow as the turn begins: the cast's chance and its count read
 *  the levels more. */
const theCastersWhoseNecromancyTheirBarrowsRaise = (
  fact: Extract<LineFact, { kind: 'a skeletal company rises from the graves' }>,
  line: ALineAsTheCountReadsIt,
  turn: ATurnAsTheCountReadsIt,
): readonly number[] => {
  const theRow = ALIGNMENT_ABILITIES['barrows-strengthen-the-necromancers'];
  return theCastersWhoseNecromancyTheirRealmRaises(fact, line, turn).filter(
    (realm) =>
      theBarrowsARealmHolds(turn.before.world?.provinces, realm) > 0 &&
      (turn.before.characters ?? []).some(
        (c) =>
          c.name === fact.heroName &&
          (c.skills?.[theRow.theSkillItRaises] ?? 0) >= theRow.theNumbers.theLeastTrainedLevel.value,
      ),
  );
};
/** A sworn hero's vow lifting his skills for a personal combat, for the vow given (B-09b: the Quest at a lair, the
 *  Champion against another hero): the realm of the hero the line names, found by his name among the heroes before the
 *  turn, when his vow is the one given. */
const theRealmOfAHeroWhoseVowLiftsHisSkills =
  (theVow: string) =>
  (
    fact: Extract<LineFact, { kind: "a sworn hero's vow lifts his skills for the fight" }>,
    _line: ALineAsTheCountReadsIt,
    turn: ATurnAsTheCountReadsIt,
  ): readonly number[] =>
    fact.theVow !== theVow
      ? []
      : (turn.before.characters ?? []).flatMap((c) =>
          c.name === fact.heroName && typeof c.player === 'number' ? [c.player] : [],
        );

/** How each alignment ability's use is counted, by its key. */
export const HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED = {
  'neutral-trade': byAFact('a realm collects its taxes', (fact, line) =>
    fact.neutralTrade > 0 ? theRealmOfALinesActor(line) : [],
  ),
  'consecrated-ground-tax': byAFact('a realm collects its taxes', (fact, line) =>
    fact.consecratedGround > 0 ? theRealmOfALinesActor(line) : [],
  ),
  // each recruit order that musters a company as a Veteran on the realm's consecrated ground
  'blessed-levies': byAFact('a hero recruits companies', (fact, line) =>
    fact.blessedLevies > 0 ? theRealmOfALinesActor(line) : [],
  ),
  'holy-defence': {
    by: "a line's kind",
    lines: [
      { kind: "the defender's host defends holy ground", realm: 'each realm it names but its actor' },
      { kind: 'the defenders of a province defend holy ground', realm: 'each realm it names but its actor' },
    ],
  },
  // a Divine side's line in a battle against an Evil or Undead realm's forces (the garrison's: the defenders')
  'smite-the-unholy': {
    by: "a line's kind",
    lines: [
      { kind: "the attacker's host smites the unholy", realm: 'its actor' },
      { kind: "the defender's host smites the unholy", realm: 'each realm it names but its actor' },
      { kind: "a realm's garrison smites the unholy", realm: 'each realm it names but its actor' },
    ],
  },
  // a Divine side's line in a battle against the forces of a realm its crown crusades against, when the crusade's factor
  // is the one that counts (R-285; the garrison's: the defenders')
  'a-divine-realms-hosts-on-crusade': {
    by: "a line's kind",
    lines: [
      { kind: "the attacker's host fights a crusade", realm: 'its actor' },
      { kind: "the defender's host fights a crusade", realm: 'each realm it names but its actor' },
      { kind: "a realm's garrison fights a crusade", realm: 'each realm it names but its actor' },
    ],
  },
  // each catch the Hounds of God make sure of: a chaser of a Divine realm runs down a hero of a realm it crusades against
  'hounds-of-god': {
    by: "a line's kind",
    lines: [{ kind: 'the Hounds of God run a quarry down', realm: 'its actor' }],
  },
  // each battle on holy ground whose dead the Last Rites lay to rest: the realm that held the field, which the battle's
  // lines name beside the attacker (B-09e)
  'the-last-rites': {
    by: "a line's kind",
    lines: [{ kind: 'the Last Rites lay the dead of a battle to rest', realm: 'each realm it names but its actor' }],
  },
  // each hero a fight's opening fills with holy wrath: the realm of the hero the line names, found by his name among the
  // heroes before the turn
  'holy-wrath': byAFact('holy wrath fills a hero for the fight', (fact, _line, turn) =>
    (turn.before.characters ?? []).flatMap((c) =>
      c.name === fact.heroName && typeof c.player === 'number' ? [c.player] : [],
    ),
  ),
  'zeal-of-a-divine-realm': THE_ZEAL_LINES,
  'zeal-of-a-good-realm': THE_ZEAL_LINES,
  'zeal-of-a-druidic-realm': THE_ZEAL_LINES,
  'zeal-of-a-neutral-realm': THE_ZEAL_LINES,
  'zeal-of-a-pagan-realm': THE_ZEAL_LINES,
  'zeal-of-an-evil-realm': THE_ZEAL_LINES,
  'zeal-of-an-undead-realm': THE_ZEAL_LINES,
  // a side's lines name both realms of the battle: an Evil realm against an Evil realm, both counted (a garrison's,
  // R-313: the defenders')
  'savage-fury': {
    by: "a line's kind",
    lines: [
      { kind: "the attacker's monsters are driven to savage fury", realm: 'its first target' },
      { kind: "a side's monsters are driven to savage fury", realm: 'each realm it names' },
      { kind: "a realm's garrison's monsters are driven to savage fury", realm: 'each realm it names but its actor' },
    ],
  },
  // B-09f: in Monster country, the attacker's line names him first; a side's, both realms; a garrison's, the defenders
  'dominion-of-the-pits': {
    by: "a line's kind",
    lines: [
      { kind: "the attacker's host fights in its dominion of the pits", realm: 'its first target' },
      { kind: "a side's host fights in its dominion of the pits", realm: 'each realm it names' },
      { kind: "a realm's garrison fights in its dominion of the pits", realm: 'each realm it names but its actor' },
    ],
  },
  // B-09f: each capture of consecrated ground where a company of the realm's column rises, the realm that takes it
  // (only the realms of its alignment count: an Undead column's rise is not this ability's)
  'casting-down-the-altars': byAFact("a conquering column casts down a province's altars", (fact, line) =>
    fact.unitsThatRose.length > 0 && line.actor !== null ? [line.actor] : [],
  ),
  // R-304: each hero of the realm who leads more beasts at the turn's end than his trained Druid level, which only
  // Beast-masters allows (only the realms of its alignment count)
  'the-beast-masters-of-an-evil-realm': {
    by: 'the state',
    uses: (turn, realm) =>
      (turn.after.characters ?? []).filter(
        (hero) =>
          hero.player === realm &&
          hero.alive === true &&
          (hero.armies ?? []).filter((a) => a.type !== undefined && BEAST_CMD_TYPES.has(a.type)).length >
            (hero.skills?.['druid'] ?? 0),
      ).length,
  },
  // B-09i, R-355: each hero of the realm who leads, at the turn's end, a living beast his trained Druid stands above
  // its need (only the realms of its alignment count: the +40% share is theirs)
  'beast-mastery': {
    by: 'the state',
    uses: (turn, realm) =>
      (turn.after.characters ?? []).filter(
        (hero) =>
          hero.player === realm &&
          hero.alive === true &&
          (hero.armies ?? []).some(
            (a) =>
              a.type !== undefined &&
              BEAST_CMD_TYPES.has(a.type) &&
              (hero.skills?.['druid'] ?? 0) > getDruidLevel(a.type),
          ),
      ).length,
  },
  // B-09i, R-357: each hero of the realm who leads more beasts at the turn's end than his Druid (trained, with the
  // creed's level, R-356), which only Beast-friend allows (only the realms of its alignment count)
  'beast-friend': {
    by: 'the state',
    uses: (turn, realm) =>
      (turn.after.characters ?? []).filter(
        (hero) =>
          hero.player === realm &&
          hero.alive === true &&
          (hero.armies ?? []).filter((a) => a.type !== undefined && BEAST_CMD_TYPES.has(a.type)).length >
            theDruidAMasteryReads(hero.skills?.['druid'] ?? 0, ALIGNMENT_ABILITIES['beast-friend'].alignment),
      ).length,
  },
  // B-09i, R-358: each hero of the realm who, at the turn's end, stands in forest or jungle leading a Creature company
  // the rule halves (only the realms of its alignment count)
  'the-wood-provides': {
    by: 'the state',
    uses: (turn, realm) =>
      (turn.after.characters ?? []).filter(
        (hero) =>
          hero.player === realm &&
          hero.alive === true &&
          (hero.armies ?? []).some(
            (a) =>
              a.type !== undefined &&
              doesTheWoodProvideForACompany(
                ALIGNMENT_ABILITIES['the-wood-provides'].alignment,
                turn.after.world?.provinces?.[hero.location ?? -1]?.terrain,
                a.type,
              ),
          ),
      ).length,
  },
  // B-09i, R-356: each hero of the realm who, at the turn's end, has trained Druid from the row's least level and leads a
  // living beast (his beast command, need and mastery read the level more)
  'druidic-alignment-skill': {
    by: 'the state',
    uses: (turn, realm) =>
      (turn.after.characters ?? []).filter(
        (hero) =>
          hero.player === realm &&
          hero.alive === true &&
          (hero.skills?.['druid'] ?? 0) >=
            ALIGNMENT_ABILITIES['druidic-alignment-skill'].theNumbers.theLeastTrainedLevel.value &&
          (hero.armies ?? []).some((a) => a.type !== undefined && BEAST_CMD_TYPES.has(a.type)),
      ).length,
  },
  // B-09j, R-385: each Explore of the turn by a hero of the realm whose trained Explorer the creed raises: from the row's
  // least level to below the level a skill counts at (the share it maps read the level more), found by his name among
  // the heroes before the turn
  'pagan-alignment-skill': {
    by: 'the state',
    uses: (turn, realm) => {
      const theRow = ALIGNMENT_ABILITIES['pagan-alignment-skill'];
      const raised = new Set(
        (turn.before.characters ?? []).flatMap((c) => {
          const trained = c.skills?.[theRow.theSkillItRaises] ?? 0;
          return c.player === realm &&
            trained >= theRow.theNumbers.theLeastTrainedLevel.value &&
            trained < SKILL_BENEFIT_CAP
            ? [c.name]
            : [];
        }),
      );
      return turn.lines.filter((line) => isALineOfAnExplore(line.fact) && raised.has(line.fact.heroName)).length;
    },
  },
  // B-09k item 3: each Research roll of the turn (a Sage's roll, or the hidden field's find that stands in for it) by a
  // hero of the realm whose trained Sage the creed raises: from the row's least level to below the level a skill counts
  // at (the chance reads the level more), found by his id (the line's own hero: emit files the hero whose order is
  // resolving there) among the heroes before the turn
  'neutral-alignment-skill': {
    by: 'the state',
    uses: (turn, realm) => {
      const theRow = ALIGNMENT_ABILITIES['neutral-alignment-skill'];
      const raised = new Set(
        (turn.before.characters ?? []).flatMap((c) => {
          const trained = c.skills?.[theRow.theSkillItRaises] ?? 0;
          return c.player === realm &&
            trained >= theRow.theNumbers.theLeastTrainedLevel.value &&
            trained < SKILL_BENEFIT_CAP
            ? [c.id]
            : [];
        }),
      );
      return turn.lines.filter(
        (line) =>
          (line.fact?.kind === "a Sage's discovery roll" ||
            line.fact?.kind === 'an unlooked-for discovery in a hidden field') &&
          line.charId != null &&
          raised.has(line.charId),
      ).length;
    },
  },
  // B-09l item 1 (R-399): each rise of the turn in Spy or Thief of a hero of the realm, in the field or by a Practice not
  // a mentor made certain (each was rolled at the doubled chance); the line's actor is his realm
  guilds: {
    by: 'the state',
    uses: (turn, realm) => {
      const theRow = ALIGNMENT_ABILITIES.guilds;
      const isOneOfItsSkills = (theSkill: string): boolean => theRow.theSkillsItRaises.some((s) => s === theSkill);
      return turn.lines.filter(
        (line) =>
          line.actor === realm &&
          ((line.fact?.kind === "a hero's skill rises through experience" && isOneOfItsSkills(line.fact.skill)) ||
            (line.fact?.kind === 'a hero practises a skill and improves' &&
              !line.fact.mentored &&
              isOneOfItsSkills(line.fact.skill))),
      ).length;
    },
  },
  // R-315: each Early Winter's tribute the realm takes, the realm that takes it
  'tribute-of-fear': {
    by: "a line's kind",
    lines: [{ kind: 'a realm takes its tribute of fear', realm: 'its actor' }],
  },
  // B-09g, R-325: each battle side whose skeletal companies it lifts
  'the-dead-fear-nothing': {
    by: "a line's kind",
    lines: [{ kind: "a side's dead fear nothing", realm: 'each realm it names' }],
  },
  // B-09k item 4: each battle side whose humanoid companies fight in Open ranks (only the realms of its alignment count)
  'open-ranks': {
    by: "a line's kind",
    lines: [{ kind: "a side's humanoid companies fight in open ranks", realm: 'each realm it names' }],
  },
  // B-09i item 8: each fee a hero of the realm earns by his healing, his realm
  'healers-fees': {
    by: "a line's kind",
    lines: [{ kind: "a hero's healing earns a fee", realm: 'its actor' }],
  },
  // B-09i item 9: each hero the wood mends at the turn's end, his realm
  'green-healing': {
    by: "a line's kind",
    lines: [{ kind: 'Green healing mends a hero in the wood', realm: 'its actor' }],
  },
  // B-09j item 2: each ritual site a hero of the realm wakes, his realm
  'the-rite-of-awakening': {
    by: "a line's kind",
    lines: [{ kind: 'a hero wakes a ritual site', realm: 'its actor' }],
  },
  // B-09j item 3: each ritual site a hero of the realm takes over by the Rite of Supplanting, his realm
  'the-rite-of-supplanting': {
    by: "a line's kind",
    lines: [{ kind: 'a hero supplants a ritual site', realm: 'its actor' }],
  },
  // B-09j item 9: each step a hero of the realm takes along the ley, his realm
  'the-rite-of-the-ley': {
    by: "a line's kind",
    lines: [{ kind: 'a hero steps along the ley', realm: 'its actor' }],
  },
  // B-09j item 11, R-384: each grave of a hero who served the realm when he died, at the turn's end (its watch)
  'the-ancestors-watch': {
    by: 'the state',
    uses: (turn, realm) => (turn.after.heroGraveyard ?? []).filter((g) => g.player === realm).length,
  },
  // B-09h item 6: each Early Winter's Grave Goods the realm takes, the realm that takes them
  'grave-goods': {
    by: "a line's kind",
    lines: [{ kind: 'a realm takes its grave goods', realm: 'its actor' }],
  },
  // B-09h item 7, R-342: each rise of an Undead king at a barrow, his realm
  lichdom: {
    by: "a line's kind",
    lines: [{ kind: 'an Undead king rises at a barrow', realm: 'its actor' }],
  },
  // B-09h item 8, R-344: each Divine hero's soul an Undead realm's hero binds, the slayer's realm
  'the-soul-is-taken': {
    by: "a line's kind",
    lines: [{ kind: "a Divine hero's soul is taken by an Undead realm's hero", realm: 'its actor' }],
  },
  // batch C item 8, R-489: each fallen hero an Undead realm's hero raises, who rises Undead (in his own creed already, or
  // made so), the caster's realm
  'the-fallen-rise-undead': {
    by: "a line's kind",
    lines: [{ kind: 'a fallen hero rises to serve the realm', realm: 'its actor' }],
  },
  // B-09h item 9, R-349: each holy province an Undead realm takes and desecrates, its realm
  desecrate: {
    by: "a line's kind",
    lines: [{ kind: 'holy ground an Undead realm takes is desecrated for good', realm: 'its actor' }],
  },
  // Shield of the Realm (B-09b): its ×1.5, the realm defending its own province, a hero's host or the province's own
  // defenders, and its ride-out beyond next door (counted by these lines alone: its half wages are only a note on the
  // wages line, which a line's kind can't tell apart)
  'shield-of-the-realm': {
    by: "a line's kind",
    lines: [
      { kind: "the defender's host defends ground held justly", realm: 'each realm it names but its actor' },
      { kind: 'the defenders of a province defend ground held justly', realm: 'each realm it names but its actor' },
      // its ride-out beyond next door (R-264): the general's realm
      { kind: 'a defender rides out across his realm under the Shield of the Realm', realm: 'its actor' },
    ],
  },
  // each commander of its realm whose Tactical a battle between heroes counts a level higher: his trained level from
  // the row's least to below the ceiling (a battle against a province's defenders names no Tactical in its header)
  'good-alignment-skill': byAFact('a force drawn up for battle', theCommandersWhoseTacticalTheirRealmRaises),
  // each Divine caster whose Bless's ward counts his White a level higher (B-09d): his trained level from the row's
  // least to below the ward's count (a spell's power reads it too, but writes no level in its line)
  'divine-alignment-skill': byAFact('a province is blessed and warded', theCastersWhoseWhiteTheirRealmRaises),
  // each skeletal company an Undead caster raises with Skeletal Armies (B-09g, R-330): his trained Necromancy from the
  // row's least level (the cast's chance and its count read the level more)
  'undead-alignment-skill': byAFact(
    'a skeletal company rises from the graves',
    theCastersWhoseNecromancyTheirRealmRaises,
  ),
  // each skeletal company of the realm's garrisons that stands with no necromancer in a barrow or blighted province the
  // realm holds as the turn ends (B-09h, R-341): a garrison of skeletons keeps nowhere else
  'the-standing-dead': {
    by: 'the state',
    uses: (turn, realm) =>
      (turn.after.world?.provinces ?? []).reduce(
        (n, pv, id) =>
          pv.owner === realm &&
          ((pv.features ?? []).some((f) => !!f?.barrow) || (turn.after.world?.blightedProvIds ?? []).includes(id))
            ? n + (pv.garrisonArmies ?? []).filter((a) => a._isSkeletal === true).length
            : n,
        0,
      ),
  },
  // each barrow whose graves its Undead holder tops up at the new turn (B-09h, R-336), the holder
  'the-barrow-dead': {
    by: "a line's kind",
    lines: [{ kind: 'the barrow dead stir', realm: 'its actor' }],
  },
  // each company Skeletal Armies raises while the caster's realm holds a barrow (B-09h, R-335)
  'barrows-strengthen-the-necromancers': byAFact(
    'a skeletal company rises from the graves',
    theCastersWhoseNecromancyTheirBarrowsRaise,
  ),
  // Fellowship of the Table (B-09c1), one key for its parts, each part a line of its own: each battle whose commander's
  // companions add to his Tactical, the attacker's realm (a battle's actor) or the defender's (each realm it names but
  // its actor, as Shield of the Realm's); each hero his companions carry off the field (R-269) and each search whose
  // companion raises his Melee against a lair's guardians (R-270): the realm of the hero the line names; each Rest his
  // companions double (R-271): the resting hero's realm, its actor
  'fellowship-of-the-table': {
    by: "a line's kind",
    lines: [
      { kind: "the attacker's companions stand beside him", realm: 'its actor' },
      { kind: "the defender's companions stand beside him", realm: 'each realm it names but its actor' },
      { kind: "a hero's companions carry him off the field", realm: 'the realm of the hero it names' },
      {
        kind: "a hero's companion fights beside him against a lair's guardians",
        realm: 'the realm of the hero it names',
      },
      { kind: "a hero's companions tend him as he rests", realm: 'its actor' },
    ],
  },
  // each Victor's Choice that takes effect after a battle (a company Mercy takes, Parole, Tend the Wounded; Mercy on a
  // company not taken is no use): the winning side's realm, the battle's first target for the attacker and its second
  // for the defender
  'the-victors-choice': byAFact("the victor's choice after the battle", (fact, line) => {
    if (
      fact.theChoice.kind === 'the best beaten company is shown mercy' &&
      fact.theChoice.whatBecomesOfIt !== 'it joins him'
    )
      return [];
    const theRealm = fact.theVictorsSide === 'the attacker' ? line.targets[0] : line.targets[1];
    return theRealm == null ? [] : [theRealm];
  }),
  // B-09i (R-352): a Druidic side's whole force in forest or jungle, its lines as Dominion of the Pits'
  'home-of-the-wild': {
    by: "a line's kind",
    lines: [
      { kind: "the attacker's host fights in its home of the wild", realm: 'its first target' },
      { kind: "a side's host fights in its home of the wild", realm: 'each realm it names' },
      { kind: "a realm's garrison fights in its home of the wild", realm: 'each realm it names but its actor' },
    ],
  },
  // B-09j (R-372, R-373): a Pagan side's whole force by its realm's Favour, its lines as Home of the Wild's
  'favour-of-the-old-gods': {
    by: "a line's kind",
    lines: [
      { kind: "the attacker's host fights with the favour of the old gods", realm: 'its first target' },
      { kind: "a side's host fights with the favour of the old gods", realm: 'each realm it names' },
      { kind: "a realm's garrison fights with the favour of the old gods", realm: 'each realm it names but its actor' },
    ],
  },
  // B-09j (R-374): a Pagan side defending a ritual-site province it holds; the attacker's kind is never told
  'ground-of-the-old-gods': {
    by: "a line's kind",
    lines: [
      { kind: "the attacker's host fights on the ground of the old gods", realm: 'its first target' },
      { kind: "a side's host fights on the ground of the old gods", realm: 'each realm it names' },
      { kind: "a realm's garrison fights on the ground of the old gods", realm: 'each realm it names but its actor' },
    ],
  },
  // B-09i (R-353): attacking a Creature province no realm holds; a garrison's kind is never told
  'the-beasts-are-yours': {
    by: "a line's kind",
    lines: [
      { kind: "the attacker's host wins the beasts over", realm: 'its first target' },
      { kind: "a side's host wins the beasts over", realm: 'each realm it names' },
    ],
  },
  'the-league-hires-best': {
    by: "a line's kind",
    lines: [{ kind: 'a hero hires a mercenary band', realm: 'its actor' }],
  },
  // B-09k item 7: each band that steps toward, or waits in, a capital of the League: the realm whose capital draws it
  'the-bands-come-to-the-league': {
    by: "a line's kind",
    lines: [{ kind: 'a mercenary band makes for a capital of the League', realm: 'its actor' }],
  },
  // B-09k item 8: each beaten company that deserts to the bands: the realm whose victory it is
  'deserters-turn-mercenary': byAFact('a beaten company deserts to the mercenary bands', (fact) => [
    fact.theVictorsRealm,
  ]),
  // B-09k item 6: each battle side's line naming its companies the League hired, each realm the battle names
  condottieri: {
    by: "a line's kind",
    lines: [{ kind: "a side's companies hired by the League fight as condottieri", realm: 'each realm it names' }],
  },
  'divine-grace': {
    by: "a line's kind",
    lines: [
      // at the return, a king's too (his death's line, "will rise again", is no use)
      { kind: 'a Divine hero returns to life on the nearest consecrated ground', realm: 'its actor' },
    ],
  },
  'a-pagan-victors-blood-harvest': {
    by: "a line's kind",
    // the attacker's harvest and the defender's: the line, in the battle's narrative, names both realms (a Pagan against
    // a Pagan: both counted, whichever harvests)
    lines: [{ kind: 'the blood harvest claims offerings from the fallen enemy units', realm: 'each realm it names' }],
  },
  // Terror (B-09f): any victory lays it, so does a hero's slaying of a hero, and each battle where it weakens the
  // defenders uses it
  terror: {
    by: "a line's kind",
    lines: [
      { kind: 'terror radiates from a province after an evil victory', realm: 'the realm whose Terror it is' },
      { kind: "an Evil realm's Terror falls where its hero slays a hero", realm: 'the realm whose Terror it is' },
      {
        kind: 'terror lingers in a province and its defenders fight demoralised',
        realm: 'the realm whose Terror it is',
      },
    ],
  },
  'war-without-warning-of-an-evil-realm': byAFact('an Evil or Undead realm declares war without warning', (fact) => [
    fact.declarer.seat,
  ]),
  'war-without-warning-of-an-undead-realm': byAFact('an Evil or Undead realm declares war without warning', (fact) => [
    fact.declarer.seat,
  ]),
  'the-risen-dead-follow-only-the-undead': {
    by: 'a stand-in from the state',
    holds: (turn, realm) =>
      theCompaniesARealmLeads(turn.after, realm).filter(
        ({ company }) => company.race === THE_RACE_THE_RISEN_DEAD_ARE_MADE_AS,
      ).length,
    why: 'the companies of the risen dead its heroes lead; its use is a hand-over of them, which no line names (the bots record the ones their check strikes out)',
  },
  'an-undead-hero-is-undead-in-personal-combat': byAFact(
    'a personal duel before the battle begins',
    theUndeadHeroesInADuel,
    true,
  ),
  'a-divine-king-starts-with-white-magic': { by: 'the set-up', what: "the king's White magic" },
  'a-druidic-king-starts-with-druid': { by: 'the set-up', what: "the king's Druid skill" },
  'an-evil-king-starts-with-druid': { by: 'the set-up', what: "the king's Druid skill" },
  'a-pagan-king-starts-with-explorer': { by: 'the set-up', what: "the king's Explorer skill" },
  'an-undead-king-starts-with-necromancy': { by: 'the set-up', what: "the king's Necromancy" },
  'an-undead-king-starts-with-a-skeletal-company': { by: 'the set-up', what: "the king's skeletal companies" },
  'a-pagan-capital-opens-beside-the-ritual-stones': { by: 'the set-up', what: 'the capital beside the ritual stones' },
  'a-druidic-capital-opens-beside-creatures': { by: 'the set-up', what: 'the capital beside creatures' },
  'a-druidic-home-is-forest-or-jungle': { by: 'the set-up', what: 'the home in forest or jungle' },
  'an-evil-capital-opens-beside-monsters': { by: 'the set-up', what: 'the capital beside monsters' },
  'a-druidic-wanderer-knows-the-druids-craft': { by: 'the set-up', what: "the Druidic wanderers' Druid skill" },
  'one-divine-realm-a-game': { by: 'the set-up', what: 'one Divine realm in the game' },
  'one-undead-realm-a-game': { by: 'the set-up', what: 'one Undead realm in the game' },
  consecrate: {
    by: 'an order that takes effect',
    order: THE_ALIGNMENT_ORDERS.consecrate.key,
    takesEffectIn: [{ kind: 'a hero consecrates a province' }],
    isRefusedIn: [
      'the gods answer a consecration only from a Divine crown',
      'only a province of the realm can be consecrated',
      'the capital is where holy ground begins',
      'blighted land is never made holy',
      'desecrated land is never made holy again',
      'the province is already consecrated',
      'holy ground grows only beside the capital or holy ground',
      'consecration flows from the White arts',
      'the treasury cannot pay for a consecration',
    ],
  },
  broker: {
    by: 'an order that takes effect',
    order: THE_ALIGNMENT_ORDERS.broker.key,
    takesEffectIn: [
      { kind: "a wandering hero accepts the realm's terms by courier", oneUseForEachHeroItNames: true },
      { kind: 'the brokers buy word from a province' },
    ],
    isRefusedIn: [
      'only a Neutral crown keeps brokers',
      "only the king commands the realm's brokers",
      "the king has already given a king's order of this kind this turn",
      'the brokers find no such hero within reach',
      'a hero just released from service hears no offers this turn',
      'a hero will not treat with the brokers across the alignment gulf',
      'a king cannot afford a brokered hero',
      'the brokers reach only provinces the realm has seen',
      'the treasury cannot pay for brokered word',
      'a Broker order names no target',
    ],
  },
  // B-09k item 9: each Embargo laid, for the king's realm
  embargo: {
    by: 'an order that takes effect',
    order: THE_ALIGNMENT_ORDERS.embargo.key,
    takesEffectIn: [{ kind: 'a Neutral king lays an embargo' }],
    isRefusedIn: [
      'only a Neutral crown lays an embargo',
      'only the king lays an embargo',
      "the king has already given a king's order of this kind this turn",
      'an embargo must name another realm',
      'an embargo names only a realm the crown has met',
      'the treasury cannot pay for an embargo',
    ],
  },
  'perform-rite': {
    by: 'an order that takes effect',
    order: THE_ALIGNMENT_ORDERS['perform-rite'].key,
    takesEffectIn: [
      { kind: 'a hero performs the Rite of the Wild Hunt' },
      { kind: 'a hero makes a Blood Offering' },
      { kind: 'a hero wakes a ritual site' },
      { kind: 'a hero supplants a ritual site' },
      { kind: 'a hero steps along the ley' },
    ],
    isRefusedIn: [
      'a hero who does not keep the old faith cannot perform rites',
      'a hero finds no ritual site for a rite',
      'the ritual site has already answered a rite this turn',
      'nothing wild answers the Wild Hunt',
      'a hero cannot afford the Wild Hunt offerings',
      'a hero makes no Blood Offering',
      'a hero cannot wake a ritual site his realm does not hold',
      'the ritual site is already woken',
      'a hero cannot afford the Rite of Awakening',
      'a hero cannot supplant a ritual site his realm does not hold',
      'a hero cannot supplant a ritual site that is not woken',
      'the ritual site is already sacred to his realm',
      'a hero cannot supplant a ritual site sacred to an ally',
      'a hero cannot afford the Rite of Supplanting',
      'the ley reaches no usable ritual site there',
      'the rites are not open to a realm with no woken ritual site',
      'a hero cannot perform a rite at a ritual site not woken',
      'a hero cannot perform a rite at a ritual site sacred to a realm not his ally',
      'a hero cannot perform a rite in a province no realm holds',
      'a company of a realm not his ally stands at the ritual site',
    ],
  },
  'swear-a-vow': {
    by: 'an order that takes effect',
    order: THE_ALIGNMENT_ORDERS['swear-a-vow'].key,
    takesEffectIn: [{ kind: 'a hero swears a vow' }],
    isRefusedIn: [
      'a hero whose realm keeps no vows cannot swear one',
      'a Swear a Vow order names no vow',
      'a hero who has sworn a vow swears no other',
      'a vow is sworn only in a province of the realm',
      'another living hero of the realm holds the vow',
      'a hero who leads companies cannot swear a vow whose bond forbids them',
    ],
  },
  // each lend that takes effect, for the realm whose king lends (B-09c1)
  'lend-the-kings-arm': {
    by: 'an order that takes effect',
    order: THE_ALIGNMENT_ORDERS['lend-the-kings-arm'].key,
    takesEffectIn: [{ kind: 'the king lends a hero his arm' }],
    isRefusedIn: [
      "only a Good crown lends the king's arm",
      'only the king lends his arm',
      "the king has already given a king's order of this kind this turn",
      "a Lend the King's Arm order names no hero",
      'the king cannot lend his arm to himself',
      'the king lends his arm only to a hero of his realm',
      'the king cannot lend his arm to a fallen hero',
      "a Lend the King's Arm order names no skill",
      'the king holds no level in the skill to lend',
    ],
  },
  'proclaim-crusade': {
    by: 'an order that takes effect',
    order: THE_ALIGNMENT_ORDERS['proclaim-crusade'].key,
    takesEffectIn: [{ kind: 'a Divine king proclaims a crusade' }],
    isRefusedIn: [
      'only a Divine crown proclaims a crusade',
      'only the king proclaims a crusade',
      "the king has already given a king's order of this kind this turn",
      'a crusade must name another realm',
      'a crusade is proclaimed only against a realm at war',
      'the realm already crusades against the foe',
      'the treasury cannot pay for a crusade',
    ],
  },
  'end-crusade': {
    by: 'an order that takes effect',
    order: THE_ALIGNMENT_ORDERS['end-crusade'].key,
    takesEffectIn: [{ kind: 'a Divine king ends a crusade' }],
    isRefusedIn: [
      'only a Divine crown ends a crusade',
      'only the king ends a crusade',
      "the king has already given a king's order of this kind this turn",
      'the realm holds no crusade against the realm named',
    ],
  },
  'spread-dread': {
    by: 'an order that takes effect',
    order: THE_ALIGNMENT_ORDERS['spread-dread'].key,
    takesEffectIn: [{ kind: 'a hero spreads dread' }],
    isRefusedIn: [
      'only an Evil realm spreads dread',
      'dread is spread only beyond the realm',
      'Terror already grips the province',
    ],
  },
  'night-attack': {
    by: 'an order that takes effect',
    order: THE_ALIGNMENT_ORDERS['night-attack'].key,
    takesEffectIn: [{ kind: 'the king strikes by night' }],
    isRefusedIn: [
      'only an Evil crown strikes by night',
      'only the king leads a Night Attack',
      "the king has already given a king's order of this kind this turn",
      'a Night Attack falls only on a neighbouring province',
    ],
  },
  'bind-the-bones': {
    by: 'an order that takes effect',
    order: THE_ALIGNMENT_ORDERS['bind-the-bones'].key,
    takesEffectIn: [{ kind: 'the king binds the bones' }],
    isRefusedIn: [
      'only an Undead crown binds the bones',
      'only the king binds the bones',
      'no skeletal company with the king can rise',
      'the treasury cannot pay to bind the bones',
      "the king has already given a king's order of this kind this turn",
    ],
  },
  'blight-the-land': {
    by: 'an order that takes effect',
    order: THE_ALIGNMENT_ORDERS['blight-the-land'].key,
    takesEffectIn: [{ kind: 'a hero blights the land' }],
    isRefusedIn: [
      'only an Undead realm blights the land',
      'only land of the realm can be blighted',
      'a capital is never blighted',
      "the wild's land is never blighted",
      'the province is blighted already',
      'the treasury cannot pay to blight the land',
    ],
  },
  // B-09i item 10: each Hidden Paths the king takes, his realm
  'hidden-paths': {
    by: 'an order that takes effect',
    order: THE_ALIGNMENT_ORDERS['hidden-paths'].key,
    takesEffectIn: [{ kind: 'the king takes the hidden paths' }],
    isRefusedIn: [
      'only a Druidic crown walks the hidden paths',
      'only the king walks the hidden paths',
      "the king has already given a king's order of this kind this turn",
    ],
  },
  'grow-the-wild': {
    by: 'an order that takes effect',
    order: THE_ALIGNMENT_ORDERS['grow-the-wild'].key,
    takesEffectIn: [{ kind: 'a hero grows the wild' }],
    isRefusedIn: [
      'only a Druidic realm grows the wild',
      'the wild grows forest or jungle',
      'only land of the realm grows wild',
      'only plains or desert grow wild',
      'a hero lacks the Druid to grow the wild',
      'the treasury cannot pay to grow the wild',
    ],
  },
  // B-09l items 2-3: each Trade Pact a hero of the realm makes, his realm
  'trade-pact': {
    by: 'an order that takes effect',
    order: THE_ALIGNMENT_ORDERS['trade-pact'].key,
    takesEffectIn: [{ kind: 'a hero makes a trade pact' }],
    isRefusedIn: [
      'only a Neutral realm makes a trade pact',
      'a trade pact buys no land of his own realm',
      'a trade pact buys only humanoid land',
      'a trade pact buys no realm’s home province',
      'a trade pact buys no land its holder’s companies stand in',
      'a trade pact buys no land where a battle is unresolved',
      'the treasury cannot pay for a trade pact',
    ],
  },
  // B-09l item 4: each hero taken captive, the captor's realm
  ransom: byAFact('a hero is taken captive', (fact) => [fact.captorRealm]),
  // B-09j item 10: each Call the Mist the king gives, his realm
  'call-the-mist': {
    by: 'an order that takes effect',
    order: THE_ALIGNMENT_ORDERS['call-the-mist'].key,
    takesEffectIn: [{ kind: 'the king calls the mist' }],
    isRefusedIn: [
      'only a Pagan crown calls the mist',
      'only the king calls the mist',
      "the king has already given a king's order of this kind this turn",
    ],
  },
  // each fight at a lair whose guardians the vow's boon lifts its hero's Melee or Archery against (its bond, the gold he
  // keeps, follows a fight won)
  'the-vow-of-the-quest': byAFact(
    "a sworn hero's vow lifts his skills for the fight",
    theRealmOfAHeroWhoseVowLiftsHisSkills(ALIGNMENT_ABILITIES['the-vow-of-the-quest'].theVowItIsTheBoonAndBondOf),
  ),
  // each battle whose attacking host the Vow of the Banner strengthens outside its commander's realm's land: his realm,
  // found by his name among the heroes before the turn (its bond, the challenge, is a stance, which no line tells apart
  // from a challenge chosen)
  'the-vow-of-the-banner': byAFact(
    "a sworn commander's vow carries his host into land not his realm's",
    (fact, _line, turn) =>
      fact.theVow !== ALIGNMENT_ABILITIES['the-vow-of-the-banner'].theVowItIsTheBoonAndBondOf
        ? []
        : (turn.before.characters ?? []).flatMap((c) =>
            c.name === fact.atkName.heroName && typeof c.player === 'number' ? [c.player] : [],
          ),
  ),
  // each personal combat with another hero outside a battle's duel whose Melee or Archery the vow's boon lifts (its
  // bond, the spells he doesn't cast, follows only a plan that names one)
  'the-vow-of-the-champion': byAFact(
    "a sworn hero's vow lifts his skills for the fight",
    theRealmOfAHeroWhoseVowLiftsHisSkills(ALIGNMENT_ABILITIES['the-vow-of-the-champion'].theVowItIsTheBoonAndBondOf),
  ),
  // each wounded friend the Vow of Mercy tends at the turn's end: the healer's realm, found by his name among the heroes
  // before the turn (the Terror and plague it lifts are told only where some lay; its bond is a refusal)
  'the-vow-of-mercy': byAFact("a sworn hero's vow tends a friend's wounds", (fact, _line, turn) =>
    fact.vow !== ALIGNMENT_ABILITIES['the-vow-of-mercy'].theVowItIsTheBoonAndBondOf
      ? []
      : (turn.before.characters ?? []).flatMap((c) =>
          c.name === fact.healerName && typeof c.player === 'number' ? [c.player] : [],
        ),
  ),
  // each spell cast (its roll) by a hero sworn to the Lore, of a school he has a level in, the level its boon adds to:
  // his realm, found by his name among the heroes before the turn (its bond, the rises lost, is no use)
  'the-vow-of-the-lore': byAFact("a spell's cast is rolled", (fact, _line, turn) =>
    fact.trainedLevel < 1
      ? []
      : (turn.before.characters ?? []).flatMap((c) =>
          c.name === fact.heroName &&
          c.vow === ALIGNMENT_ABILITIES['the-vow-of-the-lore'].theVowItIsTheBoonAndBondOf &&
          typeof c.player === 'number'
            ? [c.player]
            : [],
        ),
  ),
  // each unpaid hero of a Good realm who stays in its service: his realm, the line's actor (a Charm it turns aside is
  // told to the caster's realm, and is not counted)
  'loyal-hearts': byAFact('a hero of a loyal heart stays unpaid', (_fact, line) => theRealmOfALinesActor(line)),
  // R-275: each Treat for an alliance it refuses (told to its sender alone) and each alliance it ends in peace (told to
  // both): the Good realm the line names (only the realms of its alignment count)
  'a-good-realm-allies-with-no-evil-or-undead-realm': {
    by: "a line's kind",
    lines: [
      { kind: "a realm's Treat for an alliance the creeds forbid is refused", realm: 'each realm it names' },
      { kind: 'an alliance the creeds forbid ends in peace', realm: 'each realm it names' },
    ],
  },
  // R-276: each ally whose sight it shares as the turn ends (one that shows it a realm both are at war with and have
  // met), by the rule the view asks (only the realms of its alignment count)
  'a-good-realm-and-its-ally-share-their-sight-of-a-common-enemy': {
    by: 'the state',
    uses: (turn, realm) => theAlliesWhoseSightARealmShares(turn.after, realm).length,
  },
  // R-277: each ride-out of a host on Defend to an ally's province, the realm of its actor (a host that joins its ally's
  // defence where it stands is not counted: its line is the battle's own); only the realms of its alignment count
  'a-good-realm-and-its-ally-defend-each-others-land': {
    by: "a line's kind",
    lines: [
      { kind: "a defender rides out to his ally's province under attack", realm: 'its actor' },
      { kind: "a defender rides in to meet a host raised in his ally's province", realm: 'its actor' },
    ],
  }, // B-09c2 item 11: each battle where a host of a Good realm or of its ally defends the other's province at its factor;
  // the realms it names but its actor (the attacker): the defender's and the owner's (only the realms of its alignment
  // count)
  'a-good-realm-and-its-ally-fight-harder-defending-each-others-land': {
    by: "a line's kind",
    lines: [{ kind: "the defender's host defends its ally's ground", realm: 'each realm it names but its actor' }],
  },
  // R-278: each gift of friendship a realm receives from an ally, the realm that receives it (only the realms of its
  // alignment count)
  'a-good-realm-and-its-ally-exchange-gifts-of-friendship': {
    by: "a line's kind",
    lines: [{ kind: "a realm receives its ally's gifts of friendship", realm: 'its actor' }],
  },
  // R-279: each battle whose attacking or defending host fights a just war: the attacker's realm (the line's actor), or
  // the defender's (only the realms of its alignment count)
  'a-good-realm-fights-a-just-war-against-the-realm-that-declared-it': {
    by: "a line's kind",
    lines: [
      { kind: "the attacker's host fights a just war", realm: 'its actor' },
      { kind: "the defender's host fights a just war", realm: 'each realm it names but its actor' },
    ],
  },
} as const satisfies Record<AlignmentAbilitySlug, HowAnAbilitysUseIsCounted>;

/** How a key's use is counted, as any of the kinds (the map's own type narrows to the kinds it holds today: none is
 *  "not countable yet" since B-09i, but the kind stays for an ability whose use no line shows). */
export function howAnAbilitysUseIsCounted(key: AlignmentAbilitySlug): HowAnAbilitysUseIsCounted {
  return HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED[key];
}

/** Each key's uses in a game, by realm. */
export type TheUsesOfEachAlignmentAbility = Map<AlignmentAbilitySlug, Record<number, number>>;

const THE_KEYS = Object.keys(ALIGNMENT_ABILITIES).filter((k): k is AlignmentAbilitySlug => k in ALIGNMENT_ABILITIES);

/** No use yet, for every key. */
export const noUsesYet = (): TheUsesOfEachAlignmentAbility => new Map(THE_KEYS.map((key) => [key, {}]));

/** Adds `n` uses of `key` for `realm`. */
function add(into: TheUsesOfEachAlignmentAbility, key: AlignmentAbilitySlug, realm: number, n = 1): void {
  if (n <= 0) return;
  const uses = into.get(key) ?? {};
  uses[realm] = (uses[realm] ?? 0) + n;
  into.set(key, uses);
}

/** The realms of the world, by seat. */
const theRealms = (world: TheWorldAsTheCountReadsIt) => world.players.map((_, seat) => seat);

/** The realms a line names in the given place. */
function theRealmsALineNames(
  line: ALineAsTheCountReadsIt,
  where: WhereALineNamesTheRealm,
  turn: ATurnAsTheCountReadsIt,
): readonly number[] {
  const seat = (v: number | null | undefined): readonly number[] => (typeof v === 'number' ? [v] : []);
  const eachRealm = [...new Set([...seat(line.actor), ...line.targets.flatMap(seat)])];
  switch (where) {
    case 'its actor':
      return seat(line.actor);
    case 'its first target':
      return seat(line.targets[0]);
    case 'its second target':
      return seat(line.targets[1]);
    case 'each realm it names':
      return eachRealm;
    case 'each realm it names but its actor':
      return eachRealm.filter((realm) => realm !== line.actor);
    case 'the realm whose Terror it is':
      return line.fact !== undefined && 'realm' in line.fact && typeof line.fact.realm === 'number'
        ? [line.fact.realm]
        : [];
    case 'the realm of the hero it names': {
      const theHero = theHeroALinesFactNames(line);
      return (turn.before.characters ?? []).flatMap((c) =>
        theHero !== undefined && c.name === theHero && typeof c.player === 'number' ? [c.player] : [],
      );
    }
  }
}

/** The saved world as the count reads it, from its JSON. */
export const theWorldAsTheCountReadsIt = (json: string): TheWorldAsTheCountReadsIt =>
  JSON.parse(json) as TheWorldAsTheCountReadsIt;

/** What a played turn hands the count (every-realm.ts): the saved world before and after it, as JSON, and
 *  perception's events, each line with its fact. */
export interface APlayedTurnAsTheCountTakesIt {
  readonly before: string;
  readonly after: string;
  readonly events: readonly {
    readonly line: {
      readonly actor: number | null;
      readonly targets: readonly (number | null)[];
      readonly charId?: number | null;
      readonly charIds: readonly number[] | null;
      readonly provinceId?: number | null;
    };
    readonly fact?: LineFact;
  }[];
}

/** A played turn as the count reads it: each line's kind from its fact (a line written with its words has none). */
export const theTurnAsTheCountReadsIt = (played: APlayedTurnAsTheCountTakesIt): ATurnAsTheCountReadsIt => ({
  before: theWorldAsTheCountReadsIt(played.before),
  after: theWorldAsTheCountReadsIt(played.after),
  lines: played.events.map(({ line, fact }) => ({
    kind: fact?.kind ?? null,
    ...(fact ? { fact } : {}),
    actor: line.actor,
    targets: line.targets,
    ...(line.charId !== undefined ? { charId: line.charId } : {}),
    charIds: line.charIds,
    ...(line.provinceId !== undefined ? { provinceId: line.provinceId } : {}),
  })),
});

/** Counts the uses at the world's making: each set-up ability, once for each realm of its alignment. */
export function countTheSetUp(world: TheWorldAsTheCountReadsIt, into: TheUsesOfEachAlignmentAbility): void {
  for (const key of THE_KEYS) {
    if (HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED[key].by !== 'the set-up') continue;
    for (const realm of theRealms(world))
      if (world.players[realm]?.alignment === ALIGNMENT_ABILITIES[key].alignment) add(into, key, realm);
  }
}

/** The hero a line's fact names (none: a fact without one). */
const theHeroALinesFactNames = (line: ALineAsTheCountReadsIt): string | undefined =>
  line.fact !== undefined && 'heroName' in line.fact && typeof line.fact.heroName === 'string'
    ? line.fact.heroName
    : undefined;

/** Counts one turn's uses of every ability, by realm (a stand-in's figure too). */
export function countATurn(turn: ATurnAsTheCountReadsIt, into: TheUsesOfEachAlignmentAbility): void {
  for (const key of THE_KEYS) {
    const rule = howAnAbilitysUseIsCounted(key);
    const ofTheAlignment = (realm: number) =>
      turn.before.players[realm]?.alignment === ALIGNMENT_ABILITIES[key].alignment;
    switch (rule.by) {
      case "a line's kind":
        for (const line of turn.lines)
          for (const { kind, realm: where } of rule.lines)
            if (line.kind === kind)
              for (const realm of theRealmsALineNames(line, where, turn))
                if (ofTheAlignment(realm)) add(into, key, realm);
        break;
      case 'an order that takes effect': {
        const theHeroesCounted = new Set<string>();
        for (const line of turn.lines)
          for (const { kind, oneUseForEachHeroItNames } of rule.takesEffectIn)
            if (line.kind === kind && line.actor !== null && ofTheAlignment(line.actor)) {
              const theHero = `${kind}: ${String(line.actor)}: ${theHeroALinesFactNames(line) ?? ''}`;
              if (oneUseForEachHeroItNames && theHeroesCounted.has(theHero)) continue;
              theHeroesCounted.add(theHero);
              add(into, key, line.actor);
            }
        break;
      }
      case 'a fact':
        for (const line of turn.lines)
          if (line.kind === rule.kind)
            for (const realm of rule.uses(line, turn))
              if (rule.byTheHerosOwnAlignment || ofTheAlignment(realm)) add(into, key, realm);
        break;
      case 'the state':
        for (const realm of theRealms(turn.before))
          if (ofTheAlignment(realm)) add(into, key, realm, rule.uses(turn, realm));
        break;
      case 'a stand-in from the state':
        for (const realm of theRealms(turn.before))
          if (ofTheAlignment(realm)) add(into, key, realm, rule.holds(turn, realm));
        break;
      case 'the set-up':
      case 'not countable yet':
        break;
    }
  }
}

/** The keys not countable yet. */
export const THE_KEYS_NOT_COUNTABLE_YET = THE_KEYS.filter(
  (key) => howAnAbilitysUseIsCounted(key).by === 'not countable yet',
);

/** The keys counted by a stand-in from the state: not a use (B-17e treats them as not used). */
export const THE_KEYS_COUNTED_BY_A_STAND_IN = THE_KEYS.filter(
  (key) => HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED[key].by === 'a stand-in from the state',
);
