// A computer realm's hero whose orders this turn search a lair sends a fight plan with no Flee: where the plan the game
// writes a hero with no orders ends in Flee (a wary temper's), his realm sends it with a blow in its place. A hero who
// searches no lair keeps the game's own plan. Why: in the seeded games a wary hero fled lair fights he was winning (a
// Flee in about half the computer heroes' Weak wins), where people's winning plans hold none.
// Level 1 (unit): the bots' plan called once on the middle of a bot world, and what the realm then sends through the
// portal's door. Not lower: the plan must be the one sent, after every pass that writes or clears plans.
import { expect, test, vi } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { theTurnsContext } from '../lib/a-battle-called-directly.ts';
import { botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning as theBotsPlanTheTurn } from '../../src/engine/bots/bot-realms-plan-the-turn-concessions-movement-muster-economy-actions-hygiene-the-reckoning-and-the-duel-forecast.ts';
import { aComputerRealmsPlannedTurnAsThePortalsPayload } from '../../src/engine/bots/the-computer-realms-orders-through-the-player-portals-door.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { kcRng } from '../../src/engine/rng.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
type TheContext = Parameters<typeof theBotsPlanTheTurn>[0];

/** What realm 0 sends for its Cautious fighter of Melee 4, alone in its home province beside its king: his orders'
 *  actions and his fight plan (none where the game plans his fights). A Weak lair he has made his own grade (two
 *  cleared) stands there, or none. */
function whatIsSentForTheFighter(theLair: 'a lair of his own grade' | 'no lair') {
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  const b = aBotBoard(SEED);
  b.G.world.provinces.forEach((p) => {
    Object.assign(p, { features: [], battleGraves: [] });
  });
  b.own(b.X, 0);
  Object.assign(b.must(b.G.players[0], 'realm 0'), { homeProvinceId: b.X.id, alignment: 'Druidic' });
  if (theLair !== 'no lair')
    Object.assign(b.X, {
      features: [
        {
          name: 'Den',
          tier: 'Weak',
          monster: { name: 'Wolf', power: 'Weak', hp: 12 },
          discovered: true,
          discoveredBy: [0],
          cleared: false,
        },
      ],
    });
  b.hero({ player: 0, at: b.X, king: true, troops: 3, skills: { melee: 1, tactical: 3 } });
  b.hero({ player: 0, at: b.X, skills: { tactical: 2, march: 2 } });
  const c = b.hero({ player: 0, at: b.X, skills: { melee: 4 } });
  Object.assign(c, { temper: 'Cautious', _botLairKills: { Weak: 2 } });
  const G = b.state();
  upgradeGameState(G);
  const tc = theTurnsContext(G as unknown as Parameters<typeof theTurnsContext>[0]) as unknown as TheContext;
  tc._botPlayerIdx.clear();
  tc._botPlayerIdx.add(0);
  kcRng.seed(SEED);
  theBotsPlanTheTurn(tc);
  const sent = aComputerRealmsPlannedTurnAsThePortalsPayload(tc, 0);
  return {
    searches: (sent.orders[String(c.id)] ?? []).some((o) => o.action === 'search'),
    plan: sent.encounterPlans[String(c.id)]?.tactics ?? [],
  };
}

test('a wary hero who searches a lair this turn strikes six blows, and never flees', () => {
  expect(whatIsSentForTheFighter('a lair of his own grade')).toEqual({
    searches: true,
    plan: ['ME', 'ME', 'ME', 'ME', 'ME', 'ME'],
  });
});

test('with no lair to search he is sent no plan: the game plans his fights', () => {
  expect(whatIsSentForTheFighter('no lair')).toEqual({ searches: false, plan: [] });
});
