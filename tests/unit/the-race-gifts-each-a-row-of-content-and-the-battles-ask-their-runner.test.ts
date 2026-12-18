// The race gifts in a battle (B-06ae): each gift is a row of content (src/content/the-race-gifts-their-keys-races-and-
// numbers.ts) and the battles ask the race gifts' runners (src/engine/rules/the-registry-of-the-race-gifts.ts):
// - the runners give, for every pair of a realm's race and a company's or a province's race (the four peoples, the
//   wild's, none), every ground and every side, what the engine's own tests gave before B-06ae: Raiders' Muster's flag
//   for an Orcish realm's win in an Orcish province;
// - the War-spoils are set aside (R-431): their effect still names an Orcish company, but the runners answer no for
//   every realm, and markOrcAttackWin stamps no company and tells no plunder;
// - Woodland Mastery and the Bulwark are set aside (R-431): their effects still give ×1.5 (an Elven company in forest
//   or jungle, a Dwarven company defending), but the runner gives no step for any realm, and armStr's figure for a
//   company of either is its figure with no gift (an Elven realm's Stag Riders in the woods 15, a Dwarven realm's
//   Ironhoof Rams defending the plain 14), with no reason of a gift on the ladder;
// Level 1 (unit): pure functions called directly on the engine's modules, with no turn played; none draws a die. Each
// figure is the one the file gave before B-06ae (the battle's own tests, inline). The races are written out here, as
// the old code wrote them: the test holds the rows to them.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { RACE_GIFTS, THE_RACE_GIFTS_IN_PLAY } from '../../src/content/the-race-gifts-their-keys-races-and-numbers.ts';
import { armStr } from '../../src/engine/battle/terrain-and-unit-strength.ts';
import { markOrcAttackWin } from '../../src/engine/units/drill-and-spoils.ts';
import {
  doesACompanyTakeItsRealmsSpoilsOfABattleWonAttacking,
  doesARealmsRaceTakeTheSpoilsOfABattleWonAttacking,
  doesTheWinnersRaceFlagTheProvinceItWonABattleIn,
  theStepsTheGiftsOfItsRealmsRaceMakeOnACompany,
} from '../../src/engine/rules/the-registry-of-the-race-gifts.ts';
import {
  A_RACES_GIFT_GIVES_A_COMPANY_THE_SPOILS_OF_A_BATTLE_WON_ATTACKING,
  A_RACES_GIFT_STRENGTHENS_A_COMPANY_OF_ITS_REALM,
} from '../../src/engine/rules/race-gifts/the-race-gifts-in-a-battle.ts';
import type { ArmyInABattle } from '../../src/engine/army-tables.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';
import type { Army, GameState } from '../../src/schemas/saved-game-state.ts';
import type { AModifierOfAUnitInTheLadder } from '../../src/engine/battle/the-facts-a-battles-lines-record.ts';
import { RealmIndexSchema } from '../../src/schemas/ids-of-provinces-heroes-and-realms.ts';

const RACES = ['Human', 'Elven', 'Dwarven', 'Orcish', 'Primal:Wolf', '', null, undefined] as const;
const TERRAINS = ['forest', 'jungle', 'plain', 'mountain', 'sea', null, undefined] as const;
const SIDES = ['defending', 'attacking', null] as const;

describe("the runners give what the engine's own tests gave", () => {
  test("Woodland Mastery's and the Bulwark's effects: ×1.5 each, for a company of its race on its ground or its side", () => {
    for (const company of RACES)
      for (const terrain of TERRAINS)
        for (const side of SIDES) {
          const facts = { theCompanysRace: company, theTerrain: terrain, itsSide: side };
          const where = `a ${String(company)} company, ${String(terrain)}, ${String(side)}`;
          expect(A_RACES_GIFT_STRENGTHENS_A_COMPANY_OF_ITS_REALM['woodland-mastery'](facts), where).toBe(
            company === 'Elven' && (terrain === 'forest' || terrain === 'jungle') ? 1.5 : null,
          );
          expect(A_RACES_GIFT_STRENGTHENS_A_COMPANY_OF_ITS_REALM.bulwark(facts), where).toBe(
            company === 'Dwarven' && side === 'defending' ? 1.5 : null,
          );
        }
  });

  test('Woodland Mastery and the Bulwark are set aside (R-431): the runner gives no step, for any realm', () => {
    for (const realm of RACES)
      for (const company of RACES)
        for (const terrain of TERRAINS)
          for (const side of SIDES)
            expect(
              theStepsTheGiftsOfItsRealmsRaceMakeOnACompany(realm, {
                theCompanysRace: company,
                theTerrain: terrain,
                itsSide: side,
              }),
              `a ${String(company)} company of a ${String(realm)} realm, ${String(terrain)}, ${String(side)}`,
            ).toEqual([]);
  });

  test("Raiders' Muster's flag: an Orcish realm's win in an Orcish province", () => {
    for (const winner of RACES)
      for (const province of RACES)
        expect(
          doesTheWinnersRaceFlagTheProvinceItWonABattleIn(winner, { theProvincesRace: province }),
          `a ${String(winner)} realm wins in a ${String(province)} province`,
        ).toBe(province === 'Orcish' && winner === 'Orcish');
  });

  test("the War-spoils' effect: an Orcish company", () => {
    for (const company of RACES)
      expect(
        A_RACES_GIFT_GIVES_A_COMPANY_THE_SPOILS_OF_A_BATTLE_WON_ATTACKING['war-spoils']({ theCompanysRace: company }),
        `a ${String(company)} company`,
      ).toBe(company === 'Orcish');
  });

  test('the War-spoils are set aside (R-431): no realm takes them, and no company of any realm', () => {
    for (const realm of RACES) {
      expect(doesARealmsRaceTakeTheSpoilsOfABattleWonAttacking(realm), `a ${String(realm)} realm`).toBe(false);
      for (const company of RACES)
        expect(
          doesACompanyTakeItsRealmsSpoilsOfABattleWonAttacking(realm, { theCompanysRace: company }),
          `a ${String(company)} company of a ${String(realm)} realm`,
        ).toBe(false);
    }
  });
});

