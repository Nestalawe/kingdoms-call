// A comrade's Crown of Command lifts every skill of the heroes of his realm who stand with him, and of nobody else. So a
// computer hero who walks to another province before he casts plans at his own level (his training and his items), not at
// the level the crown gives him where he stands now: he walks nowhere for a school only the crown gives him, and plans no
// cast there beyond his own limit. Where he casts beside the crown, it counts.
// Level 1 (unit): each plan called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the plans read a whole world, the realm's
// view of it and the auras about the hero.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import {
  aCompany,
  aRealmOf,
  inWords,
  theOrders,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';
import { botResurrectErrands } from '../../src/engine/bots/movement.ts';
import { botCastPlan } from '../../src/engine/bots/spellcraft.ts';
import { botMageOrders } from '../../src/engine/bots/specialists.ts';
import { botLedger } from '../../src/engine/bots/strategy.ts';
import { theNecromancersRaiseTheDead } from '../../src/engine/bots/the-dead-the-necromancers-of-an-undead-realm-raise-in-their-spare-phases.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const THE_CROWN = { name: 'Crown of Command', effect: { stat: 'aura', bonus: 1 }, tier: 3, equipped: true };

type ABoard = ReturnType<typeof aBotBoard>;

/** A hero of realm 1, far from the case, who holds the highest school in the world: the Warlock's extra cast is his. */
const theWarlockIsAnothers = (b: ABoard) => {
  const far = b.must(
    b.G.world.provinces.find((p) => p.row === 0 && p.col === 0),
    'a province four rows off',
  );
  b.hero({ player: 1, at: far, skills: { illusory: 9 } });
};

/** Realm 0's hero with the skills given, beside his king, who wears the crown or doesn't, on land where nothing else is
 *  worth a cast; `stage` lays out what the case is about. */
function aHeroBesideHisKing(skills: Record<string, number>, crowned: boolean, stage: (b: ABoard) => void) {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.world.provinces.forEach((p) => {
    p.tax = 0;
  });
  const king = b.hero({ player: 0, at: b.X, king: true });
  if (crowned) Object.assign(king, { items: [THE_CROWN] });
  const him = b.hero({ player: 0, at: b.X, skills: { melee: 1, ...skills } });
  theWarlockIsAnothers(b);
  stage(b);
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  const input = theInputAComputerRealmPlansFrom(G, 0);
  const c = b.must(
    input.heroes().find((x) => x.id === him.id),
    'the hero as his realm reads him',
  );
  return { b, G, input, c };
}
const castsOf = (orders: readonly ({ readonly target?: unknown } | null | undefined)[] | null, spell: string) =>
  (orders ?? []).filter((o) => o?.target === spell).length;

