// A realm that conceded leaves the world at a turn's start, once (R-576 to R-579). Every province it holds is neutral
// again, its capital too: the units there with no hero stay as its defenders, a province with none stands empty, its
// Terror, holy ground and Wonder's ward go, and a rival's host at war there goes on fighting for it. A hero leading units
// on its land is that province's local chieftain, the one with the largest army where several are; any other hero
// wanders. Units outside its land are mercenaries, but skeletal ones crumble and a Wild Hunt's beasts go back to the
// wild. At sea, those in a sea it holds stay and the rest come ashore first. Its king is gone wherever he is and whatever
// he awaited, its fallen stay dead, those it holds captive go home unransomed and those it charmed go back, its heroes held captive or charmed end as wanderers, and its gold, treaties, wars
// and crusades end. A realm that conceded turns ago is settled too, no realm twice, and two that leave together leave
// the same world whichever is read first.
// Level 1 (unit): the step called directly on a world the engine makes from a fixed seed. Not lower: it writes the world
// (provinces, heroes, bands, relations), which a static test can't run. Not higher: where it stands in the turn, and the
// ways a realm concedes, are the scenario test's
// (tests/scenario/a-realm-that-concedes-leaves-the-world-before-any-hero-moves.test.ts).
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { getNeighborsP } from '../../src/engine/world/map-helpers.ts';
import type { TurnContext as TheEnginesTurnContext } from '../../src/engine/turn/context.ts';
import { theRansomsArePaidAtTheTurnsStart } from '../../src/engine/heroes/ransom-a-captive-paid-for-freed-or-released.ts';
import {
  aCharmedHeroWhoseRealmLeftTheWorldWanders,
  everyRealmThatConcededLeavesTheWorld,
} from '../../src/engine/turn/a-realm-that-conceded-leaves-the-world-its-king-heroes-units-and-land.ts';
import { theWordsOf } from '../../src/views/prose/the-words-of-each-line.ts';
import {
  aWorld,
  companies,
  own,
  place,
  theTurnsContext,
  type Character,
  type Company,
  type Province,
  type World,
} from '../lib/a-battle-called-directly.ts';

const SEED = 1;

/** The engine's own state, as the cases read what the older test types leave out. */
type Any = Record<string, unknown>;

const idsOfItsHeroes = (G: World, i: number) => (G.players[i] as Any)['heroes'] as number[];

/** Hollowmere (realm 0), which has conceded, and Brackmoor (realm 1). Hollowmere holds three lands (its capital the
 *  first) and one sea; `wild` is a land of nobody's and `openSea` a sea of nobody's. Its king and its heroes Aldric,
 *  Orla and Wulf stand in the capital, leading nobody. Nobody else stands in any of them. */
