// A computer realm is named for its creed and race, and keeps clear of the players' names (R-494, R-495): the
// bots' set-up (generateBotSetups) gives a Divine Elven realm the name its dice pick from the Divine Elven list; a list
// run out adds a numeral; two games drawn up one after the other on the same dice give the same realms' and kings'
// names (the names given before are forgotten); no computer realm takes a player's realm name (its case aside), and no
// computer king a player king's first name. The dice are scripted, so no case rests on luck.
// Level 1 (unit): generateBotSetups and botKingdomName called on the engine's modules; nothing lower reaches the set-up.
import '../lib/the-whole-engine.ts';
import { afterEach, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { botKingdomName, generateBotSetups, _usedBotKingdomNames } from '../../src/engine/bots/setup.ts';
import { _usedHeroEpithets, _usedHeroFirsts, _usedHeroNames } from '../../src/engine/names.ts';
import { THE_COMPUTER_REALMS_NAMES_BY_CREED_AND_RACE as NAMES } from '../../src/content/the-worlds-making-its-name-pools-sea-features-wild-beasts-fleets-skill-pools-and-the-bots-realms.ts';

/** Dice that give `first` in order, then 0 for every draw after. */
function scriptedDice(...first: number[]) {
  const left = [...first];
  return () => left.shift() ?? 0;
}
/** Draws on the dice given, and gives the page's dice back after. */
function onTheDice<T>(dice: () => number, body: () => T): T {
  const was = kcRng.use(dice);
  try {
    return body();
  } finally {
    kcRng.use(was);
  }
}
/** The engine's names given so far, emptied, as a game no one has drawn up before finds them. */
function forgetTheNamesGiven() {
  _usedBotKingdomNames.clear();
  _usedHeroNames.clear();
  _usedHeroFirsts.clear();
  _usedHeroEpithets.clear();
}
const firstName = (king: string) => king.split(' ')[0];

afterEach(forgetTheNamesGiven);

test('a Divine Elven computer realm takes the name its die picks from the Divine Elven list', () => {
  // the dice: the creed (the first of the seven: Divine), the race (the second of the four: Elven), then 0s, so the
  // realm's name is the first of its list
  const [bot] = onTheDice(scriptedDice(0, 0.3), () => generateBotSetups([], 1, 0));
  expect([bot?.alignment, bot?.race]).toEqual(['Divine', 'Elven']);
  expect(bot?.kingdomName).toBe(NAMES.Divine.Elven[0]);
});

test("each name of a creed's and race's list once, by its die among the names left, then a numeral", () => {
  const list = NAMES.Pagan.Orcish;
  forgetTheNamesGiven();
  // the last of the names left, each time: the list from its end
  const named = onTheDice(
    () => 0.999,
    () => list.map(() => botKingdomName('Pagan', 'Orcish')),
  );
  expect(named).toEqual([...list].reverse());
  const more = onTheDice(
    () => 0,
    () => [botKingdomName('Pagan', 'Orcish'), botKingdomName('Pagan', 'Orcish')],
  );
  expect(more).toEqual([`${String(list[0])} II`, `${String(list[0])} III`]);
});

test('two games drawn up one after the other on the same dice give the same names', () => {
  const drawUp = () => {
    kcRng.seed(20261221);
    return generateBotSetups([], 8, 0).map((b) => [b.kingdomName, b.kingName]);
  };
  const first = drawUp();
  const second = drawUp();
  expect(second).toEqual(first);
});

test("no computer realm takes a player's realm name, whatever its case", () => {
  // the dice: Divine, Human, then 0s: the first name of the Divine Human list, unless a player holds it
  const theName = String(NAMES.Divine.Human[0]);
  forgetTheNamesGiven();
  const [alone] = onTheDice(scriptedDice(0, 0), () => generateBotSetups([{}], 1, 1));
  forgetTheNamesGiven();
  const [beside] = onTheDice(scriptedDice(0, 0), () =>
    generateBotSetups([{ kingdomName: ` ${theName.toLowerCase()} ` }], 1, 1),
  );
  expect(alone?.kingdomName, 'with no player holding it').toBe(theName);
  expect(beside?.kingdomName, "beside the player's realm").not.toBe(theName);
  expect(NAMES.Divine.Human).toContain(beside?.kingdomName);
});

test("no computer king takes a player king's first name", () => {
  forgetTheNamesGiven();
  const [alone] = onTheDice(scriptedDice(), () => generateBotSetups([{}], 1, 1));
  const hisFirstName = firstName(String(alone?.kingName));
  forgetTheNamesGiven();
  const [beside] = onTheDice(scriptedDice(), () =>
    generateBotSetups([{ kingName: `${String(hisFirstName)} the Tester` }], 1, 1),
  );
  expect(beside?.kingName).toBeTruthy();
  expect(firstName(String(beside?.kingName)), "beside the player's king").not.toBe(hisFirstName);
});
