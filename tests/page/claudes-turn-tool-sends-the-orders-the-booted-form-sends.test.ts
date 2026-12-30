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
// Then, on a world with the realm's three heroes together at home (two known lairs there, two companies in the garrison,
// two with the captain, two with the third, White Magic for the captain, the realm Pagan with its ritual site woken):
// each order's second field and each kind of tick box. Taken and sent as the form sends them: Bless Province on a
// province named, two lairs' rumours, one garrison company of two picked up, one company of two handed to a named hero,
// a Rite of Blood's sacrifice and the company it empowers, and a spell whose second field the file leaves out (the
// form's own default). Refused, each with its reason: a province out of the spell's reach, a company he doesn't lead, a
// second field on an order that has none, and a company marked in the rite that isn't there. And what the form offers
// for each of these, second choices included, as offered.json lists them.
// Then the two lists that write an order's hidden target: where Recruit Armies musters its companies (the hero himself,
// a comrade beside him, the garrison) and what Equip Items puts in each slot. Each is offered by name, given and sent as
// the form sends it; one the file leaves out stays as the form has it; a comrade who isn't there, and an item no slot
// lists, or one too many for its slot, are refused.
// Then a fight plan's own choices, on reports of a Good realm and a Neutral one: a tactic that casts a named spell, a
// pre-battle school, the Victor's Choice and Take captives turned off, each sent as the form sends it; and refused,
// each with its reason, a spell of a school the hero lacks, a Victor's Choice the form doesn't list, and either choice
// in a realm whose form has no field for it.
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
import {
  theBootedOrderForm,
  type AHerosOfferedOrders,
} from '../../tools/claudes-turns/the-orders-the-booted-form-offers-a-realms-heroes.ts';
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

