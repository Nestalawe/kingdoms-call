// The sheet of a realm's turn: a short page in Markdown, 15 KB at most, that a person or Claude reads first,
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

const bytes = (s: string): number => Buffer.byteLength(s, 'utf8');

/** `s` in at most `most` bytes, cut on a whole character (never inside one), '…' where it is cut. */
function onWholeCharacters(s: string, most: number): string {
  if (bytes(s) <= most) return s;
  let used = bytes('…');
  let out = '';
  for (const ch of s) {
    if (used + bytes(ch) > most) break;
    out += ch;
    used += bytes(ch);
  }
  return out + '…';
}

/** `items` packed into lines of about `width` characters, joined by `between`, each item whole. */
function packedInLines(items: string[], between: string, width = 160): string[] {
  const lines: string[] = [];
  for (const item of items) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + between.length + item.length <= width)
      lines[lines.length - 1] = last + between + item;
    else lines.push(item);
  }
  return lines;
}

/** No line of a section runs past this many bytes (cut on a whole character). */
const A_LINES_MOST_BYTES = 1_000;
/** The room for the "… N more" line a section ends with when it is cut. */
const THE_MORE_LINES_ROOM = 80;

/** A section: its heading, then as many whole lines as `room` bytes hold, and, when some are left out, a last line
 *  that says how many and where to read them (`more`). */
function aSection(heading: string, lines: string[], room: number, more: (left: number) => string): string {
  const out = [heading, ''];
  let used = bytes(heading) + 2;
  for (const [i, whole] of lines.entries()) {
    const line = onWholeCharacters(whole, A_LINES_MOST_BYTES);
    if (used + bytes(line) + 1 + THE_MORE_LINES_ROOM > room) {
      out.push(`- … ${more(lines.length - i)}`);
      return out.join('\n');
    }
    out.push(line);
    used += bytes(line) + 1;
  }
  return out.join('\n');
}

/** Each section's room in bytes, so that one long section can't crowd out the rest; together with the head they
 *  leave the turn before's lines at least about 2 KB. */
const ROOM = { realm: 1_200, heroes: 3_000, land: 1_000, realms: 1_000, offered: 3_500, bot: 2_500 } as const;

/** The realm's treasury and standing: the kingdom's figures that are plain numbers, flags or words. */
function theRealm(report: Row): string {
  const kingdom = rowOf(report['kingdom']);
  const plain = Object.entries(kingdom).filter(
    ([, v]) => typeof v === 'string' || (typeof v === 'number' && v !== 0) || v === true,
  );
  const items = plain.map(([k, v]) => `${k} ${said(v)}`);
  return aSection(
    '## The realm',
    packedInLines(items, ' · '),
    ROOM.realm,
    (n) => `${String(n)} more lines of its figures in report.json (kingdom)`,
  );
}

/** One line a hero: his id and name, where he stands, his health, his skills above 0, his armies (a skeletal company
 *  marked) and items. A fallen hero's line is short: id and name, fallen, and where their body lies if the report's
 *  fallen list says (the place and health the report still holds for them are from before the fall). */
function itsHeroes(report: Row): string {
  const whereTheBodyLies = new Map(
    rowsOf(report['visibleDeadHeroes']).map((g) => [said(g['id']), said(g['locationName'])] as const),
  );
  const lines = rowsOf(report['characters']).map((c) => {
    const king = c['isKing'] === true ? ', king' : '';
    if (c['alive'] === false) {
      const where = whereTheBodyLies.get(said(c['id'])) ?? '';
      const lies = where && where !== 'unknown' ? `; their body lies at ${where}` : '';
      return `- ${said(c['id'])} ${said(c['name'])}${king}, fallen${lies}`;
    }
    const skills = Object.entries(rowOf(c['skills']))
      .filter(([, v]) => typeof v === 'number' && v > 0)
      .map(([k, v]) => `${k} ${said(v)}`)
      .join(', ');
    const armies = rowsOf(c['armies'])
      .map((a) => `${said(a['type'])} (${said(a['quality'])}${a['skeletal'] === true ? ', skeletal' : ''})`)
      .join(', ');
    const items = rowsOf(c['items']).length;
    return `- ${said(c['id'])} ${said(c['name'])}${king}: at ${said(c['locationName'])}; hp ${said(c['hp'])}/${said(c['maxHp'])}; ${skills}; armies: ${armies || 'none'}; items ${String(items)}`;
  });
  return aSection('## Its heroes', lines, ROOM.heroes, (n) => `${String(n)} more heroes in report.json (characters)`);
}

