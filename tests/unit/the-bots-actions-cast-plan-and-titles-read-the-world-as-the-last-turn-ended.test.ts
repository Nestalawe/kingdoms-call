// A computer realm's free-phase actions read the ground and the standings from its view of the world as the last turn
// ended (B-17bm, R-043): whether a hero standing still explores the province under him (runBotActions: its own or
// nobody's, and not yet wholly explored), which of its own provinces a mage blesses or hides under false land
// (botCastPlan), the rival's province beside him an elementalist shakes, by the holder and wealth its map shows
// (B-17cb), and the titles it chases from the standings the Titles card shows (botTargetTitles). Each case keeps
// the world as the turn does, then changes the world as it stands, and asks: an answer that follows the change is a
// read still on the saved game.
// Level 1 (unit): each helper called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the helpers read a whole world and the
// realm's view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botCastPlan, botTargetTitles, runBotActions } from '../../src/engine/bots/spellcraft.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';

import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Realm 0 (a computer realm) holds the middle province and its first ring, its king in the ring; it has met realms 1
 *  and 2, whose kings stand in the second ring. */
function stage() {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = {};
  [b.X, ...b.ring1].forEach((p) => {
    b.own(p, 0);
    p.tax = 1;
  });
  b.X.tax = 9;
  b.hero({ player: 0, at: b.must(b.ring1[0], 'a province'), king: true });
  [1, 2].forEach((pi, k) => b.hero({ player: pi, at: b.must(b.ring2[k], 'a province'), king: true }));
  const realm = (pi: number) => b.must(b.G.players[pi], 'realm ' + String(pi));
  realm(0)['_encountered'] = [1, 2];
  return b;
}

/** The world as the turn keeps it, then the saved game itself. */
function keptThen(b: ReturnType<typeof aBotBoard>) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  return G;
}

/** Every province of realm 0's lost to nobody, after the last turn ended. */
function itLosesItsLand(b: ReturnType<typeof aBotBoard>, G: ReturnType<typeof keptThen>) {
  G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
}

/** Whether a hero's orders this turn explore. */
function explores(G: ReturnType<typeof keptThen>, id: number) {
  return (G.turnOrders[String(id)] ?? []).some(
    (o: unknown) => typeof o === 'object' && o !== null && 'action' in o && o.action === 'explore',
  );
}

/** A hero as the saved game holds him. */
function asSaved(G: ReturnType<typeof keptThen>, id: number) {
  const c = G.characters.find((x) => x.id === id);
  if (!c) throw new Error('no hero ' + String(id));
  return c;
}

