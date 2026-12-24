// Each unit ability's name and numbers are in both books: for every row of the content's unit abilities
// (src/content/unit-abilities-their-names-numbers-and-words.ts, the numbers the rule registry's effects read), the
// ability's name, and each of its numbers as the books write it (×1.25, +10%), are in its unit's blurb in the player
// portal (UNIT_ABILITIES) and in its roster row in the comprehensive rulebook, within the ability's own words (from its
// name to the next ability's), with no digit just before or after it (×1.2 is not in "×1.25"), nor a decimal
// part after it (×1 is not in "×1.25"). So a number changed in content, and not in the books, turns this red. This family's share
// of P3-02's words helper. The abilities a table holds, read by the unit's type, are checked the same way from their
// tables: each pre-battle strike's name and damage range (2–4, with the books' en dash; PRIMAL_ARMY_DEFS_P's spells and
// BATTLE_ARMY_SPELLS, in content), Island Back's berths (KC_CARRIER_BERTHS: "two land units") and Forest Runners' two
// cells of the ground's table (content's KC_EACH_UNIT_TYPES_FACTOR_ON_EACH_GROUND: "×1.1 in forest", "no penalty in
// jungle"). A table's number is matched with what it counts or where it acts, since a bare "one" or "×1" is in the
// books' words already ("where a fleet carries one", "×1.1"). The beasts' blurbs-and-rows test names no ability but
// Purity. At the end of this file: every humanoid land unit has its blurb and its roster row, UNIT_ABILITIES declares
// each unit once, the Levies row says Shieldwall needs an archer behind them, Shield Fort reads "half the front line"
// in both books, the Goblin Horde row counts other orc foot, and the four retired abilities (Massed Volley, Shock of
// the Charge, Skyward Retreat, the Wyverns' Dread) are named in neither book.
// A rulebook row that doesn't name an ability yet may be listed as a known gap, checked to be still so (the test fails
// once it does, so the exception leaves with the fix); none is listed. A number a rulebook row leaves out of an
// ability's words may be listed likewise; none is (the Whale Cohort row gives Breach and Swamp's 25%, and the Manticore
// Pride row the Manticores' pursuit in Relentless Hunt's words). Of the tables: a name a table writes otherwise than
// both books may be listed, checked to be still so (none is: the table names the Wyvern Riders' strike "Acid Spit", as
// both books do); and the rulebook gives Forest Runners' two numbers in its terrain column, not in Forest Runners'
// words (a known difference: the army roster's words test holds that column to the decided roster, and roster holds the
// ground's table to it), checked to be still so. An ability the books give no number (Rooted, Hold the Gate, Town
// Watch, Battering Horns, Knightly Example, eight of the volley's, the three flank slots of rough ground, Deep Halls,
// Raiders' Muster) is listed below, and its name is checked; a number the books leave out (Driven Before Them's cap,
// which the units beside them never reach) is checked to be still left out. A number the books write in words (double,
// half, two, full strength) is matched as a whole word, case aside (the rulebook writes "DOUBLE volley damage").
// Level 0 (static): the content's rows and tables imported (plain data), the player portal's blurbs by their syntax
// tree (tests/lib/source.ts), the rulebook as built (site/); nothing runs.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// Every row of the content's unit abilities (the names and numbers the rule registry's effects read): its name, and
// each of its numbers as the books write it (`×1.25`, `+10%`, `30%` for a chance, `no penalty` for ×1, `base strength
// 6`, `55%` for a share, `double`, `half` and a count in words, `two`, these three as a whole word, case aside;
// `halve`, or `half casualties`, for a figure halved, apart from a bare `half`; `full strength` for ×1, a whole word
// too; `−30%` for a fraction taken, with the books' minus sign), within the ability's own words (from its name to the
// next ability's), with no digit just before or after it (`×1.2` isn't in "×1.25"), nor a decimal part after the figure
// (`×1` isn't in "×1.25"), in its unit's player-portal blurb (`UNIT_ABILITIES`, by syntax tree, in the same content
// file, found as the player page's) and its rulebook roster row (as built). A rulebook row that doesn't name an ability
// yet may be listed, checked to be still so (none is: the three fleets' rows name Reaver Crews, Sea Archers and
// Armoured Hulls); and the numbers the rulebook leaves out of an ability's words may be listed, checked to be still
// left out while the blurb gives them (none is). The abilities a table holds too, read by the unit's type: each
// pre-battle strike's name and damage range (`2–4`, with the books' en dash; each beast's `spells` in
// `PRIMAL_ARMY_DEFS_P` and the winged riders' `BATTLE_ARMY_SPELLS`, both in content), Island Back's berths
// (`KC_CARRIER_BERTHS`, as "two land units") and Forest Runners' forest and jungle cells (the ground's table,
// `KC_EACH_UNIT_TYPES_FACTOR_ON_EACH_GROUND`, in content, as "×1.1 in forest" and "no penalty in jungle"): a table's
// number is matched with what it counts or where it acts, since a bare "one" or "×1" is in the books' words already.
// One of these is known and checked to be still so: the rulebook gives Forest Runners' numbers in its terrain column,
// not in its words. The abilities the books give no number (Rooted, Hold the Gate, Town Watch, Battering Horns;
// Knightly Example; Broadside, Tree Watch, Eyes of the Forest, Ambush, Loosed From Cover, Armoured Hulls, Shell Wall,
// Sea Archers; Through the Trees, Through the Glades, Crag Charge; Deep Halls; Raiders' Muster) are listed, each with
// why: their rows hold none, every other row holds one, and their names are checked; a number the books leave out
// (Driven Before Them's cap at +30%, which two units beside them never reach) is checked to be still left out. Red with
// Wyrmscale ×1.26 in content, with Arrow Fodder ×0.8, Bodkin Points' ×0.75 or Armour-Piercing's base strength 7, and
// with Storm Wings ×0.9, Driven Before Them's cap at +10% or Rooted taken off the list, and with Regenerating Hide at
// 31% or Knightly Example taken off the list, and with Halberds ×1.2 or Deepwater Grasp ×1.3, each the start of the
// books' number, and with Woodland Volley ×1.9 (not "double"), Punch Through's 50% or Bombardment's +40%, and with
// Colossal Bulk at ×0.5 (not "full strength"), and with Flak Screen at −25% (both books) or Breach and Swamp at 20%
// (the blurb), and with Ride Them Down at +5% a company (both books), and with Acid Spit at 2–4, Boulder Barrage at
// 4–6, Island Back at one berth (both books) or Forest Runners at ×1 in forest (the blurb), and with the table's strike
// named "Acid Spit Volley", and with Halberds at ×1 (the books' ×1.25 cut to its whole part), and with Run Them Down's
// blurb no longer saying it halves the winner's losses (the gate's "half" hid it). It checks too: every humanoid land
// unit's blurb and roster row; each unit declared once in `UNIT_ABILITIES`; the Levies row's Shieldwall needs an archer
// behind; Shield Fort's "half the front line" in both books; the Goblin Horde row's other orc foot; the four retired
// abilities (Massed Volley, Shock of the Charge, Skyward Retreat, the Wyverns' Dread) on neither book's page. Level 0:
// the content's rows and tables are plain data, the blurbs and the books are read; nothing runs. TypeScript, in
// `static/`
import fs from 'node:fs';
import { describe, expect, test } from 'vitest';
import {
  BATTLE_ARMY_SPELLS,
  KC_CARRIER_BERTHS,
  KC_EACH_UNIT_TYPES_FACTOR_ON_EACH_GROUND,
  PRIMAL_ARMY_DEFS_P,
} from '../../src/content/kingdoms-call-data.ts';
import {
  UNIT_ABILITIES_THE_REGISTRY_HOLDS,
  type ANumberOfAnAbility,
} from '../../src/content/unit-abilities-their-names-numbers-and-words.ts';
import { readPage, sitePath } from '../lib/boot.ts';
import { entriesOf, fileDeclaring, pageText } from '../lib/source.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const PLAYER = 'kingdoms-call-player-portal.html';
/** The rulebook rows that don't name an ability yet, each with why: the test checks the gap is still there. */
const NOT_IN_THE_RULEBOOK_YET: Readonly<Record<string, string>> = {};

