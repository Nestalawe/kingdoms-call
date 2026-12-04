// A computer realm's free-phase actions read the ground and the standings from its view of the world as the last turn
// ended (B-17bm, R-043): whether a hero standing still explores the province under him (runBotActions: its own or
// nobody's, and not yet wholly explored), which of its own provinces a mage blesses or hides under false land
// (botCastPlan), and the titles it chases from the standings the Titles card shows (botTargetTitles). Each case keeps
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
    runBotActions(G, new Set([0]));
    expect(explores(G, hero.id)).toBe(true);
  });

  test('a hero standing still explores the province under him while its view shows it not yet wholly explored', () => {
    const b = stage();
    const hero = b.hero({ player: 0, at: b.X });
    const G = keptThen(b);
    // after the last turn ended: the province under him wholly explored
    const X = b.must(G.world.provinces[b.X.id], 'the middle province');
    X.exploredBy = { ...X.exploredBy, 0: 100 };
    runBotActions(G, new Set([0]));
    expect(explores(G, hero.id)).toBe(true);
  });

  test('a priest blesses the richest province its view shows as its own', () => {
    const b = stage();
    const priest = b.hero({ player: 0, at: b.X, skills: { white: 1 } });
    const G = keptThen(b);
    itLosesItsLand(b, G);
    const plan = botCastPlan(G, 0, asSaved(G, priest.id), G.world.provinces[b.X.id], { max: 4 });
    expect(plan.map((o) => o.extra)).toContain(String(b.X.id));
  });

  test('an illusionist hides its own ground, as its view shows it, when a host draws near', () => {
    const b = stage();
    const mage = b.hero({ player: 0, at: b.X, skills: { illusory: 1 } });
    const G = keptThen(b);
    itLosesItsLand(b, G);
    const plan = botCastPlan(G, 0, asSaved(G, mage.id), G.world.provinces[b.X.id], { max: 4, threat: true });
    expect(plan.map((o) => o.extra)).toContain(String(b.X.id));
  });

  test('the titles it chases come from the standings its view shows', () => {
    const chased = (raise: boolean) => {
      const b = stage();
      b.hero({ player: 0, at: b.X, skills: { melee: 5, tactical: 5, archery: 5, march: 5 } });
      const rival = b.hero({
        player: 1,
        at: b.must(b.ring2[2], 'a province'),
        skills: { melee: 6, tactical: 6, archery: 6, march: 6 },
      });
      const G = keptThen(b);
      // after the last turn ended: the rival's hero far ahead in every skill
      if (raise) {
        const him = b.must(
          G.characters.find((c) => c.id === rival.id),
          'the rival hero',
        );
        him.skills = { melee: 60, tactical: 60, archery: 60, march: 60 };
      }
      return botTargetTitles(G, 0);
    };
    const before = chased(false);
    expect(before.length).toBeGreaterThan(0);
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
      return botTargetTitles(G, 0);
    };
    expect(chased(true)).toEqual(chased(false));
  });
});
