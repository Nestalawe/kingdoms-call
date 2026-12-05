// A computer realm's signature orders, rites and kit in missions.ts ask which land the realm holds from its view of the
// world as the last turn ended (B-17br, R-043): the ground a king may consecrate (botConsecrateOK), the province a Call
// to Arms musters in (botSignaturePre), the ritual site a host may use on its own land (botRitePre), and the
// garrisons counted before the Philosopher's Stone is used (botItemPre). Each case keeps the world as the turn does,
// then changes who holds a province in the world as it stands, and asks again: an answer that follows the change is a
// read still on the saved game.
// Level 1 (unit): the helpers called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: they read a whole world and the realm's
// view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard, type BotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botConsecrateOK, botItemPre, botRitePre, botSignaturePre } from '../../src/engine/bots/missions.ts';
import { botLedger } from '../../src/engine/bots/strategy.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_ALIGNMENT_ORDERS } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { ALL_MAGIC_ITEMS_P } from '../../src/content/kingdoms-call-data.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** A board on turn 12 where realm 0, of `creed`, holds nothing, so each case gives it only the land it names. */
function aBoardWithNoLandOfItsOwn(creed: string): BotBoard {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
  b.must(b.G.players[0], 'realm 0')['alignment'] = creed;
  return b;
}
/** The world as the engine takes it, kept as the last turn ended. */
function keptThen(b: BotBoard): GameState {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  return G;
}
const men = (n: number) =>
  Array.from({ length: n }, (_, k) => ({
    type: 'Men-at-Arms',
    quality: 'Regular',
    race: 'Human',
    unitName: `Men-at-Arms of the keep ${String(k)}`,
  }));

describe("a computer realm's signature orders, rites and kit read its own land from the world as the last turn ended", () => {
  test('a king may consecrate a province its view shows as its own', () => {
    const b = aBoardWithNoLandOfItsOwn(THE_ALIGNMENT_ORDERS.consecrate.alignment);
    const ours = b.must(b.ring1[0], 'a province beside the middle');
    b.own(ours, 0); // the realm's only land as the last turn ended
    const him = b.hero({ player: 0, at: ours, king: true, skills: { white: 3, melee: 2 } });
    const G = keptThen(b);
    const there = b.must(G.world.provinces[ours.id], 'the province beside');
    b.own(there, null); // lost after the last turn ended
    const king = b.must(
      G.characters.find((c) => c.id === him.id),
      'the king',
    );
    expect(
      botConsecrateOK(theInputAComputerRealmPlansFrom(G, 0), king, there),
      'the ground its view shows as its own',
    ).toBe(true);
  });

  test('a Call to Arms musters in a province its view shows as its own', () => {
    const b = aBoardWithNoLandOfItsOwn(THE_ALIGNMENT_ORDERS['call-to-arms'].alignment);
    const ours = b.must(b.ring1[0], 'a province beside the middle');
    ours.tax = 50; // rich enough to be called
    ours['race'] = 'Human';
    b.own(ours, 0); // the realm's only land as the last turn ended
    const him = b.hero({ player: 0, at: b.X, king: true });
    const G = keptThen(b);
    b.own(b.must(G.world.provinces[ours.id], 'the province beside'), null); // lost after the last turn ended
    const king = b.must(
      G.characters.find((c) => c.id === him.id),
      'the king',
    );
    const order = botSignaturePre(
      theInputAComputerRealmPlansFrom(G, 0),
      king,
      G.world.provinces[b.X.id],
      botLedger(theInputAComputerRealmPlansFrom(G, 0)),
    );
    expect(order?.action, 'a Call to Arms').toBe(THE_ALIGNMENT_ORDERS['call-to-arms'].key);
    expect(order?.target, 'in the province its view shows as its own').toBe(String(ours.id));
  });

  test("a host uses a ritual site it hasn't found on land its view shows as its own", () => {
    const b = aBoardWithNoLandOfItsOwn(THE_ALIGNMENT_ORDERS['perform-rite'].alignment);
    b.X['features'] = [{ tier: 'Weak', ritualSite: true, discoveredBy: [] }];
    b.X['armyTypes'] = [];
    b.own(b.X, 0); // its own as the last turn ended
    const him = b.hero({ player: 0, at: b.X, troops: 6 }); // enough for a Blood Offering
    const G = keptThen(b);
    const site = b.must(G.world.provinces[b.X.id], 'the middle province');
    b.own(site, null); // lost after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the host',
    );
    expect(
      botRitePre(
        theInputAComputerRealmPlansFrom(G, 0),
        hero,
        site,
        botLedger(theInputAComputerRealmPlansFrom(G, 0)),
        true,
      )?.target,
      'a Blood Offering at the site',
    ).toBe('blood offering');
  });

  test("the Philosopher's Stone counts the garrisons of the land its view shows as its own", () => {
    const b = aBoardWithNoLandOfItsOwn('Neutral');
    const ours = b.must(b.ring1[0], 'a province beside the middle');
    ours.garrisonArmies = men(10); // enough for the Stone alone
    b.own(ours, 0); // its own as the last turn ended
    const stone = b.must(
      ALL_MAGIC_ITEMS_P.find((it) => it.name === "Philosopher's Stone"),
      "the Philosopher's Stone",
    );
    const him = b.hero({ player: 0, at: b.X });
    him['items'] = [structuredClone(stone)];
    const G = keptThen(b);
    b.own(b.must(G.world.provinces[ours.id], 'the province beside'), null); // lost after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the bearer',
    );
    expect(botItemPre(theInputAComputerRealmPlansFrom(G, 0), hero, null)?.action, 'he uses the Stone').toBe('use_item');
  });
});