/** The numbers a rulebook row that names the ability leaves out, by the ability and the number, each with why: the test
 *  checks the rulebook still leaves each out, and the blurb still gives it. */
const NUMBERS_NOT_IN_THE_RULEBOOK_YET: Readonly<Record<string, Readonly<Record<string, string>>>> = {};

/** The abilities whose words in the books give no number, each with why: the test checks that their rows hold none,
 *  and that every other row holds one. */
const NO_NUMBER_IN_THE_BOOKS: Readonly<Record<string, string>> = {
  rooted: "never hit from the side: the side hit it is spared is the battle lines' number",
  'hold-the-gate': 'never hit from the side, defending',
  'town-watch': "a Human Garrison counts as Levies for Shieldwall: Shieldwall's number",
  'battering-horns': "a free Ram turns an anchored line: the turned flank is the battle lines' number",
  'knightly-example':
    'the Levies and the Men-at-Arms never lose a tier in defeat while a Gilded Lances unit is in the army',
  broadside: 'a galleon fires in the archery step at sea',
  'tree-watch': 'the Elven Garrison shoots like an archer unit in forest or jungle',
  'eyes-of-the-forest': 'an enemy Ambush is spoiled and Shadow Archers can be shot at',
  ambush: 'the side facing the Wardens in forest or jungle gets no archery phase',
  'loosed-from-cover': 'enemy volleys cannot target them',
  'armoured-hulls': 'immune to pre-battle volleys',
  'shell-wall': 'immune to pre-battle volleys, as the Ironclads',
  'sea-archers': 'your ranged units ignore the land-unit penalty at sea',
  'through-the-trees': 'with the Unicorn Herd, one of the two cavalry that take a flank in forest and jungle',
  'through-the-glades': 'with the Stag Riders, one of the two cavalry that take a flank in forest and jungle',
  'crag-charge': 'the one cavalry that takes a flank in the mountains',
  'deep-halls': "a Dwarf Garrison counts as Guard for Shield Fort: Shield Fort's number",
  'raiders-muster': 'an orcish province that sees an orc realm win there gains a Goblin Horde in its garrison',
};

