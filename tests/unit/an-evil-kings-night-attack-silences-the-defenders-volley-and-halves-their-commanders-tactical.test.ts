// An Evil king's Night Attack, in the battle it opens (B-09f item 6, R-314): the defenders loose no volley before the
// battle, and their commander counts his Tactical at half, rounded down; the king's own counts whole (the maintainer's
// correction of 12 December 2026). The order leaves its mark on the province it falls on (`_nightAttack`: the turn,
// the phase and the realm); a battle there in that phase, by that realm's host, is by night. The same battle in another
// phase, or with no mark, is by day: the volley flies and each commander counts his Tactical whole. Another host of
// the realm fights by night too (R-318), and a Curse on the night's commander weighs his halved Tactical (R-319).
// Staged on a world of three bot realms made by the engine from a fixed seed: realm 0's king (Tactical 4) attacks a
// field held by a guard (Tactical 4) with longbows, or by realm 1's king (Tactical 4) with longbows. Each side's
// Tactical is read from its strength ladder (the multiplier it gives its host), each volley from the battle's facts.
// Every die is a fixed stream's.
// Level 1 (unit): each battle called directly, no turn played. Not lower: the volley and the Tactical sit inside each
// battle's stages. Not higher: the ride-out, which needs a whole turn, is the scenario test's
// (an-evil-kings-night-attack-leaves-the-hosts-on-defend-at-home).
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { theBonusACommandersTacticalGivesHisHost } from '../../src/engine/battle/terrain-and-unit-strength.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import {
  aBattleAgainstTheProvince,
  aBattleBetweenHeroes,
  aFieldAndTheGroundBesideIt,
  aGuardMadeByTheTest,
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

const THE_PHASE = 1;
/** What Tactical 4, and 2, give a host on land. */
const TACTICAL_4 = theBonusACommandersTacticalGivesHisHost(4, true);
const TACTICAL_2 = theBonusACommandersTacticalGivesHisHost(2, true);

/** The battle staged: realm 0's king (Evil, Tactical 4, three companies of levies) attacks a field held by a guard
 *  (Tactical 4) with longbows, or by realm 1's king (Tactical 4) with longbows; the field bears the night's mark of
 *  `night` (none for none). Returns the multiplier each side's Tactical gives its host, as its ladder counts it, and
 *  whose volleys flew before the battle. */
function aBattle(o: {
  against: 'a guard' | 'a king';
  night: { ph: number; by: number } | null;
  notTheKing?: boolean;
  curse?: boolean;
}) {
  // with `curse`, our king (Necromancy 9) casts a Curse before the battle, and their commander has Druid 3 too (R-319)
  const theirSkills = o.curse ? { tactical: 4, druid: 3 } : { tactical: 4 };
  const G = JSON.parse(THE_WORLD) as World;
  G.players.forEach((p, i) => {
    p.alignment = i === 0 ? 'Evil' : 'Neutral';
  });
  G.relations = { '0-1': 'enemy' };
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, field, o.against === 'a king' ? 1 : null);
  const theKing = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const theirKing = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
  if (!theKing || !theirKing) throw new Error('the world has no king in realm 0 or realm 1');
  for (const c of [theKing, theirKing])
    Object.assign(c, { items: [], skills: { tactical: 4 }, alignment: 'Neutral', encounterPlan: MELEE_AND_NO_DUEL() });
  if (o.curse) {
    theKing.skills = { tactical: 4, necromancy: 9 };
    theKing.encounterPlan = { ...MELEE_AND_NO_DUEL(), tactics: ['CS:necromancy', 'ME', 'ME', 'ME', 'ME'] };
    theirKing.skills = theirSkills;
  }
  theKing.armies = companies('Shieldwall Levies', 3, 'Average');
  // R-318: a host of the realm that isn't the king's fights by night too
  if (o.notTheKing) theKing.isKing = false;
  attackFrom(G, theKing, from, field);
  if (o.night) field['_nightAttack'] = { turn: G.turn, ph: o.night.ph, by: o.night.by };
  const was = kcRng.use(kcRngStream(7));
  let narrative: readonly NarrativeLine[];
  try {
    if (o.against === 'a king') {
      theirKing.armies = companies('Yeoman Longbows', 3, 'Average');
      place(G, theirKing, field);
      narrative = aBattleBetweenHeroes(theTurnsContext(G, THE_PHASE), theKing, theirKing, field).narrative;
    } else {
      const theGuard = aGuardMadeByTheTest(G, field, companies('Yeoman Longbows', 3, 'Average'), {
        skills: theirSkills,
      });
      narrative = aBattleAgainstTheProvince(theTurnsContext(G, THE_PHASE), theKing, field, theGuard).narrative;
    }
  } finally {
    kcRng.use(was);
  }
  const facts = narrative.map(
    (l) =>
      l as {
        kind?: string;
        heroName?: string;
        theSidesTactical?: { mult?: number } | null;
        cursedSkill?: string;
      },
  );
  if (o.curse) return { cursed: facts.flatMap((f) => (f.cursedSkill === undefined ? [] : [f.cursedSkill])) };
  const [ours, theirs] = facts.filter((f) => f.kind === "the strength ladder's command");
  return {
    ours: ours?.theSidesTactical?.mult ?? 1,
    theirs: theirs?.theSidesTactical?.mult ?? 1,
    volleys: facts.flatMap((f) => {
      if (f.kind === "the defenders' archery volley begins") return ['the guard'];
      if (f.kind === "the hero's archery volley begins") return [f.heroName === theKing.name ? 'ours' : 'theirs'];
      return [];
    }),
  };
}