describe('an order’s second field and its tick boxes, wherever the form draws them', () => {
  const home = king.location;
  const together = structuredClone(world);
  const [k, c, t] = [king, captain, third].map((h) => together.characters.find((x) => x.id === h.id));
  const itsHome = together.world.provinces[home];
  const realm = together.players[REALM];
  const aLair = together.world.provinces.flatMap((q) => q.features).find((f) => !f.ritualSite && f.monster);
  if (!k || !c || !t || !itsHome || !realm || !aLair) throw new Error('no realm 1 to stage together at home');
  const aCompany = (unitName: string) => ({
    ...{ type: 'Yeoman Longbows', quality: 'Average', race: 'Human' },
    unitName,
  });
  for (const h of [c, t]) {
    const was = together.world.provinces[h.location];
    if (was) was.characters = was.characters.filter((id) => id !== h.id);
    h.location = home;
    itsHome.characters.push(h.id);
  }
  c.skills = { ...c.skills, white: 1 };
  c.armies = [aCompany('The Fen Bows'), aCompany('The Moss Bows')];
  t.armies = [aCompany('The Reed Bows'), aCompany('The Salt Bows')];
  itsHome.garrisonArmies = [aCompany('The Gate Bows'), aCompany('The Wall Bows')];
  realm.alignment = 'Pagan';
  const known = (name: string) => ({ ...structuredClone(aLair), name, cleared: false, discoveredBy: [REALM] });
  itsHome.features = [
    known('The Old Den'),
    known('The Low Den'),
    { ...known('The Grey Ring'), monster: null, ritualSite: true, sacredTo: REALM },
  ] as typeof itsHome.features;
  const [kings, captains, thirds] = [String(k.id), String(c.id), String(t.id)];
  const withSecond = (action: string, target: string, extra: string) => ({ action, target, extra });
  let next: string;
  let refusedOf: ARefusal[];
  let sentOf: Record<string, Record<string, unknown>[]>;
  let offered: AHerosOfferedOrders[];
  const targetsOf = (id: string, order: string) =>
    offered.find((h) => String(h.id) === id)?.orders.find((o) => o.order === order)?.targets;
  beforeAll(async () => {
    const report = reportOn(together);
    offered = await form.offers(report, 1);
    // a province beside home, which the captain may march to or cast on
    const marches = targetsOf(captains, 'Move');
    next =
      (marches && 'choices' in marches ? marches.choices : [])
        .map((x) => x.value.slice('prov:'.length))
        .find((id) => id !== String(home)) ?? '';
    const checked = await theOrdersFileChecked(form, report, 1, {
      names: { [kings]: k.name, [captains]: c.name, [thirds]: t.name },
      orders: {
        [kings]: [pick('Hunting Rumours', '0,1'), pick('Pick Up Army', 'g:1'), withSecond('Rest', '', '7'), null, null],
        [captains]: [
          withSecond('Cast Spell', 'Bless Province', '99999'),
          withSecond('Cast Spell', 'Bless Province', next),
          withSecond('Leave/Transfer Army', 'The Moss Bows', thirds),
          withSecond('Leave/Transfer Army', 'The Lost Bows', thirds),
          pick('Leave/Transfer Army', 'all'),
        ],
        [thirds]: [
          withSecond('Perform Rite', 'Blood Offering', 'S:9|E:0'),
          withSecond('Perform Rite', 'Blood Offering', 'S:1|E:0'),
          null,
          null,
          null,
        ],
      },
      plans: {},
      heirPoints: {},
      discoveryChoices: {},
      diplomacy: {},
    });
    refusedOf = checked.refused;
    sentOf = (checked.sent as { orders: typeof sentOf }).orders;
  }, 60_000);
  test('each second field and each box ticked: sent as the form sends them', () => {
    expect(sentOf[kings]?.[0]).toMatchObject({ action: 'Hunting Rumours', target: '0,1' });
    expect(sentOf[kings]?.[1]).toMatchObject({ action: 'Pick Up Army', target: 'g:1' });
    expect(sentOf[captains]?.[1]).toMatchObject({ action: 'Cast Spell', target: 'Bless Province', extra: next });
    expect(sentOf[captains]?.[2]).toMatchObject({ target: 'The Moss Bows', extra: thirds });
    expect(sentOf[thirds]?.[1]).toMatchObject({ target: 'Blood Offering', extra: 'S:1|E:0' });
  });

  test('a second field left out stays as the form has it: all his companies to the garrison', () => {
    expect(sentOf[captains]?.[4]).toMatchObject({ action: 'Leave/Transfer Army', target: 'all', extra: '-1' });
  });

  test('a second choice, a box or a mark the form doesn’t offer: refused, each with its reason', () => {
    expect(refusedOf.map((r) => [r.hero, r.phase, r.why])).toEqual(
      expect.arrayContaining([
        [kings, 2, `Rest with "7" is not a choice the form offers ${k.name} in Late Summer`],
        [captains, 0, `Cast Spell "Bless Province" with "99999" is not a choice the form offers ${c.name} in Spring`],
        [captains, 3, `Leave/Transfer Army "The Lost Bows" is not a choice the form offers ${c.name} in Fall`],
        [thirds, 0, `Perform Rite "Blood Offering" with "S:9|E:0" is not a choice the form offers ${t.name} in Spring`],
      ]),
    );
    expect(refusedOf).toHaveLength(4);
  });

  test('what the form offers: the boxes wherever it draws them, and each order’s or spell’s second choices', () => {
    const choices = (id: string, order: string) => {
      const targets = targetsOf(id, order);
      return targets && 'choices' in targets ? targets.choices : [];
    };
    expect(targetsOf(kings, 'Hunting Rumours')?.kind).toBe('boxes');
    expect(choices(kings, 'Hunting Rumours').map((x) => x.value)).toEqual(['0', '1']);
    expect(choices(kings, 'Pick Up Army').map((x) => x.value)).toEqual(['all', 'g:0', 'g:1']);
    expect(choices(captains, 'Leave/Transfer Army').map((x) => x.value)).toEqual([
      'all',
      'The Fen Bows',
      'The Moss Bows',
    ]);
    const handOver = targetsOf(captains, 'Leave/Transfer Army');
    expect((handOver && 'second' in handOver ? (handOver.second ?? []) : []).map((x) => x.value)).toEqual(
      expect.arrayContaining(['-1', kings, thirds]),
    );
    const bless = choices(captains, 'Cast Spell').find((x) => x.value === 'Bless Province');
    expect(bless?.second?.map((x) => x.value)).toEqual(expect.arrayContaining([String(home), next]));
    expect(targetsOf(kings, 'Rest')).toEqual({ kind: 'none' });
  });
});