/** A count as the books write it, in words (any other count is written so that no book holds it). */
const COUNTS_IN_WORDS: Readonly<Record<number, string>> = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five' };

/** The ways the books write a number in words: matched as a whole word, case aside. */
const IN_WORDS: ReadonlySet<ANumberOfAnAbility['theBooksWriteIt']> = new Set([
  'double',
  'half',
  'halve',
  'a count in words',
  'full strength',
]);

/** A number as the books write it: ×1.25; +10% for a fraction added (and for one the books leave out, which the test
 *  checks they still do), −30% for one taken (the books' minus sign, U+2212); 30% for a chance and 55% for a share; "no penalty" or "full strength" for ×1, "double" for ×2 and
 *  "half" for ×0.5, and a count in words, "two" (any other value is written so that no book holds it, and the test turns
 *  red); "base strength 6" for a unit's base strength. */
function asTheBooksWriteIt(n: ANumberOfAnAbility): string {
  switch (n.theBooksWriteIt) {
    case 'a multiplier':
      return `×${String(n.value)}`;
    case 'a fraction added':
    case 'a fraction the books leave out':
      return `+${String(Number((n.value * 100).toFixed(6)))}%`;
    case 'a fraction taken':
      return `\u2212${String(Number((n.value * 100).toFixed(6)))}%`;
    case 'a chance':
    case 'a share':
      return `${String(Number((n.value * 100).toFixed(6)))}%`;
    case 'double':
      return n.value === 2 ? 'double' : `×${String(n.value)}, which is not "double"`;
    case 'half':
      return n.value === 0.5 ? 'half' : `×${String(n.value)}, which is not "half"`;
    case 'halve':
      return n.value === 0.5 ? 'halve' : `×${String(n.value)}, which is not "halve"`;
    case 'a count in words':
      return COUNTS_IN_WORDS[n.value] ?? `${String(n.value)}, a count the books write in words`;
    case 'no penalty':
      return n.value === 1 ? 'no penalty' : `×${String(n.value)}, which is not "no penalty"`;
    case 'full strength':
      return n.value === 1 ? 'full strength' : `×${String(n.value)}, which is not "full strength"`;
    case 'a base strength':
      return `base strength ${String(n.value)}`;
  }
}

/** The ways the books write a number in words, where they have more than one: ×0.5 that halves a figure as the verb,
 *  "halve" (the rulebook's "halve your own losses"), or as "half casualties" (the blurb's), never as the bare "half"
 *  another number of the same ability may be written as (Run Them Down's gate, "at least half the winning force"). */
const THE_WAYS_A_NUMBER_IN_WORDS_IS_WRITTEN: Readonly<Record<string, readonly string[]>> = {
  halve: ['halve', 'half casualties'],
};

/** A number as the books write it, matched with no digit just before it, nor a digit or a decimal part just after it,
 *  so that a number which starts or ends the books' number isn't taken for it (×1.2 isn't in "×1.25", ×1 isn't in
 *  "×1.25", base strength 6 isn't in "base strength 6.5", 5% isn't in "15%"); one written in words, as a whole word,
 *  case aside ("double" is in "DOUBLE volley damage", "two" isn't in "twofold"). */
