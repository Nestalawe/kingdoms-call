// Ransom across whole turns (B-09l items 4 and 5, R-406, R-407). Hollowmere's hero Sir Cadoc (realm 0, Druidic) was
// taken captive last turn by Brackmoor's king (realm 1, Neutral). In the first game Hollowmere ticks Pay the Ransom: the
// payload's `payRansoms` goes through the merge, the ransom (1g a trained skill level) is paid as the turn starts, and
// he ends the turn free, standing in Hollowmere's home province. In the second game nobody pays: through the first two
// turns he stays held and Hollowmere's wage bill leaves him out (R-406: compared with a third game where he is free);
// at the end of the third turn after his capture he is released where he stands, a wanderer of no realm.
//
// Level 2 (scenario): the order's way from the realm's payload through the merge to the turn's start, the wage at Early
// Winter and the release at the turn's end are only seen across whole turns; played on the engine's modules
// (tests/lib/a-staged-turn-on-the-engines-modules.ts). Each step on its own (the price, the turns, R-405, R-408) is the
// unit test's (tests/unit/ransom-a-captives-realm-pays-for-him-else-he-is-freed-when-his-captor-falls-or-released-after-three-turns.test.ts).
// The capture itself is staged (it is item 4's unit test's): the world's dice decide no part of what is checked here.
import { expect, test } from 'vitest';
import { aStagedTurnOnTheEnginesModules, type World } from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const SKILLS = { melee: 2, tactical: 2, march: 1 }; // a ransom of 5g

interface Character {
  id: number;
  name: string;
  player: number | null;
  alive?: boolean;
  isKing?: boolean;
  location: number;
  pay?: number;
  captive?: { realm: number; captor: number; turn: number };
  [key: string]: unknown;
}
interface Realm {
  gold: number;
  heroes: number[];
  homeProvinceId?: number;
  _lastWages?: { heroWages: number };
  [key: string]: unknown;
}
type TheWorld = World & { characters: Character[]; players: Realm[] };

/** A fresh two-realm world in which Sir Cadoc (a copy of Hollowmere's king, no king, no host, no items) stands as
 *  Brackmoor's king's captive, taken last turn (none when `held` is false: he stands free at home). */
async function aCaptivity(held = true) {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { S } = sc.world({ realms: 2, alignments: ['Druidic', 'Neutral'] });
  const W = S as TheWorld;
  const king0 = W.characters.find((c) => c.player === 0 && c.isKing);
  const king1 = W.characters.find((c) => c.player === 1 && c.isKing);
  const hollowmere = W.players[0];
  if (!king0 || !king1 || !hollowmere) throw new Error('the world has no king of realm 0 or 1');
  const id = Math.max(...W.characters.map((c) => c.id)) + 1;
  const cadoc: Character = {
    ...structuredClone(king0),
    id,
    name: 'Sir Cadoc',
    isKing: false,
    hp: held ? 1 : 10,
    pay: 4,
    skills: { ...SKILLS },
    armies: [],
    items: [],
    location: held ? king1.location : king0.location,
    ...(held ? { captive: { realm: 1, captor: king1.id, turn: W.turn - 1 } } : {}),
  };
  W.characters.push(cadoc);
  hollowmere.heroes = [...hollowmere.heroes, id];
  hollowmere.gold = 100;
  return { sc, S: W, cadoc, king1 };
}

/** The slot rows of one turn: every living hero Rests; Hollowmere pays the ransoms given. */
function rowsFor(sc: Awaited<ReturnType<typeof aCaptivity>>['sc'], S: TheWorld, payRansoms: number[] = []) {
  return [0, 1].map((pi) => ({
    id: 'gp' + String(pi),
    user_id: 'u' + String(pi),
    player_index: pi,
    display_name: 'Realm ' + String(pi),
    orders: JSON.stringify({
      orders: Object.fromEntries(
        S.characters.filter((c) => c.alive && c.player === pi).map((c) => [String(c.id), sc.rest()]),
      ),
      encounterPlans: {},
      kingSkills: {},
      diplomacy: {},
      discoveryChoices: {},
      callReckoning: false,
      concede: false,
      messages: [],
      heroOrder: [],
      forTurn: S.turn,
      ...(pi === 0 && payRansoms.length ? { payRansoms: payRansoms.map(String) } : {}),
    }),
    orders_submitted: true,
    turn_report: JSON.stringify({}),
  }));
}
const cadocIn = (S: TheWorld, id: number) => S.characters.find((c) => c.id === id);

test("paid for: the ransom is paid as the turn starts, and he ends it free in his realm's home province", async () => {
  const { sc, S, cadoc } = await aCaptivity();
  const r = sc.play(S, rowsFor(sc, S, [cadoc.id]));
  const S2 = r.S2 as TheWorld;
  const him = cadocIn(S2, cadoc.id);
  expect(him?.captive).toBeUndefined();
  expect(him?.player).toBe(0);
  expect(him?.location).toBe(S.players[0]?.homeProvinceId);
  expect(r.text()).toContain('Ransom: ' + String(S.players[0]?.['name']) + ' pays 5g');
});

test('unpaid: held, and left off his realm’s wage bill, through two turns; released where he stands after the third', async () => {
  const free = await aCaptivity(false);
  const freeBill = (free.sc.play(free.S, rowsFor(free.sc, free.S)).S2 as TheWorld).players[0]?._lastWages?.heroWages;
  const { sc, S, cadoc, king1 } = await aCaptivity();
  let now: TheWorld = S;
  const bills: (number | undefined)[] = [];
  for (let turn = 1; turn <= 2; turn++) {
    now = sc.play(now, rowsFor(sc, now)).S2 as TheWorld;
    expect(cadocIn(now, cadoc.id)?.captive, `after turn ${String(turn)}`).toBeDefined();
    bills.push(now.players[0]?._lastWages?.heroWages);
  }
  expect(freeBill, 'a free Sir Cadoc is on the bill').toBeGreaterThan(0);
  expect(bills[0], 'a captive is not (R-406)').toBe((freeBill ?? 0) - (cadoc.pay ?? 0));
  const where = cadocIn(now, cadoc.id)?.location;
  expect(where).toBe(cadocIn(now, king1.id)?.location);
  const whereName = (now['world'] as { provinces: { name: string }[] }).provinces[where ?? -1]?.name;
  const last = sc.play(now, rowsFor(sc, now));
  now = last.S2 as TheWorld;
  const him = cadocIn(now, cadoc.id);
  expect([him?.captive, him?.player]).toEqual([undefined, null]);
  // released where he stood with his captor (a wanderer may wander on as the turn ends, as every wanderer does)
  expect(last.text()).toContain('no ransom came for Sir Cadoc; he is released in ' + String(whereName));
  expect(now.players[0]?.heroes).not.toContain(cadoc.id);
});
