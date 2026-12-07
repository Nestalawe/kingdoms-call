// ── A NAME A LINE RECORDS, AND WHERE IT STANDS IN ITS WORDS (R-251) ──
// What a name in a line of a realm's report is and whose (the words pass records them:
// src/views/prose/the-names-a-line-records-and-where-each-stands-in-its-words.ts), and where each stands in the line's
// words: every place it is written whole, longest name first, a place inside a name already placed never taken (KD-132).
// A rule on plain values the player portal shares (src/shared/the-engines-rules-the-player-portal-shares.ts): the
// chronicle tints each name where it stands.

/** What a name in a line is. */
export type WhatANameIs = 'hero' | 'unit' | 'guardian' | 'lair' | 'realm' | 'province' | 'item';

/** Whose a name is: a realm's index, none ('no realm': a wandering hero, neutral defenders), or a province's local
 *  chieftain ('a chieftain': the neutral guard and his host). */
export type WhoseANameIs = number | 'no realm' | 'a chieftain';

/** A name a line records: the words it is written in, what it is, whose it is (left out: not known), and for a
 *  guardian or a lair the province it lies in, by name. */
export interface ANameALineRecords extends Whose {
  readonly name: string;
  readonly is: WhatANameIs;
  readonly in?: string;
}

/** Whose something is (left out: not known), and whether that is for its own realm's eyes alone (a hero whose items
 *  hide his face, and a company he leads): the words pass marks it, and each realm's lines keep it for his own realm
 *  alone (playerEvents), never storing the mark. */
export interface Whose {
  readonly whose?: WhoseANameIs;
  readonly whoseIsHidden?: true;
}

/** No letter or digit just before a name, and none just after: the name written whole. */
const NOT_INSIDE_A_WORD_BEFORE = '(?' + '<' + '![\\p{L}\\p{N}])';
const NOT_INSIDE_A_WORD_AFTER = '(?![\\p{L}\\p{N}])';

/** A name written whole in words: not inside a longer word on either side. */
function aNameWrittenWhole(name: string): RegExp {
  const theName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(NOT_INSIDE_A_WORD_BEFORE + theName + NOT_INSIDE_A_WORD_AFTER, 'gu');
}

/** Whether the words write the name whole somewhere. */
export function theWordsWrite(words: string, name: string): boolean {
  return aNameWrittenWhole(name).test(words);
}

/** A name's place in a line's words: from where to where (the end not included), and the name it is. */
export interface APlaceOfANameInTheWords {
  readonly from: number;
  readonly to: number;
  readonly name: ANameALineRecords;
}

/** Where each name a line records stands in its words: every place it is written whole, longest name first, and a
 *  place inside a name already placed never taken (a name inside another is never tinted again: KD-132). In order. */
export function whereEachNameStandsInTheWords(
  words: string,
  names: readonly ANameALineRecords[],
): APlaceOfANameInTheWords[] {
  const placed: APlaceOfANameInTheWords[] = [];
  [...names]
    .filter((n) => n.name.length > 0)
    .sort((a, b) => b.name.length - a.name.length)
    .forEach((name) => {
      for (const m of words.matchAll(aNameWrittenWhole(name.name))) {
        const from = m.index;
        const to = from + m[0].length;
        if (placed.some((p) => from < p.to && p.from < to)) continue;
        placed.push({ from, to, name });
      }
    });
  return placed.sort((a, b) => a.from - b.from);
}
