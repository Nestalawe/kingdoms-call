// The battle report's lines read as plain English (batch 5, "The words", its battle lines): each line is written from
// a plain fact, as the turn records it, and read back word for word.
// - A name that brings its own "the" ("the Ironfoot Company", "The Riven Gate") is never written "the the …".
// Level 1 (unit): the words functions called on plain facts; no world, no turn, no dice. Not lower: the words are the
// functions' output. Not higher: a battle or an order adds dice and a world, and none of these lines needs either.
import { describe, expect, test } from 'vitest';
import { theWordsOfABattlesLine } from '../../src/views/prose/the-words-of-a-battles-lines.ts';
import { theWordsOfTheCastSpellOrdersLine } from '../../src/views/prose/the-words-of-the-cast-spell-orders-lines.ts';
import { theWordsOfTheExploreAndSearchOrdersLine } from '../../src/views/prose/the-words-of-the-explore-and-search-orders-lines.ts';
import { theWordsOfTheMoveOrdersLine } from '../../src/views/prose/the-words-of-the-move-orders-lines.ts';
import { theWordsOfAPlagueOrBlessWardLine } from '../../src/views/prose/the-words-of-plague-and-bless-ward-lines.ts';
import { theWordsOfANewTurnsLine } from '../../src/views/prose/the-words-of-the-new-turns-lines.ts';