describe('the gifts in play (R-431)', () => {
  test("Raiders' Muster alone: every other gift's row stays, and acts nowhere", () => {
    expect(THE_RACE_GIFTS_IN_PLAY).toEqual(['raiders-muster']);
    expect(Object.keys(RACE_GIFTS).sort()).toEqual(
      [
        'bulwark',
        'drillmasters',
        'homeward-flight',
        'iron-constitution',
        'mithril-armour',
        'quick-learners',
        'raiders-muster',
        'war-spoils',
        'woodland-mastery',
      ].sort(),
    );
  });
});

describe("armStr's figure for a company of a gift set aside (R-431): its figure with no gift", () => {
  const turn = {
    G: { players: [{ alignment: 'Neutral', race: 'Human', discoveries: [] }], characters: [] },
  } as unknown as TurnContext;
  /** armStr's figure and its ladder's reasons for an Average company of `type` and `race`, unled, of a realm of
   *  `realm`, on `terrain`, on the side given. */
  const strength = (
    type: string,
    race: string,
    realm: string,
    terrain: string,
    isAttacker: boolean | null,
  ): [number, string[]] => {
    const trace: AModifierOfAUnitInTheLadder[] = [];
    const company: ArmyInABattle = { type, quality: 'Average', race, unitName: `the Test ${type}` };
    const figure = armStr(turn, company, null, null, terrain, { ownerRace: realm, isAttacker, force: [], trace });
    return [figure, trace.map((step) => step.reason.kind)];
  };

  test.for([
    ['Stag Riders', 'Elven', 'Elven', 'forest', true, 15, ['its kin', 'the ground']],
    ['Stag Riders', 'Elven', 'Elven', 'forest', false, 15, ['its kin', 'the ground']],
    ['Stag Riders', 'Elven', 'Elven', 'jungle', null, 14, ['its kin']],
    ['Stag Riders', 'Elven', 'Elven', 'plain', true, 15, ['its kin', 'the ground']],
    ['Stag Riders', 'Elven', 'Human', 'forest', true, 13, ['the ground']],
    ['Ironhoof Rams', 'Dwarven', 'Dwarven', 'plain', false, 14, ['its kin']],
    ['Ironhoof Rams', 'Dwarven', 'Dwarven', 'plain', true, 14, ['its kin']],
    ['Ironhoof Rams', 'Dwarven', 'Dwarven', 'plain', null, 14, ['its kin']],
    ['Ironhoof Rams', 'Dwarven', 'Human', 'plain', false, 12, []],
    ['Dwarven Guard', 'Dwarven', 'Dwarven', 'plain', false, 12, ['its kin', 'the ground']],
  ] as const)(
    '%s (%s) of a realm of %s, %s, attacking %s: %i',
    ([type, race, realm, terrain, isAttacker, figure, reasons]) => {
      expect(strength(type, race, realm, terrain, isAttacker)).toEqual([figure, reasons]);
    },
  );
});

describe("markOrcAttackWin: the War-spoils' stamp, set aside (R-431)", () => {
  const company = (name: string, race: string, extra: Partial<Army> = {}): Army => ({
    type: 'Orc Berserkers',
    quality: 'Average',
    race,
    unitName: name,
    ...extra,
  });

  test("an Orcish realm's Orcish companies are not stamped, and no plunder is told", () => {
    const companies = [
      company('Gutrend', 'Orcish'),
      company('Lowfield Levy', 'Human'),
      company('Phantom Host', 'Orcish', { _phantom: true }),
      company('Skullcleft', 'Orcish'),
    ];
    const battle = { narrative: [] };
    const players = [{ race: 'Orcish' }];
    expect(
      markOrcAttackWin(
        { player: RealmIndexSchema.parse(0), name: 'Warlord Grosh', armies: companies },
        { players, turn: 7 } as unknown as Pick<GameState, 'players' | 'turn'>,
        battle,
      ),
    ).toBe(0);
    expect(companies.map((c) => c._orcAtkWinTurn)).toEqual([undefined, undefined, undefined, undefined]);
    expect(battle.narrative).toEqual([]);
  });

  test("a realm of another race's Orcish companies are not stamped", () => {
    const companies = [company('Gutrend', 'Orcish')];
    const battle = { narrative: [] };
    const players = [{ race: 'Human' }];
    expect(
      markOrcAttackWin(
        { player: RealmIndexSchema.parse(0), name: 'Lord Aldric', armies: companies },
        { players, turn: 7 } as unknown as Pick<GameState, 'players' | 'turn'>,
        battle,
      ),
    ).toBe(0);
    expect(companies[0]?._orcAtkWinTurn).toBeUndefined();
    expect(battle.narrative).toEqual([]);
  });
});
