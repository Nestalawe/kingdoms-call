// processOrder itself (plan P1-08j9: src/engine/orders/, lifted out of resolveTurn), called directly on the engine's
// modules (since P1-14m; the bare vm before) on the middle of a bot world
// (lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts). First the cases
// scenario/order-dispatch-in-a-whole-turn.test.ts plays through a whole turn (lib/order-dispatch-cases.ts), here one
// phase at a time, the heroes in the turn's own order of a phase (phaseInitCompare), with the same dice; then, with
// every order's own function stood in (each by a recorder for the test's length, vi.spyOn on its module), what
// processOrder hands each one: every order name the game knows reaches its own function, once, with the values it
// reads; and what the cases leave to a direct call: a hero fallen or with no order, the log's context after each
// refusal, the battle lock's foes one by one (a stale flag, a leaderless host, a wanderer, a neutral garrison), each
// charm refusal and each mastery's once-a-turn charge, the Forced March's slip, a spell item's cast, a bot's Practice
// read from the season's start, a bot's Search on a save missing his HP. Properties (fast-check): at most one order
// function runs for any order, and none after a refusal; a mastery runs at most once a turn; a bot's switched Practice
// never names a skill at 5.
// Level 1: one function, called with what the phase loop hands it.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// `processOrder` itself (P1-08j9), called directly: the whole-turn cases one phase at a time (the heroes in the phase's
// own order, `phaseInitCompare`); then, with every order's own function stood in by a recorder (vi.spyOn on its
// module), what it hands each: every order name the game knows reaches its own function once with the values it reads
// (so none is left without a resolver in the hero orders' registry), a name in capitals or with spaces, an unknown,
// empty or missing name as a Defend, a name every object holds as a key (`constructor`) as nothing (no resolver of the
// registry's, P1-10z), a missing target or extra as empty, a wanderer with no realm, the log's context his while the
// order runs; no hero, a fallen one or no order does nothing; the superseded order (the leader named, or "another
// hero"); the battle lock's foes one by one (an enemy, a wanderer, a leaderless host: held; a fallen enemy, one with no
// companies or elsewhere, an ally, his own realm's: not), a neutral garrison (not on his own ground), the line's
// fields, a stale flag, no companies, every other order; each kind's own row, and the rows' sets (the masteries, a
// seized hero's refusals, the cast of a mastery spell, the battle lock) the engine's (B-06an: the checks before an
// order read its row); each charm refusal (and not spent, and told before a spent mastery); a hero under a charm this
// turn not released and his spell item not cast; a mastery order or spell refused to a hero who joined this turn (and
// to a seized one: its spell too), not to one who joined earlier; each mastery's charge to this turn and second
// refusal; the Forced March (handed on to slip, refused below March 7 or with no skills in the save, still spent); a
// spell item by id, number or name (and an unknown spell, another power, none, one not carried); a bot's Practice read
// from the season's start, a comrade's level too, a fallen or idle comrade, the order copied not changed, a fleet to
// drill, a player's hero, a wanderer or no skill named; a bot's Search on a save missing his HP. each mastery's level
// as a number (P1-11d11: a hero one level short of the 20 refused, told; one at it not refused); Properties: at most
// one order function runs for any order and none after a refusal, which clears the log's context; a mastery runs at
// most once a turn however five seasons are given; a bot's switched Practice names a skill below 5, or is a Defend.
// Planted faults: in the PR (P1-08j9)
import fc from 'fast-check';
import { describe, expect, test, vi, type MockInstance } from 'vitest';
import { companies, item } from '../lib/item-and-army-order-cases.ts';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  recordExperienceRolls,
  withCaseDice,
  type Board,
  type Character,
  type HeroSpec,
  type Line,
  type Order,
  type Province,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { LANDS, ORDER_DISPATCH_CASES, stageCase, type OrderDispatchCase } from '../lib/order-dispatch-cases.ts';
import { plainRealms } from '../lib/recruit-hire-and-realm-works-order-cases.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
const recording = recordExperienceRolls(engine);
type Fn = (...a: unknown[]) => unknown;
// (the engine's own modules, fresh with it; each function and table named, so knip sees which exports are read)
const { processOrder: theProcessOrder } =
  await import('../../src/engine/orders/order-dispatch-the-checks-before-a-hero-order-and-the-switch.ts');
const { setMovePool: theSetMovePool } = await import('../../src/engine/units/movement-pools.ts');
const { phaseInitCompare: thePhaseInitCompare } =
  await import('../../src/engine/turn/phase-intents-and-dependency-ordering.ts');
const { PHASE_ACTION_MAP: THE_PHASE_ACTION_MAP, theHeroOrdersRowOfAKind: theRowOfAKind } =
  await import('../../src/engine/rules-on-plain-values/the-kind-of-order-each-name-of-an-order-reads-as.ts');
const { THE_HERO_ORDERS } =
  await import('../../src/content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts');
const { ALIGNMENT_ORDER_KEYS, MASTERY_ORDER_KEYS } = await import('../../src/engine/army-tables.ts');
const { MASTERY_ORDER_LABEL } =
  await import('../../src/views/prose/the-words-of-a-unit-a-list-of-items-a-hit-point-rise-and-a-mastery-order.ts');
const { ALL_MAGIC_ITEMS_P, KC_UNIT_CLASS, SPELL_DEFS_P } = await import('../../src/content/kingdoms-call-data.ts');
const theMoveOrder = await import('../../src/engine/orders/move-order-marches-voyages-and-battles-on-arrival.ts');
const theExploreAndSearchOrders =
  await import('../../src/engine/orders/explore-and-search-orders-maps-lairs-rites-and-rumours.ts');
const thePerformRiteOrder =
  await import('../../src/engine/orders/alignment/perform-rite-a-pagan-heros-rite-of-the-wild-hunt-or-blood-offering.ts');
const theRecruitAndHireOrders =
  await import('../../src/engine/orders/recruit-and-hire-orders-companies-mercenaries-and-heroes.ts');
const theEspionageOrders =
  await import('../../src/engine/orders/espionage-orders-spy-steal-sabotage-grand-heist-assassinate-and-vanish.ts');
const theConsecrateOrder =
  await import('../../src/engine/orders/alignment/consecrate-a-divine-heros-order-to-sanctify-a-province-of-his-realm.ts');
const theBrokerOrder =
  await import('../../src/engine/orders/alignment/broker-a-neutral-kings-order-to-hire-a-hero-or-buy-word-from-afar.ts');
const theRealmWorksOrders =
  await import('../../src/engine/orders/realm-works-orders-consecration-muster-broker-the-wild-and-grand-design.ts');
const theSpreadDreadOrder =
  await import('../../src/engine/orders/alignment/spread-dread-an-evil-heros-order-to-lay-a-stack-of-terror-where-he-stands.ts');
const theNightAttackOrder =
  await import('../../src/engine/orders/alignment/night-attack-an-evil-kings-order-to-march-his-host-into-a-neighbour-by-night.ts');
const theBindTheBonesOrder =
  await import('../../src/engine/orders/alignment/bind-the-bones-an-undead-kings-order-to-raise-the-skeletal-companies-with-him-a-tier.ts');
const theBlightTheLandOrder =
  await import('../../src/engine/orders/alignment/blight-the-land-an-undead-heros-order-to-blight-a-province-of-his-realm-for-good.ts');
const theHiddenPathsOrder =
  await import('../../src/engine/orders/alignment/hidden-paths-a-druidic-kings-order-to-hide-his-host-in-the-woods.ts');
const theGrowTheWildOrder =
  await import('../../src/engine/orders/alignment/grow-the-wild-a-druidic-heros-order-to-turn-plains-or-desert-into-forest-or-jungle.ts');
const theEmbargoOrder =
  await import('../../src/engine/orders/alignment/embargo-a-neutral-kings-order-against-a-realm-his-crown-has-met.ts');
const theTradePactOrder =
  await import('../../src/engine/orders/alignment/trade-pact-a-neutral-heros-order-to-buy-the-province-he-stands-in.ts');
const theCallTheMistOrder =
  await import('../../src/engine/orders/alignment/call-the-mist-a-pagan-kings-order-to-veil-the-ritual-sites-sacred-to-his-realm.ts');
const theSwearAVowOrder =
  await import('../../src/engine/orders/alignment/swear-a-vow-a-good-heros-order-to-take-one-of-the-five-vows.ts');
const theLendTheKingsArmOrder =
  await import('../../src/engine/orders/alignment/lend-the-kings-arm-a-good-kings-order-to-lend-a-hero-his-level-in-a-skill.ts');
const theCrusadeOrders =
  await import('../../src/engine/orders/alignment/proclaim-crusade-and-end-crusade-a-divine-kings-orders-against-a-realm-at-war.ts');
const theResearchAndPracticeOrders =
  await import('../../src/engine/orders/research-and-practice-orders-discoveries-skill-drills-and-rest.ts');
