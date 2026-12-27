// Each spell's numbers are in its blurb and the rulebook's table (the words tests read the registry's rows, so a number
// has one source). For every row of the content's spells (src/content/spell-effects-their-names-numbers-and-words.ts,
// the numbers the spells' registry reads), each number of its battle magic is stated, as the spell's texts write it (a
// share lost as "half", "halved" or "halves", or as a percentage, `20%`, or as the share kept, `75%`; a multiplier as
// "half", "halved" or "halves"; the strongest units struck as "strongest unit" or "strongest enemy army unit"; the
// level counted to as "counted to 5"), in the "Battle magic:" part of its blurb (SPELL_DEFS_P's `desc`, which no page
// shows: the order form shows the hint, SPELL_HINTS, below) and in the "Battle:" part of its row of the rulebook's
// spell table (src/kingdoms-call-rules.html), whole (no digit or letter just before it, nor a digit, a letter, a `%` or
// a decimal part just after). So a number changed in content, and not in the texts, turns this red, and so does a text
// changed alone. Every spell whose blurb has a "Battle magic:" part has a row with its battle magic, and its rulebook
// row the B pill; the rows with no number (a mark on the enemy commander, a unit turned) are listed with why, so a
// number added to one is checked. Each number of a row's combat (a percentage as `10%`, rounds as "3 rounds" or "three
// rounds", rounds longer as "one round longer", the most rounds as "at most 3" or "up to 3", the levels for each round
// more as "per two" or "every two", a share as "a quarter", a multiplier as `×1.5` or "half as much again", a range of
// damage as `1–3`, a divisor as "halve", "halved" or "halves") is stated the same way in the "Combat:" part of its
// blurb (up to its "Battle magic:") and of its rulebook row (from its "Combat:" or "In combat:", up to its "Battle:");
// every spell whose blurb has a "Combat:" part has a row with its combat, and the rows with no combat number are listed
// with why. The known gaps are listed by name, each with where and why (a Parked entry where the text is at fault), and
// checked to be still gaps (so the exception leaves with the fix).
// Each number is stated the same way in the order form's hint for the spell (SPELL_HINTS, its "Battle:" part, and its
// "Combat:" part up to its "Battle:" or "Action:"), where the hint also writes the most rounds as "max 3", rounds
// longer as "1 round longer" and one strongest unit as "strongest enemy unit". Some hints read their numbers from the
// row, the rest write them in words; each figure a hint reads, and its figures at a level ("12% at 1, 20% at 5", its
// row's sums), stand in their places among its words. Each figure of a blurb's and a rulebook row's combat and battle
// magic does too, each phrase built from its row's numbers, and every row with a number has its phrases, so the same
// figure elsewhere in the part ("one round longer", "−30% at 5") no longer hides a wrong one. A row whose spell has no
// hint is listed with why; a hint's known gaps are listed as the other texts' are.
// The hints and blurbs of Telekinetic Storm, Plague, Lightning Bolt and Hand of Death say what the turn does (R-136,
// question 46 (a) to (c)): each states the words of the turn's rule, and none the words it said before.
// Level 0 (static): the content's spells, the hints' module (it imports only the content) and the rulebook's source are
// files; nothing of the engine runs.
import { withoutItsAnchors } from '../lib/a-rulebook-without-its-anchors.ts';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { SPELL_DEFS_P } from '../../src/content/kingdoms-call-data.ts';
import {
  SPELL_EFFECTS_THE_REGISTRY_HOLDS,
  type ANumberOfASpellsEffect,
  type SpellSlug,
} from '../../src/content/spell-effects-their-names-numbers-and-words.ts';
import { SPELL_HINTS } from '../../src/ui/player/the-hints-the-order-form-shows-below-each-spell.ts';
import { ROOT } from '../../tools/building-the-site/build.ts';

/** Where a text states a spell's numbers: its blurb's, its rulebook row's or its order-form hint's part for a use. */
type AText = 'blurb' | 'rulebook' | 'hint';
/** The numbers of a use a text doesn't state yet, by the row's slug and the number's name, each with where and why. */
type TheGaps = Partial<Record<SpellSlug, Readonly<Record<string, Partial<Record<AText, string>>>>>>;
/** The numbers a text doesn't state yet, of the spells' battle magic. */
const KNOWN_GAPS: TheGaps = {
  'lightning-bolt': {
    theLevelItCountsTo: {
      rulebook:
        'its Battle part says "several enemy units": the spellbook states the rule once for every spell ("Spell EFFECTS are worked out on your level counted to 5")',
    },
  },
};
/** The numbers a text doesn't state yet, of the spells' combat. */
const KNOWN_COMBAT_GAPS: TheGaps = {
  spiritwrack: {
    theMostRounds: { rulebook: 'it gives the rounds level by level ("3 at 4–5; levels past 5 add nothing")' },
  },
};
/** The rows whose spell has no hint below the order form, each with why. */
const ROWS_WITH_NO_HINT: Partial<Record<SpellSlug, string>> = {
  'mirror-image': 'no hint is written for it',
};
/** The rows with no number in their combat, each with why. */
const ROWS_WITH_NO_COMBAT_NUMBER: Partial<Record<SpellSlug, string>> = {
  charm: "the caster's next flight at double the chance (the doubling is the flight's)",
};
/** The rows with no number in their battle magic, each with why. */
const ROWS_WITH_NO_NUMBER: Partial<Record<SpellSlug, string>> = {
  'psychic-blast': "a mark on the enemy commander (his Druid negated, which the battle's readers of the mark apply)",
  curse: "a mark on the enemy commander (his skill to halve, which the battle's readers of the mark halve)",
  'control-undead': 'one unit turned, drawn at random',
};

