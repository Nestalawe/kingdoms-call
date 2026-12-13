// Druidic's old abilities go (B-09i item 1, R-351): a Druidic realm's creed gives its side no zeal of its own (its row's
// chance is 0, so its discoveries' share is the whole chance, R-262), and its Creatures need their Druid like any
// realm's: a hero of Thornwood (Druidic) short of a Creature's need fights it short, a Druidic wanderer too, and the
// mastery counts from the beast's need. The engine's shortfall (druIdPenaltyMult), the battle's mastery
// (druidMasteryGain) and the player portal's copy (druidNeedP) each say so.
// Level 1 (unit): the runner, the engine's two rules and the portal's copy called on made-up heroes and a made-up
// realm. A lower level can't run a function; a whole turn adds nothing these rules read.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { theChanceOfZealARealmsAlignmentGivesASide } from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';
import { druidMasteryGain } from '../../src/engine/battle/terrain-and-unit-strength.ts';
import { druIdPenaltyMult } from '../../src/engine/world/tables.ts';
import { druidNeedP } from '../../src/ui/player/skills-and-projections.ts';
import type { ArmyInABattle, HeroInABattle } from '../../src/engine/army-tables.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';

const greatBears = { type: 'Great Bears', race: 'Primal', quality: 'Average', unitName: 'the Great Bears' };
/** Warden Fenn, of the realm `player` (null: a wanderer), his own creed and Druid as given. */
const wardenFenn = (druid: number, player: number | null = 0, alignment = 'Neutral') => ({
  id: 1,
  name: 'Warden Fenn',
  player,
  race: 'Elven',
  alignment,
  skills: { druid },
  items: [],
});
/** A state of one realm, Thornwood or Brackmoor, by its creed. */
const aRealmOf = (alignment: string) =>
  ({ G: { players: [{ alignment, race: 'Elven', discoveries: [] }], characters: [] } }) as unknown as TurnContext;

test("a Druidic realm's creed gives its side no zeal: its row's chance is 0 (R-351, R-262)", () => {
  expect(ALIGNMENT_ABILITIES['zeal-of-a-druidic-realm'].theNumbers.theChanceOfZeal.value).toBe(0);
  expect(theChanceOfZealARealmsAlignmentGivesASide('Druidic')).toBe(0);
});

test("Thornwood's Warden Fenn, Druid 0, leads Great Bears (need 4) 4 levels short: ×0.2, as any realm's hero", () => {
  const short = (realm: string | null, hisOwnCreed: string) =>
    druIdPenaltyMult(wardenFenn(0, realm ? 0 : null, hisOwnCreed), greatBears, realm, false, []);
  expect(short('Druidic', 'Neutral')).toBeCloseTo(0.2, 10);
  // a hero of Druidic creed serving Brackmoor (Good), and a Druidic wanderer, bring no waiver either
  expect(short('Good', 'Druidic')).toBeCloseTo(0.2, 10);
  expect(short(null, 'Druidic')).toBeCloseTo(0.2, 10);
});

test("the mastery counts from the beast's need for a Druidic realm's hero: Great Bears' need is 4, not 0", () => {
  const hero = wardenFenn(5) as unknown as HeroInABattle;
  expect(druidMasteryGain(aRealmOf('Druidic'), hero, greatBears as ArmyInABattle, 'Druidic').min).toBe(4);
});

test("the player portal's army card asks the same need: a Druidic realm's Great Bears need Druid 4", () => {
  const need = druidNeedP(
    greatBears,
    { id: 1, race: 'Elven', alignment: 'Druidic', skills: { druid: 0 } },
    {
      kingdom: { alignment: 'Druidic' },
      discoveries: [],
    },
  );
  expect(need).toMatchObject({ req: 4, shortfall: 4 });
});
