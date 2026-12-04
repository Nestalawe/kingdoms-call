// Claude's turn tool sends what the player portal's form sends
// (tools/claudes-turns/an-orders-file-checked-as-the-player-portals-form-would.ts and the booted form's `sends`). On a
// staged report (the world of the balance matrix's scripted-05 as it is made, realm 1's report built by the views),
// with a made-up wandering hero who will serve beside the king and a Weak lair realm 1 knows in a province next to
// its captain: one orders file with a Search Lair after a Move (the captain marches, then searches the lair there),
// a hire (the king hires the wanderer in Spring) and the hired hero's own order in Early Summer, and a Search Feature.
// The first two are taken and sent as the form sends them: the Search Lair names the province the march takes him to,
// and the hired hero's card carries his order. The Search Feature is refused with the form's own reason: no hero's
// order list holds it (the target field still reads the old name, but no list offers it); and so is the order of a
// hire card no order made. Then, on the world with the third hero staged as an heir with points to spend: his points,
// a plan (tactics, a battle cry, a duel stance) and a march, sent by the form, equal what the matrix's copy of the form
// builds from the same choices (the copy its own page test holds to the portal), so the heir's points and the plans
// reach the payload as a player's do.
// Level 4 (page): what the form sends is assembled from its DOM (its selects, its hire cards and the province it
// predicts a hero stands in), so only the booted portal can say it; a lower level would test a copy of the form.
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { CharacterIdSchema } from '../../src/schemas/ids-of-provinces-heroes-and-realms.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';
import { PAGE_DRAWS_AS_IT_LOADS, setupsOf } from '../lib/matrix-game.ts';
import { MAP_SIZES, matrix } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import {
  theOrdersFileChecked,
  type AnOrdersFile,
  type ARefusal,
} from '../../tools/claudes-turns/an-orders-file-checked-as-the-player-portals-form-would.ts';
import { theBootedOrderForm } from '../../tools/claudes-turns/the-orders-the-booted-form-offers-a-realms-heroes.ts';
import { theOrdersThePlayerPortalSends } from '../../tools/the-seeded-games-their-setup-and-their-figures/the-orders-the-player-portal-sends.ts';
import type {
  StateTheFormReads,
  WhatTheRealmChose,
} from '../../src/schemas/what-a-realm-chooses-in-the-orders-form-and-the-parts-of-the-saved-state-the-form-reads.ts';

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

// the staging: a wandering hero who will serve beside the king, made from one of the realm's heroes
const staged = structuredClone(world);
const [king, captain, third] = [
  staged.characters.find((c) => c.alive && c.player === REALM && c.isKing),
  ...staged.characters.filter((c) => c.alive && c.player === REALM && !c.isKing),
];
if (!king || !captain || !third) throw new Error('realm 1 has no king and two heroes');
const wanderer = {
  ...structuredClone(captain),
  id: CharacterIdSchema.parse(Math.max(...staged.characters.map((c) => c.id)) + 1),
  name: 'Odo the Drifter',
  player: null,
  armies: [],
  items: [],
  location: king.location,
  alignment: staged.players[REALM]?.alignment ?? captain.alignment,
};
staged.characters.push(wanderer);
staged.world.provinces[king.location]?.characters.push(wanderer.id);
const card = `hired_${String(wanderer.id)}_via_${String(king.id)}_ph0`;
const noCard = `hired_${String(wanderer.id)}_via_${String(third.id)}_ph0`;
const pick = (action: string, target = '') => ({ action, target });

let form: Awaited<ReturnType<typeof theBootedOrderForm>>;
let there: number;
let lair: string;
let refused: ARefusal[];
let sent: Record<string, unknown>;
beforeAll(async () => {
  form = await theBootedOrderForm();
  // a province next to the captain's he may march to, and a Weak lair realm 1 knows there
  const offered = await form.offers(reportOn(staged), 1);
  const moves = offered.find((h) => h.id === captain.id)?.orders.find((o) => o.order === 'Move')?.targets;
  const to = (moves && 'choices' in moves ? moves.choices : [])
    .map((c) => Number(c.value.slice('prov:'.length)))
    .find((id) => id !== captain.location);
  const p = staged.world.provinces.find((q) => q.id === to);
  const like = staged.world.provinces.flatMap((q) => q.features).find((f) => !f.ritualSite);
  if (!p || !like) throw new Error('nowhere for the captain to march, or no lair to copy');
  there = p.id;
  // a lair is named by its place in its province's list
  lair = String(p.features.length);
  const known = structuredClone(like);
  Object.assign(known, { cleared: false, tier: 'Weak', discoveredBy: [REALM] });
  if (known.monster) known.monster.power = 'Weak';
  p.features = [...p.features, known];
  const file: AnOrdersFile = {
    names: { [String(king.id)]: king.name, [String(captain.id)]: captain.name, [String(third.id)]: third.name },
    orders: {
      [String(king.id)]: [pick('Hire Hero', String(wanderer.id)), null, null, null, null],
      [String(captain.id)]: [pick('Move', `prov:${String(there)}`), pick('Search Lair', lair), null, null, null],
      [String(third.id)]: [pick('Search Feature', '0'), null, null, null, null],
      [card]: [null, pick('Rest'), null, null, null],
      [noCard]: [null, pick('Rest'), null, null, null],
    },
    plans: {},
    heirPoints: {},
    discoveryChoices: {},
    diplomacy: {},
  };
  const checked = await theOrdersFileChecked(form, reportOn(staged), 1, file);
  refused = checked.refused;
  sent = checked.sent as Record<string, unknown>;
}, 60_000);
afterAll(() => {
  form.close();
});
const ordersSent = (id: string) => (sent['orders'] as Record<string, Record<string, unknown>[]> | undefined)?.[id];

