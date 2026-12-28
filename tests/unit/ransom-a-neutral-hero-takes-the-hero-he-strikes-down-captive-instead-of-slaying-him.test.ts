// Ransom: a hero taken captive (R-400 to R-404, R-406). A hero of a Neutral realm set to take captives
// (his plan's setting, on unless it says false: R-400) who strikes down the hero of another realm in a fight between two
// heroes (the death's caller says so: R-401) takes him alive instead of slaying him: 1 HP, one magic item to his captor
// at random (R-404), held captive by the captor's realm and hero since this turn, standing with his captor; his host
// falls back, leaderless, to his realm's province nearest him over land. Battlefield Surgery and Fellowship of the Table
// come first (R-403). Never a king, a neutral guard or a wanderer; never by a hero of another creed, a hero set to slay,
// or in a fight of another kind (an assassin's blade, a lair). After a battle his side wins, he takes the beaten
// commander who lost half or more of the companies he led into it (R-402). A captive can't be hunted by an Encounter,
// gives no orders and stands where his captor stands at the phase’s end (his wage, R-406: the ransom scenario's); the
// save’s strict check holds both new fields. Also: a captive is not free. No order is made for him (no Defend
// in place of a missing order, no intent in a phase), a watch he kept lays no ambush, he is not his realm's eyes, his
// captor's realm sees him held (its Encounter list says why, no other order lists him, its report lists him with his
// ransom) and its bots pass him by; taken at sea, his host is dispersed as a fallen hero's is at sea.
// Level 1 (unit): handleHeroDeath, the Encounter's resolver, the order dispatch and the capture's helpers called directly
// on a world the engine makes from a fixed seed, the dice fixed where a roll is read. Not lower: the capture writes the
// world (the hero, his host, his items, the province's garrison), which a static test can't run; the province nearest
// and the half are checked on plain values too. Not higher: a whole turn adds nothing the capture reads but which fight
// it was, which each caller says (the ransom scenario test follows a captive across turns). Every realm's alignment is
// staged (KD-691).
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { disperseDeadCharArmies, handleHeroDeath } from '../../src/engine/heroes/hero-death-and-leaderless-hosts.ts';
import { resolveEncounterCharacterOrder } from '../../src/engine/orders/encounter-and-defend-orders-chasing-a-hero-down-and-keeping-watch.ts';
import { processOrder } from '../../src/engine/orders/order-dispatch-the-checks-before-a-hero-order-and-the-switch.ts';
import { CharacterSchema } from '../../src/schemas/saved-game-state.ts';
import { missingOrdersDefaultToDefendTheOrdersRecordAndTheWarFrontsAtTheStart } from '../../src/engine/turn/before-the-first-phase-war-without-warning-research-choices-messages-move-pools-and-default-defend.ts';
import { actingThisPhase } from '../../src/engine/turn/phase-intents-and-dependency-ordering.ts';
import { runDefendAmbush } from '../../src/engine/units/defend-ride-outs-ambushes-and-reinforcements.ts';
import { updateProvinceMemory } from '../../src/engine/world/province-bookkeeping-and-rallied-garrisons.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { theWordsOf } from '../../src/views/prose/the-words-of-each-line.ts';
import { buildTurnReport } from '../../src/views/turn-report.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { botVisibleCharsIn } from '../../src/engine/bots/intel.ts';
import { aWorld, own, place, theTurnsContext, type Character, type World } from '../lib/a-battle-called-directly.ts';

const SEED = 1;
const A_BLADE = { id: 901, name: 'the Wolf-Tooth Blade', desc: '', lore: '', effect: { stat: 'melee', bonus: 1 } };
// the capture's helpers and the rules on plain values, or null before they are written (so each case fails on its own)
const theCapture = await import('../../src/engine/heroes/ransom-a-hero-taken-captive-and-his-host-sent-home.ts').catch(
  () => null,
);
const thePlainRules =
  await import('../../src/engine/rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts').catch(
    () => null,
  );

/** Hollowmere (realm 0, Druidic unless another creed is given) at war with Brackmoor (realm 1, Neutral unless another
 *  creed is given). Brackmoor's hero Envoy Hale strikes down Hollowmere's hero Sir Aldric (0 HP, carrying the Wolf-Tooth
 *  Blade, leading two companies) in Ashvale, a province of no realm's; a province of Hollowmere's beside it. */
