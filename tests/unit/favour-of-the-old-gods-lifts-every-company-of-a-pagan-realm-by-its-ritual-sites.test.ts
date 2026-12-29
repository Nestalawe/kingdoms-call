// Favour of the Old Gods (R-372, R-373). A Pagan realm's Favour is 1 for each province it holds
// whose ritual site it has found, and 1 more for each of those whose site is woken and sacred to the realm (R-372:
// a site the realm hasn't found counts nothing; it has found one it discovered, and one it has explored the province
// far enough to see: R-532). Every company of the
// realm, attacking or defending, a host or a garrison with no hero, fights at ×(1 + 10% × Favour), with no cap, among
// the side's force-wide factors (R-258); a Pagan hero leading another realm's host brings nothing (R-373). The bots'
// estimate weighs it too (botFervourMult, from its view's provinces), and the realm's report counts it the same.
// Staged on a world of three bot realms made by the engine from a fixed seed, every ritual site cleared first: realm
// 0's hero attacks a field held by nobody, or held by realm 1, defended by realm 1's king or by its garrison alone; the
// Pagan side's realm is handed its ritual-site provinces; each side's factor is read from its strength ladder's
// force-wide modifiers, and the lines from the battle's facts. Every die is a fixed stream's.
// Level 1 (unit): each battle called directly, no turn played; the rule on plain values; the bots' estimate on a
// made-up input; the report built from a realm's view. Not lower: the factor sits inside each battle's stages, which read the world's provinces and both
// sides' realms. Not higher: a whole turn adds nothing the rule reads.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { botFervourMult } from '../../src/engine/bots/intel.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { buildTurnReport } from '../../src/views/turn-report.ts';
import {
  aBattleAgainstTheProvince,
  aBattleBetweenHeroes,
  aFieldAndTheGroundBesideIt,
  attackFrom,
  companies,
  MELEE_AND_NO_DUEL,
  own,
  place,
  theTurnsContext,
  type World,
} from '../lib/a-battle-called-directly.ts';

// the rules on plain values the battles ask
const theRules =
  await import('../../src/engine/rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts');

// The GM's log echoes each line on the console: quiet while the stages write lines.
const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

kcRng.seed(1);
const THE_WORLD = JSON.stringify(
  generateNewGame(
    generateBotSetups([], 3, 0).map((b) => ({ ...b, gamePlayerId: 'gp' + String(b.id), name: b.kingdomName })),
    { cols: 10, rows: 6 },
    999,
    { seaPct: 10 },
  ),
);

/** A province's features, as the staging reads and writes them. */
interface ItsFeatures {
  id?: unknown;
  features?: { ritualSite?: boolean }[];
  exploredBy?: Record<string, number>;
}

const LONGBOWS = () => companies('Yeoman Longbows', 3, 'Average');
/** A ritual site, woken for the realm `sacredTo` names (none: not woken), found by realms 0 and 1 (none: `found` false). */
const aRitualSite = (sacredTo?: number, found = true) => ({
  name: 'Circle of the Old Gods',
  ritualSite: true,
  monster: null,
  discovered: found,
  discoveredBy: found ? [0, 1] : [],
  cleared: false,
  treasure: 0,
  ...(sacredTo === undefined ? {} : { sacredTo }),
});

/** The battle staged: realm 0's hero, with three companies, attacks a plains field held by nobody (its guard defends
 *  it), or by realm 1, defended by realm 1's king (`a host`) or by its garrison alone. The realm `pagan` names holds
 *  `sites` ritual-site provinces away from the field, the first `woken` of them woken and sacred to it, the last `unfound`
 *  of them discovered by no realm, its province explored by that realm as far as `explored` says (in full: its site
 *  shows on its map). Returns each
 *  side's Favour factor (1 for none), and the lines that name it. */
