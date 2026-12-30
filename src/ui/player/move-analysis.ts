import { kcArg, kcHtml, type KcSafeHtml } from '../shared/kc-safe.ts';
import { KC_HEX_DIRS, KC_TEMPERS, KC_MAGIC_SCHOOLS } from '../../content/kingdoms-call-data.ts';
import { SKILL_LABELS } from './the-order-forms-ledger-practice-note-order-list-and-magic-levels-on-the-orders-handed-them.ts';
import {
  theCombatSpellsBySchool,
  theHexNextToAProvinceInADirection,
} from '../../shared/the-engines-rules-the-player-portal-shares.ts';
import { kcJoinP } from './a-list-of-kchtml-pieces-joined-by-a-separator.ts';
import {
  PO_SEA_TYPES,
  poSeaAnalysis,
  type ACompanyAsTheFormCarriesIt,
  type TheLevelsBySkill,
} from './the-order-forms-forecast-where-a-hero-stands-what-he-carries-and-leads.ts';
import {
  getOrderTarget,
  predictedLocation,
  projectedMoveHost,
  theFirstStepTowardAFarProvince,
  theValueOfAField,
  whyHisMarchIsExpectedToBeTurnedBack,
} from './the-orders-the-form-holds-handed-to-its-forecasts.ts';

/** A hero as the Move notice reads him: his name, the companies he leads and his Naval level. */
interface AHeroAsTheMoveNoticeReadsHim {
  readonly name?: string | undefined;
  readonly armies?: readonly ACompanyAsTheFormCarriesIt[] | null | undefined;
  readonly skills?: TheLevelsBySkill | null | undefined;
}
/** A province as the Move notice reads it (a worldMeta province, or only its id and name). */
interface AProvinceAsTheMoveNoticeReadsIt {
  readonly terrain?: string | undefined;
  readonly name?: string | undefined;
}
/** The column a hero marches with at a phase, as the forecasts give it (projectedMoveHost). */
interface TheColumnAsTheMoveNoticeReadsIt {
  readonly armies: readonly ACompanyAsTheFormCarriesIt[];
  readonly uncounted: readonly string[];
  readonly gained: number;
  readonly base: number;
  readonly sameFrom?: readonly string[] | undefined;
}
/** A hero as the succession panel and the hero order read him. */
interface AHeroAsTheSuccessionReadsHim {
  readonly id?: unknown;
  readonly name?: string | undefined;
  readonly temper?: string | undefined;
  readonly isKing?: unknown;
  readonly _isHeir?: unknown;
  readonly _heirBase?: TheLevelsBySkill | null | undefined;
  readonly skills?: TheLevelsBySkill | null | undefined;
}
/** A province's row on the map, read where an older report may lack it (the map's province type holds one). */
function theRowOf(p: { readonly row?: number | null | undefined }): number | null | undefined {
  return p.row;
}
/** The skills' names, read by any skill. */
const theSkillsNames: Readonly<Partial<Record<string, string>>> = SKILL_LABELS;
/** The hero's name, read where the notice reads it: a TypeError for no hero, as the read on none threw. */
function theNameOfTheHero(ch: AHeroAsTheMoveNoticeReadsHim | null | undefined): string | undefined {
  if (ch === null || ch === undefined) throw new TypeError(`Cannot read properties of ${String(ch)} (reading 'name')`);
  return ch.name;
}
/** A Move order's target in words (the field's value, else ''): a TypeError for one that isn't words, as its `trim`
 *  threw. */
function theTargetOfTheOrderInWords(charId: unknown, ph: number): string {
  const target = getOrderTarget(charId, ph);
  if (typeof target !== 'string') throw new TypeError("the order's target has no trim: it is not words");
  return target;
}
/** The orders as held (words of JSON, or the object), read for its hero order: a TypeError for none, as the read did. */
function theHeroOrderHeld(r: unknown): unknown {
  if (r === null || r === undefined)
    throw new TypeError(`Cannot read properties of ${String(r)} (reading 'heroOrder')`);
  return Reflect.get(Object(r), 'heroOrder');
}
/** The orders as handed, else an empty object (`existingOrders || {}`). */
function theOrdersOrNone(existingOrders: unknown): unknown {
  if (existingOrders) return existingOrders;
  return {};
}

/** What the Move notice makes of a move: how it stands (it may be made, it may be refused, it will be), its words, and
 *  the footnote saying what the column was counted on. */
