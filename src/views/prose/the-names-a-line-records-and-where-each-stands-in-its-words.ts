// ── THE NAMES A LINE RECORDS, AND WHERE EACH STANDS IN ITS WORDS (R-251) ──
// Each line of a realm's report records what each name in its words is (a hero, a company, a guardian, a lair, a realm,
// a province, an item) and whose it is, and the chronicle tints a name from that record, never by matching its spelling
// against the other names it knows. The record is read from the line's own fact as its words are written (the words
// pass, the-words-of-each-line.ts): every value the fact holds that the world knows by that name, each read by where
// the fact holds it (a company's record names its owner; a fighter says whether he is a guardian; a field named for a
// province, a realm, a guardian, a lair, a company or an item is tried as that first, any other as a hero first). Who
// each is, is the world's to say (WhoIsWhoInTheWorld: views/who-each-name-of-the-turns-lines-is-in-the-world.ts). Only a
// name the words write whole is kept. A name recorded twice with two owners keeps no owner (the line can't say which
// is which). A line with no fact (an older turn's, a line handed its words) records no names: the chronicle reads it
// by its words alone.

import {
  theWordsWrite,
  type ANameALineRecords,
  type WhatANameIs,
  type Whose,
  type WhoseANameIs,
} from '../../engine/rules-on-plain-values/a-name-a-line-records-and-where-it-stands-in-its-words.ts';

/** Who each name is in the world, as the words pass asks it. */
export interface WhoIsWhoInTheWorld {
  /** The hero of that name and whose he is (whose left out: two heroes of other realms share the name). */
  readonly heroNamed: (name: string) => Whose | undefined;
  /** The realm of that name: its index. */
  readonly realmNamed: (name: string) => number | undefined;
  /** The province of that name: whose it is (whose left out: no realm holds it). */
  readonly provinceNamed: (name: string) => { readonly whose?: WhoseANameIs } | undefined;
  /** Whose the province of that id is. */
  readonly whoseIsTheProvince: (id: number | null) => WhoseANameIs | undefined;
  /** The guardian of that name: the province its lair lies in (the line's own province first). */
  readonly guardianNamed: (name: string, theLinesProvince: number | null) => { readonly in: string } | undefined;
  /** The lair of that name: the province it lies in (the line's own province first). */
  readonly lairNamed: (name: string, theLinesProvince: number | null) => { readonly in: string } | undefined;
  /** The company of that name (a name its realm gave it, not its type): whose it is. */
  readonly companyNamed: (name: string) => { readonly whose?: WhoseANameIs } | undefined;
}

/** A value of a fact read as an object with its fields. */
function isAnObject(v: unknown): v is object {
  return typeof v === 'object' && v !== null;
}
/** A field of an object, as it is. */
function theField(o: object, key: string): unknown {
  return Reflect.get(o, key);
}
/** A field of an object that holds words: its words, else none. */
function theWordsField(o: object, key: string): string | undefined {
  const v = theField(o, key);
  return typeof v === 'string' ? v : undefined;
}

/** The fields that never hold a name (a kind, a slug, a spell's school). */
const FIELDS_THAT_HOLD_NO_NAME: ReadonlySet<string> = new Set(['kind', 'school', 'spellName', 'spName', 'spFlavour']);

/** What a field is tried as first, by its name. */
function whatAFieldIsTriedAsFirst(key: string): WhatANameIs {
  if (/item|armour|weapon/i.test(key)) return 'item';
  if (/prov|destination|shore/i.test(key)) return 'province';
  if (/realm|kingdom|owner|claimant/i.test(key)) return 'realm';
  if (/guardian|monster/i.test(key)) return 'guardian';
  if (/site|lair|feature/i.test(key)) return 'lair';
  if (/unit/i.test(key)) return 'unit';
  return 'hero';
}

/** Whose something is, with only the fields it knows (to spread into a name). */
function theWhose(w: Whose | undefined): Whose {
  return {
    ...(w?.whose !== undefined ? { whose: w.whose } : {}),
    ...(w?.whoseIsHidden === true ? { whoseIsHidden: true } : {}),
  };
}

/** The order a field's value is tried in: its field's kind first, then the rest (an item is never tried unless the
 *  field is one's). */
const THE_ORDER_NAMES_ARE_TRIED_IN: readonly WhatANameIs[] = ['hero', 'realm', 'province', 'guardian', 'lair', 'unit'];

/** The names a line records, from its fact and its words (see the head of this file). `theLinesProvince`: the province
 *  the line is filed at, where a guardian or a lair of that name is looked for first. */