describe("a computer hero beside his crowned king, by the crown's aura", () => {
  test('the cast plan: White from the crown alone blesses where he stands, not in the province he walks to', () => {
    const blesses = (white: number, away: boolean) => {
      const { b, G, input, c } = aHeroBesideHisKing({ white }, true, (board) => {
        [board.X, ...board.ring1].forEach((p) => {
          board.own(p, 0);
          p.tax = 9;
        });
      });
      const where = away ? b.must(b.ring1[0], 'a neighbour') : b.X;
      return castsOf(botCastPlan(input, c, G.world.provinces[where.id], { max: 4 }), 'Bless Province');
    };
    expect({
      besideTheCrown: blesses(0, false),
      away: blesses(0, true),
      awayButTrained: blesses(1, true),
    }).toEqual({ besideTheCrown: 1, away: 0, awayButTrained: 1 });
  });

  test("the mage's errands: he walks to bless a rich province only with White of his own", () => {
    const walks = (white: number) => {
      const { b, input, c } = aHeroBesideHisKing({ white, elemental: 1 }, true, (board) => {
        const rich = board.must(board.ring2[0], 'a province two away');
        board.own(rich, 0);
        rich.tax = 1000;
      });
      const rich = b.must(b.ring2[0], 'a province two away');
      return (botMageOrders(input, c, []) ?? []).some((o) => o?.desc === 'To bless ' + rich.name);
    };
    expect({ byTheCrownAlone: walks(0), trained: walks(1) }).toEqual({ byTheCrownAlone: false, trained: true });
  });

  test("the mage's errands: he goes to charm a wanderer only with Psychic of his own, but charms one beside him", () => {
    const charms = (psychic: number, away: boolean) => {
      const { input, c } = aHeroBesideHisKing({ psychic, elemental: 1 }, true, (board) => {
        const there = away ? board.must(board.ring1[0], 'a neighbour') : board.X;
        board.own(board.X, 0);
        board.own(there, 0);
        board.hero({ player: null, at: there });
      });
      return castsOf(botMageOrders(input, c, []), 'Charm');
    };
    expect({
      besideHim: charms(0, false),
      away: charms(0, true),
      awayButTrained: charms(1, true),
    }).toEqual({ besideHim: 1, away: 0, awayButTrained: 1 });
  });

  test("the mage's errands: at the battlefield dead he casts as often as his own Necromancy allows", () => {
    const raises = (necromancy: number) => {
      const { input, c } = aHeroBesideHisKing({ necromancy, elemental: 1 }, true, (board) => {
        const there = board.must(board.ring2[0], 'a province two away');
        board.own(there, 0);
        // a realm of no creed's: an Undead realm's later pass gives its casts (the last case below)
        Object.assign(board.must(board.G.players[0], 'realm 0'), {
          alignment: 'Neutral',
          _graveIntel: { [there.id]: { turn: 11 } },
        });
      });
      return castsOf(botMageOrders(input, c, []), 'Skeletal Armies');
    };
    expect({ byTheCrownAlone: raises(0), atLevelTwo: raises(2), atLevelThree: raises(3) }).toEqual({
      byTheCrownAlone: 0,
      atLevelTwo: 1,
      atLevelThree: 2,
    });
  });

  test('the march to raise the fallen: as many casts there as his own White allows, the crown only beside it', () => {
    const raises = (white: number, away: boolean) => {
      const { G, input, c } = aHeroBesideHisKing({ white }, true, (board) => {
        const there = away ? board.must(board.ring1[0], 'a neighbour') : board.X;
        board.own(board.X, 0);
        board.own(there, 0);
        const fallen = { id: 77, name: 'Bram', player: 0, location: there.id, skills: { melee: 2 }, alignment: 'Good' };
        Object.assign(board.G, { heroGraveyard: [fallen] });
        Object.assign(board.must(board.G.players[0], 'realm 0'), { alignment: 'Good', knownDeadHeroIds: [77] });
      });
      botResurrectErrands(input, [c], { leaders: [], defenders: [], primaryId: null, reach: 0, want: 0 }, new Set());
      return castsOf(G.turnOrders[c.id] ?? [], 'Resurrect');
    };
    expect({
      besideTheCrown: raises(2, false),
      away: raises(2, true),
      awayByTheCrownAlone: raises(0, true),
      awayAtLevelThree: raises(3, true),
    }).toEqual({ besideTheCrown: 2, away: 1, awayByTheCrownAlone: 0, awayAtLevelThree: 2 });
  });

  test('the march to raid: he walks into enemy land only with magic of his own, but casts by the crown where he stands', () => {
    const raids = (elemental: number, theyStandThere: boolean) => {
      const b = aBotBoard(SEED);
      b.G.turn = 12;
      theWarlockIsAnothers(b);
      const theirs = b.must(b.ring1[0], 'the enemy land beside it');
      [b.X, ...b.ring1.slice(1)].forEach((p) => {
        b.own(p, 0);
        p.garrisonArmies = [aCompany('Garrison')];
      });
      // the land beyond is a realm's at peace with his, so the enemy land is all there is to raid
      b.G.world.provinces
        .filter((p) => p.owner == null)
        .forEach((p) => {
          b.own(p, 2);
        });
      b.own(theirs, 1);
      Object.assign(theirs, { tax: 9, visitedBy: [0], exploredBy: { 0: 100 } });
      theirs.garrisonArmies = Array.from({ length: 9 }, () => aCompany('Men-at-Arms', 'Human', { quality: 'Elite' }));
      Object.assign(b.must(b.G.players[0], 'realm 0'), { homeProvinceId: b.X.id, gold: 0, alignment: 'Good' });
      const at = theyStandThere ? theirs : b.X;
      const king = b.hero({ player: 0, at, king: true });
      Object.assign(king, { items: [THE_CROWN] });
      const court = Array.from({ length: 6 }, () => b.hero({ player: 0, at, skills: {} }));
      const him = b.must(court[5], 'the raider');
      if (elemental) him.skills = { elemental };
      const orders = theOrders({ b }, ['march'])(him);
      return {
        walks: orders.some((o) => String(o?.desc).startsWith('Raid ')),
        casts: orders.some((o) => o?.action === 'cast_spell'),
      };
    };
    expect({
      byTheCrownAlone: raids(0, false).walks,
      trained: raids(2, false).walks,
      whereTheyStand: raids(0, true).casts,
    }).toEqual({ byTheCrownAlone: false, trained: true, whereTheyStand: true });
  });

  // the creed gives each of them a level of Necromancy more, wherever he goes
  test('an Undead realm’s necromancer who walks to the dead casts there as often as his own Necromancy allows', () => {
    const casts = (necromancy: number, away: boolean) => {
      const s = aRealmOf('Undead', 500);
      s.b.G.world.provinces.forEach((p) => Object.assign(p, { features: [], battleGraves: [] }));
      theWarlockIsAnothers(s.b);
      const at = s.b.X;
      const king = s.b.hero({ player: 0, at, king: true, troops: 3 });
      Object.assign(king, { items: [THE_CROWN] });
      const him = s.b.hero({ player: 0, at, skills: { necromancy } });
      const dead = away ? s.ring(0) : at;
      Object.assign(s.b.must(s.b.G.players[0], 'realm 0'), {
        _graveIntel: { [dead.id]: { turn: 11, detail: [{ type: 'Men-at-Arms', n: 9 }] } },
      });
      const orders = theOrders(
        s,
        [
          (input) => {
            theNecromancersRaiseTheDead(input, botLedger(input));
          },
        ],
        { [him.id]: [null, null, null, null, null] },
      );
      return inWords(orders(him)).filter((o) => o === 'cast_spell Skeletal Armies').length;
    };
    expect({ besideTheCrown: casts(1, false), away: casts(1, true), awayAtLevelTwo: casts(2, true) }).toEqual({
      besideTheCrown: 2,
      away: 1,
      awayAtLevelTwo: 2,
    });
  });
});