describe('where recruits muster, and what an Equip Items puts in each slot', () => {
  const home = king.location;
  const armed = structuredClone(world); // the third hero starts there, beside the king
  const [k, c] = [king, captain].map((h) => armed.characters.find((x) => x.id === h.id));
  const itsHome = armed.world.provinces[home];
  if (!k || !c || !itsHome) throw new Error('no realm 1 to stage with its captain at home');
  const was = armed.world.provinces[c.location];
  if (was) was.characters = was.characters.filter((id) => id !== c.id);
  c.location = home;
  itsHome.characters.push(c.id);
  const anItem = (name: string, slot: string, equipped: boolean) => ({ name, slot, bonus: { tactical: 1 }, equipped });
  c.items = [
    anItem('The Ash Spear', 'weapon', true),
    anItem('The Birch Bow', 'weapon', false),
    anItem('The Grey Cloak', 'cloak', true),
    anItem('The First Ring', 'ring', true),
    anItem('The Second Ring', 'ring', true),
    anItem('The Third Ring', 'ring', false),
  ] as unknown as typeof c.items;
  const [kings, captains] = [String(k.id), String(c.id)];
  let offered: AHerosOfferedOrders[];
  let refusedOf: ARefusal[];
  let sentOf: Record<string, Record<string, unknown>[]>;
  let units: string[];
  const targetsOf = (id: string, order: string) =>
    offered.find((h) => String(h.id) === id)?.orders.find((o) => o.order === order)?.targets;
  beforeAll(async () => {
    const report = reportOn(armed);
    offered = await form.offers(report, 1);
    const recruits = targetsOf(kings, 'Recruit Armies');
    // a company of three kinds, so no phase asks for one an earlier phase raised
    const listed = (recruits && 'choices' in recruits ? recruits.choices : []).map((x) => x.value);
    units = [...new Set(listed)].slice(0, 3);
    if (units.length < 3) throw new Error('not three kinds of company to recruit');
    const checked = await theOrdersFileChecked(form, report, 1, {
      names: { [kings]: k.name, [captains]: c.name },
      orders: {
        [kings]: [
          pick('Recruit Armies', `${String(units[0])},to:99999`),
          pick('Recruit Armies', `${String(units[0])},to:garrison`),
          pick('Recruit Armies', `to:${captains},${String(units[1])}`),
          pick('Recruit Armies', `${String(units[2])},to:self`),
          pick('Recruit Armies', 'to:garrison'),
        ],
        [captains]: [
          pick('Equip Items', 'The Third Ring,The Birch Bow'),
          pick('Equip Items', ''),
          pick('Equip Items', 'The Lost Helm'),
          pick('Equip Items', 'The Ash Spear,The Birch Bow'),
          pick('Equip Items', 'The Second Ring,The Third Ring,The Grey Cloak'),
        ],
      },
      plans: {},
      heirPoints: {},
      discoveryChoices: {},
      diplomacy: {},
    });
    refusedOf = checked.refused;
    sentOf = (checked.sent as { orders: typeof sentOf }).orders;
  }, 60_000);

  test('Recruit Armies lists where its companies may muster: himself, a comrade beside him, the garrison', () => {
    const recruits = targetsOf(kings, 'Recruit Armies');
    const places = recruits?.kind === 'boxes' ? (recruits.musterTo ?? []) : [];
    expect(places.map((x) => x.value)).toEqual(['to:self', `to:${captains}`, `to:${String(third.id)}`, 'to:garrison']);
    expect(places[1]?.label).toContain(c.name);
    // no other order's boxes have such a list
    const others = offered.flatMap((h) => h.orders).filter((o) => o.order !== 'Recruit Armies');
    expect(others.filter((o) => 'musterTo' in o.targets)).toEqual([]);
  });

  test('recruits muster where the file says, and with the hero himself where it says so', () => {
    expect([1, 2, 3].map((phase) => sentOf[kings]?.[phase]?.['target'])).toEqual([
      `${String(units[0])},to:garrison`,
      `${String(units[1])},to:${captains}`,
      units[2],
    ]);
  });

  test('Equip Items lists each slot he has something for, once for each item the slot holds, with its items', () => {
    const equips = targetsOf(captains, 'Equip Items');
    const slots = equips?.kind === 'slots' ? equips.slots : [];
    expect(slots.map((s) => [s.slot, s.choices.map((x) => x.value)])).toEqual([
      ['weapon', ['The Ash Spear', 'The Birch Bow']],
      ['cloak', ['The Grey Cloak']],
      ['ring', ['The First Ring', 'The Second Ring', 'The Third Ring']],
      ['ring', ['The First Ring', 'The Second Ring', 'The Third Ring']],
    ]);
    // a hero who carries nothing to wear is offered no slot
    expect(targetsOf(kings, 'Equip Items')).toEqual({ kind: 'none' });
  });

  test('he puts on the items the file names and no other; with none named, what the form shows', () => {
    const worn = (phase: number) => String(sentOf[captains]?.[phase]?.['target']).split(',').sort();
    expect(worn(0)).toEqual(['The Birch Bow', 'The Third Ring']);
    expect(worn(4)).toEqual(['The Grey Cloak', 'The Second Ring', 'The Third Ring']);
    expect(worn(1).length).toBeGreaterThan(0);
  });

  test('a comrade not beside him, no company named, an item no slot lists or one too many for its slot: refused', () => {
    expect(refusedOf.map((r) => [r.hero, r.phase, r.why])).toEqual([
      [kings, 0, `Recruit Armies "${String(units[0])},to:99999" is not a choice the form offers ${k.name} in Spring`],
      [kings, 4, `Recruit Armies "to:garrison" is not a choice the form offers ${k.name} in Early Winter`],
      [captains, 2, `Equip Items "The Lost Helm" is not a choice the form offers ${c.name} in Late Summer`],
      [captains, 3, `Equip Items "The Ash Spear,The Birch Bow" is not a choice the form offers ${c.name} in Fall`],
    ]);
  });
});

