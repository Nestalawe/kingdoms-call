// R-164 (B-09a, item 4): a realm's garrison that fights with no hero to lead it fights with its realm's rules, as a
// hero's host would, not as a province's neutral defenders. On a free field the test gives to realm 1, its garrison
// alone against realm 0's hero:
// - a Druidic garrison's Creatures in forest fight at Home of the Wild's ×1.5 in the battle's rows, as its header
//   counts them;
// - a Divine garrison on its realm's consecrated ground rolls no zeal (B-09d: its creed's chance is 0, and holy
//   ground no longer doubles it), so it never fights with it;
// - an Undead garrison of skeletal companies fights with no fanaticism and none of the dead fear nothing's ×1.5: that
//   needs a leader (R-325), and an Undead creed rolls no zeal;
// - its realm's Sanctuary saps the attacker (×0.75);
// - a garrison that holds sees companies rise a tier, as a winning hero's host does (300 Green companies against one:
//   the odds that none rises are under 1 in 10^9);
// - an Orcish realm's garrison that holds an orcish province gives it Raiders' Muster.
// (Its realm's Steel Armour on its death rolls shares the promotion's record of the realm's discoveries; the siege
// cutting its home's ×1.2 is in tests/unit/the-battle-against-a-provinces-defenders-reads-its-shared-rows-where-no-
// staged-battle-reaches.test.ts.)
//
// Level 1 (unit): combatVsNPC called directly (tests/lib/a-battle-called-directly.ts) on a world the engine makes from
// KC_SEED; no turn is played. Not lower: each rule is read inside the battle, from the province, its realm and the
// result. Not higher: a whole turn adds dice and orders before the battle, and no bot order stages these.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import {
  aBattleAgainstTheProvince,
  aFieldAndTheGroundBesideIt,
  attackFrom,
  aWorld,
  type Character,
  type Company,
  companies,
  MELEE_AND_NO_DUEL,
  own,
  type Province,
  theTurnsContext,
  type World,
} from '../lib/a-battle-called-directly.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Realm 0's first hero who isn't its king, leading `armies`, with no item and a plan that fights in melee. */
function aHeroOf(G: World, armies: Company[]): Character {
  const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  if (!hero) throw new Error('realm 0 has no hero but its king');
  Object.assign(hero, { items: [], skills: {}, hp: 40, maxHp: 40, armies, encounterPlan: MELEE_AND_NO_DUEL() });
  return hero;
}

/** Realm 0's hero, leading `attackers`, attacks a field of `terrain` that realm 1 (of `alignment`) holds with
 *  `garrison` alone; `stage` sets anything more before the battle. */
function aBattleAgainstAGarrison(
  terrain: string,
  alignment: string,
  garrison: Company[],
  attackers: Company[],
  stage: (G: World, field: Province) => void = () => undefined,
) {
  const G = aWorld(SEED);
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain });
  own(G, field, 1);
  const realm = G.players[1];
  if (!realm) throw new Error('no realm 1');
  realm.alignment = alignment;
  field.neutralDefenders = garrison;
  field.garrisonArmies = garrison;
  stage(G, field);
  const hero = aHeroOf(G, attackers);
  attackFrom(G, hero, from, field);
  return { G, field, ...aBattleAgainstTheProvince(theTurnsContext(G), hero, field, null) };
}

/** Each side's force-wide modifiers, as its strength ladder tells them (the attacker's first): by reason, the factor. */
function theForceWideModifiersOfEachSide(narrative: readonly NarrativeLine[]) {
  const sides = narrative.flatMap((line) => {
    const fact = line as { kind?: string; theForceWideModifiers?: readonly { reason: string; m: number }[] };
    if (fact.kind === 'the strength ladder has no force-wide modifiers') return [new Map<string, number>()];
    return fact.kind === "the strength ladder's force-wide modifiers"
      ? [new Map((fact.theForceWideModifiers ?? []).map(({ reason, m }) => [reason, m]))]
      : [];
  });
  return { attacker: sides[0] ?? new Map<string, number>(), garrison: sides[1] ?? new Map<string, number>() };
}

