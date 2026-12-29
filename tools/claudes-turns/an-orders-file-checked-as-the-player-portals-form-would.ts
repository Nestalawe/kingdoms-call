// An orders file checked as the player portal's form would check it (BOT-C2): before a turn is played on
// the orders Claude (or a person) wrote for a realm, each order is given to the booted form (nothing
// here copies the form's rules) and each one the realm could not have given is refused, with its
// reason in the game's words. The rest are given to the form again and submitted, and what the form writes to the
// realm's row is what the turn plays (the form's own payload, so every order the form takes can be sent).
//
// The file is what the realm chose in the form (WhatTheRealmChose: each hero's orders phase by phase, his plan, an
// heir's points, the research picks, the declarations) and, beside each hero's id, the name the writer read in the
// report: a hero's id can be another man's in a game that has drifted from the one the orders were written for, so a
// name that doesn't match is refused rather than played on the wrong hero.
//
// What is refused, in this order:
// - a hero who is not one of the realm's (his id is not in the report's list), or who has fallen: all his orders, his
//   plan and an heir's points;
// - a hero whose name in the file is not his name in the report: the same;
// - one phase's order that is not in the hero's order list in that phase, or whose target or second choice (its `extra`:
//   the province a spell is cast on, the hero who takes a company) is not one the form offers there, the phases before
//   it given as the file gives them: that phase alone, which then reads "— Choose —" (the turn plays it as Defend, as it
//   does any phase left unchosen); an order in a phase the form locks (before a hero
//   hired this turn may act) is refused the same way;
// - the orders of a hero hired, raised or charmed this turn (his card: `hired_…`, `resurrect_…`, `charm_…`) are
//   judged the same way, after the heroes' (the order that makes the card comes first); a card no order made is
//   refused phase by phase. His name isn't checked: the report lists no such hero yet;
// - after the form has sent them: each plan, heir's point, research lead or declaration the file gives that the form
//   didn't take (a tactic, its spell, a school, duel stance, Victor's Choice or Take captives it doesn't offer the
//   hero, a point past an heir's limits, a lead or a declaration it doesn't offer this turn), each with its reason.
//   The rest of that choice is played as the form sent it.
import { z } from 'zod';
import type {
  AnOrderPicked,
  WhatTheRealmChose,
} from '../../src/schemas/what-a-realm-chooses-in-the-orders-form-and-the-parts-of-the-saved-state-the-form-reads.ts';
import { KC_PHASE_NAMES } from '../../src/content/kingdoms-call-data.ts';
import { OrdersARealmSubmitsSchema } from '../../src/schemas/orders-a-realm-submits.ts';
import type { TheFormsVerdict } from './the-orders-the-booted-form-offers-a-realms-heroes.ts';

const AnOrderPickedSchema = z
  .object({ action: z.string(), target: z.string(), extra: z.string().exactOptional() })
  .strict();
const APlanSetSchema = z
  .object({
    tactics: z.array(z.string()),
    school: z.string(),
    notes: z.string(),
    duelStance: z.string(),
    victorsChoice: z.string().exactOptional(),
    takeCaptives: z.boolean().exactOptional(),
  })
  .strict();
/** An orders file: what the realm chose in the form, and each ordered hero's name as the writer read it; and, for a
 *  recording, a line saying why. */
export const AnOrdersFileSchema = z
  .object({
    reason: z.string().exactOptional(),
    names: z.record(z.string(), z.string()),
    orders: z.record(z.string(), z.array(z.union([AnOrderPickedSchema, z.null()])).max(5)),
    plans: z.record(z.string(), APlanSetSchema),
    heirPoints: z.record(z.string(), z.array(z.string())),
    discoveryChoices: z.record(z.string(), z.string()),
    diplomacy: z.record(z.string(), z.string()),
  })
  .strict();
export type AnOrdersFile = z.infer<typeof AnOrdersFileSchema>;

/** One order (or one hero's every order, or one other choice) the tool won't play, and why, in the game's words. */
export interface ARefusal {
  /** The hero's id; '' for a choice of the realm's (a research lead, a declaration). */
  hero: string;
  /** The phase refused (0 to 4), or none when every order of the hero is (or the refusal is of `choice`). */
  phase?: number;
  order?: AnOrderPicked;
  /** A choice other than an order the form didn't take: the hero's plan, an heir's points, a lead or a declaration. */
  choice?: 'plan' | 'heir points' | 'research lead' | 'declaration';
  why: string;
}

