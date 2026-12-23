// Each line records what each name in it is and whose (R-251). The words pass reads, from a line's
// own fact, every name its words write: a company's name and type, in the realm leading it (its owner's side); a
// fighter as a guardian or a hero; a field named for a province, a realm, a lair or an item as that; any other name as
// the hero the world knows by it. A name the fact doesn't hold (a guardian "Kraken" inside a company's type "Eldritch
// Kraken", a sea "Kraken Deep") is never recorded, and where each name stands in the words is found longest first,
// a name inside another never placed again ("Ashen" inside "Ashen Reach").
// Level 1 (unit): theNamesALineRecords and whereEachNameStandsInTheWords are pure, on a fact, its words (written by
// theWordsOf, the words pass's own) and a made-up world's who-is-who; no lower level exists, and nothing else of the
// turn is needed.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import {
  theNamesALineRecords,
  type WhoIsWhoInTheWorld,
} from '../../src/views/prose/the-names-a-line-records-and-where-each-stands-in-its-words.ts';
import {
  whereEachNameStandsInTheWords,
  type ANameALineRecords,
  type WhoseANameIs,
} from '../../src/engine/rules-on-plain-values/a-name-a-line-records-and-where-it-stands-in-its-words.ts';
import { theWordsOf } from '../../src/views/prose/the-words-of-each-line.ts';
import type { AUnitAsALineNamesIt } from '../../src/engine/battle/the-facts-a-battles-lines-record.ts';
import type { LineFact } from '../../src/engine/turn/events-and-their-audiences.ts';

// A made-up world: Fernholt (realm 0) led by Brenna, Ostmark (realm 1) led by Corin; an Acid Wyvern's lair, the Kraken's
// and a Sphinx's lair, all in provinces with beasts' names.
const heroes: Record<string, WhoseANameIs> = { Brenna: 0, Corin: 1, Ulric: 'a chieftain' };
const realms: Record<string, number> = { Fernholt: 0, Ostmark: 1 };
const provinces: Record<string, WhoseANameIs | undefined> = { 'Kraken Deep': undefined, 'Wyvern Fells': 1 };
const guardians: Record<string, string> = {
  'Acid Wyvern': 'Wyvern Fells',
  Kraken: 'Kraken Deep',
  'Kraken Spawn': 'Kraken Deep',
};
const lairs: Record<string, string> = { 'Sunken Sphinx Court': 'Kraken Deep' };
const who: WhoIsWhoInTheWorld = {
  heroNamed: (n) => {
    const whose = heroes[n];
    return whose !== undefined ? { whose } : undefined;
  },
  realmNamed: (n) => realms[n],
  provinceNamed: (n) =>
    n in provinces ? { ...(provinces[n] !== undefined ? { whose: provinces[n] } : {}) } : undefined,
  whoseIsTheProvince: () => undefined,
  guardianNamed: (n) => (guardians[n] !== undefined ? { in: guardians[n] } : undefined),
  lairNamed: (n) => (lairs[n] !== undefined ? { in: lairs[n] } : undefined),
  companyNamed: (n) => (n === 'the Kraken Fleet' ? { whose: 1 } : undefined),
};

const aCompany = (heroName: string, type: string, unitName = type): AUnitAsALineNamesIt => ({
  kind: 'a unit named without its quality',
  owner: { heroName, leaderless: false },
  unitName,
  type,
  quality: 'Average',
});
const named = (fact: LineFact) => {
  const words = theWordsOf(fact);
  return { words, names: theNamesALineRecords(fact, words, who, null) };
};
const byName = (names: readonly ANameALineRecords[]) => Object.fromEntries(names.map((n) => [n.name, n]));

