// Claude's orders file checked as the player portal's form would
// (tools/claudes-turns/an-orders-file-checked-as-the-player-portals-form-would.ts, and the booted form's `judge`). On a
// staged report (the world of the balance matrix's scripted-05 as it is made, realm 1's report built by the views),
// one orders file with a planted fault of each kind: a hero not the realm's, a fallen hero (the report staged with
// him fallen), an order not in a hero's list in its phase, a recruit of a unit the form doesn't offer, and targets
// judged phase by phase: a march in Early Summer offered only from where his Spring march takes him (taken), one
// offered only from where he started (refused), and a province offered from nowhere. A recruit of two units, one box
// each, is taken. Then the same file with a hero named otherwise than the report names him; and an order in a locked
// phase and the orders of a hire card no order made, each refused with its reason (a card's name is not checked: the
// report lists no such hero yet). The file's declaration, which the form doesn't offer on turn 1, is refused once the
// form has sent the rest. A target given to an order that takes none (Rest, whose field is read-only) is refused, not
// written into the field. Every other order is kept to be played, and a refused phase is left at "— Choose —".
// Level 4 (page): the refusals by order list and target are the form's own verdicts, which only the booted portal can
// give (its order lists and target fields are page code, src/ui/player/order-targets.ts); the ones a hero's id and
// name decide are held in the same file, on the same staged report.
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';
import { PAGE_DRAWS_AS_IT_LOADS, setupsOf } from '../lib/matrix-game.ts';
import { MAP_SIZES, matrix } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import {
  theHeroesRefused,
  theOrdersFileChecked,
  thePhasesRefused,
  type AnOrdersFile,
  type ARefusal,
} from '../../tools/claudes-turns/an-orders-file-checked-as-the-player-portals-form-would.ts';
import {
  theBootedOrderForm,
  type AHerosOfferedOrders,
} from '../../tools/claudes-turns/the-orders-the-booted-form-offers-a-realms-heroes.ts';
import type { WhatTheRealmChose } from '../../src/schemas/what-a-realm-chooses-in-the-orders-form-and-the-parts-of-the-saved-state-the-form-reads.ts';

type Report = Record<string, unknown>;
const REALM = 1;
const spec = matrix('A').find((g) => g.id === 'scripted-05');
const size = MAP_SIZES[spec?.realms ?? 0];
if (!spec || !size) throw new Error('no game scripted-05 in set A');
await aStagedTurnOnTheEnginesModules({ seed: spec.seed });
const { kcRng } = await import('../../src/engine/rng.ts');
const { generateNewGame } = await import('../../src/engine/world/generate.ts');
const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
const { buildTurnReport } = await import('../../src/views/turn-report.ts');
for (let i = 0; i < PAGE_DRAWS_AS_IT_LOADS; i++) kcRng();
const world = generateNewGame(setupsOf(spec) as Parameters<typeof generateNewGame>[0], { ...size }, 0, {
  seaPct: spec.seaPct,
}) as unknown as GameState;
const reportOn = (state: GameState): Report =>
  JSON.parse(JSON.stringify(buildTurnReport(playerView(structuredClone(state), REALM)))) as Report;
const report = reportOn(world);
/** The report with hero `id` standing in province `prov` (`prov:N`) instead: where his Spring Move takes him. */
const reportWith = (id: unknown, prov: string): Report => {
  const moved = structuredClone(world);
  const hero = moved.characters.find((c) => c.id === id);
  const to = moved.world.provinces.find((p) => `prov:${String(p.id)}` === prov);
  if (!hero || !to) throw new Error(`no hero ${String(id)} or no ${prov}`);
  const was = moved.world.provinces[hero.location];
  if (was?.characters) was.characters = was.characters.filter((c) => c !== hero.id);
  to.characters.push(hero.id);
  hero.location = to.id;
  return reportOn(moved);
};
const heroes = (Array.isArray(report['characters']) ? report['characters'] : []) as Report[];
// the king and his two heroes, as the world is made
const [king, captain, third] = heroes;
if (king?.['isKing'] !== true || !captain || !third) throw new Error('realm 1 has no king and two heroes');
// a staged fall: the same report, the third hero listed as fallen this turn
const withAFall = structuredClone(report);
const fallen = (withAFall['characters'] as Report[])[2];
if (fallen) fallen['alive'] = false;
const idOf = (c: Report) => String(c['id']);
const nameOf = (c: Report) => String(c['name']);

