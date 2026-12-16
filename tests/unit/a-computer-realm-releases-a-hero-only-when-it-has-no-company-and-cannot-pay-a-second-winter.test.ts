// B-50s (R-409 and R-410, the maintainer's answers of 17 December 2026): a computer realm releases heroes only as a very
// last resort: it has no company left, in the field or in a garrison; its gold and its taxes don't cover this winter's
// wages; last winter's fell short too; and the release covers the whole shortfall. As few go as cover it and, among those
// choices, the least skilled; never the king, an heir, a captive or a hero under a charm. A Good realm releases none: its
// unpaid heroes always stay.
// Why: heroes are worth more to a realm than their wages, and what it can't pay is forgiven once the winter is over.
// Level 1 (unit): the pass (theHeroesItCannotPayAreReleased) called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts), then the order check, which must leave the order as it
// is. Not lower: the shortfall is the realm's ledger, read from its view and its books.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { runBotOrderHygiene } from '../../src/engine/bots/economy.ts';
import { theHeroesItCannotPayAreReleased } from '../../src/engine/bots/the-heroes-a-realm-releases-when-it-cannot-pay-them.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
interface AHeroOfTheCourt {
  readonly pay: number;
  readonly melee: number;
  readonly marked?: Readonly<Record<string, unknown>>;
}
interface TheChoices {
  readonly gold?: number;
  readonly alignment?: string;
  readonly lastWinterFellShort?: boolean;
  readonly aCompany?: 'led by the king' | 'in a garrison';
}
const A_MAN = { type: 'Men-at-Arms', quality: 'Trained', race: 'Human', unitName: 'The Last' };

/** The heroes released, by their place in `court`: realm 0 holds one province that pays no tax and raises nothing. */
function released(court: readonly AHeroOfTheCourt[], opts: TheChoices = {}): number[] {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.neutral };
  b.G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
  b.own(b.X, 0);
  Object.assign(b.X, { race: 'Human', tax: 0, armyTypes: [] });
  if (opts.aCompany === 'in a garrison') b.X.garrisonArmies = [{ ...A_MAN }];
  const king = b.hero({ player: 0, at: b.X, king: true });
  Object.assign(king, { pay: 9 });
  if (opts.aCompany === 'led by the king') king.armies = [{ ...A_MAN }];
  const heroes = court.map(({ pay, melee, marked }) =>
    Object.assign(b.hero({ player: 0, at: b.X, skills: { melee } }), { pay }, marked),
  );
  const theLastBill = 50; // more than any bill here, so the ledger reads the realm's own sum
  Object.assign(b.must(b.G.players[0], 'realm 0'), {
    alignment: opts.alignment ?? 'Evil',
    homeProvinceId: b.X.id,
    gold: opts.gold ?? 0,
    _encountered: [1],
    _lastWages: {
      turn: 11,
      armyWages: 0,
      heroWages: theLastBill,
      hostLeaderG: 0,
      heroWageDisc: 0,
      orcSpoilsG: 0,
      discUpkeepG: 0,
      ...((opts.lastWinterFellShort ?? true) ? { fellShort: true } : {}),
    },
  });
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  G.turnOrders = {};
  kcRng.seed(SEED);
  const inputs = theInputsOfTheComputerRealms(G, new Set([0]));
  theHeroesItCannotPayAreReleased(inputs);
  runBotOrderHygiene(inputs);
  const theLastOrderOf = (id: number) =>
    ((G.turnOrders as Record<string, ({ action?: string } | null)[] | undefined>)[String(id)] ?? [])[4]?.action;
  expect(theLastOrderOf(king.id), 'the king is never released').not.toBe('release');
  return heroes.flatMap((c, i) => (theLastOrderOf(c.id) === 'release' ? [i] : []));
}
const THREE = [
  { pay: 2, melee: 1 },
  { pay: 5, melee: 4 },
  { pay: 5, melee: 2 },
];

describe('who goes', () => {
  test('one hero, when one covers the shortfall: the least skilled of those who do', () => {
    expect(released(THREE, { gold: 7 })).toEqual([2]); // 12 owed, 5 short
    expect(released(THREE, { gold: 10 })).toEqual([0]); // 2 short
  });
  test('as few as cover it together', () => {
    expect(released(THREE, { gold: 5 })).toEqual([0, 2]); // 7 short
  });
  test('never an heir or a hero under a charm, though he is the least skilled', () => {
    for (const marked of [{ _isHeir: true }, { _charmedTurn: 12 }])
      expect(
        released(
          [
            { pay: 5, melee: 1, marked },
            { pay: 5, melee: 4 },
          ],
          { gold: 5 },
        ),
        Object.keys(marked)[0],
      ).toEqual([1]);
  });
  test('never a captive, who draws no wage', () => {
    const captive = { pay: 5, melee: 1, marked: { captive: { realm: 1, captor: 1, turn: 11 } } };
    expect(released([captive, { pay: 5, melee: 4 }])).toEqual([1]); // 5 owed, not 10
  });
});

describe('none goes', () => {
  test.for([
    ['the treasury pays them all', { gold: 12 }],
    ['last winter was paid', { lastWinterFellShort: false }],
    ['the king still leads a company', { aCompany: 'led by the king' }],
    ['a company still holds a garrison', { aCompany: 'in a garrison' }],
    ['the realm is Good, whose unpaid heroes stay', { alignment: 'Good' }],
  ] as const)('when %s', ([, opts]) => {
    expect(released(THREE, { gold: 7 }), 'the same court, as a last resort').toEqual([2]);
    expect(released(THREE, { gold: 7, ...opts })).toEqual([]);
  });
  test('when those who may go would not cover the whole shortfall', () => {
    expect(
      released(
        [
          { pay: 5, melee: 1, marked: { _isHeir: true } },
          { pay: 2, melee: 1 },
        ],
        { gold: 3 },
      ),
    ).toEqual([]);
  });
});
