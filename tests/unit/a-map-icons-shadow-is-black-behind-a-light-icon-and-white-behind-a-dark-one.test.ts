// A map icon's drop shadow makes it stand out: black behind an icon drawn in a lighter colour, white behind one in a
// darker. The realms' colours vary by game, so each is weighed by its own brightness.
// Level 1 (unit): the helper is called on colours; that every icon of the map takes its shadow from it is the page test's
// (the-player-portals-map-hero-order-and-icons-on-the-values-handed-them). No world, dice or seeded input.
import { describe, expect, test } from 'vitest';
import { MAP_SYM, theShadowBehindAMapIcon } from '../../src/ui/player/map-symbols.ts';

const BLACK = 'drop-shadow(0 0 2px rgba(0,0,0,1))';
const WHITE = 'drop-shadow(0 0 2px rgba(255,255,255,1))';

describe("a map icon's shadow", () => {
  test.each([
    ['white', '#ffffff', BLACK],
    ['a realm in straw', '#d8d890', BLACK],
    ['a realm in slate', '#789090', BLACK],
    ['the grey just lighter than the middle', '#767676', BLACK],
    ['the grey just darker than the middle', '#757575', WHITE],
    ['a realm in mauve', '#906090', WHITE],
    ['navy', '#123456', WHITE],
    ['black', '#000000', WHITE],
  ])('%s', (_what, colour, shadow) => {
    expect(theShadowBehindAMapIcon(colour, 2)).toBe(shadow);
  });

  test('an emoji has no colour of its own to read, and its picture is pale: black', () => {
    expect([MAP_SYM.consecrate.fill, MAP_SYM.ritual.fill, MAP_SYM.wonder.fill]).toEqual([null, null, null]);
    expect(theShadowBehindAMapIcon(null, 2)).toBe(BLACK);
  });

  test('the shadow keeps the spread and the strength it is given', () => {
    expect(theShadowBehindAMapIcon('#ffffff', 1, 0.7)).toBe('drop-shadow(0 0 1px rgba(0,0,0,0.7))');
    expect(theShadowBehindAMapIcon('#123456', 1.5, 0.6)).toBe('drop-shadow(0 0 1.5px rgba(255,255,255,0.6))');
  });
});