type Offered = AHerosOfferedOrders[];
let form: Awaited<ReturnType<typeof theBootedOrderForm>>;
let offered: Offered;
let refused: ARefusal[];
let toPlay: WhatTheRealmChose;
let file: AnOrdersFile;
let misnamed: ARefusal[];
let unoffered: ARefusal[];
let aRestWithATarget: ARefusal[];
const valuesIn = (list: Offered, h: Report, order: string) => {
  const t = list.find((o) => o.id === h['id'])?.orders.find((o) => o.order === order)?.targets;
  return t && 'choices' in t ? t.choices.map((c) => c.value) : [];
};
const valuesOf = (h: Report, order: string) => valuesIn(offered, h, order);
const ordersOf = (h: Report) => offered.find((o) => o.id === h['id'])?.orders.map((o) => o.order) ?? [];
/** A province hero `h` may march to from where he starts (the last the form lists, so not the one its field holds
 *  before a choice), one offered only from there, and one offered only from where he starts. */
async function aMarchFrom(h: Report) {
  const here = `prov:${String(h['locationId'])}`;
  for (const to of valuesOf(h, 'Move')
    .filter((v) => v !== here)
    .reverse()) {
    const there = valuesIn(await form.offers(reportWith(h['id'], to), 1), h, 'Move');
    const fromThereOnly = there.find((v) => !valuesOf(h, 'Move').includes(v));
    const fromHereOnly = valuesOf(h, 'Move').find((v) => !there.includes(v) && v !== here);
    if (fromThereOnly && fromHereOnly) return { to, fromThereOnly, fromHereOnly };
  }
  throw new Error(`${nameOf(h)}: no march that changes where he may march next`);
}
const pick = (action: string, target = '') => ({ action, target });

beforeAll(async () => {
  form = await theBootedOrderForm();
  offered = await form.offers(report, 1);
  const kingsOnly = ordersOf(king).find((o) => !ordersOf(captain).includes(o));
  const [unit, another] = valuesOf(king, 'Recruit Armies');
  if (!kingsOnly || !unit || !another) throw new Error('no order only the king gives, or not two units to recruit');
  const captains = await aMarchFrom(captain);
  const kings = await aMarchFrom(king);
  file = {
    names: { [idOf(king)]: nameOf(king), [idOf(captain)]: nameOf(captain), [idOf(third)]: nameOf(third) },
    orders: {
      // two units recruited, one box each; a march to a province no one offers (refused: he stays); a march; then
      // one offered only from where he started
      [idOf(king)]: [
        pick('Recruit Armies', `${unit},${another}`),
        pick('Move', 'prov:99999'),
        pick('Move', kings.to),
        pick('Move', kings.fromHereOnly),
        pick('Defend'),
      ],
      // a march; one offered only from where it takes him; the king's own order, which a captain's list doesn't hold;
      // a province no one offers
      [idOf(captain)]: [
        pick('Move', captains.to),
        pick('Move', captains.fromThereOnly),
        pick(kingsOnly),
        pick('Move', 'prov:99999'),
        pick('Defend'),
      ],
      [idOf(third)]: [pick('Defend'), null, null, null, null],
      '99999': [pick('Defend'), null, null, null, null],
    },
    plans: {},
    heirPoints: {},
    discoveryChoices: {},
    diplomacy: { '2': 'enemy' },
  };
  ({ refused, toPlay } = await theOrdersFileChecked(form, withAFall, 1, file));
  // the third hero alive, but the file names him otherwise
  const another2 = { ...file, names: { ...file.names, [idOf(third)]: 'Someone Else' } };
  misnamed = (await theOrdersFileChecked(form, report, 1, another2)).refused.filter((r) => r.hero === idOf(third));
  // the third hero alive and named, recruiting a unit the form doesn't offer
  const aRecruit = {
    ...file,
    orders: { [idOf(third)]: [pick('Recruit Armies', 'No Such Unit|1'), null, null, null, null] },
  };
  unoffered = (await theOrdersFileChecked(form, report, 1, aRecruit)).refused;
  // the third hero resting with a target, then with none
  const rests = {
    ...file,
    orders: { [idOf(third)]: [pick('Rest', 'prov:4'), pick('Rest'), null, null, null] },
    diplomacy: {},
  };
  aRestWithATarget = (await theOrdersFileChecked(form, report, 1, rests)).refused;
}, 60_000);
afterAll(() => {
  form.close();
});
const refusalOf = (hero: Report | string, phase?: number) =>
  refused.find((r) => r.hero === (typeof hero === 'string' ? hero : idOf(hero)) && r.phase === phase);