const theItemOrders = await import('../../src/engine/orders/item-orders-equip-use-and-send-magic-items.ts');
const theArmyOrders =
  await import('../../src/engine/orders/army-orders-hand-over-garrison-disband-and-pick-up-companies-and-release-a-hero.ts');
const theEncounterAndDefendOrders =
  await import('../../src/engine/orders/encounter-and-defend-orders-chasing-a-hero-down-and-keeping-watch.ts');
const theCastSpellOrder =
  await import('../../src/engine/orders/cast-spell-order-white-psychic-illusory-elemental-and-necromancy-spells.ts');
const theWarMasteryOrders =
  await import('../../src/engine/orders/war-mastery-orders-challenge-rampage-volleys-tactics-blockade-and-coast-raids.ts');
const processOrder = theProcessOrder as Fn;
const setMovePool = theSetMovePool as Fn;
const PHASE_ACTION_MAP: Record<string, string> = THE_PHASE_ACTION_MAP;
const MASTERIES = [...MASTERY_ORDER_KEYS];
const MASTERY_LABEL: Record<string, string> = MASTERY_ORDER_LABEL;
const RITES = [...ALIGNMENT_ORDER_KEYS];
const SEA_TYPES = KC_UNIT_CLASS.sea;

const linesOf = (b: Board, c: Character) => b.lines().filter((l: Line) => l.charId === c.id);
const textOf = (b: Board, c: Character) => linesOf(b, c).map((l) => l.text);
const fresh = () => {
  const b = board(engine, world, 0);
  plainRealms(b);
  b.G.players.forEach((pl) => {
    pl['heroes'] = [];
  });
  return b;
};
const at = (b: Board, skills: Record<string, number> = {}, s: Partial<HeroSpec> = {}) =>
  hero(b, { player: 0, at: b.X, skills: { melee: 2, tactical: 2, march: 1, ...skills }, ...s });
// every skill at 9, Druid too: a mastery is spent only by a hero with its level (R-222)
const ALL_NINE = {
  druid: 9,
  melee: 9,
  tactical: 9,
  march: 9,
  naval: 9,
  archery: 9,
  sage: 9,
  explorer: 9,
  spy: 9,
  thief: 9,
};
const o = (action: string, target: string | number = '', extra: string | number = ''): Order => ({
  action,
  target: String(target),
  extra: String(extra),
  desc: '',
});
const ring1 = (b: Board, i: number) => must(b.ring1[i], 'a neighbour of the middle');
const bot = (b: Board, realm = 0) => {
  (b.tc as unknown as { _botPlayerIdx: Set<number> })._botPlayerIdx.add(realm);
};
/** The season's skills as the turn records them at its start (startPhase), for every hero. */
const snapshot = (b: Board) => {
  (b.G as unknown as Record<string, unknown>)['_phaseSkillSnapshot'] = Object.fromEntries(
    b.G.characters.map((c) => [c.id, { ...c.skills }]),
  );
};
/** processOrder for `c`'s order `ord` in phase `ph`, as the phase loop calls it. */
const dispatch = (b: Board, c: Character | null, ord: Order | null, ph = 0) => {
  b.tc._currentPhase = ph;
  processOrder(b.tc, c, ord, ph);
};

// ── Every order's own function, stood in ────────────────────────────────────────────────────────────────────────
/** Each value of PHASE_ACTION_MAP: the function processOrder hands it to, and what it hands it after the context. */
type Arg = 'c' | 'o' | 'ph' | 'target' | 'extra' | 'prov' | 'player' | 'fmSlip' | 'itemCast' | 'action';
const HANDED: Record<string, [string, Arg[]]> = {
  move: ['resolveMoveOrder', ['c', 'ph', 'fmSlip', 'target', 'prov', 'player']],
  explore: ['resolveExploreOrder', ['c', 'prov']],
  rite: ['resolvePerformRiteOrder', ['c', 'ph', 'target', 'extra', 'prov', 'player']],
  hunt_rumours: ['resolveHuntingRumoursOrder', ['c', 'target', 'prov', 'player']],
  search: ['resolveSearchLairOrder', ['c', 'ph', 'target', 'prov', 'player']],
  recruit: ['resolveRecruitArmiesOrder', ['c', 'ph', 'target', 'extra', 'prov', 'player']],
  hire: ['resolveHireHeroOrder', ['c', 'ph', 'target', 'prov', 'player']],
  spy: ['resolveSpyOrder', ['c', 'target', 'prov']],
  consecrate: ['resolveConsecrateOrder', ['c', 'prov', 'player']],
  call_to_arms: ['resolveRemovedCallToArmsOrder', ['c']],
  broker: ['resolveBrokerOrder', ['c', 'ph', 'target', 'player']],
  embargo: ['resolveEmbargoOrder', ['c', 'target', 'player']],
  trade_pact: ['resolveTradePactOrder', ['c', 'target', 'prov', 'player']],
  awaken_wild: ['resolveRemovedAwakenTheWildAndCallFromThePitOrders', ['c', 'action']],
  call_pit: ['resolveRemovedAwakenTheWildAndCallFromThePitOrders', ['c', 'action']],
  harvest_field: ['resolveRemovedHarvestTheFieldOrder', ['c']],
  spread_dread: ['resolveSpreadDreadOrder', ['c', 'prov', 'player']],
  night_attack: ['resolveNightAttackOrder', ['c', 'ph', 'target', 'prov', 'player']],
  bind_bones: ['resolveBindTheBonesOrder', ['c', 'prov', 'player']],
  blight_land: ['resolveBlightTheLandOrder', ['c', 'prov', 'player']],
  hidden_paths: ['resolveHiddenPathsOrder', ['c', 'player']],
  grow_wild: ['resolveGrowTheWildOrder', ['c', 'target', 'prov', 'player']],
  call_mist: ['resolveCallTheMistOrder', ['c', 'player']],
  swear_vow: ['resolveSwearAVowOrder', ['c', 'target', 'prov']],
  lend_arm: ['resolveLendTheKingsArmOrder', ['c', 'target', 'extra', 'player']],
  proclaim_crusade: ['resolveProclaimCrusadeOrder', ['c', 'target', 'player']],
  end_crusade: ['resolveEndCrusadeOrder', ['c', 'target', 'player']],
  research: ['resolveResearchOrder', ['c', 'ph', 'target', 'player']],
  practice: ['resolvePracticeSkillOrder', ['c', 'ph', 'target']],
  equip_items: ['resolveEquipItemsOrder', ['c', 'target']],
  use_item: ['resolveUseItemOrder', ['c', 'target', 'prov']],
  rest: ['resolveRestOrder', ['c', 'prov']],
  give_item: ['resolveSendItemOrder', ['c', 'ph', 'target', 'extra']],
  leave_army: ['resolveLeaveOrTransferArmyOrder', ['c', 'ph', 'target', 'extra', 'prov']],
  release: ['resolveReleaseHeroOrder', ['c', 'ph', 'prov', 'player']],
  disband_army: ['resolveDisbandArmyOrder', ['c', 'target', 'prov']],
  pickup_army: ['resolvePickUpArmyOrder', ['c', 'target', 'prov']],
  encounter: ['resolveEncounterCharacterOrder', ['c', 'ph', 'target', 'prov']],
  steal: ['resolveStealOrder', ['c', 'target', 'prov', 'player']],
  defend: ['resolveDefendOrder', ['c', 'o', 'ph', 'prov']],
  cast_spell: ['resolveCastSpellOrder', ['c', 'o', 'ph', 'target', 'extra', 'prov', 'player', 'itemCast']],
  sabotage: ['resolveSabotageOrder', ['c', 'target']],
  grand_heist: ['resolveGrandHeistOrder', ['c', 'ph', 'prov']],
  awaken_grove: ['resolveAwakenGroveOrder', ['c', 'ph', 'prov']],
  chart_unknown: ['resolveChartTheUnknownOrder', ['c', 'target', 'prov']],
  discover_ruin: ['resolveDiscoverLostRuinOrder', ['c', 'target', 'prov']],
  blockade: ['resolveBlockadeOrder', ['c', 'target']],
  research_breakthrough: ['resolveResearchBreakthroughOrder', ['c']],
  assassinate: ['resolveAssassinateOrder', ['c', 'target', 'prov']],
  vanish: ['resolveVanishOrder', ['c', 'prov']],
  challenge: ['resolveChallengeOrder', ['c', 'target', 'prov']],
  rampage: ['resolveRampageOrder', ['c', 'target', 'prov']],
  rain_of_arrows: ['resolveRainOfArrowsOrder', ['c', 'target', 'prov']],
  snipers_mark: ['resolveSnipersMarkOrder', ['c', 'target', 'prov']],
  feigned_retreat: ['resolveFeignedRetreatOrder', ['c', 'prov']],
  grand_stratagem: ['resolveGrandStratagemOrder', ['c', 'prov']],
  lightning_advance: ['resolveLightningAdvanceOrder', ['c', 'prov']],
  raid_coast: ['resolveRaidTheCoastOrder', ['c', 'prov']],
  wild_calling: ['resolveWildCallingOrder', ['c', 'ph', 'prov']],
  grand_design: ['resolveGrandDesignOrder', ['c', 'prov']],
  // a Forced March is handed over as a Move that may slip past a battle
  forced_march: ['resolveMoveOrder', ['c', 'ph', 'fmSlip', 'target', 'prov', 'player']],
};
const ORDER_FUNCTIONS = [...new Set(Object.values(HANDED).map(([f]) => f))];
interface Call {
  fn: string;
  args: unknown[];
}
/** Stands `spy` in by a recorder that hands each call's values to `record` and does nothing more, as the vm's did. */
function recordInstead<A extends unknown[], R>(spy: MockInstance<(...a: A) => R>, record: (args: unknown[]) => void) {
  return spy.mockImplementation(((...args: A) => {
    record(args);
  }) as unknown as (...a: A) => R);
}
/** Each order's own function, stood in by vi.spyOn on the module that exports it: processOrder calls each from another
 *  file, so the stand-in reaches its call (docs/traps.md). */
