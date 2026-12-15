// A computer realm's estimate of a fight counts Smite the Unholy, its own crusade and Holy defence (B-09d: R-284, R-285,
// R-290): botBattleForce asks the rule's runners for a Divine realm's host against an Evil or an Undead realm, for the
// realm it crusades against while at war, and for a Divine realm defending its own consecrated province as the
// viewer's map shows it. A rival's crusade is not counted: a realm's view doesn't name whom another realm crusades
// against. No matrix game shows which factor an estimate read: the balance games hold the bots' plans only as a whole.
//
// Level 1 (unit): botBattleForce called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts), one board a group of cases. Not lower: a static
// test can't run the estimate. In a file of its own, apart from the bots' other worths: the test runner orders the
// files by size, and the larger file ran beside the heaviest ones and past its tests' time limits.
import { describe, expect, test } from 'vitest';
import { botBattleForce } from '../../src/engine/bots/intel.ts';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

describe("Smite the Unholy, a crusade and Holy defence in the bots' estimates (B-09d: R-284, R-285, R-290)", () => {
  /** Realm 0 of the creed given, at war with realm 1 of the foe's creed; realm 0's host fighting realm 1 over its
   *  strength against a realm not named, as realm 0 weighs it. With `crusade`, realm 0 crusades against realm 1. */
  // One board for every case (making a board is the slow part): each case sets the two realms' creeds, the war and
  // the crusade afresh, and plans from the state as it then stands.
  type ABoard = ReturnType<typeof aBotBoard>;
  let theBoard: { b: ABoard; host: ReturnType<ABoard['hero']> } | undefined;
  const theShareSmitingAdds = (alignment: string, theFoesCreed: string, opts: { crusade?: boolean; war?: boolean }) => {
    if (!theBoard) {
      const made = aBotBoard(SEED);
      theBoard = { b: made, host: made.hero({ player: 0, at: made.must(made.ring1[0], 'neighbour'), troops: 3 }) };
    }
    const { b, host } = theBoard;
    b.G.relations = { ...b.G.relations, '0-1': opts.war === false ? 'neutral' : 'enemy' };
    Object.assign(b.must(b.G.players[0], 'realm 0'), {
      alignment,
      race: 'Human',
      _encountered: [1, 2],
      crusades: opts.crusade ? [{ against: 1, since: 1 }] : [],
    });
    Object.assign(b.must(b.G.players[1], 'realm 1'), { alignment: theFoesCreed, race: 'Human', _encountered: [0, 2] });
    const G = b.state();
    const weighed = (theRealmItFights: number | undefined) =>
      botBattleForce(theInputAComputerRealmPlansFrom(G, 0), host, null, 'plain', { viewerPi: 0, theRealmItFights });
    return (weighed(1) / weighed(undefined)).toFixed(2);
  };
  test("a Divine realm's host counts the rule's factor against an Evil and an Undead realm; nothing against a Neutral one, nor a Good realm's host", () => {
    expect({
      againstEvil: theShareSmitingAdds('Divine', 'Evil', {}),
      againstUndead: theShareSmitingAdds('Divine', 'Undead', {}),
      againstNeutral: theShareSmitingAdds('Divine', 'Neutral', {}),
      aGoodRealms: theShareSmitingAdds('Good', 'Evil', {}),
    }).toEqual({ againstEvil: '1.50', againstUndead: '1.75', againstNeutral: '1.00', aGoodRealms: '1.00' });
  });
  test('its own crusade: the factor against the realm it crusades against while at war, the better of the two against the unholy, nothing at peace', () => {
    expect({
      againstNeutral: theShareSmitingAdds('Divine', 'Neutral', { crusade: true }),
      againstUndead: theShareSmitingAdds('Divine', 'Undead', { crusade: true }),
      atPeace: theShareSmitingAdds('Divine', 'Neutral', { crusade: true, war: false }),
    }).toEqual({ againstNeutral: '1.50', againstUndead: '1.75', atPeace: '1.00' });
  });

  /** Realm 1 of the creed given holds a province beside realm 0's, consecrated or not, its host standing there; the
   *  host's strength defending it over its strength defending ground not named, as realm 0 weighs it. */
  // One board for both cases, as above: each sets the ground holy or not afresh.
  let theHolyBoard: { b: ABoard; host: ReturnType<ABoard['hero']> } | undefined;
  const theShareHolyGroundAdds = (alignment: string, consecrated: boolean) => {
    if (!theHolyBoard) {
      const made = aBotBoard(SEED);
      made.G.relations = { ...made.G.relations, '0-1': 'enemy' };
      made.own(made.X, 0);
      made.own(made.must(made.ring1[0], 'neighbour'), 1);
      made.hero({ player: 0, at: made.X, troops: 1 });
      theHolyBoard = { b: made, host: made.hero({ player: 1, at: made.must(made.ring1[0], 'neighbour'), troops: 3 }) };
    }
    const { b, host } = theHolyBoard;
    const theirs = b.must(b.ring1[0], 'neighbour');
    Object.assign(b.must(b.G.players[0], 'realm 0'), { alignment: 'Neutral', race: 'Human', _encountered: [1] });
    Object.assign(b.must(b.G.players[1], 'realm 1'), {
      alignment,
      race: 'Human',
      _encountered: [0],
      consecratedProvIds: consecrated ? [theirs.id] : [],
    });
    const G = b.state();
    const weighed = (theProvinceItDefends: number | undefined) =>
      botBattleForce(theInputAComputerRealmPlansFrom(G, 0), host, null, 'plain', {
        defending: true,
        viewerPi: 0,
        theOwnerOfTheProvinceItDefends: 1,
        theProvinceItDefends,
      });
    return (weighed(theirs.id) / weighed(undefined)).toFixed(2);
  };
  test("a Divine realm's host defending its consecrated province counts the rule's ×1.5, as the viewer's map shows the holy ground; not on ground never consecrated", () => {
    expect({
      holy: theShareHolyGroundAdds('Divine', true),
      plain: theShareHolyGroundAdds('Divine', false),
    }).toEqual({ holy: '1.50', plain: '1.00' });
  });
});
