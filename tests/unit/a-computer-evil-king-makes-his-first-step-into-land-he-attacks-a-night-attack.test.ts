// A computer Evil realm's king makes the first step of his turn into a neighbouring province held by a realm at war with
// his, or by no realm, a Night Attack in place of the Move (R-464, the maintainer's answer of 20 December 2026, replacing
// R-312's "never"). The order is free and once a turn (R-256, R-314) and costs the march nothing: the defenders loose
// no volley, no host on Defend rides out, and their commander counts half his Tactical.
// Why: in a full league of 2,240 games the Evil computer realms gave it in none.
// Level 1 (unit): the plan's passes (the march, the economy and its order hygiene, the heroes alone) called on the middle
// of a bot world (tests/lib/a-computer-realm-of-a-creed-…). Not lower: which step becomes the night's shows only in the
// plan the passes write.
import { describe, expect, test } from 'vitest';
import {
  aRealmOf,
  inWords,
  theOrders,
  theStep,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

const NIGHT = 'night_attack ';
const MOVE = 'move ';

/** The plan with its Night Attack read as the Move it is. */
const asMoves = (plan: readonly string[]) => plan.map((o) => (o.startsWith(NIGHT) ? MOVE + o.slice(NIGHT.length) : o));
/** A realm of the creed given at war with realm 1, which holds the outer ring or none of it (or holds it at peace); its
 *  king's host of eight companies, or a hero's, at the edge of its land. The plan the march writes him. */
function hisPlan(creed: string, o: { theRingIs: 'the foe' | 'no realm' | 'at peace'; king?: boolean }) {
  const s = aRealmOf(creed);
  const { b, ring, atWar } = s;
  if (o.theRingIs !== 'at peace') atWar();
  if (o.theRingIs !== 'no realm')
    b.ring2.forEach((p) => {
      b.own(p, o.theRingIs === 'the foe' ? 1 : 2);
    });
  const hero = b.hero({ player: 0, at: ring(0), king: o.king ?? true, troops: 8 });
  const plan = inWords(theOrders(s)(hero));
  // the phases whose step, read as a Move, leaves the realm's land
  const held = new Set([b.X.id, ...b.ring1.map((p) => p.id)]);
  let at = ring(0);
  const steps = asMoves(plan).flatMap((x, p) => {
    const to = b.nbrs(at).find((n) => x === theStep(s, at, n));
    if (!to) return [];
    at = to;
    return held.has(to.id) ? [] : [p];
  });
  return { plan, theFirstStepOut: steps[0] };
}

describe("an Evil king's first step into land he attacks is a Night Attack", () => {
  test("into the foe's land, or land no realm holds: the step's own target, once", () => {
    for (const theRingIs of ['the foe', 'no realm'] as const) {
      const { plan, theFirstStepOut } = hisPlan('Evil', { theRingIs });
      expect(
        plan.filter((x) => x.startsWith(NIGHT)),
        theRingIs,
      ).toHaveLength(1);
      expect(theFirstStepOut, theRingIs).toBeDefined();
      expect(
        plan.findIndex((x) => x.startsWith(NIGHT)),
        theRingIs,
      ).toBe(theFirstStepOut);
    }
  });
});

describe('no Night Attack', () => {
  test("from a realm of another creed, a hero who is not the king, or a king who marches on no one's land", () => {
    expect(hisPlan('Divine', { theRingIs: 'the foe' }).plan.filter((x) => x.startsWith(NIGHT))).toEqual([]);
    expect(hisPlan('Evil', { theRingIs: 'the foe', king: false }).plan.filter((x) => x.startsWith(NIGHT))).toEqual([]);
    expect(hisPlan('Evil', { theRingIs: 'at peace' }).plan.filter((x) => x.startsWith(NIGHT))).toEqual([]);
  });
});