const THE_ORDERS_OWN_FUNCTIONS: Record<string, (record: (args: unknown[]) => void) => MockInstance> = {
  resolveAssassinateOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theEspionageOrders, 'resolveAssassinateOrder'), record),
  resolveAwakenGroveOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theRealmWorksOrders, 'resolveAwakenGroveOrder'), record),
  resolveBlockadeOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theWarMasteryOrders, 'resolveBlockadeOrder'), record),
  resolveBrokerOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theBrokerOrder, 'resolveBrokerOrder'), record),
  resolveCastSpellOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theCastSpellOrder, 'resolveCastSpellOrder'), record),
  resolveChallengeOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theWarMasteryOrders, 'resolveChallengeOrder'), record),
  resolveChartTheUnknownOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theExploreAndSearchOrders, 'resolveChartTheUnknownOrder'), record),
  resolveConsecrateOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theConsecrateOrder, 'resolveConsecrateOrder'), record),
  resolveDefendOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theEncounterAndDefendOrders, 'resolveDefendOrder'), record),
  resolveDisbandArmyOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theArmyOrders, 'resolveDisbandArmyOrder'), record),
  resolveDiscoverLostRuinOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theExploreAndSearchOrders, 'resolveDiscoverLostRuinOrder'), record),
  resolveEncounterCharacterOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theEncounterAndDefendOrders, 'resolveEncounterCharacterOrder'), record),
  resolveEquipItemsOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theItemOrders, 'resolveEquipItemsOrder'), record),
  resolveExploreOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theExploreAndSearchOrders, 'resolveExploreOrder'), record),
  resolveFeignedRetreatOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theWarMasteryOrders, 'resolveFeignedRetreatOrder'), record),
  resolveGrandDesignOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theRealmWorksOrders, 'resolveGrandDesignOrder'), record),
  resolveGrandHeistOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theEspionageOrders, 'resolveGrandHeistOrder'), record),
  resolveGrandStratagemOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theWarMasteryOrders, 'resolveGrandStratagemOrder'), record),
  resolveSpreadDreadOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theSpreadDreadOrder, 'resolveSpreadDreadOrder'), record),
  resolveNightAttackOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theNightAttackOrder, 'resolveNightAttackOrder'), record),
  resolveBindTheBonesOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theBindTheBonesOrder, 'resolveBindTheBonesOrder'), record),
  resolveBlightTheLandOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theBlightTheLandOrder, 'resolveBlightTheLandOrder'), record),
  resolveHiddenPathsOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theHiddenPathsOrder, 'resolveHiddenPathsOrder'), record),
  resolveGrowTheWildOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theGrowTheWildOrder, 'resolveGrowTheWildOrder'), record),
  resolveCallTheMistOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theCallTheMistOrder, 'resolveCallTheMistOrder'), record),
  resolveTradePactOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theTradePactOrder, 'resolveTradePactOrder'), record),
  resolveEmbargoOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theEmbargoOrder, 'resolveEmbargoOrder'), record),
  resolveHireHeroOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theRecruitAndHireOrders, 'resolveHireHeroOrder'), record),
  resolveHuntingRumoursOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theExploreAndSearchOrders, 'resolveHuntingRumoursOrder'), record),
  resolveLeaveOrTransferArmyOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theArmyOrders, 'resolveLeaveOrTransferArmyOrder'), record),
  resolveLightningAdvanceOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theWarMasteryOrders, 'resolveLightningAdvanceOrder'), record),
  resolveMoveOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theMoveOrder, 'resolveMoveOrder'), record),
  resolvePerformRiteOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(thePerformRiteOrder, 'resolvePerformRiteOrder'), record),
  resolvePickUpArmyOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theArmyOrders, 'resolvePickUpArmyOrder'), record),
  resolvePracticeSkillOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theResearchAndPracticeOrders, 'resolvePracticeSkillOrder'), record),
  resolveRaidTheCoastOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theWarMasteryOrders, 'resolveRaidTheCoastOrder'), record),
  resolveRainOfArrowsOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theWarMasteryOrders, 'resolveRainOfArrowsOrder'), record),
  resolveRampageOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theWarMasteryOrders, 'resolveRampageOrder'), record),
  resolveRecruitArmiesOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theRecruitAndHireOrders, 'resolveRecruitArmiesOrder'), record),
  resolveReleaseHeroOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theArmyOrders, 'resolveReleaseHeroOrder'), record),
  resolveRemovedAwakenTheWildAndCallFromThePitOrders: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theRealmWorksOrders, 'resolveRemovedAwakenTheWildAndCallFromThePitOrders'), record),
  resolveRemovedCallToArmsOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theRealmWorksOrders, 'resolveRemovedCallToArmsOrder'), record),
  resolveRemovedHarvestTheFieldOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theRealmWorksOrders, 'resolveRemovedHarvestTheFieldOrder'), record),
  resolveResearchBreakthroughOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theResearchAndPracticeOrders, 'resolveResearchBreakthroughOrder'), record),
  resolveResearchOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theResearchAndPracticeOrders, 'resolveResearchOrder'), record),
  resolveRestOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theResearchAndPracticeOrders, 'resolveRestOrder'), record),
  resolveSabotageOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theEspionageOrders, 'resolveSabotageOrder'), record),
  resolveSearchLairOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theExploreAndSearchOrders, 'resolveSearchLairOrder'), record),
  resolveSendItemOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theItemOrders, 'resolveSendItemOrder'), record),
  resolveSnipersMarkOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theWarMasteryOrders, 'resolveSnipersMarkOrder'), record),
  resolveSpyOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theEspionageOrders, 'resolveSpyOrder'), record),
  resolveStealOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theEspionageOrders, 'resolveStealOrder'), record),
  resolveSwearAVowOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theSwearAVowOrder, 'resolveSwearAVowOrder'), record),
  resolveLendTheKingsArmOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theLendTheKingsArmOrder, 'resolveLendTheKingsArmOrder'), record),
  resolveProclaimCrusadeOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theCrusadeOrders, 'resolveProclaimCrusadeOrder'), record),
  resolveEndCrusadeOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theCrusadeOrders, 'resolveEndCrusadeOrder'), record),
  resolveUseItemOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theItemOrders, 'resolveUseItemOrder'), record),
  resolveVanishOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theEspionageOrders, 'resolveVanishOrder'), record),
  resolveWildCallingOrder: (record: (args: unknown[]) => void) =>
    recordInstead(vi.spyOn(theRealmWorksOrders, 'resolveWildCallingOrder'), record),
};
/** Runs `body` with every order's own function replaced by a recorder (vi.spyOn on its module, for the body's
 *  length). */
function standIn(body: () => void): Call[] {
  const calls: Call[] = [];
  const standIns = ORDER_FUNCTIONS.map((f) =>
    must(
      THE_ORDERS_OWN_FUNCTIONS[f],
      f,
    )((args) => {
      calls.push({ fn: f, args });
    }),
  );
  try {
    body();
  } finally {
    for (const s of standIns) s.mockRestore();
  }
  return calls;
}
/** What processOrder should hand `action`'s function for `c`'s order `ord` in phase `ph`: the context, then each value. */
const handed = (
  b: Board,
  c: Character,
  ord: Order,
  ph: number,
  action: string,
  extra: Partial<Record<Arg, unknown>> = {},
) => {
  const [f, args] = must(HANDED[action], 'the order ' + action);
  const v: Record<Arg, unknown> = {
    c,
    o: ord,
    ph,
    target: ord.target || '',
    extra: ord.extra || '',
    prov: b.G.world.provinces[c.location],
    player: c.player == null ? undefined : b.G.players[c.player],
    fmSlip: action === 'forced_march',
    itemCast: null,
    action,
    ...extra,
  };
  return { fn: f, args: [b.tc, ...args.map((a) => v[a])] };
};