function aConcededRealm() {
  const G: World = aWorld(SEED);
  G.turn = 9;
  const g = G as unknown as Any;
  G.players.forEach((realm, i) => {
    Object.assign(realm, { alignment: 'Good', name: i === 0 ? 'Hollowmere' : 'Brackmoor', gold: 50 });
  });
  Object.assign(G.players[0] ?? {}, { conceded: true, concededTurn: 9 });
  const landsAndSeas = (sea: boolean) =>
    G.world.provinces.filter(
      (p) => (p.terrain === 'sea') === sea && !G.characters.some((c) => c.player === 1 && c.location === p.id),
    );
  for (const p of G.world.provinces.filter((x) => x.owner === 0)) own(G, p, null);
  const [capital, marsh, hill, wild, vale] = landsAndSeas(false).filter((p) => p.owner === null);
  const [heldSea, openSea] = landsAndSeas(true).filter((p) => p.owner === null);
  if (!capital || !marsh || !hill || !wild || !vale || !heldSea || !openSea) throw new Error('too small a world');
  for (const p of [capital, marsh, hill, heldSea]) own(G, p, 0);
  for (const p of [wild, vale, openSea]) own(G, p, null);
  // the guards of the staged provinces are gone
  for (const c of G.characters)
    if (c.player === null && [capital, marsh, hill, wild, vale, heldSea, openSea].some((p) => p.id === c.location))
      c.alive = false;
  const king = G.characters.find((c) => c.player === 0 && c.isKing);
  if (!king) throw new Error('no king');
  G.characters
    .filter((c) => c.player === 0 && c !== king)
    .forEach((c) => Object.assign(c, { player: null, alive: false }));
  (G.players[0] as Any)['heroes'] = [king.id];
  const aHero = (name: string, armies: Company[], where: Province, player: number | null = 0): Character => {
    const hero = {
      ...structuredClone(king),
      id: G.characters.length,
      name,
      isKing: false,
      player,
      armies,
      items: [],
      skills: { melee: 2 },
    } as Character;
    G.characters.push(hero);
    if (player !== null) idsOfItsHeroes(G, player).push(hero.id);
    place(G, hero, where);
    return hero;
  };
  Object.assign(king, { armies: [], items: [{ name: 'Crown of Ash' }] });
  place(G, king, capital);
  const aldric = aHero('Sir Aldric', [], capital);
  const orla = aHero('Dame Orla', [], capital);
  const wulf = aHero('Wulf', [], capital);
  Object.assign(g, { heroGraveyard: [], mercenaries: [], turnOrders: {} });
  const tc = theTurnsContext(G) as unknown as TheEnginesTurnContext;
  const leaves = () => {
    everyRealmThatConcededLeavesTheWorld(tc);
  };
  return { G, g, tc, king, aldric, orla, wulf, capital, marsh, hill, wild, vale, heldSea, openSea, aHero, leaves };
}
type S = ReturnType<typeof aConcededRealm>;
const names = (units: readonly Company[] | undefined) => (units ?? []).map((u) => u.unitName).sort();
const bands = (s: S, p?: Province) =>
  (s.G.mercenaries ?? []).filter((m) => !p || m.location === p.id).map((m) => m.unitName);
const realm = (s: S, i = 0) => s.G.players[i] as Any;
const lines = (s: S) => s.tc.turnLog.map((l) => ({ ...l, words: theWordsOf(l.fact) }));
const toTheWorld = (s: S) => lines(s).filter((l) => l.audience?.seen === 'world');