/** A count in words, as the texts write it (a value with no word here writes as itself: no text matches). */
const IN_WORDS: Readonly<Record<number, string>> = { 1: 'one', 2: 'two', 3: 'three' };
/** A share in words, as the texts write it (a value with no word here writes as itself: no text matches). */
const A_SHARE_IN_WORDS: Readonly<Record<number, string>> = { 0.25: 'a quarter', 0.5: 'half' };
/** A multiplier in words, as the texts write it, beside its figure. */
const A_MULTIPLIER_IN_WORDS: Readonly<Record<number, string>> = { 1.5: 'half as much again' };
const inWords = (value: number) => IN_WORDS[value] ?? String(value);
const percent = (value: number) => `${String(Number((value * 100).toFixed(6)))}%`;

/** A number as a spell's texts write it (any of the forms given). */
function asTheTextsWriteIt(n: ANumberOfASpellsEffect): string[] {
  switch (n.theTextsWriteIt) {
    case 'a share lost, in words':
    case 'a multiplier, in words':
      return n.value === 0.5 ? ['half', 'halved', 'halves'] : [String(n.value)];
    case 'a share lost, as a percentage':
      return [percent(n.value)];
    case 'a share lost, as the share kept':
      return [percent(1 - n.value)];
    case 'the strongest units, in words':
      return n.value === 1 ? ['strongest unit', 'strongest enemy army unit'] : [`${inWords(n.value)} strongest`];
    case 'the level it counts to':
      return [`counted to ${String(n.value)}`, `counted to level ${String(n.value)}`];
    case 'a percentage':
      return [`${String(n.value)}%`];
    case 'rounds':
      return [
        `${String(n.value)} round${n.value === 1 ? '' : 's'}`,
        `${inWords(n.value)} round${n.value === 1 ? '' : 's'}`,
      ];
    case 'rounds longer':
      return [`${inWords(n.value)} round${n.value === 1 ? '' : 's'} longer`];
    case 'the most rounds':
      return [`at most ${String(n.value)}`, `up to ${String(n.value)}`];
    case 'the levels for each round more, in words':
      return [`per ${inWords(n.value)}`, `every ${inWords(n.value)}`];
    case 'a share, in words':
      return [A_SHARE_IN_WORDS[n.value] ?? String(n.value)];
    case 'a multiplier, as a figure':
      return [
        `×${String(n.value)}`,
        ...(A_MULTIPLIER_IN_WORDS[n.value] === undefined ? [] : [A_MULTIPLIER_IN_WORDS[n.value] ?? '']),
      ];
    case 'the least of a range':
      return [`${String(n.value)}–`];
    case 'the most of a range':
      return [`–${String(n.value)}`];
    case 'a divisor, in words':
      return n.value === 2 ? ['halve', 'halved', 'halves'] : [String(n.value)];
  }
}
/** A number as the order form's hint writes it: as the other texts do, or the most rounds as "max 3", rounds longer as
 *  "1 round longer", the strongest unit as "strongest enemy unit". */
function asTheHintWritesIt(n: ANumberOfASpellsEffect): string[] {
  const forms = asTheTextsWriteIt(n);
  const more = n.value === 1 ? '' : 's';
  if (n.theTextsWriteIt === 'the most rounds') return [...forms, `max ${String(n.value)}`];
  if (n.theTextsWriteIt === 'rounds longer') return [...forms, `${String(n.value)} round${more} longer`];
  if (n.theTextsWriteIt === 'the strongest units, in words' && n.value === 1) return [...forms, 'strongest enemy unit'];
  return forms;
}
/** A number as the texts write it, with no digit or letter just before it, nor a digit, a letter, a `%` or a decimal
 *  part just after; but a half of a range (`1–`, `–3`) is whole on its dash's side, where the other half's digits
 *  stand. */
const theNumber = (text: string) =>
  new RegExp(
    `${text.startsWith('–') ? '' : '(?<![0-9A-Za-z])'}${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}${text.endsWith('–') ? '' : '(?![0-9A-Za-z%]|\\.[0-9])'}`,
  );
/** Whether a text states a number in one of the forms it is written. */
const states = (text: string, forms: readonly string[]) => forms.some((form) => theNumber(form).test(text));

/** The blurbs by any spell's name. */
const SPELLS: Readonly<Record<string, { readonly desc: string } | undefined>> = SPELL_DEFS_P;
/** The part of a blurb after "Battle magic:", or none. */
const theBattleMagicOf = (name: string) => SPELLS[name]?.desc.split('Battle magic:')[1]?.trim() ?? null;
/** The part of a blurb after "Combat:", up to its "Battle magic:", or none. */
const theCombatOf = (name: string) => SPELLS[name]?.desc.split('Combat:')[1]?.split('Battle magic:')[0]?.trim() ?? null;

const RULEBOOK = withoutItsAnchors(fs.readFileSync(path.join(ROOT, 'src', 'kingdoms-call-rules.html'), 'utf8'));
/** A spell's row of the rulebook's spell table, or none. */
const theRulebooksRowOf = (name: string) =>
  RULEBOOK.split('\n').find((line) => line.includes(`<tr><td><strong>${name}</strong>`)) ?? null;
/** A text with its tags taken out, pass after pass until none is left (a pass can leave a tag standing). */
const withoutItsTags = (html: string) => {
  let text = html;
  for (let before = ''; before !== text;) {
    before = text;
    text = text.replace(/<[^>]*>/g, '');
  }
  return text;
};
/** The words of the "Battle:" part of a spell's rulebook row (its tags taken out), or none. */
const theRulebooksBattleOf = (name: string) => {
  const battle = theRulebooksRowOf(name)?.split('Battle:')[1];
  return battle === undefined ? null : withoutItsTags(battle).trim();
};

