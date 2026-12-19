// B-09a, item 1: the rulebooks say that another realm's hero leading armies in a province next to one you own is always
// seen, with his realm and the rough size of his host in five bands (1–2, 3–5, 6–9, 10–15 and 16 or more companies);
// that a hero travelling alone there is not; and the bordering tier names the exception. What each realm's turn data
// says is tests/unit/another-realms-hero-leading-armies-next-to-your-land-is-seen-with-his-hosts-rough-size.test.ts.
//
// Level 0 (static): the rulebooks as built (site/), their tags stripped and their white space made single. Nothing runs.
import { expect, test } from 'vitest';
import { readPage } from '../lib/boot.ts';

const asText = (page: string) => {
  let t = readPage(page);
  for (;;) {
    const u = t.replace(/<[^>]*>/g, '');
    if (u === t) return u.replace(/\s+/g, ' ');
    t = u;
  }
};

test("the full rulebook: a hero leading armies next to your land is seen, with his host's band", () => {
  const R = asText('kingdoms-call-rules.html');
  expect({
    theBorderingTier: R.includes("except another realm's hero leading armies next to land you own (below)"),
    theRule: R.includes("Another realm's hero leads armies in a province next to one you own: he is always seen"),
    theBands: R.includes(
      'a small escort (1–2 companies), a modest band (3–5), a sizeable host (6–9), a large host (10–15) or a vast host (16 or more)',
    ),
    aLoneHero: R.includes('A hero travelling alone there is not seen this way'),
  }).toEqual({ theBorderingTier: true, theRule: true, theBands: true, aLoneHero: true });
});

test('the introduction says the same in its fog of war', () => {
  expect(asText('kingdoms-call-rules-intro.html')).toContain(
    "with any other realm's hero leading armies next to your land and the rough size of his host",
  );
});

// R-237: the bordering tier is the map's, from its two sources: land you hold, and a province you spied this turn (not
// land a hero of yours merely stands on).
test("the full rulebook: the bordering tier names the map's two sources", () => {
  const R = asText('kingdoms-call-rules.html');
  expect({
    theTwoSources: R.includes(
      'Bordering — a province next to land you hold, or next to a province you spied this turn. Current terrain',
    ),
    noLandYouOccupy: R.includes('adjacent to land you own or occupy'),
  }).toEqual({ theTwoSources: true, noLandYouOccupy: false });
});