describe('its land is neutral again (R-576)', () => {
  test('every province it holds, its capital too, belongs to nobody', () => {
    const s = aConcededRealm();
    s.leaves();
    expect([s.capital, s.marsh, s.hill, s.heldSea].map((p) => p.owner)).toEqual([null, null, null, null]);
    expect(realm(s)['provinces']).toEqual([]);
  });
  test('the units there with no hero stay as its neutral defenders, led by nobody', () => {
    const s = aConcededRealm();
    s.marsh.garrisonArmies = companies('Militia', 3, 'Average');
    s.leaves();
    expect(names(s.marsh.neutralDefenders)).toEqual(['Militia 1', 'Militia 2', 'Militia 3']);
    expect(s.marsh).toMatchObject({ npcArmies: 3, garrisonArmies: [], _leaderlessDefenders: true });
  });
  test('an empty province stays empty: no defenders are made for it', () => {
    const s = aConcededRealm();
    s.leaves();
    expect(s.hill).toMatchObject({ neutralDefenders: [], npcArmies: 0 });
    expect(s.hill['_leaderlessDefenders']).toBeUndefined();
  });
  test('its Terror, its holy ground and its Wonder’s ward go, and no line says its holy ground was captured', () => {
    const s = aConcededRealm();
    Object.assign(s.marsh, { _terrorStacks: 2, _terrorTurn: 8, _terrorisedBy: 1, _terrorPct: 20 });
    realm(s)['consecratedProvIds'] = [s.capital.id];
    Object.assign(s.capital, {
      grandDesign: { owner: 0, name: 'The Round Table', alignment: 'Good', builtTurn: 5 },
      _blessWardTurn: 9,
      _blessWardBy: 0,
      _blessWardPct: 100,
    });
    s.leaves();
    expect(s.marsh['_terrorStacks'] ?? 0).toBe(0);
    expect(realm(s)['consecratedProvIds']).toEqual([]);
    expect(s.capital['_blessWardTurn']).toBeUndefined();
    expect(s.capital['grandDesign']).toBeDefined(); // it stands there still, and serves no realm
    expect(lines(s).map((l) => l.fact.kind)).not.toContain('a consecration is broken as its province is captured');
  });
  test('a rival’s host at war there stays and goes on fighting for it; an ally’s stands there in peace', () => {
    const s = aConcededRealm();
    s.marsh.garrisonArmies = companies('Militia', 2, 'Average');
    s.capital.garrisonArmies = companies('Militia', 2, 'Average');
    const foe = s.aHero('Envoy Hale', companies('Knights', 4, 'Average'), s.marsh, 1);
    s.G.relations = { '0-1': 'enemy' };
    s.leaves();
    expect(foe).toMatchObject({ location: s.marsh.id, player: 1 });
    expect(names(foe.armies)).toHaveLength(4);
    expect(s.marsh).toMatchObject({ owner: null, _battleUnresolved: true, _battleBegunBy: 1 });

    const t = aConcededRealm();
    const friend = t.aHero('Envoy Hale', companies('Knights', 4, 'Average'), t.marsh, 1);
    t.G.relations = { '0-1': 'allied' };
    t.leaves();
    expect(friend.location).toBe(t.marsh.id);
    expect(t.marsh['_battleUnresolved']).toBeUndefined();
  });
});