describe.each(ORDER_DISPATCH_CASES.filter(([, cases]) => cases.some((c) => !c.wholeTurnOnly)))(
  '%s, called directly: the whole-turn cases',
  (_, cases) => {
    test.each(cases.filter((c) => !c.wholeTurnOnly).map((c) => [c.name, c] as const))(
      '%s',
      (_name, c: OrderDispatchCase) => {
        const b = board(engine, world, 0);
        const s = stageCase(b, c);
        for (const i of c.bots ?? []) bot(b, i);
        b.G.turnOrders = Object.fromEntries(s.orders.map(([h, os]) => [h.id, os]));
        b.G.characters.filter((h) => h.player != null && h.alive).forEach((h) => setMovePool(b.tc, h));
        const phaseInitCompare = thePhaseInitCompare as Fn;
        const { xp } = recording(() => {
          withCaseDice(engine, c.dice ?? LANDS, () => {
            for (let ph = 0; ph < 5; ph++) {
              snapshot(b);
              const inTurn = s.orders
                .map(([h]) => h)
                .sort(phaseInitCompare(b.tc, ph) as (a: Character, z: Character) => number);
              for (const h of inTurn) {
                const next = b.G.turnOrders[h.id]?.[ph];
                if (h.alive && next) dispatch(b, h, next as Order, ph);
                b.tc._logCtx = { charId: null, phase: null };
              }
            }
          });
        });
        const { got, want } = c.check({ world: b.G, lines: linesOf(b, s.hero), all: b.lines(), turn: b.G.turn, xp }, s);
        expect(got).toEqual(want);
      },
    );
  },
);

describe('what processOrder hands each order', () => {
  test.each(Object.entries(PHASE_ACTION_MAP))(
    'the order named "%s" reaches %s, once, with the values it reads',
    (name, action) => {
      const b = fresh();
      const c = at(b, ALL_NINE);
      const ord = o(name, 'T', 'E');
      const calls = standIn(() => {
        dispatch(b, c, ord, 2);
      });
      expect(calls).toEqual([handed(b, c, ord, 2, action)]);
    },
  );

  test('as the order form writes it, in capitals and with spaces about it, the name means the same', () => {
    const b = fresh();
    const c = at(b, ALL_NINE);
    const ord = o('  Rest & Heal ');
    expect(
      standIn(() => {
        dispatch(b, c, ord, 1);
      }),
    ).toEqual([handed(b, c, ord, 1, 'rest')]);
  });

  test.each([
    ['a name the game does not know', 'juggle'],
    ['an empty name', ''],
    ['no name at all', undefined],
  ])('%s is a Defend', (_, name) => {
    const b = fresh();
    const c = at(b);
    const ord = { ...o('x'), action: name } as unknown as Order;
    expect(
      standIn(() => {
        dispatch(b, c, ord);
      }),
    ).toEqual([handed(b, c, ord, 0, 'defend')]);
  });

  test.each(['constructor', '__proto__'])(
    "a name every object holds as a key (%s) finds no resolver in the hero orders' registry, and no order's function runs",
    (name) => {
      const b = fresh();
      const c = at(b);
      const ord: Order = { ...o('x'), action: name };
      expect(
        standIn(() => {
          dispatch(b, c, ord);
        }),
      ).toEqual([]);
    },
  );

  test('every order name the game knows has a function of its own: each kind it reads as has its resolver in the registry', () => {
    const values = new Set(Object.values(PHASE_ACTION_MAP));
    expect([...values].filter((v) => !(v in HANDED))).toEqual([]);
  });

  test('a target or extra missing from the order is handed over as empty', () => {
    const b = fresh();
    const c = at(b);
    const ord = { action: 'give_item' } as unknown as Order;
    expect(
      standIn(() => {
        dispatch(b, c, ord);
      })[0]?.args.slice(3),
    ).toEqual(['', '']);
  });

  test('a wandering hero is handed no realm', () => {
    const b = fresh();
    const c = at(b, {}, { player: null });
    const calls = standIn(() => {
      dispatch(b, c, o('consecrate'));
    });
    expect(calls[0]?.args[3]).toBeUndefined();
  });

  test("his own lines are filed under him and the season: the log's context is his while the order runs", () => {
    const b = fresh();
    const c = at(b);
    let during: unknown = null;
    const theRest = vi.spyOn(theResearchAndPracticeOrders, 'resolveRestOrder').mockImplementation(() => {
      during = JSON.parse(JSON.stringify(b.tc._logCtx));
    });
    try {
      dispatch(b, c, o('rest'), 3);
    } finally {
      theRest.mockRestore();
    }
    // the phase loop clears it after each hero; processOrder leaves it as the order left it
    expect({ during, after: b.tc._logCtx }).toEqual({
      during: { charId: c.id, phase: 3 },
      after: { charId: c.id, phase: 3 },
    });
  });

  test('no hero, a fallen hero, or no order: nothing at all, and the log context as it was', () => {
    const b = fresh();
    const c = at(b);
    const dead = at(b);
    dead.alive = false;
    const before = { charId: 'before', phase: 'before' };
    b.tc._logCtx = before;
    const calls = standIn(() => {
      dispatch(b, null, o('rest'));
      dispatch(b, dead, o('rest'));
      dispatch(b, c, null);
    });
    expect({ calls, lines: b.lines().length, ctx: b.tc._logCtx }).toEqual({ calls: [], lines: 0, ctx: before });
  });
});

describe("superseded: a hero carried into another hero's assault this phase", () => {
  test('his order is not handed on; he is told under his name, and the log context is cleared', () => {
    const b = fresh();
    const lead = at(b);
    const c = at(b);
    const calls = standIn(() => {
      dispatch(b, c, { ...o('move', ring1(b, 0).id), _unifiedWith: lead.id } as Order, 1);
    });
    expect({
      calls,
      lines: linesOf(b, c).map((l) => [l.type, l.text, l.targets, l.phase, l.actor]),
      ctx: b.tc._logCtx,
    }).toEqual({
      calls: [],
      lines: [
        ['move', `${c.name}'s order superseded — they unified with ${lead.name}'s forces this phase.`, [0], 1, 0],
      ],
      ctx: { charId: null, phase: null },
    });
  });

  test('a leader no longer in the world is "another hero"; a mark of 0 is a hero too', () => {
    const b = fresh();
    const c = at(b);
    standIn(() => {
      dispatch(b, c, { ...o('rest'), _unifiedWith: 424242 } as Order);
      dispatch(b, c, { ...o('rest'), _unifiedWith: 0 } as Order);
    });
    expect(textOf(b, c)).toEqual([
      `${c.name}'s order superseded — they unified with another hero's forces this phase.`,
      `${c.name}'s order superseded — they unified with another hero's forces this phase.`,
    ]);
  });
});