describe("a computer realm's actions, cast plan and titles read the world as the last turn ended", () => {
  test('a hero standing still explores the province under him while its view shows it as its own', () => {
    const b = stage();
    const hero = b.hero({ player: 0, at: b.X });
    const G = keptThen(b);
    // after the last turn ended: the province under him taken by realm 1
    b.own(b.must(G.world.provinces[b.X.id], 'the middle province'), 1);
    runBotActions(theInputsOfTheComputerRealms(G, new Set([0])));
    expect(explores(G, hero.id)).toBe(true);
  });

  test('a hero standing still explores the province under him while its view shows it not yet wholly explored', () => {
    const b = stage();
    const hero = b.hero({ player: 0, at: b.X });
    const G = keptThen(b);
    // after the last turn ended: the province under him wholly explored
    const X = b.must(G.world.provinces[b.X.id], 'the middle province');
    X.exploredBy = { ...X.exploredBy, 0: 100 };
    runBotActions(theInputsOfTheComputerRealms(G, new Set([0])));
    expect(explores(G, hero.id)).toBe(true);
  });

  test('a priest blesses the richest province its view shows as its own', () => {
    const b = stage();
    const priest = b.hero({ player: 0, at: b.X, skills: { white: 1 } });
    const G = keptThen(b);
    itLosesItsLand(b, G);
    const plan = botCastPlan(theInputAComputerRealmPlansFrom(G, 0), asSaved(G, priest.id), G.world.provinces[b.X.id], {
      max: 4,
    });
    expect(plan.map((o) => o.extra)).toContain(String(b.X.id));
  });

  test('an illusionist told a host draws near hides the ground under him while its view shows it as its own', () => {
    const b = stage();
    const mage = b.hero({ player: 0, at: b.X, skills: { illusory: 1 } });
    const G = keptThen(b);
    itLosesItsLand(b, G);
    const plan = botCastPlan(theInputAComputerRealmPlansFrom(G, 0), asSaved(G, mage.id), G.world.provinces[b.X.id], {
      max: 4,
      threat: true,
    });
    expect(plan.map((o) => o.extra)).toContain(String(b.X.id));
  });

  test('an illusionist hides a province of its own that a rival host at war stands beside', () => {
    const b = stage();
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    // the rival host inside its land, where it sees it
    b.hero({ player: 1, at: b.must(b.ring1[1], 'a province'), troops: 8 });
    const mage = b.hero({ player: 0, at: b.X, skills: { illusory: 1 } });
    const G = keptThen(b);
    const plan = botCastPlan(theInputAComputerRealmPlansFrom(G, 0), asSaved(G, mage.id), G.world.provinces[b.X.id], {
      max: 4,
    });
    expect(plan.some((o) => o.desc.startsWith('Cast Illusory Terrain on '))).toBe(true);
  });

  test('the titles it chases come from the standings its view shows', () => {
    const chased = (raise: boolean) => {
      const b = stage();
      Object.assign(b.hero({ player: 0, at: b.X }), { tm: { monster: 4 } });
      const rival = b.hero({ player: 1, at: b.must(b.ring2[2], 'a province') });
      Object.assign(rival, { tm: { monster: 5 } });
      const G = keptThen(b);
      // after the last turn ended: the rival's hero far ahead in beasts slain
      if (raise)
        Object.assign(
          b.must(
            G.characters.find((c) => c.id === rival.id),
            'the rival hero',
          ),
          { tm: { monster: 50 } },
        );
      return botTargetTitles(theInputAComputerRealmPlansFrom(G, 0));
    };
    const before = chased(false);
    // Monster-Bane, which only the standings give (training never chases a title of beasts' deeds)
    expect(before).toContain('monster');
    expect(chased(true)).toEqual(before);
  });

  test('the standings stay hidden while its view shows them hidden', () => {
    const chased = (over: boolean) => {
      const b = stage();
      b.G.turn = 2;
      b.hero({ player: 0, at: b.X, skills: { melee: 5, tactical: 5, archery: 5, march: 5 } });
      b.hero({
        player: 1,
        at: b.must(b.ring2[2], 'a province'),
        skills: { melee: 6, tactical: 6, archery: 6, march: 6 },
      });
      const G = keptThen(b);
      // after the last turn ended: the game over, which makes the standings public
      if (over) G.gameOver = { winner: null, turn: 2, standings: [], _announced: false };
      return botTargetTitles(theInputAComputerRealmPlansFrom(G, 0));
    };
    expect(chased(true)).toEqual(chased(false));
  });

  /** An elementalist's casts in the middle province, beside a province of realm 1 (at war) worth an Earthquake as the
   *  last turn ended (`rival`); `after` changes that province in the world as it stands. */
  function theElementalistsCastsAfter(after: (rival: { owner: number | null; tax: number }) => void) {
    const b = stage();
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    const rival = b.must(b.ring1[2], 'a province beside the middle');
    b.own(rival, 1);
    rival.tax = 6;
    const mage = b.hero({ player: 0, at: b.X, skills: { elemental: 5 } });
    const G = keptThen(b);
    after(b.must(G.world.provinces[rival.id], 'the rival province'));
    return botCastPlan(theInputAComputerRealmPlansFrom(G, 0), asSaved(G, mage.id), G.world.provinces[b.X.id], {
      max: 4,
    })
      .filter((o) => o.desc.startsWith('Cast Earthquake on '))
      .map((o) => o.extra === String(rival.id));
  }

  test("an elementalist shakes a province beside him that its map shows as a rival's (B-17cb)", () => {
    expect(
      theElementalistsCastsAfter(() => undefined),
      'the Earthquake, the world as kept',
    ).toEqual([true]);
    expect(
      theElementalistsCastsAfter((rival) => {
        rival.owner = null; // after the last turn ended: lost by the rival to no realm
      }),
      'the Earthquake',
    ).toEqual([true]);
  });

  test('an elementalist shakes a province beside him rich enough as its view gives its wealth (B-17cb)', () => {
    expect(
      theElementalistsCastsAfter((rival) => {
        rival.tax = 1; // after the last turn ended: poor
      }),
      'the Earthquake',
    ).toEqual([true]);
  });

  test('an elementalist shakes the richer of two rival provinces beside him as its view gives their wealth (B-17cb)', () => {
    const b = stage();
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    const [richer, poorer] = [b.must(b.ring1[2], 'a province beside'), b.must(b.ring1[3], 'another beside')];
    b.own(richer, 1);
    b.own(poorer, 1);
    richer.tax = 8;
    poorer.tax = 5;
    const mage = b.hero({ player: 0, at: b.X, skills: { elemental: 5 } });
    const G = keptThen(b);
    // after the last turn ended: the wealth the other way about
    b.must(G.world.provinces[richer.id], 'the richer').tax = 5;
    b.must(G.world.provinces[poorer.id], 'the poorer').tax = 8;
    const plan = botCastPlan(theInputAComputerRealmPlansFrom(G, 0), asSaved(G, mage.id), G.world.provinces[b.X.id], {
      max: 4,
    });
    expect(
      plan.filter((o) => o.desc.startsWith('Cast Earthquake on ')).map((o) => o.extra),
      'the Earthquake',
    ).toEqual([String(richer.id)]);
  });
});