describe('its heroes and its units (R-577)', () => {
  test('a hero leading no units wanders where he stands, on its land or off it, with his items', () => {
    const s = aConcededRealm();
    place(s.G, s.orla, s.wild);
    s.aldric.items = [{ name: 'Ring of Dawn' }];
    s.leaves();
    for (const h of [s.aldric, s.orla])
      expect(h).toMatchObject({ player: null, alive: true, _isNeutralGuard: false, _releasedTurn: 9, _releasedBy: 0 });
    expect(s.aldric).toMatchObject({ location: s.capital.id, items: [{ name: 'Ring of Dawn' }] });
    expect(s.orla.location).toBe(s.wild.id);
    expect(idsOfItsHeroes(s.G, 0).filter((id) => id !== s.king.id)).toEqual([]);
  });
  test('a hero leading units on its land is that province’s local chieftain, with them and the garrison', () => {
    const s = aConcededRealm();
    place(s.G, s.aldric, s.marsh);
    s.aldric.armies = companies('Knights', 2, 'Crack');
    s.marsh.garrisonArmies = companies('Militia', 1, 'Green');
    s.leaves();
    expect(s.aldric).toMatchObject({ player: null, _isNeutralGuard: true, location: s.marsh.id });
    expect(names(s.aldric.armies)).toEqual(['Knights 1', 'Knights 2', 'Militia 1']);
    expect(names(s.marsh.neutralDefenders)).toEqual(['Knights 1', 'Knights 2', 'Militia 1']);
    expect(s.marsh).toMatchObject({ npcArmies: 3, garrisonArmies: [] });
    expect(s.marsh['_leaderlessDefenders']).toBeUndefined();
  });
  test('of several, the one with the largest army is chieftain; the others wander, their units his', () => {
    const s = aConcededRealm();
    for (const h of [s.aldric, s.orla]) place(s.G, h, s.marsh);
    s.aldric.armies = companies('Knights', 1, 'Elite');
    s.orla.armies = companies('Militia', 2, 'Green');
    s.leaves();
    expect(s.orla).toMatchObject({ _isNeutralGuard: true });
    expect(names(s.orla.armies)).toEqual(['Knights 1', 'Militia 1', 'Militia 2']);
    expect(s.aldric).toMatchObject({ player: null, _isNeutralGuard: false, armies: [], location: s.marsh.id });
    expect(bands(s)).toEqual([]);
  });
  test('as many units each: the stronger army’s leader is chieftain', () => {
    const s = aConcededRealm();
    for (const h of [s.aldric, s.orla]) place(s.G, h, s.marsh);
    s.aldric.armies = companies('Militia', 2, 'Green');
    s.orla.armies = companies('Knights', 2, 'Elite');
    s.leaves();
    expect([s.aldric['_isNeutralGuard'], s.orla['_isNeutralGuard']]).toEqual([false, true]);
  });
  test('a hero leading units anywhere else wanders, and they are mercenaries there, each as it was', () => {
    const s = aConcededRealm();
    place(s.G, s.aldric, s.wild);
    s.aldric.armies = companies('Knights', 2, 'Crack', 'Dwarf');
    s.leaves();
    expect(s.aldric).toMatchObject({ player: null, _isNeutralGuard: false, armies: [], location: s.wild.id });
    expect(s.G.mercenaries).toMatchObject([
      { type: 'Knights', quality: 'Crack', race: 'Dwarf', unitName: 'Knights 1', location: s.wild.id, isSea: false },
      { type: 'Knights', quality: 'Crack', race: 'Dwarf', unitName: 'Knights 2', location: s.wild.id, isSea: false },
    ]);
    expect(s.wild.neutralDefenders).toEqual([]);
  });
  test('the host a fallen commander left on the field: defenders on its land, mercenaries off it', () => {
    const s = aConcededRealm();
    place(s.G, s.aldric, s.marsh);
    place(s.G, s.orla, s.wild);
    Object.assign(s.aldric, { alive: false, _leaderlessHost: true, armies: companies('Militia', 1, 'Average') });
    Object.assign(s.orla, { alive: false, _leaderlessHost: true, armies: companies('Knights', 1, 'Average') });
    s.leaves();
    expect(names(s.marsh.neutralDefenders)).toEqual(['Militia 1']);
    expect(bands(s, s.wild)).toEqual(['Knights 1']);
    expect([s.aldric, s.orla].map((h) => [h.alive, h.armies])).toEqual([
      [false, []],
      [false, []],
    ]);
  });
  test('skeletal units hold its land as any others, and crumble outside it; a Wild Hunt’s beasts go back to the wild', () => {
    const s = aConcededRealm();
    const bones = () => companies('Militia', 1, 'Average').map((u) => ({ ...u, unitName: 'Bones', _isSkeletal: true }));
    const wolves = () =>
      companies('Wolves', 1, 'Average').map((u) => ({ ...u, unitName: 'Wolves', _wildHuntUntilTurn: 10 }));
    s.marsh.garrisonArmies = bones();
    place(s.G, s.aldric, s.wild);
    s.aldric.armies = [...bones(), ...wolves(), ...companies('Knights', 1, 'Average')];
    place(s.G, s.orla, s.hill);
    s.orla.armies = wolves(); // the beasts alone: she leads no units once they go
    s.leaves();
    expect(names(s.marsh.neutralDefenders)).toEqual(['Bones']);
    expect(bands(s)).toEqual(['Knights 1']);
    expect(s.orla).toMatchObject({ _isNeutralGuard: false, armies: [] });
    expect(s.hill.neutralDefenders).toEqual([]);
  });
});