describe('the battle lock: a Move or an Encounter out of a province whose battle is unresolved', () => {
  const locked = (c: Character, p: Province) =>
    `${c.name} is still locked in the unresolved battle for ${p.name} and cannot march away — the enemy is on the field and the fight must be seen through before the column can move on.`;
  /** A hero of realm 0 in the middle with two companies, the middle's battle flagged unresolved. */
  const standing = (b: Board, flag = true) => {
    const c = at(b);
    c.armies = companies(2);
    if (flag) b.X._battleUnresolved = true;
    return c;
  };
  const tryToLeave = (b: Board, c: Character, action = 'move') =>
    standIn(() => {
      dispatch(b, c, o(action, action === 'move' ? ring1(b, 0).id : 424242), 2);
    }).map((x) => x.fn);
  const enemy = (b: Board, s: Partial<HeroSpec> = {}) => {
    const e = at(b, {}, { player: 1, ...s });
    e.armies = companies(1);
    return e;
  };
  test.each([
    ['an enemy hero with companies', (b: Board) => enemy(b), true],
    ['a wandering hero with companies', (b: Board) => enemy(b, { player: null }), true],
    [
      "a fallen enemy's leaderless host",
      (b: Board) => Object.assign(enemy(b), { alive: false, _leaderlessHost: true }),
      true,
    ],
    ['a fallen enemy (no host left standing)', (b: Board) => Object.assign(enemy(b), { alive: false }), false],
    ['an enemy hero with no companies', (b: Board) => Object.assign(enemy(b), { armies: [] }), false],
    ['an enemy hero in another province', (b: Board) => enemy(b, { at: ring1(b, 2) }), false],
    ["an ally's hero with companies", (b: Board) => enemy(b, { player: 2 }), false],
    ['a hero of his own realm with companies', (b: Board) => enemy(b, { player: 0 }), false],
    ['nobody but himself', () => null, false],
  ] as const)('with %s on the field: held %s', (_, foe, held) => {
    for (const action of ['move', 'encounter', 'pursue']) {
      const b = fresh();
      const c = standing(b);
      foe(b);
      const calls = tryToLeave(b, c, action);
      expect({ action, calls, told: textOf(b, c).includes(locked(c, b.X)) }).toEqual({
        action,
        calls: held ? [] : [action === 'move' ? 'resolveMoveOrder' : 'resolveEncounterCharacterOrder'],
        told: held,
      });
    }
  });

  test.each([
    ['a neutral garrison on ground not his own', null, 1, true],
    ['a neutral garrison on ground another realm holds', 1, 1, true],
    ["a neutral garrison on his own realm's ground", 0, 1, false],
    ['no neutral garrison', null, 0, false],
  ] as const)('with %s: held %s', (_, owner, garrison, held) => {
    const b = fresh();
    const c = standing(b);
    if (owner != null) b.own(b.X, owner);
    b.X.neutralDefenders = companies(garrison);
    expect({ calls: tryToLeave(b, c), told: textOf(b, c).includes(locked(c, b.X)) }).toEqual({
      calls: held ? [] : ['resolveMoveOrder'],
      told: held,
    });
  });

  test('the line: under him and the season, to his realm, in the province, a pin notice; the log context cleared', () => {
    const b = fresh();
    const c = standing(b);
    enemy(b);
    tryToLeave(b, c);
    const l = must(linesOf(b, c)[0], 'the line');
    expect({
      line: [l.type, l.targets, l.provinceId, l.phase, l['pinNotice'], l.actor],
      ctx: b.tc._logCtx,
    }).toEqual({ line: ['combat', [0], b.X.id, 2, true, 0], ctx: { charId: null, phase: null } });
  });

  test('a stale flag (no armed foe), no flag, or a hero who leads no companies: not held', () => {
    const cases = [
      ['no flag', (b: Board) => (enemy(b), standing(b, false))],
      ['no companies', (b: Board) => (enemy(b), Object.assign(standing(b), { armies: [] }))],
      ['companies missing from the save', (b: Board) => (enemy(b), Object.assign(standing(b), { armies: undefined }))],
    ] as const;
    for (const [name, stage] of cases) {
      const b = fresh();
      const c = stage(b);
      expect({ name, calls: tryToLeave(b, c) }).toEqual({ name, calls: ['resolveMoveOrder'] });
    }
  });

  test.each(['rest', 'defend', 'explore', 'cast_spell', 'leave_army'])(
    'a %s in that province is carried out',
    (action) => {
      const b = fresh();
      const c = standing(b);
      enemy(b);
      expect(
        standIn(() => {
          dispatch(b, c, o(action));
        }).length,
      ).toBe(1);
    },
  );

  // B-06an: the orders the lock pins are their rows' (pinnedByTheBattleLock)
  test('every other order the game knows is not held: only a Move, a Forced March (R-429), a Night Attack (a Move by night, R-314) and an Encounter (a Pursue reads as one)', () => {
    const theMarches = ['move', 'forced_march', 'night_attack', 'encounter'];
    const notHeld = Object.keys(HANDED).filter((a) => !theMarches.includes(a));
    const held = notHeld.filter((action) => {
      const b = fresh();
      const c = standing(b);
      enemy(b);
      standIn(() => {
        dispatch(b, c, o(action), 2);
      });
      return textOf(b, c).includes(locked(c, b.X));
    });
    expect(held, 'the orders held by the battle lock, besides the marches').toEqual([]);
  });

  test('the foes are read from the world, a save missing their companies or the heroes included', () => {
    const b = fresh();
    const c = standing(b);
    const e = enemy(b);
    (e as { armies?: unknown }).armies = undefined;
    b.X.neutralDefenders = undefined as unknown as Province['neutralDefenders'];
    expect(tryToLeave(b, c)).toEqual(['resolveMoveOrder']);
    b.G.characters = undefined as unknown as Character[];
    expect(tryToLeave(b, c)).toEqual(['resolveMoveOrder']);
  });
});

describe('a charmed enemy hero: an enchantment, not an oath', () => {
  const charmed = (b: Board) => Object.assign(at(b, ALL_NINE), { _charmTempControl: true, _charmOriginalPlayer: 1 });
  const refusal = (c: Character, why: string) =>
    `${c.name} is held by an enchantment, not an oath — they will not ${why}. The order comes to nothing.`;
  const kinds: [string, string][] = [
    ['disband_army', 'break up companies that are not theirs to disband'],
    ...RITES.map((r): [string, string] => [r, 'perform the rites of a realm they do not serve']),
    ...MASTERIES.map((m): [string, string] => [m, 'spend their own mastery for a crown that merely holds their mind']),
  ];
  test.each(kinds)('%s: refused, not handed on, not spent, told to his realm', (action, why) => {
    const b = fresh();
    const c = charmed(b);
    const calls = standIn(() => {
      dispatch(b, c, o(action), 1);
    });
    expect({
      calls,
      lines: linesOf(b, c).map((l) => [l.type, l.text, l.targets, l.phase]),
      spent: c['_masteryOrderUsed'],
      ctx: b.tc._logCtx,
    }).toEqual({
      calls: [],
      lines: [['system', refusal(c, why), [0], 1]],
      spent: undefined,
      ctx: { charId: null, phase: null },
    });
  });

  test('every other order he carries out as any hero of the realm', () => {
    const b = fresh();
    const c = charmed(b);
    const others = Object.keys(HANDED).filter((a) => !kinds.some(([k]) => k === a) && a !== 'forced_march');
    const calls = standIn(() => {
      for (const a of others) dispatch(b, c, o(a));
    });
    expect(calls.length).toBe(others.length);
  });

  test('without the enchantment (a hero won over for good) he spends his masteries', () => {
    const b = fresh();
    const c = Object.assign(at(b, ALL_NINE), { _charmOriginalPlayer: 1 });
    expect(
      standIn(() => {
        dispatch(b, c, o('vanish'));
      }).map((x) => x.fn),
    ).toEqual(['resolveVanishOrder']);
  });

  test('a charmed hero who has already spent a mastery is told of the enchantment, not of the spent mastery', () => {
    const b = fresh();
    const c = charmed(b);
    c['_masteryOrderUsed'] = { vanish: b.G.turn };
    standIn(() => {
      dispatch(b, c, o('vanish'));
    });
    expect(textOf(b, c)).toEqual([refusal(c, 'spend their own mastery for a crown that merely holds their mind')]);
  });
});

