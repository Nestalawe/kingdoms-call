// A skeletal company that flees or is stranded crumbles and never becomes a mercenary (B-09g item 4, R-215, R-326):
// the risen dead hold together only under a necromancer, so a skeletal company that breaks from a beaten
// guard (erodeGuardSurvivors), or is left behind on ground its realm does not hold when its fleet sails
// (_navalLeaveBehind), crumbles where it stands: no mercenary band of the Undead race, and no grave (R-326). Its living
// companions flee or scatter as mercenaries as before. Each tells its line.
// Staged: a guard of one skeletal and one living company, both rolling flight (the dice fed); and a beaten column's
// skeletal and living companies left on a shore another realm holds. Checked: the mercenaries (the living one alone),
// the province's graves (none), and the lines' words.
// Level 1 (unit): erodeGuardSurvivors and _navalLeaveBehind called directly on staged values, the dice fed (kcRng.use);
// no turn is played. Not lower: the mercenaries and the graves are values the code writes, which a syntax tree can't
// evaluate; not higher: the battle before them adds only more dice.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { erodeGuardSurvivors } from '../../src/engine/battle/hosts-gained-in-a-province.ts';
import { _navalLeaveBehind } from '../../src/engine/units/sea-lift-stranding-and-retreats.ts';
import { theWordsOf } from '../../src/views/prose/the-words-of-each-line.ts';
import type { Army } from '../../src/schemas/saved-game-state.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';

const theDead = (): Army => ({
  type: 'Shieldwall Levies',
  quality: 'Average',
  race: 'Undead',
  unitName: 'the Barrow Levies',
  _isSkeletal: true,
});
const theLiving = (): Army => ({ type: 'Men-at-Arms', quality: 'Average', race: 'Human', unitName: 'the Ash Guard' });

/** A turn's context of the few fields the two read: the mercenaries, and the count their ids are made from. */
const aTurnsContext = () => ({ G: { mercenaries: [] as Army[] }, expectedTurnToRun: 4, _mercIds: { n: 0 } });

test("a beaten guard's skeletal company that breaks ranks crumbles: no mercenary, no grave; the living one flees as one", () => {
  const dead = theDead(),
    living = theLiving();
  const guard = { name: 'Mother Sable', armies: [dead, living] };
  const prov = { id: 12, name: 'Ashvale', terrain: 'plain', neutralDefenders: [dead, living], battleGraves: [] };
  const tc = aTurnsContext();
  const lines: NarrativeLine[] = [];
  // each company's flight die, under its chance: both break ranks
  const dice = [0, 0];
  let drawn = 0;
  const was = kcRng.use(() => dice[drawn++] ?? Number.NaN);
  let kept: Army[];
  try {
    kept = erodeGuardSurvivors(
      ...([
        tc,
        guard,
        prov,
        guard.armies,
        (l: NarrativeLine) => lines.push(l),
        'Sir Holt',
        false,
      ] as unknown as Parameters<typeof erodeGuardSurvivors>),
    );
  } finally {
    kcRng.use(was);
  }
  expect(drawn).toBe(2);
  expect(kept).toEqual([]);
  expect(tc.G.mercenaries.map((m) => `${m.unitName} (${m.race})`)).toEqual(['the Ash Guard (Human)']);
  expect(prov.battleGraves).toEqual([]);
  expect(lines.map((l) => theWordsOf(l))[0]).toMatch(/the Barrow Levies.* crumble to dust in Ashvale\.$/);
});

test('a skeletal company left behind on a shore its realm does not hold crumbles: no mercenary, no grave; the living one scatters', () => {
  const prov = { id: 20, name: 'Fernwick Strand', owner: 1, garrisonArmies: [], battleGraves: [] };
  const tc = aTurnsContext();
  const narrative: NarrativeLine[] = [];
  _navalLeaveBehind(
    ...([
      tc,
      { player: 0 },
      prov,
      [theDead(), theLiving()],
      'there is no room aboard and no friendly ground to fall back to',
      narrative,
      { heroName: 'Captain Vesk', leaderless: false },
    ] as unknown as Parameters<typeof _navalLeaveBehind>),
  );
  expect(tc.G.mercenaries.map((m) => `${m.unitName} (${m.race})`)).toEqual(['the Ash Guard (Human)']);
  expect(prov.battleGraves).toEqual([]);
  const words = narrative.map((l) => theWordsOf(l));
  expect(words.filter((w) => w.includes('crumble'))).toHaveLength(1);
  expect(words.find((w) => w.includes('mercenary'))).not.toContain('Barrow Levies');
});