describe('at sea (R-577)', () => {
  test('in a sea it holds, the hero with the largest army is chieftain there, and one leading nobody comes ashore', () => {
    const s = aConcededRealm();
    for (const h of [s.aldric, s.orla]) place(s.G, h, s.heldSea);
    s.aldric.armies = companies('War Galleys', 2, 'Average');
    s.leaves();
    expect(s.aldric).toMatchObject({ _isNeutralGuard: true, location: s.heldSea.id });
    expect(names(s.heldSea.neutralDefenders)).toEqual(['War Galleys 1', 'War Galleys 2']);
    expect(s.orla).toMatchObject({ player: null, _isNeutralGuard: false });
    expect(s.G.world.provinces[s.orla.location]?.terrain).not.toBe('sea');
  });
  test('in any other sea they come ashore on the nearest land: chieftain on its own, mercenaries on another’s', () => {
    const s = aConcededRealm();
    place(s.G, s.aldric, s.openSea);
    s.aldric.armies = companies('War Galleys', 1, 'Average');
    // the shores of that sea are nobody's
    s.leaves();
    const shore = s.G.world.provinces[s.aldric.location];
    expect(shore?.terrain).not.toBe('sea');
    expect(s.aldric).toMatchObject({ player: null, _isNeutralGuard: shore?.neutralDefenders?.length === 1 });

    // told apart: the same landing with every land its own, then with none
    for (const itsOwn of [true, false]) {
      const t = aConcededRealm();
      t.G.world.provinces
        .filter((p) => p.terrain !== 'sea' && p.owner !== 1)
        .forEach((p) => {
          own(t.G, p, itsOwn ? 0 : null);
        });
      place(t.G, t.aldric, t.openSea);
      t.aldric.armies = companies('War Galleys', 1, 'Average');
      const touches = getNeighborsP<Province>(t.openSea, t.G.world.cols, t.G.world.rows, t.G.world.provinces).filter(
        (p) => p.terrain !== 'sea' && p.owner !== 1,
      );
      t.leaves();
      expect(touches.length === 0 || touches.some((p) => p.id === t.aldric.location)).toBe(true);
      expect(t.aldric['_isNeutralGuard']).toBe(itsOwn);
      expect(bands(t)).toEqual(itsOwn ? [] : ['War Galleys 1']);
    }
  });
});

describe('its king is gone, and its fallen stay dead (R-578)', () => {
  test('he leaves with his items, and no grave; the units he led hold its land, or are mercenaries off it', () => {
    for (const onItsLand of [true, false]) {
      const s = aConcededRealm();
      place(s.G, s.king, onItsLand ? s.marsh : s.wild);
      s.king.armies = companies('Knights', 2, 'Average');
      s.leaves();
      expect(s.king).toMatchObject({ alive: false, armies: [], items: [] });
      expect(s.g['heroGraveyard']).toEqual([]);
      expect(names(s.marsh.neutralDefenders)).toEqual(onItsLand ? ['Knights 1', 'Knights 2'] : []);
      expect(bands(s, s.wild)).toEqual(onItsLand ? [] : ['Knights 1', 'Knights 2']);
    }
  });
  test('captive, at sea, fallen and due to return, or waiting to rise by Lichdom, he is gone too', () => {
    const states: ((s: S) => void)[] = [
      (s) => (s.king['captive'] = { realm: 1, captor: 0, turn: 8 }),
      (s) => {
        place(s.G, s.king, s.openSea);
      },
      ...['_divineReturn', '_lichReturn'].map((mark) => (s: S) => {
        Object.assign(s.king, { alive: false, [mark]: true });
        realm(s)['_resurrectableMonarchId'] = s.king.id;
        s.g['heroGraveyard'] = [{ id: s.king.id, name: s.king.name, player: 0, _monarch: true, killedOnTurn: 8 }];
      }),
    ];
    for (const stage of states) {
      const s = aConcededRealm();
      stage(s);
      s.leaves();
      expect(s.king.alive).toBe(false);
      for (const mark of ['captive', '_divineReturn', '_lichReturn']) expect(s.king[mark]).toBeUndefined();
      expect(s.g['heroGraveyard']).toEqual([]);
      expect(realm(s)['_resurrectableMonarchId']).toBeUndefined();
    }
  });
  test('a fallen hero of it stays dead: Divine Grace returns him no more', () => {
    const s = aConcededRealm();
    s.aldric.alive = false;
    s.g['heroGraveyard'] = [{ id: s.aldric.id, name: s.aldric.name, player: 0, killedOnTurn: 8 }];
    s.leaves();
    expect(s.aldric.alive).toBe(false);
    expect(s.g['heroGraveyard']).toMatchObject([{ id: s.aldric.id, _divineLost: true }]);
  });
  test('the souls an Undead realm held bound go free, and their realm is told', () => {
    const s = aConcededRealm();
    realm(s)['alignment'] = 'Undead';
    s.g['heroGraveyard'] = [{ id: 900, name: 'Brother Tamsin', player: 1, killedOnTurn: 5, _soulBoundBy: 0 }];
    s.leaves();
    expect(s.g['heroGraveyard']).toEqual([
      { id: 900, name: 'Brother Tamsin', player: 1, killedOnTurn: 5, _soulFreedOnTurn: 9 },
    ]);
    const told = lines(s).find((l) => l.words.includes('Brother Tamsin'));
    expect(told?.audience?.realms).toContain(1);
  });
});

