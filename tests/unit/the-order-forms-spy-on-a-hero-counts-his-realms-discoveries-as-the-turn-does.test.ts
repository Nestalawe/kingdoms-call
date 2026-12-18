// The order form's Spy on a hero counts the realm's spying discoveries as the turn does (R-167): the shares the form
// asks of src/engine/rules-on-plain-values/ (from the discoveries its report lists, by id) are, for every discovery of
// the content held alone and all of them held together, on every ground, on the coast and off it, the shares the
// discoveries' registry's two runners give resolveSpyOrder ("orderOutcome: a realm's discoveries add to a spy's
// chance" and "… add to spying on a hero", which the player portal may not import); and the chance the turn and the
// form both ask holds its rule: 25% and 10% a Spy level with the shares, rounded down, never under 5% nor over 95%.
//
// Level 1 (unit): the plain-values functions and the registry's runners called on made-up realms and grounds. A lower
// level can't run a function; the order form's own words on a staged report are the-player-pages-order-target-fields-
// on-the-values-handed-them's.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { SAGE_DISCOVERIES_P } from '../../src/content/kingdoms-call-data.ts';
import {
  theChanceASpyReadsAHeroBesideHim,
  theSharesARealmsDiscoveriesAddToASpyOnAHero,
} from '../../src/engine/rules-on-plain-values/a-spy-on-a-hero-his-chance-and-the-shares-his-realms-discoveries-add-where-he-spies.ts';
import { isAProvinceOnTheCoast } from '../../src/engine/rules-on-plain-values/whether-a-province-is-on-the-coast.ts';
import {
  whatARealmsDiscoveriesAddToASpysChance,
  whatARealmsDiscoveriesAddToSpyingOnAHero,
} from '../../src/engine/rules/the-registry-of-discovery-effects.ts';

const THE_GROUNDS = ['plain', 'desert', 'forest', 'mountain', 'jungle', 'sea', undefined];

describe("the order form's shares of a Spy on a hero are the turn's (R-167)", () => {
  test('every discovery held alone, and all held together, on every ground, on the coast and off it', () => {
    const theRealms = [...SAGE_DISCOVERIES_P.map((d) => [{ id: d.id }]), SAGE_DISCOVERIES_P.map((d) => ({ id: d.id }))];
    let theSharesThatCount = 0;
    for (const discoveries of theRealms) {
      for (const theGround of THE_GROUNDS) {
        for (const coastal of [false, true]) {
          const facts = { theGround, isItCoastal: () => coastal, isItTheRealmsHome: () => false };
          const theForms = theSharesARealmsDiscoveriesAddToASpyOnAHero(discoveries, facts);
          const theRealm = { discoveries };
          expect(
            theForms,
            `${discoveries.map((d) => d.id).join(',')} on ${String(theGround)}, coast ${String(coastal)}`,
          ).toEqual({
            toASpysChance: whatARealmsDiscoveriesAddToASpysChance(theRealm, facts),
            toSpyingOnAHero: whatARealmsDiscoveriesAddToSpyingOnAHero(theRealm, facts),
          });
          if (theForms.toASpysChance + theForms.toSpyingOnAHero > 0) theSharesThatCount++;
        }
      }
    }
    // the content holds spying discoveries scoped to grounds and to the coast, so the comparison is not of zeros alone
    expect(theSharesThatCount).toBeGreaterThan(0);
  });
  test('a discovery the report lists by an id the content holds no row of, or no discovery, adds nothing', () => {
    const facts = { theGround: 'forest', isItCoastal: () => true, isItTheRealmsHome: () => false };
    expect(theSharesARealmsDiscoveriesAddToASpyOnAHero([{ id: 'no-such-row' }, null], facts)).toEqual({
      toASpysChance: 0,
      toSpyingOnAHero: 0,
    });
    expect(theSharesARealmsDiscoveriesAddToASpyOnAHero(undefined, facts)).toEqual({
      toASpysChance: 0,
      toSpyingOnAHero: 0,
    });
  });
});

describe('the chance a spy reads a hero beside him', () => {
  test('25% and 10% a Spy level with the shares, rounded down, never under 5% nor over 95%', () => {
    expect(theChanceASpyReadsAHeroBesideHim(1, 0, 0)).toBe(35);
    expect(theChanceASpyReadsAHeroBesideHim(1, 0, 0.5)).toBe(85); // R-167's example: Shadow Couriers
    expect(theChanceASpyReadsAHeroBesideHim(2, 0.4, 0)).toBe(85); // Forgery Arts
    expect(theChanceASpyReadsAHeroBesideHim(1, 0.5, 0.5)).toBe(95);
    expect(theChanceASpyReadsAHeroBesideHim(0, -0.45, 0)).toBe(5);
    expect(theChanceASpyReadsAHeroBesideHim(0, 0.004, 0)).toBe(25);
  });
});

describe('whether a province is on the coast', () => {
  test('land with the sea beside it; the sea itself is not', () => {
    expect(isAProvinceOnTheCoast('plain', ['forest', 'sea'])).toBe(true);
    expect(isAProvinceOnTheCoast('plain', ['forest', undefined])).toBe(false);
    expect(isAProvinceOnTheCoast('sea', ['sea'])).toBe(false);
  });
});
