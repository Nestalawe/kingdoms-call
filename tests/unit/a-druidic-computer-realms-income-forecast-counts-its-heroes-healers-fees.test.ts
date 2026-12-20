// A Druidic computer realm's income forecast counts its heroes' Healers' fees (B-09i item 8). Each Early Winter,
// each hero of a Druidic realm standing in a province of a people earns his realm gold by his Druid; none on holy ground,
// under Terror or on blighted land. The bots' ledger (botLedger, src/engine/bots/strategy.ts), whose income every
// purchase of the turn is weighed against, asks the same rule (theHealersFeeAHeroEarns) for each of its own living heroes,
// where it stands as its view shows the province, as the realm's report forecasts it.
// Level 1 (unit): the ledger called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the income reads the realm's view of its
// provinces and its heroes.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botLedger } from '../../src/engine/bots/strategy.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { theHealersFeeAHeroEarns } from '../../src/engine/rules-on-plain-values/healers-fees-a-druidic-heros-gold-from-the-humanoid-province-he-ends-the-turn-in.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Realm 0 (its creed given) holds the middle province, a Human one; a hero of Druid 5 stands there, or none. */
function theIncome(mine: string, aHealerStandsThere: boolean, theGround: { race?: string } = {}): number {
  const b = aBotBoard(SEED);
  b.G.turn = 10;
  b.own(b.X, 0);
  Object.assign(b.X, { tax: 3, race: theGround.race ?? 'Human' });
  Object.assign(b.must(b.G.players[0], 'realm 0'), { alignment: mine, race: 'Human', homeProvinceId: b.X.id });
  if (aHealerStandsThere) b.hero({ player: 0, at: b.X, skills: { melee: 1, tactical: 1, march: 1, spy: 0, druid: 5 } });
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  return botLedger(theInputAComputerRealmPlansFrom(G, 0)).income;
}

describe("a computer realm's income forecast", () => {
  const theFee = theHealersFeeAHeroEarns('Druidic', 5, {
    terrain: 'plain',
    race: 'Human',
    isItConsecrated: false,
    isItUnderTerror: false,
    isItBlighted: false,
  });

  test("counts a Druidic realm's healer's fee where he stands in a people's province", () => {
    expect(theFee).toBeGreaterThan(0);
    expect(theIncome('Druidic', true) - theIncome('Druidic', false)).toBe(theFee);
  });

  test("counts no fee for a realm of another creed, nor in the wild's land", () => {
    expect(theIncome('Good', true)).toBe(theIncome('Good', false));
    expect(theIncome('Druidic', true, { race: 'Primal:Wolf' })).toBe(
      theIncome('Druidic', false, { race: 'Primal:Wolf' }),
    );
  });
});
