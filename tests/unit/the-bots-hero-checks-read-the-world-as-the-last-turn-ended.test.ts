// The bots' checks of a hero and of a realm read the realm's view of the world as the last turn ended where it answers
// as they do (B-17bj, R-043): whether it has word that a hero fell, and how it stands with a realm it has met (its
// diplomacy card), come from the copy of the world the turn kept as it loaded the save. Three reads stay on the world
// as it stands, each pinned here: which rival heroes it sees (its view sees otherwise: KD-623, B-17cd, KD-624), the
// skills its spies told it (the roll lines ask that rule mid-turn: B-17bw), and how it stands with a realm it hasn't
// met (its card shows no relation: KD-626).
// Each case keeps the world, then changes the world as it stands, and asks the checks: an answer from the changed world
// is a check still reading it.
// Level 1 (unit): the checks called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts), with the world kept as the turn keeps it. Not lower:
// the checks read a whole world and the realm's view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import {
  botKnownSkills,
  botRelationRaw,
  botSeesChar,
  botVisibleCharsIn,
  theBotsKeepTheRelationsAsTheTurnBegan,
  theRealmHasWordThatTheHeroFell,
} from '../../src/engine/bots/intel.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';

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
  test('a rival hero: seen as the world stands (KD-623, B-17cd, KD-624), and handed back whole', () => {
    const { b, farOff } = stage();
    const stays = b.hero({ player: 1, at: b.X, troops: 3 });
    const leaves = b.hero({ player: 1, at: b.X });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: one hero walks out of its sight, another walks into its land
    leaves.location = farOff.id;
    const arrives = b.hero({ player: 1, at: b.X });
    const live = (id: number) => G.characters.find((c) => c.id === id);
    expect(botSeesChar(G, 0, live(leaves.id)), 'the hero who has left its sight').toBe(false);
    expect(botSeesChar(G, 0, live(arrives.id)), 'the hero who has come into its land').toBe(true);
    const inItsLand = botVisibleCharsIn(G, 0, G.world.provinces[b.X.id]);
    expect(
      inItsLand.map((c) => c.id),
      'the heroes standing in its land that it sees',
    ).toEqual([stays.id, arrives.id]);
    expect(inItsLand[0], "the world's own record").toBe(live(stays.id));
    expect(inItsLand[0]?.armies.length, 'his companies, still whole').toBe(3);
  });

  test('a hero of its own is always seen; a fallen hero never', () => {
    const { b, farOff } = stage();
    const mine = b.hero({ player: 0, at: farOff });
    const rival = b.hero({ player: 1, at: b.X });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const live = (id: number) => G.characters.find((c) => c.id === id);
    expect(botSeesChar(G, 0, live(mine.id)), 'its own hero').toBe(true);
    rival.alive = false;
    expect(botSeesChar(G, 0, live(rival.id)), 'a rival who has since fallen').toBe(false);
  });

  test('the skills its spies told it: as the world stands, which the roll lines ask too (B-17bw)', () => {
    const { b, me } = stage();
    const spied = b.hero({ player: 1, at: b.X });
    const later = b.hero({ player: 2, at: b.X });
    me['_spiedHeroSkills'] = { [String(spied.id)]: { turn: 9, skills: { melee: 5 } } };
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: the first report gone, a report on the second hero arrived
    me['_spiedHeroSkills'] = { [String(later.id)]: { turn: 10, skills: { melee: 4 } } };
    expect(botKnownSkills(G, 0, spied), 'the report since gone').toBeNull();
    expect(botKnownSkills(G, 0, later), 'the report just arrived').toEqual({ melee: 4 });
  });

  test('word that a hero fell: on its own list of the dead in the view, his grave in the view', () => {
    const { b, farOff, me } = stage();
    const graveyard = [aGrave(7101, 1, farOff.id), aGrave(7102, 0, b.X.id)];
    b.G['heroGraveyard'] = graveyard;
    me['knownDeadHeroIds'] = [7101, 7104]; // 7104 rose again: on its list, but his grave is gone
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: word of another death arrived, and the first left its list
    graveyard.push(aGrave(7103, 1, farOff.id));
    me['knownDeadHeroIds'] = [7103];
    expect(theRealmHasWordThatTheHeroFell(G, 0, 7101), 'the hero on its list').toBe(true);
    expect(theRealmHasWordThatTheHeroFell(G, 0, 7103), 'the hero its view has no word of').toBe(false);
    expect(theRealmHasWordThatTheHeroFell(G, 0, 7104), 'the hero back from the dead').toBe(false);
    expect(
      theRealmHasWordThatTheHeroFell(G, 0, 7102),
      'its own fallen hero, whose grave its view lists but who is not on its list',
    ).toBe(false);
  });

  test('how it stands with a realm: a met realm as its card shows, an unmet one as the turn began (KD-626)', () => {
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
    expect(botRelationRaw(G, 0, 1), 'the met realm, as its card shows').toBe(atWar);
    expect(botRelationRaw(G, 0, 2), 'the realm it never met, as the turn began').toBe(atWar);
    expect(botRelationRaw(G, 0, 3), 'a realm with no entry').toBe(neutral);
  });
});
