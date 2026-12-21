// The rule registry holds each effect once, in the order of its stage (plan P1-19, Decisions 2 and 3): every effect an
// entry names at a stage is in that stage's order exactly once, and each order names only entries with an effect at its
// stage (an effect left out of its order would never run; one named twice would run twice). Each content row's unit,
// each unit it counts, reaches or counts as, is a unit type, and no two rows share a name. The compiler checks the rest: a content row
// with no entry, an entry with no row, and an entry on a stage or a hook point with no signature yet fail to compile
// (tests/static/the-rule-registry-fails-to-compile-when-an-effect-and-its-content-row-part.test.ts).
// Since P1-19m the items' registry (src/engine/rules/the-registry-of-magic-item-effects.ts) is held to the same: each
// effect once in its stage's order (THE_ORDER_OF_EACH_STAGE_OF_THE_ITEMS), each order naming only entries with an
// effect there, each content row with its entry and each entry with its row; each unit a row reaches is a unit type,
// the realm it needs an alignment, and no two rows share a name. Since P1-19u the spells' registry
// (src/engine/rules/the-registry-of-spell-effects.ts) is held to the same: each effect once in its stage's order
// (THE_ORDER_OF_EACH_STAGE_OF_THE_SPELLS), each order naming only entries with an effect there, each content row with
// its entry and each entry with its row; each row's name is a spell of SPELL_DEFS_P and its fn that spell's, and no two
// rows share a name. Since P1-19y each stage of "orderValidity" (the Cast Spell order's checks) holds the spells whose
// row sets its flag (`asAnOrder`), and no other, so a flag and its entry can't part. Since P1-19aa the discoveries'
// registry (src/engine/rules/the-registry-of-discovery-effects.ts) is held to the same: each effect once in its stage's
// order (THE_ORDER_OF_EACH_STAGE_OF_THE_DISCOVERIES), each order naming only entries with an effect there, each content
// row (a kind of effect) with its entry and each entry with its row; each row's kind is a kind of an effect of
// SAGE_DISCOVERIES_P, and no two rows share a kind; and every kind of SAGE_DISCOVERIES_P has its row or is listed as
// not yet taken (THE_KINDS_NOT_YET_TAKEN, which each row of the family shortens, to none), so a kind added to content
// with no entry is found. Since P1-19ai the guardian perks' registry (src/engine/rules/the-registry-of-guardian-perks.ts)
// is held to the same: each effect once in its stage's order (THE_ORDER_OF_EACH_STAGE_OF_THE_GUARDIAN_PERKS), each order
// naming only entries with an effect there, each content row (a kind of perk) with its entry and each entry with its
// row; each row's kind is a kind of a perk of MONSTERS_P, no two rows share a kind, and every kind of MONSTERS_P has its
// row; a row names the items' effect of its own ward or rider exactly when an item carries it; and an entry with no
// stage is a kind whose row names the items' effect, or one listed as still read inline (THE_PERKS_STILL_READ_INLINE,
// which P1-19aj emptied), and no listed kind has a stage. Since P1-19at1 the alignment abilities' registry
// (src/engine/rules/the-registry-of-alignment-abilities.ts) is held to the same: each effect once in its stage's order
// (THE_ORDER_OF_EACH_STAGE_OF_THE_ALIGNMENT_ABILITIES), each order naming only entries with an effect there, each
// content row with its entry and each entry with its row; each row's alignment is one, its key, read as words, is no
// discovery's name and no discovery effect's slug, and the alignment orders' keys are its rows given as an order
// (since P1-19aw1; their entries have no stage). Its
// runner of "turnEnd: a realm's alignment adds to its tax" gives a Neutral realm a fifth of its provinces' income,
// rounded down, and any other realm nothing, as neutralTradeGold (which Early Winter and the report ask) did before.
// Since P1-19at2 its runner of "turnEnd: a realm's consecrated ground raises a province's tax" gives a province's tax
// ×1.5, rounded to the nearest gold, as Early Winter and the report wrote it, whatever realm holds the ground (it is
// handed no alignment: the consecration list gates it). Since P1-19au1 its runners of the battles' zeal and fervour give
// what both battles wrote before: each creed's chance of zeal as the old table (Neutral's for an alignment none holds, 0.1 before B-09k; Good's 0 since B-09b and Divine's since B-09d, R-262;
// the doubling on consecrated ground went in B-09d), and zeal's ×1.3; the dead fear nothing's ×1.5 on a skeletal company
// (B-09g, R-325); savage fury's ×1.5 attacking and ×1.25 defending its own whole-force factor (B-09f).
// Since P1-19au2 its runners of the other battle factors give what the engine wrote before (consecrated
// ground's 0.85 to an Undead or Evil attacker went in B-09d): Shield of the Realm's 1.5 (Righteous Defence's 1.1 before B-09b), Home of the Wild's 1.5 to a
// Druidic realm's whole force in forest or jungle (B-09i, R-352; the Reign of Fear went in B-09f, the Deathless
// March in B-09g), each to its creed alone (the Banner's 15 points went in B-09b). Since P1-19av1
// its runner of the prices gives what the
// engine wrote before: Neutral's 2g off a mercenary band (Divine's Bless at 2 by the king and 1.8 by another went
// in B-09d, and Neutral's Sage level × 5 in B-09k; the Druid waivers went: an Evil realm's Monsters' in B-09f, R-304, a
// Druidic realm's Creatures' in B-09i, R-351). Since P1-19aw2 its runner of who may give an alignment order refuses as
// each resolver did: Consecrate the king before the creed, Broker the creed first, the others the creed.
// Since P1-19ax1 its runners of Divine grace and the Blood Harvest (the Divine Rest went in B-09d; the conquest
// doctrine in B-09f, for Evil's Terror after its victory) give each creed what the engine's checks gave: Divine one
// turn in death and half health, Pagan 1g a foe, Evil its Terror; null or false for every other creed and for none.
// Since P1-19ax2 an Undead hero as undead in personal combat, and the
// shared readers of war without warning and the risen dead's hand-over (a broken alliance's war and the doctrine
// went in B-09f), as the
// engine's and the page's checks gave them.
// Since B-06c the economy's registry (src/engine/rules/the-registry-of-the-economys-rules.ts) is held to the same:
// each effect once in its stage's order (THE_ORDER_OF_EACH_STAGE_OF_THE_ECONOMY), each order naming only entries with an
// effect there, each content row with its entry and each entry with its row, no two rows' name, and every entry at a
// stage (its runners' values: tests/unit/the-economys-registry-a-provinces-tax-and-a-realms-gold-beyond-it.test.ts).
// Since B-06i the minor titles' registry (src/engine/rules/the-registry-of-the-minor-titles-perks.ts) is held to the
// same: each effect once in its stage's order (THE_ORDER_OF_EACH_STAGE_OF_THE_MINOR_TITLES), each order naming only
// entries with an effect there, each content row (a minor title, MINOR_TITLES) with its entry and each entry with its
// row, and no two rows' key or name.
// Since B-06o the Imperial Titles' registry (src/engine/rules/the-registry-of-the-imperial-titles-effects.ts) is held
// to the same, on TITLE_DEFS' rows (no two rows' key or name, the entries in the rows' order), and each stage's order
// is the rows' order of the titles in it (the title intelligence's: one board after another, as each block ran).
// Since B-06ae the race gifts' registry (src/engine/rules/the-registry-of-the-race-gifts.ts) is held to the same: each
// effect once in its stage's order (THE_ORDER_OF_EACH_STAGE_OF_THE_RACE_GIFTS), each order naming only entries with an
// effect there, each content row with its entry and each entry with its row, no two rows' name, and each row's race a
// humanoid race (its runners' values: tests/unit/the-race-gifts-each-a-row-of-content-and-the-battles-ask-their-
// runner.test.ts).
// Level 1 (unit): it reads the registry's values (its effects and orders), which a syntax tree can't evaluate; the
// whole engine is imported first (tests/lib/the-whole-engine.ts). Planted: an entry left out of its order, one named
// twice, an order naming an entry with no effect at its stage, a row's unit that isn't a unit type (and a unit it
// reaches, or counts as), two rows' name; in the items' registry, an entry left out of its order, an order naming an
// entry with no effect at its stage, a row with no entry, a unit reached that isn't a unit type, a realm's alignment
// that isn't one, two rows' name; in the spells' registry, an entry left out of its order, a row with no entry, a
// row's name that is no spell, a row's fn that isn't its spell's, two rows' name, a flag of the order's checks with
// no entry and an entry with no flag; in the discoveries' registry, an entry left out of its order, a row with no
// entry, a row's kind no discovery has, two rows of one kind, a kind of content with no row and not listed, and a kind
// listed that has a row; in the guardian perks', an entry left out of its order, a row with no entry, a kind no perk
// has, two rows of one kind, a row naming another kind's item effect, a shared kind naming none, an own kind naming
// one, a kind of content with no row, an entry with no stage unlisted, and a kind listed with a stage; in the alignment
// abilities', an entry left out of its order, a row with no entry, an alignment that isn't one, a key that is a
// discovery's name or an effect's slug, and one of the orders' keys taken.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import {
  KC_ALIGNMENTS,
  KC_UNIT_TYPE,
  MONSTERS_P,
  SAGE_DISCOVERIES_P,
  SPELL_DEFS_P,
} from '../../src/content/kingdoms-call-data.ts';
import { GUARDIAN_PERKS_THE_REGISTRY_HOLDS } from '../../src/content/guardian-perks-their-kinds-numbers-and-words.ts';
import { DISCOVERY_EFFECTS_THE_REGISTRY_HOLDS } from '../../src/content/discovery-effects-their-kinds-numbers-and-words.ts';
import { SPELL_EFFECTS_THE_REGISTRY_HOLDS } from '../../src/content/spell-effects-their-names-numbers-and-words.ts';
import { UNIT_ABILITIES_THE_REGISTRY_HOLDS } from '../../src/content/unit-abilities-their-names-numbers-and-words.ts';
import { MAGIC_ITEM_EFFECTS_THE_REGISTRY_HOLDS } from '../../src/content/magic-item-effects-their-names-numbers-and-words.ts';
import {
  THE_ORDER_OF_EACH_STAGE,
  THE_REGISTRY_OF_UNIT_ABILITIES,
} from '../../src/engine/rules/the-registry-of-content-effects.ts';
import {
  THE_ORDER_OF_EACH_STAGE_OF_THE_ITEMS,
  THE_REGISTRY_OF_MAGIC_ITEM_EFFECTS,
} from '../../src/engine/rules/the-registry-of-magic-item-effects.ts';
import {
  THE_ORDER_OF_EACH_STAGE_OF_THE_SPELLS,
  THE_REGISTRY_OF_SPELL_EFFECTS,
} from '../../src/engine/rules/the-registry-of-spell-effects.ts';
import {
  THE_ORDER_OF_EACH_STAGE_OF_THE_DISCOVERIES,
  THE_REGISTRY_OF_DISCOVERY_EFFECTS,
} from '../../src/engine/rules/the-registry-of-discovery-effects.ts';
import {
  THE_ORDER_OF_EACH_STAGE_OF_THE_GUARDIAN_PERKS,
  THE_REGISTRY_OF_GUARDIAN_PERKS,
} from '../../src/engine/rules/the-registry-of-guardian-perks.ts';
import {
  ALIGNMENT_ABILITIES,
  THE_ALIGNMENT_ORDERS,
  THE_VOWS,
  type AVow,
} from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { THE_ECONOMYS_RULES } from '../../src/content/the-economys-rules-their-keys-names-and-numbers.ts';
import {
  THE_ORDER_OF_EACH_STAGE_OF_THE_ECONOMY,
  THE_REGISTRY_OF_THE_ECONOMYS_RULES,
} from '../../src/engine/rules/the-registry-of-the-economys-rules.ts';
import { MINOR_TITLES } from '../../src/content/the-minor-titles-their-keys-names-perks-requirements-and-how-each-holder-is-found.ts';
import { KC_HUMANOID_RACES, TITLE_DEFS } from '../../src/content/kingdoms-call-data.ts';
import { RACE_GIFTS } from '../../src/content/the-race-gifts-their-keys-races-and-numbers.ts';
import {
  THE_ORDER_OF_EACH_STAGE_OF_THE_RACE_GIFTS,
  THE_REGISTRY_OF_THE_RACE_GIFTS,
} from '../../src/engine/rules/the-registry-of-the-race-gifts.ts';
import {
  THE_ORDER_OF_EACH_STAGE_OF_THE_IMPERIAL_TITLES,
  THE_REGISTRY_OF_THE_IMPERIAL_TITLES_EFFECTS,
} from '../../src/engine/rules/the-registry-of-the-imperial-titles-effects.ts';
import {
  THE_ORDER_OF_EACH_STAGE_OF_THE_MINOR_TITLES,
  THE_REGISTRY_OF_THE_MINOR_TITLES_PERKS,
} from '../../src/engine/rules/the-registry-of-the-minor-titles-perks.ts';
import {
  THE_ORDER_OF_EACH_STAGE_OF_THE_ALIGNMENT_ABILITIES,
  theCheckAnAlignmentOrderRefusesAHeroOn,
  THE_REGISTRY_OF_ALIGNMENT_ABILITIES,
  theChanceOfZealARealmsAlignmentGivesASide,
  theChanceOfZealOfASide,
  theFactorARealmsAlignmentStrengthensACompanyItsCommanderLeadsBy,
  theFactorZealLiftsASideBy,
  theStrengthsARealmsAlignmentGivesASidesWholeForce,
  theTaxOfAProvinceOnConsecratedGround,
  whatARealmsAlignmentAddsToItsTax,
  theFactorARealmsAlignmentStrengthensItsDefenceOfItsOwnGroundBy,
  theShareOfAMercenaryBandsPriceARealmsAlignmentPays,
  theTiersARealmsAlignmentLiftsAHiredBand,
  theReturnARealmsAlignmentGivesItsFallen,
  theFactorARealmsAlignmentMultipliesARestsWholeHealBy,
  whatARealmsAlignmentClaimsForEachFoeDestroyed,
  doesARealmsAlignmentLayTerrorAfterItsVictory,
  isAHeroOfTheAlignmentUndeadInPersonalCombat,
  doesARealmsAlignmentShieldItsHeroesFromCharm,
  doesARealmsAlignmentKeepItsUnpaidHeroesFromDeserting,
  theLevelsARealmsAlignmentRaisesAHerosSkillBy,
  doesASwornHerosBondForbidHimSpellsInTheFight,
  theTendingASwornHerosVowGivesHisProvince,
  theWageOfACompanyOnItsRealmsOwnGround,
} from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';
import {
  theVowWhoseBondForbidsAHeroToLeadCompanies,
  theVowWhoseBondForbidsASkillToRise,
} from '../../src/engine/rules-on-plain-values/the-vow-a-hero-holds-and-the-vows-still-free-among-his-realms-heroes.ts';
import { doesAnAlignmentDeclareWarWithoutWarning } from '../../src/engine/rules-on-plain-values/the-creeds-that-war-without-warning-and-the-creeds-that-may-not-ally.ts';
import { theRisenDeadFollowAHandOverTo } from '../../src/engine/rules-on-plain-values/the-items-a-send-item-hands-over-and-the-companies-a-hand-over-or-a-pick-up-moves.ts';
import {
  A_REALMS_ALIGNMENT_ADDS_TO_ITS_TAX,
  A_REALMS_CONSECRATED_GROUND_RAISES_A_PROVINCES_TAX,
} from '../../src/engine/rules/alignment-abilities/a-realms-alignment-at-the-turns-end.ts';
import { neutralTradeGold } from '../../src/engine/grand-design.ts';

