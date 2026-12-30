// The bots' diplomacy, their concession and their call of the Reckoning read the realm's view of the world as the last
// turn ended (R-043): the claim on the board, a rival's fall (its Diplomacy card), the realm's own land, and
// whether it may call the Reckoning (its Titles card) come from the copy of the world the turn kept as it loaded the
// save, a rival's concession too, which a concede order puts in force before the bots' diplomacy. The
// Reckoning's call of a realm that declares war without warning on its own ally this turn reads its view too: that war
// isn't in force (R-305), so its ally still counts, though the realm declares it after the turn's start kept the
// declarations. Whether the claimant's king lives is as the realm knows it: unless it has word that a king of that realm fell and has seen no living king of it since (R-244).
// A war's weighing finds a rival's capital by the crown the realm's map shows.
// Where no turn kept the world, whether a rival's creed is one the realm courts is read from the creeds themselves.
// Each case keeps the world, then changes the world as it stands, and plays the pass: a choice made from the changed
// world is a read still on it.
// Level 1 (unit): each pass called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts), with the world kept as the turn keeps it. Not lower:
// the passes read a whole world and the realm's view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim } from '../../src/engine/bots/bot-diplomacy-treats-and-wars-by-alignment-the-grudge-and-a-reckoning-claim.ts';
import { runBotConcessions } from '../../src/engine/bots/missions.ts';
import { botWarAssess } from '../../src/engine/bots/war.ts';
import { botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning } from '../../src/engine/bots/bot-realms-plan-the-turn-concessions-movement-muster-economy-actions-hygiene-the-reckoning-and-the-duel-forecast.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { createTurnContext } from '../../src/engine/turn/context.ts';
import { reckoningCallEligibility } from '../../src/engine/titles/reckoning.ts';
import { botAlignFriendlyAsItsCardShows } from '../../src/engine/bots/intel.ts';
import { theBotsKeepTheRelationsAsTheTurnBegan } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_TREAT_DECLARATION } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_DIPLOMACY_LADDER } from '../../src/content/the-diplomacy-ladder-a-mutual-treats-step-a-wars-step-the-overtures-kind-and-the-small-games-alliance-limit.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const WAR = THE_DIPLOMACY_LADDER.aWarIsDeclaredAs;
const { allied: ALLIED } = THE_STATES_TWO_REALMS_STAND_IN;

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

/** Deals the land: 45 in a hundred to realm 0, half to realm 2, the rest to realm 1. The Reckoning counts the land's
 *  wealth, the sea's too, so each land is worth the same here and the sea nothing: by the seed's own wealth, realm 0 and
 *  its ally may hold too little to call it. Gives back the land. */
