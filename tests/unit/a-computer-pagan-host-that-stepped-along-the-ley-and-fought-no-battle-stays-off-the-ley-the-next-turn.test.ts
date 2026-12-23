// A computer Pagan host that stepped along the ley last turn and fought no battle stays off the ley this turn (R-462,
// a maintainer's answer of 20 December 2026). From afar its realm's view showed no garrison beside the far site; once
// there, the host sees one it can't beat, declines, and would step again. Its realm's record of the turn just played
// (the steps along the ley its heroes took, and the battles they led, as its report told them) holds it back; a host
// that fought, and one that never stepped, step as they otherwise would.
// Level 1 (unit): the march (runBotMovement) called on the middle of a bot world (tests/lib/a-computer-realm-of-a-creed-…),
// staged as the ley case of a-computer-pagan-realm-wakes-its-sites-…-and-veils-only-for-a-fight.test.ts is. Not
// lower: whether a host steps shows only in the plan the march writes.
import { expect, test } from 'vitest';
import {
  aCompany,
  aRealmOf,
  inWords,
  theOrders,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

const aSite = (sacredTo: number | null) => ({
  features: [{ name: 'The Grey Ring', ritualSite: true, discovered: true, sacredTo }],
});

/** A Pagan king of 10 companies at his realm's site; beyond the other site, two steps off, lies an enemy's land he can
 *  win. Last turn, as his realm's record keeps it: he stepped along the ley, or not; and he led a battle, or not. */
const hisLeySteps = (last: { stepped: boolean; fought: boolean }) => {
  const s = aRealmOf('Pagan');
  const { b, ring } = s;
  const across = b.must(
    b.ring1.find((p) => p !== ring(0) && !b.nbrs(ring(0)).includes(p)),
    'a province two steps off',
  );
  // the land about his own site is a realm's at peace with his; only beyond the other site lies an enemy's
  [b.X, ...b.ring1, ...b.ring2]
    .filter((p) => p !== ring(0) && p !== across)
    .forEach((p) => {
      b.own(p, 2);
    });
  Object.assign(ring(0), aSite(0));
  Object.assign(across, aSite(0));
  b.ring2
    .filter((p) => b.nbrs(across).includes(p))
    .forEach((p) => {
      b.own(p, 1);
      p.garrisonArmies = [aCompany('Men-at-Arms')];
    });
  s.atWar();
  const hero = b.hero({ player: 0, at: ring(0), king: true, troops: 10 });
  const lastTurn = b.G.turn - 1;
  const realm = b.must(b.G.players[0], 'realm 0');
  if (last.stepped) realm['_theStepsAlongTheLeyItsHeroesTook'] = [{ t: lastTurn, h: hero.id, p: ring(0).id }];
  if (last.fought)
    realm['_theBattlesItsHeroesLed'] = [
      { t: lastTurn, p: across.id, o: 1, h: hero.id, a: 1, w: 1, n: 10, l: 0, s: 100 },
    ];
  return inWords(theOrders(s, ['march'])(hero)).filter((o) => o.startsWith('rite ley'));
};

test('a host that stepped along the ley and fought no battle stays off it; one that fought, or never stepped, steps', () => {
  expect(hisLeySteps({ stepped: false, fought: false })).toHaveLength(1);
  expect(hisLeySteps({ stepped: true, fought: true })).toHaveLength(1);
  expect(hisLeySteps({ stepped: true, fought: false })).toEqual([]);
});