describe('a line records the names its fact holds, each what it is and whose', () => {
  test("a company's fate: its type in the colour of the realm leading it, and the company it faced in its own", () => {
    const { words, names } = named({
      kind: "a unit's fate in the battle",
      itsSideWon: false,
      fate: 'dies',
      theUnit: aCompany('Brenna', 'Wyvern Riders'),
      whomItFaced: { kind: 'an enemy unit', how: 'faces', theEnemyUnit: aCompany('Corin', 'Eldritch Kraken') },
      inTheRout: false,
      itsBonesCrumble: undefined,
    });
    expect(words).toContain('Wyvern Riders');
    expect(words).toContain('Eldritch Kraken');
    const n = byName(names);
    expect(n['Wyvern Riders']).toEqual({ name: 'Wyvern Riders', is: 'unit', whose: 0 });
    expect(n['Eldritch Kraken']).toEqual({ name: 'Eldritch Kraken', is: 'unit', whose: 1 });
    expect(n['Brenna']).toEqual({ name: 'Brenna', is: 'hero', whose: 0 });
    expect(n['Corin']).toEqual({ name: 'Corin', is: 'hero', whose: 1 });
    // The guardians the world knows by "Wyvern" or "Kraken" are no name of this line.
    expect(names.map((x) => x.name).filter((x) => x === 'Kraken' || x === 'Acid Wyvern')).toEqual([]);
  });
  test('a fighter of a personal combat is a guardian with its lair, or a hero with his realm', () => {
    const fact: LineFact = {
      kind: 'the foe lets a fighter go',
      foeWho: { name: 'Kraken Spawn', isAGuardian: true },
      who: 'Brenna',
    };
    const { names } = named(fact);
    const n = byName(names);
    expect(n['Kraken Spawn']).toEqual({ name: 'Kraken Spawn', is: 'guardian', in: 'Kraken Deep' });
    expect(n['Brenna']).toEqual({ name: 'Brenna', is: 'hero', whose: 0 });
    expect(n['Kraken']).toBeUndefined();
  });
  test('a name the words write twice with two owners keeps neither owner; a name the words never write is left out', () => {
    const words = "Brenna's Spearmen face Corin's Spearmen at Kraken Deep.";
    const fact = {
      kind: 'a made-up line',
      a: aCompany('Brenna', 'Spearmen'),
      b: aCompany('Corin', 'Spearmen'),
      provinceName: 'Kraken Deep',
      realmName: 'Ostmark',
    };
    const n = byName(theNamesALineRecords(fact, words, who, null));
    expect(n['Spearmen']).toEqual({ name: 'Spearmen', is: 'unit' });
    expect(n['Kraken Deep']).toEqual({ name: 'Kraken Deep', is: 'province' });
    expect(n['Ostmark']).toBeUndefined();
  });
  test('a hero with his realm in brackets, a lair, a named company and an item, each by its field', () => {
    const words = 'Ulric (Fernholt) leaves the Sunken Sphinx Court with the Kraken Figurehead; the Kraken Fleet sails.';
    const fact = {
      kind: 'a made-up line',
      heroName: 'Ulric (Fernholt)',
      siteName: 'Sunken Sphinx Court',
      itemName: 'Kraken Figurehead',
      targetUnitName: 'the Kraken Fleet',
    };
    const n = byName(theNamesALineRecords(fact, words, who, null));
    expect(n['Ulric']).toEqual({ name: 'Ulric', is: 'hero', whose: 'a chieftain' });
    expect(n['Fernholt']).toEqual({ name: 'Fernholt', is: 'realm', whose: 0 });
    expect(n['Sunken Sphinx Court']).toEqual({ name: 'Sunken Sphinx Court', is: 'lair', in: 'Kraken Deep' });
    expect(n['Kraken Figurehead']).toEqual({ name: 'Kraken Figurehead', is: 'item' });
    expect(n['the Kraken Fleet']).toEqual({ name: 'the Kraken Fleet', is: 'unit', whose: 1 });
  });
});

describe('where each name stands in the words', () => {
  test('longest first, and a name inside another never placed again (R-251)', () => {
    const words = 'The Kraken calls the Kraken Spawn from Kraken Deep; Ashen Reach and Ashen watch.';
    const names: ANameALineRecords[] = [
      { name: 'Kraken', is: 'guardian' },
      { name: 'Kraken Spawn', is: 'guardian' },
      { name: 'Kraken Deep', is: 'province' },
      { name: 'Ashen', is: 'realm', whose: 0 },
      { name: 'Ashen Reach', is: 'realm', whose: 1 },
    ];
    expect(whereEachNameStandsInTheWords(words, names).map((p) => words.slice(p.from, p.to))).toEqual([
      'Kraken',
      'Kraken Spawn',
      'Kraken Deep',
      'Ashen Reach',
      'Ashen',
    ]);
    const placed = whereEachNameStandsInTheWords(words, names);
    expect(placed.map((p) => p.name.name)).toEqual(['Kraken', 'Kraken Spawn', 'Kraken Deep', 'Ashen Reach', 'Ashen']);
  });
  test('a name inside a longer word is not placed', () => {
    expect(whereEachNameStandsInTheWords('The Wyverns of Ashenmoor', [{ name: 'Wyvern', is: 'guardian' }])).toEqual([]);
  });
});
