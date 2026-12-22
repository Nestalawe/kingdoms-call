// A hero, and his grave, always have a maximum of hit points (R-194): the saved game's schema refuses a hero or a grave
// whose maximum is missing or 0, and the engine's shapes of a hero as his hit points are read require the maximum, so
// code that builds a hero without one doesn't compile. Staged from a new world of the matrix's game scripted-05, made
// on its own seed: its realm 0's first hero, and the grave `recordHeroGrave` writes for him. The type-level cases
// (`expectTypeOf`) are checked by the compiler (`npm run check`), the others by Vitest.
// Level 1 (unit): one world made by direct import and values parsed, about 1 s; a static test can't parse a save. Red on
// its base (P1-23bn): the schema took a maximum of 0, and the telemetry's shape took a hero with none (the "or missing"
// checks already held there: the schema required a number).
import '../lib/the-whole-engine.ts';
import { describe, expect, expectTypeOf, test } from 'vitest';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { recordHeroGrave } from '../../src/engine/graves.ts';
import { telRealmSnapshot } from '../../src/engine/turn/log-line-helpers.ts';
import { CharacterSchema, GraveSchema, type Character, type Grave } from '../../src/schemas/saved-game-state.ts';
import { MAP_SIZES } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import { GAME, SETUPS } from '../lib/matrix-game.ts';

const copyOf = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

function theFirstHeroOfANewWorld(): Character {
  kcRng.seed(GAME.seed);
  const g = generateNewGame(
    copyOf(SETUPS) as Parameters<typeof generateNewGame>[0],
    copyOf(MAP_SIZES[GAME.realms]) as Parameters<typeof generateNewGame>[1],
    0,
    { seaPct: GAME.seaPct },
  );
  const hero = CharacterSchema.parse(g.characters.find((c) => c.player === 0 && !c.isKing));
  return hero;
}

const withoutItsMaximum = (o: object): object =>
  Object.fromEntries(Object.entries(o).filter(([key]) => key !== 'maxHp'));

/** A hero as the telemetry reads him. */
type TheHeroTheTelemetryReads = NonNullable<
  NonNullable<NonNullable<Parameters<typeof telRealmSnapshot>[0]>['characters']>[number]
>;

function hisGrave(hero: Character): Grave {
  const G: { heroGraveyard: Grave[]; turn: number } = { heroGraveyard: [], turn: 3 };
  recordHeroGrave({ G }, hero);
  const grave = G.heroGraveyard[0];
  if (!grave) throw new Error('recordHeroGrave wrote no grave');
  return grave;
}

describe('a hero always has a maximum of hit points (R-194)', () => {
  test("a new world's hero and his grave carry a maximum above 0, and both parse", () => {
    const hero = theFirstHeroOfANewWorld();
    expect(hero.maxHp).toBeGreaterThan(0);
    expect(GraveSchema.safeParse(hisGrave(hero)).success).toBe(true);
  });

  test('the save refuses a hero whose maximum is 0, or missing', () => {
    const hero = theFirstHeroOfANewWorld();
    expect(CharacterSchema.safeParse({ ...hero, maxHp: 0 }).success).toBe(false);
    expect(CharacterSchema.safeParse(withoutItsMaximum(hero)).success).toBe(false);
  });

  test('the save refuses a grave whose maximum is 0, or missing', () => {
    const grave = hisGrave(theFirstHeroOfANewWorld());
    expect(GraveSchema.safeParse({ ...grave, maxHp: 0 }).success).toBe(false);
    expect(GraveSchema.safeParse(withoutItsMaximum(grave)).success).toBe(false);
  });
});

test("the engine's shapes of a hero as his hit points are read require his maximum (the compiler checks)", () => {
  expectTypeOf<NonNullable<TheHeroTheTelemetryReads>['maxHp']>().toEqualTypeOf<number>();
  expectTypeOf<Character['maxHp']>().toEqualTypeOf<number>();
  expectTypeOf<Grave['maxHp']>().toEqualTypeOf<number>();
  // a hero without a maximum is not a hero the telemetry, the grave or the save takes
  expectTypeOf<Omit<NonNullable<TheHeroTheTelemetryReads>, 'maxHp'>>().not.toExtend<
    NonNullable<TheHeroTheTelemetryReads>
  >();
  expectTypeOf<Omit<Character, 'maxHp'>>().not.toExtend<Parameters<typeof recordHeroGrave>[1]>();
  expectTypeOf<Omit<Character, 'maxHp'>>().not.toExtend<Character>();
  // (checked by the compiler; at run time, a new world's hero carries his maximum as a number)
  expect(typeof theFirstHeroOfANewWorld().maxHp).toBe('number');
});