/** The registry as this test reads it: each entry's effects by hook point and stage, and each stage's order. */
type Entries = Readonly<Record<string, Readonly<Record<string, Readonly<Record<string, unknown>>>>>>;
type Orders = Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>;
/** A content row as this test reads it (a unit as any string, so a planted row may name one that isn't a unit type). */
type Rows = Readonly<
  Record<
    string,
    {
      readonly unit: string;
      readonly name: string;
      readonly counts?: readonly string[];
      readonly reaches?: string | readonly string[];
      readonly countsAs?: string;
    }
  >
>;

/** An item's effect row as this test reads it (a unit reached, or a realm, as any string, so a planted row may name one
 *  that isn't). */
type ItemRows = Readonly<
  Record<
    string,
    { readonly name: string; readonly reaches?: string | readonly string[]; readonly forARealmThatIs?: string }
  >
>;

/** A spell's row as this test reads it (its name and fn as any string, so a planted row may name one that isn't). */
type SpellRows = Readonly<Record<string, { readonly name: string; readonly fn: string }>>;

const unitTypes: ReadonlySet<string> = new Set(Object.keys(KC_UNIT_TYPE));
/** The spells' fn, by any spell's name. */
const SPELLS: Readonly<Record<string, { readonly fn: string } | undefined>> = SPELL_DEFS_P;
const alignments: ReadonlySet<string> = new Set(KC_ALIGNMENTS);

/** What a unit ability's row breaks: its unit, each unit it counts or reaches, and the unit it counts as, each a unit
 *  type. */
function whatAUnitAbilitysRowBreaks(slug: string, row: Rows[string]): string[] {
  const broken: string[] = [];
  if (!unitTypes.has(row.unit)) broken.push(`${slug}'s unit, ${row.unit}, is not a unit type`);
  for (const u of row.counts ?? []) if (!unitTypes.has(u)) broken.push(`${slug} counts ${u}, not a unit type`);
  if (typeof row.reaches === 'object')
    for (const u of row.reaches) if (!unitTypes.has(u)) broken.push(`${slug} reaches ${u}, not a unit type`);
  if (row.countsAs !== undefined && !unitTypes.has(row.countsAs))
    broken.push(`${slug} counts as ${row.countsAs}, not a unit type`);
  return broken;
}

/** What an item's effect row breaks: each unit it reaches a unit type, and the realm it needs an alignment. */
function whatAnItemEffectsRowBreaks(slug: string, row: ItemRows[string]): string[] {
  const broken: string[] = [];
  if (typeof row.reaches === 'object')
    for (const u of row.reaches) if (!unitTypes.has(u)) broken.push(`${slug} reaches ${u}, not a unit type`);
  if (row.forARealmThatIs !== undefined && !alignments.has(row.forARealmThatIs))
    broken.push(`${slug} needs a realm that is ${row.forARealmThatIs}, not an alignment`);
  return broken;
}

/** What a spell's row breaks: its name a spell of SPELL_DEFS_P, and its fn that spell's. */
function whatASpellsRowBreaks(slug: string, row: SpellRows[string]): string[] {
  const spell = SPELLS[row.name];
  if (!spell) return [`${slug}'s name, ${row.name}, is no spell`];
  return spell.fn === row.fn ? [] : [`${slug}'s fn, ${row.fn}, is not ${row.name}'s (${spell.fn})`];
}

/** What the registry breaks, one line each: an empty list when it holds each effect once in its stage's order. */
function whatTheRegistryBreaks<Row extends { readonly name: string }>(
  entries: Entries,
  orders: Orders,
  rows: Readonly<Record<string, Row>>,
  whatARowBreaks: (slug: string, row: Row) => string[],
): string[] {
  const broken: string[] = [];
  for (const [slug, hooks] of Object.entries(entries)) {
    for (const [hook, stages] of Object.entries(hooks)) {
      for (const [stage, effect] of Object.entries(stages)) {
        if (typeof effect !== 'function') broken.push(`${slug} names a ${typeof effect} at ${hook}: ${stage}`);
        const times = (orders[hook]?.[stage] ?? []).filter((s) => s === slug).length;
        if (times !== 1) broken.push(`${slug} is in the order of ${hook}: ${stage} ${String(times)} times`);
      }
    }
  }
  for (const [hook, stages] of Object.entries(orders)) {
    for (const [stage, order] of Object.entries(stages)) {
      for (const slug of new Set(order)) {
        if (typeof entries[slug]?.[hook]?.[stage] !== 'function')
          broken.push(`the order of ${hook}: ${stage} names ${slug}, which has no effect there`);
      }
    }
  }
  const names = new Map<string, string>();
  for (const [slug, row] of Object.entries(rows)) {
    broken.push(...whatARowBreaks(slug, row));
    const other = names.get(row.name);
    if (other) broken.push(`${slug} and ${other} share the name ${row.name}`);
    names.set(row.name, slug);
    if (!(slug in entries)) broken.push(`${slug} has a content row and no entry`);
  }
  for (const slug of Object.keys(entries)) if (!(slug in rows)) broken.push(`${slug} has an entry and no content row`);
  return broken;
}

const ENTRIES: Entries = THE_REGISTRY_OF_UNIT_ABILITIES;
const ORDERS: Orders = THE_ORDER_OF_EACH_STAGE;
const ROWS: Rows = UNIT_ABILITIES_THE_REGISTRY_HOLDS;
const THE_WHOLE_FORCE = THE_ORDER_OF_EACH_STAGE.strength['the whole force'];
const MEETS = THE_ORDER_OF_EACH_STAGE.strength['what a unit does to the unit it meets'];
const UNITS = (entries: Entries, orders: Orders, rows: Rows) =>
  whatTheRegistryBreaks(entries, orders, rows, whatAUnitAbilitysRowBreaks);
const ITEM_ENTRIES: Entries = THE_REGISTRY_OF_MAGIC_ITEM_EFFECTS;
const ITEM_ORDERS: Orders = THE_ORDER_OF_EACH_STAGE_OF_THE_ITEMS;
const ITEM_ROWS: ItemRows = MAGIC_ITEM_EFFECTS_THE_REGISTRY_HOLDS;
const THE_COMMANDERS_ITEMS = THE_ORDER_OF_EACH_STAGE_OF_THE_ITEMS.strength["the commander's items"];
const ITEMS = (entries: Entries, orders: Orders, rows: ItemRows) =>
  whatTheRegistryBreaks(entries, orders, rows, whatAnItemEffectsRowBreaks);
const SPELL_ENTRIES: Entries = THE_REGISTRY_OF_SPELL_EFFECTS;
const SPELL_ORDERS: Orders = THE_ORDER_OF_EACH_STAGE_OF_THE_SPELLS;
const SPELL_ROWS: SpellRows = SPELL_EFFECTS_THE_REGISTRY_HOLDS;
const SPELLS_CAST = THE_ORDER_OF_EACH_STAGE_OF_THE_SPELLS.strength['a battle spell is cast before the battle'];
const SPELLS_REGISTRY = (entries: Entries, orders: Orders, rows: SpellRows) =>
  whatTheRegistryBreaks(entries, orders, rows, whatASpellsRowBreaks);

test('the registry holds each effect once, in the order of its stage, and each content row is sound', () => {
  expect(UNITS(ENTRIES, ORDERS, ROWS)).toEqual([]);
  expect(Object.keys(ENTRIES).length).toBeGreaterThan(0);
  // Every entry acts at some stage: each is in a stage's order.
  const ordered = new Set(Object.values(ORDERS).flatMap((stages) => Object.values(stages).flat()));
  expect([...ordered].sort()).toEqual(Object.keys(ENTRIES).sort());
});