describe('its heroes another realm holds (R-577)', () => {
  test('one held captive goes free where he stands, a wandering hero, and his captor is told', () => {
    const s = aConcededRealm();
    const captor = s.aHero('Envoy Hale', [], s.wild, 1);
    place(s.G, s.aldric, s.wild);
    s.aldric['captive'] = { realm: 1, captor: captor.id, turn: 8 };
    s.leaves();
    expect(s.aldric).toMatchObject({ player: null, location: s.wild.id, _isNeutralGuard: false });
    expect(s.aldric['captive']).toBeUndefined();
    const told = lines(s).find((l) => l.fact.kind === 'a captive wanders free as his realm concedes');
    expect(told?.audience?.realms).toEqual([1]);
    expect(told?.words).toContain('Sir Aldric');
  });
  test('one an enemy’s Charm holds is left to the charm; when it ends he wanders, and what he leads are mercenaries', () => {
    const s = aConcededRealm();
    place(s.G, s.aldric, s.wild);
    Object.assign(s.aldric, {
      player: 1,
      _charmTempControl: true,
      _charmOriginalPlayer: 0,
      armies: companies('Knights', 1, 'Average'),
    });
    s.leaves();
    expect(s.aldric).toMatchObject({ player: 1, armies: [{ unitName: 'Knights 1' }] });
    s.aldric.player = 0; // the charm ends (Early Winter gives him back to his own lord)
    aCharmedHeroWhoseRealmLeftTheWorldWanders(s.tc, s.aldric as never);
    expect(s.aldric).toMatchObject({ player: null, armies: [], location: s.wild.id });
    expect(bands(s, s.wild)).toEqual(['Knights 1']);
  });
});

describe('its dealings end (R-576)', () => {
  test('its gold, its alliances, its wars and the crusades on either side', () => {
    const s = aConcededRealm();
    s.G.relations = { '0-1': 'enemy' };
    s.g['theRealmsThatDeclaredEachWar'] = { '0-1': { by: [0], inTheTurn: 4 } };
    realm(s)['crusades'] = [{ against: 1, since: 4 }];
    realm(s, 1)['crusades'] = [{ against: 0, since: 4 }];
    s.leaves();
    expect(s.G.relations['0-1']).toBe('neutral');
    expect(s.g['theRealmsThatDeclaredEachWar']).toEqual({});
    expect(realm(s)).toMatchObject({ gold: 0, _eliminated: true, leftTheWorldOnTurn: 9 });
    expect(realm(s)['crusades']).toBeUndefined();
    expect(realm(s, 1)).toMatchObject({ gold: 50, crusades: [] });

    const t = aConcededRealm();
    t.G.relations = { '0-1': 'allied' };
    t.g['theTurnEachAllianceBegan'] = { '0-1': 4 };
    t.leaves();
    expect(t.G.relations['0-1']).toBe('neutral');
    expect(t.g['theTurnEachAllianceBegan']).toEqual({});
  });
});

