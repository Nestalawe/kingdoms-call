// B-09c, item 7 (R-273): the rulebooks and the realm's texts say which of a hero's things the King's Arm reaches: what he
// does with the lent skill (fighting, research, spells, a spy's watch, who acts first) counts the lent level; what he is
// (his wage, his fame, his titles, his maximum HP, his masteries, his Practice) keeps his own. What the engine reads is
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
      "What each of them does with the skill counts the lent level: fighting, research, the spells he may cast and how many, a spy's watch, the order heroes act in. What each of them is keeps his own trained level: his wage, his fame (the best skill other realms hear of him, Watch-fires too), his titles, his maximum HP from your discoveries, his masteries and the mastery orders they open, his Practice of the skill",
    ),
    itsExample: R.includes("but Sir Bran's wage, fame and Practice still count Melee 1"),
    notEverything: R.includes('Everything the skill does reads the lent level'),
    theOrdersTable: R.includes(
      'for what he does with it, and the king counts none; their wages, fame, titles, maximum HP and masteries keep their own',
    ),
  }).toEqual({ itsEntry: true, itsExample: true, notEverything: false, theOrdersTable: true });
});

test("the introduction, the join form and the report's summary of Good say it too", () => {
  expect({
    theIntroduction: asText('kingdoms-call-rules-intro.html').includes(
      'for what the hero does with it, and counts none in it himself; their wages, fame and masteries keep their own',
    ),
    theJoinForm: source('src/ui/player/briefing-and-submit.ts').includes(
      'for what the hero does with it; wages, fame and masteries keep their own',
    ),
    theReport: source('src/ui/player/report.ts').includes(
      'what each is keeps his own level: his wage, his fame, his titles, his maximum HP, his masteries and his Practice',
    ),
  }).toEqual({ theIntroduction: true, theJoinForm: true, theReport: true });
});