const theNumber = (n: { readonly text: string; readonly inWords: boolean }) => {
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escaped = escape(n.text);
  const ways = (THE_WAYS_A_NUMBER_IN_WORDS_IS_WRITTEN[n.text] ?? [n.text]).map(escape).join('|');
  return n.inWords
    ? new RegExp(`(?<![A-Za-z])(?:${ways})(?![A-Za-z])`, 'i')
    : new RegExp(`(?<![0-9])${escaped}(?![0-9]|\\.[0-9])`);
};
const norm = (s: string) => s.replace(/[’‘]/g, "'");
const strip = (s: string) => {
  for (let t = s; ;) {
    const u = t.replace(/<[^>]*>/g, ' ');
    if (u === t) return norm(u).replace(/\s+/g, ' ');
    t = u;
  }
};

const blurbs = new Map(
  entriesOf(fileDeclaring(PLAYER, 'UNIT_ABILITIES'), 'UNIT_ABILITIES').map((e) => [e.key, norm(e.value)]),
);
const rules = readPage('kingdoms-call-rules.html');
/** A unit's roster row in the rulebook, its tags stripped, or null. */
function rosterRow(unit: string): string | null {
  const at = rules.indexOf(`<tr><td><strong>${unit}</strong></td>`);
  return at < 0 ? null : strip(rules.slice(at, rules.indexOf('</tr>', at)));
}

/** The ability's own words in a text: from its name (where it heads its entry, "Name:" or "Name —", if it does) to
 *  the next ability's ("… . Other Name:"), or null if the text doesn't name it. */
function ownWords(text: string, name: string): string | null {
  const heads = [`${name}:`, `${name} —`].map((h) => text.indexOf(h)).filter((i) => i >= 0);
  const at = heads.length ? Math.min(...heads) : text.indexOf(name);
  if (at < 0) return null;
  const rest = text.slice(at + name.length);
  const next = /\.\s+[A-Z][^.:—]{0,40}(?:\s—|:)/.exec(rest);
  return name + (next ? rest.slice(0, next.index + 1) : rest);
}

const ROWS = Object.entries(UNIT_ABILITIES_THE_REGISTRY_HOLDS).map(([slug, row]) => {
  const all = Object.entries<ANumberOfAnAbility>(row.numbers);
  const leftOut = ([, n]: [string, ANumberOfAnAbility]) => n.theBooksWriteIt === 'a fraction the books leave out';
  const notInTheRulebookYet = NUMBERS_NOT_IN_THE_RULEBOOK_YET[slug] ?? {};
  const asWritten = ([, n]: [string, ANumberOfAnAbility]) => ({
    text: asTheBooksWriteIt(n),
    inWords: IN_WORDS.has(n.theBooksWriteIt),
  });
  const written = all.filter((n) => !leftOut(n));
  return {
    slug,
    unit: row.unit,
    name: row.name,
    numbers: written.map(asWritten),
    numbersInTheRulebook: written.filter(([key]) => !(key in notInTheRulebookYet)).map(asWritten),
    numbersNotInTheRulebookYet: written
      .filter(([key]) => key in notInTheRulebookYet)
      .map((n) => ({ ...asWritten(n), why: notInTheRulebookYet[n[0]] ?? '' })),
    numbersLeftOut: all.filter(leftOut).map(([, n]) => asTheBooksWriteIt(n)),
  };
});

