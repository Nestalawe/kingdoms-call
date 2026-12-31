// ── The orders a realm submits ────
// What a player's row sends the turn (game_players.orders, as JSON): the form the player portal writes
// (ui/player/briefing-and-submit.ts) and the merge reads (engine/turn/set-up-the-turns-start-repairs-and-the-merge-of-
// the-realms-orders.ts). The merge reads the ten fields below. The balance matrix's scripted realm sends all ten, as the
// portal sends them (tools/the-seeded-games-their-setup-and-their-figures/the-orders-the-player-portal-sends.ts, held to the portal by a page test),
// and every payload it sent parses; the six after the first four are optional, as an older page and the merge's reads
// allow. A computer realm sends the same payload, with the bots' extension (below).
// The merge also reads an older form (the heroes' orders alone, with no encounterPlans), which no page sends.
//
// Objects are z.object, so a type has exactly the keys named; the tests parse strictly (tests/lib/strict-schema.ts).
// Imported as types only (the save's check at load reads the saved state's schema alone); nothing parses a
// submitted row at run time.
import { z } from 'zod';
import { SkillLevelsSchema } from './saved-game-state.ts';

/** One phase's order for one hero: the order's name as the form shows it (`Move`, `Cast Spell`, …), its target and
 *  extra choice, and the line the form wrote for it. A Search Lair order also names the province the form planned it
 *  in, so the engine never searches another lair if the march there fails. */
export const PhaseOrderSchema = z.object({
  action: z.string(),
  target: z.string(),
  extra: z.string(),
  desc: z.string(),
  prov: z.number().optional(),
});
export type PhaseOrder = z.infer<typeof PhaseOrderSchema>;
/** A hero's order for one phase as the turn holds it: his realm's order, or one the engine writes, and the turn's marks
 *  on it. */
export type TurnOrder = PhaseOrder & {
  /** A march the invasion interlock cancelled, written again as a Defend. */
  _pinned?: boolean | undefined;
  /** The hero whose battle he joined this phase (the dispatch then supersedes the order). */
  _unifiedWith?: number;
  /** A cast refused before it was worked (it spends no casting slot). */
  _castNotWorked?: boolean;
};
/** The heroes' orders for the turn while it runs (`GameState.turnOrders`): by hero (or none), then by phase (or none).
 *  The saved state holds them cleared, as nulls. */
export type TheTurnsOrders = Record<string, (TurnOrder | null | undefined)[] | undefined>;

/** A hero's plan for a fight: his tactics in order (`ME`, …, `CS:<school>` for a spell of a school cast first, and
 *  `CA:<spell>` for a spell named), the player's notes, whether he accepts a duel, an older form's Evil conquest
 *  doctrine (read and ignored: no rule reads it), and a Good hero's Victor's Choice (`'mercy'`, `'parole'` or `'tend-the-wounded'`). */
export const EncounterPlanSchema = z.object({
  tactics: z.array(z.string()),
  notes: z.string(),
  duelStance: z.string(),
  evilMode: z.string().optional(),
  victorsChoice: z.string().optional(),
  /** A Neutral realm's hero's Take captives (R-400): false to slay them; none reads as on. */
  takeCaptives: z.boolean().optional(),
});
export type EncounterPlan = z.infer<typeof EncounterPlanSchema>;

/** A newly crowned heir's skills as the player set them, with the name and temper chosen for him. */
export const HeirChoicesSchema = z.object({
  skills: SkillLevelsSchema,
  pending: z.number(),
  name: z.string(),
  temper: z.string(),
  base: SkillLevelsSchema,
});

/** A dispatch to other realms: to every realm (`'all'`) or to the realms listed by index. */
export const DispatchSchema = z.object({
  to: z.union([z.literal('all'), z.array(z.union([z.number(), z.string()]))]),
  text: z.string(),
});
export type Dispatch = z.infer<typeof DispatchSchema>;

export const OrdersARealmSubmitsSchema = z.object({
  /** Each hero's five phase orders, by his id; a hero the realm means to hire, raise or charm this turn by a
   *  synthetic id (`hired_<hero>_via_<hirer>_ph<phase>`, `resurrect_…`, `charm_…`), held until that lands. */
  orders: z.record(z.string(), z.array(PhaseOrderSchema)),
  /** Each hero's plan for a fight, by the same ids. */
  encounterPlans: z.record(z.string(), EncounterPlanSchema),
  /** The turn the orders were written for: orders for another turn are refused. */
  forTurn: z.number(),
  /** The king's stance toward each realm, by its index: `'treat'`, `'enemy'`, …. */
  diplomacy: z.record(z.string(), z.string()),
  /** A newly crowned heir's choices, by his id. */
  kingSkills: z.record(z.string(), HeirChoicesSchema).optional(),
  /** Which of each pending pair of research leads to keep: the pair's key → the lead's id. */
  discoveryChoices: z.record(z.string(), z.string()).optional(),
  /** The realm calls the Reckoning. */
  callReckoning: z.boolean().optional(),
  /** Pay the Ransom (R-407): the realm's captives it pays for, by id. */
  payRansoms: z.array(z.string()).optional(),
  /** The realm concedes the game. */
  concede: z.boolean().optional(),
  /** Dispatches to other realms. */
  messages: z.array(DispatchSchema).optional(),
  /** The player's own order of his heroes in the orders column, by id. */
  heroOrder: z.array(z.string()).optional(),
});
export type OrdersARealmSubmits = z.infer<typeof OrdersARealmSubmitsSchema>;

// ── The orders a computer realm submits (B-17o2): the portal's payload, plus the bots' extension ────
// A computer realm's planned turn goes through the same merge as a player's (src/engine/bots/the-computer-realms-
// orders-through-the-player-portals-door.ts makes it). What the order form can't say travels beside it, named, and the
// merge keeps it only on a computer realm's payload: on a Search, the hit points the hero must keep and the rumour's
// bands the search waits on; on a plan, that its duel stance is the bots' own judgement (kept by the engine's auto
// plan) and that its tactics are a thief's steal-and-flee. A computer realm's plan sends only the fields its hero's
// plan holds (the form always fills all three), and a realm that declared nothing sends no declarations.

/** The bots' marks on a phase's order: a Search's least hit points, and the rumour's band it waits on (and the lower
 *  band he takes at full health, with the hit points that needs). */
export const TheBotsMarksOnAnOrderSchema = z.object({
  _botMinHp: z.number().optional(),
  _botIfRumour: z.number().optional(),
  _botIfRumourLow: z.number().optional(),
  _botIfRumourLowHp: z.number().optional(),
});
/** The bots' marks on a plan: the duel stance is the bots' own; the tactics are a thief's steal-and-flee. */
export const TheBotsMarksOnAPlanSchema = z.object({
  _botStance: z.boolean().optional(),
  _botTactics: z.boolean().optional(),
  _botDuelsAChieftain: z.boolean().optional(),
});
export const TheOrdersAComputerRealmSubmitsSchema = OrdersARealmSubmitsSchema.extend({
  orders: z.record(z.string(), z.array(PhaseOrderSchema.extend(TheBotsMarksOnAnOrderSchema.shape))),
  encounterPlans: z.record(z.string(), EncounterPlanSchema.partial().extend(TheBotsMarksOnAPlanSchema.shape)),
  diplomacy: z.record(z.string(), z.string()).optional(),
});
export type TheOrdersAComputerRealmSubmits = z.infer<typeof TheOrdersAComputerRealmSubmitsSchema>;