interface WhatTheMoveNoticeMakesOfAMove {
  readonly tone: 'good' | 'warn' | 'bad';
  readonly words: KcSafeHtml;
  readonly footnote: KcSafeHtml | '';
}
/** The box each notice under a march's field stands in, in the colours of how the move stands. */
function theBoxOfAMoveNotice(tone: WhatTheMoveNoticeMakesOfAMove['tone'], words: KcSafeHtml): KcSafeHtml {
  const [ink, ground, edge] = {
    good: ['#1f4410', '#eaf5e2', '#7ea45f'],
    warn: ['#7a3c00', '#fff3e0', '#e0b070'],
    bad: ['#7a1010', '#fdeaea', '#c06060'],
  }[tone];
  return kcHtml`<div style="font-size:.72rem;color:${ink};background:${ground};border:1px solid ${edge};border-radius:2px;padding:3px 6px;margin-top:3px">${words}</div>`;
}
// The notice shown under a Move order's dropdown: what kind of move this is, and a warning when the
// column cannot be carried to a sea province. `destProv` is a worldMeta province (may be undefined
// for an unmapped hex, in which case only the column's own capability is described).
export function poMoveModeNote(...move: Parameters<typeof whatTheMoveNoticeMakesOf>): KcSafeHtml {
  const { tone, words, footnote } = whatTheMoveNoticeMakesOf(...move);
  return theBoxOfAMoveNotice(tone, kcHtml`${words}${footnote}`);
}
function whatTheMoveNoticeMakesOf(
  ch: AHeroAsTheMoveNoticeReadsHim | null | undefined,
  destProv: AProvinceAsTheMoveNoticeReadsIt | null | undefined,
  host: TheColumnAsTheMoveNoticeReadsIt | null | undefined,
  fromProv: AProvinceAsTheMoveNoticeReadsIt | null | undefined,
  // the province it names is not next door to where it sets out (aMoveTargetIsFarOff): the turn steps toward it
  theTargetIsFarOff = false,
  // where the first step toward that far province takes the column, as the turn takes it (none: no route reaches it;
  // not handed: not asked)
  theFirstStep?: AProvinceAsTheMoveNoticeReadsIt | null,
): WhatTheMoveNoticeMakesOfAMove {
  const H: TheColumnAsTheMoveNoticeReadsIt = host ?? {
    armies: (ch?.armies ?? []).map((a) => ({ ...a })),
    uncounted: [],
    gained: 0,
    base: (ch?.armies ?? []).length,
  };
  const A = H.armies;
  const an = poSeaAnalysis(A, Number(ch?.skills?.['naval']) || 0);
  const destSea = destProv?.terrain === 'sea';
  const destKnown = Boolean(destProv?.terrain);
  // Where the column SETS OUT FROM at this phase — after any earlier move this turn, not where the
  // hero stands now. Needed because the land→land ban on naval units only
  // bites when the leg starts on land.
  const fromSea = fromProv?.terrain === 'sea';
  const fromKnown = Boolean(fromProv?.terrain);
  // One footnote for every verdict: what the count is based on, and what could not be counted.
  const footnote: KcSafeHtml | '' = (() => {
    const bits: (string | KcSafeHtml)[] = [];
    const diff = A.length - (H.base || 0);
    const _same = H.sameFrom ?? [];
    if (diff !== 0 || H.gained)
      bits.push(
        `counting your ${_same.length ? `orders this turn, including this phase's hand-overs (${_same.join('; ')} — these resolve before any move)` : 'earlier orders this turn'} — ${String(A.length)} unit${A.length !== 1 ? 's' : ''} under command by then${diff > 0 ? ` (${String(diff)} more than now)` : diff < 0 ? ` (${String(-diff)} fewer than now)` : ''}`,
      );
    if (H.uncounted.length)
      bits.push(
        kcHtml`<strong>not counted:</strong> ${H.uncounted.join(', ')} — there is no telling in advance what they will bring`,
      );
    return bits.length ? kcHtml`<div style="opacity:.85;margin-top:2px">${kcJoinP(bits, ' · ')}.</div>` : '';
  })();
  const good = (words: KcSafeHtml) => ({ tone: 'good' as const, words, footnote });
  const warn = (words: KcSafeHtml) => ({ tone: 'warn' as const, words, footnote });
  const bad = (words: KcSafeHtml) => ({ tone: 'bad' as const, words, footnote });
  const where = destProv ? kcHtml` into <strong>${(destProv.name ?? '') || 'that province'}</strong>` : '';
  if (!A.length)
    return good(
      kcHtml`🚶 <strong>Solo ride</strong> — ${theNameOfTheHero(ch)} leads no troops${where}, and travels by land or takes passage over water freely.`,
    );
  // ── SHIPS CANNOT CROSS LAND ───────────────────────────────────────────
  // The engine refuses a land→land step outright while the column leads ANY naval unit — fleet or
  // sea-beast, coastal or not ("cannot march overland while leading naval units"), so a
  // coast-to-coast march by land is never legal and the order would be wasted. This is a hard red warning,
  // raised BEFORE every other verdict so it cannot be buried, and it names the way out.
  const _navalAboard = an.hulls + an.seaBeasts;
  // R-174: ships alone ordered to a coast not next door sail toward it by sea and land on it as on a coast next door
  // (the turn's road, which the forecast asks). This phase they sail; they land once the coast is next door.
  if (destProv && an.allSea && theTargetIsFarOff && !destSea && destKnown)
    return good(
      kcHtml`⛵ <strong>Voyage to a far coast</strong> — the fleet sails toward <strong>${(destProv.name ?? '') || 'that province'}</strong>, one sea a season${fromSea ? '' : kcHtml`, putting out to sea first`}, and lands there once the coast is next door to its sea, as on any coastal landing.`,
    );
  // R-446: ships with foot aboard ordered from land to a far province take the first step of the turn's road toward it:
  // out to sea, carried by the ships, where the road begins at sea; nowhere where no road reaches it.
  if (_navalAboard > 0 && theTargetIsFarOff && !fromSea && !destSea && fromKnown && destKnown && destProv) {
    const destName = (destProv.name ?? '') || 'that province';
    if (theFirstStep?.terrain === 'sea')
      return good(
        kcHtml`⛵ <strong>Voyage to a far coast</strong> — the ships carry the column toward <strong>${destName}</strong>, one sea a season, putting out to sea first, and land it there once the coast is next door to their sea.`,
      );
    if (theFirstStep === null)
      return bad(
        kcHtml`⛔ <strong>This move will be refused — no route reaches it.</strong> ${theNameOfTheHero(ch)} leads ${_navalAboard} naval unit${_navalAboard !== 1 ? 's' : ''}, and ships cannot cross land: no road by sea takes the column to <strong>${destName}</strong>. Leave the ships in a garrison to march overland, or name a coast the sea reaches.`,
      );
  }
  if (_navalAboard > 0 && !fromSea && !destSea && fromKnown && destKnown) {
    const _names = [...new Set(A.filter((a) => PO_SEA_TYPES.has(a.type)).map((a) => (a.unitName ?? '') || a.type))];
    return bad(
      kcHtml`⛔ <strong>This move will be refused — ships cannot cross land.</strong> ${theNameOfTheHero(ch)} would be marching from one land province${fromProv ? kcHtml` (<strong>${(fromProv.name ?? '') || 'here'}</strong>)` : ''} to another${where} while leading ${_navalAboard} naval unit${_navalAboard !== 1 ? 's' : ''} (${_names.slice(0, 3).join(', ')}${_names.length > 3 ? '…' : ''}). There is no coast-to-coast march for a fleet. Either <strong>Leave/Transfer</strong> the ships into this province's garrison in an earlier phase and march without them, or sail instead — from a land province a fleet may only move to an <strong>adjacent sea province</strong>.`,
    );
  }
  // A column that can fly crosses anything.
  if (an.allAerial)
    return good(
      kcHtml`🦅 <strong>Flying move</strong> — every unit is winged, so the column crosses land and sea alike and needs no fleet.`,
    );
  if (an.lifted)
    return good(
      kcHtml`🦅 <strong>Flying move</strong> — the ${an.flyers} humanoid flyer${an.flyers !== 1 ? 's' : ''} lift the whole column${where}; land and sea are both open to it.`,
    );
  if (an.allSea) {
    if (destSea) return good(kcHtml`⛵ <strong>Naval move</strong> — a fleet of ${an.total} at sea${where}.`);
    return fromSea
      ? good(
          kcHtml`⛵ <strong>Coastal landing</strong> — the fleet puts in${where}. A landing is only possible on a <strong>coastal</strong> province; an inland hex will turn it back.`,
        )
      : warn(
          kcHtml`⛵ <strong>Naval move</strong> — this column is all ships and sea-beasts. From a land province its only legal move is to an <strong>adjacent sea province</strong>; it cannot march overland.`,
        );
  }
  if (destSea) {
    if (an.cap !== 'land') {
      const carried = an.landCount;
      return good(
        kcHtml`⛵ <strong>Naval move</strong> — ${String(an.hulls)} hull${an.hulls !== 1 ? 's' : ''}${an.navalL8 ? ' (Naval 8: each carries double)' : ''}${an.flyers ? ` and ${String(an.flyers)} flyer${an.flyers !== 1 ? 's' : ''}` : ''} carry ${String(carried)} land unit${carried !== 1 ? 's' : ''} out to sea.`,
      );
    }
    const itsLift =
      an.hulls || an.flyers
        ? `but only ${String(an.hulls)} hull${an.hulls !== 1 ? 's' : ''}${an.flyers ? ` and ${String(an.flyers)} humanoid flyer${an.flyers !== 1 ? 's' : ''}` : ' and no flyers'}`
        : 'and has no ships or flyers';
    return bad(
      kcHtml`⛔ <strong>This move will be refused — not enough lift for a sea crossing.</strong> ${theNameOfTheHero(ch)} leads ${String(an.landCount)} land unit${an.landCount !== 1 ? 's' : ''} ${itsLift}. There is no room for about ${String(an.short)} unit${an.short !== 1 ? 's' : ''}${an.shortNames.length ? ` (${an.shortNames.slice(0, 3).join(', ')}${an.shortNames.length > 3 ? '…' : ''})` : ''}, and the column does not sail without them. Recruit or bring more ships, leave the surplus behind in an earlier phase, or choose a land province.`,
    );
  }
  // Land destination (or an unmapped hex).
  const bits: string[] = [];
  if (an.aerial) bits.push(`${String(an.aerial)} winged unit${an.aerial !== 1 ? 's' : ''} march with the rest`);
  if (_navalAboard > 0) {
    // Reaching here means the hard case above did not apply: either the column sets out from SEA
    // (a legal coastal landing), or one of the two hexes is not mapped yet and the ban cannot be
    // confirmed — which is a risk worth naming.
    if (fromSea)
      return good(
        kcHtml`⛵ <strong>Coastal landing</strong>${where} — the ships put in and the land units come ashore.${bits.length ? ` (${bits.join('; ')}.)` : ''} Once ashore the column cannot march on while it still leads ships: leave them in the garrison first.`,
      );
    return warn(
      kcHtml`⚠ <strong>Land march with ships in the column.</strong> ${theNameOfTheHero(ch)} leads ${_navalAboard} naval unit${_navalAboard !== 1 ? 's' : ''}, and a column carrying ships or sea-beasts <strong>cannot step from one land province to another</strong> — if this leg turns out to start and end on land the order will be refused. Leave the hulls behind to march, or sail to an adjacent sea province.${bits.length ? ` (${bits.join('; ')}.)` : ''}`,
    );
  }
  return good(
    kcHtml`🛡 <strong>Land march</strong>${where}${destKnown ? '' : ' (destination not yet mapped)'}${bits.length ? ` — ${bits.join('; ')}.` : '.'}`,
  );
}
// The province a Move order SETS OUT from at this phase, with its terrain — predictedLocation gives
// only {id,name}, so the full worldMeta record is looked up for the terrain the note needs.
export function moveOriginProv(charId: unknown, ph: number) {
  const provs = currentReport?.worldMeta?.provinces ?? [];
  const loc = predictedLocation(charId, ph);
  if (!loc) return null;
  return provs.find((p) => p.id === loc.id) ?? { id: loc.id, name: loc.name };
}
// Whether a Move order's province is not next door to where the column sets out (both on the report's map): the turn
// then takes one step toward it, along its road. False where either is unknown, or the province is where it stands.
export function aMoveTargetIsFarOff(
  from:
    | {
        readonly id?: number | null | undefined;
        readonly row?: number | null | undefined;
        readonly col?: number | null | undefined;
      }
    | null
    | undefined,
  dest: { readonly id?: number | null | undefined } | null | undefined,
): boolean {
  const wm = currentReport?.worldMeta;
  if (!wm || !from || !dest || from.id == null || dest.id == null || from.id === dest.id) return false;
  if (theRowOf(from) == null || from.col == null) return false;
  const fp = { row: Number(from.row), col: from.col };
  return !KC_HEX_DIRS.some((d) => theHexNextToAProvinceInADirection(fp, d, wm.cols, wm.rows) === dest.id);
}
// The notice under the hero `charId`'s Move order of the phase `ph`, on the orders the form holds (none: no such hero).
export function theMoveModeNoteOf(charId: unknown, ph: number): KcSafeHtml | null {
  const charIdInWords = String(charId);
  const ch = (currentReport?.characters ?? []).find((c) => String(c.id) === charIdInWords);
  if (!ch) return null;
  const tgt = theTargetOfTheOrderInWords(charId, ph).trim();
  const provs = currentReport?.worldMeta?.provinces ?? [];
  let dest = null;
  if (tgt.startsWith('prov:')) {
    const id = parseInt(tgt.slice(5));
    if (!isNaN(id)) dest = provs.find((p) => p.id === id) ?? null;
  }
  return theMoveModeNoteToward(ch, dest, ph);
}
// The notice under the hero `ch`'s Move order of the phase `ph` into the province `dest` (a worldMeta province; none for
// an unmapped hex or a compass step): from where he sets out then, with the column he leads then, and for a province
// not next door the turn's first step toward it (R-446).
export function theMoveModeNoteToward(
  ch: AHeroAsTheMoveNoticeReadsHim & { readonly id: unknown },
  dest: (AProvinceAsTheMoveNoticeReadsIt & { readonly id: number }) | null | undefined,
  ph: number,
): KcSafeHtml {
  const { tone, words, footnote } = whatTheMoveNoticeMakesOfAMoveToward(ch, dest, ph);
  return theBoxOfAMoveNotice(tone, kcHtml`${words}${footnote}`);
}
function whatTheMoveNoticeMakesOfAMoveToward(
  ch: AHeroAsTheMoveNoticeReadsHim & { readonly id: unknown },
  dest: (AProvinceAsTheMoveNoticeReadsIt & { readonly id: number }) | null | undefined,
  ph: number,
): WhatTheMoveNoticeMakesOfAMove {
  const from = moveOriginProv(ch.id, ph);
  const far = aMoveTargetIsFarOff(from, dest);
  // (the turn's first step toward a far province, asked only for one)
  const step = far && dest ? theFirstStepTowardAFarProvince(ch.id, ph, dest.id) : undefined;
  return whatTheMoveNoticeMakesOf(ch, dest, projectedMoveHost(ch.id, ph), from, far, step);
}
// The province the target `tgt` of an order that marches a hero names (`prov:<id>`, or the bare number a Forced March's
// field writes); none for a compass step or no target.
export function theProvinceAMarchsFieldNames(tgt: string): number | null {
  const named = /^(?:prov:)?(\d+)$/.exec(tgt.trim());
  return named ? Number(named[1]) : null;
}
// The one notice under a march's field where the turn is expected to turn it back: why, a way out, and where he then
// stays, as the later phases' fields set out from there. The Move notice stands aside for it, and lends it its words
// where it too finds the move refused, as they name the column's own companies and ships. Nothing where the turn is
// expected to let him march.
export function theNoteOfAMarchExpectedToBeTurnedBack(
  charId: unknown,
  ph: number,
  toId: number | null,
): KcSafeHtml | '' {
  const answer = toId === null ? null : whyHisMarchIsExpectedToBeTurnedBack(charId, ph, toId);
  if (!answer) return '';
  const { pace, staysIn } = answer;
  const heStays = kcHtml` He stays in <strong>${staysIn}</strong>, so his later orders set out from there.`;
  const ch = (currentReport?.characters ?? []).find((c) => String(c.id) === String(charId));
  const dest = (currentReport?.worldMeta?.provinces ?? []).find((p) => p.id === toId);
  const itsOwn = ch && dest ? whatTheMoveNoticeMakesOfAMoveToward(ch, dest, ph) : null;
  if (itsOwn?.tone === 'bad') return theBoxOfAMoveNotice('bad', kcHtml`${itsOwn.words}${heStays}${itsOwn.footnote}`);
  const byWhat = pace?.on === 'sea' ? 'at sea' : 'over land';
  const why = {
    'no route reaches it': 'no route his column can take reaches it. Name a province it can reach.',
    'his pace is spent': pace?.most
      ? `by then he has no moves left ${byWhat} this turn (his column's pace is ${String(pace.most)}). Give him this march next turn, or one march fewer before it.`
      : `his column can't move ${byWhat}. Leave behind the companies that can't, in an earlier phase, or choose another province.`,
    "a neutral realm's border":
      'a realm yours is neither allied nor at war with holds it, or has a host there, and turns back a hero who leads companies. Send him without them, or go another way.',
    'too little lift to put to sea':
      "his ships and flyers can't carry his column over the sea. Bring more ships, or leave the surplus behind in an earlier phase.",
    'ships cannot cross land':
      'a column with ships in it cannot march from land to land. Leave the ships behind in an earlier phase, or sail.',
  }[answer.why];
  return theBoxOfAMoveNotice(
    'bad',
    kcHtml`⛔ <strong>The turn is expected to refuse this march:</strong> ${why}${heStays}`,
  );
}
// Recompute the notice under one Move order (the dropdown's onchange; later phases are rebuilt
// wholesale by onMoveEdited, which regenerates the note with them).
export function refreshMoveModeNote(charId: unknown, ph: number) {
  const refusedHost = document.getElementById(`po-march-refused-${String(charId)}-${String(ph)}`);
  const refusal = refusedHost
    ? theNoteOfAMarchExpectedToBeTurnedBack(
        charId,
        ph,
        theProvinceAMarchsFieldNames(theTargetOfTheOrderInWords(charId, ph)),
      )
    : '';
  if (refusedHost) refusedHost.innerHTML = String(refusal);
  const host = document.getElementById(`po-move-mode-${String(charId)}-${String(ph)}`);
  if (!host) return;
  const note = refusal ? null : theMoveModeNoteOf(charId, ph); // (one notice: a refused march's says it all)
  host.innerHTML = note === null ? '' : String(note);
}
// Every Move notice on the form, rebuilt. A Recruit, Pick Up, Leave/Transfer, Disband, rite or
// summoning in ANY phase — this hero's or another of the player's — changes the host a later move
// sets out with, so the notices are refreshed wholesale whenever an order changes rather than only
// when the move's own dropdown is touched.
export function refreshAllMoveModeNotes() {
  // an older report's list may hold a gap: the guard on it stays
  const chars: readonly ({ readonly id: unknown; readonly alive?: boolean | undefined } | null | undefined)[] =
    currentReport?.characters ?? [];
  chars.forEach((c) => {
    if (!c || c.alive === false) return;
    for (let p = 0; p <= 4; p++) {
      refreshMoveModeNote(c.id, p);
    }
  });
}
// ── The direction a Move order should DEFAULT to ────
// A fresh Move order opens on the compass
// direction of the most recent EARLIER move order this turn (the options carry absolute province
// ids, so the direction is recovered by matching the target against the six neighbours of wherever
// the character set out from). No earlier move — or that direction is off the map from here — and
// the list opens on its first direction, North West.
export function lastMoveDirOf(charId: unknown, beforePhase: number) {
  const report = currentReport;
  if (!report?.worldMeta) return null;
  const wm = report.worldMeta,
    cols = wm.cols,
    rows = wm.rows,
    provs = wm.provinces;
  const HEX = KC_HEX_DIRS.slice();
  let found: string | null = null;
  for (let ph = 0; ph < beforePhase; ph++) {
    const actionField = document.getElementById(`po-action-${String(charId)}-${String(ph)}`);
    const action = actionField ? theValueOfAField(actionField) : undefined;
    if (action !== 'Move') continue;
    const tgt = theTargetOfTheOrderInWords(charId, ph).trim();
    if (!tgt) continue;
    if (tgt.startsWith('dir:')) {
      const d = tgt.slice(4);
      if (HEX.includes(d)) found = d;
      continue;
    }
    if (!tgt.startsWith('prov:')) continue;
    const toId = parseInt(tgt.slice(5));
    if (isNaN(toId)) continue;
    const from = predictedLocation(charId, ph);
    if (!from) continue;
    const fp = provs.find((p) => p.id === from.id);
    if (!fp || theRowOf(fp) == null) continue;
    if (toId === fp.id) continue; // "stay here" is not a direction
    for (const d of HEX) {
      if (theHexNextToAProvinceInADirection(fp, d, cols, rows) === toId) {
        found = d;
        break;
      }
    }
  }
  return found;
}

