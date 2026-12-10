// R-289: the Divine creed's discovery ad04, once called Tithes (+1 gold from each province of tax 4 or more), is renamed
// Parish Dues (B-09d), so that Tithes names the Divine ability by which consecrated ground pays more tax. What it does
// is unchanged. Here:
// - the table names ad04 Parish Dues, and no discovery is called Tithes;
// - a running game's save: a Divine realm that found it as Tithes reads Parish Dues after the save's upgrade
//   (retireDiscoveries refreshes a held discovery's name from the table), and keeps it.
// Level 1 (unit): plain functions of the engine's modules on staged values; no turn is played, no die is cast. Not
// lower: the name a save shows is the upgrade's, which the engine's module gives.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { SAGE_DISCOVERIES_P } from '../../src/content/kingdoms-call-data.ts';
import { DISC_BY_ID } from '../../src/engine/discoveries.ts';
import { retireDiscoveries } from '../../src/engine/heroes/skills-and-hp.ts';

describe('the discovery once called Tithes is Parish Dues (R-289)', () => {
  test('the table names ad04 Parish Dues, and no discovery is called Tithes', () => {
    expect(DISC_BY_ID['ad04']?.name).toBe('Parish Dues');
    expect(SAGE_DISCOVERIES_P.filter((d) => d.name === 'Tithes')).toEqual([]);
  });

  test("a running game's save: a Divine realm that found it as Tithes reads Parish Dues, and keeps it", () => {
    const realm = {
      alignment: 'Divine',
      discoveries: [{ id: 'ad04', name: 'Tithes', category: 'Divine Creed', desc: 'as found', turnDiscovered: 3 }],
    };
    expect(retireDiscoveries({ players: [realm] })).toBe(0);
    expect(realm.discoveries.map((d) => [d.id, d.name])).toEqual([['ad04', 'Parish Dues']]);
  });
});