function aFall(opts: { hollowmere?: string; brackmoor?: string; companion?: boolean; surgery?: boolean } = {}) {
  const G: World = aWorld(SEED);
  G.players.forEach(
    (realm, i) => (realm.alignment = i === 0 ? (opts.hollowmere ?? 'Druidic') : (opts.brackmoor ?? 'Neutral')),
  );
  G.relations['0-1'] = 'enemy';
  Object.assign(G.players[0] ?? {}, { name: 'Hollowmere', discoveries: opts.surgery ? [{ id: 'sd36' }] : [] });
  Object.assign(G.players[1] ?? {}, { name: 'Brackmoor' });
  const aldric = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  const hale = G.characters.find((c) => c.alive && c.player === 1 && !c.isKing);
  const king = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  if (!aldric || !hale || !king) throw new Error('the world has no hero of realm 0 or 1, or no king of realm 0');
  const ashvale = G.world.provinces.find((p) => p.terrain !== 'sea' && p.owner === null && p.id !== aldric.location);
  if (!ashvale) throw new Error('no land of no realm');
  for (const c of G.characters) if (c.location === ashvale.id && c.player != null) c.location = king.location;
  place(G, aldric, ashvale);
  place(G, hale, ashvale);
  Object.assign(aldric, {
    name: 'Sir Aldric',
    hp: 0,
    items: [{ ...A_BLADE }],
    armies: [
      { type: 'Spearmen', quality: 'Veteran', unitName: 'Aldric’s Spears' },
      { type: 'Archers', quality: 'Green', unitName: 'Aldric’s Bows' },
    ],
  });
  Object.assign(hale, {
    name: 'Envoy Hale',
    items: [],
    encounterPlan: { tactics: ['ME'], notes: '', duelStance: 'refuse' },
  });
  if (opts.companion) {
    const companion: Character = {
      ...aldric,
      id: Math.max(...G.characters.map((c) => c.id)) + 1,
      name: 'Dame Elin',
      hp: 10,
      items: [],
      armies: [],
    };
    G.characters.push(companion);
    place(G, companion, ashvale);
  }
  return { G, aldric, hale, king, ashvale, tc: theTurnsContext(G) };
}
type AFall = ReturnType<typeof aFall>;
const theItemsOf = (c: Character) => ((c.items ?? []) as { name: string }[]).map((it) => it.name);

/** Sir Aldric struck down by the striker given (Envoy Hale unless another), the dice drawing `draw`. */
function strike(
  S: AFall,
  opts: Record<string, unknown> = { aFightBetweenTwoHeroes: true },
  draw = 0,
  striker?: Character,
) {
  const o: { lines: { fact: { kind: string } }[]; outcome?: string } & Record<string, unknown> = { ...opts, lines: [] };
  const was = kcRng.use(() => draw);
  let died: unknown;
  try {
    died = handleHeroDeath(S.tc as never, S.aldric as never, (striker ?? S.hale) as never, o as never);
  } finally {
    kcRng.use(was);
  }
  return {
    died,
    alive: S.aldric.alive,
    hp: S.aldric['hp'],
    outcome: o.outcome,
    captive: S.aldric['captive'] ?? null,
    kinds: o.lines.map((l) => l.fact.kind),
  };
}