test("a Druidic garrison's Creatures fight in forest at Home of the Wild's ×1.5 in the battle's rows", () => {
  const { text } = aBattleAgainstAGarrison(
    'forest',
    'Druidic',
    companies('Great Bears', 2, 'Average'),
    companies('Shieldwall Levies', 1, 'Green'),
  );
  expect(text).toContain('Home of the Wild ×1.5');
});

test("a Divine garrison on its realm's consecrated ground rolls no zeal: its creed's is 0, and holy ground no longer doubles a chance (B-09d)", () => {
  const { text, narrative, field } = aBattleAgainstAGarrison(
    'plain',
    'Divine',
    companies('Shieldwall Levies', 3, 'Average'),
    companies('Shieldwall Levies', 3, 'Average'),
    (G, f) => {
      const realm = G.players[1];
      if (realm) realm['consecratedProvIds'] = [f.id];
    },
  );
  expect(text).not.toContain(`On the consecrated ground of ${field.name}`);
  expect(theForceWideModifiersOfEachSide(narrative).garrison.get('fanaticism') ?? 1).toBe(1);
});

test('an Undead garrison of skeletal companies fights with no fanaticism and no lift of the dead fear nothing: that needs a leader (R-325)', () => {
  const skeletal = companies('Shieldwall Levies', 3, 'Average').map((a) => ({ ...a, _isSkeletal: true }));
  const { text, narrative } = aBattleAgainstAGarrison(
    'plain',
    'Undead',
    skeletal,
    companies('Shieldwall Levies', 3, 'Average'),
  );
  expect(theForceWideModifiersOfEachSide(narrative).garrison.get('fanaticism') ?? 1).toBe(1);
  expect(text).not.toContain('dead fear nothing');
});

test("its realm's Sanctuary saps the attacker", () => {
  const { text, narrative, field } = aBattleAgainstAGarrison(
    'plain',
    'Good',
    companies('Shieldwall Levies', 3, 'Average'),
    companies('Shieldwall Levies', 3, 'Average'),
    (G, f) => {
      Object.assign(f, { _sanctuaryTurn: G.turn, _sanctuaryBy: 1 });
    },
  );
  expect(text).toContain(`The sanctuary wards of ${field.name} sap`);
  const { attacker, garrison } = theForceWideModifiersOfEachSide(narrative);
  expect({ attacker: attacker.get('sanctuary-wards'), garrison: garrison.get('sanctuary-wards') ?? 1 }).toEqual({
    attacker: 0.75,
    garrison: 1,
  });
});

test('a garrison that holds sees companies rise a tier, as a winning host does', () => {
  const { won, narrative } = aBattleAgainstAGarrison(
    'plain',
    'Neutral',
    companies('Shieldwall Levies', 300, 'Green'),
    companies('Shieldwall Levies', 1, 'Green'),
  );
  const risen = narrative.filter((line) => {
    const fact = line as { kind?: string; fate?: string; itsSideWon?: boolean };
    return fact.kind === "a unit's fate in the battle" && fact.fate === 'rises a tier' && fact.itsSideWon;
  });
  expect({ theGarrisonHeld: !won, aCompanyRose: risen.length > 0 }).toEqual({
    theGarrisonHeld: true,
    aCompanyRose: true,
  });
});

test("an Orcish realm's garrison that holds an orcish province gives it Raiders' Muster", () => {
  const { won, field, G } = aBattleAgainstAGarrison(
    'plain',
    'Neutral',
    companies('Shieldwall Levies', 30, 'Veteran'),
    companies('Shieldwall Levies', 1, 'Green'),
    (W, f) => {
      const realm = W.players[1];
      if (realm) realm.race = 'Orcish';
      f['race'] = 'Orcish';
    },
  );
  expect({ theGarrisonHeld: !won, raidersMuster: field['_raidersMuster'] }).toEqual({
    theGarrisonHeld: true,
    raidersMuster: G.turn,
  });
});