describe('a fight plan’s Victor’s Choice, its Take captives and a tactic that casts a named spell', () => {
  const id = String(captain.id);
  const aRealm = (alignment: string) => {
    const state = structuredClone(world);
    const realm = state.players[REALM];
    const caster = state.characters.find((c) => c.id === captain.id);
    if (!realm || !caster) throw new Error('no realm 1 to stage with a caster');
    realm.alignment = alignment;
    caster.skills = { ...caster.skills, white: 2 };
    return reportOn(state);
  };
  const fights = { tactics: ['FL', 'CA:Holy Symbol', 'ME'], school: 'white', notes: 'Stand!', duelStance: 'accept' };
  const planned = async (alignment: string, plan: AnOrdersFile['plans'][string]) => {
    const checked = await theOrdersFileChecked(form, aRealm(alignment), 1, {
      names: { [id]: captain.name },
      orders: {},
      plans: { [id]: plan },
      heirPoints: {},
      discoveryChoices: {},
      diplomacy: {},
    });
    const plans = (checked.sent as { encounterPlans: Record<string, Record<string, unknown>> }).encounterPlans;
    return { why: checked.refused.map((r) => r.why), plan: plans[id] };
  };

  test('a Good realm’s plan with a spell tactic, its school and a Victor’s Choice: sent whole', async () => {
    const { why, plan } = await planned('Good', { ...fights, victorsChoice: 'mercy' });
    expect(why).toEqual([]);
    expect(plan).toMatchObject({
      tactics: expect.arrayContaining(['CS:white']) as unknown,
      victorsChoice: 'mercy',
      duelStance: 'accept',
    });
    expect((plan?.['tactics'] as string[]).filter((t) => t !== 'CS:white')).toEqual(fights.tactics);
  });

  test('a Neutral realm’s plan that takes no captives: sent so', async () => {
    const { why, plan } = await planned('Neutral', { ...fights, takeCaptives: false });
    expect(why).toEqual([]);
    expect(plan?.['takeCaptives']).toBe(false);
  });

  test('a choice or a spell the form doesn’t offer him: refused, each with its reason; the rest of the plan sent', async () => {
    const good = await planned('Good', {
      ...fights,
      tactics: ['FL', 'CA:Fireball', 'ME'],
      victorsChoice: 'plunder',
      takeCaptives: true,
    });
    expect(good.why).toEqual([
      `${captain.name}'s plan: the form sends the tactics FL, ME, not FL, CA:Fireball, ME: a tactic it doesn't offer him is left out`,
      `${captain.name}'s plan: the Victor's Choice "plunder" is not one the form offers him`,
      `${captain.name}'s plan: the form offers him no Take captives choice`,
    ]);
    const neutral = await planned('Neutral', { ...fights, victorsChoice: 'mercy' });
    expect(neutral.why).toEqual([`${captain.name}'s plan: the Victor's Choice "mercy" is not one the form offers him`]);
    expect(neutral.plan?.['duelStance']).toBe('accept');
  });
});