/** The words of the "Combat:" (or "In combat:") part of a spell's rulebook row, up to its "Battle:" (its tags taken
 *  out), or none. */
const theRulebooksCombatOf = (name: string) => {
  const combat = theRulebooksRowOf(name)
    ?.split(/Combat:|In combat:/)[1]
    ?.split('Battle:')[0];
  return combat === undefined ? null : withoutItsTags(combat).trim();
};

/** The hints by any spell's name, as the page shows them. */
const HINTS: Readonly<Record<string, string | undefined>> = SPELL_HINTS;
/** The part of a hint after "Battle:", or none. */
const theHintsBattleOf = (name: string) => HINTS[name]?.split('Battle:')[1]?.trim() ?? null;
/** The part of a hint after "Combat:", up to its "Battle:" or "Action:", or none. */
const theHintsCombatOf = (name: string) =>
  HINTS[name]
    ?.split('Combat:')[1]
    ?.split(/Battle:|Action:/)[0]
    ?.trim() ?? null;

/** The rows as the content writes them (each use's numbers by any name). */
type ARow = Readonly<{
  name: string;
  battleMagic?: Readonly<Record<string, ANumberOfASpellsEffect>>;
  combat?: Readonly<Record<string, ANumberOfASpellsEffect>>;
}>;
const THE_ROWS: Readonly<Record<SpellSlug, ARow>> = SPELL_EFFECTS_THE_REGISTRY_HOLDS;
/** Each row with numbers for the use, the forms of each number, and the parts of its texts that state them. */
const rowsOf = (use: 'battleMagic' | 'combat') =>
  Object.entries(THE_ROWS).flatMap(([slug, row]) => {
    const numbers = row[use];
    if (numbers === undefined) return [];
    return [
      {
        slug: slug as SpellSlug,
        name: row.name,
        numbers: Object.entries(numbers).map(
          ([name, n]) => [name, asTheTextsWriteIt(n), asTheHintWritesIt(n)] as const,
        ),
        blurb: use === 'battleMagic' ? theBattleMagicOf(row.name) : theCombatOf(row.name),
        rulebook: use === 'battleMagic' ? theRulebooksBattleOf(row.name) : theRulebooksCombatOf(row.name),
        hint: use === 'battleMagic' ? theHintsBattleOf(row.name) : theHintsCombatOf(row.name),
      },
    ];
  });
const ROWS = rowsOf('battleMagic');
const COMBAT_ROWS = rowsOf('combat');
type ARowOfAUse = (typeof ROWS)[number];

/** The texts a row's numbers are read in: its blurb and its rulebook row, and its hint unless its spell has none. */
const theTextsOf = (row: ARowOfAUse): readonly AText[] =>
  ROWS_WITH_NO_HINT[row.slug] === undefined ? ['blurb', 'rulebook', 'hint'] : ['blurb', 'rulebook'];
/** The numbers a row's texts leave out, but its known gaps. */
const whatTheTextsLeaveOut = (row: ARowOfAUse, gaps: TheGaps) =>
  row.numbers.flatMap(([name, forms, hintForms]) =>
    theTextsOf(row).flatMap((where) => {
      const theForms = where === 'hint' ? hintForms : forms;
      return gaps[row.slug]?.[name]?.[where] === undefined && !states(row[where] ?? '', theForms)
        ? [`${where}: ${theForms.join(' or ')}`]
        : [];
    }),
  );
/** Each known gap, as [slug, number, where]. */
const theGapsOf = (gaps: TheGaps) =>
  Object.entries(gaps).flatMap(([slug, numbers]) =>
    Object.entries(numbers).flatMap(([name, wheres]) =>
      Object.keys(wheres).map((where) => [slug, name, where] as const),
    ),
  );
/** A known gap's number's forms (none if the row has no such number), and whether the text it is listed for states
 *  it. */
const theGap = (rows: readonly ARowOfAUse[], [slug, name, where]: readonly [string, string, string]) => {
  const row = rows.find((r) => r.slug === slug);
  const number = row?.numbers.find(([n]) => n === name);
  const forms = where === 'hint' ? number?.[2] : number?.[1];
  const text = where === 'blurb' ? row?.blurb : where === 'hint' ? row?.hint : row?.rulebook;
  return { forms, stated: states(text ?? '', forms ?? []) };
};

describe("each spell's battle magic states its numbers, in its blurb, its rulebook row and its hint", () => {
  test.for(ROWS.filter((row) => row.numbers.length))('%s', (row) => {
    expect(row.blurb, `${row.name}'s blurb has a Battle magic part`).not.toBeNull();
    expect(row.rulebook, `${row.name}'s rulebook row has a Battle part`).not.toBeNull();
    expect(theTextsOf(row).includes('hint') && row.hint === null, `${row.name}'s hint has a Battle part`).toBe(false);
    expect(whatTheTextsLeaveOut(row, KNOWN_GAPS), `the numbers ${row.name}'s texts leave out`).toEqual([]);
  });
});

describe("each spell's combat states its numbers, in its blurb, its rulebook row and its hint", () => {
  test.for(COMBAT_ROWS)('%s', (row) => {
    expect(row.blurb, `${row.name}'s blurb has a Combat part`).not.toBeNull();
    expect(row.rulebook, `${row.name}'s rulebook row has a Combat part`).not.toBeNull();
    expect(theTextsOf(row).includes('hint') && row.hint === null, `${row.name}'s hint has a Combat part`).toBe(false);
    expect(whatTheTextsLeaveOut(row, KNOWN_COMBAT_GAPS), `the numbers ${row.name}'s texts leave out`).toEqual([]);
  });
});