const BY_DAY = { ours: TACTICAL_4, theirs: TACTICAL_4 };
const BY_NIGHT = { ours: TACTICAL_4, theirs: TACTICAL_2, volleys: [] };

describe('against a guard', () => {
  test('by day: the guard looses his volley, and both commanders count Tactical 4', () => {
    expect(aBattle({ against: 'a guard', night: null })).toEqual({ ...BY_DAY, volleys: ['the guard'] });
  });
  test('by night: no volley, and the guard counts Tactical 2; the king counts his 4', () => {
    expect(aBattle({ against: 'a guard', night: { ph: THE_PHASE, by: 0 } })).toEqual(BY_NIGHT);
  });
  test("another host of the realm, not the king's, attacking there in that phase fights by night too (R-318)", () => {
    expect(aBattle({ against: 'a guard', night: { ph: THE_PHASE, by: 0 }, notTheKing: true })).toEqual(BY_NIGHT);
  });
  test('a mark of another phase, or of another realm, is no night for this battle', () => {
    expect(aBattle({ against: 'a guard', night: { ph: THE_PHASE - 1, by: 0 } })).toEqual({
      ...BY_DAY,
      volleys: ['the guard'],
    });
    expect(aBattle({ against: 'a guard', night: { ph: THE_PHASE, by: 2 } })).toEqual({
      ...BY_DAY,
      volleys: ['the guard'],
    });
  });
});

describe("against a realm's king", () => {
  test('by day: their king looses his volley, and both count Tactical 4', () => {
    expect(aBattle({ against: 'a king', night: null })).toEqual({ ...BY_DAY, volleys: ['theirs'] });
  });
  test('by night: no volley, and their king counts Tactical 2; ours counts his 4', () => {
    expect(aBattle({ against: 'a king', night: { ph: THE_PHASE, by: 0 } })).toEqual(BY_NIGHT);
  });
});

describe("a Curse picks the skill the night leaves highest (R-319): their commander's Tactical 4 and Druid 3", () => {
  test.for(['a guard', 'a king'] as const)(
    'against %s: by day the Curse withers Tactical, by night Druid',
    (against) => {
      expect([
        aBattle({ against, night: null, curse: true }),
        aBattle({ against, night: { ph: THE_PHASE, by: 0 }, curse: true }),
      ]).toEqual([{ cursed: ['tactical'] }, { cursed: ['druid'] }]);
    },
  );
});
