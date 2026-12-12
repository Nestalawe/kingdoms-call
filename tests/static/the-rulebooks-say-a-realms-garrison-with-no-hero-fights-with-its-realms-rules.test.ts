// R-164 (B-09a, item 4): the rulebooks say that a realm's garrison holding a province with no hero to lead it fights
// with its realm's rules, as a host its hero leads would: its creed's zeal (no longer doubled on consecrated
// ground since B-09d), Home of the Wild, holy wards on the province (never naming the spell: R-114), the realm's discoveries,
// Raiders' Muster, and a level for its companies when it holds; that it fights without what needs a commander; and
// that a siege cuts the whole of the home ground's edge. The battle itself is
// tests/unit/a-realms-garrison-with-no-hero-fights-with-its-realms-rules.test.ts.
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

test('the full rulebook: a garrison with no hero fights as its realm does, and what it fights without', () => {
  const R = asText('kingdoms-call-rules.html');
  expect({
    theRule: R.includes('A garrison with no hero fights as its realm does.'),
    itsZeal: R.includes("your creed's zeal, Shield of the Realm") && !R.includes('at double the chance'),
    itsRealmsRules: R.includes(
      "Home of the Wild, any holy wards your realm has laid on the province, your realm's discoveries",
    ),
    itRisesWhenItHolds: R.includes('its companies may rise a level when it holds'),
    noCommandersFervour: R.includes(
      'no lift for its skeletal companies (the dead fear nothing needs a leader). Savage fury needs none.',
    ),
    theZealParagraph: R.includes('A garrison holding your province with no hero to lead it rolls too.'),
    theSiege: R.includes("an attacker's siegecraft cuts the whole of it"),
  }).toEqual({
    theRule: true,
    itsZeal: true,
    itsRealmsRules: true,
    itRisesWhenItHolds: true,
    noCommandersFervour: true,
    theZealParagraph: true,
    theSiege: true,
  });
});

test("the introduction says a lone garrison rolls zeal and fights with its realm's rules", () => {
  expect(asText('kingdoms-call-rules-intro.html')).toContain(
    'so does a garrison holding a province with no hero to lead it, which fights with every rule of your realm',
  );
});