describe("each ability's name and numbers in its unit's blurb and its roster row", () => {
  test('the content holds rows, each with its numbers but those listed as having none in the books', () => {
    expect(ROWS.length).toBeGreaterThan(0);
    for (const row of ROWS)
      expect(row.numbers.length > 0, `${row.slug} holds a number the books write`).toBe(
        !(row.slug in NO_NUMBER_IN_THE_BOOKS),
      );
    for (const slug of Object.keys(NO_NUMBER_IN_THE_BOOKS))
      expect(Object.keys(UNIT_ABILITIES_THE_REGISTRY_HOLDS)).toContain(slug);
  });

  test.for(ROWS)("$name ($unit): the player portal's blurb", ({ unit, name, numbers, numbersLeftOut }) => {
    const blurb = blurbs.get(unit);
    expect(blurb, `the player portal has a blurb for ${unit}`).toBeDefined();
    const words = ownWords(blurb ?? '', name);
    expect(words, `${unit}'s blurb names ${name}`).not.toBeNull();
    for (const n of numbers) expect(words, `${name} in ${unit}'s blurb says ${n.text}`).toMatch(theNumber(n));
    for (const n of numbersLeftOut) expect(words, `${name} in ${unit}'s blurb still leaves out ${n}`).not.toContain(n);
  });

  test.for(ROWS.filter((r) => !(r.slug in NOT_IN_THE_RULEBOOK_YET)))(
    "$name ($unit): the rulebook's roster row",
    ({ slug, unit, name, numbersInTheRulebook, numbersNotInTheRulebookYet, numbersLeftOut }) => {
      const row = rosterRow(unit);
      expect(row, `the rulebook's roster has a row for ${unit}`).not.toBeNull();
      const words = ownWords(row ?? '', name);
      expect(words, `${unit}'s roster row names ${name}`).not.toBeNull();
      for (const n of numbersInTheRulebook)
        expect(words, `${name} in ${unit}'s roster row says ${n.text}`).toMatch(theNumber(n));
      for (const n of numbersNotInTheRulebookYet)
        expect(
          words,
          `${n.why}: now it says ${n.text}, so take it out of NUMBERS_NOT_IN_THE_RULEBOOK_YET['${slug}']`,
        ).not.toMatch(theNumber(n));
      for (const n of numbersLeftOut)
        expect(words, `${name} in ${unit}'s roster row still leaves out ${n}`).not.toContain(n);
    },
  );

  test.for(ROWS.filter((r) => r.slug in NOT_IN_THE_RULEBOOK_YET))(
    "$name ($unit): the rulebook's roster row doesn't name it yet (a known gap)",
    ({ slug, unit, name }) => {
      expect(rosterRow(unit), `the rulebook's roster has a row for ${unit}`).not.toBeNull();
      expect(
        ownWords(rosterRow(unit) ?? '', name),
        `${String(NOT_IN_THE_RULEBOOK_YET[slug])}: now it does, so take ${slug} out of NOT_IN_THE_RULEBOOK_YET`,
      ).toBeNull();
    },
  );

  test('each known gap is a row the content holds, and each number left out of the rulebook one of its row', () => {
    for (const slug of [...Object.keys(NOT_IN_THE_RULEBOOK_YET)])
      expect(Object.keys(UNIT_ABILITIES_THE_REGISTRY_HOLDS)).toContain(slug);
    for (const [slug, numbers] of Object.entries(NUMBERS_NOT_IN_THE_RULEBOOK_YET)) {
      const row = ROWS.find((r) => r.slug === slug);
      expect(row, `${slug} is a row the content holds`).toBeDefined();
      expect(row?.numbersNotInTheRulebookYet.length, `each of ${slug}'s numbers listed is one of its row's`).toBe(
        Object.keys(numbers).length,
      );
    }
  });

  test('a number cut to its whole part is not taken for the books’ number, nor one that starts it (KD-265)', () => {
    const figure = (text: string) => theNumber({ text, inWords: false });
    expect('×1.25 facing cavalry', '×1 is not in "×1.25"').not.toMatch(figure('×1'));
    expect('×1.25 facing cavalry', '×1.2 is not in "×1.25"').not.toMatch(figure('×1.2'));
    expect('a unit of base strength 6.5', 'base strength 6 is not in "base strength 6.5"').not.toMatch(
      figure('base strength 6'),
    );
    expect('fights ×1.5. Then', 'a number that ends a sentence is still the number').toMatch(figure('×1.5'));
    expect('fights ×1.25 facing cavalry', 'the books’ number itself').toMatch(figure('×1.25'));
  });

  test('a figure halved is told apart from a bare "half" (KD-264)', () => {
    const halved = theNumber({ text: 'halve', inWords: true });
    expect('they halve your own losses on a win', "the rulebook's words").toMatch(halved);
    expect('half casualties for you on a win', "the blurb's words").toMatch(halved);
    expect('when at least half the winning force are Warg Riders', "the gate's words").not.toMatch(halved);
  });
});

// ── The abilities a table holds, read by the unit's type ──

/** A number of an ability a table holds, as the books write it, with what it counts or where it acts. */
interface ANumberATableHolds {
  readonly text: string;
  readonly inWords: boolean;
}

/** An ability a table holds: its unit, its name as the books write it (and as its table does, where they differ), and
 *  its numbers as the books write them. */
interface AnAbilityATableHolds {
  readonly table: string;
  readonly unit: string;
  readonly name: string;
  readonly nameInTheTable: string;
  readonly numbers: readonly ANumberATableHolds[];
}

/** The names a table writes otherwise than both books, each with the books' name and why: the test checks that the
 *  table still writes it so and neither book does. */
const NAMES_THE_BOOKS_WRITE_ANOTHER_WAY: Readonly<Record<string, { readonly books: string; readonly why: string }>> =
  {};

/** The abilities whose numbers the rulebook writes outside their words, each with why: the test checks that their
 *  words in the rulebook still leave the numbers out. */
const NUMBERS_THE_RULEBOOK_WRITES_ELSEWHERE: Readonly<Record<string, string>> = {
  'Forest Runners':
    "the rulebook gives Forest Runners' numbers in the Stag Riders' terrain column (Forest ×1.1; jungle unlisted, ×1), which the army roster's words test holds to the decided roster and roster holds the ground's table to",
};

