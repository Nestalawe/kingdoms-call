// The orders the player portal's form offers a realm's heroes on its report (BOT-C1: the booted form
// judges the targets, and nothing here copies it). The order names come from the form's own
// pure function (theOrdersTheFormOffersAHero); each order's targets from the portal itself, booted in jsdom on a
// stand-in client that holds one game and one realm's slot (no database, no network), the report opened and each
// order chosen in the hero's first phase as a player chooses it (its select, then onActionChange), the target field
// then read: a list's choices, its tick boxes, or a field the player types in, and the order's second field if it has
// one (the province a spell is cast on, the hero who takes a company). Only the first phase is
// read: a later phase's targets hang on where the earlier phases' orders take the hero (the form's predicted
// location), so an orders file's check (`judge`) gives the form each hero's orders phase by phase. What the
// form then sends (`sends`): the orders file's choices given to it as a player gives them, and the payload its
// own submit writes to the realm's row, read back: the tool keeps no copy of the form's payload.
//
// One form is booted once (about 1 s) and judges each report after (about 0.2 s). It needs site/ built
// (`npm run build`), as the page tests do.
import { bootJsdom, readPage, type PageWindow } from '../../tests/lib/boot.ts';
import type {
  AnOrderPicked,
  WhatTheRealmChose,
} from '../../src/schemas/what-a-realm-chooses-in-the-orders-form-and-the-parts-of-the-saved-state-the-form-reads.ts';
import { theOrdersTheFormOffersAHero } from '../../src/ui/player/the-order-forms-ledger-practice-note-order-list-and-magic-levels-on-the-orders-handed-them.ts';

/** One choice in an order's target field: the value the form sends, and the words the player reads. */
export interface ATargetTheFormOffers {
  value: string;
  label: string;
  /** A spell's or a spell item's own second choices: the provinces or heroes it may be cast on. */
  second?: ATargetTheFormOffers[];
}
/** What the form's target field is for an order: a list of choices (a select, or tick boxes: Recruit Armies' units,
 *  Hunting Rumours' lairs, the companies of a hand-over or a pick-up), with the order's second choices where it has a
 *  second list (who takes the companies, say) and Recruit Armies' list of where its companies muster ("to:garrison",
 *  named in the target beside the boxes); Equip Items' slots, each with the items it may hold (a slot that holds two is
 *  there twice), the target naming the items put on; a field the player types in; or none (the order takes no target: no
 *  field, or one that is read-only or disabled); 'not in the form' when the hero's order list doesn't hold the name the
 *  form's function gave (the two disagree: never, so far). */
export type TheTargetsOfAnOrder =
  | { kind: 'a list'; choices: ATargetTheFormOffers[]; second?: ATargetTheFormOffers[] }
  | {
      kind: 'boxes';
      choices: ATargetTheFormOffers[];
      second?: ATargetTheFormOffers[];
      musterTo?: ATargetTheFormOffers[];
    }
  | { kind: 'slots'; slots: { slot: string; choices: ATargetTheFormOffers[] }[] }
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
const slot: Row = {
  id: 'gp0',
  game_id: 'G1',
  user_id: 'u0',
  player_index: 0,
  orders: null,
  orders_submitted: false,
  turn_report: '{}',
};
const game: Row = { id: 'G1', name: 'A replayed game', gm_user_id: 'gm1', status: 'active', turn: 1, max_turns: 0 };
const TABLES: Record<string, Row[]> = { games: [game], game_players: [slot] };

/** A stand-in client: reads the two rows by `eq`, keeps the orders the form saves or submits on the realm's slot as
 *  the database's submit_orders does (no checks: the form's own are what count here), and answers every other call
 *  with nothing. */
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
    rpc: (fn: string, args: Row) => {
      // submit_orders: the orders sent (null: kept), and whether they're submitted (null: kept)
      if (fn === 'submit_orders' && args['p_orders'] !== null) slot['orders'] = args['p_orders'];
      if (fn === 'submit_orders' && args['p_submitted'] !== null) slot['orders_submitted'] = args['p_submitted'];
      return Promise.resolve({ data: null, error: null });
    },
    auth: {
      getSession: () => Promise.resolve({ data: { session }, error: null }),
      getUser: () => Promise.resolve({ data: { user: session.user }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => undefined } } }),
    },
    channel: () => channel,
    removeChannel: () => undefined,
  };
}

