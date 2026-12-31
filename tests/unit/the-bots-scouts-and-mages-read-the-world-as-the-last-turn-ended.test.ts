// The specialists' helpers in specialists.ts ask which land a computer realm holds from its view of the world as the
// last turn ended (R-043): a scout prefers unmapped ground of its own (botScoutTarget), and a hero with the
// Illusory school casts Invisibility only on his way into land that isn't his realm's (botCloakPre), and a hero with
// no mentor near walks home to train only while home is the realm's own (botTrainOrders). In a mage's work
// (botMageOrders): the cloak on the way to hex a rival general, the necromancer's battlefield
// dead, and the White mage's province to bless and the neighbours he weighs. A roamer weighs only the
// features its view lists, and a thief weighs a rival's things only as its spies' record names them and a realm's creed
// only as its Diplomacy card shows it (none for a realm it never met). A thief's mark, a grand heist and a
// spy's sabotage weigh a rival's capital by the crown the realm's map shows, now or as last seen, and a roamer a
// remembered province's wealth as last seen (a host's march and a distant strike too), and a necromancer walks to graves only on land its map shows unheld; a thief robs a garrison in sight by
// the holder its map shows and the companies its view lists, and a master scout charts land its map shows unheld. Each
// case keeps
// the world as the turn does, then changes who holds the land in the world as it stands, and asks again: an answer
// that follows the change is a read still on the saved game.
// Level 1 (unit): the helpers called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: they read a whole world and the realm's
// view of it.
import { describe, expect, test } from 'vitest';
import { botSpyTarget } from '../../src/engine/bots/spellcraft.ts';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import {
  botCloakPre,
  botDistantStrike,
  botMageOrders,
  botRoamOrders,
  botRoleWork,
  botScanTargets,
  botScoutTarget,
  botSpecialistRoles,
  botStealTarget,
  botThiefOrders,
  botTrainOrders,
} from '../../src/engine/bots/specialists.ts';
import {
  botBattleForce,
  botTheCompaniesGarrisonedAsItsViewListsThem,
  botTheMapShowsTheCapitalOf,
  botTuning,
} from '../../src/engine/bots/intel.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** The world as the engine takes it, kept as the last turn ended. */
function keptThen(b: ReturnType<typeof aBotBoard>) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  return G;
}