// Encounter plan tactics (AK 5.0-5.8) How a commander answers the call to single combat at the
// start of an army battle.
export const DUEL_STANCES = [
  { code: 'challenge', label: '⚔ Challenge — ride out and demand single combat' },
  { code: 'accept', label: '🛡 Accept — will not initiate, but will answer a challenge' },
  { code: 'refuse', label: '🏳 Refuse — will not duel (−20% strength if challenged)' },
];
export const ENCOUNTER_TACTICS = [
  { code: 'ME', label: 'Melee — close and fight in hand-to-hand combat' },
  { code: 'FI', label: 'Fire Arrow — move to bow range and shoot (requires Archery skill; 2 arrows at Archery 3+)' },
  {
    code: 'CA',
    label:
      'Cast Spell — combat spells: Lightning Bolt, Fireball, Psychic Blast, Telekinetic Storm, Hand of Death, Curse, Control Undead, Holy Symbol, Spiritwrack, Mirror Image, Invisibility, Charm',
    hasSpell: true,
  },
  {
    code: 'CS',
    label:
      'Cast from School — during the pre-battle magic phase, cast a RANDOM battle spell from a chosen school (White, Elemental, Psychic or Necromancy)',
    hasSchool: true,
  },
  // Parley is withdrawn for now. `retired` keeps the label resolvable for an older Chronicle entry
  // while every picker below filters it out. Mirrors ENCOUNTER_TACTICS in the GM engine.
  { code: 'TA', label: 'Talk — attempt to negotiate or parley', retired: true },
  { code: 'ST', label: 'Steal — attempt to steal treasure (requires Thief skill)' },
  {
    code: 'FL',
    label:
      'Flee — attempt to escape from the encounter; escaping another hero, he runs to a neighbouring province with his companies and goes to ground: for the rest of the turn he gives no order, and no order aimed at a hero finds him (does not affect duels; see Duel stance)',
  },
  { code: 'SC', label: 'Scout — scout the lair for secrets and special functions', retired: true }, // withdrawn; mirrors SCOUT_ENABLED in the GM engine
];
// Encounter-valid spells: direct damage, debuffs, or Mirror Image
export const ENCOUNTER_VALID = theCombatSpellsBySchool();

