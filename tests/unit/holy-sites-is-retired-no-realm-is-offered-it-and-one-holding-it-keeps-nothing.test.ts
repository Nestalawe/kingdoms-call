// R-288: Holy Sites (the Divine creed's discovery ad03, under which a king of White 3 or more could hold one more
// consecrated province than his White allowed) is retired with Consecrate's limit on consecrated provinces: a realm
// holds as many consecrated provinces as its heroes lay, so there is nothing left for it to raise.
// Retired as Muster Rolls was (R-263): its row leaves the discoveries' table and its id joins the retired ids, so it is
// never reused; no realm is offered it again, and a realm that holds it keeps nothing (the save's upgrade strikes it,
// as it strikes every retired id). Here:
// - its id is a retired one, and the table holds no row of it;
// - the pool Research and a Breakthrough draw from, for a Divine realm knowing nothing yet, doesn't hold it;
// - a running game's save: a Divine realm that holds it loses it through the save's upgrade (retireDiscoveries), and
//   keeps the discoveries beside it.
// Level 1 (unit): plain functions of the engine's modules on staged values; no turn is played, no die is cast. Not
// lower: whether it is offered is the pool's answer, which the engine's discoveries' module gives.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { SAGE_DISCOVERIES_P } from '../../src/content/kingdoms-call-data.ts';
import { DISC_BY_ID, discAvailableFor } from '../../src/engine/discoveries.ts';
import { RETIRED_DISCOVERY_IDS, retireDiscoveries } from '../../src/engine/heroes/skills-and-hp.ts';

describe('Holy Sites is retired (R-288)', () => {
  test('its id is retired, and the table holds no row of it', () => {
    expect(RETIRED_DISCOVERY_IDS.has('ad03')).toBe(true);
    expect(DISC_BY_ID['ad03']).toBeUndefined();
    expect(SAGE_DISCOVERIES_P.filter((d) => d.name === 'Holy Sites')).toEqual([]);
  });

  test('a Divine realm studying its creed is never offered it', () => {
    const pool = discAvailableFor({ G: { players: [{ alignment: 'Divine' }] } } as never, 0, new Set()).map(
      (d) => d.id,
    );
    expect(pool).not.toContain('ad03');
    // (the pool is the Divine creed's, its other discoveries in it)
    expect(pool).toContain('ad05');
  });

  test("a running game's save: a Divine realm that holds it keeps nothing of it, and keeps the rest", () => {
    const realm = {
      alignment: 'Divine',
      discoveries: [
        { id: 'ad03', name: 'Holy Sites', category: 'Divine Creed', desc: 'as found', turnDiscovered: 3 },
        { id: 'ad05', name: 'Sacred Oaths', category: 'Divine Creed', desc: 'as found', turnDiscovered: 4 },
      ],
    };
    const save = { players: [realm] };
    expect(retireDiscoveries(save)).toBe(1);
    expect(realm.discoveries.map((d) => d.id)).toEqual(['ad05']);
  });
});
