// B-27: the words follow the engine. The title cards a turn saves into the realms' reports (the Grand Marshal, the
// Loremaster, the Archmage, the Widowmaker), every Wonder's text, the rulebook's Wonders section and its land shared "as
// evenly as the map allows" (R-018) say what the turn does. Nothing changes in play.
//
// In the game: the Grand Marshal's merit credits the winner with the loser's losses (answer 95); the Loremaster counts
// the discoveries he makes himself, and his scholars copy one a met rival made that turn, at random; the Archmage counts
// items of any tier; the Widowmaker counts any hero of another realm he is named the killer of, not only in a duel; the
// Grand Cathedral's ward lies over its own province; the World-Tree Grove halves the wages of the beasts in a hero's
// host only. A running game keeps a built Wonder's words in its realm's discoveries: the save's upgrade refreshes them
// from the table (retireDiscoveries, as it refreshes a held Sage discovery's).
//
// Level 1 (unit): the content's rows, the rulebook as built (site/) and the save's refresh, a plain function of the
// engine's modules on a staged realm; no turn is played. Not lower: the refresh is the engine's own function, called.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { KC_GRAND_DESIGNS, TITLE_DEFS } from '../../src/content/kingdoms-call-data.ts';
import { MINOR_TITLES } from '../../src/content/the-minor-titles-their-keys-names-perks-requirements-and-how-each-holder-is-found.ts';
import { retireDiscoveries } from '../../src/engine/heroes/skills-and-hp.ts';
import { readPage } from '../lib/boot.ts';

const stripTags = (s: string): string => {
  let t = s;
  for (;;) {
    const u = t.replace(/<[^>]*>/g, '');
    if (u === t) return u;
    t = u;
  }
};
const THE_RULEBOOK = stripTags(readPage('kingdoms-call-rules.html')).replace(/\s+/g, ' ');
const theTitle = (key: string) => TITLE_DEFS.find((t) => t.key === key);

describe('the title cards say what the turn measures (B-27)', () => {
  test('the Grand Marshal: the winner gains the loser\u2019s losses, and the loser is docked them', () => {
    const req = theTitle('marshal')?.req ?? '';
    expect(req).toContain('the winning commander gains +1 for every unit the loser lost');
    expect(req).not.toContain('\u22121 per own unit lost');
  });
  test('the Loremaster: his own discoveries; the copy is a met rival\u2019s, at random', () => {
    const lore = theTitle('lore');
    expect(lore?.req).toContain('one point per discovery he makes himself');
    expect(lore?.perk).toContain('drawn at random from those a rival you have met made that turn');
  });
  test('the Archmage: items of any tier', () => {
    const req = theTitle('arch')?.req ?? '';
    expect(req).toContain('of any tier');
    expect(req).not.toContain('legendary');
  });
  test('the Widowmaker: any hero of another realm he is named the killer of', () => {
    const req = MINOR_TITLES.find((t) => t.key === 'widowmaker')?.req ?? '';
    expect(req).toContain('any way');
    expect(req).not.toContain('in personal combat');
  });
});

describe('the Wonders say what the turn does, in content and in the rulebook (B-27)', () => {
  test('the Grand Cathedral wards its own province; the World-Tree Grove halves a hero\u2019s beasts only', () => {
    expect(KC_GRAND_DESIGNS.Divine.desc).toContain('the province where the Cathedral stands');
    expect(KC_GRAND_DESIGNS.Druidic.desc).toContain('in your heroes\u2019 hosts');
  });
  test('the rulebook has a Wonders section naming each of the seven, with its text', () => {
    expect(THE_RULEBOOK).toContain('Wonders Each alignment has one Wonder');
    for (const w of Object.values(KC_GRAND_DESIGNS)) expect(THE_RULEBOOK).toContain(`${w.name}: ${w.desc}`);
  });
  test('the rulebook promises a Pagan home its ritual site where the map allows (R-227)', () => {
    expect(THE_RULEBOOK).toContain(
      'you begin beside a wild (Creature or Monster) forest or jungle province holding a ritual site, where the map allows',
    );
  });
  test('the rulebook shares the land between the races as evenly as the map allows (R-018)', () => {
    expect(THE_RULEBOOK).not.toContain('exactly equally');
    expect(THE_RULEBOOK).toContain('shared as evenly as the map allows between the four humanoid races');
  });
});

describe("a running game's built Wonder reads the table's words after the save's upgrade (B-27)", () => {
  test('a Druidic realm that raised its Grove under the old words reads the new ones, and keeps its province', () => {
    const realm = {
      alignment: 'Druidic',
      gdName: 'World-Tree Grove',
      discoveries: [
        {
          id: 'gd',
          name: 'Grand Design \u2014 World-Tree Grove',
          category: 'Wonder',
          desc: 'Your monsters and creatures cost half their wages and muster as Veterans.',
          turnDiscovered: 12,
          provinceId: 7,
          provinceName: 'Greywood',
        },
      ],
    };
    expect(retireDiscoveries({ players: [realm] })).toBe(0);
    expect(realm.discoveries[0]).toEqual({
      id: 'gd',
      name: 'Grand Design \u2014 World-Tree Grove',
      category: 'Wonder',
      desc: KC_GRAND_DESIGNS.Druidic.desc,
      turnDiscovered: 12,
      provinceId: 7,
      provinceName: 'Greywood',
    });
  });
  test('a Wonder whose name the table no longer holds keeps its words', () => {
    const realm = {
      gdName: 'The Great Work',
      discoveries: [{ id: 'gd', name: 'Grand Design \u2014 The Great Work', category: 'Wonder', desc: 'as found' }],
    };
    retireDiscoveries({ players: [realm] });
    expect(realm.discoveries[0]?.desc).toBe('as found');
  });
});
