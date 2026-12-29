// R-569 (the owner's words of 30 December 2026): a hero of a computer Undead realm with no companies and nothing to do
// walks to the realm's land taxed 5 or less to blight it, its garrison raised first; two heroes never choose the same
// land; and none does where the wages could no longer be paid.
// Why: poor land was blighted only where a hero happened to stand: in 72 seeded games a realm held 1.9 blighted
// provinces by turn 18.
// Level 1 (unit): the march and the economy called on the middle of a bot world. Not lower: the walk and the order after
// it show only in the plan the passes write.
import { expect, test } from 'vitest';
import {
  aRealmOf,
  inWords,
  theOrders,
  theStep,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

const BLIGHT = 'blight_land';

/** Lone heroes at the capital of a realm at peace, all its land rich but the provinces taxed as given. */
function heroesAtTheCapital(
  thePoorLand: Record<string, unknown>[],
  { heroes = 1, gold = 60, alignment = 'Undead', tax = 9 } = {},
) {
  const s = aRealmOf(alignment, gold);
  const { b } = s;
  b.G.world.provinces.forEach((p) => {
    Object.assign(p, { features: [], battleGraves: [] });
  });
  [b.X, ...b.ring1].forEach((p) => Object.assign(p, { tax }));
  b.ring2.forEach((p) => {
    b.own(p, 1); // a realm at peace with his: nowhere to march
  });
  const land = thePoorLand.map((more, i) => Object.assign(s.ring(i * 2), more));
  b.hero({ player: 0, at: b.X, king: true, troops: 1 });
  // a court large enough that no hero is sent to look for wanderers
  const lone = Array.from({ length: heroes }, () => b.hero({ player: 0, at: b.X, skills: { necromancy: 3 } }));
  const orders = theOrders(s);
  return { s, land, plans: lone.map((c) => inWords(orders(c))) };
}

test('he walks there and blights it', () => {
  const { s, land, plans } = heroesAtTheCapital([{ tax: 3 }]);
  const plan = plans[0] ?? [];
  const theWay = plan.indexOf(theStep(s, s.b.X, s.b.must(land[0], 'the poor land')));
  expect(theWay).toBeGreaterThanOrEqual(0);
  expect(plan.indexOf(BLIGHT)).toBeGreaterThan(theWay);
});

test('the garrison is raised before the blight', () => {
  const plan = heroesAtTheCapital([{ tax: 3, garrisonArmies: [], armyTypes: ['Garrison'] }]).plans[0] ?? [];
  const theGarrison = plan.findIndex((o) => o.startsWith('recruit Garrison'));
  expect(theGarrison).toBeGreaterThanOrEqual(0);
  expect(plan.indexOf(BLIGHT)).toBeGreaterThan(theGarrison);
});

test('never two blights of one province', () => {
  const all = heroesAtTheCapital([{ tax: 3 }], { heroes: 3 }).plans.flat();
  expect(all.filter((o) => o === BLIGHT)).toHaveLength(1);
});

test("not for land taxed 6, nor without the gold, nor another creed's hero", () => {
  const blights = (...of: Parameters<typeof heroesAtTheCapital>) =>
    heroesAtTheCapital(...of)
      .plans.flat()
      .includes(BLIGHT);
  expect(blights([{ tax: 6 }])).toBe(false);
  expect(blights([{ tax: 3 }], { gold: 0, tax: 0 })).toBe(false);
  expect(blights([{ tax: 3 }], { alignment: 'Evil' })).toBe(false);
});
