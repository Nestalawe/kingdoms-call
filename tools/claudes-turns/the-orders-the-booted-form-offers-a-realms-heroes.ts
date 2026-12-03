// The orders the player portal's form offers a realm's heroes on its report (B-17aj, BOT-C1; Claude's tools' fork 1,
// option 2: the booted form judges the targets, and nothing here copies it). The order names come from the form's own
// pure function (theOrdersTheFormOffersAHero); each order's targets from the portal itself, booted in jsdom on a
// stand-in client that holds one game and one realm's slot (no database, no network), the report opened and each
// order chosen in the hero's first phase as a player chooses it (its select, then onActionChange), the target field
// then read: a list's choices, the Recruit Armies boxes, or a field the player types in. Only the first phase is
// read: a later phase's targets hang on where the earlier phases' orders take the hero (the form's predicted
// location), so an orders file's check (B-17ak1, `judge`) gives the form each hero's orders phase by phase.
//
// One form is booted once (about 1 s) and judges each report after (about 0.2 s). It needs site/ built
// (`npm run build`), as the page tests do.
import { bootJsdom, readPage, type PageWindow } from '../../tests/lib/boot.ts';
import type { AnOrderPicked } from '../../src/schemas/what-a-realm-chooses-in-the-orders-form-and-the-parts-of-the-saved-state-the-form-reads.ts';
import { theOrdersTheFormOffersAHero } from '../../src/ui/player/the-order-forms-ledger-practice-note-order-list-and-magic-levels-on-the-orders-handed-them.ts';

/** One choice in an order's target field: the value the form sends, and the words the player reads. */
export interface ATargetTheFormOffers {
  value: string;
  label: string;
}
/** What the form's target field is for an order: a list of choices (a select, or the Recruit Armies boxes), a field
 *  the player types in, or none (the order takes no target); 'not in the form' when the hero's order list doesn't
 *  hold the name the form's function gave (the two disagree: never, so far). */
export type TheTargetsOfAnOrder =
  | { kind: 'a list'; choices: ATargetTheFormOffers[] }
  | { kind: 'boxes'; choices: ATargetTheFormOffers[] }
  | { kind: 'typed'; field: string }
  | { kind: 'none' }
  | { kind: 'not in the form' };
/** A hero's orders as the form offers them in his first phase: each order by name, with its targets. */
export interface AHerosOfferedOrders {
  id: number;
  name: string;
  orders: { order: string; targets: TheTargetsOfAnOrder }[];
}

type Row = Record<string, unknown>;
const slot: Row = { id: 'gp0', game_id: 'G1', user_id: 'u0', player_index: 0, orders: null, turn_report: '{}' };
const game: Row = { id: 'G1', name: 'A replayed game', gm_user_id: 'gm1', status: 'active', turn: 1, max_turns: 0 };
const TABLES: Record<string, Row[]> = { games: [game], game_players: [slot] };

/** A stand-in client: reads the two rows by `eq`, answers every other call with nothing, and saves nothing. */
function aClientOnTwoRows(): unknown {
  const query = (table: string) => {
    const where: [string, unknown][] = [];
    const rows = () => (TABLES[table] ?? []).filter((r) => where.every(([k, v]) => r[k] === v));
    const one = () => Promise.resolve({ data: rows()[0] ? { ...rows()[0] } : null, error: null });
    const q: Record<string, unknown> = {
      eq: (k: string, v: unknown) => (where.push([k, v]), q),
      single: one,
      maybeSingle: one,
      then: (resolve: (r: unknown) => unknown, reject: (e: unknown) => unknown) =>
        Promise.resolve({ data: rows().map((r) => ({ ...r })), error: null }).then(resolve, reject),
    };
    for (const m of ['select', 'neq', 'in', 'is', 'not', 'or', 'gt', 'gte', 'lt', 'lte', 'order', 'limit', 'range'])
      q[m] = () => q;
    for (const m of ['insert', 'upsert', 'delete', 'update']) q[m] = () => q;
    return q;
  };
  const session = { user: { id: 'u0', email: 'player@example.com' } };
  const channel = { on: () => channel, subscribe: () => channel, unsubscribe: () => undefined };
  return {
    from: query,
    rpc: () => Promise.resolve({ data: null, error: null }),
    auth: {
      getSession: () => Promise.resolve({ data: { session }, error: null }),
      getUser: () => Promise.resolve({ data: { user: session.user }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => undefined } } }),
    },
    channel: () => channel,
    removeChannel: () => undefined,
  };
}