describe("the specialists' helpers read a computer realm's own land from the world as the last turn ended", () => {
  test('a scout picks the unmapped province beside him that its view shows as its own', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    // the last of its neighbours by id: without its own ground's worth it would lose a tie to an earlier one
    const ours = b.must([...b.ring1].sort((p, q) => q.id - p.id)[0], 'a province beside the middle');
    const race = ours['race'];
    [...b.ring1, ...b.ring2].forEach((p) => {
      p['race'] = race; // the same race all round, so wild ground weighs alike
      p['exploredBy'] = {}; // and none of it mapped
    });
    b.X['exploredBy'] = { 0: 100 }; // where he stands is mapped
    b.own(b.X, 0);
    b.own(ours, 0);
    const him = b.hero({ player: 0, at: b.X, skills: { exploration: 2, march: 1 } });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    b.own(b.must(G.world.provinces[ours.id], 'the province beside'), null); // lost after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the scout',
    );
    const target = botScoutTarget(theInputAComputerRealmPlansFrom(G, 0), hero, 3);
    expect(target?.X.id, 'the province its view shows as its own').toBe(ours.id);
  });

  test('a hero of the Illusory school walking into land its view shows as its own casts no Invisibility', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    const ours = b.must(b.ring1[0], 'a province beside the middle');
    b.own(b.X, 0);
    b.own(ours, 0);
    const him = b.hero({ player: 0, at: b.X, skills: { illusory: 1, march: 1 } });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const there = b.must(G.world.provinces[ours.id], 'the province beside');
    b.own(there, null); // lost after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the hero',
    );
    expect(
      botCloakPre(theInputAComputerRealmPlansFrom(G, 0), hero, [], there),
      'no Invisibility on the way into its own land',
    ).toEqual([]);
  });

  test("a hero with no mentor near doesn't walk home to train while its view shows home as not its own", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    const home = b.must(b.ring2[0], 'a province two away');
    b.must(b.G.players[0], 'realm 0')['homeProvinceId'] = home.id;
    // no other land of its own: its home is then the only province botHomeId could name, and botHomeId asks the view
    // too, so this case holds through both checks
    b.G.world.provinces
      .filter((p) => p.owner === 0)
      .forEach((p) => {
        b.own(p, null);
      });
    const him = b.hero({ player: 0, at: b.X });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView); // home held by no realm as the last turn ended
    b.own(b.must(G.world.provinces[home.id], 'home'), 0); // taken back after it
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the hero',
    );
    const orders = botTrainOrders(theInputAComputerRealmPlansFrom(G, 0), hero, [], 'melee', 'training');
    expect(
      orders.filter((o) => o?.action === 'move'),
      'no walk home',
    ).toEqual([]);
  });

  test('the court wants a scout while its view shows land of its own still unmapped', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.world.provinces
      .filter((p) => p.owner === 0)
      .forEach((p) => {
        b.own(p, null);
      });
    const ours = b.must(b.ring1[0], 'a province beside the middle');
    b.X['exploredBy'] = { 0: 100 }; // the middle mapped
    ours['exploredBy'] = {}; // the one beside it not
    b.own(b.X, 0);
    b.own(ours, 0);
    b.hero({ player: 0, at: b.X });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    b.own(b.must(G.world.provinces[ours.id], 'the province beside'), null); // lost after the last turn ended
    const court = botSpecialistRoles(theInputAComputerRealmPlansFrom(G, 0));
    expect(court.want['scout'], 'a scout wanted for the unmapped province').toBeGreaterThan(0);
  });

  test('a master scout charts the unmapped province beside him that its view shows as its own', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    const ours = b.must(b.ring1[0], 'a province beside the middle');
    b.ring1.forEach((p) => {
      b.own(p, 1); // the rest of the ring a rival's
    });
    b.X['exploredBy'] = { 0: 100 }; // the middle mapped
    ours['exploredBy'] = {};
    b.own(b.X, 0);
    b.own(ours, 0);
    const him = b.hero({ player: 0, at: b.X, skills: { explorer: 7, march: 1 } });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    b.own(b.must(G.world.provinces[ours.id], 'the province beside'), 1); // taken by the rival after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the scout',
    );
    const orders = botRoleWork(theInputAComputerRealmPlansFrom(G, 0), hero, [], 'scout', null) ?? [];
    expect(
      orders.some((o) => o?.action === 'chart_unknown' && o.target === String(ours.id)),
      'he charts the province its view shows as its own',
    ).toBe(true);
  });

  test('a White mage walks to bless a rich province its view shows as its own', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.world.provinces.forEach((p) => {
      p.tax = 0;
    });
    const rich = b.must(b.ring2[0], 'a province two away');
    rich.tax = 1000;
    b.own(rich, 0); // he stands on ground no realm holds, with none of his realm's beside him: nothing to bless there
    const him = b.hero({ player: 0, at: b.X, skills: { white: 1, march: 1 } });
    const G = keptThen(b);
    b.own(b.must(G.world.provinces[rich.id], 'the rich province'), null); // lost after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the White mage',
    );
    const orders = botMageOrders(theInputAComputerRealmPlansFrom(G, 0), hero, []) ?? [];
    expect(
      orders.some((o) => o?.desc === 'To bless ' + rich.name),
      'he walks to bless the province its view shows as its own',
    ).toBe(true);
  });

  test("a White mage doesn't weigh a rich neighbour its view shows as not its own", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.world.provinces.forEach((p) => {
      p.tax = 0;
    });
    const ours = b.must(b.ring1[0], 'a province beside the middle');
    // a province beside it, two away from the middle
    const rich = b.must(
      b.G.world.provinces.find((p) => b.nbrs(p).includes(ours) && !b.ring1.includes(p) && p !== b.X),
      'a province beside it, two away',
    );
    rich.tax = 1000;
    [b.X, ours].forEach((p) => {
      p['_blessedTurn'] = 12; // already blessed this turn, so he has nothing to cast where he stands
    });
    b.own(b.X, 0);
    b.own(ours, 0);
    const him = b.hero({ player: 0, at: b.X, skills: { white: 1, march: 1 } });
    const G = keptThen(b); // the rich province held by no realm as the last turn ended
    b.own(b.must(G.world.provinces[rich.id], 'the rich province'), 0); // taken after it
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the White mage',
    );
    const orders = botMageOrders(theInputAComputerRealmPlansFrom(G, 0), hero, []) ?? [];
    expect(
      orders.filter((o) => o?.desc.startsWith('To bless')),
      'no walk to bless for the rich neighbour',
    ).toEqual([]);
  });

  test('a necromancer walks to the battlefield dead of a province its view shows as its own', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    const graves = b.must(b.ring1[0], 'a province beside the middle');
    // a creed not Undead: an Undead realm's necromancers walk to the dead by a walk of their own, "To the dead"
    b.must(b.G.players[0], 'realm 0')['alignment'] = 'Divine';
    b.must(b.G.players[0], 'realm 0')['_graveIntel'] = {
      [String(graves.id)]: { turn: 11, detail: null, detailTurn: null, detailPartial: false },
    };
    b.own(b.X, 0);
    b.own(graves, 0);
    const him = b.hero({ player: 0, at: b.X, skills: { necromancy: 1, march: 1 } });
    const G = keptThen(b);
    b.own(b.must(G.world.provinces[graves.id], 'the graves'), 1); // taken by a rival after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the necromancer',
    );
    const orders = botMageOrders(theInputAComputerRealmPlansFrom(G, 0), hero, []) ?? [];
    expect(
      orders.some((o) => o?.desc === 'To the battlefield dead of ' + graves.name),
      'he walks to the dead of the province its view shows as its own',
    ).toBe(true);
  });

  test('a mage closing on a rival general in a province its view shows as not its own casts Invisibility', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    const there = b.must(b.ring1[0], 'a province beside the middle');
    b.own(b.X, 0);
    b.own(there, 1); // the rival's as the last turn ended
    const general = b.hero({ player: 1, at: there, troops: 4 });
    b.hero({ player: 0, at: there }); // a hero of its own there, so the realm sees the general
    b.must(b.G.players[0], 'realm 0')['_botIntel'] = {
      generals: { [String(general.id)]: { turn: 11, player: 1, provId: there.id, units: 4, isKing: false } },
      heroes: {},
    };
    const him = b.hero({ player: 0, at: b.X, skills: { psychic: 2, illusory: 1, march: 1 } });
    const G = keptThen(b);
    b.own(b.must(G.world.provinces[there.id], 'the province beside'), 0); // taken by the realm after it
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the mage',
    );
    const orders = botMageOrders(theInputAComputerRealmPlansFrom(G, 0), hero, []) ?? [];
    expect(
      orders.some((o) => o?.desc === 'Close on ' + general.name),
      'he closes on the general',
    ).toBe(true);
    expect(
      orders.some((o) => o?.action === 'cast_spell' && o.target === 'Invisibility'),
      'Invisibility on the way into land its view shows as not its own',
    ).toBe(true);
  });
});

