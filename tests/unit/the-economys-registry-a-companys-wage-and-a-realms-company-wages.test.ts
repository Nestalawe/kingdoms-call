// The economy's registry, a company's wage and a realm's company wages: each runner of its three wage stages of
// turnEnd gives what the inline lines it replaced in Early Winter's wages and the report's forecast gave, on every
// case. A company's
// wage this turn: an Orcish company that took the war-spoils pays half, rounded down, the half golds carried from
// company to company and paid once a whole gold builds up (to within 1e-9), 1 at the least (a company the floor bites
// neither banks nor spends a half gold), and one that took none pays its wage and leaves the carry alone; under its
// leader: a beast a Druid halves pays half, rounded down, 1 at the least; under the Host-Leader: a gold less for each
// company he saves on, none of them below 1g (R-172), the gold saved no more than the wages. Each inline line is
// written here, and the runner is compared with it, the carry company by company over every host of up to four
// companies of 1g to 8g.
// Level 1 (unit): the runners are functions on plain values; a static test can't run them, and Early Winter's cases
// (tests/lib/early-winter-cases.ts) and the report's (tests/unit/realm-reports.test.ts) hold the callers.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import {
  theCompanyWagesUnderTheHostLeader,
  theWageOfACompanyThisTurn,
  theWageOfACompanyUnderItsLeader,
} from '../../src/engine/rules/the-registry-of-the-economys-rules.ts';

const WAGES = Array.from({ length: 41 }, (_, i) => i);

/** Every host of one to four companies, each of 1g to 8g, each taking the war-spoils or not. */
function everyHost(): (readonly [wage: number, tookTheSpoils: boolean])[][] {
  const companies = [1, 2, 3, 4, 5, 6, 7, 8].flatMap((w) => [[w, true] as const, [w, false] as const]);
  const hosts: (readonly [number, boolean])[][] = companies.map((c) => [c]);
  for (let n = 2; n <= 4; n++)
    for (const host of hosts.filter((h) => h.length === n - 1)) for (const c of companies) hosts.push([...host, c]);
  return hosts;
}

test("a company's wage this turn: the Orcish war-spoils' half, its half golds carried company by company, as Early Winter wrote it", () => {
  let hosts = 0;
  // 69,904 hosts, up to four companies each: only a company whose wage or carry differs is written down
  const differ: string[] = [];
  for (const host of everyHost()) {
    hosts += 1;
    let _orcFrac = 0;
    let theCarry = 0;
    host.forEach(([price, tookTheSpoils], i) => {
      let w = price;
      if (tookTheSpoils) {
        const _w0 = w,
          _half = _w0 * 0.5;
        let _wHalf = Math.floor(_half);
        if (_wHalf < 1) {
          _wHalf = 1;
        } else {
          _orcFrac += _half - _wHalf;
          if (_orcFrac >= 1 - 1e-9) {
            _wHalf += 1;
            _orcFrac -= 1;
          }
        }
        w = _wHalf;
      }
      const got = theWageOfACompanyThisTurn({
        theWage: price,
        itTookTheWarSpoilsThisTurn: tookTheSpoils,
        theHalfGoldsCarried: theCarry,
      });
      theCarry = got.theHalfGoldsCarried;
      if (!Object.is(got.theWage, w))
        differ.push(`${JSON.stringify(host)}: company ${String(i)}'s wage is ${String(got.theWage)}, not ${String(w)}`);
      if (!Object.is(theCarry, _orcFrac))
        differ.push(
          `${JSON.stringify(host)}: the carry after company ${String(i)} is ${String(theCarry)}, not ${String(_orcFrac)}`,
        );
    });
  }
  expect(differ.slice(0, 10), `${String(differ.length)} differ (the first ten)`).toEqual([]);
  expect(hosts).toBe(16 + 16 ** 2 + 16 ** 3 + 16 ** 4);
  // the reported case (2026-09-27): four 3g companies and a 4g one, 16g, pay 8g
  let theCarry = 0;
  const paid = [3, 3, 3, 3, 4].map((theWage) => {
    const got = theWageOfACompanyThisTurn({
      theWage,
      itTookTheWarSpoilsThisTurn: true,
      theHalfGoldsCarried: theCarry,
    });
    theCarry = got.theHalfGoldsCarried;
    return got.theWage;
  });
  expect(paid).toEqual([1, 2, 1, 2, 2]);
  // a 1g company pays 1 and leaves the carry as it was; one that took none, its wage and the carry
  expect(theWageOfACompanyThisTurn({ theWage: 1, itTookTheWarSpoilsThisTurn: true, theHalfGoldsCarried: 0.5 })).toEqual(
    { theWage: 1, theHalfGoldsCarried: 0.5 },
  );
  expect(
    theWageOfACompanyThisTurn({ theWage: 5, itTookTheWarSpoilsThisTurn: false, theHalfGoldsCarried: 0.5 }),
  ).toEqual({ theWage: 5, theHalfGoldsCarried: 0.5 });
});

test("a company's wage under its leader: a beast a Druid halves pays half, rounded down, 1 at the least", () => {
  for (const wage of WAGES)
    for (const itIsABeastADruidHalves of [true, false])
      expect(
        theWageOfACompanyUnderItsLeader({ theWage: wage, itIsABeastADruidHalves }),
        `${String(wage)}, a beast a Druid halves ${String(itIsABeastADruidHalves)}`,
      ).toBe(itIsABeastADruidHalves ? Math.max(1, Math.floor(wage * 0.5)) : wage);
  expect(theWageOfACompanyUnderItsLeader({ theWage: 7, itIsABeastADruidHalves: true })).toBe(3);
  expect(theWageOfACompanyUnderItsLeader({ theWage: 1, itIsABeastADruidHalves: true })).toBe(1);
});

test("a realm's company wages under its Host-Leader: a gold less for each company he saves on, none below 1g (R-172)", () => {
  // every host he leads of one to three companies of 1g to 8g, under realm wages of 0g, 5g and 40g: 1g off each
  // company that pays more than 1g, the gold saved no more than the wages
  const theHosts: number[][] = [[]];
  for (let n = 1; n <= 3; n++)
    for (const host of theHosts.filter((h) => h.length === n - 1))
      for (let w = 1; w <= 8; w++) theHosts.push([...host, w]);
  for (const theWages of theHosts) {
    const theGold = theWages.filter((w) => w > 1).length;
    for (const wages of [0, 5, 40])
      expect(
        theCompanyWagesUnderTheHostLeader({ theCompanyWages: wages, theWagesOfTheCompaniesHeSavesOn: theWages }),
        `${String(wages)}g, his companies ${theWages.join('g, ')}g`,
      ).toEqual({ theGoldSaved: Math.min(wages, theGold), theWagesLeft: Math.max(0, wages - theGold) });
  }
  expect(
    theCompanyWagesUnderTheHostLeader({ theCompanyWages: 10, theWagesOfTheCompaniesHeSavesOn: [3, 3, 3] }),
  ).toEqual({
    theGoldSaved: 3,
    theWagesLeft: 7,
  });
  // a skeleton (1g) under him still pays 1g (R-172)
  expect(theCompanyWagesUnderTheHostLeader({ theCompanyWages: 4, theWagesOfTheCompaniesHeSavesOn: [1, 3] })).toEqual({
    theGoldSaved: 1,
    theWagesLeft: 3,
  });
});
