// B-09c, item 7 (R-473, R-474): the rulebooks and the realm's texts say which of a hero's things the King's Arm reaches:
// the hero adds the king's level to his own; what he does with the lent skill (fighting, research, spells, a spy's
// watch, who acts first) and his passive mastery perks count the sum; what he is (his wage, his fame, his titles, his
// maximum HP, the mastery orders he may give, his Practice) keeps his own. What the engine reads is
// tests/unit/lend-the-kings-arm-a-good-king-lends-a-hero-his-trained-level-in-a-skill.test.ts.
//
// Level 0 (static): the rulebooks as built (site/), their tags stripped and their white space made single, and the
// realm's two texts (the join form's, the report's) as their sources write them. Nothing runs.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { readPage } from '../lib/boot.ts';
import { ROOT } from '../../tools/building-the-site/build.ts';

const asText = (page: string) => {
  let t = readPage(page);
  for (;;) {
    const u = t.replace(/<[^>]*>/g, '');
    if (u === t) return u.replace(/\s+/g, ' ');
    t = u;
  }
};
const source = (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf8');

test("the full rulebook: what he does counts the lent level, what he is keeps his own, in Good's section and the table", () => {
  const R = asText('kingdoms-call-rules.html');
  expect({
    itsEntry: R.includes(
      "the hero adds the king's trained level in that skill to his own, up to 9, and the king counts that skill as 0. Items and other bonuses still add to each as before. What each of them does with the skill counts the lent level: fighting, research, the spells he may cast and how many, a spy's watch, the order heroes act in. The hero's passive mastery perks count it too: those of the level he reaches are his for the turn, but never a mastery order, which needs his own trained level. What each of them is keeps his own trained level: his wage, his fame (the best skill other realms hear of him, Watch-fires too), his titles, his maximum HP from your discoveries, the mastery orders he may give, his Practice of the skill",
    ),
    itsExample: R.includes(
      "but Sir Bran's wage, fame and Practice still count Melee 4, he gives no mastery order his own Melee 4 does not open",
    ),
    notEverything: R.includes('Everything the skill does reads the lent level'),
    theOrdersTable: R.includes(
      'to his own, up to 9, for what he does with it and his passive mastery perks (never a mastery order), and the king counts none; their wages, fame, titles and maximum HP keep their own',
    ),
  }).toEqual({ itsEntry: true, itsExample: true, notEverything: false, theOrdersTable: true });
});

test("the introduction, the join form and the report's summary of Good say it too", () => {
  expect({
    theIntroduction: asText('kingdoms-call-rules-intro.html').includes(
      "added to the hero's own for what he does with it and his mastery perks (never a mastery order), and counts none in it himself; their wages and fame keep their own",
    ),
    theJoinForm: source('src/ui/player/briefing-and-submit.ts').includes(
      "added to the hero's own, for what he does with it and his mastery perks (never a mastery order); wages and fame keep their own",
    ),
    theReport: source('src/ui/player/report.ts').includes(
      'what each is keeps his own level: his wage, his fame, his titles, his maximum HP, the mastery orders and his Practice; the king keeps his masteries',
    ),
  }).toEqual({ theIntroduction: true, theJoinForm: true, theReport: true });
});