/** A strike's damage range as the books write it: `2–4`, with the books' en dash (U+2013). */
const aDamageRange = ([least, most]: readonly number[]): ANumberATableHolds => ({
  text: `${String(least)}\u2013${String(most)}`,
  inWords: false,
});

/** A number of a table, written as a row's number would be, with the words after it that say what it counts or where
 *  it acts ("two land units", "×1.1 in forest"). */
const withItsWords = (n: ANumberOfAnAbility, words: string): ANumberATableHolds => ({
  text: `${asTheBooksWriteIt(n)} ${words}`,
  inWords: IN_WORDS.has(n.theBooksWriteIt),
});

/** The pre-battle strikes, as the battle code reads them: a beast's `spells` that deal damage (PRIMAL_ARMY_DEFS_P),
 *  and the winged riders' (BATTLE_ARMY_SPELLS). */
interface AStrike {
  readonly name: string;
  readonly dmg: readonly number[];
}
const strikesOf = (table: string, rows: Readonly<Record<string, readonly AStrike[] | undefined>>) =>
  Object.entries(rows).flatMap(([unit, spells]) =>
    (spells ?? [])
      .filter((s) => (s.dmg[1] ?? 0) > 0)
      .map((s): AnAbilityATableHolds => ({
        table,
        unit,
        name: NAMES_THE_BOOKS_WRITE_ANOTHER_WAY[s.name]?.books ?? s.name,
        nameInTheTable: s.name,
        numbers: [aDamageRange(s.dmg)],
      })),
  );
const BEASTS_SPELLS: Readonly<Record<string, readonly AStrike[] | undefined>> = Object.fromEntries(
  Object.entries(PRIMAL_ARMY_DEFS_P).map(([unit, d]) => [unit, 'spells' in d ? d.spells : undefined]),
);
const RIDERS_SPELLS: Readonly<Record<string, readonly AStrike[] | undefined>> = BATTLE_ARMY_SPELLS;

/** Forest Runners' two cells of the ground's table (content's, plain data). */
const FOREST_RUNNERS = {
  forest: KC_EACH_UNIT_TYPES_FACTOR_ON_EACH_GROUND.forest['Stag Riders'],
  jungle: KC_EACH_UNIT_TYPES_FACTOR_ON_EACH_GROUND.jungle['Stag Riders'],
};
const ISLAND_BACK = KC_CARRIER_BERTHS['Great Turtles'];

const TABLES: readonly AnAbilityATableHolds[] = [
  ...strikesOf('PRIMAL_ARMY_DEFS_P', BEASTS_SPELLS),
  ...strikesOf('BATTLE_ARMY_SPELLS', RIDERS_SPELLS),
  {
    table: 'KC_CARRIER_BERTHS',
    unit: 'Great Turtles',
    name: 'Island Back',
    nameInTheTable: 'Island Back',
    numbers: [
      withItsWords(
        { value: ISLAND_BACK, theBooksWriteIt: 'a count in words' },
        ISLAND_BACK === 1 ? 'land unit' : 'land units',
      ),
    ],
  },
  {
    table: 'KC_EACH_UNIT_TYPES_FACTOR_ON_EACH_GROUND',
    unit: 'Stag Riders',
    name: 'Forest Runners',
    nameInTheTable: 'Forest Runners',
    numbers: [
      withItsWords({ value: FOREST_RUNNERS.forest, theBooksWriteIt: 'a multiplier' }, 'in forest'),
      withItsWords({ value: FOREST_RUNNERS.jungle, theBooksWriteIt: 'no penalty' }, 'in jungle'),
    ],
  },
];