describe('a hero held by a charm, or new to the realm this turn, is refused the orders the form hides from him', () => {
  // The order form hides Release Hero and Use Item from a hero under a charm (the rulebook: "While charmed they will
  // not send their items away, nor be released from service"; R-049), and the mastery orders and mastery spells from a
  // hero whose levels his realm has not seen: one hired this turn (R-048) or seized by a charm.
  const seized = (b: Board) =>
    Object.assign(at(b, ALL_NINE), { _charmTempControl: true, _charmOriginalPlayer: 1, _charmedTurn: b.G.turn });
  const swayed = (b: Board) => Object.assign(at(b, ALL_NINE), { _charmedTurn: b.G.turn, hiredInPhase: 0 });
  const joined = (b: Board) => Object.assign(at(b, ALL_NINE), { hiredInPhase: 0 });
  const UNDER_A_CHARM = [
    ['seized from an enemy', seized],
    ['swayed from the wilds', swayed],
  ] as const;
  const SPELLS: Record<string, { reqLevel?: number; phase?: boolean }> = SPELL_DEFS_P;
  const MASTERY_SPELLS = Object.entries(SPELLS)
    .filter(([, s]) => s.reqLevel && s.phase)
    .map(([name]) => name);
  const castOf = (spell: string) => o('cast_spell', spell);
  const enlist = (b: Board, c: Character) => {
    must(b.G.players[0], 'his realm')['heroes'] = [c.id];
    return c;
  };

  test.each(UNDER_A_CHARM)('a hero %s by a charm this turn is not released: he stays in the realm', (_, make) => {
    const b = fresh();
    const c = enlist(b, make(b));
    dispatch(b, c, o('release'), 1);
    expect({ realm: c.player, told: textOf(b, c) }).toEqual({
      realm: 0,
      told: [
        `${c.name} is held by an enchantment this season and cannot be released from service. The order comes to nothing.`,
      ],
    });
  });

  test('a hero won over by a charm in an earlier turn may be released', () => {
    const b = fresh();
    const c = enlist(b, Object.assign(at(b), { _charmedTurn: b.G.turn - 1, hiredInPhase: -1 }));
    dispatch(b, c, o('release'), 1);
    expect(c.player).toBe(null);
  });

  test.each(UNDER_A_CHARM)("a spell item's Use Item by a hero %s is the item order's, not a cast", (_, make) => {
    const b = fresh();
    const c = make(b);
    c.items = [{ ...item(b, 'Censer of Plenty'), id: 7000 }];
    const ord = o('use_item', '7000');
    expect(
      standIn(() => {
        dispatch(b, c, ord, 1);
      }),
    ).toEqual([handed(b, c, ord, 1, 'use_item')]);
  });

  test.each([...MASTERIES.map((m) => [m, o(m)] as const), ...MASTERY_SPELLS.map((s) => [s, castOf(s)] as const)])(
    '%s by a hero who joined the realm this turn: refused, not handed on, not spent, told to his realm',
    (_, ord) => {
      const b = fresh();
      const c = joined(b);
      const calls = standIn(() => {
        dispatch(b, c, ord, 1);
      });
      expect({
        calls,
        lines: linesOf(b, c).map((l) => [l.type, l.text, l.targets, l.phase]),
        spent: c['_masteryOrderUsed'],
        ctx: b.tc._logCtx,
      }).toEqual({
        calls: [],
        lines: [
          [
            'system',
            `${c.name} has only just joined the realm — a mastery must wait until next turn. The order comes to nothing.`,
            [0],
            1,
          ],
        ],
        spent: undefined,
        ctx: { charId: null, phase: null },
      });
    },
  );

  // R-181: a wanderer swayed into the realm by a charm this turn gives no mastery order and no mastery spell in the turn
  // of the charm, as for a hero hired that turn; from the next turn he is an ordinary hero (the case below the next).
  test.each([...MASTERIES.map((m) => [m, o(m)] as const), ...MASTERY_SPELLS.map((s) => [s, castOf(s)] as const)])(
    '%s by a wanderer swayed into the realm by a charm this turn: refused as for a hero who joined this turn, not spent',
    (_, ord) => {
      const b = fresh();
      const c = swayed(b);
      const calls = standIn(() => {
        dispatch(b, c, ord, 1);
      });
      expect({ calls, told: textOf(b, c), spent: c['_masteryOrderUsed'] }).toEqual({
        calls: [],
        told: [
          `${c.name} has only just joined the realm — a mastery must wait until next turn. The order comes to nothing.`,
        ],
        spent: undefined,
      });
    },
  );

  test.each(MASTERY_SPELLS)('%s by a hero seized by a charm: refused as his other masteries are', (spell) => {
    const b = fresh();
    const c = seized(b);
    const calls = standIn(() => {
      dispatch(b, c, castOf(spell), 1);
    });
    expect({ calls, told: textOf(b, c) }).toEqual({
      calls: [],
      told: [
        `${c.name} is held by an enchantment, not an oath — they will not spend their own mastery for a crown that merely holds their mind. The order comes to nothing.`,
      ],
    });
  });

  test('a hero who joined in an earlier turn spends his masteries; one who joined this turn gives every other order', () => {
    const b = fresh();
    const earlier = Object.assign(at(b, ALL_NINE), { hiredInPhase: -1 });
    const now = joined(b);
    const spell = must(MASTERY_SPELLS[0], 'a mastery spell');
    const others = ['move', 'practice', 'explore', 'rest', 'use_item', 'release'];
    const calls = standIn(() => {
      dispatch(b, earlier, o('vanish'));
      dispatch(b, earlier, castOf(spell));
      for (const a of others) dispatch(b, now, o(a));
      dispatch(b, now, castOf('Bless Province'));
    });
    expect(calls.map((x) => x.fn)).toEqual([
      'resolveVanishOrder',
      'resolveCastSpellOrder',
      ...others.map((a) => must(HANDED[a], a)[0]),
      'resolveCastSpellOrder',
    ]);
  });
});

describe("the checks before an order read its hero order's row (B-06an)", () => {
  /** The kinds whose row holds `field`, in the rows' order. */
  const theKindsWhoseRowHolds = (field: string) =>
    Object.values(THE_HERO_ORDERS)
      .filter((row) => field in row)
      .map((row): string => row.key);
  test("every kind of order the turn reads finds its own row, by the row's key", () => {
    const kinds = [...new Set(Object.values(THE_PHASE_ACTION_MAP))];
    const rows: Record<string, object> = THE_HERO_ORDERS;
    expect(
      kinds.filter((k) => theRowOfAKind(k) !== rows[k]),
      'the kinds that find no row, or another',
    ).toEqual([]);
  });
  test("the rows' sets are the engine's: the masteries, a seized hero's refusals, the cast, the battle lock", () => {
    expect({
      masteries: new Set(theKindsWhoseRowHolds('aMasteryOrder')),
      refusedBesidesAMastery: theKindsWhoseRowHolds('aSeizedHeroRefusesIt'),
      castOfAMasterySpell: theKindsWhoseRowHolds('aCastOfAMasterySpellIsAMastery'),
      battleLock: theKindsWhoseRowHolds('pinnedByTheBattleLock'),
    }).toEqual({
      masteries: new Set(MASTERIES),
      refusedBesidesAMastery: ['disband_army', ...RITES],
      castOfAMasterySpell: ['cast_spell'],
      battleLock: ['move', 'night_attack', 'encounter', 'forced_march'],
    });
  });
});

describe('a mastery once a turn', () => {
  test.each(MASTERIES)('%s: charged to this turn and handed on; a second is refused, told, not handed on', (action) => {
    const b = fresh();
    const c = at(b, ALL_NINE);
    c['_masteryOrderUsed'] = { someOther: 1 };
    const first = standIn(() => {
      dispatch(b, c, o(action), 0);
    });
    const charged = JSON.parse(JSON.stringify(c['_masteryOrderUsed'])) as unknown;
    const second = standIn(() => {
      dispatch(b, c, o(action), 1);
    });
    expect({
      first: first.map((x) => x.fn),
      charged,
      second,
      told: linesOf(b, c).map((l) => [l.type, l.text, l.targets, l.phase]),
      ctx: b.tc._logCtx,
    }).toEqual({
      first: [must(HANDED[action], action)[0]],
      charged: { someOther: 1, [action]: b.G.turn },
      second: [],
      told: [
        [
          'system',
          `${c.name} has already used their ${must(MASTERY_LABEL[action], 'label')} mastery this turn — it may be commanded but once per turn.`,
          [0],
          1,
        ],
      ],
      ctx: { charId: null, phase: null },
    });
  });

  test('a hero with no record of masteries gets one; a charge from last turn is no bar', () => {
    const b = fresh();
    b.G.turn = 4;
    const c = at(b, ALL_NINE);
    const d = at(b, ALL_NINE);
    d['_masteryOrderUsed'] = { vanish: 3 };
    const calls = standIn(() => {
      dispatch(b, c, o('vanish'));
      dispatch(b, d, o('vanish'));
    });
    expect({ calls: calls.length, c: c['_masteryOrderUsed'], d: d['_masteryOrderUsed'] }).toEqual({
      calls: 2,
      c: { vanish: 4 },
      d: { vanish: 4 },
    });
  });

  test('an order that is not a mastery is not charged', () => {
    const b = fresh();
    const c = at(b, ALL_NINE);
    standIn(() => {
      for (const a of ['rest', 'move', 'cast_spell', 'consecrate']) dispatch(b, c, o(a));
    });
    expect(c['_masteryOrderUsed']).toBeUndefined();
  });

  test('every mastery has a name to be told by', () => {
    expect(MASTERIES.filter((m) => !MASTERY_LABEL[m])).toEqual([]);
  });
});

describe('Forced March', () => {
  test('at March 7: handed to the Move as a march that may slip past a battle, and charged', () => {
    const b = fresh();
    const c = at(b, { march: 7 });
    const ord = o('forced_march', ring1(b, 0).id);
    const calls = standIn(() => {
      dispatch(b, c, ord, 3);
    });
    expect({ calls, charged: c['_masteryOrderUsed'] }).toEqual({
      calls: [handed(b, c, ord, 3, 'forced_march')],
      charged: { forced_march: b.G.turn },
    });
  });

  test('a hero with no skills in the save: refused for want of March 7', () => {
    const b = fresh();
    const c = at(b);
    (c as { skills?: unknown }).skills = undefined;
    const calls = standIn(() => {
      dispatch(b, c, o('forced_march', ring1(b, 0).id));
    });
    expect({ calls, told: textOf(b, c) }).toEqual({
      calls: [],
      told: [`${c.name} lacks the March mastery (7) for a Forced March.`],
    });
  });

  test('a Move is not a Forced March: it does not slip', () => {
    const b = fresh();
    const c = at(b, { march: 9 });
    const calls = standIn(() => {
      dispatch(b, c, o('move', ring1(b, 0).id));
    });
    expect(calls[0]?.args[3]).toBe(false);
  });

  test('below March 7: refused, told, not handed on, the log context cleared, and the charge not spent (R-222)', () => {
    const b = fresh();
    const c = at(b, { march: 6 });
    const calls = standIn(() => {
      dispatch(b, c, o('forced_march', ring1(b, 0).id), 2);
    });
    expect({
      calls,
      told: linesOf(b, c).map((l) => [l.type, l.text, l.targets, l.phase]),
      ctx: b.tc._logCtx,
      charged: c['_masteryOrderUsed'],
    }).toEqual({
      calls: [],
      told: [['system', `${c.name} lacks the March mastery (7) for a Forced March.`, [0], 2]],
      ctx: { charId: null, phase: null },
      charged: {},
    });
  });
});