describe('handleHeroDeath: a hero struck down by a Neutral hero set to take captives is taken alive (R-401)', () => {
  test('Sir Aldric is held by Brackmoor and Envoy Hale since this turn, at 1 HP; Hale takes his blade', () => {
    const S = aFall();
    expect(strike(S)).toEqual({
      died: false,
      alive: true,
      hp: 1,
      outcome: 'taken captive',
      captive: { realm: 1, captor: S.hale.id, turn: S.G.turn },
      kinds: ['a hero is taken captive'],
    });
    expect([theItemsOf(S.aldric), theItemsOf(S.hale)]).toEqual([[], ['the Wolf-Tooth Blade']]);
  });
  test('his host falls back, leaderless, to his realm’s province nearest him; he stands with his captor', () => {
    const S = aFall();
    own(S.G, S.ashvale, 0); // Ashvale is Hollowmere's: the nearest, at no distance
    strike(S);
    expect(S.aldric.armies).toEqual([]);
    expect((S.ashvale.garrisonArmies ?? []).map((a) => a.unitName)).toEqual(['Aldric’s Spears', 'Aldric’s Bows']);
    expect(S.aldric.location).toBe(S.hale.location);
    const told = S.tc.turnLog.map((l) => (l['fact'] as { kind: string }).kind);
    expect(told).toContain("a captive's leaderless host falls back to his realm's province");
  });
  test('R-545: the beasts his Wild Hunt bound return to the wild, and his realm is told; the rest of his host falls back', () => {
    const S = aFall();
    own(S.G, S.ashvale, 0);
    (S.aldric.armies as unknown[]).push({
      type: 'Dire Wolves',
      quality: 'Veteran',
      unitName: 'the Grey Pack',
      _wildHuntUntilTurn: 9,
    });
    strike(S);
    expect(S.aldric.armies).toEqual([]);
    expect((S.ashvale.garrisonArmies ?? []).map((a) => a.unitName)).toEqual(['Aldric’s Spears', 'Aldric’s Bows']);
    expect(S.tc.turnLog.map((l) => theWordsOf(l['fact'] as never))).toContain(
      "\u{1F43E} With Sir Aldric taken captive, the Wild Hunt's binding breaks: the Grey Pack (Dire Wolves) slips back into the wild.",
    );
  });
  test.for([
    ['a king', (S: AFall) => Object.assign(S.aldric, { isKing: true })],
    [
      'a striker set to slay (Take captives off)',
      (S: AFall) => Object.assign(S.hale.encounterPlan ?? {}, { takeCaptives: false }),
    ],
    ['a wanderer', (S: AFall) => Object.assign(S.aldric, { player: null })],
  ] as const)('%s: he dies as before', ([, stage]) => {
    const S = aFall();
    stage(S);
    expect(strike(S)).toMatchObject({ died: true, alive: false, outcome: 'died', captive: null });
  });
  test('a striker of another creed: he dies as before', () => {
    expect(strike(aFall({ brackmoor: 'Pagan' }))).toMatchObject({ died: true, outcome: 'died', captive: null });
  });
  test('a fight of another kind (an assassin’s blade, a lair): he dies as before', () => {
    expect(strike(aFall(), {})).toMatchObject({ died: true, outcome: 'died', captive: null });
  });
  test('Fellowship of the Table first (R-403): a Good hero with a companion beside him is carried off, not taken', () => {
    expect(strike(aFall({ hollowmere: 'Good', companion: true }))).toMatchObject({
      outcome: 'carried off',
      captive: null,
    });
  });
  test('Battlefield Surgery first (R-403): saved by it, he is not taken; failing it, he is', () => {
    expect(strike(aFall({ surgery: true }), { aFightBetweenTwoHeroes: true }, 0)).toMatchObject({
      outcome: 'surgery',
      captive: null,
    });
    expect(strike(aFall({ surgery: true }), { aFightBetweenTwoHeroes: true }, 0.999)).toMatchObject({
      outcome: 'taken captive',
    });
  });
});

describe('after a battle his side wins, the beaten commander is taken if he lost half his companies (R-402)', () => {
  test.for([
    [6, 3, true],
    [6, 4, true],
    [6, 2, false],
    [0, 0, false],
  ] as const)('led in %i, lost %i: taken %s', ([ledIn, lost, taken]) => {
    const S = aFall();
    Object.assign(S.aldric, { hp: 10 });
    if (!theCapture) throw new Error('the capture is not written');
    theCapture.theBeatenCommanderIsTakenAfterABattle(S.tc as never, S.hale as never, S.aldric as never, ledIn, lost);
    expect(S.aldric['captive'] != null).toBe(taken);
  });
  test('never a king', () => {
    const S = aFall();
    if (!theCapture) throw new Error('the capture is not written');
    theCapture.theBeatenCommanderIsTakenAfterABattle(S.tc as never, S.hale as never, S.king as never, 6, 6);
    expect(S.king['captive']).toBeUndefined();
  });
});

