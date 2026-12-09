// R-263: Muster Rolls (the Good creed's discovery ag05, under which a Call to Arms raised an Average company 40% of the
// time) is retired with Call to Arms (B-09b). Its row leaves the discoveries' table and its id joins the retired ids,
// so it is never reused: no realm is offered it again, and a realm that holds it keeps nothing (the save's upgrade
// strikes it, as it strikes every retired id). Here:
// - its id is a retired one, and the table holds no row of it;
// - the pool Research and a Breakthrough draw from, for a Good realm knowing nothing yet, doesn't hold it;
// - a running game's save: a Good realm that holds it loses it through the save's upgrade (retireDiscoveries), and
//   keeps the discoveries beside it.
// Level 1 (unit): plain functions of the engine's modules on staged values; no turn is played, no die is cast. Not
// lower: whether it is offered is the pool's answer, which the engine's discoveries' module gives.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { SAGE_DISCOVERIES_P } from '../../src/content/kingdoms-call-data.ts';
import { DISC_BY_ID, discAvailableFor } from '../../src/engine/discoveries.ts';
import { RETIRED_DISCOVERY_IDS, retireDiscoveries } from '../../src/engine/heroes/skills-and-hp.ts';

describe('Muster Rolls is retired (R-263)', () => {
  test('its id is retired, and the table holds no row of it', () => {
    expect(RETIRED_DISCOVERY_IDS.has('ag05')).toBe(true);
    expect(DISC_BY_ID['ag05']).toBeUndefined();
    expect(SAGE_DISCOVERIES_P.filter((d) => d.name === 'Muster Rolls')).toEqual([]);
  });

  test('a Good realm studying its creed is never offered it', () => {
    const pool = discAvailableFor({ G: { players: [{ alignment: 'Good' }] } } as never, 0, new Set()).map((d) => d.id);
    expect(pool).not.toContain('ag05');
    // (the pool is the Good creed's, its other discoveries in it)
    expect(pool).toContain('ag09');
  });

  test("a running game's save: a Good realm that holds it keeps nothing of it, and keeps the rest", () => {
    const realm = {
      alignment: 'Good',
      discoveries: [
        { id: 'ag05', name: 'Muster Rolls', category: 'Good Creed', desc: 'as found', turnDiscovered: 3 },
        { id: 'ag09', name: 'Righteous Fervour', category: 'Good Creed', desc: 'as found', turnDiscovered: 4 },
      ],
    };
    const save = { players: [realm] };
    expect(retireDiscoveries(save)).toBe(1);
    expect(realm.discoveries.map((d) => d.id)).toEqual(['ag09']);
  });
});
