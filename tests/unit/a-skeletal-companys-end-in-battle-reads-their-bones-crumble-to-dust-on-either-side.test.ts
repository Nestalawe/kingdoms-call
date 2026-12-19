// A skeletal company that dies in battle ends in one sentence, the rulebook's: "Their bones crumble to dust." (R-454),
// whichever side it fought on: a hero's host's, cut down or destroyed, and a province's defenders', which wrote no
// sentence at all before. On a free field realm 1 holds with a garrison of skeletal companies alone, realm 0's hero
// attacks with a host five times greater: the garrison is beaten and its companies die (forty of them roll: the odds
// that none dies are negligible). (A garrison that holds loses a company too rarely to stage without luck; its line
// is the same fact with the same flag.)
// Since the review of batch 5, also a skeletal company cut down with no escape, on every side that can be trapped: the
// garrison's survivors pinned on their own ground (its realm's discoveries stood in to spare every company the death
// roll, then every die 0.1, under the 15% a trapped company is cut down at), and in a battle between two heroes' hosts
// the beaten side with nowhere to retreat, attacker or defender (where it could fall back to stood in as nowhere, the
// beaten keeping every company in the battle's fates, then every die 0.1).
// Each company's death line is read from its fact and its words.
// Level 1 (unit): combatVsNPC and combatVsChar called directly (tests/lib/a-battle-called-directly.ts) on a world the
// engine makes from KC_SEED; no turn is played. Not lower: the flag is set where each death roll is narrated, inside
// the battle. Not higher: a whole turn adds orders and dice, and no bot order stages a skeletal garrison alone.
import '../lib/the-whole-engine.ts';
import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  aBattleAgainstTheProvince,
  aBattleBetweenHeroes,
  aFieldAndTheGroundBesideIt,
  attackFrom,
  aWorld,
  type Company,
  companies,
  MELEE_AND_NO_DUEL,
  own,
  place,
  theTurnsContext,
} from '../lib/a-battle-called-directly.ts';
import { theWordsOfABattlesLine } from '../../src/views/prose/the-words-of-a-battles-lines.ts';
import { kcRng } from '../../src/engine/rng.ts';
import * as discoveries from '../../src/engine/discoveries.ts';
import * as fates from '../../src/engine/battle/fates.ts';
import * as retreats from '../../src/engine/units/sea-lift-stranding-and-retreats.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** The dice as they were before a test fixed every die, put back after it. */
const theDice: { was: (() => number) | null } = { was: null };
const everyDieFromNowOn = (die: number) => {
  const was = kcRng.use(() => die);
  theDice.was ??= was;
};
afterEach(() => {
  if (theDice.was) kcRng.use(theDice.was);
  theDice.was = null;
  vi.restoreAllMocks();
});

/** The fates "cut down with no escape" of the companies named, each as its fact's flag, its owner and its words. */
const theCompaniesCutDownWithNoEscape = (narrative: readonly NarrativeLine[], names: ReadonlySet<string>) =>
  narrative.flatMap((line) => {
    const fact = line as unknown as Parameters<typeof theWordsOfABattlesLine>[0];
    return fact.kind === "a unit's fate in the battle" &&
      fact.fate === 'is cut down with no escape' &&
      names.has(fact.theUnit.unitName)
      ? [{ itsBonesCrumble: fact.itsBonesCrumble, owner: fact.theUnit.owner, words: theWordsOfABattlesLine(fact) }]
      : [];
  });

/** Realm 0's hero, leading `attackers`, attacks a field realm 1 (Undead) holds with a garrison of skeletal companies
 *  alone: the battle's lines, whether he won, and the garrison's companies' names. */
function theGarrisonsBattle(garrison: Company[], attackers: Company[]) {
  const G = aWorld(SEED);
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, field, 1);
  const realm = G.players[1];
  if (!realm) throw new Error('no realm 1');
  realm.alignment = 'Undead';
  const skeletal = garrison.map((a) => ({ ...a, _isSkeletal: true }));
  field.neutralDefenders = skeletal;
  field.garrisonArmies = skeletal;
  const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  if (!hero) throw new Error('realm 0 has no hero but its king');
  Object.assign(hero, {
    items: [],
    skills: {},
    hp: 40,
    maxHp: 40,
    armies: attackers,
    encounterPlan: MELEE_AND_NO_DUEL(),
  });
  attackFrom(G, hero, from, field);
  const { narrative, won } = aBattleAgainstTheProvince(theTurnsContext(G), hero, field, null);
  return { narrative, won, names: new Set(skeletal.map((a) => a.unitName)) };
}

/** The death lines of the garrison's companies in theGarrisonsBattle, each as its fact and its words. */
function theGarrisonsDeathLines(garrison: Company[], attackers: Company[]) {
  const { narrative, won, names } = theGarrisonsBattle(garrison, attackers);
  const deaths = narrative.flatMap((line) => {
    const fact = line as unknown as Parameters<typeof theWordsOfABattlesLine>[0];
    return fact.kind === "a unit's fate in the battle" &&
      fact.fate === 'dies' &&
      names.has(fact.theUnit.unitName) &&
      fact.theUnit.owner !== null &&
      'kind' in fact.theUnit.owner
      ? [{ itsBonesCrumble: fact.itsBonesCrumble, words: theWordsOfABattlesLine(fact) }]
      : [];
  });
  return { won, deaths };
}

