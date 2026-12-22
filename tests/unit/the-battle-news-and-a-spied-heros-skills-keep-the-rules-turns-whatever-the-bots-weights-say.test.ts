// The world's battle news and a spied hero's skills keep the rule's turns, whatever the bots' weights say (#956).
// Two rules read the bots' weights file: how long the world keeps the news of a battle between two realms
// (noteRealmBattle cuts the saved `_battleNews` list), and how long a realm's spies' figure for a rival hero's skills
// stays known (botKnownSkills, which skillsKnownTo asks for what a roll line shows any realm, a human's too: R-064's
// "spied within eight turns"). A tuned weights file, or one a seat plays, would have changed both for every realm.
// Here the weights module is a stand-in whose two numbers are changed (the news kept 1 turn, the figure 1 turn): the
// news of a battle 4 turns old is still kept and one 5 turns old is cut, and the bots' war bar counts a battle lost 4
// turns ago in its record and not one lost 5 turns ago; a hero spied 8 turns ago is still known to the spying realm
// and one spied 9 turns ago is not. Each rule reads its own number (4 and 8, as before), and the bots read the rule.
//
// A rival's lost battle counts as an opportunity to a realm only if the realm fought in it (B-17cc): a field it sees now
// is no news of a battle it didn't fight.
//
// Level 1 (unit): the two rules called directly on small synthetic states, the weights module a vi.mock stand-in (the
// battle news's number was read when the war's module loaded, so only a stand-in made before it loads can change it).
// Not lower: a static test can't call the rules, and the question is what they answer.
import '../lib/the-whole-engine.ts';
import { describe, expect, test, vi } from 'vitest';
import type * as TheWeightsModule from '../../src/engine/bots/the-weights-of-the-bots-first-version-what-a-unit-of-each-kind-of-result-is-worth.ts';
import { botWarAssess } from '../../src/engine/bots/war.ts';
import { noteRealmBattle } from '../../src/engine/world/the-news-the-world-keeps-of-each-battle-between-two-realms.ts';
import { creditBattle } from '../../src/engine/titles/title-holders-and-battle-merit.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';
import { skillsKnownTo } from '../../src/engine/heroes/effective-skills-and-hidden-heroes.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

// The weights' two numbers as a tuned file might set them: 1 turn each, where the rules say 4 and 8.
const theChangedTurns = vi.hoisted(() => 1);
vi.mock(
  '../../src/engine/bots/the-weights-of-the-bots-first-version-what-a-unit-of-each-kind-of-result-is-worth.ts',
  async (importOriginal) => {
    const theModule = await importOriginal<typeof TheWeightsModule>();
    const theWeights = theModule.THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION;
    const theChangedWeights = {
      ...theWeights,
      war: { ...theWeights.war, theTurnsTheNewsOfABattleIsKept: theChangedTurns },
      rivalsSkills: {
        ...theWeights.rivalsSkills,
        theMostTurnsAgoAFigureForARivalsHeroSkillsStaysInUse: theChangedTurns,
      },
    };
    return {
      ...theModule,
      THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION: theChangedWeights,
      theWeightsOfThisKindABotOfThisAlignmentReads: (
        kind: Parameters<typeof theModule.theWeightsOfThisKindABotOfThisAlignmentReads>[0],
        alignment: string | null | undefined,
      ) =>
        kind === 'rivalsSkills'
          ? theChangedWeights.rivalsSkills
          : theModule.theWeightsOfThisKindABotOfThisAlignmentReads(kind, alignment),
    };
  },
);

/** A state of nothing but a turn, the realms and the world's battle news, as the two rules read it. */
function aStateOn(turn: number, extra: Record<string, unknown>): GameState {
  const theState: unknown = { turn, players: [], ...extra };
  // (the two rules read only these fields)
  return theState as GameState;
}

