// B-50b: a computer realm declares no war without the means. Where its judgement of the war (botWarAssess) says war, it
// declares it only with a turn's wages in the chest, with a host that reaches the rival's land within two turns' march,
// and with no other war standing in which its hosts reach that foe's land, or that foe's hosts its own, within the
// same march; a war across a sea neither side can cross is no bar.
// Why: in seven played games the computer realms declared wars they could not pay for or march to.
// Level 1 (unit): the judgement called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: it reads the realm's view, its map and its
// notes on rival hosts.
import { describe, expect, test } from 'vitest';
import { aBotBoard, type BotBoard, type Province } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botWarAssess } from '../../src/engine/bots/war.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const { atWar, neutral } = THE_STATES_TWO_REALMS_STAND_IN;

/** `p` an island: every province beside it that is no realm's is sea. */
const anIsland = (b: BotBoard, p: Province) => {
  b.nbrs(p).forEach((q) => {
    b.own(q, null);
    Object.assign(q, { terrain: 'sea' });
  });
};

/** Realm 0 holds the middle province, its capital, where a hero leads twelve companies. Realm 1, at peace with it, holds
 *  one province and no host: beside the capital, or an island two steps off. Realm 2, when `foe`, is at war with realm 0
 *  and holds a province of the same kind on the far side. Realm 0 has a lone hero in each, so it knows them. */
function theDecision(opts: { gold?: number; rival?: 'beside' | 'island'; foe?: 'beside' | 'island' }) {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = { '0-1': neutral, '0-2': opts.foe ? atWar : neutral, '1-2': neutral };
  b.G.world.provinces
    .filter((p) => p.owner != null)
    .forEach((p) => {
      b.own(p, null);
    });
  b.own(b.X, 0);
  Object.assign(b.must(b.G.players[0], 'realm 0'), { homeProvinceId: b.X.id, gold: opts.gold ?? 200 });
  b.hero({ player: 0, at: b.X, king: true, troops: 12 });
  const hold = (pi: number, where: 'beside' | 'island', p: Province, beyond: Province) => {
    const land = where === 'beside' ? p : beyond;
    if (where === 'island') anIsland(b, land);
    b.own(land, pi);
    Object.assign(b.must(b.G.players[pi], 'a rival'), { homeProvinceId: land.id });
    b.hero({ player: 0, at: land });
  };
  const west = b.must(b.ring1[0], 'a neighbour');
  const east = b.must(
    b.ring1.find((p) => p !== west && !b.nbrs(west).includes(p)),
    'a neighbour on the far side',
  );
  // two steps off, beside only one province of the ring, so an island there leaves the rest of the ring land
  const beyond = (p: Province) =>
    b.must(
      b.ring2.find((q) => b.nbrs(q).includes(p) && b.nbrs(q).filter((n) => b.ring1.includes(n)).length === 1),
      'a province beyond',
    );
  hold(1, opts.rival ?? 'beside', west, beyond(west));
  if (opts.foe) hold(2, opts.foe, east, beyond(east));
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  return botWarAssess(theInputAComputerRealmPlansFrom(G, 0), 1, null).decision;
}

describe('a computer realm declares war only with the means', () => {
  test('with the wages in the chest and a host beside the rival: war', () => {
    expect(theDecision({})).toBe('war');
  });
  test("not with less than a turn's wages in the chest", () => {
    expect(theDecision({ gold: 3 })).toBe(null);
  });
  test('not on a rival none of its hosts can reach', () => {
    expect(theDecision({ rival: 'island' })).toBe(null);
  });
  test('not while another war stands that it can march to', () => {
    expect(theDecision({ foe: 'beside' })).toBe(null);
  });
  test('a war across a sea neither side can cross does not stop it', () => {
    expect(theDecision({ foe: 'island' })).toBe('war');
  });
});
