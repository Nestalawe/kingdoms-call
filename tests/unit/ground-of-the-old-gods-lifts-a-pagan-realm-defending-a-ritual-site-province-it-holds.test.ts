// Ground of the Old Gods (R-374). Defending a province it holds that holds a ritual site, a Pagan
// realm's companies fight at ×1.5 or at their Favour's factor (R-373), whichever is higher, in place of Favour there;
// every other factor still multiplies. Attacking it, or defending land with no ritual site, Favour alone. The bots'
// estimate weighs it too (botFervourMult, handed the province the force defends).
// Staged on a world of three bot realms made by the engine from a fixed seed, every ritual site cleared first: realm
// 0's hero attacks a plains field held by realm 1, defended by realm 1's king or by its garrison alone; the field holds
// a ritual site or not; the Pagan side's realm is handed more ritual-site provinces away from the field. Each side's
// factor of the old gods is the product of its strength ladder's Favour and Ground modifiers. Every die is a fixed
// stream's.
// Level 1 (unit): each battle called directly, no turn played; the bots' estimate on a made-up input. Not lower: the
// factor sits inside each battle's stages, which read the world's provinces and both sides' realms. Not higher: a whole
// turn adds nothing the rule reads.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { botFervourMult } from '../../src/engine/bots/intel.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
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
}

const LONGBOWS = () => companies('Yeoman Longbows', 3, 'Average');
/** A ritual site, woken for the realm `sacredTo` names (none: not woken). */
const aRitualSite = (sacredTo?: number) => ({
  name: 'Circle of the Old Gods',
  ritualSite: true,
  monster: null,
  discovered: true,
  discoveredBy: [0, 1],
  cleared: false,
  treasure: 0,
  ...(sacredTo === undefined ? {} : { sacredTo }),
});

/** The factor of the old gods (Favour's and Ground's together) a side's force-wide modifiers hold. */
const theOldGodsFactor = (mods: readonly { reason: string; m: number }[]) =>
  mods
    .filter((x) => x.reason === 'favour-of-the-old-gods' || x.reason === 'ground-of-the-old-gods')
    .reduce((m, x) => m * x.m, 1);

/** The battle staged: realm 0's hero, with three companies, attacks a plains field held by realm 1 and defended by
 *  realm 1's king (`a host`) or by its garrison alone. The field holds a ritual site (`theField`: 'no site', 'a site',
 *  or 'a woken site', sacred to its holder) or not. The realm `pagan` names holds `sites` more ritual-site provinces
 *  away from the field, the first `woken` of them woken and sacred to it. Returns each side's factor of the old gods
 *  (1 for none), and the lines that name Ground of the Old Gods. */
