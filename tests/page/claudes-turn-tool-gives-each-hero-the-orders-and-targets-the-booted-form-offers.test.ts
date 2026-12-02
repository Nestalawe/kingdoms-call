// Claude's turn tool's offered orders (B-17aj: tools/claudes-turns/the-orders-the-booted-form-offers-a-realms-heroes.ts;
// Claude's tools' fork 1, option 2: the booted form judges the targets, and the tool holds no copy of it). On a staged
// state (the world of the balance matrix's scripted-05 as it is made, realm 1's report built by the views as Turn 0's
// is), the player portal booted once: each hero the report lists gets each order the form's own function names, every
// one of them in his first phase's order list; Move's targets are the provinces the form lists (each a `prov:` value,
// the hero's own among them, "stay"); the king's Recruit Armies offers its boxes; an order with no target field is
// none; no choice is the list's empty "pick one" line; and no page error. An order a hero's list lacks (Steal, for
// a hero who isn't a thief, and a name no order has), asked of the form, comes back "not in the form". Then the same
// form judges a second report (a hero moved): his Move targets follow him.
// Level 4 (page): the targets live only in the form's page code, which builds them as HTML from the report and the
// orders drafted before (src/ui/player/order-targets.ts); only the booted portal can say what it offers.
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';
import { PAGE_DRAWS_AS_IT_LOADS, setupsOf } from '../lib/matrix-game.ts';
import { MAP_SIZES, matrix } from '../../tools/balance/matrix.ts';
import {
  theBootedOrderForm,
  type AHerosOfferedOrders,
} from '../../tools/claudes-turns/the-orders-the-booted-form-offers-a-realms-heroes.ts';
import { theOrdersTheFormOffersAHero } from '../../src/ui/player/the-order-forms-ledger-practice-note-order-list-and-magic-levels-on-the-orders-handed-them.ts';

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
const reportOn = (state: GameState): Report =>
  JSON.parse(JSON.stringify(buildTurnReport(playerView(structuredClone(state), REALM)))) as Report;
const report = reportOn(world);
const heroesOf = (r: Report) => (Array.isArray(r['characters']) ? r['characters'] : []) as Report[];

let form: Awaited<ReturnType<typeof theBootedOrderForm>>;
let offered: AHerosOfferedOrders[];
beforeAll(async () => {
  form = await theBootedOrderForm();
  offered = await form.offers(report, 1);
}, 20_000);
afterAll(() => {
  form.close();
});
const targetsOf = (h: AHerosOfferedOrders | undefined, order: string) =>
  h?.orders.find((o) => o.order === order)?.targets;
const valuesOf = (t: ReturnType<typeof targetsOf>) => (t && 'choices' in t ? t.choices.map((c) => c.value) : []);

describe('each hero gets the orders and targets the booted form offers', () => {
  test('every hero the report lists, each order the form’s function names, every one in his order list', () => {
    expect(offered.map((h) => h.id)).toEqual(heroesOf(report).map((c) => c['id']));
    for (const h of offered) {
      const c = heroesOf(report).find((x) => x['id'] === h.id);
      expect(h.orders.map((o) => o.order)).toEqual(theOrdersTheFormOffersAHero(report, c));
      expect(h.orders.filter((o) => o.targets.kind === 'not in the form').map((o) => o.order)).toEqual([]);
    }
  });

  test('Move offers the provinces the form lists, the hero’s own among them; the king’s Recruit Armies its boxes', () => {
    for (const h of offered) {
      const here = heroesOf(report).find((x) => x['id'] === h.id)?.['locationId'];
      const move = valuesOf(targetsOf(h, 'Move'));
      expect(move.length, `${h.name}: Move's provinces`).toBeGreaterThan(1);
      expect(move.every((v) => /^prov:\d+$/.test(v))).toBe(true);
      expect(move).toContain(`prov:${String(here)}`);
      expect(targetsOf(h, 'Defend')).toEqual({ kind: 'none' });
    }
    const king = offered.find((h) => heroesOf(report).find((x) => x['id'] === h.id)?.['isKing'] === true);
    expect(targetsOf(king, 'Recruit Armies')?.kind).toBe('boxes');
    expect(valuesOf(targetsOf(king, 'Recruit Armies')).length).toBeGreaterThan(0);
  });

  test('no choice is a list’s empty line', () => {
    const values = offered.flatMap((h) => h.orders.flatMap((o) => valuesOf(o.targets)));
    expect(values.length).toBeGreaterThan(0);
    expect(values.filter((v) => v === '')).toEqual([]);
  });

  test('an order a hero’s list lacks, asked of the form, comes back “not in the form”', async () => {
    const lacking = offered.filter((h) => !h.orders.some((o) => o.order === 'Steal'));
    expect(lacking.length, 'a hero without Steal').toBeGreaterThan(0);
    const asked = await form.offers(report, 1, ['Steal', 'Sing to the Moon']);
    for (const h of lacking) {
      const again = asked.find((x) => x.id === h.id);
      expect(targetsOf(again, 'Steal'), `${h.name}: Steal`).toEqual({ kind: 'not in the form' });
      expect(targetsOf(again, 'Sing to the Moon'), `${h.name}: a name no order has`).toEqual({
        kind: 'not in the form',
      });
      // what he is offered is as before
      expect(again?.orders.slice(0, h.orders.length)).toEqual(h.orders);
    }
  });

  test('the same form judges a second report: a hero moved, his Move targets follow him', async () => {
    const moved = structuredClone(world);
    const hero = moved.characters.find((c) => c.alive && c.player === REALM && !c.isKing);
    const before = valuesOf(
      targetsOf(
        offered.find((h) => h.id === hero?.id),
        'Move',
      ),
    );
    const to = moved.world.provinces.find((p) => p.id !== hero?.location && before.includes(`prov:${String(p.id)}`));
    if (!hero || !to) throw new Error('no hero of realm 1 to move, or nowhere to move him');
    const was = moved.world.provinces[hero.location];
    if (was?.characters) was.characters = was.characters.filter((id) => id !== hero.id);
    to.characters.push(hero.id);
    hero.location = to.id;
    const again = await form.offers(reportOn(moved), 1);
    const after = valuesOf(
      targetsOf(
        again.find((h) => h.id === hero.id),
        'Move',
      ),
    );
    expect(after).toContain(`prov:${String(to.id)}`);
    expect(after).not.toEqual(before);
  });
});
