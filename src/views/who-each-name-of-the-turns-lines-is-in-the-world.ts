// ── WHO EACH NAME OF THE TURN'S LINES IS, IN THE WORLD (R-251) ──
// The words pass records, beside each line's words, what each name in them is and whose
// (src/views/prose/the-names-a-line-records-and-where-each-stands-in-its-words.ts); the world after the turn says who
// each name is: a hero (alive, or fallen this turn) and his realm, a realm by its name, a province and its holder, a
// guardian or a lair and the province it lies in, a company its realm named and its realm. A hero whose items hide his
// face is told as a hero with his realm hidden (playerEvents shows it to his own realm alone). Read once, as the reports
// are built; it writes nothing.
import { activeItems } from '../engine/items/equipment.ts';
import { theHerosItemsHideHisFace } from '../engine/rules/the-registry-of-magic-item-effects.ts';
import type { WhoIsWhoInTheWorld } from './prose/the-names-a-line-records-and-where-each-stands-in-its-words.ts';
import type {
  Whose,
  WhoseANameIs,
} from '../engine/rules-on-plain-values/a-name-a-line-records-and-where-it-stands-in-its-words.ts';
import type { Character, GameState } from '../schemas/saved-game-state.ts';

/** A name kept once: the first value for it, or, when another differs, none (two of other owners share the name). */
function keptOnce<T>(map: Map<string, T | 'two share it'>, name: string, value: T, same: (a: T, b: T) => boolean) {
  const before = map.get(name);
  if (before === undefined) map.set(name, value);
  else if (before !== 'two share it' && !same(before, value)) map.set(name, 'two share it');
}

/** Whose a hero is, and his host: his realm (hidden when his items hide his face), a province's chieftain, or none. */
function whoseTheHeroIs(c: Character): Whose {
  const whose: WhoseANameIs = c.player ?? (c._isNeutralGuard ? 'a chieftain' : 'no realm');
  return c.player !== null && theHerosItemsHideHisFace(activeItems(c)) ? { whose, whoseIsHidden: true } : { whose };
}

/** Who each name is in the world `G`, as the words pass asks it. */
export function whoIsWhoInTheWorld(G: GameState): WhoIsWhoInTheWorld {
  const heroes = new Map<string, Whose | 'two share it'>();
  for (const c of G.characters) {
    if (!c.name || !(c.alive || c.killedThisTurn)) continue;
    keptOnce(heroes, c.name, whoseTheHeroIs(c), (a, b) => a.whose === b.whose);
  }
  const realms = new Map<string, number | 'two share it'>();
  G.players.forEach((p, i) => {
    if (p.name) keptOnce(realms, p.name, i, (a, b) => a === b);
  });
  const provinces = new Map<string, Whose | 'two share it'>();
  const guardians = new Map<string, { id: number; in: string }[]>();
  const lairs = new Map<string, { id: number; in: string }[]>();
  const companies = new Map<string, Whose | 'two share it'>();
  const aCompany = (unitName: string, type: string, whose: Whose) => {
    if (!unitName || unitName === type) return;
    keptOnce(companies, unitName, whose, (a, b) => a.whose === b.whose);
  };
  for (const p of G.world.provinces) {
    const whose: Whose = p.owner !== null ? { whose: p.owner } : {};
    keptOnce(provinces, p.name, whose, (a, b) => a.whose === b.whose);
    for (const f of p.features) {
      const at = { id: p.id, in: p.name };
      lairs.set(f.name, [...(lairs.get(f.name) ?? []), at]);
      if (f.monster) guardians.set(f.monster.name, [...(guardians.get(f.monster.name) ?? []), at]);
    }
    for (const a of p.garrisonArmies) aCompany(a.unitName, a.type, whose);
  }
  for (const c of G.characters) {
    const whose = whoseTheHeroIs(c);
    for (const a of c.armies) aCompany(a.unitName, a.type, whose);
  }
  const once = <T>(v: T | 'two share it' | undefined): T | undefined => (v === 'two share it' ? undefined : v);
  const theHeroNamed = (name: string): Whose | undefined => {
    const hero = heroes.get(name);
    return hero === 'two share it' ? {} : hero;
  };
  const thePlaceOf = (places: { id: number; in: string }[] | undefined, theLinesProvince: number | null) => {
    if (!places?.length) return undefined;
    const there = places.find((p) => p.id === theLinesProvince) ?? (places.length === 1 ? places[0] : undefined);
    return there ? { in: there.in } : undefined;
  };
  return {
    heroNamed: theHeroNamed,
    realmNamed: (name) => once(realms.get(name)),
    provinceNamed: (name) => {
      const p = provinces.get(name);
      return p === 'two share it' ? {} : p;
    },
    whoseIsTheProvince: (id) => {
      if (id === null) return undefined;
      const owner = G.world.provinces[id]?.owner;
      if (owner === undefined) return undefined;
      return owner ?? 'no realm';
    },
    guardianNamed: (name, theLinesProvince) => thePlaceOf(guardians.get(name), theLinesProvince),
    lairNamed: (name, theLinesProvince) => thePlaceOf(lairs.get(name), theLinesProvince),
    companyNamed: (name) => {
      const c = companies.get(name);
      return c === 'two share it' ? {} : c;
    },
  };
}
