// The Rite of Supplanting (B-09j item 3; R-371). A hero of a Pagan realm, in a province his realm holds, takes over a
// woken ritual site sacred to another Pagan realm that is not its ally, for 5g: the site is sacred to his realm from
// then on, and it is the province's one rite that turn (R-008, R-366). It is refused at an unwoken site, at one sacred
// to his realm or to an ally, in a province his realm doesn't hold, with under 5g, and as a second rite there that turn;
// a refusal changes nothing. The realm that loses the site is told.
// Level 1 (unit): the resolver called directly on a world the engine makes from a fixed seed
// (tests/lib/a-battle-called-directly.ts), and the rules on plain values. Not lower: the rite writes the site and the
// treasury. No dice.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { aWorld, own, place, theTurnsContext } from '../lib/a-battle-called-directly.ts';
import { resolvePerformRiteOrder } from '../../src/engine/orders/alignment/perform-rite-a-pagan-heros-rite-of-the-wild-hunt-or-blood-offering.ts';
import { whyAHeroMayNotSupplantARitualSite } from '../../src/engine/rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

type Facts = ({ kind: string } & Record<string, unknown>)[];
interface ALine {
  readonly fact: { kind: string } & Record<string, unknown>;
  readonly audience: Record<string, unknown>;
}
/** A ritual site as world creation places one, woken for the realm `sacredTo` names (none: not woken). */
const aRitualSite = (name: string, sacredTo?: number) => ({
  name,
  ritualSite: true,
  monster: null,
  discovered: true,
  discoveredBy: [0, 1],
  cleared: false,
  treasure: 0,
  ...(sacredTo === undefined ? {} : { sacredTo }),
});

/** Hollowmere (realm 0, Pagan), 20g; Huntsman Odo in the Grey Ring (Hollowmere's), whose site Stonecrag (realm 1,
 *  Pagan) woke; Elder Howe (Stonecrag's, its site Stonecrag's too). */
const hollowmere = () => {
  const G = aWorld(SEED);
  G.players.forEach((realm) => {
    realm.alignment = 'Pagan';
  });
  const [realm, stonecrag] = G.players;
  const odo = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  const greyRing = G.world.provinces.find((p) => p.owner === 0);
  const elderHowe = G.world.provinces.find((p) => p.owner === 1 && p.terrain !== 'sea');
  if (!realm || !stonecrag || !odo || !greyRing || !elderHowe)
    throw new Error('the world has no two realms, hero of realm 0 and province of each realm');
  Object.assign(realm, { name: 'Hollowmere', gold: 20 });
  Object.assign(stonecrag, { name: 'Stonecrag' });
  Object.assign(odo, { name: 'Huntsman Odo' });
  own(G, greyRing, 0);
  own(G, elderHowe, 1);
  Object.assign(greyRing, { name: 'the Grey Ring', features: [aRitualSite('Circle of the Old Gods', 1)] });
  Object.assign(elderHowe, { name: 'Elder Howe', features: [aRitualSite('Blood Altar', 1)] });
  place(G, odo, greyRing);
  return { G, realm, odo, greyRing, elderHowe, tc: theTurnsContext(G, 1) };
};
type Hollowmere = ReturnType<typeof hollowmere>;
const theSiteOf = (p: Hollowmere['greyRing']) => (p['features'] as Record<string, unknown>[] | undefined)?.[0];
const rite = (r: Hollowmere, which: string, where = r.greyRing): ALine[] => {
  place(r.G, r.odo, where);
  const before = r.tc.turnLog.length;
  resolvePerformRiteOrder(r.tc as never, r.odo as never, 1, which, '', where as never, r.realm as never);
  return r.tc.turnLog.slice(before) as unknown as ALine[];
};
const kinds = (lines: ALine[]): Facts => lines.map((l) => l.fact);