function aBattle(o: {
  creeds: [string, string];
  defendedBy: 'a host' | 'a garrison';
  theField: 'no site' | 'a site' | 'a woken site';
  pagan: number;
  sites: number;
  woken: number;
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
  own(G, field, 1);
  field.terrain = 'plain';
  if (o.theField !== 'no site') {
    const q: ItsFeatures = field;
    q.features = [aRitualSite(o.theField === 'a woken site' ? 1 : undefined)];
  }
  const capitals = new Set(G.players.map((p) => p['homeProvinceId']));
  const theSites = G.world.provinces
    .filter((p) => p.terrain !== 'sea' && p.id !== field.id && p.id !== from.id && !capitals.has(p.id))
    .slice(0, o.sites);
  if (theSites.length < o.sites) throw new Error('could not stage: too few land provinces for the ritual sites');
  theSites.forEach((p, i) => {
    own(G, p, o.pagan);
    const q: ItsFeatures = p;
    q.features = [aRitualSite(i < o.woken ? o.pagan : undefined)];
  });
  const hero = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const king = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
  if (!hero || !king) throw new Error('the world has no king in realm 0 or realm 1');
  for (const c of [hero, king])
    Object.assign(c, { items: [], skills: {}, alignment: 'Neutral', encounterPlan: MELEE_AND_NO_DUEL() });
  hero.armies = LONGBOWS();
  attackFrom(G, hero, from, field);
  const was = kcRng.use(kcRngStream(7));
  let narrative: readonly NarrativeLine[];
  try {
    if (o.defendedBy === 'a host') {
      king.armies = LONGBOWS();
      place(G, king, field);
      narrative = aBattleBetweenHeroes(theTurnsContext(G, 1), hero, king, field).narrative;
    } else {
      field.garrisonArmies = LONGBOWS();
      field.neutralDefenders = field.garrisonArmies;
      narrative = aBattleAgainstTheProvince(theTurnsContext(G, 1), hero, field, null).narrative;
    }
  } finally {
    kcRng.use(was);
  }
  const sides = narrative.flatMap((line) => {
    const fact = line as { kind?: string; theForceWideModifiers?: readonly { reason: string; m: number }[] };
    if (fact.kind === 'the strength ladder has no force-wide modifiers') return [1];
    return fact.kind === "the strength ladder's force-wide modifiers"
      ? [theOldGodsFactor(fact.theForceWideModifiers ?? [])]
      : [];
  });
  return {
    attacker: sides[0],
    defender: sides[1],
    lines: narrative.flatMap((l) => {
      const kind = (l as { kind?: string }).kind ?? '';
      return kind.includes('ground of the old gods') ? [kind] : [];
    }),
  };
}

describe('Hollowmere defends a ritual-site province it holds (R-374)', () => {
  test('its garrison, Favour 2 (×1.2): ×1.5, with its line', () => {
    expect(
      aBattle({
        creeds: ['Neutral', 'Pagan'],
        defendedBy: 'a garrison',
        theField: 'a site',
        pagan: 1,
        sites: 1,
        woken: 0,
      }),
    ).toEqual({ attacker: 1, defender: 1.5, lines: ["a realm's garrison fights on the ground of the old gods"] });
  });
  test("its king's host, Favour 2 (×1.2): ×1.5, with its line", () => {
    expect(
      aBattle({ creeds: ['Neutral', 'Pagan'], defendedBy: 'a host', theField: 'a site', pagan: 1, sites: 1, woken: 0 }),
    ).toEqual({ attacker: 1, defender: 1.5, lines: ["a side's host fights on the ground of the old gods"] });
  });
  test('its garrison, Favour 7 (×1.7), the field woken for it: ×1.7, the higher, not both', () => {
    expect(
      aBattle({
        creeds: ['Neutral', 'Pagan'],
        defendedBy: 'a garrison',
        theField: 'a woken site',
        pagan: 1,
        sites: 3,
        woken: 2,
      }).defender,
    ).toBe(1.7);
  });
});

describe('elsewhere, Favour alone', () => {
  test('Hollowmere defends land with no ritual site, Favour 2: ×1.2, and no line of the ground', () => {
    expect(
      aBattle({
        creeds: ['Neutral', 'Pagan'],
        defendedBy: 'a garrison',
        theField: 'no site',
        pagan: 1,
        sites: 2,
        woken: 0,
      }),
    ).toEqual({ attacker: 1, defender: 1.2, lines: [] });
  });
  test("Hollowmere attacks Brackmoor's ritual-site province, Favour 2: ×1.2", () => {
    expect(
      aBattle({
        creeds: ['Pagan', 'Good'],
        defendedBy: 'a garrison',
        theField: 'a site',
        pagan: 0,
        sites: 2,
        woken: 0,
      }),
    ).toEqual({ attacker: 1.2, defender: 1, lines: [] });
  });
  test('Brackmoor defends its ritual-site province: ×1', () => {
    expect(
      aBattle({
        creeds: ['Neutral', 'Good'],
        defendedBy: 'a garrison',
        theField: 'a site',
        pagan: 1,
        sites: 1,
        woken: 0,
      }).defender,
    ).toBe(1);
  });
});

describe("the bots' estimate", () => {
  /** A computer realm's input as botFervourMult reads it: its own seat's creed, and its view's provinces: province 0
   *  holds a ritual site, found (Favour 1) unless `found` is false (Favour 0), province 1 none, both its own. */
  const theInputOfARealmOf = (alignment: string, found = true) =>
    ({
      seat: 0,
      realm: () => ({ alignment }),
      view: () => ({
        realms: [],
        provinces: [
          { id: 0, owner: 0, features: [{ ritualSite: true, discovered: found }] },
          { id: 1, owner: 0, features: [] },
        ],
      }),
    }) as unknown as Parameters<typeof botFervourMult>[0];
  const estimate = (alignment: string, defending: boolean, theProvince: number, found = true) =>
    botFervourMult(
      theInputOfARealmOf(alignment, found),
      { player: 0 },
      LONGBOWS().map((a) => ({ ...a, race: 'Human', unitName: a.type })),
      defending,
      0,
      'plain',
      theProvince,
    );
  test('Hollowmere, Favour 1: ×1.5 defending its ritual-site province, ×1.1 elsewhere or attacking', () => {
    expect([estimate('Pagan', true, 0), estimate('Pagan', true, 1), estimate('Pagan', false, 0)]).toEqual([
      1.5, 1.1, 1.1,
    ]);
  });
  test('its site not yet found (Favour 0): ×1 defending its ritual-site province, as attacking: an unfound site gives nothing (R-532)', () => {
    expect([estimate('Pagan', true, 0, false), estimate('Pagan', false, 0, false)]).toEqual([1, 1]);
  });
});