// Each order chosen in the hero's first phase, its target field read, the choice then put back. A list's choices are
// its options but the disabled ones and the form's own "pick one" line, which it writes as an empty value framed by
// dashes ("— Choose target —"); an empty value with other words is a real choice the form sends as it is ("Spy on the
// province", Research's "Any field of study"). A function in the
// page, given the hero's id and the order names (JSON); returns each order's targets (JSON).
const READ_THE_TARGETS = `(id, namesJson) => {
  const byId = (x) => document.getElementById(x);
  const sel = byId('po-action-' + id + '-0');
  if (!sel) return '[]';
  const was = sel.value;
  const out = JSON.parse(namesJson).map((order) => {
    sel.value = order; onActionChange(id, 0, 99); window.__kcRun();
    if (sel.value !== order) return { order, targets: { kind: 'not in the form' } };
    const wrap = byId('po-target-wrap-inner-' + id + '-0');
    const boxes = [...(wrap ? wrap.querySelectorAll('input[type=checkbox]') : [])];
    if (boxes.length) return { order, targets: { kind: 'boxes', choices: boxes.map((b) => ({ value: b.value, label: (b.closest('label')?.textContent ?? '').trim() })) } };
    const field = byId('po-target-' + id + '-0');
    if (field && field.tagName === 'SELECT')
      return { order, targets: { kind: 'a list', choices: [...field.options].filter((o) => !o.disabled && (o.value !== '' || !/^\u2014.*\u2014$/.test(o.textContent.trim()))).map((o) => ({ value: o.value, label: o.textContent.trim() })) } };
    if (field && field.type !== 'hidden') return { order, targets: { kind: 'typed', field: field.type } };
    return { order, targets: { kind: 'none' } };
  });
  sel.value = was; onActionChange(id, 0, 99); window.__kcRun();
  return JSON.stringify(out);
}`;

/** What the form says of one phase's order, given as a player gives it after the phases before: taken, or refused
 *  because the hero's order list doesn't hold it, or because its target field doesn't offer the target. */
export type TheFormsVerdict = 'taken' | 'not in his orders' | 'not a target the form offers' | 'a locked phase';

// A hero's orders given phase by phase, as a player gives them: each order through its select and onActionChange, its
// target through its field and the field's change (or the Recruit Armies box ticked), so that each later phase is
// built on where the earlier ones take him (the form's predicted location). An order the form refuses is put back to
// "— Choose —" before the next phase, as the turn will read it. A function in the page, given the hero's id and his
// orders (JSON: five phases, each null or { action, target }); returns each phase's verdict (JSON).
const JUDGE_THE_ORDERS = `(id, phasesJson) => {
  const byId = (x) => document.getElementById(x);
  const run = () => window.__kcRun();
  return JSON.stringify(JSON.parse(phasesJson).map((o, ph) => {
    const sel = byId('po-action-' + id + '-' + ph);
    if (!o) return 'taken';
    if (!sel) return 'a locked phase';
    const putBack = (why) => { sel.value = ''; onActionChange(id, ph, 99); run(); return why; };
    sel.value = o.action; onActionChange(id, ph, 99); run();
    if (sel.value !== o.action) return putBack('not in his orders');
    const wrap = byId('po-target-wrap-inner-' + id + '-' + ph);
    const boxes = [...(wrap ? wrap.querySelectorAll('input[type=checkbox]') : [])];
    const field = byId('po-target-' + id + '-' + ph);
    if (boxes.length) {
      // the form sends the boxes ticked, their values joined by commas: one free box a unit
      const units = o.target.split(',').filter(Boolean);
      if (!units.length) return putBack('not a target the form offers');
      for (const unit of units) {
        const box = boxes.find((b) => b.value === unit && !b.disabled && !b.checked);
        if (!box) return putBack('not a target the form offers');
        box.click();
      }
    } else if (field && field.tagName === 'SELECT') {
      if (![...field.options].some((x) => x.value === o.target && !x.disabled)) return putBack('not a target the form offers');
      field.value = o.target; field.dispatchEvent(new Event('change'));
    } else if (field && field.type !== 'hidden') {
      field.value = o.target; field.dispatchEvent(new Event('change'));
    } else if (o.target !== '' && !(field && field.value === o.target)) return putBack('not a target the form offers');
    run();
    return 'taken';
  }));
}`;

