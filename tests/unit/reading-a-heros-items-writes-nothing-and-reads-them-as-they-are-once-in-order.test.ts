// Reading a hero's items writes nothing. `activeItems` (src/engine/items/equipment.ts), the one gate every effect read
// goes through (a hero's effective skill among them, `effSkillOf`), reads his items as they are once in order (an item
// he can't use off, each slot holding as many as it may: those he wears first, then the first others he carries) and
// writes nothing to him. They are put in order (`normaliseEquipment`) where a hero loses an item or puts one on, as
// a save is upgraded (`upgradeGameState`) and at the turn's end.
// What it checks: on a hero whose items are out of order (a third ring worn, a ring of another people worn, a charm of
// no slot marked worn, a helm carried with its slot free), frozen as a report reads him, `activeItems` and
// `effSkillOf` give what they give on a copy put in order, and nothing is written (a write to a frozen hero throws);
// the writer puts the copy in order, flag by flag; the save's upgrade puts every hero's items in order.
// Level 1 (unit): each is one function called on a staged hero or a staged save; a static test can't call them, and the
// matrix's heroes have their items in order whenever they are read.
import '../lib/the-whole-engine.ts';
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { activeItems } from '../../src/engine/items/equipment.ts';
import { effSkillOf } from '../../src/engine/heroes/skills-and-hp.ts';
import { normaliseEquipment } from '../../src/engine/rules-on-plain-values/the-items-a-hero-wears-each-slots-room-and-what-an-equip-items-order-puts-on.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';

type Obj = Record<string, unknown>;
const FIXTURE = fs.readFileSync(path.join(import.meta.dirname, '../fixtures/saves/version-5.json'), 'utf8');

/** A ring (two to a hero) that adds to Spy, worn or not, of a people or of none. */
const aRing = (name: string, equipped?: boolean, race?: string): Obj => ({
  name,
  slot: 'ring',
  effect: { stat: 'spy', bonus: 1 },
  tier: 1,
  ...(race === undefined ? {} : { race }),
  ...(equipped === undefined ? {} : { equipped }),
});
/** A hero whose items are out of order: three rings worn (one too many), an Elven ring worn by a man, a charm of no
 *  slot marked worn, and a helm carried while the helm slot is free. */
const aHeroOutOfOrder = (): Obj => ({
  id: 7,
  name: 'Aldric',
  race: 'Human',
  alive: true,
  skills: { spy: 2 },
  items: [
    aRing('Ring of Ash', true),
    aRing('Elven Signet', true, 'Elven'),
    aRing('Ring of Birch', true),
    aRing('Ring of Cedar', true),
    { name: 'Charm of Dusk', effect: { stat: 'spy', bonus: 1 }, tier: 1, equipped: true },
    { name: 'Helm of Fen', slot: 'helm', effect: { stat: 'spy', bonus: 1 }, tier: 1 },
  ],
});
const deepFreeze = <T>(o: T): T => {
  if (o && typeof o === 'object') {
    Object.values(o).forEach(deepFreeze);
    Object.freeze(o);
  }
  return o;
};
const names = (items: readonly unknown[]) => items.map((it) => (it as Obj)['name']);
const flags = (hero: Obj) => (hero['items'] as Obj[]).map((it) => it['equipped']);
const asAHero = (o: Obj) => o as Parameters<typeof activeItems>[0];

test('a hero whose items are out of order is read as he is once in order, and nothing is written to him', () => {
  const frozen = deepFreeze(aHeroOutOfOrder());
  const inOrder = aHeroOutOfOrder();
  normaliseEquipment(asAHero(inOrder));
  expect(names(activeItems(asAHero(frozen)))).toEqual(names(activeItems(asAHero(inOrder))));
  expect(names(activeItems(asAHero(frozen)))).toEqual(['Ring of Ash', 'Ring of Birch', 'Charm of Dusk', 'Helm of Fen']);
  // his Spy: 2 trained, and 1 from each of the four items he uses
  const spy = (h: Obj) => effSkillOf(h, 'spy', [h], 'Neutral');
  expect(spy(frozen)).toBe(spy(inOrder));
  expect(frozen).toEqual(aHeroOutOfOrder());
});

test('the writer puts them in order: the third ring and the Elven ring off, the charm no flag, the helm on', () => {
  const hero = aHeroOutOfOrder();
  normaliseEquipment(asAHero(hero));
  expect(flags(hero)).toEqual([true, false, true, false, undefined, true]);
});

test("the save's upgrade puts every hero's items in order", () => {
  const save = JSON.parse(FIXTURE) as Obj;
  const heroes = save['characters'] as Obj[];
  const hero = heroes.find((c) => c['alive'] === true && c['player'] != null);
  if (!hero) throw new Error('the fixture holds no hero of a realm');
  hero['race'] = 'Human';
  hero['items'] = aHeroOutOfOrder()['items'];
  upgradeGameState(save as Parameters<typeof upgradeGameState>[0]);
  expect(flags(hero)).toEqual([true, false, true, false, undefined, true]);
});
