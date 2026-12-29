// The bots' checks of a hero read the realm's view of the world as the last turn ended where it answers as they do
// (R-043): whether it has word that a hero fell, the skills its spies told it, and which rival heroes
// it sees and where, come from the copy of the world the turn kept as it loaded the save; the roll lines' own rule for
// those skills reads the world as it stands. How it stands with a realm it has met comes from its Diplomacy card in that
// view; with one it never met, as no card shows it: neutral. A rival its Clairvoyance watched last
// turn is seen where its view draws him, though the turn's start cleared the watch; its own war of this turn
// is laid over its view, and a rival is seen as that view draws him. A rival commander carries the things its spies'
// record of him names, none without a record, and no companion's aura lifts him; a commander of its own is
// lifted by a companion's aura beside him, and his Druid waivers are his own realm's. A wanderer is known by his
// best skill where it sees him, by his whole sheet beside a hero of its own. A Neutral king's Broker chooses
// among the wanderers its view lists for hire, by the best skill the list shows. A best skill seen is read as
// the middle of the fame band the report tells it in, never its level. A hunter and a duel stance
// weigh a hero out of sight by the realm and crown the realm's note of him gives. A hunter's duel copy of a
// rival hero takes his realm's creed as its card shows it and no race no report shows, even where its record of the
// heroes it has met names his (R-243). What its spies told it of a rival hero counts for 8 turns, and no longer.
// Each case keeps the world, then changes the world as it stands, and asks the checks: an answer from the changed world
// is a check still reading it.
// Level 1 (unit): the checks called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts), with the world kept as the turn keeps it. Not lower:
// the checks read a whole world and the realm's view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import {
  botAlignFriendly,
  botDruidShortfall,
  botEffForce,
  botFervourMult,
  botKnownSkills,
  botRelationRaw,
  botTheWorldWithTheRelationsTheRealmKnows,
  botSeesChar,
  botTargetDefence,
  botVisibleCharsIn,
  theItemsTheBotsKnowARivalsHeroCarries,
  theCreedOfARealmAsTheComputerRealmKnowsIt,
  theRealmHasWordThatTheHeroFell,
} from '../../src/engine/bots/intel.ts';
import { theSkillsARealmHasEarnedOfAHeroAsTheWorldStands } from '../../src/engine/rules-on-plain-values/the-skills-a-realm-has-earned-of-a-hero-as-its-spies-last-told-them.ts';
import {
  keepTheWorldTheComputerRealmsPlanFrom,
  theBotsKeepTheRelationsAsTheTurnBegan,
} from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_TREAT_DECLARATION } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_DIPLOMACY_LADDER } from '../../src/content/the-diplomacy-ladder-a-mutual-treats-step-a-wars-step-the-overtures-kind-and-the-small-games-alliance-limit.ts';
import {
  botAssumedChar,
  botHireBias,
  botHireOrder,
  botNearbyThreat,
  botUnderAttack,
} from '../../src/engine/bots/strategy.ts';
import { ALL_MAGIC_ITEMS_P } from '../../src/content/kingdoms-call-data.ts';
import { botDuelStance, botSignaturePre } from '../../src/engine/bots/missions.ts';
import { botWarAssess } from '../../src/engine/bots/war.ts';
import { runBotMovement } from '../../src/engine/bots/movement.ts';
import { runBotOrderHygiene } from '../../src/engine/bots/economy.ts';
import { botHomeThreat, botMageOrders, botStealTarget } from '../../src/engine/bots/specialists.ts';
import { botHuntTarget } from '../../src/engine/bots/spellcraft.ts';
import { theViewAComputerRealmPlansFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import {
  theInputAComputerRealmPlansFrom,
  theInputsOfTheComputerRealms,
} from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Realm 0 holds the middle province; a province out of its sight (not its own, nor next to its land). */
function stage() {
  const b = aBotBoard(SEED);
  b.G.turn = 10;
  b.own(b.X, 0);
  const farOff = b.must(
    b.G.world.provinces.find((p) => p.owner !== 0 && !b.nbrs(p).some((q) => q.owner === 0) && p !== b.X),
    'a province out of sight',
  );
  return { b, farOff, me: b.must(b.G.players[0], 'realm 0') };
}

/** A grave of a hero of realm `player`, fallen on turn 9 in `at`. */
function aGrave(id: number, player: number, at: number) {
  return {
    id,
    name: `Sir Alder ${String(id)}`,
    player,
    killedOnTurn: 9,
    race: 'Human',
    alignment: 'Neutral',
    temper: 'Cautious',
    skills: { melee: 2 },
    isKing: false,
    location: at,
  };
}

describe("the bots' hero checks read the world as the last turn ended", () => {
  test('a rival hero: seen where its view shows him, and handed back as it shows him', () => {
    const { b, farOff } = stage();
    const beside = b.must(b.ring1[0], 'a province next to the middle');
    b.own(beside, 0);
    b.hero({ player: 0, at: b.X }); // its own hero there: a rival beside him is seen whatever his Spy
    const stays = b.hero({ player: 1, at: b.X, troops: 3 });
    const movesOn = b.hero({ player: 1, at: b.X, troops: 1 });
    const cloaked = b.hero({ player: 1, at: b.X });
    const leaves = b.hero({ player: 1, at: b.X });
    const comesBack = b.hero({ player: 1, at: farOff });
    const holdsOtherLand = b.hero({ player: 1, at: beside, troops: 2 }); // a host at war in its land, none of its beside
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: heroes walk within, out of and into its sight; one arrives; one cloaks himself
    movesOn.location = beside.id;
    leaves.location = farOff.id;
    comesBack.location = b.X.id;
    const arrives = b.hero({ player: 1, at: b.X });
    cloaked['_invisTurn'] = G.turn - 1;
    const live = (id: number) => G.characters.find((c) => c.id === id);
    expect(
      botSeesChar(theInputAComputerRealmPlansFrom(G, 0), 0, live(stays.id)),
      'the hero who stayed where its view shows him',
    ).toBe(true);
    expect(
      botSeesChar(theInputAComputerRealmPlansFrom(G, 0), 0, live(cloaked.id)),
      'the hero its view shows uncloaked',
    ).toBe(true);
    expect(
      botSeesChar(theInputAComputerRealmPlansFrom(G, 0), 0, live(holdsOtherLand.id)),
      'the host in its land, beside no hero of its',
    ).toBe(true);
    expect(
      botSeesChar(theInputAComputerRealmPlansFrom(G, 0), 0, live(movesOn.id)),
      'the hero now on other land of its, not where its view shows him',
    ).toBe(false);
    expect(
      botSeesChar(theInputAComputerRealmPlansFrom(G, 0), 0, live(leaves.id)),
      'the hero who has left its sight',
    ).toBe(false);
    expect(
      botSeesChar(theInputAComputerRealmPlansFrom(G, 0), 0, live(comesBack.id)),
      'the hero its view shows out of its sight',
    ).toBe(false);
    expect(botSeesChar(theInputAComputerRealmPlansFrom(G, 0), 0, live(arrives.id)), 'the hero its view has not').toBe(
      false,
    );
    const inItsLand = botVisibleCharsIn(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[b.X.id]);
    expect(
      inItsLand.filter((c) => c.player !== 0).map((c) => c.id),
      'the rival heroes its view shows standing in its land, where the last turn ended (B-17cg)',
    ).toEqual([stays.id, movesOn.id, cloaked.id, leaves.id]);
    expect(
      botVisibleCharsIn(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[beside.id]).map((c) => c.id),
      'on its other land, only the host its view shows there',
    ).toEqual([holdsOtherLand.id]);
    const first = inItsLand.find((c) => c.id === stays.id);
    expect(first, 'not his record: a copy made of what its view shows (B-17cg)').not.toBe(live(stays.id));
    // his three companies, "a modest band" (3 to 5) in its report, even in its land (R-507): reckoned at its middle
    expect(first?.armies.length, 'his companies, as many as the band its report gives reckons, never the count').toBe(
      4,
    );
  });

  test('a rival its Clairvoyance watched last turn: seen where its view draws him, through his cloak, though the turn cleared the watch (B-17cd)', () => {
    const { b, farOff, me } = stage();
    const watched = b.hero({ player: 1, at: farOff });
    watched['_invisTurn'] = 9; // cloaked in the turn just played: Clairvoyance sees through it
    me['_clairCharThisTurn'] = watched.id;
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    expect(
      theViewAComputerRealmPlansFrom(G, 0)?.heroesItSees.map((h) => h.id),
      'its view draws him, its Clairvoyance target',
    ).toEqual([watched.id]);
    me['_clairCharThisTurn'] = null; // the turn's start clears it
    const him = b.must(
      G.characters.find((c) => c.id === watched.id),
      'the watched hero',
    );
    expect(botSeesChar(theInputAComputerRealmPlansFrom(G, 0), 0, him), 'seen, as its report drew him').toBe(true);
    expect(
      botVisibleCharsIn(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[farOff.id]).map((c) => c.id),
      'among the heroes it accounts for where he stands',
    ).toEqual([watched.id]);
  });

  test('a rival while its own war of this turn is in force: seen from its view, its war laid over it (B-17cd)', () => {
    const { b, me } = stage();
    me['alignment'] = 'Evil';
    b.hero({ player: 0, at: b.X });
    const rival = b.hero({ player: 2, at: b.X });
    // at peace with his realm (R-305: a war declared on an ally isn't in force until the alliance breaks)
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar, '0-2': THE_STATES_TWO_REALMS_STAND_IN.neutral };
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    expect(
      theViewAComputerRealmPlansFrom(G, 0)?.heroesItSees.map((h) => h.id),
      'its view draws him beside its hero',
    ).toEqual([rival.id]);
    expect(theViewAComputerRealmPlansFrom(G, 0)?.realms[2]?.relation, 'at peace, as the last turn ended').toBe(
      THE_STATES_TWO_REALMS_STAND_IN.neutral,
    );
    // as the turn begins: it declares war on his realm, in force at once; then he cloaks himself in the saved game
    theBotsKeepTheRelationsAsTheTurnBegan({
      G,
      diploDeclarations: { 0: { 2: THE_DIPLOMACY_LADDER.aWarIsDeclaredAs } },
    });
    rival['_invisTurn'] = G.turn - 1;
    expect(theViewAComputerRealmPlansFrom(G, 0)?.realms[2]?.relation, 'at war in its view, at once').toBe(
      THE_STATES_TWO_REALMS_STAND_IN.atWar,
    );
    expect(
      botSeesChar(
        theInputAComputerRealmPlansFrom(G, 0),
        0,
        G.characters.find((c) => c.id === rival.id),
      ),
      'seen beside its hero, as its view draws him',
    ).toBe(true);
  });

  test('a rival while its declarations of this turn put no war of its own in force: seen from its view', () => {
    const { b, me } = stage();
    b.hero({ player: 0, at: b.X });
    const rival = b.hero({ player: 2, at: b.X });
    me['alignment'] = 'Good'; // a creed that declares war with warning: its war holds from the next turn
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // as the turn begins: a war on his realm, not yet in force, and a treat; then he cloaks himself in the saved game
    theBotsKeepTheRelationsAsTheTurnBegan({
      G,
      diploDeclarations: { 0: { 2: THE_DIPLOMACY_LADDER.aWarIsDeclaredAs, 1: THE_TREAT_DECLARATION } },
    });
    rival['_invisTurn'] = G.turn - 1;
    expect(
      botSeesChar(
        theInputAComputerRealmPlansFrom(G, 0),
        0,
        G.characters.find((c) => c.id === rival.id),
      ),
      'uncloaked in its view',
    ).toBe(true);
  });

  test("a war of its own kept from an earlier turn's start: none in force now, seen from its view", () => {
    const { b, me } = stage();
    me['alignment'] = 'Evil';
    b.hero({ player: 0, at: b.X });
    const rival = b.hero({ player: 2, at: b.X });
    const G = b.state();
    G.turn = 9;
    theBotsKeepTheRelationsAsTheTurnBegan({
      G,
      diploDeclarations: { 0: { 2: THE_DIPLOMACY_LADDER.aWarIsDeclaredAs } },
    });
    G.turn = 10; // the same state carried into the next turn, with no keep of its own
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    rival['_invisTurn'] = G.turn - 1;
    expect(
      botSeesChar(
        theInputAComputerRealmPlansFrom(G, 0),
        0,
        G.characters.find((c) => c.id === rival.id),
      ),
      'uncloaked in its view',
    ).toBe(true);
  });

  test("the skills its spies told it: as its view's record holds them; the roll lines' rule, as the world stands", () => {
    const { b, me } = stage();
    const spied = b.hero({ player: 1, at: b.X });
    const later = b.hero({ player: 2, at: b.X });
    me['_spiedHeroSkills'] = { [String(spied.id)]: { turn: 9, skills: { melee: 5 } } };
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: the first report gone, a report on the second hero arrived
    me['_spiedHeroSkills'] = { [String(later.id)]: { turn: 10, skills: { melee: 4 } } };
    expect(botKnownSkills(theInputAComputerRealmPlansFrom(G, 0), 0, spied), 'the report its view holds').toEqual({
      melee: 5,
    });
    expect(botKnownSkills(theInputAComputerRealmPlansFrom(G, 0), 0, later), 'the report its view has not').toBeNull();
    expect(
      theSkillsARealmHasEarnedOfAHeroAsTheWorldStands(G, 0, spied),
      'the roll lines: the report since gone',
    ).toBeNull();
    expect(
      theSkillsARealmHasEarnedOfAHeroAsTheWorldStands(G, 0, later),
      'the roll lines: the report just arrived',
    ).toEqual({
      melee: 4,
    });
  });

  test('word that a hero fell: every grave its view lists of the dead it knows of (B-17cd)', () => {
    const { b, farOff, me } = stage();
    const graveyard = [
      aGrave(7101, 1, farOff.id),
      aGrave(7102, 0, b.X.id),
      aGrave(7105, 1, farOff.id), // its heroes saw him die in the turn just played
      aGrave(7106, 2, b.X.id), // his grave lies on its own land, in its sight
    ];
    b.G['heroGraveyard'] = graveyard;
    me['knownDeadHeroIds'] = [7101, 7104]; // 7104 rose again: on its list, but his grave is gone
    me['seenDeadHeroIds'] = [7105];
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: word of another death arrived, and the first left its list
    graveyard.push(aGrave(7103, 1, farOff.id));
    graveyard.splice(0, 1); // and the first hero's grave is gone from the world as it stands
    me['knownDeadHeroIds'] = [7103];
    expect(theRealmHasWordThatTheHeroFell(theInputAComputerRealmPlansFrom(G, 0), 7101), 'the hero on its list').toBe(
      true,
    );
    expect(
      theRealmHasWordThatTheHeroFell(theInputAComputerRealmPlansFrom(G, 0), 7103),
      'the hero its view has no word of',
    ).toBe(false);
    expect(
      theRealmHasWordThatTheHeroFell(theInputAComputerRealmPlansFrom(G, 0), 7104),
      'the hero back from the dead',
    ).toBe(false);
    expect(
      theRealmHasWordThatTheHeroFell(theInputAComputerRealmPlansFrom(G, 0), 7102),
      'its own fallen hero, whose grave its view lists though he is not on its list',
    ).toBe(true);
    expect(
      theRealmHasWordThatTheHeroFell(theInputAComputerRealmPlansFrom(G, 0), 7105),
      'a death its heroes saw in the turn just played',
    ).toBe(true);
    expect(theRealmHasWordThatTheHeroFell(theInputAComputerRealmPlansFrom(G, 0), 7106), 'a grave in its sight').toBe(
      true,
    );
  });

  test('how it stands with a realm: a met one as its card shows (B-17bk), one never met as no card shows it, neutral (B-17bv)', () => {
    const { b, me } = stage();
    const { atWar, neutral } = THE_STATES_TWO_REALMS_STAND_IN;
    me['_encountered'] = [1];
    b.G.relations = { '0-1': atWar };
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: the war with realm 1 over, a war with realm 2 (never met), as the turn begins
    b.G.relations = { '0-2': atWar };
    theBotsKeepTheRelationsAsTheTurnBegan({ G, diploDeclarations: {} });
    expect(botRelationRaw(theInputAComputerRealmPlansFrom(G, 0), 0, 1), 'the met realm, as its card shows').toBe(atWar);
    expect(
      botRelationRaw(theInputAComputerRealmPlansFrom(G, 0), 0, 2),
      'the realm it never met, at war with it as the turn began',
    ).toBe(neutral);
    expect(botRelationRaw(theInputAComputerRealmPlansFrom(G, 0), 0, 3), 'a realm with no entry').toBe(neutral);
    // the relations as they stand are as the turn kept them: the rules it asks read the world itself
    expect(
      botTheWorldWithTheRelationsTheRealmKnows(G, theInputAComputerRealmPlansFrom(G, 0)),
      'the world for the rules it asks',
    ).toBe(G);
  });

  test("a rival realm's creed: a met one's as its card shows, one never met as no creed, no bonus and no kinship (R-241)", () => {
    const { b, me } = stage();
    me['_encountered'] = [2];
    b.must(b.G.players[1], 'realm 1')['alignment'] = 'Good';
    b.must(b.G.players[2], 'realm 2')['alignment'] = 'Good';
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended, realm 2's creed as the saved game holds it changes; its card still shows Good
    b.must(G.players[2], 'realm 2').alignment = 'Evil';
    const input = theInputAComputerRealmPlansFrom(G, 0);
    expect(
      [botFervourMult(input, null, [], true, 1), botFervourMult(input, null, [], true, 2)],
      "a Good realm's Shield of the Realm: none for the realm never met, the met realm's as its card shows (R-241)",
    ).toEqual([1, 1.5]);
    expect(theCreedOfARealmAsTheComputerRealmKnowsIt(input, 1), 'the realm never met: no creed').toBeNull();
    expect(botAlignFriendly(input, 1), 'no kinship with a creed no report shows').toBe(false);
  });

  test("a war's weighing counts a third realm's fall as its card shows it, not as the saved game holds it now (R-043)", () => {
    const { b, me } = stage();
    const { atWar, allied } = THE_STATES_TWO_REALMS_STAND_IN;
    me['_encountered'] = [1, 2];
    b.G.relations = { '0-1': atWar, '0-2': allied };
    me['_botIntel'] = { generals: { 999: { player: 2, provId: b.X.id, turn: 10, units: 2, strength: 8 } }, heroes: {} };
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const before = botWarAssess(theInputAComputerRealmPlansFrom(G, 0), 1, null).ratio;
    // its ally falls after the last turn ended: its card doesn't show it yet
    b.must(G.players[2], 'realm 2')._eliminated = true;
    expect(botWarAssess(theInputAComputerRealmPlansFrom(G, 0), 1, null).ratio, 'its ally still weighed').toBe(before);
  });

  test("a war's weighing finds a rival's capital unguarded by the garrison its view lists (R-043)", () => {
    const { b, me } = stage();
    me['_encountered'] = [1];
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.neutral };
    const capital = b.must(b.ring1[0], 'a province beside the middle');
    b.own(capital, 1);
    b.must(b.G.players[1], 'realm 1')['homeProvinceId'] = capital.id;
    b.hero({ player: 0, at: capital });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // since the last turn ended, realm 1 has raised a garrison there, which the realm's view doesn't list yet
    b.must(G.world.provinces[capital.id], 'the capital').garrisonArmies = [
      { type: 'Militia', quality: 'Average', race: 'Human', unitName: 'Militia #1' },
    ];
    expect(botWarAssess(theInputAComputerRealmPlansFrom(G, 0), 1, null).opp, 'a garrison raised since').toContain(
      'capital unguarded',
    );
    // and a capital lost since, its garrison gone with it: still realm 1's in its view
    const theCapitalNow = b.must(G.world.provinces[capital.id], 'the capital');
    theCapitalNow.garrisonArmies = [];
    Reflect.set(theCapitalNow, 'owner', 2); // realm 2 takes it
    expect(botWarAssess(theInputAComputerRealmPlansFrom(G, 0), 1, null).opp, 'a holder changed since').toContain(
      'capital unguarded',
    );
  });

  test('a realm it never met, before the turn keeps its relations: neutral, and no entry in the relations it knows (B-17bv)', () => {
    const { b, me } = stage();
    const { atWar, neutral } = THE_STATES_TWO_REALMS_STAND_IN;
    me['_encountered'] = [1];
    b.G.relations = { '0-1': atWar, '0-2': atWar };
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    expect(botRelationRaw(theInputAComputerRealmPlansFrom(G, 0), 0, 1), 'the met realm').toBe(atWar);
    expect(botRelationRaw(theInputAComputerRealmPlansFrom(G, 0), 0, 2), 'the realm it never met').toBe(neutral);
    // no relations kept this turn: the rules it asks read the world itself
    expect(botTheWorldWithTheRelationsTheRealmKnows(G, theInputAComputerRealmPlansFrom(G, 0))).toBe(G);
  });

  test("its spies' record of a rival hero tells his skills and his things 8 turns on, and nothing at 9", () => {
    const { b, me } = stage(); // turn 10
    const theRecordOf = (turn: number) => ({ turn, skills: { melee: 4 }, items: ['Crown of Command'] });
    const eightTurnsAgo = b.hero({ player: 1, at: b.X });
    const nineTurnsAgo = b.hero({ player: 1, at: b.X });
    me['_spiedHeroSkills'] = {
      [String(eightTurnsAgo.id)]: theRecordOf(2),
      [String(nineTurnsAgo.id)]: theRecordOf(1),
    };
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const input = theInputAComputerRealmPlansFrom(G, 0);
    const itsWordOf = (h: typeof eightTurnsAgo) => ({
      skills: botKnownSkills(input, 0, h),
      things: theItemsTheBotsKnowARivalsHeroCarries(input, 0, h).map((it) => it.name),
    });
    expect(itsWordOf(eightTurnsAgo), 'spied 8 turns ago').toEqual({
      skills: { melee: 4 },
      things: ['Crown of Command'],
    });
    expect(itsWordOf(nineTurnsAgo), 'spied 9 turns ago').toEqual({ skills: null, things: [] });
  });

  test("a rival commander: the things its spies' record of him names, no companion's aura (B-17bw)", () => {
    const { b, me } = stage();
    const theThing = (name: string) => ({
      ...b.must(
        ALL_MAGIC_ITEMS_P.find((it) => it.name === name),
        name,
      ),
      id: 900,
    });
    // three rivals at the middle, each leading two companies of Elves: led across his race, Druid 1 or a shortfall
    const crowned = b.hero({ player: 1, at: b.X, troops: 2 }); // the record names his Crown (an aura, the wearer too)
    const staved = b.hero({ player: 1, at: b.X, troops: 2 }); // the record names nothing; he has since found a Stave
    const unspied = b.hero({ player: 1, at: b.X, troops: 2 });
    const companion = b.hero({ player: 1, at: b.X }); // wears a Crown no record of the others tells of
    for (const h of [crowned, staved, unspied]) h.armies.forEach((a) => (a.race = 'Elf'));
    crowned['items'] = [theThing('Stave of the Deep Wood')];
    staved['items'] = [theThing('Stave of the Deep Wood')];
    companion['items'] = [theThing('Crown of Command')];
    me['_spiedHeroSkills'] = {
      [String(crowned.id)]: { turn: 9, skills: { melee: 2 }, items: ['Crown of Command'] },
      [String(staved.id)]: { turn: 9, skills: { melee: 2 }, items: [] },
    };
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const asSaved = (h: typeof crowned) =>
      b.must(
        G.characters.find((c) => c.id === h.id),
        'a saved hero',
      );
    expect(
      botAssumedChar(theInputAComputerRealmPlansFrom(G, 0), asSaved(crowned)).items.map((it) => it.name),
      "the duel forecast's copy: the things the record names",
    ).toEqual(['Crown of Command']);
    expect(botAssumedChar(theInputAComputerRealmPlansFrom(G, 0), asSaved(unspied)).items, 'no record: nothing').toEqual(
      [],
    );
    const led = (h: typeof crowned) => botEffForce(theInputAComputerRealmPlansFrom(G, 0), h, h.armies, 0);
    expect(led(unspied), "a companion's Crown: not read").toBeLessThan(led(crowned));
    expect(led(staved), 'the Stave found since the record: not read').toBeLessThan(led(crowned));
  });

  test("a commander of its own: a companion's Crown beside him lifts him, in the estimate and the Druid shortfall alike", () => {
    const { b } = stage();
    const theCrown = {
      ...b.must(
        ALL_MAGIC_ITEMS_P.find((it) => it.name === 'Crown of Command'),
        'the Crown',
      ),
      id: 901,
    };
    // its own commander at the middle, Druid 0, leading two companies of Elves (Druid 1 across his race), and a
    // companion of its own beside him wearing the Crown (its aura lifts every hero of the realm in the province)
    const commander = b.hero({ player: 0, at: b.X, troops: 2 });
    const companion = b.hero({ player: 0, at: b.X });
    commander.armies.forEach((a) => (a.race = 'Elf'));
    companion['items'] = [theCrown];
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const asSaved = (h: typeof commander) =>
      b.must(
        G.characters.find((c) => c.id === h.id),
        'a saved hero',
      );
    const led = () => botEffForce(theInputAComputerRealmPlansFrom(G, 0), asSaved(commander), commander.armies, 0);
    const short = () => botDruidShortfall(theInputAComputerRealmPlansFrom(G, 0), asSaved(commander), commander.armies);
    const [ledBeside, shortBeside] = [led(), short()];
    asSaved(companion).alive = false;
    expect(shortBeside, 'beside the Crown: no shortfall').toBe(0);
    expect(short(), 'the companion fallen: a shortfall').toBeGreaterThan(0);
    expect(led(), 'the companion fallen: weaker').toBeLessThan(ledBeside);
  });

  test("a commander's Druid need is his beasts' own whatever his realm (R-351: no creed's waiver)", () => {
    const { b } = stage();
    const G = b.state();
    b.must(G.players[0], 'realm 0').alignment = 'Good';
    const theirs = b.must(G.players[1], 'realm 1');
    theirs.alignment = 'Druidic';
    // a Druid-0 commander of realm 1, of no creed of his own, leading Great Bears (a Creature: no waiver)
    const commander = b.hero({ player: 1, at: b.X });
    const bears = [{ type: 'Great Bears', race: 'Primal', quality: 'Average' }];
    const led = () => botEffForce(theInputAComputerRealmPlansFrom(G, 1), commander, bears, 1);
    const asADruidicRealms = led();
    theirs.alignment = 'Good';
    expect(led(), 'his realm Good: the Bears at the same shortfall as under a Druidic realm').toBe(asADruidicRealms);
  });

  test('a wanderer: his best skill where it sees him, his whole sheet beside a hero of its own (B-17bx)', () => {
    const { b } = stage();
    const far = b.hero({ player: null, at: b.X, skills: { spy: 5, melee: 2 } }); // in its land, no hero of its beside
    const beside = b.must(b.ring1[0], 'a province next to the middle');
    b.own(beside, 0);
    b.hero({ player: 0, at: beside });
    const near = b.hero({ player: null, at: beside, skills: { spy: 5, melee: 2 } });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const asSaved = (h: typeof far) =>
      b.must(
        G.characters.find((c) => c.id === h.id),
        'a saved hero',
      );
    expect(botKnownSkills(theInputAComputerRealmPlansFrom(G, 0), 0, far), 'seen: his fame').toEqual({ spy: 5 });
    expect(
      botKnownSkills(theInputAComputerRealmPlansFrom(G, 0), 0, near),
      'beside a hero of its own: the Charm card',
    ).toEqual({ spy: 5, melee: 2 });
    expect(
      botAssumedChar(theInputAComputerRealmPlansFrom(G, 0), asSaved(far)).skills,
      "the duel forecast's copy",
    ).toEqual({ spy: 5 });
    expect(botHireBias(theInputAComputerRealmPlansFrom(G, 0), asSaved(far)), 'his Melee 2, not shown: no fighter').toBe(
      0,
    );
  });

  test("a wanderer's best skill as his fame band tells it, read as the band's middle, never the level (B-17bx)", () => {
    const { b } = stage();
    const renowned = b.hero({ player: null, at: b.X, skills: { melee: 1 } }); // "renowned for" Melee: read as 2
    const legendary = b.hero({ player: null, at: b.X, skills: { spy: 4 } }); // "legendary for" Spy: read as 5
    const heroic = b.hero({ player: null, at: b.X, skills: { sage: 9 } }); // "has a heroic level of" Sage: read as 8
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    expect(
      botKnownSkills(theInputAComputerRealmPlansFrom(G, 0), 0, renowned),
      'renowned: the middle of 1 to 3',
    ).toEqual({ melee: 2 });
    expect(
      botKnownSkills(theInputAComputerRealmPlansFrom(G, 0), 0, legendary),
      'legendary: the middle of 4 to 6',
    ).toEqual({ spy: 5 });
    expect(botKnownSkills(theInputAComputerRealmPlansFrom(G, 0), 0, heroic), 'heroic: a level above its least').toEqual(
      { sage: 8 },
    );
  });

  test("the Broker reads each listed wanderer's best skill as his fame band tells it (B-17bx)", () => {
    const { b, me } = stage();
    me['alignment'] = 'Neutral';
    const king = b.hero({ player: 0, at: b.X, king: true });
    const beside = b.must(b.ring1[0], 'a province next to the middle');
    b.own(beside, 0);
    // both "legendary for" Spy, and of one wage (six skill points each): read alike, the first listed is taken
    const first = b.hero({ player: null, at: beside, skills: { spy: 4, melee: 2 } });
    b.hero({ player: null, at: beside, skills: { spy: 6 } });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const theLedger = { budget: 50, upkeep: 0, upkeepCap: 40, income: 0, warFooting: false, recruitedByProv: {} };
    const order = botSignaturePre(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === king.id),
        'the king',
      ),
      G.world.provinces[b.X.id],
      theLedger,
    );
    expect(order?.target, 'Spy 4 and Spy 6 read alike').toBe(`hire:${String(first.id)}`);
  });

  test('a hunter stalks a hero out of sight by the realm its note of him gives, not the realm he serves now (B-17cb)', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar, '0-2': THE_STATES_TWO_REALMS_STAND_IN.allied };
    b.own(b.X, 0);
    const me = b.must(b.G.players[0], 'realm 0');
    me['_encountered'] = [1, 2];
    const hunter = b.hero({ player: 0, at: b.X, skills: { melee: 6, archery: 6, march: 1 } });
    const there = b.must(b.ring2[0], 'a province two away');
    // seen there last turn serving realm 1, at war with it; he has since gone over to its ally, realm 2
    const quarry = b.hero({ player: 2, at: there, skills: { melee: 1 } });
    me['_botIntel'] = {
      generals: {},
      heroes: {
        [String(quarry.id)]: {
          turn: 11,
          provId: there.id,
          units: 0,
          name: quarry.name,
          player: 1,
          isKing: false,
          strength: 0,
          skillsKnown: false,
        },
      },
    };
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const target = botHuntTarget(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === hunter.id),
        'the hunter',
      ),
      6,
      null,
    );
    expect(target?.e.id, 'the quarry its note names, of a realm at war with it').toBe(quarry.id);

    // and by the crown the note gives: crowned since he was seen, he is still no king to it, so a hero may hunt him
    const crowned = b.must(
      G.characters.find((c) => c.id === quarry.id),
      'the quarry',
    );
    Object.assign(crowned, { player: 1, isKing: true });
    const again = botHuntTarget(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === hunter.id),
        'the hunter',
      ),
      6,
      null,
    );
    expect(again?.e.id, 'no king in its note').toBe(quarry.id);
  });

  test("a hero's duel stance weighs a general out of sight by the realm its note of him gives (B-17cb)", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar, '0-2': THE_STATES_TWO_REALMS_STAND_IN.allied };
    b.own(b.X, 0);
    const me = b.must(b.G.players[0], 'realm 0');
    me['_encountered'] = [1, 2];
    const duellist = b.hero({ player: 0, at: b.X, skills: { melee: 4, march: 1 } });
    const there = b.must(b.ring1[0], 'a province beside the middle');
    // a general seen there last turn leading realm 1's host, at war with it; he serves its ally, realm 2, now
    const twoAway = b.must(b.ring2[0], 'a province two away');
    // out of its sight: the land beside him beyond the board's rings neither held nor visited by the realm (its home,
    // held or visited there, would show him)
    for (const p of b.nbrs(twoAway).filter((p) => p !== b.X && !b.ring1.includes(p) && !b.ring2.includes(p))) {
      if (p.owner === 0) b.own(p, null);
      p['visitedBy'] = [];
    }
    const general = b.hero({ player: 2, at: twoAway, troops: 4 });
    me['_botIntel'] = {
      generals: {
        [String(general.id)]: {
          turn: 11,
          provId: there.id,
          units: 4,
          name: general.name,
          player: 1,
          isKing: false,
          strength: 20,
          skillsKnown: false,
        },
      },
      heroes: {},
    };
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const stance = botDuelStance(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === duellist.id),
        'the duellist',
      ),
      null,
    );
    expect(stance, 'with a general of a realm at war near').not.toBe('challenge');
  });

  test('the Broker: the wanderers its view lists for hire, by the best skill the list shows (B-17by)', () => {
    const { b, me } = stage();
    me['alignment'] = 'Neutral';
    const king = b.hero({ player: 0, at: b.X, king: true });
    const beside = b.must(b.ring1[0], 'a province next to the middle');
    b.own(beside, 0);
    const famed = b.hero({ player: null, at: beside, skills: { spy: 5 } }); // the list shows Spy 5
    b.hero({ player: null, at: beside, skills: { spy: 2, melee: 1, archery: 1, march: 2 } }); // six in all, Spy 2 shown
    const dark = b.must(
      b.G.world.provinces.find((p) => p.owner !== 0 && !b.nbrs(p).some((q) => q.owner === 0) && p !== b.X),
      'a province once visited, out of sight now',
    );
    dark['visitedBy'] = [0];
    me['_provMemory'] = { [String(dark.id)]: { turn: 4, terrain: 'plain', owner: null, tax: 1, armyTypes: [] } };
    b.hero({ player: null, at: dark, skills: { melee: 6, archery: 6 } }); // in the Broker's reach, on no list
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const theLedger = { budget: 50, upkeep: 0, upkeepCap: 40, income: 0, warFooting: false, recruitedByProv: {} };
    const order = botSignaturePre(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === king.id),
        'the king',
      ),
      G.world.provinces[b.X.id],
      theLedger,
    );
    expect(order?.target, 'the famed wanderer the list shows').toBe(`hire:${String(famed.id)}`);
  });
  test("an assault weighs a rival province's holder and garrison as its view shows them (R-043)", () => {
    const { b, me } = stage();
    me['_encountered'] = [1];
    const target = b.must(b.ring1[0], 'a province beside the middle');
    b.own(target, 1);
    b.hero({ player: 0, at: target });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const theTarget = b.must(G.world.provinces[target.id], 'the target');
    const asTheTurnBegan = botTargetDefence(theInputAComputerRealmPlansFrom(G, 0), theTarget);
    // since the last turn ended, realm 1 has raised a garrison there, which its view doesn't list yet
    theTarget.garrisonArmies = [{ type: 'Militia', quality: 'Average', race: 'Human', unitName: 'Militia #1' }];
    expect(botTargetDefence(theInputAComputerRealmPlansFrom(G, 0), theTarget), 'a garrison raised since').toBe(
      asTheTurnBegan,
    );
    // and one its holder has since left to beasts who guard it: still realm 1's in its view
    theTarget.garrisonArmies = [];
    Reflect.set(theTarget, 'owner', null);
    theTarget.neutralDefenders = [{ type: 'Militia', quality: 'Average', race: 'Human', unitName: 'Militia #2' }];
    expect(botTargetDefence(theInputAComputerRealmPlansFrom(G, 0), theTarget), 'a holder changed since').toBe(
      asTheTurnBegan,
    );
  });
  test("a hire reads the wanderer and his wage as the realm's Hire list shows them (R-043)", () => {
    const { b, me } = stage();
    me['alignment'] = 'Divine';
    const hero = b.hero({ player: 0, at: b.X });
    const wanderer = b.hero({ player: 0, at: b.X });
    wanderer.player = null;
    wanderer['alignment'] = 'Neutral';
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // since the last turn ended, the wanderer has turned to a creed that won't serve a Divine realm; its Hire list, as
    // the last turn ended, still offers him
    Reflect.set(
      b.must(
        G.characters.find((c) => c.id === wanderer.id),
        'the wanderer',
      ),
      'alignment',
      'Undead',
    );
    const ledger = { budget: 50, upkeep: 0 } as unknown as Parameters<typeof botHireOrder>[2];
    const order = botHireOrder(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === hero.id),
        'the hero',
      ),
      ledger,
    );
    expect(order?.target, 'the wanderer its Hire list offers').toBe(String(wanderer.id));
  });
  test('a rival host in sight threatens by the band its report shows, not by the companies he holds now (R-043)', () => {
    const { b, me } = stage();
    me['_encountered'] = [1];
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    const watcher = b.hero({ player: 0, at: b.X });
    const rival = b.hero({ player: 1, at: b.X, troops: 3 });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // since the last turn ended, the rival has left his companies elsewhere: its report still shows his host
    b.must(
      G.characters.find((c) => c.id === rival.id),
      'the rival',
    ).armies = [];
    const input = theInputAComputerRealmPlansFrom(G, 0);
    expect(
      [
        botUnderAttack(input),
        botNearbyThreat(
          input,
          b.must(
            G.characters.find((c) => c.id === watcher.id),
            'the watcher',
          ),
        ),
      ],
      'under attack, and a threat near',
    ).toEqual([true, true]);
  });
  /** Realm 0 at war with realm 1, whose hero leads three companies in realm 0's home in the middle, as the last turn
   *  ended, beside realm 0's hero `skills` names; since, he has left them elsewhere, which its report doesn't show yet. */
  const aRivalHostAtHomeThatHasSinceLeftItsCompanies = (skills: Record<string, number>) => {
    const { b, me } = stage();
    me['_encountered'] = [1];
    me['homeProvinceId'] = b.X.id;
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    const mine = b.hero({ player: 0, at: b.X, skills });
    const rival = b.hero({ player: 1, at: b.X, troops: 3 });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const now = (h: { readonly id: number }) =>
      b.must(
        G.characters.find((c) => c.id === h.id),
        'a hero',
      );
    return { theRival: now(rival), hisOwn: now(mine), input: () => theInputAComputerRealmPlansFrom(G, 0) };
  };
  test('a threat to its home: a rival host as its report shows it (R-043)', () => {
    const { theRival, input } = aRivalHostAtHomeThatHasSinceLeftItsCompanies({ melee: 2 });
    theRival.armies = [];
    expect(botHomeThreat(input())?.provId, 'his host still at its home').toBe(theRival.location);
  });
  test("a thief's mark: a rival hero's host as its report shows it, not as he holds it now (R-043)", () => {
    const { theRival, hisOwn, input } = aRivalHostAtHomeThatHasSinceLeftItsCompanies({ thief: 5, march: 1 });
    const before = botStealTarget(input(), hisOwn, 3);
    theRival.armies = [];
    const after = botStealTarget(input(), hisOwn, 3);
    expect([after?.kind, after?.sc], 'the mark weighed as leading his host').toEqual([before?.kind, before?.sc]);
  });
  test("a duel's stance: a rival general's host as its report shows it (R-043)", () => {
    const { theRival, hisOwn, input } = aRivalHostAtHomeThatHasSinceLeftItsCompanies({ melee: 4, march: 1 });
    theRival.armies = [];
    expect(botDuelStance(input(), hisOwn, null), 'with a general of a realm at war near').not.toBe('challenge');
  });
  /** Realm 0 (Divine) holds the middle, which raises no levies, and the province beside it, where a wanderer stands
   *  whom its report, as the last turn ended, offers at a wage; since, he has turned Undead. The orders of its hero in
   *  the middle, who leads `troops` companies. */
  const theOrdersOfASeekerOfAWanderer = (troops: number, andTheWorld?: (b: ReturnType<typeof stage>['b']) => void) => {
    const { b, me } = stage();
    andTheWorld?.(b);
    me['alignment'] = 'Divine';
    me['gold'] = 50;
    // no levies in the middle, whatever the seed gave it: where it has some, he raises companies there and stays
    b.X['armyTypes'] = [];
    const beside = b.must(b.ring1[0], 'a province beside the middle');
    b.own(beside, 0);
    const seeker = b.hero({ player: 0, at: b.X, skills: { melee: 1, march: 1 }, troops });
    const wanderer = b.hero({ player: 0, at: beside });
    wanderer.player = null;
    wanderer['alignment'] = 'Neutral';
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // since the last turn ended, the wanderer has turned to a creed that won't serve a Divine realm: its report, as the
    // last turn ended, still names his wage
    Reflect.set(
      b.must(
        G.characters.find((c) => c.id === wanderer.id),
        'the wanderer',
      ),
      'alignment',
      'Undead',
    );
    G.turnOrders = {};
    runBotMovement(theInputsOfTheComputerRealms(G, new Set([0])), {});
    const hisOrders: readonly unknown[] = G.turnOrders[String(seeker.id)] ?? [];
    return { orders: JSON.stringify(hisOrders), hire: `"target":"${String(wanderer.id)}"` };
  };
  test('an unarmed hero seeks a wanderer it sees at the wage its report names (R-043)', () => {
    const { orders, hire } = theOrdersOfASeekerOfAWanderer(0);
    expect(orders, 'he sets out to hire him').toContain(hire);
  });
  test('the hygiene keeps a hire on a wanderer as its report shows him, though he has since fallen (R-043)', () => {
    const { b, me } = stage();
    me['alignment'] = 'Neutral';
    me['gold'] = 50;
    const hirer = b.hero({ player: 0, at: b.X });
    const wanderer = b.hero({ player: 0, at: b.X });
    wanderer.player = null;
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // since the last turn ended, the wanderer has fallen: its report still shows him for hire
    Reflect.set(
      b.must(
        G.characters.find((c) => c.id === wanderer.id),
        'the wanderer',
      ),
      'alive',
      false,
    );
    const hold = { action: 'defend', target: '', extra: '', desc: 'Hold' };
    const thePlans: unknown = {
      [String(hirer.id)]: [
        { action: 'hire', target: String(wanderer.id), extra: '', desc: 'Hire' },
        hold,
        hold,
        hold,
        hold,
      ],
    };
    // a staged plan holds only the fields the hygiene reads
    G.turnOrders = thePlans as GameState['turnOrders'];
    runBotOrderHygiene(theInputsOfTheComputerRealms(G, new Set([0])));
    const theHirersPlan: unknown = G.turnOrders[String(hirer.id)];
    expect(JSON.stringify(theHirersPlan), 'the hire kept').toContain('"action":"hire"');
  });
  test("a mage charms a wanderer it sees leading no companies, as its report's band shows him (R-043)", () => {
    const { b } = stage();
    const mage = b.hero({ player: 0, at: b.X, skills: { psychic: 2, march: 1 } });
    const wanderer = b.hero({ player: 0, at: b.X });
    wanderer.player = null;
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // since the last turn ended, the wanderer has raised a company: its report still shows him leading none
    b.must(
      G.characters.find((c) => c.id === wanderer.id),
      'the wanderer',
    ).armies = [{ type: 'Militia', quality: 'Average', race: 'Human', unitName: 'Militia #3' }];
    const orders = botMageOrders(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === mage.id),
        'the mage',
      ),
      [],
    );
    expect(JSON.stringify(orders ?? null), 'the Charm cast on him').toContain(`"extra":"${String(wanderer.id)}"`);
  });
  test('a mage charms a wanderer whom its report shows as any wanderer, though the world now marks him just defeated (R-043)', () => {
    const { b } = stage();
    const mage = b.hero({ player: 0, at: b.X, skills: { psychic: 2, march: 1 } });
    const wanderer = b.hero({ player: 0, at: b.X });
    wanderer.player = null;
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // the world as it stands marks him just defeated; its report, built on the world as the last turn ended (whose
    // end clears every such mark), shows no mark
    b.must(
      G.characters.find((c) => c.id === wanderer.id),
      'the wanderer',
    )._justDefeated = true;
    const orders = botMageOrders(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === mage.id),
        'the mage',
      ),
      [],
    );
    expect(JSON.stringify(orders ?? null), 'the Charm cast on him').toContain(`"extra":"${String(wanderer.id)}"`);
  });
  test('a host with nothing to attack walks to a wanderer it sees at the wage its report names (R-043)', () => {
    const { orders, hire } = theOrdersOfASeekerOfAWanderer(2, (b) => {
      // every province its own and no lair: nothing to attack
      b.G.world.provinces.forEach((p) => {
        if (p.terrain !== 'sea') b.own(p, 0);
        p['features'] = [];
      });
    });
    expect(orders, 'he rides out to hire him').toContain(hire);
  });
  test("a hunter's duel copy of a rival hero: his realm's creed as its card shows, none never met, no race (R-243)", () => {
    const { b, me } = stage();
    me['_encountered'] = [2];
    b.must(b.G.players[2], 'realm 2')['alignment'] = 'Good';
    // two Orcs of a personal creed of their own: one of a realm it has met, one of a realm it never met
    const ofAMetRealm = b.hero({ player: 2, at: b.X });
    const ofAnUnmetRealm = b.hero({ player: 1, at: b.X });
    for (const h of [ofAMetRealm, ofAnUnmetRealm]) {
      h['race'] = 'Orc';
      h['alignment'] = 'Evil';
    }
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const theCopyOf = (h: typeof ofAMetRealm) => {
      const copy = botAssumedChar(
        theInputAComputerRealmPlansFrom(G, 0),
        b.must(
          G.characters.find((c) => c.id === h.id),
          'a saved hero',
        ),
      );
      return [copy.race, copy.alignment];
    };
    expect(
      [theCopyOf(ofAMetRealm), theCopyOf(ofAnUnmetRealm)],
      "his realm's creed as its card shows (none for a realm never met), and no race, as no report shows one",
    ).toEqual([
      ['', 'Good'],
      ['', ''],
    ]);
  });
  test("a hunter's duel copy of a rival hero carries no race even where its record of the heroes it has met names his (R-243)", () => {
    const { b, me } = stage();
    me['_encountered'] = [2];
    b.must(b.G.players[2], 'realm 2')['alignment'] = 'Good';
    const theRival = b.hero({ player: 2, at: b.X });
    theRival['race'] = 'Orc';
    // its record of the heroes it has met names his race: R-243 still gives the copy his realm's race as its report
    // shows it, which it shows of no realm but its own
    me['seenCharIntel'] = {
      [String(theRival.id)]: {
        id: theRival.id,
        name: theRival.name,
        isKing: false,
        race: 'Orc',
        alignment: 'Evil',
        player: 2,
        isWandering: false,
        lastSeenTurn: 9,
        lastLocId: b.X.id,
        lastLocName: b.X.name,
      },
    };
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const copy = botAssumedChar(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === theRival.id),
        'the rival',
      ),
    );
    expect(copy.race, 'no race: his realm shows none').toBe('');
  });
});
