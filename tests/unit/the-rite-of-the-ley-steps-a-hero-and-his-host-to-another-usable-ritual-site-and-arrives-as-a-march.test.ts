// The Rite of the Ley (B-09j item 9; R-380, R-381). A hero of a Pagan realm, standing at a usable ritual site (woken,
// sacred to his realm or to an allied Pagan realm, while his realm's rites are open, in a province a realm holds), steps
// with his host to another usable ritual site, whoever holds it (R-380), for no gold. He arrives as a march would
// (R-381): into his own or an ally's land he simply arrives; into a realm's at war with his, or a province no realm
// holds, he takes it if nothing stands in his way; into the land of a realm he is neutral with, his column is turned
// back. He marches no further this turn, and the rite is the one rite of the province he leaves (R-008).
// Staged on a world the engine makes from a fixed seed (tests/lib/a-battle-called-directly.ts): Hollowmere (realm 0,
// Pagan) holds the Grey Ring, its ritual site sacred to Hollowmere; Elder Howe, a land province not next to it, holds a
// second ritual site, sacred to Hollowmere unless a case says otherwise; realm 1 (Brackmoor, Good; or Stonecrag, Pagan)
// as each case needs, its heroes unarmed. Huntsman Odo stands in the Grey Ring with four companies. No die: nothing
// stands in Elder Howe to fight. The order form's forecast is asked on a staged report.
// Level 1 (unit): the resolver called directly, the rules on plain values and the forecast on plain values. Not lower:
// the rite moves the hero, his host and the province's holder. Not higher: a whole turn adds nothing the rite reads.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { aWorld, companies, own, place, theTurnsContext } from '../lib/a-battle-called-directly.ts';
import { getNeighborsP } from '../../src/engine/world/map-helpers.ts';
import { resolvePerformRiteOrder } from '../../src/engine/orders/alignment/perform-rite-a-pagan-heros-rite-of-the-wild-hunt-or-blood-offering.ts';
import { whereAHeroStandsAfterTheOrdersBefore } from '../../src/ui/player/the-order-forms-forecast-where-a-hero-stands-what-he-carries-and-leads.ts';