/** The parts of a report the check reads: the realm's heroes, as its order column lists them. */
type AReportsHero = Record<string, unknown>;

/** The ids the form gives a hero hired, raised or charmed this turn, before he lands: no hero of the game or the report
 *  yet, so neither this check nor a recording's replay looks for his name there. */
export const A_CARD = /^(hired|resurrect|charm)_/;

/** The phase's name as the form shows it. */
const phaseName = (ph: number) => KC_PHASE_NAMES[ph] ?? `phase ${String(ph + 1)}`;

/** The heroes the file may not order (not the realm's, fallen, or named otherwise), each refused with his reason. */
export function theHeroesRefused(report: Record<string, unknown>, file: AnOrdersFile): ARefusal[] {
  const heroes = (Array.isArray(report['characters']) ? report['characters'] : []) as AReportsHero[];
  const ids = new Set([...Object.keys(file.orders), ...Object.keys(file.plans), ...Object.keys(file.heirPoints)]);
  const refused: ARefusal[] = [];
  for (const id of ids) {
    if (A_CARD.test(id)) continue;
    const hero = heroes.find((c) => String(c['id']) === id);
    const named = file.names[id];
    const asNamed = named ? `${named} (hero ${id})` : `hero ${id}`;
    if (!hero) refused.push({ hero: id, why: `${asNamed} is not one of the realm's heroes` });
    else if (hero['alive'] === false) refused.push({ hero: id, why: `${asNamed} has fallen and gives no orders` });
    else if (named !== hero['name'])
      refused.push({
        hero: id,
        why: `the file names hero ${id} ${named ? `"${named}"` : 'not at all'}, but he is ${String(hero['name'])} in the report`,
      });
  }
  return refused;
}

/** The file with every refused hero taken out, and each refused phase left at "— Choose —". */
export function theChoicesLeft(file: AnOrdersFile, refused: ARefusal[]): WhatTheRealmChose {
  const out = new Set(refused.filter((r) => r.phase === undefined).map((r) => r.hero));
  const keep = <T>(rec: Record<string, T>) => Object.fromEntries(Object.entries(rec).filter(([id]) => !out.has(id)));
  const orders = keep(file.orders);
  for (const r of refused) {
    const phases = r.phase === undefined ? undefined : orders[r.hero];
    if (phases && r.phase !== undefined) orders[r.hero] = phases.map((o, ph) => (ph === r.phase ? null : o));
  }
  return {
    orders,
    plans: keep(file.plans),
    heirPoints: keep(file.heirPoints),
    discoveryChoices: { ...file.discoveryChoices },
    diplomacy: { ...file.diplomacy },
  };
}

/** The phases the form refused, each with its reason. */
export function thePhasesRefused(file: AnOrdersFile, verdicts: Record<string, TheFormsVerdict[]>): ARefusal[] {
  const refused: ARefusal[] = [];
  for (const [id, phases] of Object.entries(verdicts))
    phases.forEach((verdict, ph) => {
      const order = file.orders[id]?.[ph];
      if (verdict === 'taken' || !order) return;
      const who = file.names[id] ?? `hero ${id}`;
      const theOrder = order.target ? `${order.action} "${order.target}"` : order.action;
      refused.push({
        hero: id,
        phase: ph,
        order,
        why:
          verdict === 'not in his orders'
            ? `${order.action} is not among the orders ${who} may give in ${phaseName(ph)}`
            : verdict === 'a locked phase'
              ? `${who} can give no order in ${phaseName(ph)}: the form locks it`
              : verdict === 'no card in the form'
                ? `${who} has no orders in the form: no order this turn hires, raises or charms him`
                : verdict === 'not a second choice the form offers'
                  ? `${theOrder} with "${order.extra ?? ''}" is not a choice the form offers ${who} in ${phaseName(ph)}`
                  : `${order.action} "${order.target}" is not a choice the form offers ${who} in ${phaseName(ph)}`,
      });
    });
  return refused;
}

/** The plans, heir's points, research leads and declarations `given` that the form, given them, didn't send: each a
 *  refusal with its reason. */