/** The provinces the realm holds, by name, with their tax. */
function theLandItHolds(report: Row): string {
  const held = rowsOf(report['ownedProvinces']);
  const each = held.map((p) => `${said(p['name'])} (${said(p['terrain'])}, tax ${said(p['tax'])})`);
  return aSection(
    `## The land it holds (${String(held.length)} provinces)`,
    packedInLines(each, ', '),
    ROOM.land,
    (n) => `${String(n)} more lines of provinces in report.json (ownedProvinces)`,
  );
}

/** The realms it knows, and how it stands with each. */
function theRealmsItKnows(report: Row): string {
  const known = rowsOf(rowOf(report['diplomacy'])['known']);
  const each = known.map(
    (k) => `- ${said(k['name'])} (realm ${said(k['index'])}, ${said(k['alignment'])}): ${said(k['relation'])}`,
  );
  return aSection(
    '## The realms it knows',
    each.length ? each : ['none yet'],
    ROOM.realms,
    (n) => `${String(n)} more realms in report.json (diplomacy)`,
  );
}

/** How many items a hero's slots may hold between them, each counted once (an item two slots list is one). */
function theItemsHisSlotsMayHold(slots: { choices: { value: string }[] }[]): number {
  return new Set(slots.flatMap((s) => s.choices.map((c) => c.value))).size;
}

/** Each hero's orders as his form offers them in his first phase, each with how many targets it offers. */
function theOrdersItsFormOffers(offered: AHerosOfferedOrders[]): string {
  const lines = offered.map((h) => {
    const each = h.orders.map(({ order, targets }) =>
      targets.kind === 'a list' || targets.kind === 'boxes'
        ? `${order} (${String(targets.choices.length)})`
        : targets.kind === 'slots'
          ? `${order} (${String(theItemsHisSlotsMayHold(targets.slots))})`
          : targets.kind === 'typed'
            ? `${order} (typed)`
            : order,
    );
    return `- ${String(h.id)} ${h.name}: ${each.join(', ')}`;
  });
  return aSection(
    '## The orders its form offers (first phase; the number of targets; offered.json lists them)',
    lines,
    ROOM.offered,
    (n) => `${String(n)} more heroes in offered.json`,
  );
}

/** A bot realm's orders on the turn, one line a hero: each phase's order and target. */
function theOrdersTheBotGave(given: unknown): string {
  const chars = rowOf(rowOf(given)['chars']);
  const lines = Object.entries(chars).map(([id, c]) => {
    const hero = rowOf(c);
    const phases = rowsOf(hero['ph']).map((p) => said(p['d']) || said(p['a']));
    return `- ${id} ${said(hero['name'])}: ${phases.join(' / ')}`;
  });
  return aSection(
    '## The orders it gave (a bot realm)',
    lines.length ? lines : ['none'],
    ROOM.bot,
    (n) => `${String(n)} more heroes in bot.json`,
  );
}

/** The sheet of the realm's turn, in Markdown, at most THE_SHEETS_MOST_BYTES bytes, every line whole but for a line
 *  longer than A_LINES_MOST_BYTES, cut on a whole character with '…'. */
export function theSheetOfARealmsTurn(read: WhatTheSheetReads): string {
  const { report } = read;
  const head = onWholeCharacters(
    [
      `# ${read.game} (seed ${String(read.seed)}), realm ${String(read.realm)}, the orders for turn ${String(read.turn)}`,
      '',
      `${said(report['playerName'])}, ${read.isBot ? 'a bot realm' : 'the realm played'}. Made from the realm's report and its form only (report.json, view.json, offered.json beside it).`,
    ].join('\n'),
    A_LINES_MOST_BYTES,
  );
  const parts = [
    head,
    theRealm(report),
    itsHeroes(report),
    theLandItHolds(report),
    theRealmsItKnows(report),
    theOrdersItsFormOffers(read.offered),
    ...(read.isBot ? [theOrdersTheBotGave(read.theOrdersTheBotGave)] : []),
  ];
  const sheet = parts.join('\n\n') + '\n';
  const log = rowsOf(report['lastTurnLog']).map((l) => `- ${said(l['text'])}`);
  const room = THE_SHEETS_MOST_BYTES - bytes(sheet) - 1;
  return (
    sheet +
    '\n' +
    aSection(
      `## The turn before, as the realm read it (${String(log.length)} lines)`,
      log,
      room,
      (n) => `${String(n)} more in report.json (lastTurnLog)`,
    ) +
    '\n'
  );
}