export function theNamesALineRecords(
  fact: unknown,
  words: string,
  who: WhoIsWhoInTheWorld,
  theLinesProvince: number | null,
): ANameALineRecords[] {
  const found = new Map<string, ANameALineRecords>();
  const twiceWithTwoOwners = new Set<string>();
  const add = (piece: ANameALineRecords) => {
    const name = piece.name.trim();
    if (name.length < 2 || !theWordsWrite(words, name)) return;
    const before = found.get(name);
    if (before === undefined) {
      found.set(name, { ...piece, name });
      return;
    }
    if (before.is === piece.is && before.whose !== piece.whose && piece.whose !== undefined) {
      if (before.whose === undefined && !twiceWithTwoOwners.has(name)) found.set(name, { ...piece, name });
      else twiceWithTwoOwners.add(name);
    }
  };
  const asA = (is: WhatANameIs, name: string): ANameALineRecords | undefined => {
    switch (is) {
      case 'hero': {
        const hero = who.heroNamed(name);
        return hero ? { name, is, ...theWhose(hero) } : undefined;
      }
      case 'realm': {
        const realm = who.realmNamed(name);
        return realm !== undefined ? { name, is, whose: realm } : undefined;
      }
      case 'province':
        return who.provinceNamed(name) ? { name, is } : undefined;
      case 'guardian': {
        const lair =
          who.guardianNamed(name, theLinesProvince) ?? who.guardianNamed(name.replace(/^the /i, ''), theLinesProvince);
        return lair ? { name, is, in: lair.in } : undefined;
      }
      case 'lair': {
        const lair = who.lairNamed(name, theLinesProvince);
        return lair ? { name, is, in: lair.in } : undefined;
      }
      case 'unit': {
        const company = who.companyNamed(name);
        return company ? { name, is, ...theWhose(company) } : undefined;
      }
      case 'item':
        return { name, is };
    }
  };
  const aValue = (key: string, value: string) => {
    const name = value.trim();
    if (name.length < 2 || /^[\d\s.,%+-]+$/.test(name)) return;
    const first = whatAFieldIsTriedAsFirst(key);
    if (first === 'item') {
      add({ name, is: 'item' });
      return;
    }
    for (const is of [first, ...THE_ORDER_NAMES_ARE_TRIED_IN.filter((k) => k !== first)]) {
      const piece = asA(is, name);
      if (piece) {
        add(piece);
        return;
      }
    }
    // "Aldric (Fernholt)", "Ulric (wandering)": the name before the bracket, and the realm in it.
    const bracketed = /^(.+?)\s*\(([^)]+)\)$/.exec(name);
    if (bracketed?.[1] !== undefined && bracketed[2] !== undefined) {
      aValue(key, bracketed[1]);
      aValue('realmName', bracketed[2]);
    }
  };
  const whoseTheOwnerIs = (owner: unknown): Whose | undefined => {
    if (!isAnObject(owner)) return undefined;
    const kind = theWordsField(owner, 'kind');
    const hero = theWordsField(owner, 'heroName') ?? theWordsField(owner, 'guardName');
    if (kind === undefined || kind === "a hero's host in the battle" || kind === 'the defenders led by their guard')
      return hero !== undefined ? who.heroNamed(hero) : undefined;
    const provName = theWordsField(owner, 'provName');
    switch (kind) {
      case 'the defenders of a province with no guard to lead them':
      case "a realm's garrison of a province with no guard to lead it":
        return provName !== undefined ? who.provinceNamed(provName) : undefined;
      case "a realm's garrison with no guard to lead it":
      case 'the realm that holds the province': {
        const realm = theWordsField(owner, 'ownerName') ?? theWordsField(owner, 'realmName');
        const index = realm !== undefined ? who.realmNamed(realm) : undefined;
        return index !== undefined ? { whose: index } : undefined;
      }
      case 'neutral defenders with no guard to lead them':
        return { whose: 'no realm' };
      case 'a leaderless garrison':
      case 'defenders with no guard to name them': {
        const whose = who.whoseIsTheProvince(theLinesProvince);
        return whose !== undefined ? { whose } : undefined;
      }
      default:
        return undefined;
    }
  };
  const visit = (value: unknown, key: string) => {
    if (FIELDS_THAT_HOLD_NO_NAME.has(key)) return;
    if (typeof value === 'string') {
      aValue(key, value);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((v: unknown) => {
        visit(v, key);
      });
      return;
    }
    if (!isAnObject(value)) return;
    const kind = theWordsField(value, 'kind');
    // A company as a line names it: its name and its type, each the company's, in the colour of the realm leading it.
    if (kind?.startsWith('a unit named') === true) {
      const owner = theField(value, 'owner');
      const whose = whoseTheOwnerIs(owner);
      for (const field of ['unitName', 'type']) {
        const name = theWordsField(value, field);
        if (name !== undefined) add({ name, is: 'unit', ...theWhose(whose) });
      }
      visit(owner, 'owner');
      return;
    }
    // A fighter of a personal combat: a guardian, or a hero.
    const isAGuardian = theField(value, 'isAGuardian');
    const fightersName = theWordsField(value, 'name');
    if (typeof isAGuardian === 'boolean' && fightersName !== undefined) {
      if (isAGuardian) {
        const piece = asA('guardian', fightersName);
        add(piece ?? { name: fightersName, is: 'guardian' });
      } else aValue('heroName', fightersName);
      return;
    }
    Object.entries(value).forEach(([k, v]: [string, unknown]) => {
      visit(v, k);
    });
  };
  visit(fact, '');
  return [...found.values()].map((piece) => {
    if (!twiceWithTwoOwners.has(piece.name)) return piece;
    return { name: piece.name, is: piece.is, ...(piece.in !== undefined ? { in: piece.in } : {}) };
  });
}
