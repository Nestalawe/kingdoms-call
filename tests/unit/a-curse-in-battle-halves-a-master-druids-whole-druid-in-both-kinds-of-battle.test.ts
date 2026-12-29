// A Curse in battle halves a master Druid's whole Druid, in both kinds of battle (R-159): the battle's
// Druid check counts a commander's Druid as the Curse leaves it, his whole Druid halved, as his Druid mastery does;
// it doesn't first stop his Druid at 5. Sir Aldric (Druid 8, made up) leads Titan Warbeasts, which need Druid 5; the
// defenders' commander curses him in the battle: his Druid is 4, one level short, so his Titans fight at 80%, not 40%.
// With no Curse they fight at full strength. Each case is played in both kinds of battle on one staged field: realm 0's
// king (a Neutral realm's, so no waiver lifts the Titans' need) attacks a free plain, either its guards (combatVsNPC),
// led by realm 1's king made a warlord of no realm, or realm 1's king's own host (combatVsChar). Both commanders refuse
// any challenge, so no duel is fought; every d100 is fixed at 1 (stood in by vi.spyOn), so the Curse is cast, and the
// Curse finds his Druid, his best command skill (no Tactical, no Naval). The case reads the share of strength the
// battle's ladder records for his Titans' Druid shortfall, which depends on no other die. Every other die is a fixed
// stream's (kcRng.use), so the battle plays the same under any KC_SEED.
// Once the battle is over, nothing of a Curse, a Psychic Blast or a Telekinetic Storm is left on the commander it struck:
// a fight with a beast or a choice of commander later in the turn reads his own skills.
// Level 1 (unit): the battles called directly, no turn played. Not lower: the rule is the battle's (its Curse is cast
// in the battle's magic stage, then the ladder counts the check); the check's own figure is pinned lower, in
// tests/unit/the-commanders-items-no-matrix-game-carries-keep-their-values.test.ts. Not higher: a turn adds dice
// before the battle and nothing the rule reads.
import '../lib/the-whole-engine.ts';
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { KC_MAGIC_SCHOOLS } from '../../src/content/kingdoms-call-data.ts';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { createTurnContext } from '../../src/engine/turn/context.ts';
import { combatVsChar } from '../../src/engine/battle/battles-between-heroes.ts';
import { combatVsNPC } from '../../src/engine/battle/battles-against-province-defenders.ts';
import * as dice from '../../src/engine/dice-and-army-names.ts';
import type { ArmyInABattle } from '../../src/engine/army-tables.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';

// The GM's log echoes each line on the console: quiet while the battles write lines.
const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});
afterEach(() => {
  vi.restoreAllMocks();
});

interface Character {
  id: number | string;
  name: string;
  player: number | null;
  isKing?: boolean;
  alive: boolean;
  location: number;
  armies: ArmyInABattle[];
  skills?: Record<string, number>;
  items?: unknown[];
  alignment?: string;
  encounterPlan?: { tactics: string[]; duelStance: string };
  [key: string]: unknown;
}
interface Province {
  id: number;
  terrain: string;
  owner: number | null;
  characters: (number | string)[];
  neutralDefenders?: ArmyInABattle[];
  [key: string]: unknown;
}
interface World {
  turn: number;
  relations: Record<string, string>;
  players: { alignment?: string; [key: string]: unknown }[];
  characters: Character[];
  world: { provinces: Province[] };
}

// A world of two bot realms, made by the engine from a fixed seed, kept as JSON: each battle stages a fresh copy.
kcRng.seed(1);
const THE_WORLD = JSON.stringify(
  generateNewGame(
    generateBotSetups([], 2, 0).map((b) => ({
      ...b,
      gamePlayerId: 'gp' + String(b.id),
      name: b.kingdomName,
    })),
    { cols: 10, rows: 6 },
    999,
    { seaPct: 10 },
  ),
);

/** The marks a battle's spells leave on the commander they strike. */
const THE_SPELLS_MARKS = ['_curseHalveStat', '_druidNegated', '_tacticalMult', '_tacticalHalved'] as const;

/** The shares of strength the battle's ladder records for a Druid shortfall, one a unit it cuts; whether the spell
 *  struck him; and the marks of a battle's spells left on Sir Aldric once it is over. */