describe("each ability a table holds: its name and numbers in its unit's blurb and its roster row", () => {
  test('the tables are read: the strikes of both tables, Island Back and both of Forest Runners’ cells', () => {
    expect(TABLES.filter((r) => r.table === 'PRIMAL_ARMY_DEFS_P').length).toBeGreaterThan(0);
    expect(TABLES.filter((r) => r.table === 'BATTLE_ARMY_SPELLS').length).toBeGreaterThan(0);
    expect(ISLAND_BACK, "the Great Turtles' berths").toBeTypeOf('number');
    expect(FOREST_RUNNERS.forest, "the Stag Riders' forest cell of the ground's table").toBeTypeOf('number');
    expect(FOREST_RUNNERS.jungle, "the Stag Riders' jungle cell of the ground's table").toBeTypeOf('number');
  });

  test.for(TABLES)("$name ($unit, $table): the player portal's blurb", ({ unit, name, numbers }) => {
    const blurb = blurbs.get(unit);
    expect(blurb, `the player portal has a blurb for ${unit}`).toBeDefined();
    const words = ownWords(blurb ?? '', name);
    expect(words, `${unit}'s blurb names ${name}`).not.toBeNull();
    for (const n of numbers) expect(words, `${name} in ${unit}'s blurb says ${n.text}`).toMatch(theNumber(n));
  });

  test.for(TABLES.filter((r) => !(r.name in NUMBERS_THE_RULEBOOK_WRITES_ELSEWHERE)))(
    "$name ($unit, $table): the rulebook's roster row",
    ({ unit, name, numbers }) => {
      const row = rosterRow(unit);
      expect(row, `the rulebook's roster has a row for ${unit}`).not.toBeNull();
      const words = ownWords(row ?? '', name);
      expect(words, `${unit}'s roster row names ${name}`).not.toBeNull();
      for (const n of numbers) expect(words, `${name} in ${unit}'s roster row says ${n.text}`).toMatch(theNumber(n));
    },
  );

  test.for(TABLES.filter((r) => r.name in NUMBERS_THE_RULEBOOK_WRITES_ELSEWHERE))(
    "$name ($unit, $table): the rulebook's roster row names it, its numbers elsewhere (a known difference)",
    ({ unit, name, numbers }) => {
      const row = rosterRow(unit);
      expect(row, `the rulebook's roster has a row for ${unit}`).not.toBeNull();
      const words = ownWords(row ?? '', name);
      expect(words, `${unit}'s roster row names ${name}`).not.toBeNull();
      const why = String(NUMBERS_THE_RULEBOOK_WRITES_ELSEWHERE[name]);
      for (const n of numbers)
        expect(
          words,
          `${why}: now its words say ${n.text}, so take ${name} out of NUMBERS_THE_RULEBOOK_WRITES_ELSEWHERE`,
        ).not.toMatch(theNumber(n));
    },
  );

  test.for(TABLES.filter((r) => r.nameInTheTable !== r.name))(
    '$nameInTheTable ($unit, $table): a name neither book writes yet (a known gap)',
    ({ unit, name, nameInTheTable }) => {
      const why = String(NAMES_THE_BOOKS_WRITE_ANOTHER_WAY[nameInTheTable]?.why);
      for (const [book, text] of [
        ['blurb', blurbs.get(unit) ?? ''],
        ['roster row', rosterRow(unit) ?? ''],
      ] as const)
        expect(
          text,
          `${why}: now ${unit}'s ${book} names ${nameInTheTable}, not ${name}, so take it out of NAMES_THE_BOOKS_WRITE_ANOTHER_WAY`,
        ).not.toContain(nameInTheTable);
    },
  );

  test('each name and number listed as known is one a table holds', () => {
    for (const name of Object.keys(NAMES_THE_BOOKS_WRITE_ANOTHER_WAY))
      expect(TABLES.map((r) => r.nameInTheTable)).toContain(name);
    for (const name of Object.keys(NUMBERS_THE_RULEBOOK_WRITES_ELSEWHERE))
      expect(TABLES.map((r) => r.name)).toContain(name);
  });
});

// ── A strike on every enemy unit says so (R-436): its flavour, which the battle report prints, and its words in the
// rulebook's roster row never say it strikes the front line ──

const STRIKES_ON_EVERY_UNIT = Object.entries(PRIMAL_ARMY_DEFS_P).flatMap(([unit, d]) =>
  ('spells' in d ? d.spells : [])
    .filter((s) => s.target === 'all')
    .map((s) => ({ unit, name: s.name, flavour: s.flavour })),
);

describe('a strike on every enemy unit: its flavour and its roster row say every unit, never the front line', () => {
  test('the beasts hold such strikes', () => {
    expect(STRIKES_ON_EVERY_UNIT.length).toBeGreaterThan(0);
  });

  test.for(STRIKES_ON_EVERY_UNIT)('$name ($unit)', ({ unit, name, flavour }) => {
    expect(flavour, `${name}'s flavour, printed in the battle report`).not.toMatch(/front line/i);
    const words = ownWords(rosterRow(unit) ?? '', name);
    expect(words, `${unit}'s roster row names ${name}`).not.toBeNull();
    expect(words, `${name} in ${unit}'s roster row`).toMatch(/every enemy unit|all enemy units/i);
    expect(words, `${name} in ${unit}'s roster row`).not.toMatch(/front line/i);
  });
});

// ── Every humanoid land unit's blurb and roster row, the conditions' words, and the four retired abilities (moved from
// tests/abilities-words.test.js) ──

/** The humanoid land units: each has its blurb and its roster row, whether or not a row of the content names one of
 *  its abilities. */