// The level each mastery order needs, as a number (the content's rows, src/content/mastery-orders-their-keys-names-
// skills-and-levels.ts, and each resolver's own check both give it): a hero one level short is refused, told, with his
// order not carried out; a hero at the level is not refused for want of the mastery. The real resolvers run here.
const MASTERY_LEVELS: [action: string, skill: string, level: number][] = [
  ['challenge', 'melee', 7],
  ['rampage', 'melee', 9],
  ['rain_of_arrows', 'archery', 7],
  ['snipers_mark', 'archery', 9],
  ['feigned_retreat', 'tactical', 7],
  ['grand_stratagem', 'tactical', 9],
  ['forced_march', 'march', 7],
  ['lightning_advance', 'march', 9],
  ['blockade', 'naval', 7],
  ['raid_coast', 'naval', 9],
  ['research_breakthrough', 'sage', 7],
  ['grand_design', 'sage', 9],
  ['sabotage', 'spy', 7],
  ['assassinate', 'spy', 9],
  ['grand_heist', 'thief', 7],
  ['vanish', 'thief', 9],
  ['awaken_grove', 'druid', 7],
  ['wild_calling', 'druid', 9],
  ['chart_unknown', 'explorer', 7],
  ['discover_ruin', 'explorer', 9],
];
describe('the level each mastery order needs', () => {
  const refusals = (b: Board, c: Character) => textOf(b, c).filter((t) => /lacks the \w+ mastery \(\d\)/.test(t));
  const given = (action: string, skill: string, level: number) => {
    const b = fresh();
    const c = at(b, { [skill]: level });
    dispatch(b, c, o(action, ring1(b, 0).id), 0);
    return refusals(b, c).map((t) => t.replace(c.name, 'HERO'));
  };
  test('the 20 masteries are the table below, each once', () => {
    expect(MASTERY_LEVELS.map(([action]) => action).sort()).toEqual([...MASTERIES].sort());
  });
  test.each(MASTERY_LEVELS)('%s: one level short of %s %i is refused', (action, skill, level) => {
    const told = given(action, skill, level - 1);
    expect(told).toHaveLength(1);
    expect(told[0]).toContain(`mastery (${String(level)})`);
  });
  test.each(MASTERY_LEVELS)('%s: at %s %i is not refused for want of the mastery', (action, skill, level) => {
    expect(given(action, skill, level)).toEqual([]);
  });
});

describe("a spell item's Use Item", () => {
  const ITEM = 'Censer of Plenty';
  const spellItem = () => {
    const json = JSON.stringify(ALL_MAGIC_ITEMS_P.find((i) => i.name === ITEM));
    return { ...(JSON.parse(json) as Record<string, unknown>), id: 7000 } as unknown as Record<string, unknown> & {
      effect: { spell: string };
    };
  };
  test.each([
    ['its id', '7000'],
    ['its id as a number in the save', 7000],
    ['its name', ITEM],
  ] as const)('named by %s: handed over as a cast of its spell', (_, target) => {
    const b = fresh();
    const c = at(b);
    const it = spellItem();
    c.items = [null as unknown as Record<string, unknown>, it];
    const ord = { ...o('use_item'), target } as unknown as Order;
    const calls = standIn(() => {
      dispatch(b, c, ord, 1);
    });
    expect(calls).toEqual([
      handed(b, c, ord, 1, 'cast_spell', { target, itemCast: { item: ITEM, spell: it.effect.spell } }),
    ]);
  });

  test.each([
    [
      'an item whose spell the game does not know',
      (it: Record<string, unknown>) => ({ ...it, effect: { stat: 'castSpell', spell: 'No Such Spell' } }),
    ],
    ['an item with another power', (it: Record<string, unknown>) => ({ ...it, effect: { stat: 'heal', bonus: 2 } })],
    ['an item with no power', (it: Record<string, unknown>) => ({ ...it, effect: undefined })],
    [
      'an item of spells that names no spell',
      (it: Record<string, unknown>) => ({ ...it, effect: { stat: 'castSpell' } }),
    ],
    [
      'an item with another power that names a spell',
      (it: Record<string, unknown>) => ({ ...it, effect: { stat: 'ward', spell: 'Bless Province' } }),
    ],
  ] as const)('%s: used as an item', (_, change) => {
    const b = fresh();
    const c = at(b);
    c.items = [change(spellItem())];
    const ord = o('use_item', '7000');
    expect(
      standIn(() => {
        dispatch(b, c, ord);
      }),
    ).toEqual([handed(b, c, ord, 0, 'use_item')]);
  });

  test('an item he does not carry, or a hero with no items in the save: used as an item', () => {
    const b = fresh();
    const c = at(b);
    c.items = [spellItem()];
    const d = at(b);
    (d as { items?: unknown }).items = undefined;
    const calls = standIn(() => {
      dispatch(b, c, o('use_item', '7001'));
      dispatch(b, d, o('use_item', '7000'));
    });
    expect(calls.map((x) => x.fn)).toEqual(['resolveUseItemOrder', 'resolveUseItemOrder']);
  });
});

describe("a bot's Practice on a skill at 5, as the season began", () => {
  const practised = (calls: Call[]) => calls.map((x) => (x.fn === 'resolvePracticeSkillOrder' ? x.args[3] : x.fn));
  test("the skill is read as the season began (the turn's record of it), not as it stands now", () => {
    const b = fresh();
    bot(b);
    const c = at(b);
    c.skills = { melee: 4, tactical: 3, march: 1 };
    snapshot(b);
    c.skills['melee'] = 5; // risen since the season began: the season's record still says 4, so the order stands
    expect(
      practised(
        standIn(() => {
          dispatch(b, c, o('practice', 'melee'));
        }),
      ),
    ).toEqual(['melee']);
    delete (b.G as unknown as Record<string, unknown>)['_phaseSkillSnapshot'];
    expect(
      practised(
        standIn(() => {
          dispatch(b, c, o('practice', 'melee'));
        }),
      ),
    ).toEqual(['tactical']);
  });

  test("with no record of the season's skills, as they stand", () => {
    const b = fresh();
    bot(b);
    const c = at(b);
    c.skills = { melee: 5, tactical: 3, march: 1 };
    expect(
      practised(
        standIn(() => {
          dispatch(b, c, o('practice', 'melee'));
        }),
      ),
    ).toEqual(['tactical']);
    c.skills = undefined as unknown as Record<string, number>;
    expect(
      practised(
        standIn(() => {
          dispatch(b, c, o('practice', 'melee'));
          dispatch(b, c, o('practice', 'tactical'));
        }),
      ),
    ).toEqual(['melee', 'tactical']);
  });

  test('a save missing the heroes: no comrade to teach, so he switches', () => {
    const b = fresh();
    bot(b);
    const c = at(b);
    c.skills = { melee: 5, tactical: 3, march: 1 };
    b.G.characters = undefined as unknown as Character[];
    expect(
      practised(
        standIn(() => {
          dispatch(b, c, o('practice', 'melee'));
        }),
      ),
    ).toEqual(['tactical']);
  });

  test("a comrade's level is read as the season began too", () => {
    const b = fresh();
    bot(b);
    const c = at(b);
    c.skills = { melee: 5, tactical: 3, march: 1 };
    const t = at(b);
    t.skills = { melee: 2 };
    b.G.turnOrders = { [t.id]: [o('practice', 'melee')] };
    snapshot(b);
    t.skills['melee'] = 5; // risen since; the season's record still says 2, so he is still a pupil
    expect(
      practised(
        standIn(() => {
          dispatch(b, c, o('practice', 'melee'));
        }),
      ),
    ).toEqual(['melee']);
  });

  test("a comrade with no skills in the save, and no record of the season's, is a pupil at 0", () => {
    const b = fresh();
    bot(b);
    const c = at(b);
    c.skills = { melee: 5, tactical: 3, march: 1 };
    const t = at(b);
    t.skills = undefined as unknown as Record<string, number>;
    b.G.turnOrders = { [t.id]: [o('practice', 'melee')] };
    expect(
      practised(
        standIn(() => {
          dispatch(b, c, o('practice', 'melee'));
        }),
      ),
    ).toEqual(['melee']);
  });

  test('a comrade with another order that names the skill (a Rest left with its target) is no pupil', () => {
    const b = fresh();
    bot(b);
    const c = at(b);
    c.skills = { melee: 5, tactical: 3, march: 1 };
    const t = at(b);
    t.skills = { melee: 2 };
    b.G.turnOrders = { [t.id]: [o('rest', 'melee')] };
    expect(
      practised(
        standIn(() => {
          dispatch(b, c, o('practice', 'melee'));
        }),
      ),
    ).toEqual(['tactical']);
  });

  test('a fallen comrade, or one with no orders, is no pupil', () => {
    const b = fresh();
    bot(b);
    const c = at(b);
    c.skills = { melee: 5, tactical: 3, march: 1 };
    const t = at(b);
    t.skills = { melee: 2 };
    t.alive = false;
    const u = at(b);
    u.skills = { melee: 2 };
    b.G.turnOrders = { [t.id]: [o('practice', 'melee')] };
    expect(
      practised(
        standIn(() => {
          dispatch(b, c, o('practice', 'melee'));
        }),
      ),
    ).toEqual(['tactical']);
  });

  test('the order is copied, not changed: the turn keeps the order as the bot wrote it', () => {
    const b = fresh();
    bot(b);
    const c = at(b);
    c.skills = { melee: 5, tactical: 3, march: 1 };
    const ord = o('practice', 'melee');
    b.G.turnOrders = { [c.id]: [ord] };
    standIn(() => {
      dispatch(b, c, ord);
    });
    expect(ord.target).toBe('melee');
  });

  test('Naval at 5, leading a fleet drilling can still improve: he keeps to it', () => {
    const b = fresh();
    bot(b);
    const c = at(b);
    c.skills = { naval: 5, melee: 3 };
    c.armies = companies(1, must(SEA_TYPES[0], 'a ship'), 'Average');
    expect(
      practised(
        standIn(() => {
          dispatch(b, c, o('practice', 'naval'));
        }),
      ),
    ).toEqual(['naval']);
  });

  test("a player's hero, a wandering hero, or a Practice naming no skill: not changed", () => {
    for (const [player, target] of [
      [1, 'melee'],
      [null, 'melee'],
      [0, ''],
    ] as const) {
      const b = fresh();
      bot(b);
      const c = at(b, {}, { player });
      c.skills = { melee: 5, tactical: 3, march: 1 };
      expect({
        player,
        target,
        got: practised(
          standIn(() => {
            dispatch(b, c, o('practice', target));
          }),
        ),
      }).toEqual({
        player,
        target,
        got: [target],
      });
    }
  });

  test('every skill he has, and Melee, Tactical and March, at 5: a Defend', () => {
    const b = fresh();
    bot(b);
    const c = at(b);
    c.skills = { melee: 5, tactical: 6, march: 9, spy: 5 };
    expect(
      practised(
        standIn(() => {
          dispatch(b, c, o('practice', 'melee'));
        }),
      ),
    ).toEqual(['resolveDefendOrder']);
  });

  test("property: a bot's Practice is handed on with a skill below 5, or as a Defend when he has none", () => {
    const SKILLS = ['melee', 'tactical', 'march', 'naval', 'spy', 'sage'];
    fc.assert(
      fc.property(
        fc.dictionary(fc.constantFrom(...SKILLS), fc.integer({ min: 0, max: 9 }), { minKeys: 1 }),
        fc.constantFrom(...SKILLS),
        (skills, asked) => {
          const b = fresh();
          bot(b);
          const c = at(b);
          c.skills = { ...skills };
          const calls = standIn(() => {
            dispatch(b, c, o('practice', asked));
          });
          const lvl = (s: string) => skills[s] ?? 0;
          const [call] = calls;
          const canTrain =
            Object.keys(skills).some((s) => lvl(s) < 5) || ['melee', 'tactical', 'march'].some((s) => lvl(s) < 5);
          const skill = call?.fn === 'resolvePracticeSkillOrder' ? String(call.args[3]) : null;
          const below5 = skill != null && lvl(skill) < 5 ? skill : 'none below 5';
          expect({ calls: calls.length, fn: call?.fn, skill }).toEqual(
            lvl(asked) < 5
              ? { calls: 1, fn: 'resolvePracticeSkillOrder', skill: asked }
              : canTrain
                ? { calls: 1, fn: 'resolvePracticeSkillOrder', skill: below5 }
                : { calls: 1, fn: 'resolveDefendOrder', skill: null },
          );
        },
      ),
      { seed: Number(process.env['KC_SEED']) >>> 0 || 1, numRuns: 300 },
    );
  });
});

