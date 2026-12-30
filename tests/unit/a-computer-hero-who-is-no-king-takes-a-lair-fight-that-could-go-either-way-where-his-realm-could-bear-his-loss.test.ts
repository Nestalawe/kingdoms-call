// A computer hero who is no king searches a lair whose rumour told him "it could go either way" where his realm could
// bear his loss: another of its heroes has beaten a guardian, or one of its heroes knows White magic and the lair lies
// in the realm's own land (Resurrect raises a body in the caster's own province), or its creed returns its fallen and
// it holds consecrated ground for him to rise on and the lair's land is not blighted. With none of the three he walks past it, and a king always does
// (the owner's answer, 31 December 2026: R-583).
// Level 1 (unit): the bots' plan called once on the middle of a bot world, and what the realm then sends through the
// portal's door. Not lower: the choice shows only in the orders sent, after every pass that writes or clears plans.
import { expect, test, vi } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { theTurnsContext } from '../lib/a-battle-called-directly.ts';
import { botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning as theBotsPlanTheTurn } from '../../src/engine/bots/bot-realms-plan-the-turn-concessions-movement-muster-economy-actions-hygiene-the-reckoning-and-the-duel-forecast.ts';
import { aComputerRealmsPlannedTurnAsThePortalsPayload } from '../../src/engine/bots/the-computer-realms-orders-through-the-player-portals-door.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { kcRng } from '../../src/engine/rng.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
type TheContext = Parameters<typeof theBotsPlanTheTurn>[0];
type TheCover =
  | 'none'
  | 'another hero has beaten a guardian'
  | 'another hero knows White magic'
  | 'a Divine realm with consecrated ground'
  | 'a Divine realm with no consecrated ground'
  | 'a Divine realm with consecrated ground, the lair on blighted land';

/** Whether realm 0 orders a search of the Moderate lair in its home province, by the hero the rumour of it told "it
 *  could go either way" (band 60) this turn: its fighter of Melee 4 at full health, or its king. A captain of no
 *  fighting skill stands with them: the other hero the cover is given to. */
function whetherTheLairIsSearched(theCover: TheCover, by: 'the fighter' | 'the king' = 'the fighter') {
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  const b = aBotBoard(SEED);
  b.G.world.provinces.forEach((p) => {
    Object.assign(p, { features: [], battleGraves: [] });
  });
  b.own(b.X, 0);
  const itIsDivine = theCover.startsWith('a Divine realm');
  Object.assign(b.must(b.G.players[0], 'realm 0'), {
    homeProvinceId: b.X.id,
    alignment: itIsDivine ? 'Divine' : 'Druidic',
    consecratedProvIds: theCover.startsWith('a Divine realm with consecrated ground') ? [b.X.id] : [],
  });
  if (theCover.endsWith('the lair on blighted land')) Object.assign(b.G.world, { blightedProvIds: [b.X.id] });
  const king = b.hero({ player: 0, at: b.X, king: true, troops: 3, skills: { melee: 4, tactical: 3 } });
  const captain = b.hero({ player: 0, at: b.X, skills: { tactical: 2, march: 2 } });
  if (theCover === 'another hero has beaten a guardian') Object.assign(captain, { _botLairKills: { Weak: 1 } });
  if (theCover === 'another hero knows White magic') Object.assign(captain, { skills: { tactical: 2, white: 1 } });
  const fighter = b.hero({ player: 0, at: b.X, skills: { melee: 4 } });
  Object.assign(fighter, { _botLairKills: { Weak: 2 } });
  Object.assign(king, { _botLairKills: { Weak: 2 } });
  const who = by === 'the king' ? king : fighter;
  Object.assign(b.X, {
    features: [
      {
        name: 'Barrow',
        tier: 'Moderate',
        monster: { name: 'Wight', power: 'Moderate', hp: 30 },
        discovered: true,
        discoveredBy: [0],
        cleared: false,
        _rumourOdds: { 0: { charId: who.id, turn: b.G.turn, band: 60 } },
      },
    ],
  });
  const G = b.state();
  upgradeGameState(G);
  const tc = theTurnsContext(G as unknown as Parameters<typeof theTurnsContext>[0]) as unknown as TheContext;
  tc._botPlayerIdx.clear();
  tc._botPlayerIdx.add(0);
  kcRng.seed(SEED);
  theBotsPlanTheTurn(tc);
  const sent = aComputerRealmsPlannedTurnAsThePortalsPayload(tc, 0);
  return (sent.orders[String(who.id)] ?? []).some((o) => o.action === 'search');
}

test('with no other hunter, no White mage and no creed that returns him, he walks past it', () => {
  expect(whetherTheLairIsSearched('none')).toBe(false);
});

test('where another hero of his realm has beaten a guardian, he goes in', () => {
  expect(whetherTheLairIsSearched('another hero has beaten a guardian')).toBe(true);
});

test("where another hero knows White magic and the lair lies in the realm's own land, he goes in", () => {
  expect(whetherTheLairIsSearched('another hero knows White magic')).toBe(true);
});

test('a hero of a Divine realm goes in where it holds consecrated ground, and not where it holds none or the lair is on blighted land', () => {
  expect(whetherTheLairIsSearched('a Divine realm with consecrated ground')).toBe(true);
  expect(whetherTheLairIsSearched('a Divine realm with no consecrated ground')).toBe(false);
  expect(whetherTheLairIsSearched('a Divine realm with consecrated ground, the lair on blighted land')).toBe(false);
});

test('a king never takes such a fight, whatever his realm holds', () => {
  expect(whetherTheLairIsSearched('another hero has beaten a guardian', 'the king')).toBe(false);
});