describe('a captive', () => {
  const taken = () => {
    const S = aFall();
    strike(S);
    return S;
  };
  test('can’t be hunted: an Encounter naming him finds no quarry', () => {
    const S = taken();
    const hunter = S.G.characters.find((c) => c.alive && c.player === 0 && c.id !== S.aldric.id);
    if (!hunter) throw new Error('no hunter');
    const before = S.tc.turnLog.length;
    resolveEncounterCharacterOrder(S.tc as never, hunter as never, 1, String(S.aldric.id), S.ashvale as never);
    const told = S.tc.turnLog.slice(before).map((l) => (l['fact'] as { kind: string }).kind);
    expect(told).toContain('a hunter finds no quarry to hunt down');
    expect(Reflect.get(Object(hunter['_pursuit']), 'active') ?? false).toBe(false);
  });
  test('gives no orders: a Rest sent for him is not carried out', () => {
    const S = taken();
    const before = S.tc.turnLog.length;
    processOrder(S.tc as never, S.aldric as never, { action: 'rest', target: '' } as never, 1);
    expect(S.tc.turnLog.length).toBe(before);
    expect(S.aldric['hp']).toBe(1);
  });
  test('stands where his captor stands at the phase’s end', () => {
    const S = taken();
    const elsewhere = S.G.world.provinces.find((p) => p.terrain !== 'sea' && p.id !== S.ashvale.id);
    if (!elsewhere || !theCapture) throw new Error('no other land, or the capture is not written');
    place(S.G, S.hale, elsewhere);
    theCapture.theCaptivesSettleAtThePhasesEnd(S.tc as never, disperseDeadCharArmies);
    expect(S.aldric.location).toBe(elsewhere.id);
  });
  test('the save’s strict check holds his captivity and a plan’s Take captives', () => {
    const S = taken();
    expect(CharacterSchema.strict().parse(S.aldric).captive).toEqual({ realm: 1, captor: S.hale.id, turn: S.G.turn });
    // (a plan's field the schema doesn't name is dropped, so the setting kept says the schema holds it)
    const hisPlan = { tactics: ['ME'], takeCaptives: false };
    expect(CharacterSchema.strict().parse({ ...S.hale, items: [], encounterPlan: hisPlan }).encounterPlan).toEqual(
      hisPlan,
    );
  });
});

describe('the rules on plain values', () => {
  test('the province of a realm nearest over land: the closest ring, then the lowest id; none in reach, null', () => {
    if (!thePlainRules) throw new Error('the rules are not written');
    // a line 0-1-2-3-4 with a branch 1-5; the realm holds 3, 4 and 5
    const next: Record<number, number[]> = { 0: [1], 1: [0, 2, 5], 2: [1, 3], 3: [2, 4], 4: [3], 5: [1], 6: [] };
    const near = (from: number, held: number[]) =>
      thePlainRules.theProvinceOfARealmNearestOverLand(
        from,
        (p) => held.includes(p),
        (p) => next[p] ?? [],
      );
    expect(near(0, [3, 4, 5])).toBe(5); // two steps away, before 3 (three steps)
    expect(near(2, [3, 5])).toBe(3); // one step, before 5 (two steps)
    expect(near(1, [2, 5])).toBe(2); // a tie at one step: the lowest id
    expect(near(6, [3])).toBeNull();
    expect(near(4, [4])).toBe(4);
  });
  test('whether a hero may take his foe captive, and his plan’s setting (none reads as on)', () => {
    if (!thePlainRules) throw new Error('the rules are not written');
    const { mayAHeroTakeHisFoeCaptive: may, doesAHerosPlanTakeCaptives: plan } = thePlainRules;
    expect(may({ player: 1 }, { player: 0 })).toBe(true);
    expect(may({ player: 1 }, { player: 1 })).toBe(false);
    expect(may({ player: 1 }, { player: 0, isKing: true })).toBe(false);
    expect(may({ player: 1 }, { player: 0, _isNeutralGuard: true })).toBe(false);
    expect(may({ player: 1 }, { player: null })).toBe(false);
    expect(may({ player: 1, captive: { realm: 0 } }, { player: 0 })).toBe(false);
    expect([plan(undefined), plan({}), plan({ takeCaptives: true }), plan({ takeCaptives: false })]).toEqual([
      true,
      true,
      true,
      false,
    ]);
  });
});

