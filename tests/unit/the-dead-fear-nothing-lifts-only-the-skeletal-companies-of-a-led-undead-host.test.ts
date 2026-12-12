// The dead fear nothing lifts only the skeletal companies of a led Undead host (B-09g item 3, R-325): in an Undead
// realm's host led by its king or by any of its heroes, each skeletal company fights at ×1.5, multiplied with the
// battle's other factors (R-258); the living companies beside them fight as they are, and no whole-force fervour is
// left (the old ×1.3 under a hero and the whole host's ×1.5 under the king went). A realm's garrison with no leader
// gets none (a-realms-garrison-with-no-hero-fights-with-its-realms-rules). Each side's factor is read from its strength
// ladder's command stage ('the dead fear nothing', once for each company it reached) and its force-wide modifiers
// ('fanaticism'). Undead's zeal is 0%, so no die can seize a host and add a fanaticism of its own.
//
// Level 1 (unit): combatVsNPC and combatVsChar called directly (tests/lib/a-battle-called-directly.ts) on a world the
// engine makes from KC_SEED; no turn is played. Not lower: the factor is given inside each battle, to the rows of the
// host on the field, and the ladder tells it from there.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import {
  aBattleAgainstTheProvince,
  aBattleBetweenHeroes,
  aFieldAndTheGroundBesideIt,
  aGuardMadeByTheTest,
  attackFrom,
  aWorld,
  type Company,
  companies,
  MELEE_AND_NO_DUEL,
  own,
  place,
  theTurnsContext,
} from '../lib/a-battle-called-directly.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Each side's ladder, in the order the battle tells them (the attacker's first): the factors 'the dead fear nothing'
 *  gave its companies, one for each company, and its whole force's fanaticism (1 for none). */
function theLaddersOf(narrative: readonly NarrativeLine[]): { theDead: number[]; theFanaticism: number }[] {
  const sides: { theDead: number[]; theFanaticism: number }[] = [];
  for (const line of narrative) {
    const fact = line as {
      kind?: string;
      theCommandMultipliers?: readonly { reason: { kind: string }; m: number }[];
      theForceWideModifiers?: readonly { reason: string; m: number }[];
    };
    if (fact.kind === "a side's strength ladder begins") sides.push({ theDead: [], theFanaticism: 1 });
    const side = sides[sides.length - 1];
    if (!side) continue;
    if (fact.kind === "the strength ladder's command")
      side.theDead = (fact.theCommandMultipliers ?? [])
        .filter((c) => c.reason.kind === 'the dead fear nothing')
        .map((c) => c.m);
    if (fact.kind === "the strength ladder's force-wide modifiers")
      side.theFanaticism = (fact.theForceWideModifiers ?? []).find((x) => x.reason === 'fanaticism')?.m ?? 1;
  }
  return sides;
}

const aSkeletalCompany = (): Company =>
  ({ ...companies('Men-at-Arms', 1, 'Average', 'Human')[0], unitName: 'Risen Company', _isSkeletal: true }) as Company;

/** One living company and one skeletal. */
const aHostOfTheLivingAndTheDead = (): Company[] => [
  ...companies('Men-at-Arms', 1, 'Average', 'Human'),
  aSkeletalCompany(),
];

/** Realm 0, Undead, attacks a guard on a plain: its king or its first other hero at the head of the host given. The
 *  attacker's ladder, and the battle's words. */
function aBattleAgainstAGuard(theKingLeads: boolean, host: Company[]) {
  const G = aWorld(SEED);
  const tc = theTurnsContext(G);
  const realm = G.players[0];
  const H = G.characters.find((c) => c.alive && c.player === 0 && c.isKing === theKingLeads);
  if (!realm || !H) throw new Error(`realm 0 has no ${theKingLeads ? 'king' : 'hero but its king'}`);
  realm.alignment = 'Undead';
  realm['discoveries'] = [];
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, from, 0);
  const guard = aGuardMadeByTheTest(G, field, companies('Shieldwall Levies', 1, 'Green'));
  attackFrom(G, H, from, field);
  H.armies = host;
  H.items = [];
  H.encounterPlan = MELEE_AND_NO_DUEL();
  const { narrative, words } = aBattleAgainstTheProvince(tc, H, field, guard);
  return { attacker: theLaddersOf(narrative)[0], words: words.filter((w) => w.includes('dead fear nothing:')) };
}

test('under a hero, only the skeletal company fights at ×1.5, and the host has no fanaticism', () => {
  const { attacker, words } = aBattleAgainstAGuard(false, aHostOfTheLivingAndTheDead());
  expect(attacker).toEqual({ theDead: [1.5], theFanaticism: 1 });
  expect(words).toHaveLength(1);
  expect(words[0]).toMatch(/dead fear nothing: 1 skeletal company fights at ×1\.5\.$/);
});

test('under the king in person, the same: the skeletal company ×1.5, the living company as it is', () => {
  expect(aBattleAgainstAGuard(true, aHostOfTheLivingAndTheDead()).attacker).toEqual({
    theDead: [1.5],
    theFanaticism: 1,
  });
});

test('a host with no skeletal company gets nothing, under the king or a hero', () => {
  for (const theKingLeads of [true, false])
    expect(aBattleAgainstAGuard(theKingLeads, companies('Men-at-Arms', 2, 'Average', 'Human'))).toEqual({
      attacker: { theDead: [], theFanaticism: 1 },
      words: [],
    });
});

test("between two hosts, each Undead side's skeletal companies fight at ×1.5, a hero's as the king's", () => {
  const G = aWorld(SEED);
  const tc = theTurnsContext(G, 1);
  const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  const king = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
  if (!hero || !king) throw new Error('the world has no hero in realm 0 or no king in realm 1');
  for (const i of [0, 1]) {
    const realm = G.players[i];
    if (!realm) throw new Error(`no realm ${String(i)}`);
    realm.alignment = 'Undead';
    realm['discoveries'] = [];
  }
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, from, 0);
  own(G, field, 1);
  for (const c of [hero, king]) Object.assign(c, { items: [], encounterPlan: MELEE_AND_NO_DUEL() });
  hero.armies = [...aHostOfTheLivingAndTheDead(), aSkeletalCompany()];
  king.armies = aHostOfTheLivingAndTheDead();
  attackFrom(G, hero, from, field);
  place(G, king, field);
  expect(theLaddersOf(aBattleBetweenHeroes(tc, hero, king, field).narrative)).toEqual([
    { theDead: [1.5, 1.5], theFanaticism: 1 },
    { theDead: [1.5], theFanaticism: 1 },
  ]);
});