// ── Royal succession skill allocation ────
// The crowned heir keeps their base skills; the player spends 4 points on top of that, max +2 into
// any single skill — exactly the join-screen rule (join skills add on top of the king's base
// {melee:2,archery:1,sage:1}). _heirBase is the untouchable floor.
export const HEIR_TEMPERS_LIST = KC_TEMPERS.slice();
export function heirBaseSkills(c: AHeroAsTheSuccessionReadsHim | null | undefined): TheLevelsBySkill {
  return c?._heirBase ?? c?.skills ?? {};
}
export function heirAddedTo(c: AHeroAsTheSuccessionReadsHim, skill: string) {
  const b = heirBaseSkills(c);
  return (Number(c.skills?.[skill]) || 0) - (Number(b[skill]) || 0);
}
export function heirTotalAdded(c: AHeroAsTheSuccessionReadsHim) {
  const b = heirBaseSkills(c),
    s = c.skills ?? {},
    keys = new Set([...Object.keys(s), ...Object.keys(b)]);
  let t = 0;
  keys.forEach((k) => {
    t += Math.max(0, (Number(s[k]) || 0) - (Number(b[k]) || 0));
  });
  return t;
}
export function heirPointsRemaining(c: AHeroAsTheSuccessionReadsHim) {
  return 4 - heirTotalAdded(c);
}