function theLandDealtSoItNeedsItsAlly(b: ReturnType<typeof aBotBoard>) {
  const provinces = b.state().world.provinces;
  const land = provinces.filter((p) => p.terrain !== 'sea');
  const ours = Math.round(land.length * 0.45);
  const theAllys = Math.round(land.length * 0.5);
  provinces.forEach((p) => {
    p.tax = p.terrain === 'sea' ? 0 : 2;
  });
  land.forEach((p, i) => {
    b.own(p, i < ours ? 0 : i < ours + theAllys ? 2 : 1);
  });
  return land;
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

  test("the claimant's king lives as the realm knows it (B-17ca): fallen out of its sight, he lives to it; with word of his fall, he is dead", () => {
    const fellOutOfSight = stage();
    fellOutOfSight.b.G['reckoning'] = { by: 1, bloc: [1], calledTurn: 11, resolveAtTurn: 13 };
    const king = fellOutOfSight.b.must(
      fellOutOfSight.b.G.characters.find((c) => c.player === 1 && c.isKing),
      "realm 1's king",
    );
    king.alive = false;
    const grave = { id: king.id, name: king.name, player: 1, killedOnTurn: 11, isKing: true, location: king.location };
    fellOutOfSight.b.G['heroGraveyard'] = [grave];
    const G = fellOutOfSight.b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    expect(itsDeclarations(G), 'no word of his fall: the claim stands').toEqual({ 1: WAR, 2: THE_TREAT_DECLARATION });

    const withWord = stage();
    withWord.b.G['reckoning'] = { by: 1, bloc: [1], calledTurn: 11, resolveAtTurn: 13 };
    const theKing = withWord.b.must(
      withWord.b.G.characters.find((c) => c.player === 1 && c.isKing),
      "realm 1's king",
    );
    theKing.alive = false;
    withWord.b.G['heroGraveyard'] = [{ ...grave, id: theKing.id }];
    withWord.realm(0)['knownDeadHeroIds'] = [theKing.id];
    const K = withWord.b.state();
    upgradeGameState(K);
    keepTheWorldTheComputerRealmsPlanFrom(K, playerView);
    expect(itsDeclarations(K), 'word of his fall: no claim to deny').toEqual({
      1: THE_TREAT_DECLARATION,
      2: THE_TREAT_DECLARATION,
    });
  });

  test("the claimant's king, with word of his fall: an heir it hasn't seen leaves no king it knows of; one it sees does (R-244)", () => {
    /** Realm 1 holds a claim; its king fell and realm 0 has word of it; an heir wears realm 1's crown, standing in
     *  realm 0's own province (where it sees him) or where the fallen king stood (out of its sight). */
    const withAnHeir = (heirSeen: boolean) => {
      const s = stage();
      s.b.G['reckoning'] = { by: 1, bloc: [1], calledTurn: 11, resolveAtTurn: 13 };
      const king = s.b.must(
        s.b.G.characters.find((c) => c.player === 1 && c.isKing),
        "realm 1's king",
      );
      king.alive = false;
      s.b.G['heroGraveyard'] = [
        { id: king.id, name: king.name, player: 1, killedOnTurn: 11, isKing: true, location: king.location },
      ];
      s.realm(0)['knownDeadHeroIds'] = [king.id];
      s.b.hero({ player: 1, at: heirSeen ? s.b.X : s.b.must(s.b.ring2[1], 'a province'), king: true });
      const G = s.b.state();
      upgradeGameState(G);
      keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
      return itsDeclarations(G);
    };
    expect(withAnHeir(false), 'the heir unseen: no king of the claimant it knows of, no claim to deny').toEqual({
      1: THE_TREAT_DECLARATION,
      2: THE_TREAT_DECLARATION,
    });
    expect(withAnHeir(true), 'the heir seen: the claim stands').toEqual({ 1: WAR, 2: THE_TREAT_DECLARATION });
  });

  test("a rival's concession and his fall as its Diplomacy card shows them (B-17bv), not a concession ordered this turn", () => {
    const { b, realm } = stage();
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: realm 1's concede order merged this turn, before the bots' diplomacy; its card shows
    // it only once the turn ends
    realm(1)['conceded'] = true;
    expect(itsDeclarations(G), 'a concession ordered this turn').toEqual({
      1: THE_TREAT_DECLARATION,
      2: THE_TREAT_DECLARATION,
    });

    const onItsCard = stage();
    onItsCard.realm(1)['conceded'] = true;
    const K = onItsCard.b.state();
    upgradeGameState(K);
    keepTheWorldTheComputerRealmsPlanFrom(K, playerView);
    onItsCard.realm(1)['conceded'] = false;
    expect(itsDeclarations(K), 'a concession on its card').toEqual({ 2: THE_TREAT_DECLARATION });

    const again = stage();
    again.realm(1)['_eliminated'] = true;
    const H = again.b.state();
    upgradeGameState(H);
    keepTheWorldTheComputerRealmsPlanFrom(H, playerView);
    again.realm(1)['_eliminated'] = false;
    again.realm(2)['_eliminated'] = true;
    expect(itsDeclarations(H), 'the fall').toEqual({ 2: THE_TREAT_DECLARATION });
  });

  test("a war's weighing counts an ally's concession as its Diplomacy card shows it, not one ordered this turn (B-17bv)", () => {
    const { b, realm } = stage();
    b.G.relations = { '0-2': ALLIED };
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const withItsAlly = botWarAssess(theInputAComputerRealmPlansFrom(G, 0), 1, {}).ratio;
    // after the last turn ended: its ally's concede order merged this turn, before the bots' diplomacy
    realm(2)['conceded'] = true;
    expect(botWarAssess(theInputAComputerRealmPlansFrom(G, 0), 1, {}).ratio, 'its ally still weighed').toBe(
      withItsAlly,
    );

    const onItsCard = stage();
    onItsCard.b.G.relations = { '0-2': ALLIED };
    const K = onItsCard.b.state();
    upgradeGameState(K);
    const before = botWarAssess(theInputAComputerRealmPlansFrom(K, 0), 1, {}).ratio;
    onItsCard.realm(2)['conceded'] = true;
    keepTheWorldTheComputerRealmsPlanFrom(K, playerView);
    onItsCard.realm(2)['conceded'] = false;
    expect(
      botWarAssess(theInputAComputerRealmPlansFrom(K, 0), 1, {}).ratio,
      'its ally, conceded on its card, weighs nothing',
    ).toBeLessThan(before);
  });

  test("a war's weighing finds a rival's capital by the crown its map shows, not the saved game's record (B-17cb)", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.relations = {};
    b.own(b.X, 0);
    b.must(b.G.players[0], 'realm 0')['_encountered'] = [1, 2];
    const capital = b.must(b.ring1[0], 'a province beside the middle');
    b.own(capital, 1);
    b.must(b.G.players[1], 'realm 1')['homeProvinceId'] = capital.id;
    b.hero({ player: 0, at: capital }); // its own hero there: it sees the capital, crowned and unguarded
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // the saved game's record of realm 1's founding capital, read now, names another province
    b.must(G.players[1], 'realm 1').homeProvinceId = b.must(b.ring2[3], 'a province two away').id;
    expect(botWarAssess(theInputAComputerRealmPlansFrom(G, 0), 1, {}).opp, 'its weighing of realm 1').toContain(
      'capital unguarded',
    );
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
    runBotConcessions(theInputsOfTheComputerRealms(G, new Set([0])), null);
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
  test('its call of the Reckoning after its own war without warning on its ally: the war not in force, its ally still counts (B-17cd, R-305)', () => {
    const { b, realm } = stage();
    realm(0)['alignment'] = 'Evil';
    realm(2)['alignment'] = 'Evil';
    const G = b.state();
    // realm 0 holds 45 in a hundred of the land, its ally realm 2 half, realm 1 the rest: enough with the ally, not alone
    const land = theLandDealtSoItNeedsItsAlly(b);
    const kingsHome = b.must(land[0], 'a province of its own');
    b.must(
      G.characters.find((c) => c.player === 0 && c.isKing),
      'its king',
    ).location = kingsHome.id;
    G.relations = { '0-2': ALLIED };
    expect(reckoningCallEligibility(G, 0).ok, 'with its ally').toBe(true);
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // this turn: realm 0's war without warning on its ally, which the turn doesn't put in force (R-305)
    theBotsKeepTheRelationsAsTheTurnBegan({ G, diploDeclarations: { 0: { 2: WAR } } });
    const tc = createTurnContext(G, [], G.turn);
    tc._botPlayerIdx = new Set([0]);
    botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning(tc);
    expect([...tc.reckoningCalls]).toEqual([0]);
  });
  test('its call of the Reckoning after its own war without warning on its ally, declared after the turn kept the declarations: its ally still counts (B-17cd, R-305)', () => {
    const { b, realm } = stage();
    realm(0)['alignment'] = 'Evil';
    realm(2)['alignment'] = 'Evil';
    const G = b.state();
    // as the case above: enough land with its ally, not alone
    const land = theLandDealtSoItNeedsItsAlly(b);
    b.must(
      G.characters.find((c) => c.player === 0 && c.isKing),
      'its king',
    ).location = b.must(land[0], 'a province of its own').id;
    G.relations = { '0-2': ALLIED };
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // in the turn's order: the turn's collector holds no declaration when the bots' diplomacy keeps it; then realm 0
    // declares its war on its ally into it, which the war step doesn't put in force (R-305)
    const diploDeclarations: Partial<Record<number, Partial<Record<string, string>>>> = {};
    theBotsKeepTheRelationsAsTheTurnBegan({ G, diploDeclarations });
    diploDeclarations[0] = { 2: WAR };
    const tc = createTurnContext(G, [], G.turn);
    tc._botPlayerIdx = new Set([0]);
    botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning(tc);
    expect([...tc.reckoningCalls], 'its own war on its ally, declared after the keep, not laid over its view').toEqual([
      0,
    ]);
  });
  // last in its file: it plays a board of its own after the others
  test('a creed it courts, where no turn kept the world: as the view its input makes on the spot shows it, met or not (B-17cg, F-5)', () => {
    const { b, realm } = stage();
    realm(0)['alignment'] = 'Divine';
    realm(1)['alignment'] = 'Divine';
    realm(2)['alignment'] = 'Undead';
    realm(0)['_encountered'] = [1];
    const G = b.state();
    upgradeGameState(G);
    // no world kept: the input makes the view on the spot (F-5), and it shows a card only for the realm it has met
    const input = theInputAComputerRealmPlansFrom(G, 0);
    expect(
      [botAlignFriendlyAsItsCardShows(input, 1), botAlignFriendlyAsItsCardShows(input, 2)],
      'a Divine realm courts its own creed, met; the Undead, never met, shows no creed on any card',
    ).toEqual([true, null]);
  });
});