/** The player portal booted once in jsdom, ready to judge reports: `offers(report, turn)` gives each hero the report
 *  lists his orders by name (the form's function) and their targets (the form's fields); `alsoAsk` names orders to
 *  ask of every hero besides (one his list lacks comes back 'not in the form'); `judge(report, turn, orders)` gives
 *  each hero's orders to the form phase by phase, as a player would, and says of each phase whether the form takes it
 *  (B-17ak1); `close()` ends it. */
export async function theBootedOrderForm(): Promise<{
  offers: (
    report: Record<string, unknown>,
    turn: number,
    alsoAsk?: readonly string[],
  ) => Promise<AHerosOfferedOrders[]>;
  judge: (
    report: Record<string, unknown>,
    turn: number,
    orders: Record<string, (AnOrderPicked | null)[]>,
  ) => Promise<Record<string, TheFormsVerdict[]>>;
  close: () => void;
}> {
  const errors: string[] = [];
  const client = aClientOnTwoRows();
  const W: PageWindow = bootJsdom(readPage('kingdoms-call-player-portal.html'), {
    supabase: { createClient: () => client },
    setup(w) {
      w.addEventListener('error', (e) => errors.push(e.error?.stack ?? e.message));
      w.onunhandledrejection = (e) => errors.push(String(e.reason));
      w.console.error = (...a) => errors.push('console.error: ' + a.map(String).join(' '));
      w.console.warn = () => undefined;
      w.console.log = () => undefined;
      w['alert'] = () => undefined;
      w['scrollTo'] = () => undefined; // jsdom has no scrolling
    },
  }).window;
  await new Promise((r) => setTimeout(r, 900));
  // The page's short timers are queued and run in order at the end of each step (as the page tests do); long ones
  // (polls) are dropped.
  W.eval(`window.__kcQ=[];window.__kcN=0;
    window.setTimeout=(f,ms,...a)=>{ if(ms>=1000) return 0; const id=++window.__kcN; window.__kcQ.push({f,a,ms:+ms||0,id}); return id; };
    window.clearTimeout=id=>{ window.__kcQ=window.__kcQ.filter(t=>t.id!==id); };
    window.__kcRun=()=>{ for(let r=0;r<20&&window.__kcQ.length;r++){ const q=window.__kcQ.splice(0).sort((x,y)=>x.ms-y.ms||x.id-y.id);
      for(const t of q){ if(typeof t.f==='function') t.f(...t.a); } } };`);
  const readTheTargets = W.eval(READ_THE_TARGETS) as (id: number, namesJson: string) => string;
  const judgeTheOrders = W.eval(JUDGE_THE_ORDERS) as (id: string, phasesJson: string) => string;
  /** Opens the report on the form, its fields fresh. */
  async function open(report: Record<string, unknown>, turn: number): Promise<void> {
    game['turn'] = turn;
    Object.assign(slot, { turn_report: JSON.stringify(report), player_index: report['playerIndex'] ?? 0 });
    errors.length = 0;
    await W.eval(`(async()=>{ await openReport('gp0'); window.__kcRun(); })()`);
  }
  async function judge(
    report: Record<string, unknown>,
    turn: number,
    orders: Record<string, (AnOrderPicked | null)[]>,
  ): Promise<Record<string, TheFormsVerdict[]>> {
    await open(report, turn);
    const verdicts: Record<string, TheFormsVerdict[]> = {};
    for (const [id, phases] of Object.entries(orders))
      verdicts[id] = JSON.parse(judgeTheOrders(id, JSON.stringify(phases))) as TheFormsVerdict[];
    if (errors.length) throw new Error(`the booted form failed on the orders: ${errors.join('; ')}`);
    return verdicts;
  }
  async function offers(
    report: Record<string, unknown>,
    turn: number,
    alsoAsk: readonly string[] = [],
  ): Promise<AHerosOfferedOrders[]> {
    await open(report, turn);
    const heroes = (Array.isArray(report['characters']) ? report['characters'] : []) as Row[];
    const out = heroes
      .filter((c) => c['alive'] !== false && typeof c['id'] === 'number')
      .map((c) => {
        const id = Number(c['id']);
        const names = [...theOrdersTheFormOffersAHero(report, c), ...alsoAsk];
        const orders = JSON.parse(readTheTargets(id, JSON.stringify(names))) as AHerosOfferedOrders['orders'];
        return { id, name: typeof c['name'] === 'string' ? c['name'] : '', orders };
      });
    if (errors.length) throw new Error(`the booted form failed on the report: ${errors.join('; ')}`);
    return out;
  }
  return {
    offers,
    judge,
    close: () => {
      W.close();
    },
  };
}