// Build the succession panel (name + temper + skill pips, styled like the join screen). Returns ''
// when the player has no heir awaiting setup.
export function heirSelectorHTML(chars: readonly AHeroAsTheSuccessionReadsHim[] | null | undefined) {
  const heir = (chars ?? []).find((c) => c._isHeir);
  if (!heir) return '';
  const remaining = heirPointsRemaining(heir);
  const pip = (skill: string) => {
    const lvl = Number(heir.skills?.[skill]) || 0; // resulting level (base + allocated)
    const added = heirAddedTo(heir, skill);
    const displayName = (theSkillsNames[skill] ?? '') || skill;
    const minusOff = added <= 0; // may not reduce below the crowned base
    const plusOff = remaining <= 0 || added >= 2; // 4-point budget, +2-per-skill cap
    return kcHtml`<div class="skill-pip">
      <button onclick="allocateHeirSkill(${kcArg(heir.id)},${kcArg(skill)},-1)" ${minusOff ? 'disabled' : ''}>−</button>
      <span class="sk-name" onmousemove="showSkillTip(event,${kcArg(skill)})" onmouseleave="hideSkillTip()">${displayName}</span>
      <span class="sk-val">${lvl}</span>
      <button onclick="allocateHeirSkill(${kcArg(heir.id)},${kcArg(skill)},1)" ${plusOff ? 'disabled' : ''}>+</button>
    </div>`;
  };
  const grid = kcHtml`<div class="skill-cols">${SKILL_COLUMNS.map(
    (col) => kcHtml`<div class="skill-col"><div class="skill-col-head">${col.head}</div>${col.skills.map(pip)}</div>`,
  )}</div>`;
  return kcHtml`<div style="background:#fff8e8;border:2px solid var(--gold);border-radius:3px;padding:10px 12px;margin-bottom:14px">
    <div style="font-family:'Cinzel',serif;font-size:.82rem;color:var(--gold);margin-bottom:4px">👑 Royal Succession — Name, Temper &amp; Skills</div>
    <div style="font-size:.76rem;color:#444;margin-bottom:8px">A new monarch has risen. Name them, choose their Temper, and spend their <strong>${remaining}</strong> remaining skill point${remaining !== 1 ? 's' : ''} before submitting orders. New skills take effect this turn — buy a magic school and you can cast from it right away.</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px">
      <label style="font-size:.74rem;color:#231e16">Name
        <input id="heir-name" value="${heir.name ?? ''}" maxlength="40" oninput="setHeirName(${kcArg(heir.id)},this.value)"
          style="margin-left:4px;font-size:.76rem;padding:3px 6px;border:1px solid var(--stone);border-radius:2px;width:200px">
      </label>
      <label style="font-size:.74rem;color:#231e16">Temper
        <select id="heir-temper" onchange="setHeirTemper(${kcArg(heir.id)},this.value)"
          style="margin-left:4px;font-size:.76rem;padding:3px 6px;border:1px solid var(--stone);border-radius:2px">
          ${HEIR_TEMPERS_LIST.map((t) => kcHtml`<option value="${t}"${heir.temper === t ? ' selected' : ''}>${t}</option>`)}
        </select>
      </label>
      <span class="pts-remaining" style="margin-left:auto">${remaining} point${remaining !== 1 ? 's' : ''} remaining</span>
    </div>
    ${grid}
  </div>`;
}

