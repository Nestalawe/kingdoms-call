// A hero's header bar, one for the orders column and the Chronicle (batch "the player report and map", item 16,
// R-468): the minimise button first, the crown or the sword and his name, the Hired badge, then on the right the
// province he stands in (lit on the map, as any province's name) and his land and sea speeds. The orders column adds
// its ▲ ▼ arrows after them; the Chronicle keeps no order, so has none. His name lights the province he stands in, in
// both and on the cards of a hero to be raised, charmed or hired (R-467, R-515).
import { kcHtml } from '../shared/kc-safe.ts';
import { KC_SEASONS } from '../../content/kingdoms-call-data.ts';
import { provLinkHtml } from './map-symbols.ts';

/** A hero as his header bar shows him: his report row's parts, each of which an older report may lack. */
export interface AHeroAsHisHeaderBarShowsHim {
  readonly isKing?: unknown;
  readonly hiredInPhase?: number | null | undefined;
  readonly locationId?: unknown;
  readonly locationName?: string | null | undefined;
  readonly effectiveSpeed?: number | null | undefined;
  readonly effectiveSeaSpeed?: number | null | undefined;
  readonly skills?: Readonly<Partial<Record<string, number>>> | null | undefined;
}
/** How a place draws the bar: a class of its own beside the bar's, its button's title, the name as it shows it (the
 *  Chronicle's lights his province: R-467), and anything after the speeds (the orders column's arrows). */
interface HowAPlaceDrawsTheBar {
  readonly cls?: string;
  readonly toggleTitle: string;
  readonly name: unknown;
  readonly after?: unknown;
}

/** A hero's name as a heading shows it: hovering it lights the hex of the province he stands in, and a click or a tap
 *  brings the map to it, as a province's name does (R-467, R-515). A hero whose province isn't named shows his name
 *  alone. `onLight` is for a heading with a light background, where the dotted line takes the name's own colour. */
export function aHerosNameThatLightsHisProvince(locationId: unknown, name: unknown, onLight?: boolean) {
  return provLinkHtml(
    locationId,
    name,
    onLight ? 'hero-name on-light' : 'hero-name',
    `Hover to light up where ${String(name)} stands on the map — click or tap to show it`,
  );
}

export function aHerosHeaderBar(c: AHeroAsHisHeaderBarShowsHim, how: HowAPlaceDrawsTheBar) {
  const hiredPh = c.hiredInPhase ?? -1; // -1 = served all turn
  const march = c.skills?.['march'] ?? 0,
    naval = c.skills?.['naval'] ?? 0;
  return kcHtml`<div class="orders-char-head${how.cls ? ' ' + how.cls : ''}">
        <button type="button" class="sec-toggle" aria-expanded="true" title="${how.toggleTitle}" onclick="toggleSection(this)">&#9662;</button>
        ${c.isKing ? '👑' : '⚔'} ${how.name}
        ${hiredPh >= 0 ? kcHtml`<span style="background:#c8922a;color:#1a1208;font-size:.65rem;padding:1px 6px;border-radius:2px;margin-left:6px">Hired ${KC_SEASONS[hiredPh]} — acts from ${KC_SEASONS[hiredPh + 1] ?? 'next turn'}</span>` : ''}
        <span style="margin-left:auto;font-size:.7rem;opacity:.85">📍 ${provLinkHtml(c.locationId, (c.locationName ?? '') || '?', 'on-dark')} · Land: ${(c.effectiveSpeed ?? 0) || 3}/turn${march > 0 ? ` (March ${String(march)})` : ''}${c.effectiveSeaSpeed ? ` · Sea: ${String(c.effectiveSeaSpeed)}/turn${naval > 0 ? ` (Naval ${String(naval)})` : ''}` : ''}</span>
        ${how.after ?? ''}
      </div>`;
}
