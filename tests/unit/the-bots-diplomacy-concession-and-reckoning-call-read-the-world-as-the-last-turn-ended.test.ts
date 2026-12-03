// The bots' diplomacy, their concession and their call of the Reckoning read the realm's view of the world as the last
// turn ended (B-17bk, R-043): the claim on the board, a rival's concession and fall (its Diplomacy card), the realm's
// own land, and whether it may call the Reckoning (its Titles card) come from the copy of the world the turn kept as it
// loaded the save. Whether the claimant's king lives stays on the world (B-17ca, KD-617).
// Each case keeps the world, then changes the world as it stands, and plays the pass: a choice made from the changed
// world is a read still on it.
// Level 1 (unit): each pass called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts), with the world kept as the turn keeps it. Not lower:
// the passes read a whole world and the realm's view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim } from '../../src/engine/bots/bot-diplomacy-treats-and-wars-by-alignment-the-grudge-and-a-reckoning-claim.ts';
import { runBotConcessions } from '../../src/engine/bots/missions.ts';
import { botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning } from '../../src/engine/bots/bot-realms-plan-the-turn-concessions-movement-muster-economy-actions-hygiene-the-reckoning-and-the-duel-forecast.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { createTurnContext } from '../../src/engine/turn/context.ts';
import { THE_TREAT_DECLARATION } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_DIPLOMACY_LADDER } from '../../src/content/the-diplomacy-ladder-a-mutual-treats-step-a-wars-step-the-overtures-kind-and-the-small-games-alliance-limit.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const WAR = THE_DIPLOMACY_LADDER.aWarIsDeclaredAs;

/** Three realms of one creed, each with a king, at peace with one another; realm 0 (a bot) has met the other two. */
function stage() {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = {};
  b.own(b.X, 0);
  b.G.players.forEach((p) => {
    p['alignment'] = 'Neutral';
  });
  [0, 1, 2].forEach((pi, k) =>
    b.hero({ player: pi, at: k === 0 ? b.X : b.must(b.ring2[k], 'a province'), king: true }),
  );
  const players = b.G.players;
  const realm = (pi: number) => b.must(players[pi], 'realm ' + String(pi));
  realm(0)['_encountered'] = [1, 2];
  return { b, realm };
}

/** Realm 0's declarations this turn, as the bots' diplomacy writes them. */
function itsDeclarations(G: ReturnType<ReturnType<typeof aBotBoard>['state']>) {
  const diploDeclarations: Record<number, Record<string, string>> = {};
  botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim({
    G,
    diploDeclarations,
    _botPlayerIdx: new Set([0]),
    _botEncounteredAtStart: { 0: [1, 2] },
  });
  return diploDeclarations[0] ?? {};
}

describe("the bots' diplomacy, concession and Reckoning's call read the world as the last turn ended", () => {
  test('a claim on the board as its view shows it: war on the claimant, a Treat to the rest', () => {
    const { b } = stage();
    b.G['reckoning'] = { by: 1, bloc: [1], calledTurn: 11, resolveAtTurn: 13 };
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: the claim gone from the world as it stands
    delete G.reckoning;
    expect(itsDeclarations(G)).toEqual({ 1: WAR, 2: THE_TREAT_DECLARATION });
  });

  test("a rival's concession and fall as its Diplomacy card shows them", () => {
    const { b, realm } = stage();
    realm(1)['conceded'] = true;
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: realm 1 no longer conceded, realm 2 conceded
    realm(1)['conceded'] = false;
    realm(2)['conceded'] = true;
    expect(itsDeclarations(G), 'the concession').toEqual({ 2: THE_TREAT_DECLARATION });

    const again = stage();
    again.realm(1)['_eliminated'] = true;
    const H = again.b.state();
    upgradeGameState(H);
    keepTheWorldTheComputerRealmsPlanFrom(H, playerView);
    again.realm(1)['_eliminated'] = false;
    again.realm(2)['_eliminated'] = true;
    expect(itsDeclarations(H), 'the fall').toEqual({ 2: THE_TREAT_DECLARATION });
  });

  test('its own land as its view shows it: a realm that held land as the last turn ended does not concede', () => {
    const { b, realm } = stage();
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: every province of its own lost
    G.world.provinces
      .filter((p) => p.owner === 0)
      .forEach((p) => {
        b.own(p, null);
      });
    runBotConcessions(G, new Set([0]), null);
    expect(realm(0)['conceded'] ?? false).toBe(false);
  });

  test('its call of the Reckoning as its Titles card shows it: it calls on the land it held as the last turn ended', () => {
    const { b } = stage();
    const G = b.state();
    G.world.provinces.forEach((p) => {
      b.own(p, 0);
    });
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: all its land but the middle province lost to realm 1
    G.world.provinces
      .filter((p) => p !== b.X)
      .forEach((p) => {
        b.own(p, 1);
      });
    const tc = createTurnContext(G, [], G.turn);
    tc._botPlayerIdx = new Set([0]);
    botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning(tc);
    expect([...tc.reckoningCalls]).toEqual([0]);
  });
});