// ════
// HERO ORDER — players reorder their heroes in the orders column
// ════
// The ▲ ▼ buttons move the hero's whole CARD in the DOM rather than rebuilding the form, so every
// half-typed order, target and encounter plan in the column survives a reorder untouched. Any cards
// injected under a hero (a hired hero, a resurrection or charm pre-order) are siblings that follow
// their parent block, so they travel with it as a group — see heroGroupP().
export function heroOrderFromOrdersP(existingOrders: unknown) {
  try {
    const r: unknown =
      typeof existingOrders === 'string' ? JSON.parse(existingOrders || '{}') : theOrdersOrNone(existingOrders);
    const heroOrder = theHeroOrderHeld(r);
    return Array.isArray(heroOrder) && heroOrder.length ? heroOrder.map(String) : null;
  } catch {
    return null;
  }
}
export function applyHeroOrderP<Hero extends AHeroAsTheSuccessionReadsHim>(
  chars: readonly Hero[] | null | undefined,
  order: readonly unknown[] | null | undefined,
): Hero[] {
  const list = [...(chars ?? [])];
  if (order?.length) {
    const rank = new Map(order.map((id, i) => [String(id), i]));
    list.sort((a, b) => (rank.get(String(a.id)) ?? 1e9) - (rank.get(String(b.id)) ?? 1e9));
    return list;
  }
  return list.sort((a, b) => (a.isKing || a._isHeir ? 0 : 1) - (b.isKing || b._isHeir ? 0 : 1));
}
export function heroBlocksP() {
  const form = document.getElementById('orders-form');
  return form ? [...form.querySelectorAll(':scope > .orders-char-block[data-hero]')] : [];
}
// A hero's block plus every element that follows it up to the next hero block — i.e. the injected
// hired-hero / resurrect / charm cards that `charBlock.after(card)` parked underneath it.
export function heroGroupP(block: Element) {
  const g = [block];
  let n = block.nextElementSibling;
  while (n && !(n.classList.contains('orders-char-block') && n.hasAttribute('data-hero'))) {
    g.push(n);
    n = n.nextElementSibling;
  }
  return g;
}
// The arrangement as it stands right now: read from the DOM when the editable column is on screen,
// otherwise the last known copy (the read-only submitted view has no hero blocks to read).
export function currentHeroOrderP() {
  const fromDom = heroBlocksP().map((b) => b.getAttribute('data-hero'));
  if (!fromDom.length) return (_heroOrder ?? []).slice();
  // a hero held captive has no block, and keeps his place: after the hero the report lists before him
  const theHeroes = (currentReport?.characters ?? []).map((c) => ({ id: String(c.id), captive: Boolean(c.captive) }));
  theHeroes.forEach((c, i) => {
    if (c.captive && !fromDom.includes(c.id)) fromDom.splice(fromDom.indexOf(theHeroes[i - 1]?.id ?? '') + 1, 0, c.id);
  });
  return fromDom;
}
// Re-disable the first ▲ and the last ▼ after every move.
export function refreshHeroMoveButtonsP() {
  const blocks = heroBlocksP();
  blocks.forEach((b, i) => {
    const up = b.querySelector('.hero-move-up'),
      dn = b.querySelector('.hero-move-down');
    if (up instanceof HTMLButtonElement) up.disabled = i === 0;
    if (dn instanceof HTMLButtonElement) dn.disabled = i >= blocks.length - 1;
  });
}

