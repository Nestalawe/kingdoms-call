// 2026-10-13 (item 4, the ruling R-108): in a newly made world no province holds two lairs with the same base name
// ("Wolf Den" and "Wolf Den of Karnholt" share one), and no province holds two of the same guardian. Checked over five
// worlds from 2 realms on 8×5 to the largest size, 10 realms on 20×12 (twice), where the name pools run out and the
// place-qualified names appear. The staged call of the name picker, with every name of its element given out, is the
// GM page's test (tests/page/the-gm-pages-own-lair-names-item-effects-province-units-and-neutral-armies-keep-their-rules.test.ts).
//
// Level 3 (simulation): world generation is one long function (generateNewGame, src/engine/world/generate.ts), and the
// property is over whole worlds; the worlds are made on the engine's modules
// (tests/lib/a-staged-turn-on-the-engines-modules.ts's world) from KC_SEED. The two checks of names and guardians hold
// on any world, by the picker's construction. So do the two guards that the checks read something (since B-31's
// sweep): every land province holds at least two lairs (the province pass deals each two to four), and a world whose
// land lairs outnumber every land lair name there is (each category's and each guardian's own) holds some
// place-qualified names, since no unqualified name is given twice in a world.
//
// Until plan P1-14z this was tests/lair-province-unique.test.js, on the booted GM page; each world check is kept as it
// was, but its counts of what the dice dealt (above).
import { beforeAll, expect, test } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';
import type { AFeature, ANewWorld } from '../lib/the-lair-items-and-the-neutral-armies-a-new-world-deals.ts';
import { timeLimitGivenAsANumber } from '../lib/time-limits.ts';
import { LAIR_POOLS_CAT_P, LAIR_POOLS_MONSTER_P } from '../../src/content/kingdoms-call-data.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
/** Realms, columns and rows: a world each. */
const SIZES: readonly (readonly [realms: number, cols: number, rows: number])[] = [
  [2, 8, 5],
  [4, 12, 8],
  [6, 16, 10],
  [10, 20, 12],
  [10, 20, 12],
];
/** The connectives a place-qualified lair name puts before its province's name (src/engine/names.ts). */
const CONNECTIVES = [
  'of',
  'beneath',
  'under',
  'below',
  'beyond',
  'within',
  'on the marches of',
  'in the shadow of',
  'at the roots of',
  'hard by',
];
/** A lair name's base: without a numbered suffix and without its place-qualifier. */
const baseOf = (name: string, province: string) => {
  const b = name.replace(/ \(\d+\)$/, '');
  for (const c of CONNECTIVES) {
    const s = ` ${c} ${province}`;
    if (b.endsWith(s)) return b.slice(0, -s.length);
  }
  return b;
};

/** Every land lair name there is: each category's land names and each guardian's own. */
const theLandLairNames = new Set<string>([
  ...Object.values(LAIR_POOLS_CAT_P).flatMap((pools) => pools.land),
  ...Object.values(LAIR_POOLS_MONSTER_P).flat(),
]);
/** Each land province holding fewer than two lairs. */
const fewerThanTwo: string[] = [];
/** Each world: its land lairs, and how many of them are place-qualified. */
const theWorlds: { size: string; lairs: number; qualified: number }[] = [];
const nameDup: string[] = [];
const guardDup: string[] = [];

// The five worlds of 2 to 10 realms took about 1.5 s on a laptop; 30 s leaves room for a slow runner.
beforeAll(async () => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  for (const [realms, cols, rows] of SIZES) {
    // `as`: the engine's world, as the checks read it
    const S = sc.world({ realms, cols, rows, seaPct: 25 }).S as unknown as ANewWorld;
    const theWorld = { size: `${String(realms)} realms, ${String(cols)}×${String(rows)}`, lairs: 0, qualified: 0 };
    theWorlds.push(theWorld);
    for (const p of S.world.provinces) {
      if (!p) continue;
      const L = (p.features ?? []).filter(
        (f): f is AFeature => f !== null && f.ritualSite !== true && Boolean(f.monster),
      );
      if (p.terrain !== 'sea') {
        if (L.length < 2) fewerThanTwo.push(`${p.name}: ${String(L.length)}`);
        theWorld.lairs += L.length;
        theWorld.qualified += L.filter((f) => baseOf(f.name, p.name) !== f.name).length;
      }
      const bases = L.map((f) => baseOf(f.name, p.name));
      const guardians = L.map((f) => f.monster?.name);
      if (new Set(bases).size !== bases.length) nameDup.push(`${p.name}: ${L.map((f) => f.name).join(' / ')}`);
      if (new Set(guardians).size !== guardians.length) guardDup.push(`${p.name}: ${guardians.join(' / ')}`);
    }
  }
}, timeLimitGivenAsANumber(30_000).timeout);

test('every land province holds at least two lairs', () => {
  expect(fewerThanTwo).toEqual([]);
});
test('a world whose land lairs outnumber the land lair names runs the pools dry, so place-qualified names appear', () => {
  const dry = theWorlds.filter((w) => w.lairs > theLandLairNames.size);
  expect(
    dry.filter((w) => w.qualified === 0).map((w) => w.size),
    `${String(theLandLairNames.size)} names; ${theWorlds.map((w) => `${w.size}: ${String(w.lairs)} lairs`).join(', ')}`,
  ).toEqual([]);
});
test('no province holds two lairs with one base name', () => {
  expect(nameDup).toEqual([]);
});
test('no province holds two of one guardian', () => {
  expect(guardDup).toEqual([]);
});