describe('once, and every realm that has conceded (R-579)', () => {
  test('a realm that conceded turns ago leaves too; one still playing doesn’t', () => {
    const s = aConcededRealm();
    realm(s)['concededTurn'] = 3;
    const theRivals = structuredClone([realm(s, 1), s.G.characters.filter((c) => c.player === 1)]);
    s.leaves();
    expect(realm(s)).toMatchObject({ concededTurn: 3, leftTheWorldOnTurn: 9, provinces: [] });
    expect([realm(s, 1), s.G.characters.filter((c) => c.player === 1)]).toEqual(theRivals);
  });
  test('it happens once: the next turn changes nothing and tells nothing', () => {
    const s = aConcededRealm();
    s.marsh.garrisonArmies = companies('Militia', 2, 'Average');
    place(s.G, s.aldric, s.wild);
    s.aldric.armies = companies('Knights', 1, 'Average');
    s.leaves();
    s.G.turn = 10;
    const [after, told] = [structuredClone(s.G), s.tc.turnLog.length];
    s.leaves();
    expect(s.G).toEqual(after);
    expect(s.tc.turnLog).toHaveLength(told);
    expect(told).toBeGreaterThan(0);
  });
  test('two that leave together: neither presses the other, and each one’s captive of the other wanders', () => {
    const s = aConcededRealm();
    realm(s, 1)['conceded'] = true;
    s.G.relations = { '0-1': 'enemy' };
    const hale = s.aHero('Envoy Hale', companies('Knights', 2, 'Average'), s.marsh, 1);
    s.marsh.garrisonArmies = companies('Militia', 1, 'Average');
    place(s.G, s.aldric, s.marsh);
    s.aldric['captive'] = { realm: 1, captor: hale.id, turn: 8 };
    s.leaves();
    expect(s.G.players.map((p) => p.provinces)).toEqual([[], []]);
    expect(s.marsh['_battleUnresolved']).toBeUndefined();
    expect(names(s.marsh.neutralDefenders)).toEqual(['Militia 1']); // Hale's companies stood on another realm's land
    expect(bands(s, s.marsh)).toEqual(['Knights 1', 'Knights 2']);
    expect([hale, s.aldric].map((h) => h.player)).toEqual([null, null]);
    expect(s.G.characters.filter((c) => c.alive && c.player !== null)).toEqual([]);
  });
});

