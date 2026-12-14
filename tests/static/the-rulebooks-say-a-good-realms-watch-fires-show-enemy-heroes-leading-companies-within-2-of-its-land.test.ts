// B-09c1, item 6: the rulebooks and the realm's texts say Watch-fires (R-274): a Good realm sees, as far as 2 provinces
// from its land and only where it has been before, every hero of a realm at war with it who leads companies, with his
// host's rough size and his best skill as his fame tells it, but a Druidic king's host on Hidden Paths in the woods (B-09i,
// R-361) and a host in a Pagan realm's mist (B-09j, R-382). What a realm's view and turn data say is
// tests/unit/watch-fires-a-good-realm-sees-each-enemy-hero-leading-companies-within-2-of-its-land-where-it-has-been.test.ts.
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

test("the full rulebook: Good's Watch-fires, and the fog of war points to it", () => {
  const R = asText('kingdoms-call-rules.html');
  expect({
    theReach: R.includes('Watch-fires: your watch-fires burn as far as 2 provinces from your land.'),
    whoIsSeen: R.includes(
      'you see every hero of a realm at war with you who leads companies, on the map and in your report, with the rough size of his host and his best skill as his fame tells it',
    ),
    whoIsNot: R.includes(
      "A hero travelling alone, a hero of a realm you are not at war with, a Druidic king's host on Hidden Paths in forest or jungle, a host in the mist of a Pagan realm (Call the Mist), and a province you have never seen are not lit this way.",
    ),
    theFogOfWar: R.includes(
      "A Good realm's watch-fires: a Good realm also sees, as far as two provinces from its land",
    ),
  }).toEqual({ theReach: true, whoIsSeen: true, whoIsNot: true, theFogOfWar: true });
});

test("the introduction, the join form and the report's summary of Good say it too", () => {
  expect({
    theIntroduction: asText('kingdoms-call-rules-intro.html').includes(
      'Watch-fires: as far as 2 provinces from your land, where you have been before, you see every hero of a realm at war with you who leads companies',
    ),
    theJoinForm: source('src/ui/player/briefing-and-submit.ts').includes(
      'Watch-fires: as far as 2 provinces from your land, where you have been before, you see every enemy hero leading companies',
    ),
    theReport: source('src/ui/player/report.ts').includes(
      'Watch-fires: as far as 2 provinces from your land, in a province your realm has seen before, you see every hero of a realm at war with you who leads companies',
    ),
  }).toEqual({ theIntroduction: true, theJoinForm: true, theReport: true });
});
