// Blighted land on the map (batch "the report and the map", items 7 and 10; R-517): dark, jagged cracks branching
// across the whole hex, over its terrain colour, and no icon. One drawing, here, for the hex, the legend's swatch and
// the "Blighted" icon button, so the three can't drift apart. Shapes, never a font glyph, so every screen draws the
// same thing (R-004).
import { kcHtml } from '../shared/kc-safe.ts';
import { KC_TERRAIN_COLORS } from '../../content/kingdoms-call-data.ts';

/** The radius of the hex the cracks were drawn for; a map scales them to its own. */
const THE_RADIUS_THE_CRACKS_ARE_DRAWN_AT = 62;
/** The cracks, the hex's centre at 0,0: one long crack across the hex and its five branches. */
const THE_CRACKS_OF_BLIGHTED_LAND =
  'M-50,-12 L-28,-4 L-18,-22 L2,-10 L20,-26 L50,-14 ' +
  'M-18,-22 L-22,-48 ' +
  'M2,-10 L-6,14 L-30,24 L-40,36 ' +
  'M-6,14 L14,26 L10,52 ' +
  'M14,26 L36,16 L50,24 ' +
  'M20,-26 L26,-46';
/** The cracks' own colour: near black, a little warm. */
const THE_CRACKS_COLOUR = '#1f171c';
/** A pale edge under the cracks, so that they still read on the dark terrains (forest, jungle). */
const THE_CRACKS_PALE_EDGE = '#f3e6c4';
/** The two strokes of the cracks, the pale edge first, at the radius they are drawn at. */
const THE_STROKES_OF_THE_CRACKS = [
  { stroke: THE_CRACKS_PALE_EDGE, width: 4.4, opacity: 0.3 },
  { stroke: THE_CRACKS_COLOUR, width: 2.2, opacity: 0.8 },
] as const;

/** The cracked earth of a blighted hex whose centre is (`x`, `y`) and whose drawn radius is `radius`: a group to lay on
 *  the hex's fill, under its glyph, outline and name. It carries the class the "Blighted" icon button hides, no id (the
 *  inline and the fullscreen maps are in the page together), and lets every click through to the hex. */
export function theCrackedEarthOfABlightedHex(svgNS: string, x: number, y: number, radius: number): Element {
  const cracks = document.createElementNS(svgNS, 'g');
  cracks.setAttribute('class', 'sym-blight');
  cracks.setAttribute('pointer-events', 'none');
  cracks.setAttribute(
    'transform',
    `translate(${String(x)} ${String(y)}) scale(${(radius / THE_RADIUS_THE_CRACKS_ARE_DRAWN_AT).toFixed(4)})`,
  );
  for (const { stroke, width, opacity } of THE_STROKES_OF_THE_CRACKS) {
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', THE_CRACKS_OF_BLIGHTED_LAND);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', stroke);
    path.setAttribute('stroke-width', String(width));
    path.setAttribute('stroke-opacity', String(opacity));
    path.setAttribute('stroke-linejoin', 'round');
    path.setAttribute('stroke-linecap', 'round');
    cracks.appendChild(path);
  }
  return cracks;
}

/** A small blighted hex, for the legend and the icon button: the same cracks over the plain's colour. */
export function theCrackedEarthSwatchHtml(size: string) {
  const r = THE_RADIUS_THE_CRACKS_ARE_DRAWN_AT;
  const corners = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 30);
    return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  return kcHtml`<svg viewBox="${String(-r)} ${String(-r)} ${String(2 * r)} ${String(2 * r)}" style="width:${size};height:${size};vertical-align:-0.2em" aria-hidden="true"><polygon points="${corners}" fill="${KC_TERRAIN_COLORS.plain}"></polygon>${THE_STROKES_OF_THE_CRACKS.map(
    (s) =>
      kcHtml`<path d="${THE_CRACKS_OF_BLIGHTED_LAND}" fill="none" stroke="${s.stroke}" stroke-width="${String(s.width * 2.5)}" stroke-opacity="${String(s.opacity)}" stroke-linejoin="round" stroke-linecap="round"></path>`,
  )}</svg>`;
}
