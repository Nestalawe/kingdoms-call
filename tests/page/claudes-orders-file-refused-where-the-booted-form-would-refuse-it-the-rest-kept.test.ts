// Claude's orders file checked as the player portal's form would (B-17ak1:
// tools/claudes-turns/an-orders-file-checked-as-the-player-portals-form-would.ts, and the booted form's `judge`). On a
// staged report (the world of the balance matrix's scripted-05 as it is made, realm 1's report built by the views),
// one orders file with a planted fault of each kind: a hero not the realm's, a fallen hero (the report staged with
// him fallen), an order not in a hero's list in its phase, and a target the form doesn't offer (in a later phase,
// after a Move the file gives first); then the same file with a hero named otherwise than the report names him. Each is refused with its reason in the game's words; every other
// order is kept to be played, and a refused phase is left at "— Choose —".
// Level 4 (page): two of the refusals are the form's own verdicts, which only the booted portal can give (its order
// lists and target fields are page code, src/ui/player/order-targets.ts); the three a hero's id and name decide are
// held in the same file, on the same staged report.
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';
import { PAGE_DRAWS_AS_IT_LOADS, setupsOf } from '../lib/matrix-game.ts';
import { MAP_SIZES, matrix } from '../../tools/balance/matrix.ts';
import {
  theOrdersFileChecked,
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
const { playerView } = await import('../../src/views/what-each-realm-may-see-of-the-world.ts');
const { buildTurnReport } = await import('../../src/views/turn-report.ts');
for (let i = 0; i < PAGE_DRAWS_AS_IT_LOADS; i++) kcRng();
const world = generateNewGame(setupsOf(spec) as Parameters<typeof generateNewGame>[0], { ...size }, 0, {
  seaPct: spec.seaPct,
}) as unknown as GameState;
const report = JSON.parse(JSON.stringify(buildTurnReport(playerView(structuredClone(world), REALM)))) as Report;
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

let form: Awaited<ReturnType<typeof theBootedOrderForm>>;
let offered: AHerosOfferedOrders[];
let refused: ARefusal[];
let toPlay: WhatTheRealmChose;
let file: AnOrdersFile;
let misnamed: ARefusal[];
const valuesOf = (h: Report, order: string) => {
  const t = offered.find((o) => o.id === h['id'])?.orders.find((o) => o.order === order)?.targets;
  return t && 'choices' in t ? t.choices.map((c) => c.value) : [];
};
const ordersOf = (h: Report) => offered.find((o) => o.id === h['id'])?.orders.map((o) => o.order) ?? [];

beforeAll(async () => {
  form = await theBootedOrderForm();
  offered = await form.offers(report, 1);
  const kingsOnly = ordersOf(king).find((o) => !ordersOf(captain).includes(o));
  const away = valuesOf(captain, 'Move').find((v) => v !== `prov:${String(captain['locationId'])}`);
  const unit = valuesOf(king, 'Recruit Armies')[0];
  if (!kingsOnly || !away || !unit)
    throw new Error('no order only the king gives, no Move away, or nothing to recruit');
  file = {
    names: { [idOf(king)]: nameOf(king), [idOf(captain)]: nameOf(captain), [idOf(third)]: nameOf(third) },
    orders: {
      [idOf(king)]: [{ action: 'Recruit Armies', target: unit }, { action: 'Defend', target: '' }, null, null, null],
      // Move away first; then the king's own order, which a captain's list doesn't hold; then a province no one offers
      [idOf(captain)]: [
        { action: 'Move', target: away },
        { action: kingsOnly, target: '' },
        { action: 'Move', target: 'prov:99999' },
        { action: 'Defend', target: '' },
        null,
      ],
      [idOf(third)]: [{ action: 'Defend', target: '' }, null, null, null, null],
      '99999': [{ action: 'Defend', target: '' }, null, null, null, null],
    },
    plans: {},
    heirPoints: {},
    discoveryChoices: {},
    diplomacy: { '2': 'enemy' },
  };
  ({ refused, toPlay } = await theOrdersFileChecked(form, withAFall, 1, file));
  // the third hero alive, but the file names him otherwise
  const another = { ...file, names: { ...file.names, [idOf(third)]: 'Someone Else' } };
  misnamed = (await theOrdersFileChecked(form, report, 1, another)).refused.filter((r) => r.hero === idOf(third));
}, 30_000);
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

  test('an order not in the hero’s list in its phase, and a target the form doesn’t offer after his Move', () => {
    expect(refusalOf(captain, 1)?.why).toMatch(/^.+ is not among the orders .+ may give in Early Summer$/);
    expect(refusalOf(captain, 2)?.why).toBe(
      `Move "prov:99999" is not a choice the form offers ${nameOf(captain)} in Late Summer`,
    );
    expect(refused.filter((r) => r.hero === idOf(captain)).map((r) => r.phase)).toEqual([1, 2]);
    expect(refused).toHaveLength(4);
  });

  test('every other order is kept as given, a refused phase left at “— Choose —”', () => {
    expect(toPlay.orders[idOf(king)]).toEqual(file.orders[idOf(king)]);
    expect(toPlay.orders[idOf(captain)]).toEqual([
      file.orders[idOf(captain)]?.[0],
      null,
      null,
      { action: 'Defend', target: '' },
      null,
    ]);
    expect(toPlay.diplomacy).toEqual({ '2': 'enemy' });
  });
});