describe('the Rite of Supplanting (R-371)', () => {
  test("Huntsman Odo takes the Grey Ring's site from Stonecrag for 5g: it is sacred to Hollowmere, the province has had its rite, and Stonecrag is told", () => {
    const r = hollowmere();
    const lines = rite(r, 'Supplanting');
    expect([
      kinds(lines).map((f) => [f.kind, f['siteName'], f['formerRealmName'], f['price']]),
      lines.map((l) => l.audience['realms']),
      theSiteOf(r.greyRing)?.['sacredTo'],
      r.realm['gold'],
      r.greyRing['_riteTurn'] === r.G.turn,
    ]).toEqual([[['a hero supplants a ritual site', 'Circle of the Old Gods', 'Stonecrag', 5]], [[0, 1]], 0, 15, true]);
  });
  test('refused, the site and the treasury as they were: an unwoken site, one sacred to Hollowmere, one sacred to an ally, Elder Howe (not his realm’s), a second rite this turn, and 4g', () => {
    const refused = (set: (r: Hollowmere) => void, where: (r: Hollowmere) => Hollowmere['greyRing']) => {
      const r = hollowmere();
      set(r);
      const gold = r.realm['gold'];
      const there = where(r);
      const before = theSiteOf(there)?.['sacredTo'];
      return [
        ...kinds(rite(r, 'Supplanting', there)).map((f) => f.kind),
        theSiteOf(there)?.['sacredTo'] === before && r.realm['gold'] === gold,
      ];
    };
    const site = (r: Hollowmere) => theSiteOf(r.greyRing) ?? {};
    expect([
      refused(
        (r) => {
          delete site(r)['sacredTo'];
        },
        (r) => r.greyRing,
      ),
      refused(
        (r) => Object.assign(site(r), { sacredTo: 0 }),
        (r) => r.greyRing,
      ),
      refused(
        (r) => Object.assign(r.G, { relations: { ...r.G.relations, '0-1': 'allied' } }),
        (r) => r.greyRing,
      ),
      refused(
        () => undefined,
        (r) => r.elderHowe,
      ),
      refused(
        (r) => Object.assign(r.greyRing, { _riteTurn: r.G.turn }),
        (r) => r.greyRing,
      ),
      refused(
        (r) => Object.assign(r.realm, { gold: 4 }),
        (r) => r.greyRing,
      ),
    ]).toEqual([
      ['a hero cannot supplant a ritual site that is not woken', true],
      ['the ritual site is already sacred to his realm', true],
      ['a hero cannot supplant a ritual site sacred to an ally', true],
      ['a hero cannot supplant a ritual site his realm does not hold', true],
      ['the ritual site has already answered a rite this turn', true],
      ['a hero cannot afford the Rite of Supplanting', true],
    ]);
  });
});

describe('the rules on plain values', () => {
  test('the checks in their order, and the price', () => {
    const ask = (theSite: { sacredTo?: number }, more: Partial<{ held: boolean; ally: boolean; gold: number }> = {}) =>
      whyAHeroMayNotSupplantARitualSite({
        itIsHisRealms: more.held ?? true,
        theSite: { ritualSite: true, ...theSite },
        hisRealm: 0,
        isAnAlly: () => more.ally ?? false,
        theTreasury: () => more.gold ?? 20,
      });
    expect([
      ask({ sacredTo: 1 }),
      ask({ sacredTo: 1 }, { held: false }),
      ask({}),
      ask({ sacredTo: 0 }),
      ask({ sacredTo: 1 }, { ally: true }),
      ask({ sacredTo: 1 }, { gold: 4 }),
    ]).toEqual([
      { refused: null, thePrice: 5 },
      { refused: 'it is not a province of his realm' },
      { refused: 'its ritual site is not woken' },
      { refused: 'its ritual site is sacred to his realm' },
      { refused: 'its ritual site is sacred to an ally' },
      { refused: 'the treasury cannot pay', thePrice: 5 },
    ]);
  });
});
