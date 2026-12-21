// B-09k item 10: the computer realms hire mercenary bands. A bot's hero who musters weighs each land band its
// realm's view shows where he stands, at the quality it joins at and for the gold his realm pays for it (a Neutral
// realm's half, a tier higher, and Condottieri's ×1.5), against the best company the province raises; a band at least
// as good for its gold, which the ledger can pay, goes into his Recruit order as `merc:<id>`, ahead of the levies.
// Level 1 (unit): the muster's helper called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: it reads the realm's view of the world
// (the bands it sees) and its ledger.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botFieldRecruitTokens, botLedger } from '../../src/engine/bots/strategy.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** A band of Veteran Gilded Lances (4g a company at the full price). */
const A_BAND = { id: 'merc_case', type: 'Gilded Lances', quality: 'Veteran', race: 'Human', unitName: 'The Lances' };

/** Realm 0 (of the creed given) holds the middle province, where its hero stands; the band roams `where` (the middle
 *  unless `elsewhere`); its ledger holds `budget` gold to spend and room for any wage, whatever land (and so income)
 *  the seed's world left the realm. The hero's muster: its tokens and the gold the ledger has left. */
function theMuster(opts: { creed: string; budget: number; elsewhere?: boolean }) {
  const b = aBotBoard(SEED);
  Object.assign(b.must(b.G.players[0], 'realm 0'), { alignment: opts.creed, race: 'Human', gold: opts.budget });
  b.own(b.X, 0);
  // the middle province raises Human levies, whatever the seed's world made it
  Object.assign(b.X, { race: 'Human', tax: 4, armyTypes: ['Men-at-Arms', 'Archers'] });
  const hero = b.hero({ player: 0, at: b.X, troops: 1 });
  const where = opts.elsewhere ? b.must(b.ring2[0], 'a province two steps off') : b.X;
  b.G['mercenaries'] = [{ ...A_BAND, location: where.id, isSea: false }];
  const G = b.state();
  const input = theInputAComputerRealmPlansFrom(G, 0);
  const L = botLedger(input);
  Object.assign(L, {
    budget: opts.budget,
    upkeep: 0,
    upkeepCap: 99,
    theGoldTheWagesLeave: 99,
    defReserve: 0,
    navReserve: 0,
    airReserve: 0,
  });
  const theHero = G.characters.find((h) => h.id === hero.id);
  if (!theHero) throw new Error('the staged hero is not in the world');
  const tokens = botFieldRecruitTokens(input, theHero, b.X, L);
  return { tokens, left: L.budget };
}

describe('a bot hires a mercenary band where its hero stands', () => {
  test('a Neutral realm hires the band first, at its half price (2g of 4g)', () => {
    const { tokens } = theMuster({ creed: 'Neutral', budget: 2 });
    expect(tokens).toEqual(['merc:merc_case']);
  });
  test('a Neutral realm with gold for more hires the band, then its levies', () => {
    const { tokens } = theMuster({ creed: 'Neutral', budget: 40 });
    expect(tokens[0]).toBe('merc:merc_case');
    expect(tokens.length).toBeGreaterThan(1);
  });
  test('not a band in another province, and not one its ledger cannot pay', () => {
    expect(theMuster({ creed: 'Neutral', budget: 40, elsewhere: true }).tokens).not.toContain('merc:merc_case');
    expect(theMuster({ creed: 'Neutral', budget: 1 }).tokens).toEqual([]);
  });
});