test.for([
  [
    'an entry left out of its order',
    {
      ...ORDERS,
      strength: { ...ORDERS['strength'], 'the whole force': THE_WHOLE_FORCE.filter((s) => s !== 'wyrmscale') },
    },
    ['wyrmscale is in the order of strength: the whole force 0 times'],
  ],
  [
    'an entry named twice in its order',
    { ...ORDERS, strength: { ...ORDERS['strength'], 'the whole force': [...THE_WHOLE_FORCE, 'reaver-crews'] } },
    ['reaver-crews is in the order of strength: the whole force 2 times'],
  ],
  [
    'an order naming an entry with no effect at its stage',
    {
      ...ORDERS,
      strength: { ...ORDERS['strength'], 'what a unit does to the unit it meets': [...MEETS, 'wyrmscale'] },
    },
    ['the order of strength: what a unit does to the unit it meets names wyrmscale, which has no effect there'],
  ],
] as const)('planted, %s, is found', ([, orders, found]) => {
  expect(UNITS(ENTRIES, orders, ROWS)).toEqual(found);
});

test('planted, a content row whose unit is no unit type, units reached and counted as that are none, and two rows of one name, are found', () => {
  const rows: Rows = {
    ...ROWS,
    wyrmscale: { ...UNIT_ABILITIES_THE_REGISTRY_HOLDS.wyrmscale, unit: 'Planted Wyrms' },
    'tidal-might': { ...UNIT_ABILITIES_THE_REGISTRY_HOLDS['tidal-might'], name: 'Deepwater Grasp' },
    'hold-the-gate': {
      ...UNIT_ABILITIES_THE_REGISTRY_HOLDS['hold-the-gate'],
      reaches: ['Orc Garrison', 'Planted Gate'],
    },
    'town-watch': { ...UNIT_ABILITIES_THE_REGISTRY_HOLDS['town-watch'], countsAs: 'Planted Levies' },
  };
  expect(UNITS(ENTRIES, ORDERS, rows)).toEqual([
    'deepwater-grasp and tidal-might share the name Deepwater Grasp',
    "wyrmscale's unit, Planted Wyrms, is not a unit type",
    'hold-the-gate reaches Planted Gate, not a unit type',
    'town-watch counts as Planted Levies, not a unit type',
  ]);
});

test("the items' registry holds each effect once, in the order of its stage, and each content row is sound", () => {
  expect(ITEMS(ITEM_ENTRIES, ITEM_ORDERS, ITEM_ROWS)).toEqual([]);
  expect(Object.keys(ITEM_ENTRIES).length).toBeGreaterThan(0);
  const ordered = new Set(Object.values(ITEM_ORDERS).flatMap((stages) => Object.values(stages).flat()));
  expect([...ordered].sort()).toEqual(Object.keys(ITEM_ENTRIES).sort());
});

test.for([
  [
    'an entry left out of its order',
    {
      ...ITEM_ORDERS,
      strength: {
        ...ITEM_ORDERS['strength'],
        "the commander's items": THE_COMMANDERS_ITEMS.filter((s) => s !== 'chalice-of-dawn'),
      },
    },
    ["chalice-of-dawn is in the order of strength: the commander's items 0 times"],
  ],
  [
    'an order naming an entry with no effect at its stage',
    {
      ...ITEM_ORDERS,
      strength: {
        ...ITEM_ORDERS['strength'],
        "the commander's items": [...THE_COMMANDERS_ITEMS, 'land-units-at-full-strength-at-sea'],
      },
    },
    [
      "the order of strength: the commander's items names land-units-at-full-strength-at-sea, which has no effect there",
    ],
  ],
] as const)("planted in the items' registry, %s, is found", ([, orders, found]) => {
  expect(ITEMS(ITEM_ENTRIES, orders, ITEM_ROWS)).toEqual(found);
});

test("planted in the items' registry, a row with no entry, a unit reached that is none, a realm's alignment that is none, and two rows of one name, are found", () => {
  const rows: ItemRows = {
    ...ITEM_ROWS,
    'cavalry-bonus': {
      ...MAGIC_ITEM_EFFECTS_THE_REGISTRY_HOLDS['cavalry-bonus'],
      reaches: ['Free Lances', 'Planted Horse'],
    },
    'chalice-of-dawn': { ...MAGIC_ITEM_EFFECTS_THE_REGISTRY_HOLDS['chalice-of-dawn'], forARealmThatIs: 'Planted' },
    'heavy-bonus': { ...MAGIC_ITEM_EFFECTS_THE_REGISTRY_HOLDS['heavy-bonus'], name: 'Golden Spur' },
    'planted-effect': { name: 'Planted Effect' },
  };
  expect(ITEMS(ITEM_ENTRIES, ITEM_ORDERS, rows)).toEqual([
    'cavalry-bonus reaches Planted Horse, not a unit type',
    'heavy-bonus and cavalry-bonus share the name Golden Spur',
    'chalice-of-dawn needs a realm that is Planted, not an alignment',
    'planted-effect has a content row and no entry',
  ]);
});

test("the spells' registry holds each effect once, in the order of its stage, and each content row is sound", () => {
  expect(SPELLS_REGISTRY(SPELL_ENTRIES, SPELL_ORDERS, SPELL_ROWS)).toEqual([]);
  expect(Object.keys(SPELL_ENTRIES).length).toBeGreaterThan(0);
  const ordered = new Set(Object.values(SPELL_ORDERS).flatMap((stages) => Object.values(stages).flat()));
  expect([...ordered].sort()).toEqual(Object.keys(SPELL_ENTRIES).sort());
});

test("planted in the spells' registry, an entry left out of its order, a row with no entry, a name that is no spell, a fn that isn't its spell's, and two rows of one name, are found", () => {
  const orders: Orders = {
    ...SPELL_ORDERS,
    strength: {
      ...SPELL_ORDERS['strength'],
      'a battle spell is cast before the battle': SPELLS_CAST.filter((s) => s !== 'curse'),
    },
  };
  const rows: SpellRows = {
    ...SPELL_ROWS,
    fireball: { ...SPELL_EFFECTS_THE_REGISTRY_HOLDS.fireball, name: 'Planted Fireball' },
    spiritwrack: { ...SPELL_EFFECTS_THE_REGISTRY_HOLDS.spiritwrack, fn: 'white_planted' },
    'holy-symbol': { ...SPELL_EFFECTS_THE_REGISTRY_HOLDS['holy-symbol'], name: 'Curse', fn: 'necromancy_curse' },
    'planted-spell': { name: 'Resurrect', fn: 'white_resurrect' },
  };
  expect(SPELLS_REGISTRY(SPELL_ENTRIES, orders, rows)).toEqual([
    'curse is in the order of strength: a battle spell is cast before the battle 0 times',
    "fireball's name, Planted Fireball, is no spell",
    'holy-symbol and curse share the name Curse',
    "spiritwrack's fn, white_planted, is not Spiritwrack's (white_spiritwrack)",
    'planted-spell has a content row and no entry',
  ]);
});

/** Each stage of the Cast Spell order's checks, by the flag of a spell's row (`asAnOrder`) it reads (plan P1-19y). */
const THE_FLAG_OF_EACH_CHECK = {
  'a charmed hero will not turn it on his lord': 'aCharmedHeroWillNotTurnItOnHisLord',
  'a spell that costs no casting slot': 'aGrandCathedralFreesItsSlot',
  "a spell's mark must stand in the province": 'itsMarkMustStandInTheProvince',
  'a cloaked mark is shielded from it': 'aCloakedMarkIsShieldedFromIt',
  "its mark may be an ally's hero": 'itsMarkMayBeAnAllysHero',
  'an item casts it on its wearer only': 'anItemCastsItOnItsWearerOnly',
  'a Bless ward may turn it aside': 'aBlessWardMayTurnItAside',
} as const;
/** A spell's row as the order's checks read it (its flags by any name, so a planted row may set one or not). */
type ARowsFlags = Readonly<
  Record<string, { readonly name: string; readonly asAnOrder?: Readonly<Partial<Record<string, true>>> }>
>;
/** Where a stage of the order's checks and the rows' flags part: a spell whose row sets the flag and is not in the
 *  stage's order, or one in the order whose row doesn't set it. */
const whereTheChecksAndTheFlagsPart = (orders: Orders, rows: ARowsFlags) =>
  Object.entries(THE_FLAG_OF_EACH_CHECK).flatMap(([stage, flag]) => {
    const ordered = orders['orderValidity']?.[stage] ?? [];
    const flagged = Object.keys(rows).filter((slug) => rows[slug]?.asAnOrder?.[flag] === true);
    return [
      ...flagged.filter((slug) => !ordered.includes(slug)).map((slug) => `${slug} sets ${flag}, not in ${stage}`),
      ...ordered.filter((slug) => !flagged.includes(slug)).map((slug) => `${slug} is in ${stage}, not setting ${flag}`),
    ];
  });

test("each of the Cast Spell order's checks holds the spells whose row sets its flag, and no other", () => {
  expect(Object.keys(SPELL_ORDERS['orderValidity'] ?? {}).sort()).toEqual(Object.keys(THE_FLAG_OF_EACH_CHECK).sort());
  expect(whereTheChecksAndTheFlagsPart(SPELL_ORDERS, SPELL_EFFECTS_THE_REGISTRY_HOLDS)).toEqual([]);
});

test("planted, a flag of the order's checks with no entry, and an entry with no flag, are found", () => {
  const rows: ARowsFlags = {
    ...SPELL_EFFECTS_THE_REGISTRY_HOLDS,
    flood: { name: 'Flood', asAnOrder: {} },
    oratory: {
      name: 'Oratory',
      asAnOrder: {
        itsMarkMustStandInTheProvince: true,
        itsMarkMayBeAnAllysHero: true,
        aCloakedMarkIsShieldedFromIt: true,
      },
    },
  };
  expect(whereTheChecksAndTheFlagsPart(SPELL_ORDERS, rows)).toEqual([
    'oratory sets aCloakedMarkIsShieldedFromIt, not in a cloaked mark is shielded from it',
    'flood is in a Bless ward may turn it aside, not setting aBlessWardMayTurnItAside',
  ]);
});

/** A kind of discovery effect's row as this test reads it (its kind as any string, so a planted row may name one that
 *  no discovery has). */
type DiscoveryRows = Readonly<Record<string, { readonly kind: string }>>;

/** Every kind of effect SAGE_DISCOVERIES_P's rows name (`effect` and `effect2`). */
const THE_KINDS_IN_CONTENT: ReadonlySet<string> = new Set(
  SAGE_DISCOVERIES_P.flatMap((d): readonly { readonly kind?: string }[] => [
    ...('effect' in d ? [d.effect] : []),
    ...('effect2' in d ? [d.effect2] : []),
  ]).flatMap((e) => (e.kind === undefined ? [] : [e.kind])),
);

/** The kinds of SAGE_DISCOVERIES_P the discoveries' registry hasn't taken yet: each row of the family took its own off
 *  (plan P1-19's discoveries family, rows ab to ah), to none. */
const THE_KINDS_NOT_YET_TAKEN: readonly string[] = [];

/** What a kind's row breaks: its kind a kind of an effect of SAGE_DISCOVERIES_P. */
function whatADiscoveryKindsRowBreaks(slug: string, row: { readonly name: string }): string[] {
  return THE_KINDS_IN_CONTENT.has(row.name) ? [] : [`${slug}'s kind, ${row.name}, is no discovery's`];
}

/** Where the kinds of content and the rows part: a kind with no row that isn't listed as not yet taken, and a kind
 *  listed that has a row. */
const whereTheKindsAndTheRowsPart = (rows: DiscoveryRows, notYetTaken: readonly string[]) => {
  const taken = new Set(Object.values(rows).map((row) => row.kind));
  return [
    ...[...THE_KINDS_IN_CONTENT]
      .filter((kind) => !taken.has(kind) && !notYetTaken.includes(kind))
      .map((kind) => `${kind} has no row and isn't listed as not yet taken`),
    ...notYetTaken.filter((kind) => taken.has(kind)).map((kind) => `${kind} is listed as not yet taken, and has a row`),
  ];
};