// An order's fields in the page, as both functions below read them: its place, its tick boxes wherever they are drawn in
// it, where its recruits muster and what it puts in each slot (two orders' own lists, which write the order's hidden
// target), whether a field can be typed in, and a list's choices. Written into each function's text.
const THE_FIELDS = `
  const byId = (x) => document.getElementById(x);
  const boxesOf = (id, ph) => [...(byId('po-target-wrap-' + id + '-' + ph)?.querySelectorAll('input[type=checkbox]:not([id^="po-extra-"])') ?? [])];
  const musterOf = (id, ph) => byId('po-target-wrap-' + id + '-' + ph)?.querySelector('select.po-recruit-dest') ?? null;
  const slotsOf = (id, ph) => [...(byId('po-equip-wrap-' + id + '-' + ph)?.querySelectorAll('select[data-slot]') ?? [])];
  const canBeTypedIn = (field) => !!field && field.tagName !== 'SELECT' && field.type !== 'hidden' && !field.readOnly && !field.disabled;
  const choicesOf = (list) => [...list.options].filter((o) => !o.disabled && (o.value !== '' || !/^\u2014.*\u2014$/.test(o.textContent.trim()))).map((o) => ({ value: o.value, label: o.textContent.trim() }));
`;

// Each order chosen in the hero's first phase, its target field read, the choice then put back. A list's choices are
// its options but the disabled ones and the form's own "pick one" line, which it writes as an empty value framed by
// dashes ("— Choose target —"); an empty value with other words is a real choice the form sends as it is ("Spy on the
// province", Research's "Any field of study"). A field that is read-only or disabled only tells the player
// something ("Rest — no target needed"): the order takes no target. A spell's second field hangs on the spell (the form
// builds it again for each), so each spell is chosen in turn. A function in the page, given the hero's id
// and the order names (JSON); returns each order's targets (JSON).
const READ_THE_TARGETS = `(id, namesJson) => {${THE_FIELDS}
  const sel = byId('po-action-' + id + '-0');
  if (!sel) return '[]';
  const was = sel.value;
  const second = () => { const f = byId('po-extra-' + id + '-0'); return f && f.tagName === 'SELECT' ? { second: choicesOf(f) } : {}; };
  const out = JSON.parse(namesJson).map((order) => {
    sel.value = order; onActionChange(id, 0, 99); window.__kcRun();
    if (sel.value !== order) return { order, targets: { kind: 'not in the form' } };
    const boxes = boxesOf(id, 0);
    if (boxes.length) return { order, targets: { kind: 'boxes', choices: boxes.map((b) => ({ value: b.value, label: (b.closest('label')?.textContent ?? '').trim() })), ...second(), ...(musterOf(id, 0) ? { musterTo: choicesOf(musterOf(id, 0)) } : {}) } };
    const slots = slotsOf(id, 0);
    if (slots.length) return { order, targets: { kind: 'slots', slots: slots.map((s) => ({ slot: s.dataset.slot, choices: choicesOf(s) })) } };
    const field = byId('po-target-' + id + '-0');
    if (field && field.tagName === 'SELECT') {
      const choices = choicesOf(field);
      if (!(field.getAttribute('onchange') ?? '').startsWith('onSpellChange')) return { order, targets: { kind: 'a list', choices, ...second() } };
      const each = choices.map((c) => {
        const spells = byId('po-target-' + id + '-0');
        spells.value = c.value; spells.dispatchEvent(new Event('change'));
        return { ...c, ...second() };
      });
      return { order, targets: { kind: 'a list', choices: each } };
    }
    if (canBeTypedIn(field)) return { order, targets: { kind: 'typed', field: field.type } };
    return { order, targets: { kind: 'none' } };
  });
  sel.value = was; onActionChange(id, 0, 99); window.__kcRun();
  return JSON.stringify(out);
}`;

