// A hero's companions are the other living heroes of his realm and of its allies in his province (B-09c1 item 1;
// R-268): Fellowship of the Table's four parts (a battle's Tactical, a duel's rescue, a lair's Melee, a Rest's heal)
// each ask the one helper who stands beside a Good hero. A companion serves his realm or a realm allied to it, stands in
// his province and lives; the hero is never his own companion; a hero of a realm at peace or at war with his, a
// wandering hero of no realm, a fallen hero, a hero held captive (Ransom) and a hero elsewhere are none; a captive has
// none himself. Read on plain values (the heroes and the
// relations, as the turn, the report and the bots each hold them) and through the turn's context, on staged made-up
// heroes.
// Level 1 (unit): the functions called on staged values. Not lower: a static test can't run the helper. Not higher: a
// turn adds nothing the helper reads (each part's own test, items 2 to 5, runs it inside its stage).
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { theCompanionsOfAHero } from '../../src/engine/rules-on-plain-values/a-heros-companions-the-other-living-heroes-of-his-realm-and-its-allies-in-his-province.ts';
import { theCompanionsOfAHeroAsTheTurnStands } from '../../src/engine/realms/relations-and-captures.ts';

/** A made-up hero: his id, his realm (null: a wanderer), his province, and whether he lives. */
const aHero = (id: number, name: string, player: number | null, location: number, alive = true) => ({
  id,
  name,
  player,
  location,
  alive,
});

// Realm 0 is the hero's; realm 1 is allied to it, realm 2 at peace, realm 3 at war. Province 5 is his.
const SIR_ALDRIC = aHero(1, 'Sir Aldric Fenwood', 0, 5);
const DAME_ELIN = aHero(2, 'Dame Elin Ashby', 0, 5);
const LADY_WREN = aHero(3, 'Lady Wren of Harrowmere', 1, 5);
const LORD_BRAM = aHero(4, 'Lord Bram Coldwater', 2, 5);
const THE_RAIDER = aHero(5, 'Garrick the Red', 3, 5);
const THE_WANDERER = aHero(6, 'Old Tamsin', null, 5);
const SIR_OSWIN_FALLEN = aHero(7, 'Sir Oswin Pell', 0, 5, false);
const SIR_HUGH_AWAY = aHero(8, 'Sir Hugh Marley', 0, 9);
const LADY_MAEVE_AWAY = aHero(9, 'Lady Maeve Thorne', 1, 9);
const RELATIONS = { '0-1': 'allied', '0-2': 'neutral', '0-3': 'enemy' };
const EVERYONE = [
  SIR_ALDRIC,
  DAME_ELIN,
  LADY_WREN,
  LORD_BRAM,
  THE_RAIDER,
  THE_WANDERER,
  SIR_OSWIN_FALLEN,
  SIR_HUGH_AWAY,
  LADY_MAEVE_AWAY,
];
const names = (heroes: readonly { readonly name: string }[]) => heroes.map((h) => h.name);

describe('theCompanionsOfAHero: who stands beside a hero (R-268)', () => {
  test('the living heroes of his realm and of its allies in his province, in the order the heroes stand', () => {
    expect(names(theCompanionsOfAHero(SIR_ALDRIC, EVERYONE, RELATIONS))).toEqual([
      'Dame Elin Ashby',
      'Lady Wren of Harrowmere',
    ]);
  });
  test.for([
    ['himself', SIR_ALDRIC],
    ['a hero of a realm at peace with his', LORD_BRAM],
    ['a hero of a realm at war with his', THE_RAIDER],
    ['a wandering hero of no realm', THE_WANDERER],
    ['a fallen hero of his realm', SIR_OSWIN_FALLEN],
    ['a hero of his realm in another province', SIR_HUGH_AWAY],
    ['a hero of an allied realm in another province', LADY_MAEVE_AWAY],
  ] as const)('%s is no companion', ([, theOther]) => {
    expect(theCompanionsOfAHero(SIR_ALDRIC, EVERYONE, RELATIONS)).not.toContain(theOther);
  });
  test('a realm with no entry in the relations stands neutral: its hero is no companion', () => {
    expect(theCompanionsOfAHero(SIR_ALDRIC, [SIR_ALDRIC, LORD_BRAM], {})).toEqual([]);
  });
  test('an alliance counts either way round: the allied hero has the hero of the first realm beside him', () => {
    expect(names(theCompanionsOfAHero(LADY_WREN, EVERYONE, RELATIONS))).toEqual([
      'Sir Aldric Fenwood',
      'Dame Elin Ashby',
    ]);
  });
  test('a copy of the hero (a fight holds one) is still himself, by his id', () => {
    expect(names(theCompanionsOfAHero({ ...SIR_ALDRIC }, EVERYONE, RELATIONS))).toEqual([
      'Dame Elin Ashby',
      'Lady Wren of Harrowmere',
    ]);
  });
  test('a hero struck down still has his companions: his own life is not asked', () => {
    expect(names(theCompanionsOfAHero({ ...SIR_ALDRIC, alive: false }, EVERYONE, RELATIONS))).toEqual([
      'Dame Elin Ashby',
      'Lady Wren of Harrowmere',
    ]);
  });
  test.for([
    ['a wandering hero of no realm', THE_WANDERER],
    ['a hero standing nowhere', { ...SIR_ALDRIC, location: null }],
    ['no hero', null],
  ] as const)('%s has none', ([, theHero]) => {
    expect(theCompanionsOfAHero(theHero, EVERYONE, RELATIONS)).toEqual([]);
  });
  test('a hero held captive (Ransom, B-09l review) is no one’s companion, and has none himself', () => {
    const held = { ...DAME_ELIN, captive: { realm: 3, captor: 5, turn: 4 } };
    expect(names(theCompanionsOfAHero(SIR_ALDRIC, [SIR_ALDRIC, held, LADY_WREN], RELATIONS))).toEqual([
      'Lady Wren of Harrowmere',
    ]);
    expect(theCompanionsOfAHero(held, EVERYONE, RELATIONS)).toEqual([]);
  });
  test('no heroes and no relations: none', () => {
    expect(theCompanionsOfAHero(SIR_ALDRIC, null, null)).toEqual([]);
    expect(names(theCompanionsOfAHero(SIR_ALDRIC, [SIR_ALDRIC, DAME_ELIN, LADY_WREN], null))).toEqual([
      'Dame Elin Ashby',
    ]);
  });
});

describe('theCompanionsOfAHeroAsTheTurnStands: the same, on the turn’s heroes and relations', () => {
  test('reads G.characters and G.relations', () => {
    const turnContext = { G: { characters: EVERYONE, relations: RELATIONS } };
    expect(names(theCompanionsOfAHeroAsTheTurnStands(turnContext, SIR_ALDRIC))).toEqual([
      'Dame Elin Ashby',
      'Lady Wren of Harrowmere',
    ]);
  });
});