const DISCOVERY_ENTRIES: Entries = THE_REGISTRY_OF_DISCOVERY_EFFECTS;
const DISCOVERY_ORDERS: Orders = THE_ORDER_OF_EACH_STAGE_OF_THE_DISCOVERIES;
const DISCOVERY_ROWS: DiscoveryRows = DISCOVERY_EFFECTS_THE_REGISTRY_HOLDS;
/** The registry's rows by their kind, as the shared check reads a row's name (no two may share one). */
const byTheirKind = (rows: DiscoveryRows) =>
  Object.fromEntries(Object.entries(rows).map(([slug, row]) => [slug, { name: row.kind }]));
const DISCOVERIES_REGISTRY = (entries: Entries, orders: Orders, rows: DiscoveryRows) =>
  whatTheRegistryBreaks(entries, orders, byTheirKind(rows), whatADiscoveryKindsRowBreaks);

test("the discoveries' registry holds each effect once, in the order of its stage, and each content row is sound", () => {
  expect(DISCOVERIES_REGISTRY(DISCOVERY_ENTRIES, DISCOVERY_ORDERS, DISCOVERY_ROWS)).toEqual([]);
  expect(Object.keys(DISCOVERY_ENTRIES).length).toBeGreaterThan(0);
  const ordered = new Set(Object.values(DISCOVERY_ORDERS).flatMap((stages) => Object.values(stages).flat()));
  expect([...ordered].sort()).toEqual(Object.keys(DISCOVERY_ENTRIES).sort());
});

test("every kind of the discoveries' effects has its row in the registry's content, or is listed as not yet taken", () => {
  // ctaQuality went with Muster Rolls (R-263), consecrate with Holy Sites (R-288), plunder with Raiding Parties (R-306),
  // harvestCost with Corpse-Carters (R-324)
  expect(THE_KINDS_IN_CONTENT.size).toBe(54);
  expect(whereTheKindsAndTheRowsPart(DISCOVERY_ROWS, THE_KINDS_NOT_YET_TAKEN)).toEqual([]);
});

test("planted in the discoveries' registry, an entry left out of its order, a row with no entry, a kind no discovery has, two rows of one kind, a kind with no row unlisted, and a kind listed with a row, are found", () => {
  const orders: Orders = {
    ...DISCOVERY_ORDERS,
    strength: { ...DISCOVERY_ORDERS['strength'], "a realm's discoveries add to a siege": [] },
  };
  // every kind has its row since P1-19ah, so a row with no entry whose kind is a discovery's is Messenger Birds' row
  // under another slug (its entry left with no row), and the planted list names its kind
  const withoutMessengerBirds: DiscoveryRows = Object.fromEntries(
    Object.entries(DISCOVERY_ROWS).filter(([slug]) => slug !== 'messenger-birds'),
  );
  const rows: DiscoveryRows = {
    ...withoutMessengerBirds,
    fanaticism: { kind: 'plantedFervour' },
    casting: { kind: 'siege' },
    'planted-kind': { kind: 'extendedIntel' },
  };
  expect(DISCOVERIES_REGISTRY(DISCOVERY_ENTRIES, orders, rows)).toEqual([
    "siegecraft is in the order of strength: a realm's discoveries add to a siege 0 times",
    "fanaticism's kind, plantedFervour, is no discovery's",
    'casting and siegecraft share the name siege',
    'planted-kind has a content row and no entry',
    'messenger-birds has an entry and no content row',
  ]);
  expect(whereTheKindsAndTheRowsPart(rows, [...THE_KINDS_NOT_YET_TAKEN, 'extendedIntel'])).toEqual([
    "cast has no row and isn't listed as not yet taken",
    "fanatic has no row and isn't listed as not yet taken",
    'extendedIntel is listed as not yet taken, and has a row',
  ]);
  // a kind's row taken away, and the kind left off the list
  expect(whereTheKindsAndTheRowsPart(withoutMessengerBirds, THE_KINDS_NOT_YET_TAKEN)).toEqual([
    "extendedIntel has no row and isn't listed as not yet taken",
  ]);
});

/** A kind of perk's row as this test reads it (its ward or rider and the items' effect it names as any string, so a
 *  planted row may name one no perk has, or another kind's effect). */
type PerkRows = Readonly<
  Record<
    string,
    {
      readonly carriedAs: { readonly ward: string } | { readonly rider: string };
      readonly theItemsEffectItReaches?: string;
    }
  >
>;

/** A kind of perk as MONSTERS_P writes it: its `fx.ward`, or its rider's key. */
const aPerksKind = (fx: Readonly<Record<string, unknown>>): string =>
  typeof fx['ward'] === 'string' ? fx['ward'] : (Object.keys(fx)[0] ?? '');
/** A row's kind: its ward, or its rider. */
const aRowsKind = (carriedAs: PerkRows[string]['carriedAs']): string =>
  'ward' in carriedAs ? carriedAs.ward : carriedAs.rider;

/** Every kind of perk MONSTERS_P's guardians carry. */
const THE_PERKS_KINDS_IN_CONTENT: ReadonlySet<string> = new Set(
  MONSTERS_P.flatMap((guardian) => guardian.passives.map((perk) => aPerksKind(perk.fx))),
);

/** The items' effects by the ward or rider they are carried as (the items' rows' `carriedAs`). */
const THE_ITEMS_EFFECT_OF_EACH_WARD_AND_RIDER: ReadonlyMap<string, string> = new Map(
  Object.entries(MAGIC_ITEM_EFFECTS_THE_REGISTRY_HOLDS).flatMap(([slug, row]): [string, string][] => {
    const carriedAs: Readonly<Record<string, unknown>> = row.carriedAs;
    const key = carriedAs['ward'] ?? carriedAs['rider'];
    return typeof key === 'string' ? [[key, slug]] : [];
  }),
);

/** The kinds of perk whose effect is still read inline, with no stage in the registry and no items' effect: none since
 *  P1-19aj took the guardian's own wards (the stun ward, the lingering-harm ward, the ward against one school). */
const THE_PERKS_STILL_READ_INLINE: readonly string[] = [];

/** What a perk kind's row breaks: its kind a kind of a perk of MONSTERS_P, and the items' effect it names that of its
 *  own ward or rider, exactly when an item carries it. */
function whatAPerkKindsRowBreaks(rows: PerkRows) {
  return (slug: string, row: { readonly name: string }): string[] => {
    const broken = THE_PERKS_KINDS_IN_CONTENT.has(row.name) ? [] : [`${slug}'s kind, ${row.name}, is no perk's`];
    const named = rows[slug]?.theItemsEffectItReaches;
    const itsOwn = THE_ITEMS_EFFECT_OF_EACH_WARD_AND_RIDER.get(row.name);
    if (named !== itsOwn) broken.push(`${slug} names ${named ?? 'no item effect'}, not ${itsOwn ?? 'none'}`);
    return broken;
  };
}

/** Where the entries with no stage and the list part: an entry with no stage whose row names no items' effect and that
 *  isn't listed, and a kind listed that has a stage or names an items' effect. Then every kind of content with no row. */
const whereTheStagesAndTheListPart = (entries: Entries, rows: PerkRows, stillInline: readonly string[]) => [
  ...Object.entries(entries)
    .filter(
      ([slug, hooks]) =>
        Object.keys(hooks).length === 0 &&
        rows[slug]?.theItemsEffectItReaches === undefined &&
        !stillInline.includes(slug),
    )
    .map(([slug]) => `${slug} has no stage, names no item effect, and isn't listed as still read inline`),
  ...stillInline
    .filter((slug) => Object.keys(entries[slug] ?? {}).length > 0 || rows[slug]?.theItemsEffectItReaches !== undefined)
    .map((slug) => `${slug} is listed as still read inline, and has a stage or an item effect`),
  ...[...THE_PERKS_KINDS_IN_CONTENT]
    .filter((kind) => !Object.values(rows).some((row) => aRowsKind(row.carriedAs) === kind))
    .map((kind) => `${kind} has no row`),
];

const PERK_ENTRIES: Entries = THE_REGISTRY_OF_GUARDIAN_PERKS;
const PERK_ORDERS: Orders = THE_ORDER_OF_EACH_STAGE_OF_THE_GUARDIAN_PERKS;
const PERK_ROWS: PerkRows = GUARDIAN_PERKS_THE_REGISTRY_HOLDS;
const PERKS_REGISTRY = (entries: Entries, orders: Orders, rows: PerkRows) =>
  whatTheRegistryBreaks(
    entries,
    orders,
    Object.fromEntries(Object.entries(rows).map(([slug, row]) => [slug, { name: aRowsKind(row.carriedAs) }])),
    whatAPerkKindsRowBreaks(rows),
  );

test("the guardian perks' registry holds each effect once, in the order of its stage, and each content row is sound", () => {
  expect(PERKS_REGISTRY(PERK_ENTRIES, PERK_ORDERS, PERK_ROWS)).toEqual([]);
  expect(Object.keys(PERK_ENTRIES)).toHaveLength(17);
});

test("every kind of the guardians' perks has its row, and an entry with no stage names the items' effect or is listed as still read inline", () => {
  expect(THE_PERKS_KINDS_IN_CONTENT.size).toBe(17);
  expect(whereTheStagesAndTheListPart(PERK_ENTRIES, PERK_ROWS, THE_PERKS_STILL_READ_INLINE)).toEqual([]);
});

test("planted in the guardian perks' registry, an entry left out of its order, a row with no entry, a kind no perk has, two rows of one kind, a wrong item effect, and the list's two partings, are found", () => {
  const orders: Orders = {
    ...PERK_ORDERS,
    personalCombat: { ...PERK_ORDERS['personalCombat'], "a guardian's perks: what his card turns": ['a-tough-hide'] },
  };
  const withoutThorns: PerkRows = Object.fromEntries(Object.entries(PERK_ROWS).filter(([slug]) => slug !== 'thorns'));
  const rows: PerkRows = {
    ...withoutThorns,
    'hard-to-hit': { carriedAs: { ward: 'plantedDodge' } },
    'a-dread-aura': { carriedAs: { rider: 'burn' }, theItemsEffectItReaches: 'burn-rider' },
    'a-keen-eye': { carriedAs: { rider: 'hitBonus' }, theItemsEffectItReaches: 'damage-bonus-rider' },
    'a-stun-ward': { carriedAs: { ward: 'stunWard' }, theItemsEffectItReaches: 'stun-immunity' },
    'planted-perk': { carriedAs: { ward: 'thorns' } },
  };
  expect(PERKS_REGISTRY(PERK_ENTRIES, orders, rows)).toEqual([
    "spell-resistance is in the order of personalCombat: a guardian's perks: what his card turns 0 times",
    "arrow-proof is in the order of personalCombat: a guardian's perks: what his card turns 0 times",
    'a-stun-ward names stun-immunity, not none',
    "hard-to-hit's kind, plantedDodge, is no perk's",
    'a-keen-eye names damage-bonus-rider, not hit-bonus-rider',
    'a-fire-or-frost-aura and a-dread-aura share the name burn',
    'planted-perk names no item effect, not thorns',
    'planted-perk has a content row and no entry',
    'thorns has an entry and no content row',
  ]);
  // the guardian's own wards' stages taken away again, as before P1-19aj
  const withTheOwnWardsInline: Entries = {
    ...PERK_ENTRIES,
    'a-ward-against-one-school': {},
    'a-lingering-harm-ward': {},
  };
  expect(whereTheStagesAndTheListPart(withTheOwnWardsInline, rows, ['a-stun-ward', 'a-tough-hide'])).toEqual([
    "a-ward-against-one-school has no stage, names no item effect, and isn't listed as still read inline",
    "a-lingering-harm-ward has no stage, names no item effect, and isn't listed as still read inline",
    "hard-to-hit has no stage, names no item effect, and isn't listed as still read inline",
    // its row taken away (above)
    "thorns has no stage, names no item effect, and isn't listed as still read inline",
    'a-stun-ward is listed as still read inline, and has a stage or an item effect',
    'a-tough-hide is listed as still read inline, and has a stage or an item effect',
    'dodge has no row',
    'aura has no row',
  ]);
});