/** What the form says of one phase's order, given as a player gives it after the phases before: taken, or refused
 *  because the hero's order list doesn't hold it, or because its target field or its second field doesn't offer the
 *  choice. */
export type TheFormsVerdict =
  | 'taken'
  | 'not in his orders'
  | 'not a target the form offers'
  | 'not a second choice the form offers'
  | 'a locked phase'
  | 'no card in the form';

// A hero's orders given phase by phase, as a player gives them: each order through its select and onActionChange, its
// target through its field and the field's change (or its boxes ticked, wherever the form draws them, with where its
// recruits muster if the target names it; or its slots, each given an item the target names), then its second
// choice through the form's own second field (a Rite of Blood's through the marks beside each company, which write it),
// so that each later phase is built on where the earlier ones take him (the form's predicted location). A field that is
// read-only or disabled is never written to: a target given to its order is refused. An order the form refuses is put
// back to "— Choose —" before the next phase, as the turn will read it. A function in the page, given the hero's id
// and his orders (JSON: five phases, each null or { action, target, extra? }; an extra left out or empty leaves the
// second field as the form has it); returns each phase's verdict (JSON). The card of a hero
// hired, raised or charmed this turn (`hired_…`, `resurrect_…`, `charm_…`) is there only once the order that makes
// it is given, so a card is judged after the heroes; a card no order made has no phase at all ('no card in the form').
const JUDGE_THE_ORDERS = `(id, phasesJson) => {${THE_FIELDS}
  const give = (field, value) => {
    // a tick box that is an order's second choice (a Move's "only if I won the battle before it"): ticked for its own value, cleared for none
    if (field && field.type === 'checkbox') {
      if (value !== '' && value !== field.value) return false;
      if (field.checked !== (value !== '')) field.click();
      return true;
    }
    if (field && field.tagName === 'SELECT') {
      if (![...field.options].some((x) => x.value === value && !x.disabled)) return false;
    } else if (!canBeTypedIn(field)) return value === '' || (!!field && field.value === value);
    field.value = value; field.dispatchEvent(new Event('change'));
    return true;
  };
  // the values a list of choices names, in one order; where recruits muster ('to:…') is no box
  const listed = (text) => text.split(',').filter((v) => v && !v.startsWith('to:')).sort().join(',');
  const tick = (ph, target) => {
    // the form sends the boxes ticked, their values joined by commas: one free box a unit; and, after them, where the
    // recruits muster, unless it is with the hero himself. A target that names no place leaves the list as the form has it
    const named = target.split(',').filter(Boolean);
    const places = named.filter((v) => v.startsWith('to:'));
    const wanted = named.filter((v) => !v.startsWith('to:'));
    if (places.length > 1 || (places.length && !give(musterOf(id, ph), places[0]))) return false;
    for (const value of wanted) {
      const box = boxesOf(id, ph).find((b) => b.value === value && !b.disabled && !b.checked);
      if (!box) return false;
      box.click();
    }
    return wanted.length > 0 && listed(byId('po-target-' + id + '-' + ph).value) === listed(wanted.join(','));
  };
  // Equip Items' slots: each item named goes into the first free slot that lists it, and every other slot is left empty;
  // a target that names none leaves them as the form shows them
  const wear = (ph, target) => {
    const wanted = [...new Set(target.split(',').filter(Boolean))];
    if (!wanted.length) return true;
    const free = slotsOf(id, ph);
    const worn = [];
    for (const name of wanted) {
      const at = free.findIndex((s) => [...s.options].some((o) => o.value === name && !o.disabled));
      if (at < 0) return false;
      worn.push([free.splice(at, 1)[0], name]);
    }
    for (const s of free) give(s, '');
    for (const [s, name] of worn) give(s, name);
    return listed(byId('po-target-' + id + '-' + ph).value) === listed(wanted.join(','));
  };
  const giveTheTarget = (ph, target) => {
    if (boxesOf(id, ph).length) return tick(ph, target);
    if (slotsOf(id, ph).length) return wear(ph, target);
    return give(byId('po-target-' + id + '-' + ph), target);
  };
  const sides = (text) => text.split('|').map((part) => { const [side, places = ''] = part.split(':'); return side + ':' + listed(places); }).sort().join('|');
  const giveTheSecond = (ph, extra) => {
    const marks = [...document.querySelectorAll('select.bo-sel[data-cid="' + id + '"][data-ph="' + ph + '"]')];
    if (!marks.length) return give(byId('po-extra-' + id + '-' + ph), extra);
    for (const part of extra.split('|')) {
      const [side, places = ''] = part.split(':');
      for (const place of places.split(',').filter(Boolean)) {
        const mark = marks.find((m) => m.getAttribute('data-idx') === place);
        if (!mark || !give(mark, side)) return false;
      }
    }
    return sides(byId('po-extra-' + id + '-' + ph).value) === sides(extra);
  };
  const run = () => window.__kcRun();
  const aCard = /^(hired|resurrect|charm)_/.test(id) && !document.querySelector('[id^="po-action-' + id + '-"]');
  return JSON.stringify(JSON.parse(phasesJson).map((o, ph) => {
    const sel = byId('po-action-' + id + '-' + ph);
    if (!o) return 'taken';
    if (aCard) return 'no card in the form';
    if (!sel) return 'a locked phase';
    const putBack = (why) => { sel.value = ''; onActionChange(id, ph, 99); run(); return why; };
    sel.value = o.action; onActionChange(id, ph, 99); run();
    if (sel.value !== o.action) return putBack('not in his orders');
    if (!giveTheTarget(ph, o.target)) return putBack('not a target the form offers');
    run();
    if (o.extra && !giveTheSecond(ph, o.extra)) return putBack('not a second choice the form offers');
    run();
    return 'taken';
  }));
}`;