function theSharesTheDruidShortfallLeaves(
  battle: 'against the guards' | 'between two hosts',
  aCurse: boolean,
  { spell = 'Curse', tactical = 0 }: { spell?: string; tactical?: number } = {},
) {
  const G = JSON.parse(THE_WORLD) as World;
  const tc = createTurnContext(G, [], 3);
  tc._currentPhase = 1;
  tc._logCtx.phase = 1;
  G.relations['0-1'] = 'enemy';
  const [atk, def] = [0, 1].map((p) => G.characters.find((c) => c.alive && c.player === p && c.isKing));
  const realm = G.players[0];
  // a free plain, emptied: no one else stands there, and it holds nothing of its own
  const field = G.world.provinces.find((p) => p.terrain === 'plain' && p.owner === null);
  if (!atk || !def || !realm || !field) throw new Error('the world has no king in realm 0 or 1, or no free plain');
  Object.assign(field, { characters: [], features: [], garrisonArmies: [], npcArmies: 0 });
  const moveTo = (c: Character) => {
    const from = G.world.provinces[c.location];
    if (from) from.characters = from.characters.filter((id) => id !== c.id);
    c.location = field.id;
    field.characters.push(c.id);
  };
  // Sir Aldric: realm 0's king, of a Neutral realm and Neutral himself, Druid 8, no Tactical or Naval, no magic
  realm.alignment = 'Neutral';
  atk.alignment = 'Neutral';
  atk['_attackedFrom'] = atk.location;
  moveTo(atk);
  atk.armies = [{ type: 'Titan Warbeasts', quality: 'Average', race: '', unitName: 'the Grey Titans' }];
  atk.skills = {
    ...atk.skills,
    ...Object.fromEntries(KC_MAGIC_SCHOOLS.map((school) => [school, 0])),
    tactical,
    naval: 0,
    druid: 8,
  };
  atk.items = [];
  atk.encounterPlan = { tactics: ['ME', 'ME', 'ME', 'ME', 'ME'], duelStance: 'refuse' };
  // their commander: Druid 1 (his Men-at-Arms fight at full strength), and Necromancy 5 and the Curse in his plan, or
  // neither
  moveTo(def);
  def.skills = {
    ...def.skills,
    ...Object.fromEntries(KC_MAGIC_SCHOOLS.map((school) => [school, 0])),
    tactical: 0,
    naval: 0,
    druid: 1,
    necromancy: aCurse ? 5 : 0,
    psychic: aCurse ? 5 : 0,
  };
  def.items = [];
  def.encounterPlan = { tactics: [aCurse ? `CA:${spell}` : 'ME', 'ME', 'ME', 'ME', 'ME'], duelStance: 'refuse' };
  const theDefenders: ArmyInABattle[] = [
    { type: 'Men-at-Arms', quality: 'Average', race: 'Human', unitName: 'the Mill Watch' },
  ];

  // every d100 rolls a 1: the Curse is cast
  const theRolls = vi.spyOn(dice, 'd100').mockReturnValue(1);
  const was = kcRng.use(kcRngStream(7));
  let narrative: NarrativeLine[];
  try {
    if (battle === 'between two hosts') {
      def.armies = theDefenders;
      narrative = (
        combatVsChar(...([tc, atk, def, field] as unknown as Parameters<typeof combatVsChar>)) as {
          narrative: NarrativeLine[];
        }
      ).narrative;
    } else {
      field.neutralDefenders = theDefenders;
      Object.assign(def, { player: null, armies: [] });
      narrative = (
        combatVsNPC(...([tc, atk, field, def] as unknown as Parameters<typeof combatVsNPC>)) as {
          narrative: NarrativeLine[];
        }
      ).narrative;
    }
  } finally {
    kcRng.use(was);
    theRolls.mockRestore();
  }
  const theCurse = /"cursedSkill":"(\w+)"/.exec(JSON.stringify(narrative));
  return {
    theSkillTheCurseWithers: theCurse?.[1] ?? null,
    theShares: [
      ...JSON.stringify(narrative).matchAll(/"kind":"its commander's Druid falls short","multiplier":([\d.]+)/g),
    ].map((m) => Number(m[1])),
    theSpellStruck: narrative.some(
      (l) => typeof l === 'object' && /curse withers|psychic blast severs|telekinetic storm scatters/.test(l.kind),
    ),
    theMarksLeft: THE_SPELLS_MARKS.filter((m) => m in atk),
  };
}

describe.for(['against the guards', 'between two hosts'] as const)(
  "A Curse in battle halves a master Druid's whole Druid, %s",
  (battle) => {
    test('cursed, Sir Aldric (Druid 8) leads his Titan Warbeasts (Druid 5) at Druid 4: they fight at 80%, not 40%', () => {
      const shown = theSharesTheDruidShortfallLeaves(battle, true);
      expect(shown.theSkillTheCurseWithers).toBe('druid');
      expect(shown.theShares.length).toBeGreaterThan(0);
      for (const share of shown.theShares) expect(share).toBeCloseTo(0.8, 9);
    });
    // A battle's spells last for the battle: a fight or a choice of commander later in the turn reads none of them.
    test.each(['Curse', 'Psychic Blast', 'Telekinetic Storm'])(
      'once it is over, nothing of the %s that struck him is left on him',
      (spell) => {
        const shown = theSharesTheDruidShortfallLeaves(battle, true, { spell, tactical: 3 });
        expect({ struck: shown.theSpellStruck, left: shown.theMarksLeft }).toEqual({ struck: true, left: [] });
      },
    );
    test('with no Curse, his Titans fight at full strength', () => {
      const shown = theSharesTheDruidShortfallLeaves(battle, false);
      expect(shown.theSkillTheCurseWithers).toBeNull();
      expect(shown.theShares).toEqual([]);
    });
  },
);