/** A battle between realm 0's king (attacking) and realm 1's on a free plain, the beaten side's four companies skeletal
 *  and with nowhere to retreat; each company it keeps through the battle's fates is then cut down with no escape (every
 *  die 0.1). The fates of its companies cut down with no escape. */
function theTrappedSkeletonsBetweenHeroes(theBeaten: 'atk' | 'def') {
  const G = aWorld(SEED);
  const { field } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  G.relations['0-1'] = 'enemy';
  const [atk, def] = [0, 1].map((p) => G.characters.find((c) => c.alive && c.player === p && c.isKing));
  if (!atk || !def) throw new Error('no king in realm 0 or 1');
  const bones = companies('Shieldwall Levies', 4, 'Green').map((a) => ({ ...a, _isSkeletal: true }));
  const many = companies('Shieldwall Levies', 40, 'Elite');
  atk['_attackedFrom'] = atk.location;
  for (const [c, armies] of [
    [atk, theBeaten === 'atk' ? bones : many],
    [def, theBeaten === 'def' ? bones : many],
  ] as const) {
    place(G, c, field);
    Object.assign(c, { items: [], skills: {}, armies, encounterPlan: MELEE_AND_NO_DUEL() });
  }
  vi.spyOn(retreats, 'retreatOptions').mockReturnValue([]);
  vi.spyOn(fates, 'rollUnitFates').mockImplementation((force, o) => {
    if (!o.won) everyDieFromNowOn(0.1);
    return { survived: (force ?? []).length, died: 0, promoted: 0, demoted: 0, disbanded: 0, held: 0 };
  });
  const { narrative } = aBattleBetweenHeroes(theTurnsContext(G), atk, def, field);
  return theCompaniesCutDownWithNoEscape(narrative, new Set(bones.map((a) => a.unitName)));
}

describe("a skeletal company's end in battle", () => {
  test('a beaten skeletal garrison: each company that dies, its bones crumble to dust', () => {
    const { won, deaths } = theGarrisonsDeathLines(
      companies('Shieldwall Levies', 40, 'Green'),
      companies('Shieldwall Levies', 200, 'Elite'),
    );
    expect(won).toBe(true);
    expect(deaths.length).toBeGreaterThan(0);
    for (const d of deaths) {
      expect(d.itsBonesCrumble).toBe(true);
      expect(d.words).toMatch(/ Their bones crumble to dust\.$/);
    }
  });
  test('a beaten skeletal garrison pinned on its own ground: each company cut down with no escape, its bones crumble', () => {
    const real = discoveries.theFactorsASidesRealmsDiscoveriesPutOnItsOwnCompaniesFates;
    vi.spyOn(discoveries, 'theFactorsASidesRealmsDiscoveriesPutOnItsOwnCompaniesFates').mockImplementation(
      (tc, realm, side) => {
        const theirs = real(tc, realm, side);
        if (side !== 'def') return theirs;
        // the garrison's realm spares every company the death roll; from then on every die is 0.1
        everyDieFromNowOn(0.1);
        return { ...theirs, onItsChanceOfDeath: () => 0 };
      },
    );
    const { narrative, won, names } = theGarrisonsBattle(
      companies('Shieldwall Levies', 4, 'Green'),
      companies('Shieldwall Levies', 40, 'Elite'),
    );
    expect(won).toBe(true);
    const cut = theCompaniesCutDownWithNoEscape(narrative, names);
    expect(cut).toHaveLength(4);
    for (const c of cut) {
      expect(c.itsBonesCrumble).toBe(true);
      expect(c.words).toMatch(/ are cut down with no escape! Their bones crumble to dust\.$/);
    }
  });
  test.each(['atk', 'def'] as const)(
    'between two heroes, the beaten side (%s) with nowhere to retreat: each skeletal company cut down, its bones crumble',
    (theBeaten) => {
      const cut = theTrappedSkeletonsBetweenHeroes(theBeaten);
      expect(cut).toHaveLength(4);
      for (const c of cut) {
        expect(c.itsBonesCrumble).toBe(true);
        expect(c.words).toMatch(/ are cut down with no escape! Their bones crumble to dust\.$/);
      }
    },
  );
  test('the words: one sentence, as the rulebook says, never "gone forever"', () => {
    expect(
      theWordsOfABattlesLine({
        kind: "a unit's fate in the battle",
        itsSideWon: false,
        fate: 'dies',
        theUnit: {
          kind: 'a unit named with its quality',
          owner: { heroName: 'Morwen', leaderless: false },
          unitName: 'Bone Company',
          type: 'Shieldwall Levies',
          quality: 'Average',
        },
        whomItFaced: null,
        inTheRout: false,
        itsBonesCrumble: true,
      }),
    ).toBe(
      "— Morwen's Bone Company (Shieldwall Levies, Average) were destroyed in the rout! Their bones crumble to dust.",
    );
  });
});
