// An orders file checked as the player portal's form would check it (B-17ak1, BOT-C2): before a turn is played on
// the orders Claude (or a person) wrote for a realm, each order is given to the booted form (Claude's tools' fork 1,
// option 2: nothing here copies the form's rules) and each one the realm could not have given is refused, with its
// reason in the game's words. The rest are played.
//
// The file is what the realm chose in the form (WhatTheRealmChose: each hero's orders phase by phase, his plan, an
// heir's points, the research picks, the declarations) and, beside each hero's id, the name the writer read in the
// report: a hero's id can be another man's in a game that has drifted from the one the orders were written for, so a
// name that no longer matches is refused rather than played on the wrong hero.
//
// What is refused, in this order:
// - a hero who is not one of the realm's (his id is not in the report's list), or who has fallen: all his orders, his
//   plan and an heir's points;
// - a hero whose name in the file is not his name in the report: the same;
// - one phase's order that is not in the hero's order list in that phase, or whose target is not one the form offers
//   there, the phases before it given as the file gives them: that phase alone, which then reads "— Choose —" (the
//   turn plays it as Defend, as it does any phase left unchosen); an order in a phase the form locks (before a hero
//   hired this turn may act) is refused the same way;
// - an order the form would take but the tool can't yet send as the form would (KD-599: the copy of the form,
//   tools/the-seeded-games-their-setup-and-their-figures/the-orders-the-player-portal-sends.ts, doesn't hold it): a Search Feature, a Search Lair after a
//   Move in an earlier phase (the form sends the province the Move takes the hero to), and the orders of a hero
//   hired, raised or charmed this turn (`hired_…`, `resurrect_…`, `charm_…`), each refused with that reason.
// A plan named for a hire card (`hired_…`) is left to the form's copy, as the portal sends it.
import { z } from 'zod';
import type {
  AnOrderPicked,
  WhatTheRealmChose,
} from '../../src/schemas/what-a-realm-chooses-in-the-orders-form-and-the-parts-of-the-saved-state-the-form-reads.ts';
import { KC_PHASE_NAMES } from '../../src/content/kingdoms-call-data.ts';
import type { TheFormsVerdict } from './the-orders-the-booted-form-offers-a-realms-heroes.ts';

const AnOrderPickedSchema = z.object({ action: z.string(), target: z.string() }).strict();
const APlanSetSchema = z
  .object({
    tactics: z.array(z.string()),
    school: z.string(),
    notes: z.string(),
    duelStance: z.string(),
    evilMode: z.string().exactOptional(),
  })
  .strict();
/** An orders file: what the realm chose in the form, and each ordered hero's name as the writer read it; and, for a
 *  recording (B-17ak2), a line saying why. */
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

/** One order (or one hero's every order) the tool won't play, and why, in the game's words. */
export interface ARefusal {
  hero: string;
  /** The phase refused (0 to 4), or none when every order of the hero is. */
  phase?: number;
  order?: AnOrderPicked;
  why: string;
}

/** The parts of a report the check reads: the realm's heroes, as its order column lists them. */
type AReportsHero = Record<string, unknown>;

/** The ids the form gives a hero hired, raised or charmed this turn, before he lands. */
const A_CARD = /^(hired|resurrect|charm)_/;
/** The words of a refusal for an order the tool can't yet send as the form would (KD-599). */
const NOT_YET = "the tool can't yet send this as the form would";

/** The phase's name as the form shows it. */
const phaseName = (ph: number) => KC_PHASE_NAMES[ph] ?? `phase ${String(ph + 1)}`;

/** The heroes the file may not order (not the realm's, fallen, or named otherwise), each refused with his reason. */
export function theHeroesRefused(report: Record<string, unknown>, file: AnOrdersFile): ARefusal[] {
  const heroes = (Array.isArray(report['characters']) ? report['characters'] : []) as AReportsHero[];
  const ids = new Set([...Object.keys(file.orders), ...Object.keys(file.plans), ...Object.keys(file.heirPoints)]);
  const refused: ARefusal[] = [];
  for (const id of ids) {
    if (A_CARD.test(id)) {
      if (id in file.orders)
        refused.push({ hero: id, why: `${NOT_YET}: the orders of a hero hired, raised or charmed this turn` });
      continue;
    }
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
      refused.push({
        hero: id,
        phase: ph,
        order,
        why:
          verdict === 'not in his orders'
            ? `${order.action} is not among the orders ${who} may give in ${phaseName(ph)}`
            : verdict === 'a locked phase'
              ? `${who} can give no order in ${phaseName(ph)}: the form locks it`
              : `${order.action} "${order.target}" is not a choice the form offers ${who} in ${phaseName(ph)}`,
      });
    });
  // the orders the form takes that its copy can't yet send as the form does (KD-599)
  for (const [id, phases] of Object.entries(verdicts)) {
    let moved = false;
    phases.forEach((verdict, ph) => {
      const order = file.orders[id]?.[ph];
      if (verdict !== 'taken' || !order) return;
      const who = file.names[id] ?? `hero ${id}`;
      if (order.action === 'Search Feature' || (order.action === 'Search Lair' && moved))
        refused.push({
          hero: id,
          phase: ph,
          order,
          why: `${NOT_YET}: ${who}'s ${order.action} in ${phaseName(ph)}${moved ? ', after a Move' : ''}`,
        });
      if (order.action === 'Move') moved = true;
    });
  }
  return refused;
}

/** Checks an orders file against the realm's report on the booted form: the refusals, and the choices left to play. */
export async function theOrdersFileChecked(
  form: {
    judge: (
      report: Record<string, unknown>,
      turn: number,
      orders: Record<string, (AnOrderPicked | null)[]>,
    ) => Promise<Record<string, TheFormsVerdict[]>>;
  },
  report: Record<string, unknown>,
  turn: number,
  file: AnOrdersFile,
): Promise<{ refused: ARefusal[]; toPlay: WhatTheRealmChose }> {
  const heroes = theHeroesRefused(report, file);
  const out = new Set(heroes.map((r) => r.hero));
  const asked = Object.fromEntries(Object.entries(file.orders).filter(([id]) => !out.has(id) && !A_CARD.test(id)));
  const phases = thePhasesRefused(file, await form.judge(report, turn, asked));
  const refused = [...heroes, ...phases];
  return { refused, toPlay: theChoicesLeft(file, refused) };
}