describe('the heroes of other realms it holds (R-580)', () => {
  /** Brackmoor's Sir Bren, held captive by Aldric of Hollowmere in the wild; Brackmoor holds the vale alone. */
  const aCaptiveOfIts = (captorsAlignment = 'Neutral') => {
    const s = aConcededRealm();
    realm(s)['alignment'] = captorsAlignment;
    for (const p of s.G.world.provinces.filter((x) => x.owner === 1)) own(s.G, p, null);
    own(s.G, s.vale, 1);
    place(s.G, s.aldric, s.wild);
    const bren = s.aHero('Sir Bren', [], s.wild, 1);
    bren['captive'] = { realm: 0, captor: s.aldric.id, turn: 8 };
    return { ...s, bren };
  };
  test('its captive goes home free, serving his realm still, and both realms are told; no gold moves', () => {
    for (const alignment of ['Neutral', 'Evil']) {
      const s = aCaptiveOfIts(alignment);
      s.leaves();
      expect(s.bren).toMatchObject({ player: 1, location: s.vale.id, locationName: s.vale.name });
      expect(s.bren['captive']).toBeUndefined();
      expect(realm(s, 1)['gold']).toBe(50);
      const told = lines(s).find((l) => l.words.includes('Sir Bren'));
      expect(told?.audience?.realms).toEqual([1, 0]);
      expect(told?.words).toContain(`goes home to ${s.vale.name} with no ransom`);
    }
  });
  test('a ransom his realm sent the same turn isn’t paid', () => {
    const s = aCaptiveOfIts();
    s.tc.ransomsToPay.set(1, [s.bren.id]);
    s.leaves();
    theRansomsArePaidAtTheTurnsStart(s.tc);
    expect(s.bren.location).toBe(s.vale.id);
    expect(s.G.players.map((_, i) => realm(s, i)['gold'] as number)).toEqual([0, 50]);
    expect(lines(s).map((l) => l.fact.kind)).not.toContain("a captive's ransom is paid");
  });
  test('if his own realm holds no land, he wanders where he stands', () => {
    const s = aCaptiveOfIts();
    own(s.G, s.vale, null);
    s.leaves();
    expect(s.bren).toMatchObject({ player: null, location: s.wild.id });
    expect(s.bren['captive']).toBeUndefined();
    const told = lines(s).find((l) => l.words.includes('Sir Bren'));
    expect(told?.audience?.realms).toEqual([1, 0]);
    expect(told?.words).toContain(`goes free in ${s.wild.name}, a wandering hero`);
  });
  test('a hero it charmed goes back to his own lord at once, and follows none of the orders it gave him', () => {
    const s = aCaptiveOfIts();
    delete s.bren['captive'];
    Object.assign(s.bren, {
      player: 0,
      _charmTempControl: true,
      _charmOriginalPlayer: 1,
      _charmedByPlayer: 0,
      _charmControlFrom: 0,
      _charmedForPhase: 0,
      armies: companies('Knights', 1, 'Average'),
    });
    s.g['turnOrders'] = { [s.bren.id]: [{ type: 'rest' }, null, null, null, null] };
    s.leaves();
    expect(s.bren).toMatchObject({ player: 1, location: s.wild.id, armies: [{ unitName: 'Knights 1' }] });
    for (const mark of [
      '_charmTempControl',
      '_charmOriginalPlayer',
      '_charmedByPlayer',
      '_charmControlFrom',
      '_charmedForPhase',
    ])
      expect(s.bren[mark]).toBeUndefined();
    expect(s.g['turnOrders']).toMatchObject({ [s.bren.id]: [null, null, null, null, null] });
    const told = lines(s).find((l) => l.words.includes('Sir Bren'));
    expect(told?.audience?.realms).toEqual([1]);
  });
  test('a hero it charmed whose own realm leaves with it wanders', () => {
    const s = aCaptiveOfIts();
    delete s.bren['captive'];
    Object.assign(s.bren, { player: 0, _charmTempControl: true, _charmOriginalPlayer: 1 });
    realm(s, 1)['conceded'] = true;
    s.leaves();
    expect(s.bren).toMatchObject({ player: null, location: s.wild.id });
    expect(s.bren['_charmTempControl']).toBeUndefined();
  });
});

describe('what is told', () => {
  test('the world reads one line that names no province; the realm reads what became of its own', () => {
    const s = aConcededRealm();
    place(s.G, s.aldric, s.marsh);
    s.aldric.armies = companies('Knights', 1, 'Average');
    s.leaves();
    expect(toTheWorld(s).map((l) => l.words)).toEqual([
      '\u{1F3F3} Hollowmere has left the world. Its king is gone, and its alliances and wars are over. Its provinces are neutral again, held by any units it left there. Its heroes serve it no longer.',
    ]);
    expect(toTheWorld(s)[0]?.provinceId).toBeNull();
    const its = lines(s).find((l) => l.fact.kind === 'a realm that conceded is told what became of its own');
    expect(its?.audience).toMatchObject({ realms: [0] });
    expect(its?.words).toContain(`Now local chieftains, guarding their provinces: Sir Aldric (${s.marsh.name}).`);
    expect(its?.words).toContain(`Dame Orla (${s.capital.name})`);
  });
});
