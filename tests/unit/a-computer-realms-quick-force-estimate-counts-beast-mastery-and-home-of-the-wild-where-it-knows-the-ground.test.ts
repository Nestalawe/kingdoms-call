// A computer realm's quick force estimate counts Beast mastery, and Home of the Wild where it knows the ground (R-463).
// The quick estimate (botEffForce, bots/intel.ts), which several of the bots' plans read to weigh a host, asks the same
// rules as the battle estimate (botBattleForce): the lift a Druid gives a beast he leads above its need (Beast mastery,
// B-09i, R-355), always; and a Druidic force's ×1.5 in forest and jungle (Home of the Wild, B-09i, R-352) when its caller
// hands it the battle's ground (a maintainer's answer of 20 December 2026: none where the ground is not known).
// Level 1 (unit): the estimate called on a made-up world of one computer realm, as the Beast mastery test stages the
// battle estimate. A lower level can't run a function; a whole turn adds nothing the estimate reads.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { botBattleForce, botEffForce } from '../../src/engine/bots/intel.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';

const greatBears = { type: 'Great Bears', race: 'Primal', quality: 'Average', unitName: 'the Great Bears' };
/** A made-up world of one computer realm, of the creed given, as its input reads it. */
const input = (alignment: string) =>
  theInputAComputerRealmPlansFrom(
    { players: [{ alignment, race: 'Elven' }], turn: -2, world: { provinces: [] } } as unknown as GameState,
    0,
  );
/** Warden Fenn, of realm 0, Druid as given. */
const fenn = (druid: number) => ({ player: 0, race: 'Elven', skills: { druid }, armies: [] });
const quick = (alignment: string, druid: number, theGround?: string) =>
  botEffForce(input(alignment), fenn(druid), [greatBears], 0, theGround);

describe("a computer realm's quick force estimate", () => {
  test('lifts Great Bears led above their need as the battle estimate does: Druid 7 over Druid 4', () => {
    const battle = (druid: number) => botBattleForce(input('Good'), fenn(druid), [greatBears], 'plain', {});
    expect(quick('Good', 7) / quick('Good', 4)).toBeCloseTo(battle(7) / battle(4), 6);
    expect(quick('Good', 7) / quick('Good', 4)).toBeCloseTo(1.6, 1);
  });

  test("counts Home of the Wild's factor for a Druidic force only on the forest or jungle it is handed", () => {
    const theRow = ALIGNMENT_ABILITIES['home-of-the-wild'];
    expect(theRow.alignment).toBe('Druidic');
    const theFactor = theRow.theNumbers.theStrengthInForestAndJungle.value;
    const bare = quick('Druidic', 4);
    expect(quick('Druidic', 4, 'forest') / bare).toBeCloseTo(theFactor, 6);
    expect(quick('Druidic', 4, 'jungle') / bare).toBeCloseTo(theFactor, 6);
    expect(quick('Druidic', 4, 'plain')).toBe(bare);
    expect(quick('Good', 4, 'forest')).toBe(quick('Good', 4));
  });
});
