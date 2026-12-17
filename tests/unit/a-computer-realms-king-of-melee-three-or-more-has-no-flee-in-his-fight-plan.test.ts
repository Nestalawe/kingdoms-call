// B-50j (A7, R-413, the maintainer's answer of 17 December 2026): a computer realm's king of Melee 3 or more has no Flee
// in his fight plan: a wary king's (Cautious, Cowardly) fifth blow is followed by a sixth, where the game's own plan ends
// in Flee. Any other king, and any other hero, keeps the game's own plan.
// Why: in a game a person played, a computer realm's strong king fled a fight he was winning, by the last line of a plan
// his temper wrote, whatever his Melee.
// Level 1 (unit): the bots' plan called once on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts), and what the realm then sends through the portal's
// door. Not lower: the plan must outlast the pass that resets the thieves' plans, and the door sends no plan of the
// game's own. Not higher: a whole turn adds only the fights.
import { expect, test, vi } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { theTurnsContext } from '../lib/a-battle-called-directly.ts';
import { botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning as theBotsPlanTheTurn } from '../../src/engine/bots/bot-realms-plan-the-turn-concessions-movement-muster-economy-actions-hygiene-the-reckoning-and-the-duel-forecast.ts';
import { aComputerRealmsPlannedTurnAsThePortalsPayload } from '../../src/engine/bots/the-computer-realms-orders-through-the-player-portals-door.ts';
import { ensureEncounterPlan } from '../../src/engine/personal-combat/speed-encounter-plans-and-combatants.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { kcRng } from '../../src/engine/rng.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
type TheContext = Parameters<typeof theBotsPlanTheTurn>[0];

interface Staged {
  king?: boolean;
  melee: number;
  temper?: string;
  magic?: boolean;
  /** The plan he holds as the turn begins: the game's own, written in a fight last turn, or one the bots wrote. */
  holds?: 'the game’s own' | 'the bots’';
}
/** The tactics realm 0 sends for its one hero, who leads three companies in its middle province; none when it sends
 *  none, and the game plans his fights. */
function theTacticsSent(opts: Staged): readonly string[] {
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  const b = aBotBoard(SEED);
  b.own(b.X, 0);
  Object.assign(b.must(b.G.players[0], 'realm 0'), { homeProvinceId: b.X.id });
  const skills: Record<string, number> = { melee: opts.melee, tactical: 2 };
  if (opts.magic) skills['elemental'] = 2;
  const c = b.hero({ player: 0, at: b.X, king: opts.king !== false, troops: 3, skills });
  Object.assign(c, { temper: opts.temper ?? 'Cautious' });
  const G = b.state();
  upgradeGameState(G);
  const tc = theTurnsContext(G as unknown as Parameters<typeof theTurnsContext>[0]) as unknown as TheContext;
  tc._botPlayerIdx.clear();
  tc._botPlayerIdx.add(0);
  const him = b.must(
    G.characters.find((x) => x.id === c.id),
    'the hero',
  );
  if (opts.holds === 'the game’s own') ensureEncounterPlan(tc, him);
  if (opts.holds === 'the bots’') him.encounterPlan = { tactics: ['ME', 'ME'], _botTactics: true };
  kcRng.seed(SEED);
  theBotsPlanTheTurn(tc);
  return aComputerRealmsPlannedTurnAsThePortalsPayload(tc, 0).encounterPlans[String(c.id)]?.tactics ?? [];
}
const SIX_BLOWS = ['ME', 'ME', 'ME', 'ME', 'ME', 'ME'];

test('a wary king of Melee 3 or more strikes six blows, and never flees', () => {
  expect(theTacticsSent({ melee: 3 })).toEqual(SIX_BLOWS);
  expect(theTacticsSent({ melee: 5, temper: 'Cowardly' })).toEqual(SIX_BLOWS);
});

test('also when he holds the plan the game wrote for a fight of last turn', () => {
  expect(theTacticsSent({ melee: 3, holds: 'the game’s own' })).toEqual(SIX_BLOWS);
});

test('his spells stay in his plan, the battle’s and the fight’s', () => {
  const tactics = theTacticsSent({ melee: 3, magic: true });
  expect(tactics[0]).toBe('CS:elemental');
  expect(tactics[1]).toMatch(/^CA:/);
  expect(tactics.slice(2)).toEqual(['ME', 'ME', 'ME', 'ME', 'ME']);
});

test('a king of Melee 2, a king whose temper never flees and a hero who is no king keep the game’s own plan', () => {
  for (const opts of [{ melee: 2 }, { melee: 4, temper: 'Brave' }, { melee: 4, king: false }])
    expect(theTacticsSent(opts), JSON.stringify(opts)).toEqual([]);
});

test('a king who no longer has Melee 3 goes back to the game’s own plan', () => {
  expect(theTacticsSent({ melee: 2, holds: 'the bots’' })).toEqual([]);
});
