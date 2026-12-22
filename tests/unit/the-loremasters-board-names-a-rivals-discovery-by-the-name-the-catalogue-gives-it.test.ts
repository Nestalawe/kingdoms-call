// R-453: a realm holding a discovery renamed since it was made reads the new name at once. The Loremaster's board
// (THE_BOARD_A_HEROS_IMPERIAL_TITLE_SHOWS_OF_EACH_REALMS_HEROES_AND_LORE.lore) names each met rival's discoveries: a
// save of before batch 5 holds "Primal Accord" (sd78), which the board names "Wild Accord", the catalogue's name, and a
// discovery whose id the catalogue no longer holds keeps the name saved with it.
//
// Level 1 (unit): the board's rule called directly on a staged world of two realms; nothing else runs. The spy's copy
// of a secret, the other place a saved discovery's name reaches a line, is a case of lib/espionage-order-cases.ts.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { THE_BOARD_A_HEROS_IMPERIAL_TITLE_SHOWS_OF_EACH_REALMS_HEROES_AND_LORE } from '../../src/engine/rules/the-imperial-titles/the-boards-of-the-titles-that-read-each-realms-heroes-lore-the-fallen-and-the-spies-and-the-facts-their-lines-record.ts';

type TheBoardsFacts = Parameters<typeof THE_BOARD_A_HEROS_IMPERIAL_TITLE_SHOWS_OF_EACH_REALMS_HEROES_AND_LORE.lore>[0];

test("the Loremaster's board names a rival's saved Primal Accord as Wild Accord, and an unknown id by its saved name", () => {
  const theWorld = {
    turn: 5,
    players: [
      { name: 'The Realm of Avel', discoveries: [] },
      {
        name: 'The Realm of Corrin',
        discoveries: [
          { id: 'sd78', name: 'Primal Accord', category: 'Special', desc: 'an older description', turnDiscovered: 1 },
          { id: 'zz-no-such-row', name: 'A Lost Secret', category: 'Special', desc: '', turnDiscovered: 2 },
        ],
      },
    ],
  };
  const facts = { theHoldersSeat: 0, theWorld, heHasMet: () => true } as unknown as TheBoardsFacts;
  const { theLines } = THE_BOARD_A_HEROS_IMPERIAL_TITLE_SHOWS_OF_EACH_REALMS_HEROES_AND_LORE.lore(facts);
  expect(theLines).toContainEqual({
    kind: "the Loremaster's holder learns a rival's discoveries",
    realm: { realmName: 'The Realm of Corrin', seat: 1 },
    discoveries: ['Wild Accord', 'A Lost Secret'],
  });
});