// The rest of the realm's choices given to the form as a player gives them: each hero's plan (each tactic through its
// button, one that casts a named spell through the form's own list of spells, the school through its picker, the battle
// cry, the duel stance, the Victor's Choice, Take captives), the research leads and the declarations through their
// buttons. A function in the page, given the choices (JSON).
const GIVE_THE_REST = `(choseJson) => {
  const chose = JSON.parse(choseJson);
  const byId = (x) => document.getElementById(x);
  for (const [id, p] of Object.entries(chose.plans)) {
    const tactics = byId('ep-tactics-' + id);
    if (!tactics) continue;
    while (tactics.value.split(',').filter(Boolean).length) removeEncounterTactic(id, 0);
    const buttons = [...tactics.previousElementSibling.querySelectorAll('button')];
    for (const tactic of p.tactics) {
      const spell = tactic.startsWith('CA:') ? tactic.slice(3) : '';
      buttons.find((b) => b.textContent.trim() === '+ ' + (spell ? 'CA' : tactic))?.click();
      if (!spell) continue;
      // the form asks which spell: its own button for the one named, or none (the picker is then put away)
      const picker = byId('ep-spell-picker-' + id);
      const asks = (b) => (b.getAttribute('onclick') || '').startsWith('confirmEPSpell(') && b.getAttribute('onclick').includes(JSON.stringify(spell));
      [...(picker ? picker.querySelectorAll('button') : [])].find(asks)?.click();
      byId('ep-spell-picker-' + id)?.remove();
    }
    clearPreSchool(id);
    if (p.school) {
      openPreSchoolPicker(id);
      const picker = byId('ep-school-picker-' + id);
      [...(picker ? picker.querySelectorAll('button') : [])].find((b) => (b.getAttribute('onclick') || '').includes(JSON.stringify(p.school)))?.click();
    }
    const notes = byId('ep-notes-' + id); if (notes) notes.value = p.notes;
    const duel = byId('ep-duel-' + id); if (duel) duel.value = p.duelStance;
    const choose = (field, value) => { if (field && [...field.options].some((o) => o.value === value)) field.value = value; };
    if (p.victorsChoice !== undefined) choose(byId('ep-victors-choice-' + id), p.victorsChoice);
    if (p.takeCaptives !== undefined) choose(byId('ep-take-captives-' + id), p.takeCaptives ? 'take' : 'slay');
  }
  window.__kcRun();
  for (const [key, lead] of Object.entries(chose.discoveryChoices))
    [...document.querySelectorAll('#orders-discovery-choice input[type=radio]')].find((r) => r.name === 'dc-' + key && r.value === lead)?.click();
  for (const [realm, stance] of Object.entries(chose.diplomacy))
    [...document.querySelectorAll('#orders-diplomacy button')].find((b) => b.getAttribute('onclick') === 'setDiploChoice(' + realm + ',' + JSON.stringify(stance) + ')')?.click();
  window.__kcRun();
}`;

