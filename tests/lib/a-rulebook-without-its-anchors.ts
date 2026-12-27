/** A rulebook's HTML with no `id` on a heading, a list item, a table row, a paragraph or a box: the anchors its index
 *  lands on say nothing to a reader, so a test of a row's or a step's words reads the book without them. The chapters
 *  (`<section id>`) and the two lists beside the page keep theirs. */
export const withoutItsAnchors = (html: string): string =>
  html.replace(/(<(?:h[2-4]|li|tr|p|div|details)\b[^>]*?) id="[^"]*"/g, '$1');
