// A computer hero who knows a school only through an item plans its spells. The Cast Spell order counts a
// school at the level the turn counts it (effStat: the trained level, his items and the auras beside him), and checks
// the trained level only for a mastery spell; so a hero with no training in White and a Holy Reliquary (+2) may cast
// Bless. The bots' spell plans ask the same level: the cast plan (botCastPlan), the mage's errands (botMageOrders),
// the Spring pass's Flood pins (botPins) and softeners, and the Resurrect march. Each case gives a hero who has no
// training in the school an item that lifts it, and one with neither, who plans nothing in it. The same level is asked by
// the choice of a hero to conjure a host behind the enemy's line (botInfiltrateSchool) and of who raises the dead of an
// Undead realm (theNecromancersRaiseTheDead); and none of them counts an item his earlier order hands to a comrade.
// Level 1 (unit): each plan called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the plans read a whole world, the realm's
// view of it and the hero's items.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botCastPlan } from '../../src/engine/bots/spellcraft.ts';
import { botMageOrders } from '../../src/engine/bots/specialists.ts';
import { botInfiltrateSchool } from '../../src/engine/bots/missions.ts';
import { botLedger } from '../../src/engine/bots/strategy.ts';
import { theNecromancersRaiseTheDead } from '../../src/engine/bots/the-dead-the-necromancers-of-an-undead-realm-raise-in-their-spare-phases.ts';
import {
  aRealmOf,
  inWords,
  theOrders,
  type Orders,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';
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

/** The order that hands his items to a comrade. */
const HE_GIVES_HIS_ITEMS_AWAY = { action: 'give_item', target: '1', extra: '', desc: 'Give' };

describe('a computer hero who knows a school only through an item plans its spells', () => {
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

  test('the cast plan: no Bless once his first order hands the item that gives him White to a comrade', () => {
    const blesses = (trained: number, theOrdersBefore: readonly { action: string }[]) => {
      const b = aBotBoard(SEED);
      b.G.turn = 12;
      b.own(b.X, 0);
      b.X.tax = 9;
      const priest = b.hero({ player: 0, at: b.X, skills: { white: trained } });
      Object.assign(priest, { items: [aThingOf('white')] });
      const G = keptThen(b);
      const input = theInputAComputerRealmPlansFrom(G, 0);
      const plan = botCastPlan(input, asSaved(G, priest.id), G.world.provinces[b.X.id], { max: 4, theOrdersBefore });
      return plan.filter((o) => o.desc.startsWith('Cast Bless Province')).length;
    };
    expect({
      hisItemStays: blesses(0, [{ action: 'recruit' }]),
      hisItemGoes: blesses(0, [HE_GIVES_HIS_ITEMS_AWAY]),
      hisItemGoesButHeIsTrained: blesses(1, [HE_GIVES_HIS_ITEMS_AWAY]),
    }).toEqual({ hisItemStays: 1, hisItemGoes: 0, hisItemGoesButHeIsTrained: 1 });
  });

  test("who conjures a host behind the enemy's line: one whose staff alone gives him the school, while he has it", () => {
    const theSchoolOf = (item: object | null, trained = {}, theOrdersBefore: readonly { action: string }[] = []) => {
      const b = aBotBoard(SEED);
      const him = b.hero({ player: 0, at: b.X, skills: { melee: 1, ...trained } });
      const bearer = b.hero({ player: 0, at: b.X });
      Object.assign(him, { items: item ? [item] : [] });
      // a comrade beside him whose crown lifts every skill of all with him: he would leave it behind
      Object.assign(bearer, { items: [{ name: 'A Crown', effect: { stat: 'aura', bonus: 1 }, tier: 4 }] });
      const G = keptThen(b);
      return botInfiltrateSchool(theInputAComputerRealmPlansFrom(G, 0), asSaved(G, him.id), theOrdersBefore);
    };
    expect({
      withAStaff: theSchoolOf(aThingOf('necromancy')),
      withNone: theSchoolOf(null),
      hisStaffGoes: theSchoolOf(aThingOf('necromancy'), {}, [HE_GIVES_HIS_ITEMS_AWAY]),
      hisStaffOutweighsHisTraining: theSchoolOf(aThingOf('necromancy'), { elemental: 1 }),
      hisStaffGoesAndHisTrainingStays: theSchoolOf(aThingOf('necromancy'), { elemental: 1 }, [HE_GIVES_HIS_ITEMS_AWAY]),
    }).toEqual({
      withAStaff: 'necromancy',
      withNone: null,
      hisStaffGoes: null,
      hisStaffOutweighsHisTraining: 'necromancy',
      hisStaffGoesAndHisTrainingStays: 'elemental',
    });
  });

  test('who raises the dead of an Undead realm: one whose staff alone gives him Necromancy, while he has it', () => {
    const casts = (item: object | null, itsFirstOrder: Orders[number] = null) => {
      const s = aRealmOf('Undead');
      s.b.G.world.provinces.forEach((p) => Object.assign(p, { features: [], battleGraves: [] }));
      const at = s.ring(0);
      const him = s.b.hero({ player: 0, at, troops: 3, skills: { tactical: 1 } });
      Object.assign(him, { items: item ? [item] : [] });
      Object.assign(s.b.must(s.b.G.players[0], 'realm 0'), { _graveIntel: { [at.id]: { turn: 11 } } });
      const orders = theOrders(
        s,
        [
          (input) => {
            theNecromancersRaiseTheDead(input, botLedger(input));
          },
        ],
        { [him.id]: [itsFirstOrder, null, null, null, null] },
      );
      return inWords(orders(him)).filter((o) => o === 'cast_spell Skeletal Armies').length;
    };
    expect({
      withAStaff: casts(aThingOf('necromancy')) > 0,
      withNone: casts(null),
      hisStaffGoes: casts(aThingOf('necromancy'), HE_GIVES_HIS_ITEMS_AWAY),
    }).toEqual({ withAStaff: true, withNone: 0, hisStaffGoes: 0 });
  });
});