describe('the tool sends what the booted form sends', () => {
  test('a Search Lair after a Move: taken, and sent naming the province the march takes him to', () => {
    expect(refused.filter((r) => r.hero === String(captain.id))).toEqual([]);
    expect(ordersSent(String(captain.id))?.[1]).toMatchObject({ action: 'Search Lair', target: lair, prov: there });
  });

  test('a hero hired this turn given an order: taken, and his card sent with it', () => {
    expect(refused.filter((r) => r.hero === card || r.hero === String(king.id))).toEqual([]);
    expect(ordersSent(String(king.id))?.[0]).toMatchObject({ action: 'Hire Hero', target: String(wanderer.id) });
    expect(ordersSent(card)?.[1]).toMatchObject({ action: 'Rest' });
  });

  test('a Search Feature (no order list holds it) and a card no order made: refused, each with its reason', () => {
    expect(refused.map((r) => [r.hero, r.phase, r.why])).toEqual([
      [String(third.id), 0, `Search Feature is not among the orders ${third.name} may give in Spring`],
      [noCard, 1, `hero ${noCard} has no orders in the form: no order this turn hires, raises or charms him`],
    ]);
    expect(ordersSent(String(third.id))?.[0]).toMatchObject({ action: 'Defend' });
    expect(ordersSent(noCard)).toBeUndefined();
  });

  test('an heir’s points, a plan and a march: sent as the copy of the form the matrix uses sends them', async () => {
    const withAnHeir = structuredClone(world);
    const heir = withAnHeir.characters.find((c) => c.id === third.id);
    if (!heir) throw new Error('no third hero to stage as heir');
    Object.assign(heir, { _isHeir: true, _pendingSkillAllocation: 4 });
    const chose: WhatTheRealmChose = {
      orders: {
        [String(captain.id)]: [pick('Move', `prov:${String(there)}`), null, null, null, null],
      },
      plans: {
        [String(captain.id)]: {
          tactics: ['FL', 'ME'],
          school: '',
          notes: 'For the Fenmarch!',
          duelStance: 'challenge',
        },
      },
      heirPoints: { [String(heir.id)]: ['melee', 'melee', 'sage'] },
      discoveryChoices: {},
      diplomacy: {},
    };
    const byTheForm = await form.sends(reportOn(withAnHeir), 1, chose);
    const byTheCopy = theOrdersThePlayerPortalSends(withAnHeir as unknown as StateTheFormReads, REALM, 1, chose);
    expect(byTheForm).toEqual(JSON.parse(JSON.stringify(byTheCopy)));
    expect(byTheCopy.kingSkills?.[String(heir.id)]?.pending).toBe(1);
    expect(byTheCopy.encounterPlans[String(captain.id)]?.duelStance).toBe('challenge');
  });

  test('a school, a lead and a declaration the form doesn’t offer: refused, each with its reason; the rest of the plan sent', async () => {
    const id = String(captain.id);
    const file: AnOrdersFile = {
      names: { [id]: captain.name },
      orders: {},
      plans: { [id]: { tactics: ['FL', 'ME'], school: 'white', notes: 'Hold the ford!', duelStance: 'accept' } },
      heirPoints: {},
      discoveryChoices: { rc0_0_1: 'no such lead' },
      diplomacy: { '2': 'enemy' },
    };
    const checked = await theOrdersFileChecked(form, reportOn(staged), 1, file);
    expect(checked.refused.map((r) => [r.hero, r.choice, r.why])).toEqual([
      [id, 'plan', `${captain.name}'s plan: the pre-battle school "white" is not one the form offers him`],
      ['', 'research lead', 'the research lead "no such lead" for rc0_0_1 is not one the form offers'],
      ['', 'declaration', 'the declaration "enemy" toward realm 2 is not one the form offers this turn'],
    ]);
    const plan = (checked.sent as { encounterPlans: Record<string, Record<string, unknown>> }).encounterPlans[id];
    expect(plan).toMatchObject({ tactics: ['FL', 'ME'], notes: 'Hold the ford!', duelStance: 'accept' });
  });
});