export function theChoicesTheFormDidntTake(
  given: WhatTheRealmChose,
  names: Record<string, string>,
  sent: unknown,
): ARefusal[] {
  const payload = OrdersARealmSubmitsSchema.parse(sent);
  const refused: ARefusal[] = [];
  const who = (id: string) => names[id] ?? `hero ${id}`;
  for (const [id, p] of Object.entries(given.plans)) {
    const plan = payload.encounterPlans[id];
    const no = (why: string) => refused.push({ hero: id, choice: 'plan', why: `${who(id)}'s plan: ${why}` });
    if (!plan) {
      no('the form has no plan for him');
      continue;
    }
    const tactics = plan.tactics.filter((t) => !t.toUpperCase().startsWith('CS:'));
    const asked = p.tactics.length ? p.tactics : ['ME'];
    if (tactics.join(',') !== asked.join(','))
      no(
        `the form sends the tactics ${tactics.join(', ')}, not ${asked.join(', ')}: a tactic it doesn't offer him is left out`,
      );
    if (p.school && !plan.tactics.includes(`CS:${p.school}`))
      no(`the pre-battle school "${p.school}" is not one the form offers him`);
    if (plan.duelStance !== (p.duelStance || 'refuse'))
      no(`the duel stance "${p.duelStance}" is not one the form offers`);
    if (plan.notes !== p.notes) no('the battle cry was not taken');
    if (p.victorsChoice !== undefined && plan.victorsChoice !== p.victorsChoice)
      no(`the Victor's Choice "${p.victorsChoice}" is not one the form offers him`);
    if (p.takeCaptives !== undefined && plan.takeCaptives !== p.takeCaptives)
      no('the form offers him no Take captives choice');
  }
  for (const [id, points] of Object.entries(given.heirPoints)) {
    if (!points.length) continue;
    const heir = payload.kingSkills?.[id];
    const base: Partial<Record<string, number>> = heir?.base ?? {};
    const spent = Object.entries(heir?.skills ?? {}).reduce(
      (t, [k, v]) => t + Math.max(0, (v ?? 0) - (base[k] ?? 0)),
      0,
    );
    if (!heir) refused.push({ hero: id, choice: 'heir points', why: `${who(id)} is not an heir with points to spend` });
    else if (spent < points.length)
      refused.push({
        hero: id,
        choice: 'heir points',
        why: `${who(id)}'s points: ${String(spent)} of the ${String(points.length)} given were spent (4 in all, 2 in one skill at most)`,
      });
  }
  for (const [key, lead] of Object.entries(given.discoveryChoices))
    if (payload.discoveryChoices?.[key] !== lead)
      refused.push({
        hero: '',
        choice: 'research lead',
        why: `the research lead "${lead}" for ${key} is not one the form offers`,
      });
  for (const [realm, stance] of Object.entries(given.diplomacy))
    if (payload.diplomacy[realm] !== stance)
      refused.push({
        hero: '',
        choice: 'declaration',
        why: `the declaration "${stance}" toward realm ${realm} is not one the form offers this turn`,
      });
  return refused;
}

/** Checks an orders file against the realm's report on the booted form: the refusals, the choices left to play, and
 *  what the form sends for them (the orders the turn plays). */
export async function theOrdersFileChecked(
  form: {
    judge: (
      report: Record<string, unknown>,
      turn: number,
      orders: Record<string, (AnOrderPicked | null)[]>,
    ) => Promise<Record<string, TheFormsVerdict[]>>;
    sends: (report: Record<string, unknown>, turn: number, chose: WhatTheRealmChose) => Promise<unknown>;
  },
  report: Record<string, unknown>,
  turn: number,
  file: AnOrdersFile,
): Promise<{ refused: ARefusal[]; toPlay: WhatTheRealmChose; sent: unknown }> {
  const heroes = theHeroesRefused(report, file);
  const out = new Set(heroes.map((r) => r.hero));
  const asked = Object.fromEntries(Object.entries(file.orders).filter(([id]) => !out.has(id)));
  const phases = thePhasesRefused(file, await form.judge(report, turn, asked));
  const refused = [...heroes, ...phases];
  const toPlay = theChoicesLeft(file, refused);
  const sent = await form.sends(report, turn, toPlay);
  return { refused: [...refused, ...theChoicesTheFormDidntTake(toPlay, file.names, sent)], toPlay, sent };
}