describe("a bot's Search on a save missing his HP", () => {
  const goesIn = (b: Board, c: Character, extra: Record<string, unknown>) =>
    standIn(() => {
      dispatch(b, c, { ...o('search', 0), ...extra });
    }).map((x) => x.fn);
  test.each([
    ['no HP recorded: at full health', undefined, 20, ['resolveSearchLairOrder']],
    ['a maximum of 20 (12 is 60%)', 12, 20, ['resolveSearchLairOrder']],
    ['a maximum of 20 (11 is below 60%)', 11, 20, ['resolveRestOrder']],
  ] as const)('%s', (_, hp, maxHp, want) => {
    const b = fresh();
    const c = at(b);
    Object.assign(c, { hp, maxHp });
    expect(goesIn(b, c, { _botMinHp: 0.6 })).toEqual(want);
  });

  test('talk heard at the lower band, his HP read the same way', () => {
    const b = fresh();
    const c = at(b);
    Object.assign(c, { hp: undefined, maxHp: 20 });
    b.X['features'] = [{ name: 'Den', cleared: true, _rumourOdds: { 0: { charId: c.id, turn: b.G.turn, band: 2 } } }];
    expect(goesIn(b, c, { _botIfRumour: 3, _botIfRumourLow: 2 })).toEqual(['resolveSearchLairOrder']);
    Object.assign(c, { hp: 19 });
    expect(goesIn(b, c, { _botIfRumour: 3, _botIfRumourLow: 2 })).toEqual(['resolveSearchLairOrder']);
    Object.assign(c, { hp: 18 }); // 18 of 20 is below 95%
    expect(goesIn(b, c, { _botIfRumour: 3, _botIfRumourLow: 2 })).toEqual(['resolveRestOrder']);
  });

  test('a province with no lairs in the save, or a lair with no talk recorded: he leaves it', () => {
    const b = fresh();
    const c = at(b);
    b.X['features'] = undefined;
    expect(goesIn(b, c, { _botIfRumour: 3 })).toEqual(['resolveRestOrder']);
    b.X['features'] = [{ name: 'Den', cleared: true }];
    expect(goesIn(b, c, { _botIfRumour: 3 })).toEqual(['resolveRestOrder']);
  });

  test("a wandering hero with a bot's search: carried out as given", () => {
    const b = fresh();
    const c = at(b, {}, { player: null });
    c.hp = 2;
    expect(goesIn(b, c, { _botMinHp: 0.6, _botIfRumour: 3 })).toEqual(['resolveSearchLairOrder']);
  });
});

describe('properties', () => {
  const REFUSALS = [
    'order superseded',
    'is still locked in the unresolved battle',
    'is held by an enchantment',
    'has already used their',
    'lacks the March mastery (7) for a Forced March',
  ];
  test('at most one order function runs for any order, and none after a refusal, which clears the log context', () => {
    const names = [...Object.keys(PHASE_ACTION_MAP), 'juggle'];
    fc.assert(
      fc.property(
        fc.record({
          name: fc.constantFrom(...names),
          march: fc.integer({ min: 0, max: 9 }),
          charmed: fc.boolean(),
          spent: fc.boolean(),
          locked: fc.boolean(),
          unified: fc.boolean(),
          ph: fc.integer({ min: 0, max: 4 }),
        }),
        (r) => {
          const b = fresh();
          const c = at(b, { ...ALL_NINE, march: r.march });
          c.armies = companies(1);
          if (r.charmed) Object.assign(c, { _charmTempControl: true, _charmOriginalPlayer: 1 });
          const action = PHASE_ACTION_MAP[r.name] ?? 'defend';
          if (r.spent) c['_masteryOrderUsed'] = { [action]: b.G.turn };
          if (r.locked) {
            b.X._battleUnresolved = true;
            at(b, {}, { player: 1 }).armies = companies(1);
          }
          const ord = { ...o(r.name, 424242), ...(r.unified ? { _unifiedWith: 1 } : {}) } as Order;
          const calls = standIn(() => {
            dispatch(b, c, ord, r.ph);
          });
          const refused = textOf(b, c).some((t) => REFUSALS.some((x) => t.includes(x)));
          expect({ refused, calls: calls.length, ctx: refused ? b.tc._logCtx : null }).toEqual({
            refused,
            calls: refused ? 0 : 1,
            ctx: refused ? { charId: null, phase: null } : null,
          });
        },
      ),
      { seed: Number(process.env['KC_SEED']) >>> 0 || 1, numRuns: 500 },
    );
  });

  test('a hero runs each mastery at most once a turn, however his five seasons are given', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom(...MASTERIES), { minLength: 5, maxLength: 5 }), (seasons) => {
        const b = fresh();
        const c = at(b, ALL_NINE);
        const calls = standIn(() => {
          seasons.forEach((a, ph) => {
            dispatch(b, c, o(a, 424242), ph);
          });
        });
        const ran = calls.map((x) => x.fn);
        const already = textOf(b, c).filter((t) => t.includes('has already used their')).length;
        const distinct = new Set(seasons).size;
        expect({ ran: ran.length, once: new Set(ran).size, already }).toEqual({
          ran: distinct,
          once: distinct,
          already: 5 - distinct,
        });
      }),
      { seed: Number(process.env['KC_SEED']) >>> 0 || 1, numRuns: 300 },
    );
  });
});