const THE_HUMANOID_LAND_UNITS = [
  'Shieldwall Levies',
  'Men-at-Arms',
  'Yeoman Longbows',
  'Free Lances',
  'Gilded Lances',
  'Noble Griffons',
  'Human Garrison',
  'Forest Wardens',
  'Elven Bowmen',
  'Shadow Archers',
  'Stag Riders',
  'Eagle Riders',
  'Elven Garrison',
  'Dwarven Guard',
  'Ironwood Crossbows',
  'Mountain Guns',
  'Ironhoof Rams',
  'Gnomish Gyrocopters',
  'Dwarf Garrison',
  'Goblin Horde',
  'Orc Berserkers',
  'Black Arrows',
  'Warg Riders',
  'Wyvern Riders',
  'Orc Garrison',
];
/** A text with its tags taken out (not made spaces, as `strip` above does), until none is left. */
const tagsTakenOut = (s: string) => {
  for (let t = s; ;) {
    const u = t.replace(/<[^>]*>/g, '');
    if (u === t) return u;
    t = u;
  }
};
/** The rulebook as built, without the scripts readPage puts in. */
const rulesAsBuilt = fs.readFileSync(sitePath('kingdoms-call-rules.html'), 'utf8');
/** Every `'Unit': 'blurb'` entry of UNIT_ABILITIES, in order, duplicates kept. */
const blurbEntries = entriesOf(fileDeclaring(PLAYER, 'UNIT_ABILITIES'), 'UNIT_ABILITIES');
/** The humanoid roster rows of the rulebook: each unit's last cell, its words, its tags taken out. */
const humanoidRows = new Map(
  [
    ...rulesAsBuilt.matchAll(
      /<tr><td><strong>([^<]+)<\/strong><\/td><td>(Human|Elven|Dwarven|Orcish)<\/td><td>([^<]*)<\/td>(?:<td[^>]*>[^<]*<\/td>){4}<td class="terr"[^>]*>[\s\S]*?<\/td><td>([\s\S]*?)<\/td><\/tr>/g,
    ),
  ].map((m) => [(m[1] ?? '').trim(), norm(tagsTakenOut(m[4] ?? ''))]),
);

describe('every humanoid land unit has its blurb and its roster row, and the conditions read as the game plays them', () => {
  test('UNIT_ABILITIES is declared, each unit once (in an object literal a second entry replaces the first)', () => {
    expect(
      blurbEntries.map((e) => e.value).join('\n').length,
      'the player portal declares UNIT_ABILITIES',
    ).toBeGreaterThan(0);
    const keys = blurbEntries.map((e) => e.key);
    expect(
      keys.filter((k, i) => keys.indexOf(k) !== i),
      'units declared twice',
    ).toEqual([]);
  });

  test.each(THE_HUMANOID_LAND_UNITS)('%s has its player-portal blurb and its rulebook roster row', (unit) => {
    expect(blurbs.has(unit), `the player portal has a blurb for ${unit}`).toBe(true);
    expect(humanoidRows.has(unit), `the rulebook's roster has a row for ${unit}`).toBe(true);
  });

  test('the Levies row says Shieldwall needs an archer behind them', () => {
    expect(humanoidRows.get('Shieldwall Levies') ?? '').toMatch(/Shieldwall:[\s\S]{0,40}archer[\s\S]{0,40}behind/i);
  });

  test('Shield Fort reads "half the front line" in both books', () => {
    expect(humanoidRows.get('Dwarven Guard') ?? '', "the Dwarven Guard's roster row").toMatch(/half the front line/i);
    expect(norm(blurbEntries.map((e) => e.value).join('\n')), 'the blurbs').toMatch(/half the front line/i);
  });

  test('Sheer Numbers counts other orc foot', () => {
    expect(humanoidRows.get('Goblin Horde') ?? '').toMatch(/other orc foot/i);
  });

  test.each([
    ['rulebook', () => rulesAsBuilt],
    ['player portal', () => pageText(PLAYER)],
  ])(
    '%s: the four retired abilities are named nowhere',
    (_page, source) => {
      const t = norm(tagsTakenOut(source()));
      expect(t, 'no Massed Volley').not.toMatch(/Massed Volley/);
      expect(t, 'no Shock of the Charge').not.toMatch(/Shock of the Charge/);
      expect(t, 'no Skyward Retreat').not.toMatch(/Skyward Retreat/);
      expect(t, "no Dread (the Wyverns' fanaticism cut)").not.toMatch(
        /fanaticism chance reduced|one eye on the sky|−15% fanaticism/,
      );
    },
    timeLimitForTheWork({ everyFileReads: 1 }).timeout,
  );
});