/** An alignment ability's row as this test reads it (its alignment as any string, so a planted row may name one that
 *  isn't). */
type AbilityRows = Readonly<Record<string, { readonly alignment: string; readonly howItIsUsed?: string }>>;

/** The discoveries' names and their effects' slugs, lower case, which no ability's key, read as words, may be. */
const THE_DISCOVERIES_NAMES: ReadonlySet<string> = new Set([
  ...SAGE_DISCOVERIES_P.map((d) => d.name.toLowerCase()),
  ...Object.keys(DISCOVERY_EFFECTS_THE_REGISTRY_HOLDS).map((slug) => slug.replace(/-/g, ' ')),
]);
/** The alignment orders' keys (Call to Arms went in B-09b, Swear a Vow came; Lend the King's Arm in B-09c1; Harvest the
 *  Field went in B-09g), each a row given as an order (plan P1-19's alignment abilities family, row
 *  P1-19aw1). */
const THE_ORDERS_KEYS = [
  'consecrate',
  'broker',
  'embargo',
  'trade-pact',
  'perform-rite',
  'swear-a-vow',
  'lend-the-kings-arm',
  'proclaim-crusade',
  'end-crusade',
  'spread-dread',
  'night-attack',
  'bind-the-bones',
  'blight-the-land',
  'hidden-paths',
  'grow-the-wild',
  'call-the-mist',
];
/** Whether a row is given as an order (a king's or a hero's), not always on. */
const isGivenAsAnOrder = (row: { readonly howItIsUsed?: string | undefined }): boolean =>
  row.howItIsUsed === "a king's order" || row.howItIsUsed === "a hero's order";

/** What an ability's row breaks: its alignment an alignment, its key no discovery's name or effect's slug, and an
 *  order's key a row given as an order. */
function whatAnAlignmentAbilitysRowBreaks(
  slug: string,
  row: { readonly name: string; readonly alignment: string; readonly howItIsUsed?: string | undefined },
): string[] {
  const broken: string[] = [];
  if (!alignments.has(row.alignment)) broken.push(`${slug}'s alignment, ${row.alignment}, is not an alignment`);
  if (THE_DISCOVERIES_NAMES.has(slug.replace(/-/g, ' '))) broken.push(`${slug} reads as a discovery's name or slug`);
  if (THE_ORDERS_KEYS.includes(slug) && !isGivenAsAnOrder(row))
    broken.push(`${slug} is an alignment order's key, on a row not given as an order`);
  return broken;
}

const ABILITY_ENTRIES: Entries = THE_REGISTRY_OF_ALIGNMENT_ABILITIES;
const ABILITY_ORDERS: Orders = THE_ORDER_OF_EACH_STAGE_OF_THE_ALIGNMENT_ABILITIES;
const ABILITY_ROWS: AbilityRows = ALIGNMENT_ABILITIES;
/** The rows with their slug as the name the shared check reads (an ability has no name unless it is an order). */
const ABILITIES_REGISTRY = (entries: Entries, orders: Orders, rows: AbilityRows) =>
  whatTheRegistryBreaks(
    entries,
    orders,
    Object.fromEntries(
      Object.entries(rows).map(([slug, row]) => [
        slug,
        { name: slug, alignment: row.alignment, howItIsUsed: row.howItIsUsed },
      ]),
    ),
    whatAnAlignmentAbilitysRowBreaks,
  );

/** The abilities read in src/engine/rules-on-plain-values/, which the player portal shares and which may import only
 *  src/content, so their entries have no stage (P1-19ax2: war
 *  without warning, the risen dead's hand-over; P1-19ay1: the world). */
const THE_ABILITIES_READ_IN_THE_RULES_THE_PORTAL_SHARES: readonly string[] = [
  'war-without-warning-of-an-evil-realm',
  'war-without-warning-of-an-undead-realm',
  'the-risen-dead-follow-only-the-undead',
  // B-09c2 item 8 (R-275): the creeds that may not ally, read by the turn, the bots and the Diplomacy card
  'a-good-realm-allies-with-no-evil-or-undead-realm',
  // B-09c2 item 9 (R-276): the realms an ally's sight shows, read by the view for each realm
  'a-good-realm-and-its-ally-share-their-sight-of-a-common-enemy',
  // B-09c2 item 10 (R-277): whose land a host on Defend rides out to and whose battle a host joins
  'a-good-realm-and-its-ally-defend-each-others-land',
  // B-09c2 item 12 (R-278): the gifts of friendship Early Winter pays and the report forecasts
  'a-good-realm-and-its-ally-exchange-gifts-of-friendship',
  // B-09f item 7 (R-315): the Tribute of Fear Early Winter takes and the report forecasts
  'tribute-of-fear',
  // B-09h item 6: Grave Goods, which Early Winter takes and the report forecasts
  'grave-goods',
  // B-09h item 7 (R-342, R-343): Lichdom, which the hero's death and the new turn ask
  'lichdom',
  // B-09h item 8 (R-344 to R-348): the soul taken, which the hero's death, the new turn and Resurrect ask
  'the-soul-is-taken',
  // batch C item 8 (R-489): the fallen rise Undead, which Resurrect, the bots' raising and the realm's report ask
  'the-fallen-rise-undead',
  // B-09h item 9 (R-349): Desecrate, which the capture asks
  'desecrate',
  // B-09f item 9: Casting down the altars, read by the capture of consecrated ground
  'casting-down-the-altars',
  // B-09f item 8 (R-304): Beast-masters, read by the beast command the engine and the player portal share
  'the-beast-masters-of-an-evil-realm',
  // B-09i item 4 (R-355): Beast mastery, read by the mastery the battle, the army card and the bots share
  'beast-mastery',
  // B-09k item 4 (R-387, R-388): Open ranks, read by the kin rule the battle, the army card and the bots share
  'open-ranks',
  // B-09i item 6 (R-357): Beast-friend, read by the beast command Beast-masters shares
  'beast-friend',
  // B-09i item 7 (R-358): The Wood Provides, read by the wages on plain values
  'the-wood-provides',
  // B-09i item 8: Healers' fees, read by Early Winter on plain values
  'healers-fees',
  // B-09i item 9 (R-360): Green healing, read after the phases on plain values
  'green-healing',
  // B-09j item 2 (R-366 to R-369): the Rite of Awakening, read by Perform Rite, Early Winter and the report on plain values
  'the-rite-of-awakening',
  // B-09j item 3 (R-371): the Rite of Supplanting, read by Perform Rite on plain values
  'the-rite-of-supplanting',
  // B-09j item 9 (R-380, R-381): the Rite of the Ley, read by Perform Rite, the report and the bots on plain values
  'the-rite-of-the-ley',
  // B-09j item 11 (R-384): the ancestors' watch, read by the realm's view on plain values
  'the-ancestors-watch',
  // B-09h item 5 (R-341): the standing dead, read by the crumbling after the phases on plain values
  'the-standing-dead',
  // B-09h item 3 (R-336, R-337): the barrow dead, read by the new turn's graves step on plain values
  'the-barrow-dead',
  // P1-19ay1: the world, which world creation asks at no stage of a turn (the join form shares the last two)
  'a-divine-king-starts-with-white-magic',
  'a-druidic-king-starts-with-druid',
  'an-evil-king-starts-with-druid',
  'a-pagan-king-starts-with-explorer',
  'an-undead-king-starts-with-necromancy',
  'an-undead-king-starts-with-a-skeletal-company',
  'a-pagan-capital-opens-beside-the-ritual-stones',
  'a-druidic-capital-opens-beside-creatures',
  'a-druidic-home-is-forest-or-jungle',
  'an-evil-capital-opens-beside-monsters',
  'a-druidic-wanderer-knows-the-druids-craft',
  'one-divine-realm-a-game',
  'one-undead-realm-a-game',
];

test("the alignment abilities' registry holds each effect once, in the order of its stage, and each content row is sound", () => {
  expect(ABILITIES_REGISTRY(ABILITY_ENTRIES, ABILITY_ORDERS, ABILITY_ROWS)).toEqual([]);
  expect(Object.keys(ABILITY_ENTRIES).length).toBeGreaterThan(0);
  const ordered = new Set(Object.values(ABILITY_ORDERS).flatMap((stages) => Object.values(stages).flat()));
  // (the orders' entries are at orderValidity: who may give each, P1-19aw2, in the rows' order; and Swear a Vow's the
  // bond of the vow a hero holds too, B-09b)
  const theOrders = Object.keys(ABILITY_ROWS).filter((slug) => isGivenAsAnOrder(ABILITY_ROWS[slug] ?? {}));
  expect(theOrders).toEqual(THE_ORDERS_KEYS);
  expect(ABILITY_ORDERS['orderValidity']).toEqual({
    'who may give an alignment order': THE_ORDERS_KEYS,
    "a sworn hero's bond forbids an order": ['swear-a-vow'],
  });
  for (const slug of theOrders)
    expect(Object.keys(ABILITY_ENTRIES[slug] ?? {}), `${slug}'s entry`).toEqual(['orderValidity']);
  expect([...ordered].sort()).toEqual(
    Object.keys(ABILITY_ENTRIES)
      .filter((slug) => !THE_ABILITIES_READ_IN_THE_RULES_THE_PORTAL_SHARES.includes(slug))
      .sort(),
  );
  // each one listed is an entry with no stage, and none in any stage's order
  for (const slug of THE_ABILITIES_READ_IN_THE_RULES_THE_PORTAL_SHARES)
    expect(ABILITY_ENTRIES[slug], `${slug}'s entry`).toEqual({});
});

test("planted in the alignment abilities' registry, an entry left out of its order, a row with no entry, an alignment that isn't one, a discovery's name or slug as a key, and an order's key on a row not given as an order, are found", () => {
  const orders: Orders = {
    ...ABILITY_ORDERS,
    turnEnd: { ...ABILITY_ORDERS['turnEnd'], "a realm's alignment adds to its tax": [] },
  };
  const rows: AbilityRows = {
    ...ABILITY_ROWS,
    'parish-dues': { alignment: 'Divine' }, // discovery ad04's name since B-09d (R-289; Tithes is now an ability's)
    'province-tax': { alignment: 'Neutral' },
    broker: { alignment: 'Neutral' },
    'planted-ability': { alignment: 'Mercantile' },
  };
  expect(ABILITIES_REGISTRY(ABILITY_ENTRIES, orders, rows)).toEqual([
    "neutral-trade is in the order of turnEnd: a realm's alignment adds to its tax 0 times",
    "broker is an alignment order's key, on a row not given as an order",
    "parish-dues reads as a discovery's name or slug",
    'parish-dues has a content row and no entry',
    "province-tax reads as a discovery's name or slug",
    'province-tax has a content row and no entry',
    "planted-ability's alignment, Mercantile, is not an alignment",
    'planted-ability has a content row and no entry',
  ]);
});

/** Incomes as Early Winter's collection and the report's forecast may hand them: whole sums, and what a guard reads as
 *  none. */
const INCOMES: readonly (number | null | undefined)[] = [
  ...Array.from({ length: 301 }, (_, i) => i),
  null,
  undefined,
  Number.NaN,
];