describe('the known gaps are still gaps (each leaves with its fix)', () => {
  test.for(theGapsOf(KNOWN_GAPS))('battle magic, %s: %s, in its %s', (gap) => {
    const { forms, stated } = theGap(ROWS, gap);
    expect(forms, `${gap[0]} has the number ${gap[1]}`).toBeDefined();
    expect(stated).toBe(false);
  });
  test.for(theGapsOf(KNOWN_COMBAT_GAPS))('combat, %s: %s, in its %s', (gap) => {
    const { forms, stated } = theGap(COMBAT_ROWS, gap);
    expect(forms, `${gap[0]} has the number ${gap[1]}`).toBeDefined();
    expect(stated).toBe(false);
  });
});

test('every spell whose blurb has battle magic has a row with it, and its rulebook row the B pill', () => {
  const withBattleMagic = Object.keys(SPELL_DEFS_P).filter((name) => theBattleMagicOf(name) !== null);
  expect(withBattleMagic.sort()).toEqual(ROWS.map((row) => row.name).sort());
  for (const row of ROWS)
    expect(theRulebooksRowOf(row.name), `${row.name}'s rulebook row`).toContain('<span class="pill">B</span>');
});

test('every spell whose blurb has a Combat part has a row with its combat, and its rulebook row the C pill', () => {
  const withCombat = Object.keys(SPELL_DEFS_P).filter((name) => theCombatOf(name) !== null);
  expect(withCombat.sort()).toEqual(COMBAT_ROWS.map((row) => row.name).sort());
  for (const row of COMBAT_ROWS)
    expect(theRulebooksRowOf(row.name), `${row.name}'s rulebook row`).toContain('<span class="pill">C</span>');
});

test('a half of a range is matched beside its other half, and not inside another number', () => {
  expect(asTheTextsWriteIt({ value: 1, theTextsWriteIt: 'the least of a range' })).toEqual(['1–']);
  expect(asTheTextsWriteIt({ value: 3, theTextsWriteIt: 'the most of a range' })).toEqual(['–3']);
  expect(states('deals 1–3 damage', ['1–']) && states('deals 1–3 damage', ['–3'])).toBe(true);
  expect(states('deals 11–3 damage', ['1–']) || states('deals 1–30 damage', ['–3'])).toBe(false);
  expect(asTheTextsWriteIt({ value: 1.5, theTextsWriteIt: 'a multiplier, as a figure' })).toEqual([
    '×1.5',
    'half as much again',
  ]);
  expect(states('+12% to hit', ['2%'])).toBe(false);
});

test('the rows with no number are the ones listed', () => {
  expect(
    ROWS.filter((row) => !row.numbers.length)
      .map((row) => row.slug)
      .sort(),
  ).toEqual(Object.keys(ROWS_WITH_NO_NUMBER).sort());
});

test('the rows with no combat number are the ones listed', () => {
  expect(
    COMBAT_ROWS.filter((row) => !row.numbers.length)
      .map((row) => row.slug)
      .sort(),
  ).toEqual(Object.keys(ROWS_WITH_NO_COMBAT_NUMBER).sort());
});

test('a divisor of 2 is matched as "halve", "halved" or "halves", whole', () => {
  expect(asTheTextsWriteIt({ value: 2, theTextsWriteIt: 'a divisor, in words' })).toEqual([
    'halve',
    'halved',
    'halves',
  ]);
  expect(states('halve (round down) the best', ['halve'])).toBe(true);
  expect(states('it halved', ['halve']) || states('behalves', ['halves'])).toBe(false);
});

test('the rows whose spell has no hint are the ones listed, and none has one', () => {
  const noHint = [...ROWS, ...COMBAT_ROWS].filter((row) => HINTS[row.name] === undefined).map((row) => row.slug);
  expect([...new Set(noHint)].sort()).toEqual(Object.keys(ROWS_WITH_NO_HINT).sort());
});

test('a hint writes the most rounds as "max 3", rounds longer as "1 round longer" and one strongest unit as "strongest enemy unit", whole', () => {
  expect(asTheHintWritesIt({ value: 1, theTextsWriteIt: 'the strongest units, in words' })).toContain(
    'strongest enemy unit',
  );
  expect(asTheHintWritesIt({ value: 2, theTextsWriteIt: 'the strongest units, in words' })).toEqual(['two strongest']);
  expect(asTheHintWritesIt({ value: 3, theTextsWriteIt: 'the most rounds' })).toEqual([
    'at most 3',
    'up to 3',
    'max 3',
  ]);
  expect(asTheHintWritesIt({ value: 1, theTextsWriteIt: 'rounds longer' })).toEqual([
    'one round longer',
    '1 round longer',
  ]);
  expect(
    states('(max 3)', ['max 3']) && !states('(max 30)', ['max 3']) && !states('11 round longer', ['1 round longer']),
  ).toBe(true);
});

