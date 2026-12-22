// Holy wrath (B-09e, R-299, R-301, R-302): while a Divine realm crusades against a realm it is at war with (R-286), a
// hero serving the Divine realm, whatever his own creed, fights a hero of that realm at the Melee he would fight at
// without it, plus 2 (never above 9, and never his trained level), a hero trained past 5 too (R-433, an exception to
// R-261, by which such a bonus adds as an item's does) and each of his melee blows does 25% more harm, rounded up, before
// the cap at half the target's most health (R-248); his arrows are unchanged. It counts in every fight
// between two heroes (R-301): an Encounter's and the duel before a battle alike, and the fight's opening line names
// it. With no crusade, a crusade's record but no war, or a realm of another creed holding such a record, nothing
// changes.
//
// Level 1 (unit): the wrath is taken up by `eachHeroTakesUpHisHolyWrath` (plain fighters), a blow is `pcMeleeDamage`
// with fixed dice, and the two fights that call `resolvePersonalCombat` are called directly; the opening line is
// written before the first die, so no die decides it.
import '../lib/the-whole-engine.ts';
import { afterAll, expect, test } from 'vitest';
import {
  aFreshTurnsContextOnTheWorld,
  botWorld,
  loadTheEngineOnItsModules,
  quietEngineLog,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { plannedDice, withTheDice } from '../lib/hand-made-battle-lines.ts';
import { KC_ALIGNMENTS } from '../../src/content/kingdoms-call-data.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import type { Character } from '../../src/schemas/saved-game-state.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import { doesARealmsAlignmentFillItsHeroWithHolyWrath } from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';
import { eachHeroTakesUpHisHolyWrath } from '../../src/engine/personal-combat/speed-encounter-plans-and-combatants.ts';
import { pcMeleeDamage } from '../../src/engine/personal-combat/to-hit-wounds-stuns-and-courage.ts';
import { resolveCharVsChar, resolveDuel } from '../../src/engine/personal-combat/duels-and-character-encounters.ts';
import type { AFighterInAPersonalCombat } from '../../src/engine/personal-combat/helpers.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';

// the run's seed (npm test sets KC_SEED; the nightly varies it), 1 when none is set
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const engine = await loadTheEngineOnItsModules({ seed: SEED });
const restoreLog = quietEngineLog(engine);
afterAll(restoreLog);
const tc = aFreshTurnsContextOnTheWorld(engine, botWorld(engine, 2, { cols: 10, rows: 6 }, { seaPct: 20 }));
const turnContext = tc as unknown as TurnContext;
const G = tc.G as unknown as GameState;
const [crusaders, foes] = [G.players[0], G.players[1]];
if (!crusaders || !foes) throw new Error('two realms');
/** Realm 0 of `creed`, crusading against realm 1 (or not), the two at war (or at peace). */
const stage = ({ creed = 'Divine', crusade = true, atWar = true } = {}) => {
  crusaders.alignment = creed;
  foes.alignment = 'Evil';
  crusaders.crusades = crusade ? [{ against: 1, since: 1 }] : [];
  G.relations = { ...G.relations, '0-1': atWar ? 'enemy' : 'neutral' };
};
/** A plain hero's fighter of realm `player`, at Melee `melee` (and as much raw), of his own creed `alignment`. */
const fighter = (player: number, melee: number, alignment = 'Neutral') =>
  ({
    kind: 'character',
    name: `Hero of realm ${String(player)}`,
    player,
    alignment,
    melee,
    meleeRaw: melee,
    meleeBase: melee,
    archery: 3,
    archeryRaw: 3,
    temper: 'None',
    status: {},
  }) as unknown as AFighterInAPersonalCombat;
/** The two fighters after each takes up his wrath, and the lines it writes. */
const takenUp = (a: AFighterInAPersonalCombat, b: AFighterInAPersonalCombat) => {
  const lines = eachHeroTakesUpHisHolyWrath(turnContext, a, b);
  return { a: [a.melee, a.meleeRaw, a.archery], b: [b.melee, b.meleeRaw, b.archery], lines };
};

test("a hero serving the crusading Divine realm fights the foe's hero at Melee +2, whatever his own creed (R-299)", () => {
  stage();
  for (const hisCreed of ['Neutral', 'Evil', 'Divine']) {
    const r = takenUp(fighter(0, 4, hisCreed), fighter(1, 4));
    expect([r.a, r.b], hisCreed).toEqual([
      [6, 6, 3],
      [4, 4, 3],
    ]);
    expect(r.lines, hisCreed).toEqual([
      {
        kind: 'holy wrath fills a hero for the fight',
        heroName: 'Hero of realm 0',
        foeName: 'Hero of realm 1',
        theMeleeLevelsMore: 2,
        theShareOfHarmMore: 25,
      },
    ]);
  }
  // the foe's side of the fight is weighed too: the same fighter on the other side
  expect(takenUp(fighter(1, 2), fighter(0, 2)).b).toEqual([4, 4, 3]);
});

test('within 9 (R-261): at Melee 8 he counts 9, at 9 he counts 9, and the line says what it added', () => {
  stage();
  const at8 = takenUp(fighter(0, 8), fighter(1, 1));
  const at9 = takenUp(fighter(0, 9), fighter(1, 1));
  expect([at8.a[0], at9.a[0]]).toEqual([9, 9]);
  expect([at8.lines, at9.lines].map((l) => l.map((x) => x.theMeleeLevelsMore))).toEqual([[1], [0]]);
});

test('a hero trained past 5 fights 2 higher too (R-433, an exception to R-261): trained 7 fights at 9, and the line says +2', () => {
  stage();
  // his trained 7 counts 5 for the sheet (`melee`), and the fight's hit chance and blows read 7 (`meleeRaw`)
  const trainedTo7 = fighter(0, 5);
  trainedTo7.meleeRaw = 7;
  const r = takenUp(trainedTo7, fighter(1, 1));
  expect(r.a).toEqual([7, 9, 3]);
  expect(
    r.lines.map((l) => l.theMeleeLevelsMore),
    'the line says the levels the fight reads more',
  ).toEqual([2]);
  // at 8 in the fight, he fights at 9 (never above it), and the line says +1
  const trainedTo8 = fighter(0, 5);
  trainedTo8.meleeRaw = 8;
  const at8 = takenUp(trainedTo8, fighter(1, 1));
  expect([at8.a[1], at8.lines.map((l) => l.theMeleeLevelsMore)]).toEqual([9, [1]]);
});

test('no crusade, a crusade with no war (R-286), or a realm of another creed: no wrath, no line', () => {
  for (const s of [{ crusade: false }, { atWar: false }, { creed: 'Good' }]) {
    stage(s);
    const r = takenUp(fighter(0, 4), fighter(1, 4));
    expect([r.a, r.b, r.lines], JSON.stringify(s)).toEqual([[4, 4, 3], [4, 4, 3], []]);
  }
  stage();
  expect(takenUp(fighter(0, 4), fighter(0, 4)).lines, 'two heroes of the crusading realm').toEqual([]);
});

test('a wrathful melee blow does 25% more harm, rounded up (R-302): a blow of 5 does 7, of 2 does 3', () => {
  stage();
  const blows = (melee: number, die: number) => {
    const plain = fighter(0, melee);
    const wrathful = fighter(0, melee);
    eachHeroTakesUpHisHolyWrath(turnContext, wrathful, fighter(1, 1));
    // the same Melee for both, so only the wrath's harm differs
    wrathful.melee = plain.melee;
    wrathful.meleeRaw = plain.meleeRaw;
    const target = fighter(1, 1);
    return [
      withTheDice(plannedDice([die]), () => pcMeleeDamage(plain, target)),
      withTheDice(plannedDice([die]), () => pcMeleeDamage(wrathful, target)),
    ];
  };
  expect(blows(4, 0.99999), 'the base roll 3, +2 of Melee 4').toEqual([5, 7]);
  expect(blows(1, 0), 'the base roll 1, +1 of Melee 1').toEqual([2, 3]);
});

/** A living hero of realm `player` from the world, at full health and unarmed. */
const heroOf = (player: number): Character => {
  const h = G.characters.find((c) => c.alive && c.player === player);
  if (!h) throw new Error(`realm ${String(player)} has no living hero`);
  h.hp = h.maxHp = 40;
  h.items = [];
  return h;
};
const wrathLines = (lines: readonly NarrativeLine[]) =>
  lines
    .filter((l) => l.kind === 'holy wrath fills a hero for the fight')
    .map((l) => ('heroName' in l ? l.heroName : ''));

test("every fight between two heroes (R-301): an Encounter's and the duel before a battle both open with the wrath", () => {
  stage();
  const [crusader, foe] = [heroOf(0), heroOf(1)];
  const theEncounter = withTheDice(
    plannedDice(Array.from({ length: 4000 }, (_, i) => (i % 7) / 7)),
    () => resolveCharVsChar(turnContext, foe, crusader, null, null, null, null, (lo) => lo, G).narrative,
  );
  [crusader.hp, foe.hp] = [40, 40];
  const theDuel: NarrativeLine[] = [];
  withTheDice(plannedDice(Array.from({ length: 4000 }, (_, i) => (i % 5) / 5)), () =>
    resolveDuel(turnContext, crusader, foe, theDuel),
  );
  expect([wrathLines(theEncounter), wrathLines(theDuel)]).toEqual([[crusader.name], [crusader.name]]);
});

test("the runner: only the Divine realm's row fills its hero with wrath, and only against a foe of a realm it crusades against", () => {
  for (const a of [...KC_ALIGNMENTS, null, undefined] as const)
    for (const isTheFoesRealmOneHisRealmCrusadesAgainst of [true, false])
      expect(
        doesARealmsAlignmentFillItsHeroWithHolyWrath(a, { isTheFoesRealmOneHisRealmCrusadesAgainst }),
        `${String(a)}, ${String(isTheFoesRealmOneHisRealmCrusadesAgainst)}`,
      ).toEqual(
        a === 'Divine' && isTheFoesRealmOneHisRealmCrusadesAgainst
          ? { theMeleeLevelsMore: 2, theShareOfHarmMore: 25, theFactorOfHisBlows: 1.25 }
          : null,
      );
});