describe('a captive is not free (B-09l review): no order, no watch, no sight, and others see him held', () => {
  const taken = () => {
    const S = aFall();
    strike(S);
    return S;
  };
  test('no order is made for him: a missing order becomes no Defend, and he has no intent in a phase', () => {
    const S = taken();
    const turnOrders: Record<string, unknown[]> = {};
    Object.assign(S.G, { turnOrders });
    missingOrdersDefaultToDefendTheOrdersRecordAndTheWarFrontsAtTheStart(S.tc as never);
    const hisOrders = (turnOrders[String(S.aldric.id)] ?? []).filter(Boolean);
    expect(hisOrders).toEqual([]);
    expect(actingThisPhase(S.tc as never, 1).map((c) => c.id)).not.toContain(S.aldric.id);
  });
  test('a watch he kept before is no ambush: a foe marching in is not waylaid by him', () => {
    const S = taken();
    Object.assign(S.aldric, { _defend: { centre: S.ashvale.id, active: true, setPhase: 1 } });
    Object.assign(S.hale, { _enteredProvThisPhase: S.ashvale.id });
    const before = S.tc.turnLog.length;
    runDefendAmbush(S.tc as never, 1);
    const told = S.tc.turnLog.slice(before).map((l) => (l['fact'] as { kind: string }).kind);
    expect(told).not.toContain("the odds of a lone defender's ambush");
  });
  test('he is not his realm’s eyes: Hollowmere neither sees nor records the hero beside him', () => {
    const S = taken();
    expect(playerView(S.G as never, 0).sight.heroThere.has(S.ashvale.id)).toBe(false);
    const seenCharIntel: Record<string, unknown> = {};
    Object.assign(S.G.players[0] ?? {}, { seenCharIntel });
    updateProvinceMemory(S.tc as never, 1);
    expect(Object.keys(seenCharIntel)).not.toContain(String(S.hale.id));
  });
  test('his captor’s realm sees him held: no Encounter, no other order names him, and its report lists him', () => {
    const S = taken();
    const report = buildTurnReport(playerView(S.G as never, 1)) as unknown as {
      encounterTargets: { id: number; untargetable?: string | null }[];
      visibleChars: { id: number }[];
      captivesItHolds?: { id: number; name: string; realm: number; captor: number; price: number; lastTurn: number }[];
    };
    expect(report.encounterTargets.find((x) => x.id === S.aldric.id)?.untargetable).toBe('captive');
    expect(report.visibleChars.map((x) => x.id)).not.toContain(S.aldric.id);
    expect(report.captivesItHolds).toEqual([
      {
        id: S.aldric.id,
        name: 'Sir Aldric',
        realm: 0,
        realmName: 'Hollowmere',
        captor: S.hale.id,
        price: thePlainRules?.theRansomOfACaptive(S.aldric.skills) ?? -1,
        lastTurn: S.G.turn + 3,
      },
    ]);
  });
  test('the bots of his captor’s realm don’t see him as a hero to strike', () => {
    const S = taken();
    const input = theInputAComputerRealmPlansFrom(S.G as never, 1);
    expect(botVisibleCharsIn(input, 1, S.ashvale).map((c) => c.id)).not.toContain(S.aldric.id);
  });
  test('taken at sea, his host is dispersed as a fallen hero’s at sea is, never marched ashore', () => {
    const S = aFall();
    const theSea = S.G.world.provinces.find((p) => p.terrain === 'sea' && p.owner === null);
    if (!theSea) throw new Error('no open sea');
    Object.assign(theSea, { neutralDefenders: [], garrisonArmies: [] });
    place(S.G, S.aldric, theSea);
    place(S.G, S.hale, theSea);
    expect(strike(S).outcome).toBe('taken captive');
    const told = S.tc.turnLog.map((l) => (l['fact'] as { kind: string }).kind);
    expect(told).not.toContain("a captive's leaderless host falls back to his realm's province");
    expect(told).toContain("a fallen hero's armies hold the open sea and claim it for his realm");
    expect((theSea.garrisonArmies ?? []).map((a) => a.unitName)).toEqual(['Aldric’s Spears', 'Aldric’s Bows']);
  });
});