/** The combat numbers of a row, by name (none: NaN, so its case is red). */
const combatOf = (slug: SpellSlug) => (name: string) => {
  const numbers: Readonly<Record<string, ANumberOfASpellsEffect>> = THE_ROWS[slug].combat ?? {};
  return numbers[name]?.value ?? Number.NaN;
};
const FIREBALL = combatOf('fireball');
const HOLY_SYMBOL = combatOf('holy-symbol');
const SPIRITWRACK = combatOf('spiritwrack');
const BLAST = combatOf('psychic-blast');
const CONTROL_UNDEAD = combatOf('control-undead');
const STORM = combatOf('telekinetic-storm');
const INVISIBILITY = combatOf('invisibility');
/** A share and a share more a level, at levels 1 and 5 (the level counted to 5), as a hint writes them: `12% at 1`. */
const atOneAndFive = (share: number, more: number, sign = '') =>
  `${sign}${String(share + more)}% at 1, ${sign}${String(share + 5 * more)}% at 5`;
const LONGER = SPIRITWRACK('theRoundsLongerAgainstAGuardianWeakToWhite');

// Each figure of a hint that reads its row, and of a hint's figures at a level, in its place among the hint's words, as
// its row gives it (the sums are the engine's, src/engine/rules/spells/): so a hint that reads the wrong number, or a
// number changed in a row and not in the hint's words, turns this red, even where the same figure stands elsewhere in
// the hint (Spiritwrack's "1 round", Invisibility's "30%").
test.for([
  [
    'Fireball',
    `burns the target for ${String(FIREBALL('theShareOfMaximumHpItBurnsARound'))}% of its health each round, +${String(FIREBALL('theShareMoreALevel'))}% per Elemental level (${atOneAndFive(FIREBALL('theShareOfMaximumHpItBurnsARound'), FIREBALL('theShareMoreALevel'))}), for ${String(FIREBALL('theRoundsItBurns'))} rounds.`,
  ],
  [
    'Holy Symbol',
    `enemy \u2212${String(HOLY_SYMBOL('theCutToTheTargetsAimALevel'))}%/level to hit and seared for ${String(HOLY_SYMBOL('theShareOfMaximumHpItSears'))}% of its health, both \u00d7${String(HOLY_SYMBOL('theMultiplierAgainstTheUndeadAndFiends'))} against undead and fiends; you recover ${String(HOLY_SYMBOL('theShareOfHisOwnMaximumHpTheCasterRecovers'))}% of your health.`,
  ],
  [
    'Spiritwrack',
    `silences the target for ${String(SPIRITWRACK('theRoundsItSilences'))} round + 1 per two White levels (max ${String(SPIRITWRACK('theMostRounds'))})`,
  ],
  ['Spiritwrack', `lasts ${String(LONGER)} round longer (max ${String(SPIRITWRACK('theMostRounds') + LONGER)})`],
  [
    'Psychic Blast',
    `for ${String(BLAST('theRoundsItStuns'))} round + 1 per two Psychic levels (${String(BLAST('theRoundsItStuns') + Math.floor(5 / BLAST('theLevelsForEachRoundMore')))} at Psychic 5;`,
  ],
  [
    'Control Undead',
    `frozen for ${String(CONTROL_UNDEAD('theRoundsItStuns'))} round + 1 per two Necromancy levels, counted to 5 (${String(CONTROL_UNDEAD('theRoundsItStuns') + Math.floor(5 / CONTROL_UNDEAD('theLevelsForEachRoundMore')))} at Necromancy 5;`,
  ],
  ['Telekinetic Storm', `(${atOneAndFive(STORM('theShareOfMaximumHpItDeals'), STORM('theShareMoreALevel'))})`],
  [
    'Invisibility',
    `enemies suffer \u2212${String(INVISIBILITY('theCutToHisFoesAim'))}%, and a further \u2212${String(INVISIBILITY('theCutMoreALevel'))}% per Illusory level (${atOneAndFive(INVISIBILITY('theCutToHisFoesAim'), INVISIBILITY('theCutMoreALevel'), '\u2212')})`,
  ],
  [
    'Invisibility',
    `+${String(INVISIBILITY('theFlightAdded'))}% to Flee, and +${String(INVISIBILITY('theStealAdded'))}% to a following Steal.`,
  ],
] as const)("%s's hint states its row's figures in their places: %s", ([name, words]) => {
  expect(HINTS[name]).toContain(words);
});