describe("a roamer's and a thief's choices read only what the realm's view shows (B-17ca)", () => {
  test('a roamer weighs only the features its view lists, not one nobody has found', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    [...b.ring1, ...b.ring2].forEach((p) => {
      p.tax = 0;
    });
    const [first, last] = [...b.ring1]
      .sort((p, q) => p.id - q.id)
      .filter((_, i, all) => i === 0 || i === all.length - 1);
    const a = b.must(first, 'a province beside the middle');
    const z = b.must(last, 'another province beside the middle');
    a.tax = 40;
    z.tax = 40;
    // a lair in the later one that no realm has found, nor seen by exploring: without it, the earlier wins the tie
    z['exploredBy'] = {};
    z['features'] = [
      { name: 'A Hidden Den', cleared: false, discoveredBy: [], monster: { name: 'Wolf', power: 'Weak' } },
    ];
    const him = b.hero({ player: 0, at: b.X, skills: { march: 1 } });
    const G = keptThen(b);
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the roamer',
    );
    const orders = botRoamOrders(theInputAComputerRealmPlansFrom(G, 0), hero, []) ?? [];
    expect(orders[0]?.desc, 'the lair nobody found adds nothing').toContain('Roam to ' + a.name);
  });

  test("a thief weighs a rival's things only as its spies' record names them: none without one", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    b.must(b.G.players[1], 'realm 1')['homeProvinceId'] = b.must(b.ring2[0], 'a province two away').id;
    const thief = b.hero({ player: 0, at: b.X, skills: { thief: 2, march: 1 } });
    const plain = b.hero({ player: 1, at: b.X });
    const laden = b.hero({ player: 1, at: b.X });
    laden['items'] = [
      { id: 7001, name: 'Crown of Command' },
      { id: 7002, name: 'Stave of the Deep Wood' },
    ];
    const G = keptThen(b);
    const target = botStealTarget(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === thief.id),
        'the thief',
      ),
      3,
    );
    expect(target?.kind === 'char' ? target.e.id : null, 'the first of two alike, not the one carrying more').toBe(
      plain.id,
    );
  });

  test("a thief weighs a realm's creed as its Diplomacy card shows it: none for a realm it never met", () => {
    const staged = (met: boolean) => {
      const b = aBotBoard(SEED);
      b.G.turn = 12;
      b.G.relations = {};
      b.own(b.X, 0);
      b.must(b.G.players[0], 'realm 0')['alignment'] = 'Divine';
      b.must(b.G.players[2], 'realm 2')['alignment'] = 'Undead';
      b.must(b.G.players[0], 'realm 0')['_encountered'] = met ? [1, 2] : [1];
      b.must(b.G.players[2], 'realm 2')['homeProvinceId'] = b.must(b.ring2[0], 'a province two away').id;
      const thief = b.hero({ player: 0, at: b.X, skills: { thief: 2, march: 1 } });
      b.hero({ player: 2, at: b.X });
      const G = keptThen(b);
      return botStealTarget(
        theInputAComputerRealmPlansFrom(G, 0),
        b.must(
          G.characters.find((c) => c.id === thief.id),
          'the thief',
        ),
        3,
      );
    };
    expect(staged(true)?.kind, 'a met realm of a far creed: his hero is a mark').toBe('char');
    expect(staged(false), 'a realm it never met: no creed on its card, no mark').toBeNull();
  });

  test("a thief weighs a rival's capital as his map shows its crown: none on a capital its founder had lost (B-17cb)", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    const [first, second] = [b.must(b.ring1[1], 'a province beside'), b.must(b.ring1[0], 'another province beside')];
    // realm 1's founding capital, beside the middle, held by realm 2 as the last turn ended: no crown on its map
    b.must(b.G.players[1], 'realm 1')['homeProvinceId'] = second.id;
    b.own(second, 2);
    const thief = b.hero({ player: 0, at: b.X, skills: { thief: 2, march: 1 } });
    b.hero({ player: 0, at: first }); // its own heroes there: it sees who stands with them
    b.hero({ player: 0, at: second });
    const notOnACapital = b.hero({ player: 1, at: first });
    b.hero({ player: 1, at: second });
    const G = keptThen(b);
    const target = botStealTarget(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === thief.id),
        'the thief',
      ),
      3,
    );
    expect(target?.kind === 'char' ? target.e.id : null, 'the first of two alike: no capital shown').toBe(
      notOnACapital.id,
    );
  });

  test("a thief weighs a rival's capital its map shows crowned (B-17cb)", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    const first = b.must(b.ring1[1], 'a province beside');
    const capital = b.must(b.ring1[0], 'another province beside');
    b.must(b.G.players[1], 'realm 1')['homeProvinceId'] = capital.id;
    b.own(capital, 1);
    const thief = b.hero({ player: 0, at: b.X, skills: { thief: 2, march: 1 } });
    b.hero({ player: 0, at: first });
    b.hero({ player: 0, at: capital });
    b.hero({ player: 1, at: first });
    const onTheCapital = b.hero({ player: 1, at: capital });
    const G = keptThen(b);
    const thiefNow = b.must(
      G.characters.find((c) => c.id === thief.id),
      'the thief',
    );
    const target = botStealTarget(theInputAComputerRealmPlansFrom(G, 0), thiefNow, 3);
    expect(target?.kind === 'char' ? target.e.id : null, 'the crown on its map now').toBe(onTheCapital.id);
  });

  test("a rival's capital out of sight is crowned on its map as its memory last saw it, and not where it never saw one (B-17cb)", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    const far = b.must(
      b.G.world.provinces.find((p) => p.owner !== 0 && !b.nbrs(p).some((q) => q.owner === 0) && p !== b.X),
      'a province out of sight',
    );
    b.must(b.G.players[1], 'realm 1')['homeProvinceId'] = far.id;
    b.own(far, 1);
    const me = b.must(b.G.players[0], 'realm 0');
    me['_provMemory'] = {
      [String(far.id)]: { turn: 9, terrain: 'plain', owner: 1, tax: 1, armyTypes: [], isHomeCapitalOfOwner: true },
    };
    const G = keptThen(b);
    expect(botTheMapShowsTheCapitalOf(theInputAComputerRealmPlansFrom(G, 0), 1, far.id), 'as last seen').toBe(true);
    expect(botTheMapShowsTheCapitalOf(theInputAComputerRealmPlansFrom(G, 0), 2, far.id), "not another realm's").toBe(
      false,
    );
    const never = aBotBoard(SEED);
    never.G.turn = 12;
    never.own(never.X, 0);
    never.must(never.G.players[1], 'realm 1')['homeProvinceId'] = far.id;
    const H = keptThen(never);
    expect(botTheMapShowsTheCapitalOf(theInputAComputerRealmPlansFrom(H, 0), 1, far.id), 'never seen').toBe(false);
  });

  /** Realm 0 holds the middle; out of its sight, two provinces of realm 1 it remembers, the poorer crowned as realm 1's
   *  capital in its memory, though the saved game names the richer as realm 1's founding capital. */
  const twoRememberedProvincesOfARival = () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    const outOfSight = (p: (typeof b.G.world.provinces)[number]) =>
      p.owner !== 0 && p !== b.X && !b.nbrs(p).some((q) => q.owner === 0);
    const [crowned, richer] = b.ring2.filter(outOfSight);
    const theCrowned = b.must(crowned, 'a province two away');
    const theRicher = b.must(richer, 'another province two away');
    b.own(theCrowned, 1);
    b.own(theRicher, 1);
    b.must(b.G.players[1], 'realm 1')['homeProvinceId'] = theRicher.id;
    // (each with its name, as a realm's memory of a province records it)
    const memory = (name: string, owner: number, tax: number, isHomeCapitalOfOwner: boolean) => ({
      turn: 11,
      name,
      terrain: 'plain',
      owner,
      tax,
      armyTypes: [],
      isHomeCapitalOfOwner,
    });
    b.must(b.G.players[0], 'realm 0')['_provMemory'] = {
      [String(theCrowned.id)]: memory(theCrowned.name, 1, 1, true),
      [String(theRicher.id)]: memory(theRicher.name, 1, 3, false),
    };
    return { b, theCrowned };
  };

  test("a thief's grand heist goes to a rival's capital as its memory crowned it, not the saved game's (B-17cb)", () => {
    const { b, theCrowned } = twoRememberedProvincesOfARival();
    const thief = b.hero({ player: 0, at: b.X, skills: { thief: 7, march: 1 } });
    const G = keptThen(b);
    const orders = botThiefOrders(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === thief.id),
        'the thief',
      ),
      [],
    );
    expect(
      (orders ?? []).find((o) => o?.action === 'grand_heist')?.desc,
      'the heist at the capital its memory crowned',
    ).toBe('Grand Heist — ' + theCrowned.name);
  });

  test("a spy's sabotage goes to a rival's capital as its memory crowned it, not the saved game's (B-17cb)", () => {
    const { b, theCrowned } = twoRememberedProvincesOfARival();
    const spy = b.hero({ player: 0, at: b.X, skills: { spy: 7, march: 1 } });
    const G = keptThen(b);
    const orders = botRoleWork(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === spy.id),
        'the spy',
      ),
      [],
      'spy',
      null,
    );
    expect(
      (orders ?? []).find((o) => o?.action === 'sabotage')?.target,
      'the sabotage at the capital its memory crowned',
    ).toBe(String(theCrowned.id));
  });

  test('a roamer weighs a province he remembers by its wealth as last seen, not as it is now (B-17cb)', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    [...b.ring1, ...b.ring2].forEach((p) => {
      p.tax = 0;
    });
    const outOfSight = (p: (typeof b.G.world.provinces)[number]) =>
      p.owner !== 0 && p !== b.X && !b.nbrs(p).some((q) => q.owner === 0);
    const remembered = b.ring2.filter(outOfSight).sort((p, q) => p.id - q.id);
    const poorer = b.must(remembered[0], 'a province two away');
    const richer = b.must(remembered.at(-1), 'another province two away');
    // as last seen: the later one rich; as it is now, both poor
    // (each with its name, as a realm's memory of a province records it)
    const memory = (tax: number, name: string) => ({
      turn: 11,
      name,
      terrain: 'plain',
      owner: null,
      tax,
      armyTypes: [],
    });
    b.must(b.G.players[0], 'realm 0')['_provMemory'] = {
      [String(poorer.id)]: memory(0, poorer.name),
      [String(richer.id)]: memory(30, richer.name),
    };
    // only remembered: no province it has visited lies beside them, for its order forms would give their wealth now
    b.G.world.provinces.forEach((p) => {
      p['visitedBy'] = [];
    });
    const him = b.hero({ player: 0, at: b.X, skills: { march: 1 } });
    const G = keptThen(b);
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the roamer',
    );
    const orders = botRoamOrders(theInputAComputerRealmPlansFrom(G, 0), hero, []) ?? [];
    expect(orders[0]?.desc ?? '', 'toward the richer as last seen').toContain(richer.name);
  });

  test('a necromancer walks to graves its lore knows only on land its map shows unheld, as last seen (B-17cb)', () => {
    const walksThere = (lastSeenHolder: number | null) => {
      const b = aBotBoard(SEED);
      b.G.turn = 12;
      b.own(b.X, 0);
      const outOfSight = (p: (typeof b.G.world.provinces)[number]) =>
        p.owner !== 0 && p !== b.X && !b.nbrs(p).some((q) => q.owner === 0);
      const field = b.must(b.ring2.find(outOfSight), 'a province two away');
      b.own(field, null); // no realm holds it now
      const me = b.must(b.G.players[0], 'realm 0');
      me['_graveIntel'] = { [String(field.id)]: { turn: 11 } };
      me['_provMemory'] = {
        // (with its name, as a realm's memory of a province records it)
        [String(field.id)]: {
          turn: 11,
          name: field.name,
          terrain: 'plain',
          owner: lastSeenHolder,
          tax: 1,
          armyTypes: [],
        },
      };
      const him = b.hero({ player: 0, at: b.X, skills: { necromancy: 1, march: 1 } });
      const G = keptThen(b);
      const hero = b.must(
        G.characters.find((c) => c.id === him.id),
        'the necromancer',
      );
      return (botMageOrders(theInputAComputerRealmPlansFrom(G, 0), hero, []) ?? []).some((o) =>
        (o?.desc ?? '').includes(field.name),
      );
    };
    expect(walksThere(null), 'unheld as last seen').toBe(true);
    expect(walksThere(1), "realm 1's as last seen").toBe(false);
  });

  test("a host's march weighs a province beside it by its wealth as last seen, not as it is now (B-17cb)", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    // no land of its own near: the column stands alone in the middle, and the provinces beside it are drawn from memory
    b.G.world.provinces
      .filter((p) => p.owner === 0)
      .forEach((p) => {
        b.own(p, null);
      });
    b.ring1.forEach((p) => {
      p.tax = 0;
    });
    const [poorNow, richNow] = [b.must(b.ring1[0], 'a province beside'), b.must(b.ring1[1], 'another beside')];
    richNow.tax = 6; // rich now, poor when last seen
    const memory = (tax: number) => ({ turn: 11, terrain: 'plain', owner: null, tax, armyTypes: [] });
    b.must(b.G.players[0], 'realm 0')['_provMemory'] = Object.fromEntries(
      b.ring1.map((p) => [String(p.id), memory(p === poorNow ? 6 : 0)]),
    );
    const column = b.hero({ player: 0, at: b.X, troops: 12 });
    const G = keptThen(b);
    const c = b.must(
      G.characters.find((x) => x.id === column.id),
      'the column',
    );
    const P = b.must(G.world.provinces[b.X.id], 'the middle');
    const scan = botScanTargets(
      theInputAComputerRealmPlansFrom(G, 0),
      c,
      P,
      botBattleForce(theInputAComputerRealmPlansFrom(G, 0), c, null, 'plain', undefined),
      botTuning(theInputAComputerRealmPlansFrom(G, 0), 0),
      null,
    );
    expect(scan.best?.N.id, 'the province rich as last seen').toBe(poorNow.id);
  });

  test('a distant strike stages beside the province richest as the realm last saw it, not as it is now (B-17cb)', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    // a realm of no creed's: an Undead realm's hosts make for a barrow before richer land (R-563), and the seed's world may
    // lay one near the far side
    b.must(b.G.players[0], 'realm 0')['alignment'] = 'Neutral';
    [b.X, ...b.ring1].forEach((p) => {
      b.own(p, 0);
    });
    b.ring2.forEach((p) => {
      p.tax = 0;
    });
    // two provinces beyond its border, far apart: the first rich as the last turn ended, the second rich now
    const richThen = b.must(b.ring2[0], 'a province two away');
    const richNow = b.must(
      b.ring2.find((p) => !b.nbrs(p).some((q) => b.nbrs(richThen).includes(q)) && p !== richThen),
      'a province two away on the far side',
    );
    richThen.tax = 6;
    const column = b.hero({ player: 0, at: b.X, troops: 12 });
    const G = keptThen(b);
    b.must(G.world.provinces[richThen.id], 'the first').tax = 0;
    b.must(G.world.provinces[richNow.id], 'the second').tax = 6;
    const c = b.must(
      G.characters.find((x) => x.id === column.id),
      'the column',
    );
    const P = b.must(G.world.provinces[b.X.id], 'the middle');
    const strike = botDistantStrike(
      theInputAComputerRealmPlansFrom(G, 0),
      c,
      P,
      botBattleForce(theInputAComputerRealmPlansFrom(G, 0), c, null, 'plain', undefined),
      botTuning(theInputAComputerRealmPlansFrom(G, 0), 0),
      3,
    );
    const stage = b.must(G.world.provinces[strike?.stageId ?? -1], 'the staging province');
    expect(
      b.nbrs(stage).some((q) => q.id === richThen.id),
      'beside the province rich as last seen',
    ).toBe(true);
  });

  test('a necromancer walks to no graves its lore knows on land it never saw: no holder it knows to be none (B-17cb)', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    const outOfSight = (p: (typeof b.G.world.provinces)[number]) =>
      p.owner !== 0 && p !== b.X && !b.nbrs(p).some((q) => q.owner === 0);
    const field = b.must(b.ring2.find(outOfSight), 'a province two away');
    b.own(field, null); // no realm holds it now, but the realm never saw it: only its lore knows of the graves
    b.must(b.G.players[0], 'realm 0')['_graveIntel'] = { [String(field.id)]: { turn: 11 } };
    const him = b.hero({ player: 0, at: b.X, skills: { necromancy: 1, march: 1 } });
    const G = keptThen(b);
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the necromancer',
    );
    const orders = botMageOrders(theInputAComputerRealmPlansFrom(G, 0), hero, []) ?? [];
    expect(
      orders.some((o) => (o?.desc ?? '').includes(field.name)),
      'a holder it never saw',
    ).toBe(false);
  });

  /** A thief in the middle province of realm 0's, beside a province of realm 1's (at war) garrisoned by two companies
   *  where a hero of its own stands; `after` changes that province in the world as it stands. */
  function theThiefsTargetAfter(after: (garrisoned: { owner: number | null; garrisonArmies: unknown[] }) => void) {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    b.own(b.X, 0);
    const theirs = b.must(b.ring1[1], 'a province beside');
    b.own(theirs, 1);
    theirs.garrisonArmies = [0, 1].map((k) => ({
      type: 'Men-at-Arms',
      quality: 'Average',
      race: 'Human',
      unitName: `The Ashford Watch ${String(k)}`,
    }));
    const thief = b.hero({ player: 0, at: b.X, skills: { thief: 2, march: 1 } });
    b.hero({ player: 0, at: theirs }); // its eyes there
    const G = keptThen(b);
    after(b.must(G.world.provinces[theirs.id], 'the garrisoned province'));
    const target = botStealTarget(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === thief.id),
        'the thief',
      ),
      3,
    );
    return target?.kind === 'garrison' ? target.provId === theirs.id : null;
  }

  test("a thief robs a garrison its view lists in a rival's province its map shows held by the rival (B-17cb)", () => {
    expect(
      theThiefsTargetAfter(() => undefined),
      'the garrison, the world as kept',
    ).toBe(true);
    expect(
      theThiefsTargetAfter((garrisoned) => {
        garrisoned.garrisonArmies = []; // after the last turn ended: the companies marched off
      }),
      'the garrison its view lists',
    ).toBe(true);
    expect(
      theThiefsTargetAfter((garrisoned) => {
        garrisoned.owner = null; // after the last turn ended: lost by the rival to no realm
      }),
      'the holder its map shows',
    ).toBe(true);
  });

  test("a garrison is counted as the asking realm's own view lists it, not another realm's (B-17cg)", () => {
    // realm 0 has a hero beside realm 1's two companies, so its view lists them; realm 2 has no eyes there
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    const theirs = b.must(b.ring1[1], 'a province beside');
    b.own(theirs, 1);
    theirs.garrisonArmies = [0, 1].map((k) => ({
      type: 'Men-at-Arms',
      quality: 'Average',
      race: 'Human',
      unitName: `The Ashford Watch ${String(k)}`,
    }));
    b.hero({ player: 0, at: theirs });
    const G = keptThen(b);
    const garrisoned = b.must(G.world.provinces[theirs.id], 'the garrisoned province');
    expect(
      [0, 2].map((seat) =>
        botTheCompaniesGarrisonedAsItsViewListsThem(theInputAComputerRealmPlansFrom(G, seat), garrisoned),
      ),
      "realm 0's count, then realm 2's",
    ).toEqual([2, 0]);
  });

  test('a master scout charts the unmapped province beside him that its map shows unheld (B-17cb)', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    const open = b.must(b.ring1[0], 'a province beside the middle');
    b.ring1.forEach((p) => {
      b.own(p, 1); // the rest of the ring a rival's
    });
    b.X['exploredBy'] = { 0: 100 }; // the middle mapped
    open['exploredBy'] = {};
    b.own(b.X, 0);
    b.own(open, null);
    const him = b.hero({ player: 0, at: b.X, skills: { explorer: 7, march: 1 } });
    const G = keptThen(b);
    b.own(b.must(G.world.provinces[open.id], 'the province beside'), 1); // taken by the rival after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the scout',
    );
    const orders = botRoleWork(theInputAComputerRealmPlansFrom(G, 0), hero, [], 'scout', null) ?? [];
    expect(
      orders.some((o) => o?.action === 'chart_unknown' && o.target === String(open.id)),
      'he charts the province its map shows unheld',
    ).toBe(true);
  });

  test('a thief robs the larger of two garrisons as its view lists their companies (B-17cb)', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    b.own(b.X, 0);
    const [larger, smaller] = [b.must(b.ring1[1], 'a province beside'), b.must(b.ring1[2], 'another beside')];
    const aCompany = (k: number) => ({
      type: 'Men-at-Arms',
      quality: 'Average',
      race: 'Human',
      unitName: `The Fenmoor Watch ${String(k)}`,
    });
    for (const [p, n] of [
      [larger, 2],
      [smaller, 1],
    ] as const) {
      b.own(p, 1);
      p.garrisonArmies = Array.from({ length: n }, (_, k) => aCompany(k));
      b.hero({ player: 0, at: p }); // its eyes there
    }
    const thief = b.hero({ player: 0, at: b.X, skills: { thief: 2, march: 1 } });
    const G = keptThen(b);
    // after the last turn ended: the larger garrison marched off
    b.must(G.world.provinces[larger.id], 'the larger').garrisonArmies = [];
    const target = botStealTarget(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === thief.id),
        'the thief',
      ),
      3,
    );
    expect(target?.kind === 'garrison' ? target.provId : null, 'the garrison robbed').toBe(larger.id);
  });
  test("a spy's target weighs a rival's capital as its map crowns it, not as the saved game names it (R-043)", () => {
    const { b, theCrowned } = twoRememberedProvincesOfARival();
    const spy = b.hero({ player: 0, at: b.X, skills: { spy: 3, march: 1 } });
    const G = keptThen(b);
    const target = botSpyTarget(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === spy.id),
        'the spy',
      ),
      4,
    );
    expect(target?.X.id, 'the capital its memory crowned').toBe(theCrowned.id);
  });
  test("a thief's grand heist counts a vault's guard only as its view lists the garrison (R-043)", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    b.must(b.G.players[0], 'realm 0')['_encountered'] = [1];
    // two rich provinces of realm 1 beside its own, a hero of its own in each, no garrison in either as the last turn
    // ended; since, the first has raised one, which its view doesn't list
    const [guarded, open] = [...b.ring1].sort((p, q) => p.id - q.id);
    const theGuarded = b.must(guarded, 'a province beside the middle');
    const theOpen = b.must(open, 'another province beside the middle');
    for (const p of [theGuarded, theOpen]) {
      b.own(p, 1);
      p.tax = 9;
      b.hero({ player: 0, at: p });
    }
    const thief = b.hero({ player: 0, at: b.X, skills: { thief: 7, march: 1 } });
    const G = keptThen(b);
    b.must(G.world.provinces[theGuarded.id], 'the first').garrisonArmies = [
      { type: 'Militia', quality: 'Average', race: 'Human', unitName: 'Militia #1' },
    ];
    const orders = botThiefOrders(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === thief.id),
        'the thief',
      ),
      [],
    );
    expect(
      (orders ?? []).find((o) => o?.action === 'grand_heist')?.desc,
      'the first of the two, its new garrison not in its view',
    ).toBe('Grand Heist — ' + theGuarded.name);
  });
  test("a thief weighs a rival vault's gold only while the Titles card shows its own realm holding the Vaultkeeper (R-043)", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar, '0-2': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    b.must(b.G.players[0], 'realm 0')['_encountered'] = [1, 2];
    // the richest treasury as the last turn ended, so its own realm holds the Vaultkeeper; realm 1 the richer rival
    b.must(b.G.players[0], 'realm 0')['gold'] = 1000;
    b.must(b.G.players[1], 'realm 1')['gold'] = 600;
    b.must(b.G.players[2], 'realm 2')['gold'] = 0;
    const [first, second] = [...b.ring1].sort((p, q) => p.id - q.id);
    const thePoorers = b.must(first, 'a province beside the middle');
    const theRichers = b.must(second, 'another province beside the middle');
    b.own(thePoorers, 2);
    b.own(theRichers, 1);
    for (const p of [thePoorers, theRichers]) {
      p.tax = 9;
      b.hero({ player: 0, at: p });
    }
    const thief = b.hero({ player: 0, at: b.X, skills: { thief: 7, march: 1 } });
    const G = keptThen(b);
    // since the last turn ended, its own realm has spent most of its gold: its card, as the last turn ended, still shows
    // its own realm holding the title
    Reflect.set(b.must(G.players[0], 'realm 0'), 'gold', 100);
    const orders = botThiefOrders(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === thief.id),
        'the thief',
      ),
      [],
    );
    expect(
      (orders ?? []).find((o) => o?.action === 'grand_heist')?.desc,
      "the richer rival's vault, its gold on the Vaultkeeper's board",
    ).toBe('Grand Heist — ' + theRichers.name);
  });
});
describe("a thief reads a rival's treasury as the Vaultkeeper's board told it (R-043)", () => {
  test("a thief weighs each rival vault by the gold the Vaultkeeper's board named as the last turn ended, not as it stands", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar, '0-2': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    b.must(b.G.players[0], 'realm 0')['_encountered'] = [1, 2];
    // its own realm the richest as the last turn ended, so it holds the Vaultkeeper; its board names realm 1 at 600g and
    // realm 2 at none
    b.must(b.G.players[0], 'realm 0')['gold'] = 1000;
    b.must(b.G.players[1], 'realm 1')['gold'] = 600;
    b.must(b.G.players[2], 'realm 2')['gold'] = 0;
    const [first, second] = [...b.ring1].sort((p, q) => p.id - q.id);
    const theSecondRivals = b.must(first, 'a province beside the middle');
    const theFirstRivals = b.must(second, 'another province beside the middle');
    b.own(theSecondRivals, 2);
    b.own(theFirstRivals, 1);
    for (const p of [theSecondRivals, theFirstRivals]) {
      p.tax = 9;
      b.hero({ player: 0, at: p });
    }
    const thief = b.hero({ player: 0, at: b.X, skills: { thief: 7, march: 1 } });
    const G = keptThen(b);
    // since the last turn ended, the treasuries have changed hands: no board has told its realm so
    Reflect.set(b.must(G.players[1], 'realm 1'), 'gold', 0);
    Reflect.set(b.must(G.players[2], 'realm 2'), 'gold', 900);
    const orders = botThiefOrders(
      theInputAComputerRealmPlansFrom(G, 0),
      b.must(
        G.characters.find((c) => c.id === thief.id),
        'the thief',
      ),
      [],
    );
    expect(
      (orders ?? []).find((o) => o?.action === 'grand_heist')?.desc,
      "realm 1's vault, 600g on the board as the last turn ended",
    ).toBe('Grand Heist — ' + theFirstRivals.name);
  });
});
