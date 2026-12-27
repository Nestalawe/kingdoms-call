// Both rulebooks have an index of key terms (the maintainer's request of 28 December 2026): a list of its own beside
// the chapters, headed "Index", in A to Z order with no term twice, each letter marked once. Each link goes to an
// anchor that is in the book once, inside its chapters, and the words there (a whole chapter's: its heading) hold at
// least one of the term's own words. No anchor of either book is used twice.
//
// Level 0 (static): both rulebooks as built (site/, or $KC_SITE's) read as HTML; nothing runs. Where the index sits on
// the screen is tests/browser/the-rulebooks-index-sits-right-of-the-page-and-folds-on-a-narrow-screen.spec.ts.
import { createRequire } from 'node:module';
import { describe, expect, test } from 'vitest';
import { readPage } from '../lib/boot.ts';

/** The part of jsdom this test uses: it ships no types. */
interface TheJsdomPackageAsThisTestUsesIt {
  JSDOM: new (html: string) => { window: { document: Document } };
}
// `as`: require() gives no type
const { JSDOM } = createRequire(import.meta.url)('jsdom') as TheJsdomPackageAsThisTestUsesIt;

/** Words of a term that say what kind of thing it is ("Spy (order)"), or join its words, and needn't be in the passage. */
const NOT_THE_TERMS_OWN = /\([^)]*\)|\b(?:and|of|the|no|with|in|a|you|can)\b/g;

/** The stems of a term's own words: the first four letters, so "Wages" finds "wage" and "Hiring" finds "Hire". */
const stemsOf = (term: string) =>
  (
    term
      .toLowerCase()
      .replace(NOT_THE_TERMS_OWN, ' ')
      .match(/[a-z]+/g) ?? []
  )
    .filter((w) => w.length > 2)
    .map((w) => w.slice(0, 4));

describe.each(['kingdoms-call-rules.html', 'kingdoms-call-rules-intro.html'])('%s', (page) => {
  const { document } = new JSDOM(readPage(page)).window;
  const links = [...document.querySelectorAll<HTMLAnchorElement>('nav#index a')];
  const terms = links.map((a) => a.textContent);

  test('has an index headed "Index", of its key terms from A to Z, none twice', () => {
    expect(document.querySelector('nav#index .toc-head')?.textContent).toBe('Index');
    expect(terms.length).toBeGreaterThan(40);
    expect(terms).toEqual([...new Set(terms)].sort((a, b) => a.localeCompare(b, 'en')));
  });

  test('marks each letter once, on its first term', () => {
    const marked = [...document.querySelectorAll('nav#index li[data-letter]')].map((li) => [
      li.getAttribute('data-letter'),
      li.textContent,
    ]);
    const firsts = [...new Set(terms.map((t) => t.charAt(0)))].map((l) => [l, terms.find((t) => t.startsWith(l))]);
    expect(marked).toEqual(firsts);
  });

  test('each link lands in the chapters, on words that name its term', () => {
    const astray = links.flatMap((a) => {
      const to = document.querySelector(`main [id="${a.hash.slice(1)}"]`);
      const words = (to?.matches('section') ? to.querySelector('h2') : to)?.textContent.toLowerCase() ?? '';
      return to && stemsOf(a.textContent).some((s) => words.includes(s)) ? [] : [`${a.textContent} → ${a.hash}`];
    });
    expect(astray).toEqual([]);
  });

  test('uses no anchor twice', () => {
    const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });
});