/** The battle-magic numbers of a row, by name (none: NaN, so its case is red). */
const battleMagicOf = (slug: SpellSlug) => (name: string) => {
  const numbers: Readonly<Record<string, ANumberOfASpellsEffect>> = THE_ROWS[slug].battleMagic ?? {};
  return numbers[name]?.value ?? Number.NaN;
};
const LIGHTNING = battleMagicOf('lightning-bolt');
const LIGHTNING_COMBAT = combatOf('lightning-bolt');
const HOLY_SYMBOLS_BATTLE = battleMagicOf('holy-symbol');
const HAND_OF_DEATH = combatOf('hand-of-death');
const MIRROR_IMAGE = combatOf('mirror-image');
/** The rounds at a level of a spell that lasts `rounds`, and one round more for each `levels` of its school. */
const roundsAt = (rounds: number, levels: number, level: number) => rounds + Math.floor(level / levels);
const fig = (x: number) => String(x);
const F = {
  burn: FIREBALL('theShareOfMaximumHpItBurnsARound'),
  more: FIREBALL('theShareMoreALevel'),
  rounds: FIREBALL('theRoundsItBurns'),
};
const ST = { deals: STORM('theShareOfMaximumHpItDeals'), more: STORM('theShareMoreALevel') };
const PB = { rounds: BLAST('theRoundsItStuns'), levels: BLAST('theLevelsForEachRoundMore') };
const CU = { rounds: CONTROL_UNDEAD('theRoundsItStuns'), levels: CONTROL_UNDEAD('theLevelsForEachRoundMore') };
const HS = {
  cut: HOLY_SYMBOL('theCutToTheTargetsAimALevel'),
  sears: HOLY_SYMBOL('theShareOfMaximumHpItSears'),
  recovers: HOLY_SYMBOL('theShareOfHisOwnMaximumHpTheCasterRecovers'),
  times: HOLY_SYMBOL('theMultiplierAgainstTheUndeadAndFiends'),
  kept: percent(1 - HOLY_SYMBOLS_BATTLE('theShareOfBaseStrengthLost')),
};
const SW = {
  rounds: SPIRITWRACK('theRoundsItSilences'),
  levels: SPIRITWRACK('theLevelsForEachRoundMore'),
  most: SPIRITWRACK('theMostRounds'),
  powerful: SPIRITWRACK('theChanceAPowerfulGuardianShrugsItOff'),
  legendary: SPIRITWRACK('theChanceALegendaryGuardianShrugsItOff'),
};
const HD = {
  chance: HAND_OF_DEATH('theChanceALevel'),
  most: HAND_OF_DEATH('theMostChance'),
  strikes: HAND_OF_DEATH('theShareOfMaximumHpItStrikesFor'),
};
const MI = {
  carries: MIRROR_IMAGE('theShareOfHisHealthTheImageCarries'),
  rounds: MIRROR_IMAGE('theRoundsItLasts'),
  hero: MIRROR_IMAGE('theChanceAHeroSeesThroughItForEachSkillLevel'),
  guardian: MIRROR_IMAGE('theChanceAGuardianSeesThroughIt'),
  more: MIRROR_IMAGE('theChanceMoreForEachLevelOfAGuardiansMelee'),
  least: MIRROR_IMAGE('theLeastChanceItIsSeenThrough'),
  most: MIRROR_IMAGE('theMostChanceItIsSeenThrough'),
};
const IV = {
  cut: INVISIBILITY('theCutToHisFoesAim'),
  more: INVISIBILITY('theCutMoreALevel'),
  flight: INVISIBILITY('theFlightAdded'),
  steal: INVISIBILITY('theStealAdded'),
};
/** The part of a spell's blurb or rulebook row its row's numbers of a use are read in. */
const thePartOfItsText = (name: string, where: 'blurb' | 'rulebook', use: 'battle magic' | 'combat') =>
  where === 'blurb'
    ? use === 'combat'
      ? theCombatOf(name)
      : theBattleMagicOf(name)
    : use === 'combat'
      ? theRulebooksCombatOf(name)
      : theRulebooksBattleOf(name);