test('neutralTradeGold gives a Neutral realm a fifth of its income, rounded down, and any other realm, or none, nothing', () => {
  for (const alignment of [...KC_ALIGNMENTS, undefined])
    for (const income of INCOMES)
      expect(neutralTradeGold({ alignment }, income), `${String(alignment)}, ${String(income)}`).toBe(
        alignment === 'Neutral' ? Math.floor((Number(income) || 0) / 5) : 0,
      );
  expect([
    neutralTradeGold(null, 10),
    neutralTradeGold(undefined, 10),
    neutralTradeGold({ alignment: 'Neutral' }, 10),
  ]).toEqual([0, 0, 2]);
});

test('the runner of "a realm\'s alignment adds to its tax" and the Neutral trade\'s effect give what neutralTradeGold gives', () => {
  for (const alignment of [...KC_ALIGNMENTS, undefined, null])
    for (const income of INCOMES) {
      const theGold = whatARealmsAlignmentAddsToItsTax(alignment, { theIncome: income });
      expect(theGold, `${String(alignment)}, ${String(income)}`).toBe(
        neutralTradeGold({ alignment: alignment ?? undefined }, income),
      );
    }
  expect(INCOMES.map((income) => A_REALMS_ALIGNMENT_ADDS_TO_ITS_TAX['neutral-trade']({ theIncome: income }))).toEqual(
    INCOMES.map((income) => neutralTradeGold({ alignment: 'Neutral' }, income)),
  );
});

test('the runner of "a realm\'s consecrated ground raises a province\'s tax" and its effect give the tax ×1.3, rounded (Tithes, B-09d: R-289)', () => {
  const taxes = Array.from({ length: 301 }, (_, i) => i);
  expect(taxes.map((theTax) => theTaxOfAProvinceOnConsecratedGround({ theTax }))).toEqual(
    taxes.map((t) => Math.round(t * 1.3)),
  );
  expect(
    taxes.map((theTax) => A_REALMS_CONSECRATED_GROUND_RAISES_A_PROVINCES_TAX['consecrated-ground-tax']({ theTax })),
  ).toEqual(taxes.map((t) => Math.round(t * 1.3)));
  // rounded to the nearest, a half up, as Math.round does: 1 → 1, 5 → 7, 10 → 13
  expect([1, 5, 10].map((theTax) => theTaxOfAProvinceOnConsecratedGround({ theTax }))).toEqual([1, 7, 13]);
});

test("the runner of \"a realm's alignment gives a side its chance of zeal\" gives each creed's chance as the old table did, and Neutral's to any other", () => {
  const theOldTable: Readonly<Record<string, number>> = {
    Divine: 0, // since B-09d (R-262): 0.5 before
    Good: 0, // since B-09b (R-262): 0.4 before
    Druidic: 0, // since B-09i (R-351): 0.2 before
    Neutral: 0, // since B-09k (R-262): 0.1 before
    Pagan: 0, // since B-09j (R-262): 0.15 before
    Evil: 0, // since B-09f (R-262): 0.25 before
    Undead: 0.0,
  };
  for (const alignment of KC_ALIGNMENTS)
    expect(theChanceOfZealARealmsAlignmentGivesASide(alignment), alignment).toBe(theOldTable[alignment]);
  // a realm of none, or none given, fights as Neutral; an alignment none holds reads Neutral's row too (B-09k: the old
  // `?? 0.1` repeated Neutral's figure)
  expect([null, undefined, '', 'Mercantile'].map((a) => theChanceOfZealARealmsAlignmentGivesASide(a))).toEqual([
    0, 0, 0, 0,
  ]);
});

test("a Good realm's creed gives its side no zeal: its row's chance is 0 (R-262, B-09b)", () => {
  expect(ALIGNMENT_ABILITIES['zeal-of-a-good-realm'].theNumbers.theChanceOfZeal.value).toBe(0);
  expect(theChanceOfZealARealmsAlignmentGivesASide('Good')).toBe(0);
});

test("a Divine realm's creed gives its side no zeal: its row's chance is 0, and the row keeps the strength of zeal every creed fights at (R-262, B-09d)", () => {
  expect(ALIGNMENT_ABILITIES['zeal-of-a-divine-realm'].theNumbers.theChanceOfZeal.value).toBe(0);
  expect(ALIGNMENT_ABILITIES['zeal-of-a-divine-realm'].theNumbers.theStrengthOfZeal.value).toBe(1.3);
  expect(theChanceOfZealARealmsAlignmentGivesASide('Divine')).toBe(0);
});

test("a side's whole chance of zeal is its creed's and its discoveries' share, never below 0, and an Undead realm's discoveries add none (R-213)", () => {
  // War Chants' 15% (or any share) to each creed's own chance; an Undead realm's stays 0
  for (const alignment of KC_ALIGNMENTS)
    expect(theChanceOfZealOfASide(alignment, 0.15), alignment).toBeCloseTo(
      alignment === 'Undead' ? 0 : theChanceOfZealARealmsAlignmentGivesASide(alignment) + 0.15,
    );
  expect(theChanceOfZealOfASide(null, 0.15)).toBeCloseTo(0.15); // a realm of none reads Neutral's 0 (B-09k)
  expect(theChanceOfZealOfASide('Evil', -0.5)).toBe(0);
});

test("zeal lifts a seized side ×1.3; the dead fear nothing lifts an Undead realm's skeletal company ×1.5 and nothing else (R-325)", () => {
  expect([theFactorZealLiftsASideBy(true), theFactorZealLiftsASideBy(false)]).toEqual([1.3, 1]);
  for (const alignment of [...KC_ALIGNMENTS, null, undefined])
    for (const isItSkeletal of [true, false])
      expect(
        theFactorARealmsAlignmentStrengthensACompanyItsCommanderLeadsBy(alignment, {
          isItSkeletal,
          theBlightedProvincesItsRealmHolds: 0,
        }),
        `${String(alignment)}, skeletal ${String(isItSkeletal)}`,
      ).toBe(alignment === 'Undead' && isItSkeletal ? 1.5 : null);
});

test("savage fury is an Evil force's with a Monster in it, ×1.5 attacking and ×1.25 defending, whoever leads it", () => {
  const forces = {
    'no skeleton and no Monster': [{ type: 'Men-at-Arms' }],
    'a skeletal unit': [{ type: 'Men-at-Arms' }, { type: 'Men-at-Arms', _isSkeletal: true }],
    'a Monster': [{ type: 'Men-at-Arms' }, { type: 'Cave Trolls' }],
    'a skeletal unit and a Monster': [{ type: 'Cave Trolls' }, { type: 'Men-at-Arms', _isSkeletal: true }],
    'no unit': [],
  };
  for (const alignment of [...KC_ALIGNMENTS, null, undefined])
    for (const [what, theForce] of Object.entries(forces)) {
      const align = (alignment ?? '') || 'Neutral';
      const monster = theForce.some((a) => a.type === 'Cave Trolls');
      const said = `${String(alignment)}, ${what}`;
      // Savage Fury (B-09f, R-313): a whole-force factor of its own, an Evil force with a Monster in it, ×1.5
      // attacking and ×1.25 defending
      for (const isItAttacking of [true, false])
        expect(
          theStrengthsARealmsAlignmentGivesASidesWholeForce(alignment, {
            isItAttacking,
            theForce,
            theProvince: { isItHeldByNoRealm: false, isItHeldByTheSidesRealm: false },
            theFavourOfTheSidesRealm: 0,
          }),
          said,
        ).toEqual(
          align === 'Evil' && monster ? [{ theAbility: 'savage-fury', theFactor: isItAttacking ? 1.5 : 1.25 }] : [],
        );
    }
});

test("Shield of the Realm (B-09b): a Good realm's company on its own ground pays half its wage, its half golds carried to the next as the war-spoils' are, never below 1g; no other creed cuts it", () => {
  for (const a of [...KC_ALIGNMENTS, null, undefined] as const) {
    const said = String(a);
    // a host of four 3g companies, then a 1g company, the carry handed on: 1, 2, 1, 2 and 1 (7 of 13) for Good
    let theHalfGoldsCarried = 0;
    const paid: number[] = [];
    for (const theWage of [3, 3, 3, 3, 1]) {
      const theCut = theWageOfACompanyOnItsRealmsOwnGround(a, { theWage, theHalfGoldsCarried });
      paid.push(theCut.theWage);
      theHalfGoldsCarried = theCut.theHalfGoldsCarried;
    }
    expect(paid, said).toEqual(a === 'Good' ? [1, 2, 1, 2, 1] : [3, 3, 3, 3, 1]);
    expect(theHalfGoldsCarried, said).toBe(0);
    // an odd wage leaves half a gold carried; a 4g company pays 2 and leaves the carry as it was
    expect(theWageOfACompanyOnItsRealmsOwnGround(a, { theWage: 3, theHalfGoldsCarried: 0 }), said).toEqual(
      a === 'Good' ? { theWage: 1, theHalfGoldsCarried: 0.5 } : { theWage: 3, theHalfGoldsCarried: 0 },
    );
    expect(theWageOfACompanyOnItsRealmsOwnGround(a, { theWage: 4, theHalfGoldsCarried: 0.5 }), said).toEqual(
      a === 'Good' ? { theWage: 2, theHalfGoldsCarried: 0.5 } : { theWage: 4, theHalfGoldsCarried: 0.5 },
    );
  }
});

test("the runners of the other battle factors give each creed what the engine's checks gave before", () => {
  const creeds = [...KC_ALIGNMENTS, 'Neutral', null, undefined] as const;
  for (const a of creeds) {
    const said = String(a);
    // Shield of the Realm (B-09b; Righteous Defence's ×1.1 before it): a Good realm's defenders of its own province
    // fight at ×1.5
    expect(theFactorARealmsAlignmentStrengthensItsDefenceOfItsOwnGroundBy(a), said).toBe(a === 'Good' ? 1.5 : null);
    // Home of the Wild (B-09i, R-352): a Druidic realm's whole force, any company, attacking or defending, ×1.5 in a
    // forest or jungle province
    for (const terrain of ['forest', 'jungle', 'plain', null])
      for (const isItAttacking of [true, false])
        expect(
          theStrengthsARealmsAlignmentGivesASidesWholeForce(a, {
            isItAttacking,
            theForce: [{ type: 'Yeoman Longbows' }],
            theProvince: { terrain, isItHeldByNoRealm: false, isItHeldByTheSidesRealm: false },
            theFavourOfTheSidesRealm: 0,
          }),
          `${said}, ${String(terrain)}`,
        ).toEqual(
          a === 'Druidic' && (terrain === 'forest' || terrain === 'jungle')
            ? [{ theAbility: 'home-of-the-wild', theFactor: 1.5 }]
            : [],
        );
  }
});

test("the runner of the prices gives each creed what the engine's checks gave before", () => {
  const creeds = [...KC_ALIGNMENTS, null, undefined] as const;
  for (const a of creeds) {
    const said = String(a);
    // the League hires best (B-09k, in the 2g discount's place): a Neutral realm pays half a band's price, and the band
    // joins it a tier higher; a realm of no creed, as the 2g discount was, gets neither
    expect(theShareOfAMercenaryBandsPriceARealmsAlignmentPays(a), said).toBe(a === 'Neutral' ? 0.5 : 1);
    expect(theTiersARealmsAlignmentLiftsAHiredBand(a), said).toBe(a === 'Neutral' ? 1 : 0);
  }
});

