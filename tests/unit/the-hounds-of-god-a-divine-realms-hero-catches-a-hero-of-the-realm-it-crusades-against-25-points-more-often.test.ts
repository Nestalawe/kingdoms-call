// The Hounds of God (R-299, R-540): while a Divine realm crusades against a realm it is at war with (R-286), a
// hero serving the Divine realm, whatever his own creed, catches a hero of that realm he chases or Encounters 25 points
// more often: 95% +5% per level of the hunter's Spy −5% per level of the quarry's, within the usual 5% to 100%. With no
// crusade, or a crusade's record but no war, or a realm of another creed holding such a record, the chance is the usual
// 70% and its Spy. The quarry's Vanish hides him from them as from anyone (tests/lib/war-order-cases.ts).
//
// Level 1 (unit): `pursuitCatchChance` and the registry's runner are plain functions of the world and its facts; the
// chase that reads them is played in the war orders' cases (unit and scenario).
import '../lib/the-whole-engine.ts';
import { afterAll, expect, test } from 'vitest';
import {
  aFreshTurnsContextOnTheWorld,
  botWorld,
  loadTheEngineOnItsModules,
  quietEngineLog,
  type TurnContext,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { KC_ALIGNMENTS } from '../../src/content/kingdoms-call-data.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { theChanceMoreARealmsAlignmentGivesItsHeroToCatchHisQuarry } from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';

// the run's seed (npm test sets KC_SEED; the nightly varies it), 1 when none is set
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const engine = await loadTheEngineOnItsModules({ seed: SEED });
const restoreLog = quietEngineLog(engine);
afterAll(restoreLog);
const tc = aFreshTurnsContextOnTheWorld(engine, botWorld(engine, 2, { cols: 10, rows: 6 }, { seaPct: 20 }));
const { pursuitCatchChance: theCatchChanceAsItsModuleExportsIt } =
  await import('../../src/engine/heroes/pursuits-and-the-catch-roll.ts');
const pursuitCatchChance = theCatchChanceAsItsModuleExportsIt as unknown as (
  t: TurnContext,
  c: object,
  q: object,
) => number;
const G = tc.G as unknown as GameState;
const [hunters, quarries] = [G.players[0], G.players[1]];
if (!hunters || !quarries) throw new Error('two realms');
/** A hero of realm `player`, of Spy `spy` and his own creed `alignment`. */
const ch = (player: number, spy: number, alignment = 'Neutral') => ({
  id: 'x' + String(player) + String(spy),
  name: 'X',
  player,
  alignment,
  skills: { spy },
  items: [],
});
/** Realm 0 of `creed`, crusading against realm 1 (or not), the two at war (or at peace). */
const stage = ({ creed = 'Divine', crusade = true, atWar = true } = {}) => {
  hunters.alignment = creed;
  quarries.alignment = 'Evil';
  hunters.crusades = crusade ? [{ against: 1, since: 1 }] : [];
  G.relations = { ...G.relations, '0-1': atWar ? 'enemy' : 'neutral' };
};
const chance = (h: number, q: number, hisOwnCreed?: string) => pursuitCatchChance(tc, ch(0, h, hisOwnCreed), ch(1, q));

test("a hero serving a Divine realm on crusade catches a hero of the quarry's realm 25 points more often, within 5% to 100%", () => {
  stage();
  expect([chance(0, 0), chance(0, 3), chance(2, 5), chance(0, 5), chance(5, 0)]).toEqual([95, 80, 80, 70, 100]);
});

test('whatever his own creed (R-299): a Neutral or an Evil hero serving the Divine realm gains it too', () => {
  stage();
  expect([chance(0, 3, 'Neutral'), chance(0, 3, 'Evil'), chance(0, 3, 'Divine')]).toEqual([80, 80, 80]);
});

test('no crusade, a crusade with no war (R-286), or a realm of another creed: the usual 70%, ±5% a level of Spy', () => {
  stage({ crusade: false });
  expect(chance(0, 3), 'no crusade').toBe(55);
  stage({ atWar: false });
  expect(chance(0, 3), 'at peace').toBe(55);
  stage({ creed: 'Good' });
  expect(chance(2, 0), 'a Good realm with a crusade on its record').toBe(80);
});

test("the runner: only the Divine realm's row gives its hero more, and only against a quarry of a realm it crusades against", () => {
  for (const a of [...KC_ALIGNMENTS, null, undefined] as const)
    for (const isTheQuarrysRealmOneHisRealmCrusadesAgainst of [true, false])
      expect(
        theChanceMoreARealmsAlignmentGivesItsHeroToCatchHisQuarry(a, { isTheQuarrysRealmOneHisRealmCrusadesAgainst }),
        `${String(a)}, ${String(isTheQuarrysRealmOneHisRealmCrusadesAgainst)}`,
      ).toBe(a === 'Divine' && isTheQuarrysRealmOneHisRealmCrusadesAgainst ? 25 : 0);
});