describe('the world keeps the news of a battle between two realms the rule’s 4 turns', () => {
  test('a battle 4 turns old is kept and one 5 turns old is cut, when the next battle is noted', () => {
    const G = aStateOn(10, {
      _battleNews: [
        { t: 5, p: 1, a: 0, d: 1, w: 1, al: 0, dl: 0 },
        { t: 6, p: 2, a: 1, d: 0, w: 0, al: 0, dl: 0 },
      ],
    });
    noteRealmBattle(G, 3, 0, 1, true, 2, 3);
    const theNews: unknown = Reflect.get(G, '_battleNews');
    expect(theNews).toEqual([
      { t: 6, p: 2, a: 1, d: 0, w: 0, al: 0, dl: 0 },
      { t: 10, p: 3, a: 0, d: 1, w: 1, al: 2, dl: 3 },
    ]);
  });
  test('each realm that fought a battle keeps it among the battles it fought, the same 4 turns (R-242)', () => {
    const G = aStateOn(10, {
      players: [
        { name: '', _botBattlesItFought: [{ t: 5, p: 1, a: 0, d: 2, w: 1, al: 0, dl: 0 }] },
        { name: '', _botBattlesItFought: [{ t: 6, p: 2, a: 2, d: 1, w: 0, al: 0, dl: 0 }] },
        { name: '' },
      ],
    });
    noteRealmBattle(G, 3, 0, 1, true, 2, 3);
    const theBattle = { t: 10, p: 3, a: 0, d: 1, w: 1, al: 2, dl: 3 };
    expect(
      G.players.map((realm) => realm._botBattlesItFought),
      'the attacker and the defender keep it; a realm not in it does not',
    ).toEqual([[theBattle], [{ t: 6, p: 2, a: 2, d: 1, w: 0, al: 0, dl: 0 }, theBattle], undefined]);
  });
});

describe('the bots weigh their record against a rival over the same 4 turns', () => {
  test('a battle lost 4 turns ago counts in the record and one lost 5 turns ago does not', () => {
    // a world of the few fields botWarAssess reads: two realms, the first's king in its one province
    const G = aStateOn(10, {
      players: [
        { alignment: 'Neutral', name: '' },
        { alignment: 'Neutral', name: '' },
      ],
      characters: [{ id: 1, alive: true, isKing: true, player: 0, temper: 'Cautious', location: 0, armies: [] }],
      world: { cols: 2, rows: 1, provinces: [{ id: 0, row: 0, col: 0, owner: 0, terrain: 'plains', name: 'Ashford' }] },
    });
    // two battles realm 0 lost attacking realm 1, five and four turns ago, noted as the turns they were fought in ended
    for (const t of [5, 6]) {
      G.turn = t;
      noteRealmBattle(G, 0, 0, 1, false, 0, 0);
    }
    G.turn = 10;
    const theAssessment = botWarAssess(theInputAComputerRealmPlansFrom(G, 0), 1, null);
    expect({ wins: theAssessment.wins, losses: theAssessment.losses }).toEqual({ wins: 0, losses: 1 });
  });
  test('the record is read from the battles the realm keeps it fought, not from the world (R-242)', () => {
    const G = aStateOn(10, {
      players: [
        { alignment: 'Neutral', name: '', _botBattlesItFought: [{ t: 8, p: 0, a: 0, d: 1, w: 0, al: 0, dl: 0 }] },
        { alignment: 'Neutral', name: '' },
      ],
      characters: [{ id: 1, alive: true, isKing: true, player: 0, temper: 'Cautious', location: 0, armies: [] }],
      world: { cols: 2, rows: 1, provinces: [{ id: 0, row: 0, col: 0, owner: 0, terrain: 'plains', name: 'Ashford' }] },
      _battleNews: [{ t: 9, p: 0, a: 1, d: 0, w: 0, al: 0, dl: 0 }],
    });
    const theAssessment = botWarAssess(theInputAComputerRealmPlansFrom(G, 0), 1, null);
    expect({ wins: theAssessment.wins, losses: theAssessment.losses }).toEqual({ wins: 0, losses: 1 });
  });
});