test("the runners of Divine grace, the Blood Harvest and Terror after a victory give each creed what the engine's checks gave before", () => {
  for (const a of [...KC_ALIGNMENTS, null, undefined] as const) {
    const said = String(a);
    // Divine grace: `alignment === 'Divine'` at the death, 7a-bis, 7b and 7d; then `killedOnTurn + 2` for a hero (the
    // turn after next's start, R-491), `killedOnTurn + 1` for a king, and `Math.floor(maxHp * 0.5) || 8`
    const theReturn = theReturnARealmsAlignmentGivesItsFallen(a);
    expect(theReturn, said).toEqual(
      a === 'Divine' ? { theTurnsUntilTheReturn: 2, theTurnsUntilAKingsReturn: 1, theShareOfHealth: 0.5 } : null,
    );
    // Fellowship of the Table at rest (B-09c1, R-271): a Good realm's hero with a companion beside him, double
    for (const theCompanionsBesideHim of [0, 1, 3])
      expect(
        theFactorARealmsAlignmentMultipliesARestsWholeHealBy(a, { theCompanionsBesideHim }),
        `${said}, ${String(theCompanionsBesideHim)} companions`,
      ).toBe(a === 'Good' && theCompanionsBesideHim > 0 ? 2 : null);
    // the Blood Harvest: `alignment !== 'Pagan'` returns; then `destroyed * (its gold (2, B-09j) + the discoveries')`,
    // and an even chance a foe that a company of the victor's rises (R-375)
    expect(whatARealmsAlignmentClaimsForEachFoeDestroyed(a), said).toEqual(
      a === 'Pagan' ? { theGold: 2, theChanceACompanyRises: 0.5 } : null,
    );
    // Terror after a victory (B-09f: the conquest doctrine went): both battles' `alignment === 'Evil'`
    expect(doesARealmsAlignmentLayTerrorAfterItsVictory(a), said).toBe(a === 'Evil');
  }
  // a Divine realm's return: a hero at the turn after next's start, a king at the next turn's start (R-491), and half
  // health as the old literals gave it
  const theDivineReturn = theReturnARealmsAlignmentGivesItsFallen('Divine') ?? {
    theTurnsUntilTheReturn: 0,
    theTurnsUntilAKingsReturn: 0,
    theShareOfHealth: 0,
  };
  for (const [killedOnTurn, maxHp] of [
    [0, 1],
    [3, 15],
    [7, 31],
    [12, 0],
  ] as const) {
    expect(killedOnTurn + theDivineReturn.theTurnsUntilTheReturn).toBe(killedOnTurn + 2);
    expect(killedOnTurn + theDivineReturn.theTurnsUntilAKingsReturn).toBe(killedOnTurn + 1);
    expect(Math.floor(maxHp * theDivineReturn.theShareOfHealth) || 8).toBe(Math.floor(maxHp * 0.5) || 8);
  }
});

test("loyal hearts: a Good realm's heroes can't be charmed and stay unpaid; no other creed's (R-260, B-09b, item 12)", () => {
  for (const a of [...KC_ALIGNMENTS, null, undefined, '', 'Mercantile'] as const) {
    expect(doesARealmsAlignmentShieldItsHeroesFromCharm(a), String(a)).toBe(a === 'Good');
    expect(doesARealmsAlignmentKeepItsUnpaidHeroesFromDeserting(a), String(a)).toBe(a === 'Good');
  }
});

test("the graves, the undead, war without warning and the risen dead give each creed what the engine's and the page's checks gave before", () => {
  for (const a of [...KC_ALIGNMENTS, null, undefined, '', 'Mercantile'] as const) {
    const said = String(a);
    // personal combat: `isUndead: ch.alignment === 'Undead'`
    expect(isAHeroOfTheAlignmentUndeadInPersonalCombat(a), said).toBe(a === 'Undead');
    // the turn's and the forecast's `['Evil', 'Undead'].includes(alignment)`, the reckoning's and the card's too
    expect(doesAnAlignmentDeclareWarWithoutWarning(a), said).toBe(['Evil', 'Undead'].includes(String(a)));
    // the hand-over: `!recipient || recipient.alignment === 'Undead' || recipient.hisRealmsAlignment === 'Undead'`
    for (const b of [...KC_ALIGNMENTS, null, undefined] as const)
      expect(theRisenDeadFollowAHandOverTo({ alignment: a, hisRealmsAlignment: b }), `${said}, ${String(b)}`).toBe(
        a === 'Undead' || b === 'Undead',
      );
  }
  expect(theRisenDeadFollowAHandOverTo(null)).toBe(true);
  // a value the page may hold that is no string: none of them
  for (const v of [0, Number.NaN, {}, ['Evil']]) expect(doesAnAlignmentDeclareWarWithoutWarning(v)).toBe(false);
});

test("a Good realm's alignment raises a hero's Tactical a level once he has trained one, in every situation, a vow's boon his Melee and Archery where it says, and his companions his Tactical in a battle; a Divine realm's his White a level once he has trained one (R-280, B-09d), an Undead realm's his Necromancy (R-330, B-09g), a Druidic realm's his Druid (R-356, B-09i), a Neutral realm's (or a realm of none) his Sage (B-09k), and his Spy and Thief (Guilds, B-09l); no other creed raises a skill (R-260, R-261, R-267, B-09b, B-09c1)", () => {
  const theSituations = [
    'any',
    "against a lair's guardians",
    "in personal combat outside a battle's duel",
    'in a battle',
  ] as const;
  /** Fellowship of the Table's levels (B-09c1 items 2 and 4): in a battle, 1 to his Tactical for each companion trained
   *  in it; against a lair's guardians, half his best companion's Melee, rounded up. */
  const theFellowshipsLevels = (
    theSkill: string,
    theSituation: (typeof theSituations)[number],
    theCompanions: readonly number[],
  ): number =>
    theSkill === 'tactical' && theSituation === 'in a battle'
      ? theCompanions.filter((l) => l >= 1).length
      : theSkill === 'melee' && theSituation === "against a lair's guardians"
        ? Math.ceil(Math.max(0, ...theCompanions) / 2)
        : 0;
  /** The levels each vow's boon adds to a skill in a situation (B-09b items 7 to 11), for a Good realm's hero. */
  const theVowsLevels = (
    vow: AVow | null,
    theSkill: string,
    theTrainedLevel: number,
    theSituation: (typeof theSituations)[number],
  ): number =>
    (['melee', 'archery'].includes(theSkill) &&
    ((vow === 'quest' && theSituation === "against a lair's guardians") ||
      (vow === 'champion' && theSituation === "in personal combat outside a battle's duel"))
      ? 2
      : 0) +
    // the Lore's (item 11): each magic school and Sage he has a level in, 1 higher, in every situation
    (vow === 'lore' &&
    ['white', 'psychic', 'illusory', 'elemental', 'necromancy', 'sage'].includes(theSkill) &&
    theTrainedLevel >= 1
      ? 1
      : 0);
  // B-09h (R-335): an Undead realm's barrows, none and two
  for (const theBarrowsHisRealmHolds of [0, 2] as const)
    for (const theVowHeHolds of [null, ...THE_VOWS] as const)
      for (const theTrainedLevelsOfHisCompanions of [[], [0], [1, 0, 3]] as const)
        for (const theSituation of theSituations)
          for (const a of [...KC_ALIGNMENTS, null, undefined, ''] as const)
            for (const [theSkill, theTrainedLevel] of [
              ['tactical', 0],
              ['tactical', 1],
              ['tactical', 2],
              ['tactical', 5],
              ['tactical', 9],
              ['melee', 0],
              ['melee', 3],
              ['archery', 9],
              ['sage', 2],
              ['sage', 0],
              ['white', 4],
              ['white', 0],
              ['psychic', 1],
              ['illusory', 3],
              ['elemental', 5],
              ['necromancy', 9],
              ['necromancy', 1],
              ['necromancy', 0],
              ['druid', 3],
              ['druid', 0],
              ['spy', 2],
              ['spy', 0],
              ['thief', 5],
            ] as const)
              expect(
                theLevelsARealmsAlignmentRaisesAHerosSkillBy(a, {
                  theSkill,
                  theTrainedLevel,
                  theSituation,
                  theVowHeHolds,
                  theTrainedLevelsOfHisCompanions,
                  theEffectiveLevelsOfHisCompanions: theTrainedLevelsOfHisCompanions,
                  theBarrowsHisRealmHolds,
                }),
                `${String(a)}, ${theSkill} ${String(theTrainedLevel)}, ${theSituation}, ${String(theVowHeHolds)}, companions ${theTrainedLevelsOfHisCompanions.join('/')}, barrows ${String(theBarrowsHisRealmHolds)}`,
              ).toBe(
                a === 'Good'
                  ? (theSkill === 'tactical' && theTrainedLevel >= 1 ? 1 : 0) +
                      theVowsLevels(theVowHeHolds, theSkill, theTrainedLevel, theSituation) +
                      theFellowshipsLevels(theSkill, theSituation, theTrainedLevelsOfHisCompanions)
                  : a === 'Divine'
                    ? theSkill === 'white' && theTrainedLevel >= 1
                      ? 1
                      : 0
                    : a === 'Undead'
                      ? theSkill === 'necromancy' && theTrainedLevel >= 1
                        ? 1 + theBarrowsHisRealmHolds
                        : 0
                      : a === 'Druidic'
                        ? theSkill === 'druid' && theTrainedLevel >= 1
                          ? 1
                          : 0
                        : // B-09k item 3: a Neutral realm's (and a realm of none, which reads as Neutral) his Sage;
                          // B-09l item 1 (Guilds, R-399): his Spy and Thief
                          a === 'Neutral' || !a
                          ? (theSkill === 'sage' || theSkill === 'spy' || theSkill === 'thief') && theTrainedLevel >= 1
                            ? 1
                            : 0
                          : 0,
              );
});

test("the runner of \"a sworn hero's bond forbids him spells in a fight\": the Champion's, outside a battle's duel alone (B-09b)", () => {
  for (const theVow of [null, ...THE_VOWS] as const)
    for (const theSituation of [
      'any',
      "against a lair's guardians",
      "in personal combat outside a battle's duel",
    ] as const)
      expect(
        doesASwornHerosBondForbidHimSpellsInTheFight(theVow, theSituation),
        `${String(theVow)}, ${theSituation}`,
      ).toBe(theVow === 'champion' && theSituation === "in personal combat outside a battle's duel");
});

test("the runner of \"a sworn hero's vow tends his province at the turn's end\": Mercy's, for a hero of a Good realm alone (B-09b, item 10)", () => {
  for (const theVow of [null, ...THE_VOWS] as const)
    for (const a of [...KC_ALIGNMENTS, null, undefined, ''] as const)
      expect(theTendingASwornHerosVowGivesHisProvince(a, theVow), `${String(a)}, ${String(theVow)}`).toEqual(
        a === 'Good' && theVow === 'mercy'
          ? { theShareOfHisFullHpItHeals: 0.5, itLiftsTheTerrorAndThePlague: true }
          : null,
      );
});

test('the vow whose bond forbids a hero to lead companies: Mercy alone, whatever his realm (B-09b, item 10)', () => {
  for (const vow of [undefined, null, '', 'glory', ...THE_VOWS])
    expect(theVowWhoseBondForbidsAHeroToLeadCompanies({ vow }), String(vow)).toBe(vow === 'mercy' ? 'mercy' : null);
});

test("the vow whose bond forbids a skill to rise: the Lore's, for every skill but the five magic schools and Sage (B-09b, item 11)", () => {
  const theSkillsThatMayRise = ['white', 'psychic', 'illusory', 'elemental', 'necromancy', 'sage'];
  for (const vow of [null, undefined, 'none', ...THE_VOWS])
    for (const skill of [
      'melee',
      'archery',
      'tactical',
      'march',
      'naval',
      'spy',
      'thief',
      'druid',
      'explorer',
      ...theSkillsThatMayRise,
    ])
      expect(theVowWhoseBondForbidsASkillToRise({ vow }, skill), `${String(vow)}, ${skill}`).toBe(
        vow === 'lore' && !theSkillsThatMayRise.includes(skill) ? 'lore' : null,
      );
});

