// R-167: both rulebooks give the Spy order's odds as the turn rolls them: a Spy on a province at 20% + 20% a Spy
// level, a Spy on a hero at 25% + 10% a level (held between 5% and 95%), the realm's spying discoveries adding to
// either. The full book gives them once, in the Spy skill's entry and its table by level,
// and the Spy order links there. The turn's figures are read from the Spy order's own lines (resolveSpyOrder), so a book that differs from
// the turn is red. The rulebooks never name the mastery that makes a Spy certain (R-114), and leave Cipher Scripts'
// cut to its own words (the order form's note gives it).
//
// Level 0 (static): the rulebooks as built (site/), their tags stripped and their white space made single, against the
// engine's source. Nothing runs. The form's and the note's figures are unit tests (R-167's
// "Enforced by").
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { ROOT } from '../../tools/building-the-site/build.ts';
import { readPage } from '../lib/boot.ts';

const stripTags = (s: string) => {
  let t = s;
  for (;;) {
    const u = t.replace(/<[^>]*>/g, '');
    if (u === t) return u;
    t = u;
  }
};
const book = (name: string) => stripTags(readPage(name)).replace(/\s+/g, ' ');
const FULL = book('kingdoms-call-rules.html');
const INTRO = book('kingdoms-call-rules-intro.html');

// the Spy order, and the chance of a Spy on a hero, which it asks on plain values (the order form asks it
// too)
const THE_SPY_ORDER = [
  'src/engine/orders/espionage-orders-spy-steal-sabotage-grand-heist-assassinate-and-vanish.ts',
  'src/engine/rules-on-plain-values/a-spy-on-a-hero-his-chance-and-the-shares-his-realms-discoveries-add-where-he-spies.ts',
]
  .map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8'))
  .join('\n');
/** A share of one written in the engine ("0.25") as the percent a book gives ("25"). */
const percent = (share: string | undefined) => String(Math.round(Number(share) * 100));
/** The turn's base and rise a Spy level, in percent, from the line of resolveSpyOrder that rolls it. */
function theTurnsFigures(line: RegExp): [string, string] {
  const found = line.exec(THE_SPY_ORDER);
  if (!found) throw new Error(`the Spy order's line ${String(line)} is not in the engine`);
  return [percent(found[1]), percent(found[2])];
}
const [onAProvinceBase, onAProvinceRise] = theTurnsFigures(
  /\((0\.\d+) \+ effStat\(turnContext, c, 'spy'\) \* (0\.\d+) \+ spyBonus - cipherPenalty\) \* 100/,
);
const [onAHeroBase, onAHeroRise] = theTurnsFigures(
  /\((0\.\d+) \+ (0\.\d+) \* theSpyLevel \+ whatHisRealmsDiscoveriesAddToASpysChance \+/,
);

test("the turn's figures as this test reads them", () => {
  expect([onAProvinceBase, onAProvinceRise, onAHeroBase, onAHeroRise]).toEqual(['20', '20', '25', '10']);
});

test("the full rulebook: a Spy on a province and a Spy on a hero, each at the turn's figure, and the realm's discoveries", () => {
  // the Spy skill's entry, the odds' one home (the Spy order links to it)
  expect(FULL).toContain(`A Spy on a province succeeds at ${onAProvinceBase}% + ${onAProvinceRise}% per level`);
  expect(FULL).toContain(`a Spy on a hero at ${onAHeroBase}% + ${onAHeroRise}% per level (5–95%)`);
  expect(FULL).toContain("Your realm's spying discoveries add to either. It costs no gold.");
  // its table: each chance at levels 0 to 5, worked out from the turn's figures
  const theRow = (what: string, base: string | undefined, rise: string | undefined) =>
    `<td>${what}</td>${[0, 1, 2, 3, 4, 5]
      .map((level) => `<td class="num">${String(Math.min(100, Number(base) + Number(rise) * level))}%</td>`)
      .join('')}`;
  const html = readPage('kingdoms-call-rules.html');
  expect(html).toContain(theRow('Spy on a province', onAProvinceBase, onAProvinceRise));
  expect(html).toContain(theRow('Spy on a hero', onAHeroBase, onAHeroRise));
  // the Spy order sends its reader there
  expect(html).toMatch(/<li id="spy-order">[^\n]*<a href="#spy-skill">the Spy skill<\/a>/);
  // what a Spy reveals
  expect(FULL).toContain(
    `it succeeds at ${onAHeroBase}% + ${onAHeroRise}% per Spy level, and your realm's spying discoveries add to it`,
  );
  // no line gives a Spy on a hero the province's figure
  expect(FULL).not.toContain('Success is 20% + 20% per Spy level');
});

test("the short rulebook: the Spy skill's row gives both figures", () => {
  expect(INTRO).toContain(
    `Spy orders succeed more (on a province ${onAProvinceBase}% + ${onAProvinceRise}% per level, on a hero ${onAHeroBase}% + ${onAHeroRise}%)`,
  );
});