describe('an orders file is refused where the booted form would refuse it, the rest kept', () => {
  test('a hero not the realm’s, a fallen one and one named otherwise: all their orders, each with its reason', () => {
    expect(refusalOf('99999')?.why).toBe("hero 99999 is not one of the realm's heroes");
    expect(refusalOf(third)?.why).toBe(`${nameOf(third)} (hero ${idOf(third)}) has fallen and gives no orders`);
    expect(misnamed.map((r) => r.why)).toEqual([
      `the file names hero ${idOf(third)} "Someone Else", but he is ${nameOf(third)} in the report`,
    ]);
    for (const id of ['99999', idOf(third)]) expect(toPlay.orders[id]).toBeUndefined();
  });

  test('an order not in the hero’s list in its phase, and a target the form doesn’t offer', () => {
    expect(refusalOf(captain, 2)?.why).toMatch(/^.+ is not among the orders .+ may give in Late Summer$/);
    expect(refusalOf(captain, 3)?.why).toBe(
      `Move "prov:99999" is not a choice the form offers ${nameOf(captain)} in Fall`,
    );
    expect(refusalOf(king, 1)?.why).toBe(
      `Move "prov:99999" is not a choice the form offers ${nameOf(king)} in Early Summer`,
    );
    expect(unoffered.map((r) => [r.phase, r.why])).toEqual([
      [0, `Recruit Armies "No Such Unit|1" is not a choice the form offers ${nameOf(third)} in Spring`],
      // the file's declaration, which no realm may make on turn 1: the form doesn't take it
      [undefined, 'the declaration "enemy" toward realm 2 is not one the form offers this turn'],
    ]);
  });

  test('a target given to an order whose field is read-only: refused; the same order with none is taken', () => {
    expect(aRestWithATarget.map((r) => [r.phase, r.why])).toEqual([
      [0, `Rest "prov:4" is not a choice the form offers ${nameOf(third)} in Spring`],
    ]);
  });

  test('targets are judged phase by phase, from where the earlier orders take the hero', () => {
    // offered only from his Spring march's end: taken; offered only from where he started: refused (the king's
    // Late Summer march is judged from where he stands, his refused Early Summer march put back)
    expect(refusalOf(captain, 1)).toBeUndefined();
    expect(refusalOf(king, 2)).toBeUndefined();
    expect(refusalOf(king, 3)?.why).toMatch(/^Move "prov:\d+" is not a choice the form offers .+ in Fall$/);
    expect(refused.filter((r) => r.hero === idOf(captain)).map((r) => r.phase)).toEqual([2, 3]);
    expect(refused.filter((r) => r.hero === idOf(king)).map((r) => r.phase)).toEqual([1, 3]);
    // six orders, and the declaration the form doesn't take on turn 1
    expect(refused.filter((r) => r.choice === undefined)).toHaveLength(6);
    expect(refused.filter((r) => r.choice === 'declaration')).toHaveLength(1);
  });

  test('every other order is kept as given, two units’ recruit among them; a refused phase left at “— Choose —”', () => {
    const k = file.orders[idOf(king)] ?? [];
    expect(toPlay.orders[idOf(king)]).toEqual([k[0], null, k[2], null, k[4]]);
    const c = file.orders[idOf(captain)] ?? [];
    expect(toPlay.orders[idOf(captain)]).toEqual([c[0], c[1], null, null, c[4]]);
    expect(toPlay.diplomacy).toEqual({ '2': 'enemy' });
  });

  test('an order in a locked phase, and a card no order made: refused, each with its reason', () => {
    const id = idOf(captain);
    const card = `hired_7_via_${id}_ph1`;
    const given: AnOrdersFile = {
      ...file,
      names: { [id]: nameOf(captain) },
      orders: { [id]: [pick('Defend'), null, null, null, null], [card]: [null, null, pick('Defend'), null, null] },
    };
    expect(
      thePhasesRefused(given, {
        [id]: ['a locked phase', 'taken', 'taken', 'taken', 'taken'],
        [card]: ['taken', 'taken', 'no card in the form', 'taken', 'taken'],
      }).map((r) => [r.hero, r.phase, r.why]),
    ).toEqual([
      [id, 0, `${nameOf(captain)} can give no order in Spring: the form locks it`],
      [card, 2, `hero ${card} has no orders in the form: no order this turn hires, raises or charms him`],
    ]);
    expect(theHeroesRefused(report, given)).toEqual([]);
  });
});