test('the runner of "who may give an alignment order" refuses as each resolver\'s own checks did, in its own order', () => {
  // each resolver before P1-19aw2: Call to Arms and Broker the creed, then the king; Harvest the Field (gone in
  // B-09g) and Perform Rite the creed alone; Consecrate, the king and then the creed until B-09d made it any hero's order: the creed alone
  const theOldChecks = {
    consecrate: ['Divine'],
    broker: ['Neutral', 'king'],
    'perform-rite': ['Pagan'],
  } as const;
  for (const [slug, theChecks] of Object.entries(theOldChecks))
    for (const theAlignmentOfHisRealm of [...KC_ALIGNMENTS, null, undefined])
      for (const isHeTheKing of [true, false, null, undefined]) {
        const theOldRefusal =
          theChecks
            .map((check) =>
              check === 'king'
                ? isHeTheKing === true
                  ? null
                  : 'he is not the king'
                : theAlignmentOfHisRealm === check
                  ? null
                  : 'his realm is not of its creed',
            )
            .find((r) => r !== null) ?? null;
        const theRow = Object.entries(THE_ALIGNMENT_ORDERS).find(([s]) => s === slug)?.[1];
        if (theRow === undefined) throw new TypeError(`no row ${slug}`);
        expect(
          theCheckAnAlignmentOrderRefusesAHeroOn(theRow, { isHeTheKing, theAlignmentOfHisRealm }),
          `${slug}, ${String(theAlignmentOfHisRealm)}, king ${String(isHeTheKing)}`,
        ).toBe(theOldRefusal);
      }
});

const ECONOMY_ENTRIES: Entries = THE_REGISTRY_OF_THE_ECONOMYS_RULES;
const ECONOMY_ORDERS: Orders = THE_ORDER_OF_EACH_STAGE_OF_THE_ECONOMY;
const ECONOMY_ROWS: Readonly<Record<string, { readonly name: string }>> = THE_ECONOMYS_RULES;
const ECONOMY = (entries: Entries, orders: Orders, rows: Readonly<Record<string, { readonly name: string }>>) =>
  whatTheRegistryBreaks(entries, orders, rows, () => []);

test("the economy's registry holds each effect once, in the order of its stage, each entry at a stage, and each content row with its entry", () => {
  expect(ECONOMY(ECONOMY_ENTRIES, ECONOMY_ORDERS, ECONOMY_ROWS)).toEqual([]);
  const ordered = Object.values(ECONOMY_ORDERS).flatMap((stages) => Object.values(stages).flat());
  expect([...ordered].sort()).toEqual(Object.keys(ECONOMY_ENTRIES).sort());
});

test("planted in the economy's registry, an entry left out of its order, one named twice, a row with no entry and two rows' name, are found", () => {
  const orders: Orders = {
    ...ECONOMY_ORDERS,
    turnEnd: {
      ...ECONOMY_ORDERS['turnEnd'],
      "a province's tax this turn": [
        'an-earthquake-wrecks-a-provinces-tax-this-turn',
        'an-earthquake-wrecks-a-provinces-tax-this-turn',
      ],
      "a realm's gold beyond its tax from a hero's mastery": [],
    },
  };
  const rows = { ...ECONOMY_ROWS, 'a-planted-rule': { name: 'Enslave' } };
  expect(ECONOMY(ECONOMY_ENTRIES, orders, rows)).toEqual([
    "an-earthquake-wrecks-a-provinces-tax-this-turn is in the order of turnEnd: a province's tax this turn 2 times",
    "sabotage-wrecks-a-provinces-tax-this-turn is in the order of turnEnd: a province's tax this turn 0 times",
    "bless-province-raises-a-provinces-tax-this-turn is in the order of turnEnd: a province's tax this turn 0 times",
    "the-thief-network is in the order of turnEnd: a realm's gold beyond its tax from a hero's mastery 0 times",
    'a-planted-rule and enslave-cuts-a-provinces-tax-while-it-resents share the name Enslave',
    'a-planted-rule has a content row and no entry',
  ]);
});

const MINOR_TITLES_ENTRIES: Entries = THE_REGISTRY_OF_THE_MINOR_TITLES_PERKS;
const MINOR_TITLES_ORDERS: Orders = THE_ORDER_OF_EACH_STAGE_OF_THE_MINOR_TITLES;
/** The minor titles' rows by their key (the list's own order kept), as the registry is keyed. */
const theMinorTitlesRowsByKey = (rows: readonly { readonly key: string; readonly name: string }[]) =>
  Object.fromEntries(rows.map((row) => [row.key, row]));
const MINOR_TITLES_BREAK = (
  entries: Entries,
  orders: Orders,
  rows: readonly { readonly key: string; readonly name: string }[],
) => [
  ...rows.flatMap((row, i) =>
    rows.findIndex((other) => other.key === row.key) === i ? [] : [`${row.key} is the key of two rows`],
  ),
  ...whatTheRegistryBreaks(entries, orders, theMinorTitlesRowsByKey(rows), () => []),
];

test("the minor titles' registry holds each effect once, in the order of its stage, and each title's row with its entry", () => {
  expect(MINOR_TITLES_BREAK(MINOR_TITLES_ENTRIES, MINOR_TITLES_ORDERS, MINOR_TITLES)).toEqual([]);
  expect(Object.keys(MINOR_TITLES_ENTRIES), "the entries, in the rows' order").toEqual(MINOR_TITLES.map((t) => t.key));
});

test("planted in the minor titles' registry, an order naming an entry with no effect there, a row with no entry, two rows' key and two rows' name, are found", () => {
  const orders: Orders = {
    ...MINOR_TITLES_ORDERS,
    turnEnd: { ...MINOR_TITLES_ORDERS['turnEnd'], "a realm's tax": ['cutpurse'] },
  };
  const rows = [
    ...MINOR_TITLES,
    { key: 'a-planted-title', name: 'The Planted' },
    { key: 'duelist', name: 'The Second Duelist' },
    { key: 'a-planted-namesake', name: 'The Warlock' },
  ];
  expect(MINOR_TITLES_BREAK(MINOR_TITLES_ENTRIES, orders, rows)).toEqual([
    'duelist is the key of two rows',
    "the order of turnEnd: a realm's tax names cutpurse, which has no effect there",
    'a-planted-title has a content row and no entry',
    'a-planted-namesake and warlock share the name The Warlock',
    'a-planted-namesake has a content row and no entry',
  ]);
});

const IMPERIAL_TITLES_ENTRIES: Entries = THE_REGISTRY_OF_THE_IMPERIAL_TITLES_EFFECTS;
const IMPERIAL_TITLES_ORDERS: Orders = THE_ORDER_OF_EACH_STAGE_OF_THE_IMPERIAL_TITLES;
/** The minor titles' check, on a list of rows each with its key (TITLE_DEFS' too). */
const IMPERIAL_TITLES_BREAK = MINOR_TITLES_BREAK;
/** What an order of a stage breaks of the rows' order: each title of it after the titles before it in TITLE_DEFS. */
const theOrdersOutOfTheRowsOrder = (orders: Orders, rows: readonly { readonly key: string }[]) =>
  Object.entries(orders).flatMap(([hook, stages]) =>
    Object.entries(stages).flatMap(([stage, order]) => {
      const where = order.map((slug) => rows.findIndex((row) => row.key === slug));
      return where.every((at, k) => k === 0 || at > (where[k - 1] ?? -1))
        ? []
        : [`the order of ${hook}: ${stage} is not the rows' order: ${order.join(', ')}`];
    }),
  );

test("the Imperial Titles' registry holds each effect once, in the order of its stage and of the rows, and each title's row with its entry", () => {
  expect(IMPERIAL_TITLES_BREAK(IMPERIAL_TITLES_ENTRIES, IMPERIAL_TITLES_ORDERS, TITLE_DEFS)).toEqual([]);
  expect(theOrdersOutOfTheRowsOrder(IMPERIAL_TITLES_ORDERS, TITLE_DEFS)).toEqual([]);
  expect(Object.keys(IMPERIAL_TITLES_ENTRIES), "the entries, in the rows' order").toEqual(TITLE_DEFS.map((t) => t.key));
});

test("planted in the Imperial Titles' registry, a stage's order out of the rows' order, an order naming an entry with no effect there, a row with no entry, two rows' key and two rows' name, are found", () => {
  const orders: Orders = {
    ...IMPERIAL_TITLES_ORDERS,
    turnEnd: {
      ...IMPERIAL_TITLES_ORDERS['turnEnd'],
      "the board a hero's Imperial Title shows his realm": ['beast', 'carto', 'wild', 'marshal'],
    },
  };
  const rows = [
    ...TITLE_DEFS,
    { key: 'a-planted-title', name: 'The Planted' },
    { key: 'throne', name: 'The Second Throne' },
    { key: 'a-planted-namesake', name: 'The Wildwarden' },
  ];
  expect([
    ...IMPERIAL_TITLES_BREAK(IMPERIAL_TITLES_ENTRIES, orders, rows),
    ...theOrdersOutOfTheRowsOrder(orders, rows),
  ]).toEqual([
    'throne is the key of two rows',
    "the order of turnEnd: the board a hero's Imperial Title shows his realm names marshal, which has no effect there",
    'a-planted-title has a content row and no entry',
    'a-planted-namesake and wild share the name The Wildwarden',
    'a-planted-namesake has a content row and no entry',
    "the order of turnEnd: the board a hero's Imperial Title shows his realm is not the rows' order: beast, carto, wild, marshal",
  ]);
});

const RACE_GIFTS_ENTRIES: Entries = THE_REGISTRY_OF_THE_RACE_GIFTS;
const RACE_GIFTS_ORDERS: Orders = THE_ORDER_OF_EACH_STAGE_OF_THE_RACE_GIFTS;
const RACE_GIFTS_ROWS: Readonly<Record<string, { readonly name: string; readonly race: string }>> = RACE_GIFTS;
const THE_HUMANOID_RACES: readonly string[] = KC_HUMANOID_RACES;
const RACE_GIFTS_BREAK = (
  entries: Entries,
  orders: Orders,
  rows: Readonly<Record<string, { readonly name: string; readonly race: string }>>,
) =>
  whatTheRegistryBreaks(entries, orders, rows, (slug, row) =>
    THE_HUMANOID_RACES.includes(row.race) ? [] : [`${slug}'s race ${row.race} is no humanoid race`],
  );

test("the race gifts' registry holds each effect once, in the order of its stage, each entry at a stage, and each content row with its entry and a humanoid race", () => {
  expect(RACE_GIFTS_BREAK(RACE_GIFTS_ENTRIES, RACE_GIFTS_ORDERS, RACE_GIFTS_ROWS)).toEqual([]);
  const ordered = Object.values(RACE_GIFTS_ORDERS).flatMap((stages) => Object.values(stages).flat());
  expect([...ordered].sort()).toEqual(Object.keys(RACE_GIFTS_ENTRIES).sort());
});

test("planted in the race gifts' registry, an entry left out of its order, one named twice, a row with no entry, two rows' name and a row of no humanoid race, are found", () => {
  const orders: Orders = {
    ...RACE_GIFTS_ORDERS,
    strength: { "a race's gift strengthens a company of its realm": ['woodland-mastery', 'woodland-mastery'] },
  };
  const rows = {
    ...RACE_GIFTS_ROWS,
    'a-planted-gift': { name: 'Bulwark', race: 'Human' },
    'a-planted-beasts-gift': { name: 'Planted', race: 'Primal' },
  };
  expect(RACE_GIFTS_BREAK(RACE_GIFTS_ENTRIES, orders, rows)).toEqual([
    "woodland-mastery is in the order of strength: a race's gift strengthens a company of its realm 2 times",
    "bulwark is in the order of strength: a race's gift strengthens a company of its realm 0 times",
    'a-planted-gift and bulwark share the name Bulwark',
    'a-planted-gift has a content row and no entry',
    "a-planted-beasts-gift's race Primal is no humanoid race",
    'a-planted-beasts-gift has a content row and no entry',
  ]);
});