// ONE row renderer for the encounter plan, used by the initial build AND refreshEncounterPlan. ▲/▼
// buttons give touch devices — which have no HTML5 drag — the same reordering.
export function epRowHtml(charId: unknown, t: string, i: number, n: number) {
  return kcHtml`<div draggable="true" data-char="${charId}" data-idx="${i}"
      ondragstart="epDragStart(event,${kcArg(String(charId))},${kcArg(i)})"
      ondragover="event.preventDefault();this.style.outline='2px solid var(--crimson)'"
      ondragleave="this.style.outline=''"
      ondrop="epDropTactic(event,${kcArg(String(charId))},${kcArg(i)});this.style.outline=''"
      style="display:flex;align-items:center;gap:6px;background:#fdf8ee;border:1px solid var(--stone);border-radius:2px;padding:4px 8px;cursor:grab">
      <span style="color:#bbb;font-size:.9rem;cursor:grab" title="Drag to reorder">⠿</span>
      <span style="font-family:'Cinzel',serif;font-size:.72rem;color:var(--stone);min-width:16px">${i + 1}.</span>
      <span style="font-size:.8rem;flex:1">${tacticLabel(t)}</span>
      <button type="button" onclick="epMoveTactic(${kcArg(String(charId))},${kcArg(i)},-1)" ${i === 0 ? 'disabled' : ''} title="Move up" style="background:var(--parchment-dark);border:1px solid var(--stone);border-radius:2px;padding:1px 5px;cursor:pointer;font-size:.7rem">▲</button>
      <button type="button" onclick="epMoveTactic(${kcArg(String(charId))},${kcArg(i)},1)" ${i >= n - 1 ? 'disabled' : ''} title="Move down" style="background:var(--parchment-dark);border:1px solid var(--stone);border-radius:2px;padding:1px 5px;cursor:pointer;font-size:.7rem">▼</button>
      <button type="button" onclick="removeEncounterTactic(${kcArg(String(charId))},${kcArg(i)})" style="background:var(--crimson);color:#fff;border:none;border-radius:2px;padding:1px 6px;cursor:pointer;font-size:.7rem">✕</button>
    </div>`;
}

export function tacticLabel(code: string) {
  if (code.startsWith('CA:')) {
    const spell = code.slice(3);
    return `Cast Spell — ${spell}`;
  }
  if (code.startsWith('CS:')) {
    const school = code.slice(3);
    return `Pre-battle: random ${(theSkillsNames[school] ?? '') || school} spell`;
  }
  const baseCode = code.split(':')[0];
  return (ENCOUNTER_TACTICS.find((et) => et.code === baseCode)?.label ?? '') || code;
}

export function refreshEncounterPlan(charId: unknown, tactics: readonly string[]) {
  const list = document.getElementById(`ep-list-${String(charId)}`);
  if (!list) return;
  list.innerHTML = String(kcHtml`${tactics.map((t, i) => epRowHtml(String(charId), t, i, tactics.length))}`);
}
// Column grouping for the join screen: martial | special | magic
export const SKILL_COLUMNS = [
  { head: '⚔ Martial', skills: ['melee', 'archery', 'tactical', 'march', 'naval'] },
  { head: '✦ Special', skills: ['sage', 'spy', 'thief', 'druid', 'explorer'] },
  { head: '✨ Magic', skills: KC_MAGIC_SCHOOLS.slice() },
];