// Each figure of a blurb's and a rulebook row's combat and battle magic stands in its place among the part's words, as
// its row gives it, as the hints' figures do above: so a number changed in a row and not in the text's words,
// or a text changed alone, turns this red even where the same figure stands elsewhere in the part (Spiritwrack's "one
// round" inside "one round longer", Invisibility's "30%" inside "−30% at 5", Hand of Death's second "60%"), which the
// check of a number anywhere in its part lets through. A number written in words is checked in its place as its words
// (its value is the check above's: anything but the one its words say is red there).
const THE_FIGURES_IN_THEIR_PLACES = [
  [
    'Fireball',
    'blurb',
    'combat',
    `burns the target for ${fig(F.burn)}% of its health each round, plus ${fig(F.more)}% per Elemental level (${atOneAndFive(F.burn, F.more)}), for ${inWords(F.rounds)} rounds.`,
  ],
  [
    'Fireball',
    'rulebook',
    'combat',
    `the target burns for ${fig(F.burn)}% of its maximum HP each round, plus a further ${fig(F.more)}% per level of Elemental (${fig(F.burn + F.more)}% a round at Elemental 1, ${fig(F.burn + 5 * F.more)}% at 5), for ${fig(F.rounds)} rounds;`,
  ],
  ['Fireball', 'blurb', 'battle magic', 'the strongest enemy army unit has its base strength halved for the battle.'],
  ['Fireball', 'rulebook', 'battle magic', "halves the enemy's strongest unit."],
  [
    'Lightning Bolt',
    'blurb',
    'combat',
    `deals ${fig(LIGHTNING_COMBAT('theLeastDamageALevel'))}\u2013${fig(LIGHTNING_COMBAT('theMostDamageALevel'))} damage per caster level`,
  ],
  [
    'Lightning Bolt',
    'rulebook',
    'combat',
    `${fig(LIGHTNING_COMBAT('theLeastDamageALevel'))}\u2013${fig(LIGHTNING_COMBAT('theMostDamageALevel'))} damage per level`,
  ],
  [
    'Lightning Bolt',
    'blurb',
    'battle magic',
    `a number of enemy armies equal to your level (counted to ${fig(LIGHTNING('theLevelItCountsTo'))}) each lose ${percent(LIGHTNING('theShareOfBaseStrengthLost'))} of their strength for the battle.`,
  ],
  [
    'Lightning Bolt',
    'rulebook',
    'battle magic',
    `several enemy units lose ${percent(LIGHTNING('theShareOfBaseStrengthLost'))} strength.`,
  ],
  [
    'Telekinetic Storm',
    'blurb',
    'combat',
    `deals ${fig(ST.deals)}% of the target's max HP, plus ${fig(ST.more)}% per Psychic level (${atOneAndFive(ST.deals, ST.more)}), as damage; the caster takes a quarter of that.`,
  ],
  [
    'Telekinetic Storm',
    'rulebook',
    'combat',
    `${fig(ST.deals)}% of the target's maximum HP, plus a further ${fig(ST.more)}% per level of Psychic (${fig(ST.deals + ST.more)}% at Psychic 1, ${fig(ST.deals + 5 * ST.more)}% at 5), and you take a quarter of that back as recoil.`,
  ],
  [
    'Telekinetic Storm',
    'blurb',
    'battle magic',
    "halves the enemy commander's Tactical bonus, on land, if he has any.",
  ],
  ['Telekinetic Storm', 'rulebook', 'battle magic', "halves the enemy commander's Tactical bonus"],
  [
    'Psychic Blast',
    'blurb',
    'combat',
    `the opponent can do nothing at all for ${fig(PB.rounds)} round, plus 1 per ${inWords(PB.levels)} Psychic levels (${fig(roundsAt(PB.rounds, PB.levels, 5))} at Psychic 5)`,
  ],
  [
    'Psychic Blast',
    'rulebook',
    'combat',
    `for ${fig(PB.rounds)} round, plus 1 more for every ${inWords(PB.levels)} levels of Psychic (${fig(roundsAt(PB.rounds, PB.levels, 1))} round at Psychic 1, ${fig(roundsAt(PB.rounds, PB.levels, 2))} at Psychic 2\u20133, ${fig(roundsAt(PB.rounds, PB.levels, 4))} at Psychic 4\u20135;`,
  ],
  ['Curse', 'blurb', 'combat', "the target's best combat ability is halved for the fight."],
  ['Curse', 'rulebook', 'combat', "halve (round down) the target's best of melee, archery or magic for the fight."],
  [
    'Control Undead',
    'blurb',
    'combat',
    `an undead foe cannot act for ${fig(CU.rounds)} round, and 1 more for every ${inWords(CU.levels)} levels of Necromancy, counted to 5 (${fig(roundsAt(CU.rounds, CU.levels, 1))} round at Necromancy 1, ${fig(roundsAt(CU.rounds, CU.levels, 2))} at 2 and 3, ${fig(roundsAt(CU.rounds, CU.levels, 4))} at 4 and 5)`,
  ],
  [
    'Control Undead',
    'rulebook',
    'combat',
    `an undead foe is stunned for ${fig(CU.rounds)} round, and 1 more for every ${inWords(CU.levels)} levels of Necromancy (counted to 5): ${fig(roundsAt(CU.rounds, CU.levels, 1))} round at Necromancy 1, ${fig(roundsAt(CU.rounds, CU.levels, 2))} at 2 and 3, ${fig(roundsAt(CU.rounds, CU.levels, 4))} at 4 and 5`,
  ],
  [
    'Holy Symbol',
    'blurb',
    'combat',
    `the opponent suffers \u2212${fig(HS.cut)}% per caster level to hit and is seared for ${fig(HS.sears)}% of its health (both \u00d7${fig(HS.times)} against undead and fiends), and the caster recovers ${fig(HS.recovers)}% of their own.`,
  ],
  [
    'Holy Symbol',
    'rulebook',
    'combat',
    `The foe suffers \u2212${fig(HS.cut)}% to hit per level (counted to 5, so \u2212${fig(HS.cut)}% to \u2212${fig(5 * HS.cut)}%), half as much again against the undead and fiends (\u2212${fig(5 * HS.cut * HS.times)}% at White 5).`,
  ],
  [
    'Holy Symbol',
    'rulebook',
    'combat',
    `The holy light sears them for ${fig(HS.sears)}% of their maximum HP (${fig(HS.sears * HS.times)}% against undead and fiends).`,
  ],
  ['Holy Symbol', 'rulebook', 'combat', `The caster recovers ${fig(HS.recovers)}% of their own maximum HP.`],
  ['Holy Symbol', 'blurb', 'battle magic', `all enemy undead units fight at ${HS.kept} base strength.`],
  ['Holy Symbol', 'rulebook', 'battle magic', `enemy undead units fight at ${HS.kept} strength`],
  [
    'Spiritwrack',
    'blurb',
    'combat',
    `for ${fig(SW.rounds)} round, plus 1 per ${inWords(SW.levels)} White levels (at most ${fig(SW.most)}), and ${inWords(LONGER)} round longer against a guardian weak to White`,
  ],
  [
    'Spiritwrack',
    'blurb',
    'combat',
    `A Powerful guardian may shrug it off at ${fig(SW.powerful)}% a round after the first, a Legendary one at ${fig(SW.legendary)}%.`,
  ],
  [
    'Spiritwrack',
    'rulebook',
    'combat',
    `the target is silenced for ${fig(SW.rounds)} round, plus 1 more for every ${inWords(SW.levels)} levels of White (${fig(roundsAt(SW.rounds, SW.levels, 1))} round at White 1, ${fig(roundsAt(SW.rounds, SW.levels, 2))} at 2\u20133, ${fig(roundsAt(SW.rounds, SW.levels, 4))} at 4\u20135; levels past 5 add nothing)`,
  ],
  ['Spiritwrack', 'rulebook', 'combat', `lasts ${inWords(LONGER)} round longer (up to ${fig(SW.most + LONGER)})`],
  ['Spiritwrack', 'rulebook', 'combat', `(${fig(SW.powerful)}% and ${fig(SW.legendary)}% each time)`],
  ['Spiritwrack', 'blurb', 'battle magic', 'all missile units fight at half base strength.'],
  ['Spiritwrack', 'rulebook', 'battle magic', 'enemy ranged units fight at half strength.'],
  [
    'Hand of Death',
    'blurb',
    'combat',
    `${fig(HD.chance)}% per Necromancy level (counted to 5), at most ${fig(HD.most)}%, to strike for ${fig(HD.strikes)}% of the enemy's maximum health`,
  ],
  [
    'Hand of Death',
    'rulebook',
    'combat',
    `${fig(HD.chance)}% per level chance, at most ${fig(HD.most)}%, to strike for ${fig(HD.strikes)}% of the target's maximum HP`,
  ],
  ['Hand of Death', 'rulebook', 'combat', `The ${fig(HD.most)}% is reached only against a guardian weak to Necromancy`],
  [
    'Mirror Image',
    'blurb',
    'combat',
    `with ${fig(MI.carries)}% of their current health, that they must fight for up to ${fig(MI.rounds)} rounds`,
  ],
  [
    'Mirror Image',
    'blurb',
    'combat',
    `a hero at ${fig(MI.hero)}% per total skill level, a guardian at ${fig(MI.guardian)}% and ${fig(MI.more)}% per level of its Melee, never below ${fig(MI.least)}% nor above ${fig(MI.most)}%`,
  ],
  ['Mirror Image', 'rulebook', 'combat', `The reflection carries ${fig(MI.carries)}% of the victim's current health`],
  [
    'Mirror Image',
    'rulebook',
    'combat',
    `a hero at ${fig(MI.hero)}% per total skill level, a guardian at ${fig(MI.guardian)}%, and ${fig(MI.more)}% more per level of its Melee; the chance is never below ${fig(MI.least)}% nor above ${fig(MI.most)}%`,
  ],
  ['Mirror Image', 'rulebook', 'combat', `it fades of its own accord after ${fig(MI.rounds)} rounds`],
  [
    'Invisibility',
    'blurb',
    'combat',
    `enemies suffer \u2212${fig(IV.cut)}%, and a further \u2212${fig(IV.more)}% per Illusory level (${atOneAndFive(IV.cut, IV.more, '\u2212')}), to hit the caster for the fight, and the caster gains +${fig(IV.flight)}% to Flee and +${fig(IV.steal)}% to a following Steal.`,
  ],
  [
    'Invisibility',
    'rulebook',
    'combat',
    `are at \u2212${fig(IV.cut)}%, and a further \u2212${fig(IV.more)}% per level of Illusory (\u2212${fig(IV.cut + IV.more)}% at Illusory 1, \u2212${fig(IV.cut + 5 * IV.more)}% at 5); you also gain +${fig(IV.flight)}% Flee and +${fig(IV.steal)}% Steal.`,
  ],
] as const;
test.for(THE_FIGURES_IN_THEIR_PLACES)(
  "%s's %s states its row's %s figures in their places: %s",
  ([name, where, use, words]) => {
    expect(thePartOfItsText(name, where, use)).toContain(words);
  },
);

