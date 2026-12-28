// The rulebooks say that another realm's hero leading armies in a province next to one you own is always
// seen, with his realm and the rough size of his host in five bands (1–2, 3–5, 6–9, 10–15 and 16 or more units);
// that a hero travelling alone there is not; and the bordering tier names the exception. R-477: a local chieftain leading
// his host there is seen the same way (his own test: a-local-chieftain-leading-a-host-next-to-your-land-…). What each realm's turn data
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
    // (R-477 names a local chieftain beside him in the exception)
    theBorderingTier: R.includes(
      "except another realm's hero or a local chieftain leading armies next to land you own (below)",
    ),
    theRule: R.includes("Another realm's hero leads armies in a province next to one you own: he is always seen"),
    theBands: R.includes(
      'a small escort (1–2 units), a modest band (3–5), a sizeable host (6–9), a large host (10–15) or a vast host (16 or more)',
    ),
    aLoneHero: R.includes('A hero travelling alone there is not seen this way'),
  }).toEqual({ theBorderingTier: true, theRule: true, theBands: true, aLoneHero: true });
});

test('the introduction says the same in its fog of war', () => {
  expect(asText('kingdoms-call-rules-intro.html')).toContain(
    "any other realm's hero leading armies next to your land, with the rough size of his host",
  );
});

// R-477: a local chieftain leading his host next to your land is seen the same way, on land or at sea, with his name and
// his host's band alone, and his chance to slip by doesn't hide a host.
test("the full rulebook and the introduction: a chieftain leading his host next to your land is seen, with his host's band", () => {
  const R = asText('kingdoms-call-rules.html');
  expect({
    theBorderingTier: R.includes(
      "except another realm's hero or a local chieftain leading armies next to land you own (below)",
    ),
    theRule: R.includes(
      "A local chieftain leading his host next to your land, on land or at sea, is seen the same way, with his name and the rough size of his host. His chance to slip by unseen doesn't hide a host.",
    ),
    nothingMore: R.includes(
      'Nothing more shows until a hero of yours stands beside him or you spy the province: then his race, creed and renown do.',
    ),
    theCloak: R.includes('Not so if you spy the province, or a chieftain leads his host next to land you own (above).'),
    noReputation: R.includes('nor does a chieftain seen only leading his host next to your land'),
    theIntro: asText('kingdoms-call-rules-intro.html').includes('and any local chieftain leading his host there'),
  }).toEqual({
    theBorderingTier: true,
    theRule: true,
    nothingMore: true,
    theCloak: true,
    noReputation: true,
    theIntro: true,
  });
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