function aBattle(o: {
  creeds: [string, string];
  heldBy: 'nobody' | 'realm 1, a host' | 'realm 1, a garrison';
  pagan: number;
  sites: number;
  woken: number;
  unfound?: number;
  explored?: number;
  hisOwnCreed?: string;
}) {
  const G = JSON.parse(THE_WORLD) as World;
  G.players.forEach((p, i) => {
    p.alignment = o.creeds[i] ?? 'Neutral';
  });
  G.relations = { '0-1': 'enemy' };
  for (const p of G.world.provinces) {
    const q: ItsFeatures = p;
    q.features = (q.features ?? []).filter((f) => !f.ritualSite);
  }
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, field, o.heldBy === 'nobody' ? null : 1);
  field.terrain = 'plain';
  const capitals = new Set(G.players.map((p) => p['homeProvinceId']));
  const theSites = G.world.provinces
    .filter((p) => p.terrain !== 'sea' && p.id !== field.id && p.id !== from.id && !capitals.has(p.id))
    .slice(0, o.sites);
  if (theSites.length < o.sites) throw new Error('could not stage: too few land provinces for the ritual sites');
  theSites.forEach((p, i) => {
    own(G, p, o.pagan);
    const q: ItsFeatures = p;
    q.features = [aRitualSite(i < o.woken ? o.pagan : undefined, i < o.sites - (o.unfound ?? 0))];
    q.exploredBy = { [String(o.pagan)]: o.explored ?? 0 };
  });
  const hero = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const king = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
  if (!hero || !king) throw new Error('the world has no king in realm 0 or realm 1');
  for (const c of [hero, king])
    Object.assign(c, { items: [], skills: {}, alignment: 'Neutral', encounterPlan: MELEE_AND_NO_DUEL() });
  Object.assign(hero, { alignment: o.hisOwnCreed ?? 'Neutral' });
  hero.armies = LONGBOWS();
  attackFrom(G, hero, from, field);
  const was = kcRng.use(kcRngStream(7));
  let narrative: readonly NarrativeLine[];
  try {
    if (o.heldBy === 'realm 1, a host') {
      king.armies = LONGBOWS();
      place(G, king, field);
      narrative = aBattleBetweenHeroes(theTurnsContext(G, 1), hero, king, field).narrative;
    } else {
      if (o.heldBy === 'realm 1, a garrison') field.garrisonArmies = LONGBOWS();
      field.neutralDefenders = o.heldBy === 'nobody' ? LONGBOWS() : (field.garrisonArmies ?? []);
      narrative = aBattleAgainstTheProvince(theTurnsContext(G, 1), hero, field, null).narrative;
    }
  } finally {
    kcRng.use(was);
  }
  const sides = narrative.flatMap((line) => {
    const fact = line as { kind?: string; theForceWideModifiers?: readonly { reason: string; m: number }[] };
    if (fact.kind === 'the strength ladder has no force-wide modifiers') return [1];
    return fact.kind === "the strength ladder's force-wide modifiers"
      ? [(fact.theForceWideModifiers ?? []).find((x) => x.reason === 'favour-of-the-old-gods')?.m ?? 1]
      : [];
  });
  return {
    attacker: sides[0],
    defender: sides[1],
    lines: narrative.flatMap((l) => {
      const kind = (l as { kind?: string }).kind ?? '';
      return kind.includes('favour of the old gods') ? [kind] : [];
    }),
  };
}

describe("a Pagan realm's Favour (R-372)", () => {
  // Hollowmere (0) holds the Grey Ring (woken, its own), Cragmaw (not woken) and Fernholm's site woken for Stonecrag
  // (2), each found by every realm, and a site in Barrow Hill no realm has found; Brackmoor (1) holds Elder Howe, woken
  // for Hollowmere; a province of Hollowmere's with no site
  const site = (sacredTo?: number, foundBy: readonly number[] = [0, 1, 2]) => ({
    ritualSite: true,
    foundBy,
    ...(sacredTo === undefined ? {} : { sacredTo }),
  });
  const provinces = [
    { owner: 0, features: [site(0)] },
    { owner: 0, features: [site()] },
    { owner: 0, features: [site(2)] },
    { owner: 0, features: [site(undefined, [])] },
    { owner: 1, features: [site(0)] },
    { owner: 0, features: [] },
  ];
  test('Hollowmere: 3 ritual-site provinces held whose site it found, 1 of them woken for it: Favour 4 (the site it hasn’t found: nothing); Brackmoor 1; Stonecrag 0', () => {
    expect([0, 1, 2].map((r) => theRules.theFavourOfTheOldGods(provinces, r, (f) => f.foundBy.includes(r)))).toEqual([
      4, 1, 0,
    ]);
  });
});

describe("Hollowmere's host attacks, holding 3 ritual-site provinces, 2 of them woken for it (Favour 5)", () => {
  test('a field no realm holds: ×1.5, with its line', () => {
    expect(aBattle({ creeds: ['Pagan', 'Neutral'], heldBy: 'nobody', pagan: 0, sites: 3, woken: 2 })).toEqual({
      attacker: 1.5,
      defender: 1,
      lines: ["the attacker's host fights with the favour of the old gods"],
    });
  });
  test("a rival's host: ×1.5, and the rival none", () => {
    expect(aBattle({ creeds: ['Pagan', 'Neutral'], heldBy: 'realm 1, a host', pagan: 0, sites: 3, woken: 2 })).toEqual({
      attacker: 1.5,
      defender: 1,
      lines: ["a side's host fights with the favour of the old gods"],
    });
  });
  test('the third site, not woken, found by no realm: Favour 4, ×1.4', () => {
    expect(
      aBattle({ creeds: ['Pagan', 'Neutral'], heldBy: 'nobody', pagan: 0, sites: 3, woken: 2, unfound: 1 }).attacker,
    ).toBe(1.4);
  });
  test('its province explored in full, so that the site shows on its map: found, Favour 5, ×1.5, against a rival’s host too', () => {
    const its = { pagan: 0, sites: 3, woken: 2, unfound: 1 };
    const creeds: [string, string] = ['Pagan', 'Neutral'];
    const attacking = (heldBy: 'nobody' | 'realm 1, a host', explored: number) =>
      aBattle({ ...its, creeds, heldBy, explored }).attacker;
    expect([attacking('nobody', 99), attacking('nobody', 100)]).toEqual([1.4, 1.5]);
    expect([attacking('realm 1, a host', 99), attacking('realm 1, a host', 100)]).toEqual([1.4, 1.5]);
  });
  test('holding no ritual site: ×1, and no line', () => {
    expect(aBattle({ creeds: ['Pagan', 'Neutral'], heldBy: 'nobody', pagan: 0, sites: 0, woken: 0 })).toEqual({
      attacker: 1,
      defender: 1,
      lines: [],
    });
  });
});

