// A computer hero who knows a school only through an item plans its spells (KD-576). The Cast Spell order counts a
// school at the level the turn counts it (effStat: the trained level, his items and the auras beside him), and checks
// the trained level only for a mastery spell; so a hero with no training in White and a Holy Reliquary (+2) may cast
// Bless. The bots' spell plans ask the same level: the cast plan (botCastPlan), the mage's errands (botMageOrders),
// the Spring pass's Flood pins (botPins) and softeners, and the Resurrect march. Each case gives a hero who has no
// training in the school an item that lifts it, and one with neither, who plans nothing in it.
// Level 1 (unit): each plan called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the plans read a whole world, the realm's
// view of it and the hero's items.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botCastPlan } from '../../src/engine/bots/spellcraft.ts';
import { botMageOrders } from '../../src/engine/bots/specialists.ts';
import { botPins } from '../../src/engine/bots/phase-one.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import type { Character } from '../../src/schemas/saved-game-state.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** An item that lifts a school by two levels, as the content's Holy Reliquary and its kin do. */
const aThingOf = (school: string) => ({ name: `Charm of ${school}`, effect: { stat: school, bonus: 2 }, tier: 2 });

/** The world as the turn keeps it, then the saved game itself. */
function keptThen(b: ReturnType<typeof aBotBoard>) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  return G;
}

/** A hero as the saved game holds him. */
function asSaved(G: ReturnType<typeof keptThen>, id: number): Character {
  const c = G.characters.find((x) => x.id === id);
  if (!c) throw new Error('no hero ' + String(id));
  return c;
}

describe('a computer hero who knows a school only through an item plans its spells (KD-576)', () => {
  test('the cast plan: he blesses a province of his own with White from an item alone', () => {
    const blesses = (withTheThing: boolean) => {
      const b = aBotBoard(SEED);
      b.G.turn = 12;
      b.own(b.X, 0);
      b.X.tax = 9;
      const priest = b.hero({ player: 0, at: b.X, skills: { melee: 1 } });
      if (withTheThing) Object.assign(priest, { items: [aThingOf('white')] });
      const G = keptThen(b);
      const plan = botCastPlan(
        theInputAComputerRealmPlansFrom(G, 0),
        asSaved(G, priest.id),
        G.world.provinces[b.X.id],
        {
          max: 4,
        },
      );
      return plan.some((o) => o.desc.startsWith('Cast Bless Province'));
    };
    expect(blesses(true), 'with the item').toBe(true);
    expect(blesses(false), 'without it').toBe(false);
  });

  test("the mage's errands: he walks to bless a rich province of his own with White from an item alone", () => {
    const walks = (withTheThing: boolean) => {
      const b = aBotBoard(SEED);
      b.G.turn = 12;
      b.G.world.provinces.forEach((p) => {
        p.tax = 0;
      });
      const rich = b.must(b.ring2[0], 'a province two away');
      rich.tax = 1000;
      b.own(rich, 0);
      const him = b.hero({ player: 0, at: b.X, skills: { march: 1, elemental: 1 } });
      if (withTheThing) Object.assign(him, { items: [aThingOf('white')] });
      const G = keptThen(b);
      const orders = botMageOrders(theInputAComputerRealmPlansFrom(G, 0), asSaved(G, him.id), []) ?? [];
      return orders.some((o) => o?.desc === 'To bless ' + rich.name);
    };
    expect(walks(true), 'with the item').toBe(true);
    expect(walks(false), 'without it').toBe(false);
  });

  test("the Spring pass's Flood pins: a hero with Elemental from an item alone pins a rival host on the border", () => {
    const pins = (withTheThing: boolean) => {
      const b = aBotBoard(SEED);
      b.G.turn = 12;
      b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
      b.own(b.X, 0);
      b.must(b.G.players[0], 'realm 0')['_encountered'] = [1];
      const target = b.must(b.ring1[1], 'a province beside the middle');
      const caster = b.hero({ player: 0, at: b.X, skills: { melee: 1 } });
      if (withTheThing) Object.assign(caster, { items: [aThingOf('elemental')] });
      b.hero({ player: 0, at: target }); // an unarmed hero of its own there: the rival host is in sight
      b.hero({ player: 1, at: target, troops: 3 });
      const G = keptThen(b);
      return botPins(theInputAComputerRealmPlansFrom(G, 0)).get(target.id) === caster.id;
    };
    expect(pins(true), 'with the item').toBe(true);
    expect(pins(false), 'without it').toBe(false);
  });
});
