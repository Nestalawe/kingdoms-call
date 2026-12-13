// Beast mastery (B-09i item 4, R-355): each level of Druid a leader holds above a Creature's or Monster's need lifts
// it +40% when his realm is Druidic, +20% for any other leader, always to +100%, his Druid counted to 9. One row holds
// the two shares, the cap and the level counted to; the shared rule (druidMasteryGainOver), the battle's
// (druidMasteryGain), the player portal's army card and the bots' battle estimate each read it.
// Level 1 (unit): the shared rule, the battle's rule, the army card and the bots' estimate called on made-up heroes,
// realms and companies. A lower level can't run a function; a whole turn adds nothing the rule reads.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { druidMasteryGainOver } from '../../src/engine/rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { druidMasteryGain } from '../../src/engine/battle/terrain-and-unit-strength.ts';
import { theArmyCardsFiguresOfAColumn } from '../../src/ui/player/skills-and-projections.ts';
import { botBattleForce } from '../../src/engine/bots/intel.ts';
import type { HeroInABattle } from '../../src/engine/army-tables.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const greatBears = { type: 'Great Bears', race: 'Primal', quality: 'Average', unitName: 'the Great Bears' };

test('its row holds the two shares, the cap and the level counted to', () => {
  const n = ALIGNMENT_ABILITIES['beast-mastery'];
  expect(n.alignment).toBe('Druidic');
  expect([
    n.theNumbers.theShareALevelUnderADruidicLeader.value,
    n.theNumbers.theShareALevelUnderAnyOtherLeader.value,
    n.theNumbers.theMostItLifts.value,
    n.theNumbers.theLevelDruidIsCountedTo.value,
  ]).toEqual([40, 20, 100, 9]);
});

test('the shared rule: +40% a level over the need for a Druidic leader, +20% for any other, to +100%', () => {
  // Great Bears need Druid 4: Druid 5 is one level over, Druid 6 two, Druid 9 five
  expect(druidMasteryGainOver(5, 4, 'Druidic')).toBeCloseTo(0.4, 10);
  expect(druidMasteryGainOver(5, 4, 'Good')).toBeCloseTo(0.2, 10);
  expect(druidMasteryGainOver(5, 4, null)).toBeCloseTo(0.2, 10);
  expect(druidMasteryGainOver(6, 4, 'Druidic')).toBeCloseTo(0.8, 10);
  expect(druidMasteryGainOver(9, 4, 'Druidic')).toBe(1);
  expect(druidMasteryGainOver(9, 4, 'Good')).toBe(1);
  expect(druidMasteryGainOver(4, 4, 'Druidic')).toBe(0);
});

/** Hedge-witch Mossa, of realm 0, Druid as given (her own creed Neutral). */
const mossa = (druid: number) =>
  ({
    id: 1,
    name: 'Hedge-witch Mossa',
    player: 0,
    race: 'Elven',
    alignment: 'Neutral',
    skills: { druid },
    items: [],
  }) as unknown as HeroInABattle;
const aRealmOf = (alignment: string) =>
  ({ G: { players: [{ alignment, race: 'Elven', discoveries: [] }], characters: [] } }) as unknown as TurnContext;

test("the battle's rule reads her realm: Druid 12 counts as 9; Thornwood's Great Bears +100% at Druid 7, Brackmoor's +60%", () => {
  const gain = (realm: string, druid: number) => druidMasteryGain(aRealmOf(realm), mossa(druid), greatBears, realm);
  expect(gain('Good', 12)).toMatchObject({ lvl: 9, min: 4, gain: 1 });
  expect(gain('Good', 7).gain).toBeCloseTo(0.6, 10);
  expect(gain('Druidic', 7).gain).toBe(1);
});

test("the army card shows Thornwood's mastery at +40% a level, Brackmoor's at +20%", () => {
  const mastery = (alignment: string) =>
    theArmyCardsFiguresOfAColumn(
      [{ type: 'Great Bears', quality: 'Average', race: 'Primal' }],
      { id: 1, items: null, race: 'Elven', skills: { druid: 7 } },
      { kingdom: { alignment } },
    ).units[0]?.mastery;
  expect([mastery('Druidic'), mastery('Good')]).toEqual([100, 60]);
});

test("the bots' estimate gains the mastery: a host of Great Bears under a Druid 7 leader outweighs one under Druid 4", () => {
  /** A made-up world of one computer realm, of the creed given, as its input reads it. */
  const input = (alignment: string) =>
    theInputAComputerRealmPlansFrom(
      { players: [{ alignment, race: 'Elven' }], turn: -2, world: { provinces: [] } } as unknown as GameState,
      0,
    );
  const weigh = (alignment: string, druid: number) =>
    botBattleForce(
      input(alignment),
      { player: 0, race: 'Elven', skills: { druid }, armies: [] },
      [greatBears],
      'plain',
      {},
    );
  expect(weigh('Good', 7) / weigh('Good', 4)).toBeCloseTo(1.6, 1);
  // a Druidic realm's leaders count a level more (B-09i item 5, R-356): trained 7 counts 8 (+100%), trained 4 counts 5
  // (+40%), so 2 / 1.4
  expect(weigh('Druidic', 7) / weigh('Druidic', 4)).toBeCloseTo(2 / 1.4, 1);
});