test("every row with a number has its blurb's and its rulebook row's figures checked in their places", () => {
  const placed = (where: 'blurb' | 'rulebook') =>
    new Set<string>(THE_FIGURES_IN_THEIR_PLACES.filter((p) => p[1] === where).map(([name]) => name));
  const withNumbers = [...new Set([...ROWS, ...COMBAT_ROWS].filter((row) => row.numbers.length).map((r) => r.name))];
  expect(withNumbers.filter((name) => !placed('blurb').has(name))).toEqual([]);
  expect(withNumbers.filter((name) => !placed('rulebook').has(name))).toEqual([]);
});

// The words of the turn's rule each hint and blurb states, and the words it said before, which none may (R-136,
// question 46 (a) to (c)): Telekinetic Storm shatters a skeletal unit and halves the Tactical bonus, on land and where
// he has any; a unit that faced a Plague before rolls at half the chance; every effect counts the level to 5
// (src/engine/orders/cast-spell-order-…ts, the effects' level; src/engine/magic/plague-and-bless-ward.ts, the half
// chance; src/engine/rules/spells/battle-magic-cast-before-an-army-battle.ts, the storm's cut).
test.for([
  {
    name: 'Telekinetic Storm',
    says: ['(counted to 5)', 'shatter', 'halves the enemy commander', 'Tactical bonus, on land, if he has any'],
    saidBefore: ['unaffected', 'negates'],
  },
  {
    name: 'Plague',
    says: ['the level counted to 5', 'a unit that faced a plague before rolls at half the chance'],
    saidBefore: ['immunised'],
  },
  { name: 'Lightning Bolt', says: ['(counted to 5)'], saidBefore: ['your-level'] },
  { name: 'Hand of Death', says: ['per Necromancy level (counted to 5)'], saidBefore: [] },
] as const)("$name's hint and blurb say what the turn does (R-136)", ({ name, says, saidBefore }) => {
  for (const [where, text] of [
    ['hint', HINTS[name] ?? ''],
    ['blurb', SPELLS[name]?.desc ?? ''],
  ] as const) {
    for (const words of says) expect(text, `${name}'s ${where} says "${words}"`).toContain(words);
    for (const words of saidBefore) expect(text, `${name}'s ${where} no longer says "${words}"`).not.toContain(words);
  }
});

// The rulebook's Charm row says what the turn shows the charmer, as the hint does (R-136, question 46 (e)): as the
// Charm takes hold, his Chronicle lists the charmed hero's skills and magic items (src/engine/orders/spells/psychic-
// spells-…ts, the Charm's line), not that he never sees them.
test("the rulebook's Charm row says the Chronicle lists the charmed hero's skills and magic items (R-136)", () => {
  let row = theRulebooksRowOf('Charm') ?? '';
  for (let before = ''; before !== row;) {
    before = row;
    row = row.replace(/<[^>]*>/g, '');
  }
  expect(row).toContain('your Chronicle lists their skills and the magic items they carry');
  expect(row).not.toContain('never sees their skills or possessions');
  expect(HINTS['Charm']).toContain('you learn their skills and magic items');
});
