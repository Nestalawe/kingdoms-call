// R-423 to R-425 (the maintainer's answers of 17 December 2026): a computer Pagan realm wakes each ritual site
// it holds before it pays for a company, by the hero who stands there or the nearest lone one within three provinces;
// a hero with no host calls the Wild Hunt only when he and the beasts can win land; the king calls the mist only for a
// host that attacks under it; and no host steps along the ley but to a fight it can win.
// Why: in 48 seeded games a held site lay unwoken in 546 of 743 turns, no hero without a host ever called the Hunt, and
// 100 steps in 113 along the ley led to no attack the next turn. In 72 more, one attack in five under a possible mist
// went without it: the king's plan had no room at its start, though he only kept watch or had a phase free later (KD-961).
// Level 1 (unit): the march (runBotMovement) called on the middle of a bot world (tests/lib/a-computer-realm-of-a-creed-…).
// Not lower: what is paid for first, and which fight a rite serves, show only in the plans the march writes together.
import { describe, expect, test } from 'vitest';
import { botLedger } from '../../src/engine/bots/strategy.ts';
import { theRitesOnceTheMarchIsPlanned } from '../../src/engine/bots/the-rites-of-a-pagan-realm-its-sites-woken-before-its-companies-a-lone-heros-hunt-and-its-mist-for-an-attack.ts';
import {
  aCompany,
  aRealmOf,
  inWords,
  theOrders,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

const WAKE = 'rite Awakening';
const aSite = (sacredTo: number | null) => ({
  features: [{ name: 'The Grey Ring', ritualSite: true, discovered: true, sacredTo }],
});
const aPaganRealm = (gold?: number) => {
  const s = aRealmOf('Pagan', gold);
  /** The land beyond the realm: a realm's he is at peace with, so there is nowhere to march. */
  const nowhereToMarch = () => {
    s.b.ring2.forEach((p) => {
      s.b.own(p, 1);
    });
  };
  /** The province two steps from ring1's first, across the capital. */
  const across = s.b.must(
    s.b.ring1.find((p) => p !== s.ring(0) && !s.b.nbrs(s.ring(0)).includes(p)),
    'a province two steps off',
  );
  return { ...s, nowhereToMarch, across };
};

describe('a held site is woken before a company is paid for', () => {
  test('by the nearest lone hero, who walks there', () => {
    const s = aPaganRealm();
    s.nowhereToMarch();
    Object.assign(s.across, aSite(null));
    const king = s.b.hero({ player: 0, at: s.b.X, king: true, troops: 3 });
    const hero = s.b.hero({ player: 0, at: s.ring(0) });
    const orders = theOrders(s);
    const plan = inWords(orders(hero));
    expect(plan[2]).toBe(WAKE);
    expect(plan.slice(0, 2).every((o) => o.startsWith('move '))).toBe(true);
    expect(inWords(orders(king))).not.toContain(WAKE);
  });
  test('with the gold a host would have spent on companies', () => {
    const s = aPaganRealm(9);
    s.nowhereToMarch();
    Object.assign(s.across, aSite(null));
    Object.assign(s.b.X, { armyTypes: ['Men-at-Arms', 'Archers', 'Garrison'] });
    const king = s.b.hero({ player: 0, at: s.b.X, king: true, troops: 1 });
    const hero = s.b.hero({ player: 0, at: s.ring(0) });
    const orders = theOrders(s);
    expect(inWords(orders(hero))).toContain(WAKE);
    expect(inWords(orders(king)).filter((o) => o.startsWith('recruit '))).toEqual([]);
  });
});

describe('a hero with no host calls the Wild Hunt', () => {
  /** A lone hero at a woken site on the realm's edge, wild land beside it, the land beyond as the test leaves it. */
  const hisPlan = (isThereLandToWin: boolean) => {
    const s = aPaganRealm();
    if (!isThereLandToWin) s.nowhereToMarch();
    Object.assign(s.ring(0), aSite(0), { race: 'Primal:Thunderbird', armyTypes: ['Thunderbirds'] });
    s.b.hero({ player: 0, at: s.b.X, king: true, troops: 3 });
    const hero = s.b.hero({ player: 0, at: s.ring(0), skills: { druid: 3 } });
    return inWords(theOrders(s, ['march'])(hero));
  };
  test('when he and the beasts can win land, and marches on it', () => {
    const plan = hisPlan(true);
    expect(plan[0]).toMatch(/^rite wild hunt:/);
    expect(plan[1]).toMatch(/^move /);
  });
  test('not for land the beasts reach only after the next turn', () => {
    const hisPlanWith = (theBeasts: string) => {
      const s = aPaganRealm();
      const { b } = s;
      const near = [b.X, ...b.ring1, ...b.ring2];
      const beyond = [...new Set(b.ring2.flatMap(b.nbrs))].filter((p) => !near.includes(p));
      near.forEach((p) => {
        b.own(p, 0);
        p.terrain = 'plain';
      });
      // the only land he may take lies across the realm from him, five steps off
      const here = b.must(b.ring2[0], 'his province');
      const stepsFromHim = new Map([[here, 0]]);
      for (const [p, d] of stepsFromHim)
        b.nbrs(p).forEach((q) => {
          if (!stepsFromHim.has(q) && near.includes(p)) stepsFromHim.set(q, d + 1);
        });
      beyond.forEach((p) => {
        b.own(p, (stepsFromHim.get(p) ?? 0) === 5 ? null : 1);
        Object.assign(p, { terrain: 'plain', race: 'Human', tax: 8, armyTypes: [], exploredBy: { 0: 100 } });
      });
      Object.assign(here, aSite(0), { race: 'Primal', armyTypes: [theBeasts] });
      s.b.hero({ player: 0, at: s.b.X, king: true, troops: 3 });
      const hero = s.b.hero({ player: 0, at: here, skills: { druid: 3 } });
      return inWords(theOrders(s, ['march'])(hero))[0];
    };
    expect(hisPlanWith('Thunderbirds')).toMatch(/^rite wild hunt:/);
    expect(hisPlanWith('Stone Giants')).not.toMatch(/^rite wild hunt:/);
  });
  test('never when there is none to win', () => {
    expect(hisPlan(false).some((o) => o.startsWith('rite wild hunt'))).toBe(false);
  });
});

describe('the king calls the mist', () => {
  /** The king's host at a woken site on the realm's edge; at war with realm 1, which holds the land beyond. */
  const hisPlan = (troops: number, theFoesGarrison: number) => {
    const s = aPaganRealm();
    s.nowhereToMarch();
    s.atWar();
    s.b.ring2.forEach((p) => {
      p.garrisonArmies = Array.from({ length: theFoesGarrison }, () =>
        aCompany('Men-at-Arms', 'Human', { quality: 'Elite' }),
      );
    });
    Object.assign(s.ring(0), aSite(0));
    const king = s.b.hero({ player: 0, at: s.ring(0), king: true, troops });
    return inWords(theOrders(s, ['march'])(king));
  };
  test('for a host that attacks under it, before the attack', () => {
    const plan = hisPlan(10, 1);
    expect(plan[0]).toBe('call_mist');
    expect(plan.some((o) => o.startsWith('move '))).toBe(true);
  });
  test('and the host that attacks with his waits a phase with him', () => {
    const s = aPaganRealm();
    const { b, ring } = s;
    s.nowhereToMarch();
    s.atWar();
    Object.assign(ring(0), aSite(0));
    const theLand = b.must(
      b.nbrs(ring(0)).find((p) => b.ring2.includes(p)),
      'land beyond the realm',
    );
    const plan = Array.from({ length: 5 }, (_, p) =>
      p === 0
        ? { action: 'move', target: String(theLand.id), extra: '', desc: 'Assault' }
        : { action: 'practice', target: 'melee', extra: '' },
    );
    const two = [true, false].map((king) => b.hero({ player: 0, at: ring(0), king, troops: 5 }));
    const orders = theOrders(
      s,
      [
        (input) => {
          theRitesOnceTheMarchIsPlanned(input, botLedger(input));
        },
      ],
      Object.fromEntries(two.map((c) => [c.id, plan.slice()])),
    );
    const [theKings = [], theOthers = []] = two.map((c) => inWords(orders(c)));
    expect(theKings[0]).toBe('call_mist');
    expect([theKings, theOthers].map((p) => p.findIndex((o) => o.startsWith('move ')))).toEqual([1, 1]);
  });
  describe('in a phase he can spare before the attack, though his plan has no room at its start', () => {
    const work = { action: 'recruit', target: 'Men-at-Arms', extra: '' };
    const watch = { action: 'defend', target: '', extra: '', desc: 'Watch' };
    const drill = { action: 'practice', target: 'melee', extra: '' };
    /** The king's plan and that of a host of his realm at the woken site, which marches on realm 1's land in the phase
     *  given: the king's words for it, `home` a step within the realm and `attack` the host's own. */
    const hisPlan = (
      theKings: readonly ('attack' | 'home' | 'work' | 'watch' | 'drill')[],
      theHostAttacksInPhase: number | null,
    ) => {
      const s = aPaganRealm();
      const { b, ring } = s;
      s.nowhereToMarch();
      s.atWar();
      Object.assign(ring(0), aSite(0));
      const theLand = b.must(
        b.nbrs(ring(0)).find((p) => b.ring2.includes(p)),
        'land beyond the realm',
      );
      const to = (id: number) => ({ action: 'move', target: String(id), extra: '', desc: 'Assault' });
      const theOrder = { attack: to(theLand.id), home: to(b.X.id), work, watch, drill };
      const king = b.hero({ player: 0, at: ring(0), king: true, troops: 5 });
      const other = b.hero({ player: 0, at: ring(0), troops: 5 });
      const orders = theOrders(
        s,
        [
          (input) => {
            theRitesOnceTheMarchIsPlanned(input, botLedger(input));
          },
        ],
        {
          [king.id]: theKings.map((o) => theOrder[o]),
          [other.id]: Array.from({ length: 5 }, (_, p) => (p === theHostAttacksInPhase ? theOrder.attack : work)),
        },
      );
      return inWords(orders(king)).map((o) => o.split(' ')[0]);
    };
    test('in place of the watch he keeps before he marches', () => {
      expect(hisPlan(['watch', 'attack', 'work', 'work', 'work'], null)).toEqual([
        'call_mist',
        'move',
        'recruit',
        'recruit',
        'recruit',
      ]);
    });
    test('after a step of his own, while another host has still to attack', () => {
      expect(hisPlan(['home', 'drill', 'work', 'work', 'work'], 3)).toEqual([
        'move',
        'call_mist',
        'recruit',
        'recruit',
        'recruit',
      ]);
    });
    test('never once the attack is made, nor in place of an order that does something', () => {
      expect(hisPlan(['home', 'drill', 'work', 'work', 'work'], 1)).not.toContain('call_mist');
      expect(hisPlan(['work', 'work', 'work', 'work', 'work'], 3)).not.toContain('call_mist');
    });
  });
  test('not for a host that only stands there', () => {
    expect(hisPlan(1, 12)).not.toContain('call_mist');
  });
});

test('a host steps along the ley to a fight it can win, and never to one it would lose', () => {
  const hisPlan = (troops: number, king = true) => {
    const s = aPaganRealm();
    const { b, ring, across } = s;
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
        p.garrisonArmies = king ? [aCompany('Men-at-Arms')] : [];
      });
    s.atWar();
    const hero = b.hero({ player: 0, at: ring(0), king, troops });
    if (!king) [true, false].map((k) => b.hero({ player: 0, at: across, king: k, troops: 5 }));
    return inWords(theOrders(s, ['march'])(hero)).filter((o) => o.startsWith('rite ley'));
  };
  expect(hisPlan(10)).toHaveLength(1);
  expect(hisPlan(1)).toEqual([]);
  // a hero who only brings his few companies to a commander attacks nothing next turn: he stays off the ley
  expect(hisPlan(2, false)).toEqual([]);
});
