// The sheet of a realm's turn (B-17aj): a short page in Markdown, 15 KB at most, that a person or Claude reads first,
// before the report itself (a report is 50 to 400 KB a turn). It is made only from what the realm reads (its report,
// its offered orders) and, for a bot realm, the orders it gave; never from the saved state (R-043). Its sections, in
// order: the realm (its treasury), its heroes, the land it holds, the realms it knows, the orders its form offers
// each hero, the orders it gave (a bot realm), and last the turn before's lines, as many as the room left holds.
import type { AHerosOfferedOrders } from './the-orders-the-booted-form-offers-a-realms-heroes.ts';

/** The most a sheet holds, in bytes. */
export const THE_SHEETS_MOST_BYTES = 15_000;

/** What the sheet is made of: what the realm reads for its orders of the turn, and the bot's own orders if it is one. */
export interface WhatTheSheetReads {
  game: string;
  seed: number;
  realm: number;
  turn: number;
  isBot: boolean;
  report: Record<string, unknown>;
  offered: AHerosOfferedOrders[];
  theOrdersTheBotGave: unknown;
}

type Row = Record<string, unknown>;
const rowsOf = (x: unknown): Row[] =>
  Array.isArray(x) ? x.filter((r): r is Row => typeof r === 'object' && r !== null) : [];
const rowOf = (x: unknown): Row => (typeof x === 'object' && x !== null && !Array.isArray(x) ? (x as Row) : {});
const said = (x: unknown): string =>
  typeof x === 'string' ? x : typeof x === 'number' || typeof x === 'boolean' ? String(x) : '';

/** The realm's treasury and standing: the kingdom's figures that are plain numbers, flags or words. */
function theRealm(report: Row): string[] {
  const kingdom = rowOf(report['kingdom']);
  const plain = Object.entries(kingdom).filter(
    ([, v]) => typeof v === 'string' || (typeof v === 'number' && v !== 0) || v === true,
  );
  return ['## The realm', '', plain.map(([k, v]) => `${k} ${said(v)}`).join(' · ')];
}

/** One line a hero: his id and name, where he stands, his health, his skills above 0, his armies and items. */
function itsHeroes(report: Row): string[] {
  const lines = rowsOf(report['characters']).map((c) => {
    const skills = Object.entries(rowOf(c['skills']))
      .filter(([, v]) => typeof v === 'number' && v > 0)
      .map(([k, v]) => `${k} ${said(v)}`)
      .join(', ');
    const armies = rowsOf(c['armies'])
      .map((a) => `${said(a['type'])} (${said(a['quality'])})`)
      .join(', ');
    const items = rowsOf(c['items']).length;
    const king = c['isKing'] === true ? ', king' : '';
    const fallen = c['alive'] === false ? ', fallen' : '';
    return `- ${said(c['id'])} ${said(c['name'])}${king}${fallen}: at ${said(c['locationName'])}; hp ${said(c['hp'])}/${said(c['maxHp'])}; ${skills}; armies: ${armies || 'none'}; items ${String(items)}`;
  });
  return ['## Its heroes', '', ...lines];
}

/** The provinces the realm holds, by name, with their tax. */
function theLandItHolds(report: Row): string[] {
  const held = rowsOf(report['ownedProvinces']);
  const each = held.map((p) => `${said(p['name'])} (${said(p['terrain'])}, tax ${said(p['tax'])})`).join(', ');
  return ['## The land it holds', '', `${String(held.length)} provinces: ${each}`];
}

/** The realms it knows, and how it stands with each. */
function theRealmsItKnows(report: Row): string[] {
  const known = rowsOf(rowOf(report['diplomacy'])['known']);
  const each = known.map(
    (k) => `- ${said(k['name'])} (realm ${said(k['index'])}, ${said(k['alignment'])}): ${said(k['relation'])}`,
  );
  return ['## The realms it knows', '', ...(each.length ? each : ['none yet'])];
}

/** Each hero's orders as his form offers them in his first phase, each with how many targets it offers. */
function theOrdersItsFormOffers(offered: AHerosOfferedOrders[]): string[] {
  const lines = offered.map((h) => {
    const each = h.orders.map(({ order, targets }) =>
      targets.kind === 'a list' || targets.kind === 'boxes'
        ? `${order} (${String(targets.choices.length)})`
        : targets.kind === 'typed'
          ? `${order} (typed)`
          : order,
    );
    return `- ${String(h.id)} ${h.name}: ${each.join(', ')}`;
  });
  return ['## The orders its form offers (first phase; the number of targets; offered.json lists them)', '', ...lines];
}

/** A bot realm's orders on the turn, one line a hero: each phase's order and target. */
function theOrdersTheBotGave(given: unknown): string[] {
  const chars = rowOf(rowOf(given)['chars']);
  const lines = Object.entries(chars).map(([id, c]) => {
    const hero = rowOf(c);
    const phases = rowsOf(hero['ph']).map((p) => said(p['d']) || said(p['a']));
    return `- ${id} ${said(hero['name'])}: ${phases.join(' / ')}`;
  });
  return ['## The orders it gave (a bot realm)', '', ...(lines.length ? lines : ['none'])];
}

/** The sheet of the realm's turn, in Markdown, at most THE_SHEETS_MOST_BYTES bytes. */
export function theSheetOfARealmsTurn(read: WhatTheSheetReads): string {
  const { report } = read;
  const head = [
    `# ${read.game} (seed ${String(read.seed)}), realm ${String(read.realm)}, the orders for turn ${String(read.turn)}`,
    '',
    `${said(report['playerName'])}, ${read.isBot ? 'a bot realm' : 'the scripted realm'}. Made from the realm's report and its form only (report.json, view.json, offered.json beside it).`,
  ];
  const parts = [
    head,
    theRealm(report),
    itsHeroes(report),
    theLandItHolds(report),
    theRealmsItKnows(report),
    theOrdersItsFormOffers(read.offered),
    ...(read.isBot ? [theOrdersTheBotGave(read.theOrdersTheBotGave)] : []),
  ];
  const bytes = (s: string) => Buffer.byteLength(s, 'utf8');
  const cut = (s: string, most: number) => {
    let out = s;
    while (bytes(out) > most) out = out.slice(0, Math.max(0, out.length - Math.ceil((bytes(out) - most) / 3) - 1));
    return out;
  };
  // each section cut to its share, so one long section can't crowd out the rest
  let sheet = parts.map((p) => cut(p.join('\n'), 3_000)).join('\n\n') + '\n';
  const log = rowsOf(report['lastTurnLog']).map((l) => `- ${said(l['text'])}`);
  const title = `\n## The turn before, as the realm read it (${String(log.length)} lines)\n\n`;
  let room = THE_SHEETS_MOST_BYTES - bytes(sheet) - bytes(title) - 40;
  const kept: string[] = [];
  for (const line of log) {
    if (bytes(line) + 1 > room) break;
    kept.push(line);
    room -= bytes(line) + 1;
  }
  const more = log.length - kept.length;
  sheet += title + kept.join('\n') + (more ? `\n- … ${String(more)} more in report.json` : '') + '\n';
  return cut(sheet, THE_SHEETS_MOST_BYTES);
}