describe('a name that brings its own "the" is never written "the the"', () => {
  test('the gyrocopters harry a company named "the Grey Footmen"', () => {
    expect(
      theWordsOfABattlesLine({
        kind: 'the gyrocopters harry a flying unit off its line',
        targetUnitName: 'the Grey Footmen',
        strengthLost: 2,
      }),
    ).toBe('  💨 Gyrocopters harry the Grey Footmen — driven off their line (−2 strength).');
  });
  test('a whale cohort sinks a ship named "the Black Swan"', () => {
    expect(
      theWordsOfABattlesLine({
        kind: 'a whale cohort sinks a defending ship before a shot is fired',
        targetUnitName: 'the Black Swan',
        targetUnitType: 'Galleon',
      }),
    ).toBe(
      '🌊 A whale cohort breaches beneath the Black Swan and rolls her over — she goes down before the lines join.',
    );
  });
  test('Control Undead wrests a company named "the Pale Shades"', () => {
    expect(
      theWordsOfTheCastSpellOrdersLine({
        kind: 'Control Undead wrests a company from a hero',
        heroName: 'Morwen',
        unitName: 'the Pale Shades',
        targetName: 'Sir Bren',
        provinceName: 'Ashvale',
      }),
    ).toBe(
      "✨ Morwen's Control Undead wrests the Pale Shades from Sir Bren in Ashvale — it now marches under your banner!",
    );
  });
  test('a hero exploring discovers "The Riven Gate"', () => {
    expect(
      theWordsOfTheExploreAndSearchOrdersLine({
        kind: 'a hero explores a province and discovers a site',
        heroName: 'Lady Wren',
        provinceName: 'Ashvale',
        gain: 10,
        explored: 40,
        site: { name: 'The Riven Gate', isARitualSite: false, isABarrow: false, guardianName: 'Archdemon' },
      }),
    ).toMatch(/^Lady Wren explores Ashvale \(\+10%, now 40% mapped\) and discovers The Riven Gate! /);
  });
  test('a hero revisits "The Riven Gate", cleared, and a thief slips "The Ember Crown" from a hoard', () => {
    expect(
      theWordsOfTheExploreAndSearchOrdersLine({
        kind: 'a hero revisits a cleared lair',
        heroName: 'Lady Wren',
        siteName: 'The Riven Gate',
        provinceName: 'Ashvale',
      }),
    ).toBe('Lady Wren revisits the cleared Riven Gate in Ashvale.');
    expect(
      theWordsOfTheExploreAndSearchOrdersLine({
        kind: 'a hero revisits a cleared lair',
        heroName: 'Lady Wren',
        siteName: 'Drowned Mill',
        provinceName: 'Ashvale',
      }),
    ).toBe('Lady Wren revisits the cleared Drowned Mill in Ashvale.');
    const slips = (itemName: string, isLegendary: boolean) =>
      theWordsOfTheExploreAndSearchOrdersLine({
        kind: "a thief slips a magic item from a lair's hoard",
        heroName: 'Lady Wren',
        isLegendary,
        itemName,
        itemDesc: '+1 Command',
        chance: 40,
        roll: 12,
      });
    expect(slips('The Ember Crown', false)).toMatch(/^🗝 Lady Wren also slips the Ember Crown \(\+1 Command\) out /);
    expect(slips('The Ember Crown', true)).toMatch(/^🗝 Lady Wren also slips the LEGENDARY Ember Crown \(/);
    expect(slips('Boots of the Wind', false)).toMatch(/^🗝 Lady Wren also slips the Boots of the Wind \(/);
  });
  test('a hero on the march discovers "The Riven Gate", and a lair without "the" keeps one', () => {
    expect(
      theWordsOfTheMoveOrdersLine({
        kind: 'a hero spots a site as he marches into a province',
        heroName: 'Lady Wren',
        provinceName: 'Ashvale',
        site: {
          name: 'The Riven Gate',
          isARitualSite: false,
          isABarrow: false,
          isCleared: false,
          guardianName: 'Archdemon',
        },
      }),
    ).toMatch(/^Moving into Ashvale, Lady Wren discovers The Riven Gate! /);
    expect(
      theWordsOfTheMoveOrdersLine({
        kind: 'a hero spots a site as he marches into a province',
        heroName: 'Lady Wren',
        provinceName: 'Ashvale',
        site: {
          name: 'Pit of the Last Bargain',
          isARitualSite: false,
          isABarrow: false,
          isCleared: false,
          guardianName: 'Archdemon',
        },
      }),
    ).toMatch(/^Moving into Ashvale, Lady Wren discovers the Pit of the Last Bargain! /);
  });
});

describe("a side's verbs follow its number", () => {
  const theDefendersOfAshvale = { kind: "a province's defenders, whoever leads them", provName: 'Ashvale' } as const;
  const sirBrensHost = { kind: "a hero's host in the battle", heroName: 'Sir Bren' } as const;
  test('the defenders of a province know the ground, take the front and line up second', () => {
    expect(
      theWordsOfABattlesLine({
        kind: 'the scouting side chooses the front',
        scoutName: theDefendersOfAshvale,
        itsSideHasExploredMore: true,
        otherSideName: sirBrensHost,
        scoutName2: theDefendersOfAshvale,
        frontWidth: 6,
        frontTheDiceAllow: 6,
        adjustments: 0,
      }),
    ).toBe(
      "📊 Scouting — the defenders of Ashvale know the ground better (the defenders of Ashvale's side has explored more of it than Sir Bren's host's): the defenders of Ashvale take the front of 6 the dice allow and line up second.",
    );
  });
  test("a hero's host knows the ground and widens the front; the defenders narrow it", () => {
    expect(
      theWordsOfABattlesLine({
        kind: 'the scouting side chooses the front',
        scoutName: sirBrensHost,
        itsSideHasExploredMore: false,
        otherSideName: theDefendersOfAshvale,
        scoutName2: sirBrensHost,
        frontWidth: 7,
        frontTheDiceAllow: 5,
        adjustments: 2,
      }),
    ).toBe(
      "📊 Scouting — Sir Bren's host knows the ground as well as the enemy (neither side has explored more of it), and the defender's claim stands: Sir Bren's host widens the front from 5 to 7 and lines up second (2 adjustments).",
    );
  });
  test("the guards hold the line and shift it; a hero's host holds and shifts", () => {
    expect(
      theWordsOfABattlesLine({
        kind: 'each side shifts its battle line',
        otherSideName: { kind: "a province's guards with no guard to name them" },
        otherSidesMoves: 0,
        scoutName: sirBrensHost,
        scoutsMoves: 2,
      }),
    ).toBe("📊 Tactics — Guards hold the line as it stands; Sir Bren's host shifts the line twice.");
    expect(
      theWordsOfABattlesLine({
        kind: 'each side shifts its battle line',
        otherSideName: sirBrensHost,
        otherSidesMoves: 0,
        scoutName: { kind: 'defenders with no guard to name them' },
        scoutsMoves: 1,
      }),
    ).toBe("📊 Tactics — Sir Bren's host holds the line as it stands; the defenders shift the line once.");
  });
});

describe('one unit, one verb', () => {
  test('1 missile unit fights at half strength under Spiritwrack', () => {
    expect(
      theWordsOfABattlesLine({ kind: "spiritwrack halves the defenders' missile units", missileUnitCount: 1 }),
    ).toBe("  Spiritwrack unstrings the enemy's bows — 1 missile unit fights at half strength.");
  });
  test('a Plague: of 3 humanoid units, 1 sickens; 1 of your units there sickens', () => {
    expect(
      theWordsOfTheCastSpellOrdersLine({
        kind: 'a Plague strikes a province',
        heroName: 'Morwen',
        provinceName: 'Ashvale',
        tested: 3,
        affected: 1,
      }),
    ).toBe(
      '☠ Morwen calls down a Plague upon Ashvale — of 3 humanoid units, 1 sickens and loses an experience level. It may spread to neighbouring lands in the phases to come.',
    );
    expect(
      theWordsOfTheCastSpellOrdersLine({
        kind: 'a realm learns an enemy Plague struck its province',
        provinceName: 'Ashvale',
        affected: 1,
      }),
    ).toBe(
      '☠ An enemy Plague has struck Ashvale — 1 of your units there sickens and may spread to neighbouring lands.',
    );
  });
  test('a Cataclysm: 1 of your units was destroyed', () => {
    expect(
      theWordsOfTheCastSpellOrdersLine({
        kind: 'a realm learns an enemy Cataclysm devastated its province',
        provinceName: 'Ashvale',
        destroyed: 1,
      }),
    ).toBe(
      '☄ An enemy Cataclysm has devastated Ashvale — its tax base is permanently ruined and 1 of your units was destroyed.',
    );
  });
  test('the plague spreads: 1 of 4 humanoid units sickens', () => {
    expect(
      theWordsOfAPlagueOrBlessWardLine({
        kind: 'the Plague spreads into a province',
        provinceName: 'Ashvale',
        affected: 1,
        tested: 4,
      }),
    ).toBe('☠ The plague spreads into Ashvale — 1 of 4 humanoid units sickens.');
  });
  test('the barrow dead stir: 1 grave lies open', () => {
    expect(theWordsOfANewTurnsLine({ kind: 'the barrow dead stir', provinceName: 'Ashvale', theGravesAdded: 1 })).toBe(
      '⚰ The barrow at Ashvale stirs: 1 grave of the old dead lies open to your necromancers.',
    );
  });
});

describe('a leaderless host is never "a leaderless host\'s host"', () => {
  const sirBrensLeaderlessHost = { heroName: 'Sir Bren', leaderless: true };
  test("a just war: Sir Bren's leaderless host fights", () => {
    expect(
      theWordsOfABattlesLine({ kind: "the attacker's host fights a just war", atkName: sirBrensLeaderlessHost }),
    ).toMatch(/^⚖ A just war — Sir Bren's leaderless host fights a realm/);
  });
  test("a host whose commander lives is still Sir Bren's host", () => {
    expect(
      theWordsOfABattlesLine({
        kind: "the attacker's host fights a just war",
        atkName: { heroName: 'Sir Bren', leaderless: false },
      }),
    ).toMatch(/^⚖ A just war — Sir Bren's host fights a realm/);
  });
  test("the night attack: the defenders' archers cannot see Sir Bren's leaderless host come", () => {
    expect(
      theWordsOfABattlesLine({
        kind: "the night hides the attacker from the defenders' archers",
        cName: sirBrensLeaderlessHost,
      }),
    ).toContain("cannot see Sir Bren's leaderless host come");
  });
  test("Sir Bren's leaderless forces, never his leaderless host's forces", () => {
    expect(
      theWordsOfABattlesLine({
        kind: "the attacker's forces fight with fanatical zeal",
        atkName: sirBrensLeaderlessHost,
      }),
    ).toBe("Sir Bren's leaderless forces fight with fanatical zeal! (+30% attacking strength)");
  });
  test("the defender's casualty list, his surviving forces and the onlookers' summary: his leaderless forces", () => {
    expect(theWordsOfABattlesLine({ kind: "the defender's casualties begin", defName: sirBrensLeaderlessHost })).toBe(
      "🛡 **Sir Bren's leaderless forces** (defender):",
    );
    expect(
      theWordsOfABattlesLine({
        kind: "the loser's surviving forces",
        loserName: sirBrensLeaderlessHost,
        survivingForces: [{ type: 'Shieldwall Levies', quality: 'Green', unitName: 'Levy A' }],
      }),
    ).toMatch(/^📊 Sir Bren's leaderless surviving forces: /);
    expect(
      theWordsOfABattlesLine({
        kind: "the onlookers' summary of a battle",
        provName: 'Ashvale',
        won: false,
        attackersName: { heroName: 'Lady Wren', leaderless: false },
        defendersName: sirBrensLeaderlessHost,
        betweenTwoHeroesHosts: true,
      }),
    ).toBe("⚔ Battle at Ashvale: Sir Bren's leaderless forces hold against Lady Wren.");
  });
  test("the defenders of a province keep their own possessive: the defenders' forces, the garrison of Ashvale's", () => {
    expect(
      theWordsOfABattlesLine({
        kind: "the defender's casualties begin",
        defName: { kind: 'neutral defenders with no guard to lead them' },
      }),
    ).toBe("🛡 **its neutral defenders' forces** (defender):");
    expect(
      theWordsOfABattlesLine({
        kind: "the defender's casualties begin",
        defName: { kind: "a realm's garrison of a province with no guard to lead it", provName: 'Ashvale' },
      }),
    ).toBe("🛡 **the garrison of Ashvale's forces** (defender):");
  });
});

describe('the defenders\' possessive: "The defenders\'", never "The defenders\'s"', () => {
  const theDefendersBeforeTheVolleys = {
    kind: "a province's defenders with no guard to name them, as the lines before the volleys name them",
  } as const;
  test("the defenders' Eagle Riders and Gnomish Gyrocopters", () => {
    expect(
      theWordsOfABattlesLine({
        kind: 'the eagle riders mark the forest wardens and spoil the ambush',
        shooterName: theDefendersBeforeTheVolleys,
      }),
    ).toMatch(/^🦅 The defenders' Eagle Riders mark the Forest Wardens/);
    expect(
      theWordsOfABattlesLine({
        kind: "a side's gyrocopters climb to meet the enemy's flyers",
        sideName: theDefendersBeforeTheVolleys,
        engagedCount: 2,
      }),
    ).toBe("🌀 The defenders' Gnomish Gyrocopters climb to meet the enemy's flyers — 2 engaged.");
  });
  test("the defenders' Levy S1 holds its ground, and the defenders' company disbands", () => {
    const theDefenders = { kind: 'defenders with no guard to name them' } as const;
    expect(
      theWordsOfABattlesLine({
        kind: "a beaten guard's surviving unit's fate",
        fate: 'holds its ground unbroken',
        theUnit: {
          kind: 'a unit named with its quality',
          owner: theDefenders,
          unitName: 'Levy S1',
          type: 'Shieldwall Levies',
          quality: 'Average',
        },
        victorsHost: null,
        theGuard: theDefenders,
      }),
    ).toBe(
      "— the defenders' Levy S1 (Shieldwall Levies, Average) hold their ground unbroken and rally around the defenders.",
    );
    expect(
      theWordsOfABattlesLine({
        kind: "a beaten guard's surviving unit's fate",
        fate: 'has had enough and disbands',
        theGuard: theDefenders,
        unitType: 'Shieldwall Levies',
        unitName: 'Levy S1',
      }),
    ).toMatch(/^— the defenders' Levy S1 \(Shieldwall Levies\) have had enough/);
  });
  test('a hero whose name ends in "s" keeps his "\'s"', () => {
    expect(
      theWordsOfABattlesLine({
        kind: "a side's gyrocopters climb to meet the enemy's flyers",
        sideName: { heroName: 'Silas', leaderless: false },
        engagedCount: 1,
      }),
    ).toBe("🌀 Silas's Gnomish Gyrocopters climb to meet the enemy's flyers — 1 engaged.");
  });
});

describe('a side with nowhere to retreat is told what its trapped companies lost, after the dice', () => {
  const sirBren = { heroName: 'Sir Bren', leaderless: false };
  test('between heroes: the defender, some cut down and none', () => {
    expect(
      theWordsOfABattlesLine({ kind: 'the defender has nowhere to retreat', defName: sirBren, theCompaniesCutDown: 2 }),
    ).toBe('Sir Bren has nowhere to retreat — their forces take additional casualties!');
    expect(
      theWordsOfABattlesLine({ kind: 'the defender has nowhere to retreat', defName: sirBren, theCompaniesCutDown: 0 }),
    ).toBe('Sir Bren has nowhere to retreat, but every company holds: none is cut down.');
  });
  test('between heroes: the attacker at sea, none cut down', () => {
    expect(
      theWordsOfABattlesLine({
        kind: 'the attacker has nowhere to retreat',
        atkName: sirBren,
        atSea: true,
        theCompaniesCutDown: 0,
      }),
    ).toBe('Sir Bren has nowhere to retreat, hemmed in on open water, but every company holds: none is cut down.');
  });
  test("against a province's defenders: the defenders, none cut down", () => {
    expect(
      theWordsOfABattlesLine({
        kind: 'the defenders have nowhere to retreat and take further losses',
        provName: 'Ashvale',
        theCompaniesCutDown: 0,
      }),
    ).toBe(
      'The defenders of Ashvale have nowhere to retreat; pinned against their own ground, they lose no company more.',
    );
  });
});

describe('a Plague that sickens nobody says so', () => {
  const aPlague = (tested: number, affected: number) =>
    theWordsOfTheCastSpellOrdersLine({
      kind: 'a Plague strikes a province',
      heroName: 'Morwen',
      provinceName: 'Ashvale',
      tested,
      affected,
    });
  test('a Plague on a province with no humanoid unit, and on one where none sickens', () => {
    expect(aPlague(0, 0)).toBe(
      '☠ Morwen calls down a Plague upon Ashvale — it finds no humanoid unit there to sicken. It may spread to neighbouring lands in the phases to come.',
    );
    expect(aPlague(3, 0)).toBe(
      '☠ Morwen calls down a Plague upon Ashvale — of 3 humanoid units, none sickens. It may spread to neighbouring lands in the phases to come.',
    );
  });
  test("the province's owner is still told, that none of his sickens but the plague may spread", () => {
    expect(
      theWordsOfTheCastSpellOrdersLine({
        kind: 'a realm learns an enemy Plague struck its province',
        provinceName: 'Ashvale',
        affected: 0,
      }),
    ).toBe(
      '☠ An enemy Plague has struck Ashvale — none of your units there sickens, but it may spread to neighbouring lands.',
    );
  });
  test('the plague spreads into a province with no humanoid unit, and into one where none sickens', () => {
    const spreads = (tested: number, affected: number) =>
      theWordsOfAPlagueOrBlessWardLine({
        kind: 'the Plague spreads into a province',
        provinceName: 'Ashvale',
        affected,
        tested,
      });
    expect(spreads(0, 0)).toBe('☠ The plague spreads into Ashvale — it finds no humanoid unit there to sicken.');
    expect(spreads(4, 0)).toBe('☠ The plague spreads into Ashvale — of 4 humanoid units, none sickens.');
  });
});

describe('the home-defence line names the item that lifts it (R-456)', () => {
  const sirBren = { heroName: 'Sir Bren', leaderless: false };
  test('by its name and its share; with no name to tell, no item', () => {
    expect(
      theWordsOfABattlesLine({
        kind: "the defender's banner of the realm rallies the home defence",
        defName: sirBren,
        itemName: 'Mantle of the Marches',
        thePercentAdded: 25,
      }),
    ).toBe("  🛡 Sir Bren's Mantle of the Marches rallies the home defence (+25%).");
    expect(
      theWordsOfABattlesLine({ kind: "the defender's banner of the realm rallies the home defence", defName: sirBren }),
    ).toBe("  🛡 Sir Bren's host rallies to defend the capital (+25%).");
  });
});