describe('a rival’s lost battle is news to a realm only if it fought in it (B-17cc, R-043)', () => {
  /** Realm 1 lost a battle last turn, attacking realm `defender`, in Ashford, realm 0's own province, where its king
   *  stands: the field is in realm 0's sight now. */
  const aBattleRealm1LostIn0sSight = (defender: number) => {
    const G = aStateOn(9, {
      players: [
        { alignment: 'Neutral', name: '' },
        { alignment: 'Neutral', name: '' },
        { alignment: 'Neutral', name: '' },
      ],
      characters: [{ id: 1, alive: true, isKing: true, player: 0, temper: 'Cautious', location: 0, armies: [] }],
      world: { cols: 2, rows: 1, provinces: [{ id: 0, row: 0, col: 0, owner: 0, terrain: 'plains', name: 'Ashford' }] },
    });
    noteRealmBattle(G, 0, 1, defender, false, 0, 0);
    G.turn = 10;
    return G;
  };
  test('a battle realm 1 lost to realm 2 on a field realm 0 sees now is no opportunity to realm 0', () => {
    expect(
      botWarAssess(theInputAComputerRealmPlansFrom(aBattleRealm1LostIn0sSight(2), 0), 1, null).opp,
      'its report never told it',
    ).not.toContain('lost a battle');
  });
  test('the same battle lost to realm 0 itself is its opportunity', () => {
    expect(botWarAssess(theInputAComputerRealmPlansFrom(aBattleRealm1LostIn0sSight(0), 0), 1, null).opp).toContain(
      'lost a battle',
    );
  });
});

describe('the battle news names as defender only a realm whose report tells the battle', () => {
  /** Realm 0's hero Varn wins a battle in Brae Hills, realm 1's province, against defender (none: its garrison). */
  const aBattleInBraeHills = (defender: { id: number; player: number | null } | null) => {
    const G = aStateOn(10, {
      players: [
        { alignment: 'Neutral', name: '' },
        { alignment: 'Neutral', name: '' },
      ],
    });
    const varn = { id: 1, name: 'Varn', player: 0, alive: true, armies: [] };
    const braeHills = { id: 4, name: 'Brae Hills', owner: 1, terrain: 'hills' };
    const theDefender = defender && { ...defender, name: 'Lady Wren', alive: true, armies: [] };
    const turnContext: unknown = { G };
    creditBattle(
      turnContext as TurnContext,
      varn as unknown as Parameters<typeof creditBattle>[1],
      theDefender as unknown as Parameters<typeof creditBattle>[2],
      { won: true, atkLost: 0, defLost: 2 },
      braeHills as unknown as Parameters<typeof creditBattle>[4],
    );
    return {
      news: Reflect.get(G, '_battleNews') as unknown,
      theHolder: G.players[1]?._botBattlesItFought,
    };
  };
  test('a wandering hero beaten on a realm’s province: no realm is named, and the holder keeps no battle it never read of', () => {
    expect(aBattleInBraeHills({ id: 2, player: null })).toEqual({ news: undefined, theHolder: undefined });
  });
  test('the realm’s own garrison beaten there: the holder is named, and keeps the battle', () => {
    const theBattle = { t: 10, p: 4, a: 0, d: 1, w: 1, al: 0, dl: 2 };
    expect(aBattleInBraeHills(null)).toEqual({ news: [theBattle], theHolder: [theBattle] });
  });
  test('a hero of the holder beaten there: the holder is named', () => {
    expect(aBattleInBraeHills({ id: 2, player: 1 }).theHolder).toEqual([
      { t: 10, p: 4, a: 0, d: 1, w: 1, al: 0, dl: 2 },
    ]);
  });
});

describe('a spied rival hero’s skills stay known to the spying realm the rule’s 8 turns', () => {
  const theRivalsHero = { id: 7, player: 1, skills: { spy: 3 } };
  const theSpyingRealmAfter = (turnsAgo: number) =>
    aStateOn(20, {
      players: [
        { alignment: 'Good', _spiedHeroSkills: { '7': { turn: 20 - turnsAgo, skills: { spy: 3 } } } },
        { alignment: 'Evil' },
      ],
    });
  test('a hero spied 8 turns ago is known to the realm that spied him', () => {
    expect(skillsKnownTo({ G: theSpyingRealmAfter(8) }, 0, theRivalsHero)).toBe(true);
  });
  test('a hero spied 9 turns ago is no longer known to it', () => {
    expect(skillsKnownTo({ G: theSpyingRealmAfter(9) }, 0, theRivalsHero)).toBe(false);
  });
});
