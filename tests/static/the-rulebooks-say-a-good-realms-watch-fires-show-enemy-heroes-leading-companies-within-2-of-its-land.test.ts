// The rulebooks and the realm's texts say Watch-fires (R-274, R-574): a Good realm sees, as far as 2 provinces from its
// land and only where it has been before, every other realm's hero and every local chieftain who leads companies, with
// his host's rough size and, once it has met his realm, a hero's best skill as his fame tells it, but a Druidic king's host on Hidden Paths in the woods (R-361) and a
// host in a Pagan realm's mist (R-382). What a realm's view and turn data say is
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
      'you see every hero of another realm who leads companies, at war with you or not, and every local chieftain who does. Your map and report show the rough size of his host. For a hero of a realm you have met, they also show his best skill as his fame tells it',
    ),
    whoIsNot: R.includes(
      "Not lit this way: a lone hero, a wandering hero, a Druidic king's host on Hidden Paths in forest or jungle, a host in a Pagan realm's mist (Call the Mist), and a province you have never seen.",
    ),
    meetsNoRealm: R.includes('Seeing a hero this way does not count as meeting his realm.'),
    theFogOfWar: R.includes(
      "Good: its watch-fires show other realms' heroes and local chieftains leading units as far as two provinces from its land, where it has been before",
    ),
  }).toEqual({ theReach: true, whoIsSeen: true, whoIsNot: true, meetsNoRealm: true, theFogOfWar: true });
});

test("the introduction, the join form and the report's summary of Good say it too", () => {
  expect({
    theIntroduction: asText('kingdoms-call-rules-intro.html').includes(
      "Watch-fires: as far as 2 provinces from your land, where you have been before, you see every other realm's hero and every local chieftain who leads companies",
    ),
    theJoinForm: source('src/ui/player/briefing-and-submit.ts').includes(
      "Watch-fires: as far as 2 provinces from your land, where you have been before, you see every other realm's hero and every local chieftain leading companies",
    ),
    theReport: source('src/ui/player/report.ts').includes(
      "Watch-fires: as far as 2 provinces from your land, in a province your realm has seen before, you see every other realm's hero and every local chieftain who leads companies",
    ),
  }).toEqual({ theIntroduction: true, theJoinForm: true, theReport: true });
});
