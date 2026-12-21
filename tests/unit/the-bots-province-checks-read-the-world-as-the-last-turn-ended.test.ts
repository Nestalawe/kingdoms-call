// The bots' checks of a province read the realm's view of the world as the last turn ended (B-17bi, R-043): the land,
// holder, wealth and levies of a province it sees (and the holder its guess at a visited province's defence weighs,
// and a visited rival province's garrison as its order forms list it: B-17cd),
// the provinces it remembers, the features its map shows (those it discovered or its exploring revealed, and the ritual sites of its own land:
// B-17cd; the court's count of lairs and the lair a hero raids take those its exploring revealed too) and the graves
// it knows of come from the copy
// of the world the turn kept as it loaded the save, not from the world as the turn's start has left it. A province beside
// only a hero of its own: its holder, wealth and levies as its memory last saw them, as the report draws it (B-17cb).
// A province beside land it holds or has visited: its land, wealth and levies as its order forms give them, its holder
// as last seen (B-17cd). The province where the rival its Clairvoyance watched stands: on its map as it was (B-17cd).
// The land is as it looks to the realm: an Illusory Terrain another realm cast shows its false land, as its map, report
// and order forms give it (R-141).
// A province's guard is counted as the report counts him, only where the realm holds or has visited it, and a guard's
// chieftain weighs in with the assumed profile where it doesn't hold the province (B-17bx). Graves count only as its
// grave lore records them, never those merely in sight (B-17bz).
// Each case keeps the world, then changes the world as it stands, and asks the checks: an answer from the changed
// world is a check still reading it.
// Level 1 (unit): the checks called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts), with the world kept as the turn keeps it. Not lower:
// the checks read a whole world and the realm's view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import {
  BOT_DEF_BONUS,
  botBattleForce,
  botBelief,
  botGuessDefence,
  botKnownFeatures,
  botKnowsGraves,
  botMapAsKnown,
} from '../../src/engine/bots/intel.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { botInfiltrateTarget, botLairCandidates, botProvUndefended } from '../../src/engine/bots/missions.ts';
import { botBeatableLairIn, botCastPlan } from '../../src/engine/bots/spellcraft.ts';
import { botTheLairsItsMapShows } from '../../src/engine/bots/specialists.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Realm 0 holds the middle province; a province next to it (in its view, live), and a province out of its sight with a
 *  neighbour further out of it (neither is realm 0's nor next to its land). */
function stage() {
  const b = aBotBoard(SEED);
  b.G.turn = 10;
  b.own(b.X, 0);
  const beside = b.must(b.ring1[0], 'a province next to the middle');
  const outOfSight = (p: (typeof b.G.world.provinces)[number]) =>
    p.terrain !== 'sea' && p.owner !== 0 && !b.nbrs(p).some((q) => q.owner === 0);
  const farOff = b.must(
    b.G.world.provinces.find((p) => outOfSight(p) && b.nbrs(p).some(outOfSight)),
    'a province out of sight',
  );
  const outer = b.must(b.nbrs(farOff).find(outOfSight), 'a province beside it, out of sight');
  const G = b.state();
  upgradeGameState(G);
  return { b, G, beside, farOff, outer, me: b.must(b.G.players[0], 'realm 0') };
}

describe("the bots' province checks read the world as the last turn ended", () => {
  test('a province it sees: its holder, wealth and levies as the view gives them', () => {
    const { b, G, beside } = stage();
    beside.tax = 2;
    beside['armyTypes'] = ['Men-at-Arms'];
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: the realm's view still shows the middle its own and the province beside it unheld
    b.own(b.X, 1);
    b.own(beside, 1);
    beside.tax = 5;
    beside['armyTypes'] = ['Archers'];
    beside.terrain = 'hills';
    const belief = botBelief(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[beside.id]);
    expect(belief?.owner, 'the holder').toBeNull();
    expect(belief?.tax, 'the wealth').toBe(2);
    expect(belief?.armyTypes, 'the levies').toEqual(['Men-at-Arms']);
    expect(belief?.terrain, 'the land').toBe('plain');
    expect(
      botMapAsKnown(theInputAComputerRealmPlansFrom(G, 0), 0)[beside.id]?.owner,
      'the holder on its map',
    ).toBeNull();
  });

  test('a province beside only a hero of its own: the holder and wealth as its memory last saw them (B-17cb), the land as its map draws it (R-043)', () => {
    const { b, G, farOff, outer, me } = stage();
    b.hero({ player: 0, at: farOff });
    outer.tax = 6;
    b.own(outer, 2);
    // its memory of the province beside: last seen on turn 8, held by realm 1 and poorer
    me['_provMemory'] = { [String(outer.id)]: { turn: 8, terrain: 'plain', owner: 1, tax: 3, armyTypes: ['Archers'] } };
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    outer.terrain = 'forest';
    const belief = botBelief(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[outer.id]);
    expect(belief?.owner, 'the holder, as last seen').toBe(1);
    expect(belief?.tax, 'the wealth, as last seen').toBe(3);
    expect(belief?.armyTypes, 'the levies, as last seen').toEqual(['Archers']);
    // the land as its map drew it as the last turn ended, not as it stands now (B-17cg: no read of the world as it stands)
    expect(belief?.terrain, 'the land, as its map draws it').toBe('plain');
    expect(botMapAsKnown(theInputAComputerRealmPlansFrom(G, 0), 0)[outer.id], 'its map').toEqual({
      terrain: 'plain',
      owner: 1,
    });
  });

  test('a province beside only a hero of its own, never seen before: no holder on its map (B-17cb)', () => {
    const { b, G, farOff, outer } = stage();
    b.hero({ player: 0, at: farOff });
    b.own(outer, 2);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    expect(
      botMapAsKnown(theInputAComputerRealmPlansFrom(G, 0), 0)[outer.id]?.owner,
      'no holder its report gives',
    ).toBeUndefined();
  });

  test('a province it has visited: its holder and wealth as the view gives them now, not as its memory last saw them (B-17cd)', () => {
    const { b, G, farOff, me } = stage();
    farOff['visitedBy'] = [0];
    farOff.tax = 3;
    b.own(farOff, 1); // held by realm 1 as the last turn ended
    me['_provMemory'] = { [String(farOff.id)]: { turn: 8, terrain: 'plain', owner: null, tax: 1, armyTypes: [] } };
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const belief = botBelief(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[farOff.id]);
    expect({ owner: belief?.owner, tax: belief?.tax, live: belief?.live }, 'its picture of it').toEqual({
      owner: 1,
      tax: 3,
      live: false,
    });
    expect(botMapAsKnown(theInputAComputerRealmPlansFrom(G, 0), 0)[farOff.id]?.owner, 'its holder on its map').toBe(1);
  });

  test('a province it remembers or visited, a feature it discovered and the graves it knows of, as the view gives them', () => {
    const { b, G, farOff, me } = stage();
    const feature = { name: 'The Old Barrow', cleared: false, discoveredBy: [] as number[] };
    b.X['features'] = [feature];
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: a memory of the far province, a visit there, the barrow found and graves learned of
    me['_provMemory'] = { [String(farOff.id)]: { turn: 10, terrain: 'plain', owner: 1, tax: 3, armyTypes: [] } };
    feature.discoveredBy.push(0);
    farOff['visitedBy'] = [0];
    me['_graveIntel'] = { [String(farOff.id)]: { turn: 10 } };
    expect(
      botBelief(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[farOff.id]),
      'the far province, unknown to it',
    ).toBeNull();
    expect(botMapAsKnown(theInputAComputerRealmPlansFrom(G, 0), 0)[farOff.id], 'the far province on its map').toEqual({
      terrain: null,
      owner: undefined,
    });
    expect(
      botKnownFeatures(theInputAComputerRealmPlansFrom(G, 0), G.world.provinces[b.X.id]),
      'the barrow, not yet found',
    ).toEqual([]);
    expect(botKnowsGraves(theInputAComputerRealmPlansFrom(G, 0), farOff.id), 'the graves, not yet known').toBe(false);
  });

  /** A feature as the bots know it from the realm's view (R-043): its name, and the rest as its report lists them. */
  const asTheBotsKnowIt = (name: string, ritualSite = false) => ({
    name,
    cleared: false,
    ritualSite,
    barrow: false,
    monster: null,
    tier: null,
    rumourOdds: null,
    pickedClean: false,
  });
  test('a feature it had discovered: the feature as its view lists it', () => {
    const { b, G } = stage();
    const hidden = { name: 'A Hidden Lair', cleared: false, discoveredBy: [] as number[] };
    const found = { name: 'A Found Shrine', cleared: false, discoveredBy: [0] };
    b.X['features'] = [hidden, found];
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const known = botKnownFeatures(theInputAComputerRealmPlansFrom(G, 0), G.world.provinces[b.X.id]);
    expect(known, 'the shrine, as its view lists it').toEqual([asTheBotsKnowIt(found.name)]);
  });

  test('a feature its view lists but it never discovered: explored to the full, or a ritual site of its own land (B-17cd)', () => {
    const { b, G } = stage();
    const explored = { name: 'A Mapped Cave', cleared: false, discoveredBy: [] as number[] };
    const rite = { name: 'A Standing Stone', cleared: false, ritualSite: true, discoveredBy: [] as number[] };
    G.world.provinces.forEach((p) => {
      p.features = []; // no other lair anywhere: the search reaches past the middle, to lairs the seed's world left
    });
    b.X['features'] = [explored, rite];
    b.X['exploredBy'] = { '0': 100 };
    const hero = b.hero({ player: 0, at: b.X });
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    expect(
      botKnownFeatures(theInputAComputerRealmPlansFrom(G, 0), G.world.provinces[b.X.id]),
      'both, as its report lists them',
    ).toEqual([asTheBotsKnowIt(explored.name), asTheBotsKnowIt(rite.name, true)]);
    const him = b.must(
      G.characters.find((c) => c.id === hero.id),
      'its hero',
    );
    expect(
      botLairCandidates(theInputAComputerRealmPlansFrom(G, 0), him, 4).map((x) => x.f.name),
      'the cave its exploring revealed, a lair to clear',
    ).toEqual(['A Mapped Cave']);
  });

  test('the lairs its exploring revealed: counted for the court, and a lair its hero may raid (B-17cd)', () => {
    const { b, G } = stage();
    const hero = b.hero({ player: 0, at: b.X });
    const aLair = (name: string, band?: number) => ({
      name,
      cleared: false,
      discoveredBy: [] as number[],
      monster: { hp: 10, power: 'Weak' },
      ...(band ? { _rumourOdds: { 0: { charId: hero.id, turn: G.turn, band } } } : {}),
    });
    const lairs = [aLair('A Mapped Den', 200), ...['B', 'C', 'D', 'E'].map((k) => aLair(`Mapped Den ${k}`))];
    G.world.provinces.forEach((p) => {
      p.features = []; // no other lair anywhere
    });
    b.X['features'] = lairs;
    b.X['exploredBy'] = { '0': 100 }; // explored to the full: its report lists every one, though none is discovered
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const him = b.must(
      G.characters.find((c) => c.id === hero.id),
      'its hero',
    );
    expect(botTheLairsItsMapShows(theInputAComputerRealmPlansFrom(G, 0)), 'every lair its report lists').toBe(
      lairs.length,
    );
    expect(
      botBeatableLairIn(theInputAComputerRealmPlansFrom(G, 0), him, G.world.provinces[b.X.id]),
      'the den its hero has a rumour on, though only its exploring revealed it',
    ).toBe(0);
  });

  test("a visited province's guess at its defence: the holder as the view shows it", () => {
    const { b, G, farOff, me } = stage();
    farOff.tax = 1; // a poor province: the band guesses one or two units, not seven
    farOff.neutralDefenders = Array.from({ length: 7 }, (_, k) => ({
      type: 'Men-at-Arms',
      quality: 'Regular',
      race: 'Human',
      unitName: `Fenmoor Watch ${String(k)}`,
    }));
    farOff['visitedBy'] = [0];
    me['_provMemory'] = { [String(farOff.id)]: { turn: 8, terrain: 'plain', owner: null, tax: 1, armyTypes: [] } };
    b.own(farOff, 1); // held by realm 1 as the last turn ended, though the realm remembers it unheld
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const before = botGuessDefence(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[farOff.id]);
    b.own(farOff, null); // after the last turn ended: unheld, with its seven defenders, but not in the realm's view
    expect(
      botGuessDefence(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[farOff.id]),
      'the guess, as its view gives it still (a rival’s garrison, B-17cd)',
    ).toBe(before);
    farOff.neutralDefenders = [];
    expect(
      botGuessDefence(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[farOff.id]),
      'the guess, which counts no defenders',
    ).toBe(before);
  });

  test("a rival's province it has visited: its garrison as its order forms list it, not a guess from its wealth (B-17cd)", () => {
    const { b, G, farOff, outer } = stage();
    const aCompany = (k: number) => ({
      type: 'Men-at-Arms',
      quality: 'Veteran',
      race: 'Human',
      unitName: `Harrowgate Guard ${String(k)}`,
    });
    for (const p of [farOff, outer]) {
      p['visitedBy'] = [0];
      p.tax = 9; // rich: the band would guess three or four companies
      b.own(p, 1);
    }
    farOff.garrisonArmies = [aCompany(1), aCompany(2)];
    outer.garrisonArmies = [];
    // a Good holder: its garrison defends its own land the stronger (Shield of the Realm), as a garrison weighed for
    // another holder would not
    b.must(G.players[1], 'realm 1').alignment = 'Good';
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const garrisoned = b.must(G.world.provinces[farOff.id], 'the garrisoned province');
    const theTwo = [aCompany(1), aCompany(2)].map(({ type, quality, race }) => ({ type, quality, race }));
    const asWeighed =
      botBattleForce(theInputAComputerRealmPlansFrom(G, 0), null, theTwo, garrisoned.terrain, {
        defending: true,
        ownerPi: 1,
        theOwnerOfTheProvinceItDefends: 1,
        viewerPi: 0,
      }) * BOT_DEF_BONUS;
    garrisoned.garrisonArmies = []; // after the last turn ended: marched off, but not in the realm's view
    expect(
      botGuessDefence(theInputAComputerRealmPlansFrom(G, 0), 0, garrisoned),
      'the two companies its view lists',
    ).toBe(asWeighed);
    expect(
      botGuessDefence(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[outer.id]),
      'an empty garrison: none to weigh',
    ).toBe(0);
  });

  test("a visited province's guard: its own defenders, not an armed wanderer standing there (B-17bx)", () => {
    const { b, G, farOff, me } = stage();
    farOff.tax = 1;
    farOff.neutralDefenders = Array.from({ length: 2 }, (_, k) => ({
      type: 'Men-at-Arms',
      quality: 'Regular',
      race: 'Human',
      unitName: `Fenmoor Watch ${String(k)}`,
    }));
    farOff['visitedBy'] = [0];
    me['_provMemory'] = { [String(farOff.id)]: { turn: 8, terrain: 'plain', owner: null, tax: 1, armyTypes: [] } };
    const deserter = b.hero({ player: null, at: farOff, troops: 4 }); // a hero of no realm, not the guard
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const withHim = botGuessDefence(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[farOff.id]);
    farOff.characters = farOff.characters.filter((id) => id !== deserter.id);
    expect(withHim, 'the deserter: not counted').toBe(
      botGuessDefence(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[farOff.id]),
    );
  });

  test("a province only spied, never held nor visited: no guard shown, so an infiltrator's check reads none (B-17bx)", () => {
    const { G, farOff: spied, me } = stage();
    me['_spiedProvincesThisTurn'] = [spied.id]; // its spies saw it in the turn just ended
    spied.neutralDefenders = [{ type: 'Men-at-Arms', quality: 'Regular', race: 'Human', unitName: 'Ashford Watch' }];
    spied['npcArmies'] = 1;
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    expect(
      botProvUndefended(theInputAComputerRealmPlansFrom(G, 0), G.world.provinces[spied.id]),
      'its defenders: not in the report',
    ).toBe(true);
  });

  test("a guard's chieftain where it doesn't hold the province: the assumed profile, not his Tactical (B-17bx)", () => {
    const { b, G, farOff } = stage();
    farOff['visitedBy'] = [0];
    const chieftain = b.hero({ player: null, at: farOff, troops: 3, skills: { tactical: 5 } });
    chieftain['_isNeutralGuard'] = true;
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const asSaved = b.must(
      G.characters.find((c) => c.id === chieftain.id),
      'the chieftain',
    );
    const weighed = () =>
      botBattleForce(theInputAComputerRealmPlansFrom(G, 0), asSaved, asSaved.armies, 'plain', {
        defending: true,
        viewerPi: 0,
      });
    const withHisTactical = weighed();
    asSaved.skills = { tactical: 0 };
    expect(withHisTactical, 'his Tactical 5: not read').toBe(weighed());
  });

  test('graves in sight but not in its grave lore: no Skeletal Armies; with the lore, the spell (B-17bz)', () => {
    const { b, G, me } = stage();
    me['alignment'] = 'Undead';
    const king = b.hero({ player: 0, at: b.X, king: true, skills: { necromancy: 1 } });
    b.X['battleGraves'] = [{ type: 'Men-at-Arms', quality: 'Regular', race: 'Human', unitName: 'A fallen company' }];
    const asked = () => {
      const k = b.must(
        G.characters.find((c) => c.id === king.id),
        'the king',
      );
      const here = G.world.provinces[b.X.id];
      return {
        cast: botCastPlan(theInputAComputerRealmPlansFrom(G, 0), k, here, null).some(
          (o) => o.desc === 'Cast Skeletal Armies',
        ),
      };
    };
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    expect(asked(), 'no lore: the graves in sight are not read').toEqual({ cast: false });
    me['_graveIntel'] = { [String(b.X.id)]: { turn: 9, detail: null, detailTurn: null, detailPartial: false } };
    G.turn = 11; // a new turn, so the world is kept afresh with the lore in it
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    expect(asked(), 'its lore of them').toEqual({ cast: true });
  });

  test("an infiltrator's choice: graves as its lore counted them, not as they lie in sight now (B-17bz)", () => {
    const { b, G, me } = stage();
    const necromancer = b.hero({ player: 0, at: b.X, skills: { necromancy: 2 } });
    const [few, many] = [b.must(b.ring1[0], 'a province beside'), b.must(b.ring1[1], 'another province beside')];
    for (const p of [few, many]) {
      b.own(p, null);
      p.tax = 2;
    }
    const aFallenCompany = { type: 'Men-at-Arms', quality: 'Regular', race: 'Human', unitName: 'A fallen company' };
    few['battleGraves'] = Array.from({ length: 6 }, () => aFallenCompany); // dug since its lore counted one
    me['_spiedProvincesThisTurn'] = [few.id, many.id];
    const theLore = (n: number) => ({
      turn: 9,
      detail: [{ k: 'Regular Men-at-Arms', n }],
      detailTurn: 9,
      detailPartial: false,
    });
    me['_graveIntel'] = { [String(few.id)]: theLore(1), [String(many.id)]: theLore(4) };
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const k = b.must(
      G.characters.find((c) => c.id === necromancer.id),
      'the necromancer',
    );
    expect(
      botInfiltrateTarget(theInputAComputerRealmPlansFrom(G, 0), k, 'necromancy', 4)?.P.id,
      'the province its lore counts more dead in',
    ).toBe(many.id);
  });

  test('a province beside one it has visited: its land and wealth as its order forms give them, its holder as last seen (B-17cd)', () => {
    const { b, G, farOff, outer, me } = stage();
    const outOfSight = (p: (typeof b.G.world.provinces)[number]) =>
      p.owner !== 0 && !b.nbrs(p).some((q) => q.owner === 0);
    const neverSeen = b.must(
      b.nbrs(farOff).find((p) => p.id !== outer.id && outOfSight(p)),
      'another province beside the visited one',
    );
    farOff['visitedBy'] = [0];
    outer.tax = 6;
    outer.terrain = 'hills';
    outer['armyTypes'] = ['Archers'];
    b.own(outer, 2);
    neverSeen.terrain = 'forest';
    // its memory of the province beside: last seen on turn 8, held by realm 1, plain and poorer
    me['_provMemory'] = {
      [String(outer.id)]: { turn: 8, terrain: 'plain', owner: 1, tax: 3, armyTypes: ['Men-at-Arms'] },
    };
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    outer.tax = 9; // after the last turn ended: not in the realm's view
    const belief = botBelief(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[outer.id]);
    expect(
      { terrain: belief?.terrain, tax: belief?.tax, armyTypes: belief?.armyTypes, owner: belief?.owner },
      'its land, wealth and levies now; its holder as last seen',
    ).toEqual({ terrain: 'hills', tax: 6, armyTypes: ['Archers'], owner: 1 });
    expect(botMapAsKnown(theInputAComputerRealmPlansFrom(G, 0), 0)[outer.id], 'its map').toEqual({
      terrain: 'hills',
      owner: 1,
    });
    expect(
      botMapAsKnown(theInputAComputerRealmPlansFrom(G, 0), 0)[neverSeen.id],
      "one never seen before: a blank, as the player's map draws it",
    ).toEqual({
      terrain: null,
      owner: undefined,
    });
    expect(
      botBelief(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[neverSeen.id]),
      'one never seen before: nothing to reason on',
    ).toBeNull();
  });

  test('the province where the rival its Clairvoyance watched last turn stands: on its map as it was then (B-17cd)', () => {
    const { b, G, farOff, me } = stage();
    const watched = b.hero({ player: 1, at: farOff });
    me['_clairCharThisTurn'] = watched.id;
    farOff.tax = 5;
    b.own(farOff, 1);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    me['_clairCharThisTurn'] = null; // the turn's start clears the watch
    farOff.tax = 8; // after the last turn ended: richer, and taken by realm 2, but not in the realm's view
    b.own(farOff, 2);
    const belief = botBelief(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[farOff.id]);
    expect({ owner: belief?.owner, tax: belief?.tax }, 'its holder and wealth, as its map showed them').toEqual({
      owner: 1,
      tax: 5,
    });
    expect(botMapAsKnown(theInputAComputerRealmPlansFrom(G, 0), 0)[farOff.id]?.owner, 'its holder on its map').toBe(1);
  });

  test('a province another realm cloaked with Illusory Terrain: its false land, as its map, report and order forms give it (R-141)', () => {
    const { G, beside, farOff } = stage();
    beside.terrain = 'forest';
    beside['_illusoryTerrain'] = { caster: 1, fake: 'desert', appliedTurn: 10 };
    farOff['visitedBy'] = [0];
    farOff.terrain = 'hills';
    farOff['_illusoryTerrain'] = { caster: 1, fake: 'sea', appliedTurn: 10 };
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const sees = (pi: number, p: typeof beside) => ({
      belief: botBelief(theInputAComputerRealmPlansFrom(G, pi), pi, G.world.provinces[p.id])?.terrain,
      map: botMapAsKnown(theInputAComputerRealmPlansFrom(G, pi), pi)[p.id]?.terrain,
    });
    expect(sees(0, beside), 'beside its land').toEqual({ belief: 'desert', map: 'desert' });
    expect(sees(0, farOff), 'a province it has visited').toEqual({ belief: 'sea', map: 'sea' });
  });
});
