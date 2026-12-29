// Every skill a turn report names is written with a capital: "Skills: Melee 2", "(Necromancy 3)",
// "casts Charm (Psychic Magic)", "drills Naval theory", "no commanding Druid". This half reads the code: the GM portal's
// code never prints a raw skill key where a skill's name belongs (the patterns that did), and no item description in
// the data file names a school in lower case. It guards the lines a short game may never reach; the lines whole games
// write are simulation/no-line-of-whole-games-writes-a-skill-in-lower-case.test.ts.
//
// Level 0 (static): the GM portal's code and the data file, each in one canonical layout by its syntax tree
// (tests/lib/source.ts's compactPage and compactOf), read, not run: the patterns are the code's, and the lines they
// would write may come up in no game.
//
// The lines' words are the views' (src/views/prose/), written from the fact the engine records, so four of the five
// patterns match no code a raw key could come from: the school's name is the fact's `schoolLabel`, set by the engine,
// and a skill list's names are the views'. Two more checks make the same faults fail: every `schoolLabel` the engine
// records is the school's name, and no skill list prints its key. The item descriptions' check reads a description
// with an apostrophe in it to its end.
import { expect, test } from 'vitest';
import { compactOf, compactPageWhereItWrites } from '../lib/source.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const GM = 'kingdoms-call-gm-portal.html';
const SCHOOLS = 'white|psychic|illusory|elemental|necromancy';

/** What a script writes if it holds any code this test looks for: a school's or a skill's words, or a pair `[k, …]` of
 *  a skill list. The page's other scripts can't match, so they aren't read by their syntax trees. */
const WHAT_THE_CODE_LOOKED_FOR_WRITES =
  /school|skillLabels|\[\s*k\s*,|naval drills|naval theory|tactical theory|commanding druid/;

/** Where `re` first matches in `code`, with the code around it, or '' if it doesn't. */
const found = (code: string, re: RegExp) => {
  const m = re.exec(code);
  return m ? code.slice(Math.max(0, m.index - 40), m.index + 60).replace(/\n/g, ' ') : '';
};

test(
  "the GM portal's code never prints a raw skill key where the skill's name belongs",
  // every file read for the page's modules, then those that can match by their syntax trees
  timeLimitForTheWork({ everyFileReads: 2 }),
  () => {
    const gm = compactPageWhereItWrites(GM, WHAT_THE_CODE_LOOKED_FOR_WRITES);
    // the five patterns of a raw key: a school's key before its level, in "no … skill" and in "… spell
    // limit", a skill list joined from its keys, and the theory, drills and Druid lines written in lower case
    const RAW = [
      /\(\$\{school\} \$\{/,
      /no \$\{school\} skill/,
      /\$\{school\} spell limit/,
      /\(\[k,v\]\)=>k\+' '\+v/,
      /naval drills|naval theory|tactical theory|commanding druid'/,
    ];
    for (const re of RAW) expect(found(gm, re), `the code matches ${String(re)}`).toBe('');
    // stricter: the school's name in a battle's magic, "no … skill" and "… spell limit" is the fact's schoolLabel,
    // which must be the school's label, never its key. A typed file reads it in the forms' way
    // (docs/architecture/freeing-a-file-of-its-ts-nocheck-line.md), through `skillLabels`, SKILL_LABELS typed for any
    // school: `(skillLabels[school]??'')||school`, the same words.
    const labels = [...gm.matchAll(/schoolLabel:([^,}]*)/g)].map((m) => m[1] ?? '');
    expect(labels.length, "the engine records a school's name as schoolLabel").toBeGreaterThan(0);
    const THE_FORMS_READ = /^\(skillLabels\[(\w+)\]\?\?''\)\|\|(\w+)$/;
    expect(
      labels.filter((v) => {
        const read = THE_FORMS_READ.exec(v);
        return !v.startsWith('SKILL_LABELS[') && !(read && read[1] === read[2]);
      }),
      'every schoolLabel is read from SKILL_LABELS',
    ).toEqual([]);
    expect(
      !labels.some((v) => THE_FORMS_READ.test(v)) || gm.includes('const skillLabels=SKILL_LABELS;'),
      'skillLabels is SKILL_LABELS',
    ).toBe(true);
    // stricter: a skill list (the hire line, a spy's, a Charm's) prints each skill's name, never its key, before its
    // level
    expect(found(gm, /\(\[k,[a-z]+\]\)=>`\$\{k\} /), 'a skill list prints the key before its level').toBe('');
  },
);

test(
  'no item description in the data file names a school in lower case',
  timeLimitForTheWork({ everyFileReads: 1 }),
  () => {
    const data = compactOf('content/kingdoms-call-data.ts');
    // a school in lower case, read up to a description's first apostrophe and past it: a string in the canonical
    // layout is single-quoted, an apostrophe in it escaped (\')
    const low = [
      ...(data.match(/desc:'[^']*\((white|psychic|illusory|elemental|necromancy)\)/g) ?? []),
      ...(data.match(new RegExp(`desc:'(?:[^'\\\\]|\\\\.)*\\((${SCHOOLS})\\)`, 'g')) ?? []),
    ];
    expect(
      low.map((d) => d.slice(-80)),
      'no description writes "(psychic)", say, for "(Psychic Magic)"',
    ).toEqual([]);
  },
);