// the rules on plain values the rite, the report, the order form and the bots ask
const theRules =
  await import('../../src/engine/rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts');

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface ALine {
  readonly fact: { kind: string } & Record<string, unknown>;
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

/** Hollowmere (realm 0, Pagan), 30g; realm 1 of the creed given, its heroes unarmed; Huntsman Odo with four companies
 *  in the Grey Ring, Hollowmere's, its site sacred to Hollowmere; Elder Howe, a land province no hero stands in and not
 *  next to the Grey Ring, held by nobody, with nothing in it but a ritual site sacred to Hollowmere. */
const hollowmere = (o: { theOther?: string } = {}) => {
  const G = aWorld(SEED);
  const [realm, other] = G.players;
  const odo = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  const greyRing = G.world.provinces.find((p) => p.owner === 0);
  if (!realm || !other || !odo || !greyRing) throw new Error('could not stage: no Grey Ring');
  const besideIt = new Set(getNeighborsP(greyRing, G.world.cols, G.world.rows, G.world.provinces).map((q) => q.id));
  const capitals = new Set(G.players.map((p) => p['homeProvinceId']));
  const elderHowe = G.world.provinces.find(
    (p) =>
      p.terrain !== 'sea' &&
      p.id !== greyRing.id &&
      !besideIt.has(p.id) &&
      !capitals.has(p.id) &&
      !G.characters.some((c) => c.player != null && c.location === p.id),
  );
  if (!elderHowe) throw new Error('could not stage: no Elder Howe');
  // no guard of no realm's stands in Elder Howe
  G.characters = G.characters.filter((c) => c.player != null || c.location !== elderHowe.id);
  elderHowe.characters = (elderHowe.characters ?? []).filter((id) => G.characters.some((c) => c.id === id));
  realm.alignment = 'Pagan';
  other.alignment = o.theOther ?? 'Good';
  Object.assign(realm, { name: 'Hollowmere', gold: 30, discoveries: [] });
  Object.assign(other, { name: o.theOther === 'Pagan' ? 'Stonecrag' : 'Brackmoor' });
  for (const c of G.characters) if (c.player === 1) c.armies = [];
  for (const p of G.world.provinces) {
    const q: { id?: unknown; features?: { ritualSite?: boolean }[] } = p;
    q.features = (q.features ?? []).filter((f) => !f.ritualSite);
  }
  own(G, greyRing, 0);
  own(G, elderHowe, null);
  Object.assign(greyRing, { name: 'the Grey Ring', features: [aRitualSite('Circle of the Old Gods', 0)] });
  Object.assign(elderHowe, { name: 'Elder Howe', features: [aRitualSite('Blood Altar', 0)] });
  Object.assign(odo, { name: 'Huntsman Odo', armies: companies('Shieldwall Levies', 4, 'Average'), skills: {} });
  place(G, odo, greyRing);
  return { G, realm, other, odo, greyRing, elderHowe, tc: theTurnsContext(G, 1) };
};
type Hollowmere = ReturnType<typeof hollowmere>;
/** The site of a province, to change as a case needs. */
const theSiteOf = (p: Hollowmere['greyRing']): Record<string, unknown> => {
  const [site] = p['features'] as Record<string, unknown>[];
  if (!site) throw new Error('no site');
  return site;
};

/** Odo's Rite of the Ley, the order naming `target`: its lines' kinds, where he stands with how many companies, the
 *  gold spent, whether the Grey Ring's rite is spent, his moves left, and who holds Elder Howe. */
const ley = (r: Hollowmere, target = `Ley:${String(r.elderHowe.id)}`) => {
  const before = r.tc.turnLog.length;
  const gold = Number(r.realm['gold']);
  resolvePerformRiteOrder(r.tc as never, r.odo as never, 1, target, '', r.greyRing as never, r.realm as never);
  return {
    kinds: (r.tc.turnLog.slice(before) as unknown as ALine[]).map((l) => l.fact.kind),
    at: r.odo.location === r.elderHowe.id ? 'Elder Howe' : r.odo.location === r.greyRing.id ? 'the Grey Ring' : '?',
    companies: (r.odo.armies ?? []).length,
    spent: gold - Number(r.realm['gold']),
    riteSpent: r.greyRing['_riteTurn'] === r.G.turn,
    movesLeft:
      (r.tc as unknown as { movePoints: Partial<Record<string, number>> }).movePoints[String(r.odo.id)] ?? null,
    elderHowesHolder: r.elderHowe.owner,
  };
};

describe('the Rite of the Ley (R-380, R-381)', () => {
  test('into Elder Howe, no realm’s and empty: he and his four companies arrive, free, and take it', () => {
    const r = hollowmere();
    const step = ley(r);
    expect(step.kinds).toContain('a hero steps along the ley');
    expect([step.at, step.companies, step.spent, step.riteSpent, step.movesLeft, step.elderHowesHolder]).toEqual([
      'Elder Howe',
      4,
      0,
      true,
      0,
      0,
    ]);
  });
  test('into Elder Howe, Hollowmere’s own: he arrives', () => {
    const r = hollowmere();
    own(r.G, r.elderHowe, 0);
    Object.assign(r.elderHowe, { features: [aRitualSite('Blood Altar', 0)] });
    const step = ley(r);
    expect([step.at, step.riteSpent, step.elderHowesHolder]).toEqual(['Elder Howe', true, 0]);
  });
  test('into Elder Howe, an allied Pagan realm’s, its site sacred to that ally: he arrives, and it stays the ally’s', () => {
    const r = hollowmere({ theOther: 'Pagan' });
    r.G.relations = { ...r.G.relations, '0-1': 'allied' };
    own(r.G, r.elderHowe, 1);
    Object.assign(r.elderHowe, { features: [aRitualSite('Blood Altar', 1)] });
    const step = ley(r);
    expect([step.at, step.elderHowesHolder]).toEqual(['Elder Howe', 1]);
  });
  test('into Elder Howe, Brackmoor’s, at war and empty: he takes it as a march would', () => {
    const r = hollowmere();
    r.G.relations = { ...r.G.relations, '0-1': 'enemy' };
    own(r.G, r.elderHowe, 1);
    Object.assign(r.elderHowe, { features: [aRitualSite('Blood Altar', 0)] });
    const step = ley(r);
    expect([step.at, step.elderHowesHolder]).toEqual(['Elder Howe', 0]);
  });
});

describe("his realm's record of the turn (R-462)", () => {
  test('keeps the step he took, and not one turned back', () => {
    const r = hollowmere();
    ley(r);
    expect(r.realm['_theStepsAlongTheLeyItsHeroesTook']).toEqual([{ t: r.G.turn, h: r.odo.id, p: r.elderHowe.id }]);
    const turnedBack = hollowmere();
    own(turnedBack.G, turnedBack.elderHowe, 1);
    Object.assign(turnedBack.elderHowe, { features: [aRitualSite('Blood Altar', 0)] });
    ley(turnedBack);
    expect(turnedBack.realm['_theStepsAlongTheLeyItsHeroesTook'] ?? []).toEqual([]);
  });
});

describe('refused, Odo where he was, the rite not spent (R-380, R-381)', () => {
  const refused = (r: Hollowmere, target?: string) => {
    const step = ley(r, target);
    return [step.kinds.at(-1), step.at === 'the Grey Ring' && step.companies === 4 && !step.riteSpent];
  };
  test('into Brackmoor’s land, at peace: his column is turned back at the border', () => {
    const r = hollowmere();
    own(r.G, r.elderHowe, 1);
    Object.assign(r.elderHowe, { features: [aRitualSite('Blood Altar', 0)] });
    expect(refused(r)).toEqual(["a column is turned back at a neutral realm's border", true]);
  });
  test('to a site sacred to Stonecrag, not an ally', () => {
    const r = hollowmere({ theOther: 'Pagan' });
    Object.assign(theSiteOf(r.elderHowe), { sacredTo: 1 });
    expect(refused(r)).toEqual(['the ley reaches no usable ritual site there', true]);
  });
  test('to a province with no ritual site, or naming none', () => {
    const r = hollowmere();
    Object.assign(r.elderHowe, { features: [] });
    expect(refused(r)).toEqual(['the ley reaches no usable ritual site there', true]);
    expect(refused(hollowmere(), 'Ley')).toEqual(['the ley reaches no usable ritual site there', true]);
  });
  test('from an unwoken site', () => {
    const r = hollowmere();
    delete theSiteOf(r.greyRing)['sacredTo'];
    expect(refused(r)).toEqual(['a hero cannot perform a rite at a ritual site not woken', true]);
  });
  test('a second rite at the Grey Ring this turn', () => {
    const r = hollowmere();
    r.greyRing['_riteTurn'] = r.G.turn;
    expect(refused(r)[0]).toBe('the ritual site has already answered a rite this turn');
  });
});

describe('the rules on plain values', () => {
  test('the ley reaches every usable site but the one he stands at; an order names its end', () => {
    const provinces = [
      { owner: 0, features: [{ ritualSite: true, sacredTo: 0 }] },
      { owner: 1, features: [{ ritualSite: true, sacredTo: 0 }] },
      { owner: null, features: [{ ritualSite: true, sacredTo: 1 }] },
      { owner: 0, features: [{ ritualSite: true, sacredTo: 2 }] },
      { owner: 0, features: [{ ritualSite: true }] },
    ];
    const isAnAlly = (k: number) => k === 1;
    expect(theRules.theRitualSitesTheLeyReaches(provinces, 0, isAnAlly, 0)).toEqual([1, 2]);
    expect(theRules.theProvinceALeyOrderNames('Ley:12')).toBe(12);
    expect(theRules.theProvinceALeyOrderNames('Ley')).toBeNull();
    expect(theRules.doesTheOrderNameTheRiteOfTheLey('ley:3')).toBe(true);
    expect(theRules.doesTheOrderNameTheRiteOfTheLey('Wild Hunt:3')).toBe(false);
  });
});

describe('the order form’s forecast places him where the ley takes him', () => {
  /** A map four provinces wide and two high, all of realm 0 but province 6 of realm 1 (`atPeaceWith6`: neutral, else
   *  allied); Odo in province 1 with two companies. */
  const aReport = (relation: string) => {
    const provinces = Array.from({ length: 8 }, (_, id) => ({
      id,
      row: Math.floor(id / 4),
      col: id % 4,
      name: `Province ${String(id)}`,
      terrain: 'plains',
      owner: id === 6 ? 1 : 0,
    }));
    return {
      playerIndex: 0,
      kingdom: { alignment: 'Pagan' },
      diplomacy: { known: [{ index: 1, relation }] },
      worldMeta: { cols: 4, rows: 2, provinces },
      ownedProvinces: provinces.filter((p) => p.owner === 0).map((p) => ({ id: p.id })),
      characters: [
        {
          id: 1,
          name: 'Huntsman Odo',
          locationId: 1,
          locationName: 'Province 1',
          effectiveSpeed: 2,
          effectiveSeaSpeed: 0,
          skills: {},
          items: [],
          armies: [
            { type: 'Spearmen', quality: 'Average', unitName: 'First Spears' },
            { type: 'Archers', quality: 'Average', unitName: 'Bowmen' },
          ],
        },
      ],
    };
  };
  const where = (report: unknown, target: string): unknown => {
    const orders = { byHero: { 1: [{ action: 'Perform Rite', target }] }, declarations: null };
    const at: unknown = whereAHeroStandsAfterTheOrdersBefore(
      ...([report, orders, 1, 1] as unknown as Parameters<typeof whereAHeroStandsAfterTheOrdersBefore>),
    );
    return typeof at === 'object' && at !== null && 'id' in at ? at.id : at;
  };
  test('to a far province of his own, or an ally’s: there; to a neutral realm’s, or another rite: where he was', () => {
    expect(where(aReport('allied'), 'Ley:7')).toBe(7);
    expect(where(aReport('allied'), 'Ley:6')).toBe(6);
    expect(where(aReport('neutral'), 'Ley:6')).toBe(1);
    expect(where(aReport('allied'), 'Blood Offering')).toBe(1);
  });
});