/** Gives `chose` to the form opened on a report in `W` (the player portal booted in jsdom, its short timers run by
 *  `window.__kcRun`), as a player gives it: an heir's points first (each saves a draft and builds the form again from
 *  it), then each hero's orders phase by phase as `judge` gives them (a hire card's after the heroes'), then the plans,
 *  the research leads and the declarations. Returns each hero's verdict phase by phase; submits nothing. The one way
 *  the tool's `sends`, and the page test that holds the matrix's copy of the form to the portal, give the form a
 *  realm's choices. */
export async function theChoicesGivenToTheForm(
  W: PageWindow,
  chose: WhatTheRealmChose,
): Promise<Record<string, TheFormsVerdict[]>> {
  const spendAnHeirsPoint = W.eval(
    'async (id, skill) => { await allocateHeirSkill(id, skill, 1); window.__kcRun(); }',
  ) as (id: number, skill: string) => Promise<void>;
  const judgeTheOrders = W.eval(JUDGE_THE_ORDERS) as (id: string, phasesJson: string) => string;
  const giveTheRest = W.eval(GIVE_THE_REST) as (choseJson: string) => void;
  for (const [id, points] of Object.entries(chose.heirPoints))
    for (const k of points) await spendAnHeirsPoint(Number(id), k);
  const verdicts: Record<string, TheFormsVerdict[]> = {};
  for (const [id, phases] of Object.entries(chose.orders))
    verdicts[id] = JSON.parse(judgeTheOrders(id, JSON.stringify(phases))) as TheFormsVerdict[];
  giveTheRest(JSON.stringify(chose));
  return verdicts;
}

/** The player portal booted once in jsdom, ready to judge reports: `offers(report, turn)` gives each hero the report
 *  lists his orders by name (the form's function) and their targets (the form's fields); `alsoAsk` names orders to
 *  ask of every hero besides (one his list lacks comes back 'not in the form'); `judge(report, turn, orders)` gives
 *  each hero's orders to the form phase by phase, as a player would, and says of each phase whether the form takes it;
 *  `sends(report, turn, chose)` gives the form every choice (an heir's points, then the orders as `judge`
 *  gives them, then the plans, the research leads and the declarations), submits, and returns what the form wrote to
 *  the realm's row, refusing to if the form refused any of the orders; `close()` ends it. */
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
  sends: (report: Record<string, unknown>, turn: number, chose: WhatTheRealmChose) => Promise<unknown>;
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
    await new Promise((r) => setTimeout(r, 0)); // a draft the last report's form was saving lands before its row is cleared
    game['turn'] = turn;
    Object.assign(slot, {
      turn_report: JSON.stringify(report),
      player_index: report['playerIndex'] ?? 0,
      orders: null,
      orders_submitted: false,
    });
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
  async function sends(report: Record<string, unknown>, turn: number, chose: WhatTheRealmChose): Promise<unknown> {
    await open(report, turn);
    for (const [id, verdicts] of Object.entries(await theChoicesGivenToTheForm(W, chose))) {
      const refused = verdicts.findIndex((v) => v !== 'taken');
      if (refused >= 0)
        throw new Error(
          `the form refused hero ${id}'s order in phase ${String(refused + 1)} (${String(verdicts[refused])}): check the orders first`,
        );
    }
    await W.eval(`(async()=>{ await doSubmitOrders(); window.__kcRun(); })()`);
    if (errors.length) throw new Error(`the booted form failed on the orders: ${errors.join('; ')}`);
    if (slot['orders_submitted'] !== true || typeof slot['orders'] !== 'string')
      throw new Error('the booted form submitted no orders');
    return JSON.parse(slot['orders']) as unknown;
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
    sends,
    close: () => {
      W.close();
    },
  };
}