describe('Hollowmere defends (R-373)', () => {
  test("its king's host, Favour 2 (2 sites, none woken): ×1.2", () => {
    expect(
      aBattle({ creeds: ['Neutral', 'Pagan'], heldBy: 'realm 1, a host', pagan: 1, sites: 2, woken: 0 }).defender,
    ).toBe(1.2);
  });
  test('its garrison with no hero, Favour 7 (4 sites, 3 woken): ×1.7, with its line, no cap', () => {
    expect(
      aBattle({ creeds: ['Neutral', 'Pagan'], heldBy: 'realm 1, a garrison', pagan: 1, sites: 4, woken: 3 }),
    ).toEqual({ attacker: 1, defender: 1.7, lines: ["a realm's garrison fights with the favour of the old gods"] });
  });
});

describe('Hollowmere defends with a site it explored into view and never discovered', () => {
  test.each(['realm 1, a host', 'realm 1, a garrison'] as const)('%s: that site counts, ×1.2 for two', (heldBy) => {
    const defending = (explored: number) =>
      aBattle({ creeds: ['Neutral', 'Pagan'], heldBy, pagan: 1, sites: 2, woken: 0, unfound: 1, explored }).defender;
    expect([defending(99), defending(100)]).toEqual([1.1, 1.2]);
  });
});

describe('no other side has it (R-373)', () => {
  test("Brackmoor's host, holding 3 ritual-site provinces: ×1", () => {
    expect(aBattle({ creeds: ['Good', 'Neutral'], heldBy: 'nobody', pagan: 0, sites: 3, woken: 0 }).attacker).toBe(1);
  });
  test("a hero of the Pagan creed leading Brackmoor's host brings nothing", () => {
    expect(
      aBattle({ creeds: ['Good', 'Neutral'], heldBy: 'nobody', pagan: 0, sites: 3, woken: 0, hisOwnCreed: 'Pagan' })
        .attacker,
    ).toBe(1);
  });
});

describe("the bots' estimate", () => {
  /** A computer realm's input as botFervourMult reads it: its own seat's creed, and its view's provinces. */
  const theInputOfARealmOf = (alignment: string, theOthers: readonly object[]) =>
    ({
      seat: 0,
      realm: () => ({ alignment }),
      view: () => ({
        realms: [],
        provinces: [
          { owner: 0, features: [{ ritualSite: true, sacredTo: 0, discovered: true }] },
          { owner: 0, features: [{ ritualSite: true, discovered: true }] },
          // a site it holds and hasn't found: it counts nothing
          { owner: 0, features: [{ ritualSite: true, discovered: false, revealedByExploring: false }] },
          ...theOthers,
        ],
      }),
    }) as unknown as Parameters<typeof botFervourMult>[0];
  const estimate = (alignment: string, defending: boolean, theOthers: readonly object[] = []) =>
    botFervourMult(
      theInputOfARealmOf(alignment, theOthers),
      { player: 0 },
      LONGBOWS().map((a) => ({ ...a, race: 'Human', unitName: a.type })),
      defending,
      0,
      'plain',
    );
  test('Hollowmere, Favour 3 (a site it hasn’t found counts nothing), attacking or defending: ×1.3; Brackmoor: ×1', () => {
    expect([estimate('Pagan', false), estimate('Pagan', true), estimate('Good', false)]).toEqual([1.3, 1.3, 1]);
  });
  test('a site it has explored into view and not discovered counts: Favour 4, ×1.4', () => {
    const inView = { owner: 0, features: [{ ritualSite: true, discovered: false, revealedByExploring: true }] };
    expect(estimate('Pagan', false, [inView])).toBe(1.4);
  });
});

describe("the realm's report", () => {
  test('counts a site discovered, and one explored into view, and not one explored short of it', () => {
    const itsFavour = (explored: number) => {
      const G = JSON.parse(THE_WORLD) as World;
      G.players.forEach((p, i) => {
        p.alignment = i === 0 ? 'Pagan' : 'Neutral';
      });
      const its = G.world.provinces.filter((p) => p.terrain !== 'sea' && p.owner === null).slice(0, 2);
      for (const p of G.world.provinces) {
        const q: ItsFeatures = p;
        q.features = (q.features ?? []).filter((f) => !f.ritualSite);
      }
      its.forEach((p, i) => {
        own(G, p, 0);
        const q: ItsFeatures = p;
        q.features = [aRitualSite(undefined, i === 0)];
        q.exploredBy = { '0': explored };
      });
      const { kingdom } = buildTurnReport(playerView(G as never, 0)) as {
        kingdom: { theFavourOfTheOldGods?: number };
      };
      return kingdom.theFavourOfTheOldGods;
    };
    expect([itsFavour(99), itsFavour(100)]).toEqual([1, 2]);
  });
});
