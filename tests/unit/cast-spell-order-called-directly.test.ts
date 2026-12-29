// The Cast Spell order's own function (src/engine/orders/, one of the families processOrder hands an order to),
// called directly on the engine's modules on the middle of a bot world
// (lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts), its stand-ins vi.spyOn on each one's module; the
// experience rolls from the board's recorder, which misses a voyage's roll (no case reads Naval). First the cases
// scenario/cast-spell-order-in-a-whole-turn.test.ts plays through a whole turn (lib/cast-spell-order-cases.ts), here
// one phase at a time, the orders read from the turn's list as processOrder reads them (a spell item's Use Item handed
// over as a cast, as processOrder turns it into one), with the same dice; then what the cases leave to a direct call:
// what the turn's end takes back (a Clairvoyance replaced, an illusion at a low die), the minor title Warlock (titles
// start at turn 5), a charmed hero's refusal and a mark named by a pre-order reference, the telemetry, each die where
// it falls; the helper a failed Charm calls (the backlash, with the duel's
// outcome stood in); and properties of the spells. The balance matrix never gives a mastery spell, Part Sea, Holy
// Symbol, Clairvoyance, Hide Lairs or Control Undead's scan.
// Level 1: one function, called with what processOrder hands it.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// The function (`resolveCastSpellOrder`), called directly on the same cases one phase at a time with the same
// dice (a spell item's Use Item handed over as `processOrder` turns it into a cast), then what the cases leave to a
// direct call: the turn's statistics for each cast; the Warlock's extra cast in his best school (titles start at turn
// 5); a charmed hero's refusal and what it allows; a mark named by a pre-order reference (hired, raised, charmed;
// nobody); a mastery spell worked last turn; an item's cast that leaves the Wailing Phylactery unspent; which refusals
// spend no slot; what the turn's end takes back, seen mid-turn (Part Sea's plain and its mark, a battle there on the
// plain's row, a flooded forest parted with the Flood lifted (R-084), a Flood's, the five elementals by the die, a
// Clairvoyance replaced, Illusory Terrain by the dice, Oratory, Curse, phantoms, Invisibility, a Veil); Resurrect's
// guards and the orders a realm wrote for the raised hero (the caster's own card first, after the cast only, Defend for
// the rest); Charm's (the orders, his watch dropped, his movement, the marks of an enemy seized,
// the resistance capped at 95); the helper a failed Charm calls (`charmBacklash`, handed why as a record,
// with the duel stood in: no roll for a hero gone or fallen, 50 and 51, Flee on either side, combat
// tactics only, the HP and their floor, a wanderer's HP, the kill credited, one who can't be killed, who is told); the
// details the planted faults and a mutation session asked for (a Divine Judgment
// refused on his own realm's hero teaches no White Magic; Death's Dominion raises five at most when items lift his
// Necromancy past 5). The balance matrix never gives a mastery spell, Part Sea, Holy Symbol,
// Clairvoyance, Hide Lairs or Control Undead's scan. Properties: the casting limit and the chance (the level counted to
// 5, 10% more at level 8); a cast lands exactly within its chance; Curse halves, cast after cast; Psychic Blast takes
// two levels in all; Telekinetic Storm strikes min(level, companies), each down a tier or gone; Dominate and Chain
// Lightning make and lose no company; Divine Judgment's damage and its floor; Skeletal Armies and Death's Dominion
// raise as their level allows, the best first; Bless Province's ward and tax; a hostile spell never touches his own
// realm's hero. Planted faults: in the PR that made the function.
// R-119: a Curse and a Charm at another realm's hero whose Invisibility holds are refused before the
// roll, with a line naming no one (the cases); a realm that watches him by Clairvoyance still works its spell on him.
// An Oratory at another realm's hero named by a pre-order reference is refused before the roll where his Invisibility
// holds, and its refusal names him where it doesn't. The spell's mark is read once, for a charmed hero's refusal, the
// check before the roll, the spell and a fizzled Charm's backlash: a mark that names no hero finds none, so Oratory and Phantasmal Armies land on
// their caster, never on the game's first hero (id 0); a mark of 0 still names him, and province 0; a hero named by a
// pre-order reference standing elsewhere is refused before the roll.
// Where a skill gain follows a cast (B-31's sweep): one roll in its school when the spell is worked, none when its
// work ends the cast, for every outcome of Cataclysm, Dominate, Divine Judgment, Death's Dominion, Resurrect, the Veil,
// Charm and Phantasmal Armies that a cast can reach.
import fc from 'fast-check';
import { describe, expect, test, vi } from 'vitest';
import { CAST_SPELL_ORDER_CASES, LANDS, stageCase, type CastSpellOrderCase } from '../lib/cast-spell-order-cases.ts';
import { companies, item } from '../lib/item-and-army-order-cases.ts';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  withDice,
  recordExperienceRolls,
  withCaseDice,
  withRolls,
  withThesePercentileRollsInTurn,
  type Board,
  type Character,
  type HeroSpec,
  type Line,
  type Order,
  type Unit,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { plainRealms } from '../lib/recruit-hire-and-realm-works-order-cases.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import { theWordsOf } from '../../src/views/prose/the-words-of-each-line.ts';
import { timeLimitForPropertyRuns } from '../lib/time-limits.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
const recording = recordExperienceRolls(engine);
type Fn = (...a: unknown[]) => unknown;
// (the engine's own modules, fresh with it; each function and table named, so knip sees which exports are read)
const { resolveCastSpellOrder } =
  await import('../../src/engine/orders/cast-spell-order-white-psychic-illusory-elemental-and-necromancy-spells.ts');
const { resolveUseItemOrder } = await import('../../src/engine/orders/item-orders-equip-use-and-send-magic-items.ts');
const { resolveVanishOrder } =
  await import('../../src/engine/orders/espionage-orders-spy-steal-sabotage-grand-heist-assassinate-and-vanish.ts');
const { resolveRestOrder } =
  await import('../../src/engine/orders/research-and-practice-orders-discoveries-skill-drills-and-rest.ts');
const { charmBacklash } =
  await import('../../src/engine/orders/spells/psychic-spells-the-cast-spell-order-works-and-the-charms-backlash.ts');
const { normaliseAction } =
  await import('../../src/engine/rules-on-plain-values/the-kind-of-order-each-name-of-an-order-reads-as.ts');
const { provOf: theProvinceOf } = await import('../../src/engine/world/map-helpers.ts');
const { effStat } = await import('../../src/engine/heroes/effective-skills-and-hidden-heroes.ts');
const { theStatisticsOfTheTurn: theStatisticsTheViewsBuild } =
  await import('../../src/views/the-statistics-of-the-turn.ts');
const { SPELL_DEFS_P } = await import('../../src/content/kingdoms-call-data.ts');
const { terrainMod } = await import('../../src/engine/battle/terrain-and-unit-strength.ts');
const { preferDryGround } = await import('../../src/engine/units/sea-lift-stranding-and-retreats.ts');
// (the modules a stand-in is put on: charmBacklash calls the duel and the kill's credit from another file, and
// Dominate the hosts gained, so a vi.spyOn on each reaches those calls: docs/traps.md)
const theDuels = await import('../../src/engine/personal-combat/duels-and-character-encounters.ts');
const theExperience = await import('../../src/engine/heroes/experience-skill-rises-and-earned-hp.ts');
const theHostsGained = await import('../../src/engine/battle/hosts-gained-in-a-province.ts');
const theFunctions: Record<string, unknown> = {
  charmBacklash,
  effStat,
  normaliseAction,
  provOf: theProvinceOf,
  resolveCastSpellOrder,
  resolveRestOrder,
  resolveUseItemOrder,
  resolveVanishOrder,
};
const fn = (name: string) => must(theFunctions[name], name) as Fn;
/** The turn's statistics as the writer reads them, built by the views from the facts the turn filed. */
const theStatisticsOfTheTurn = theStatisticsTheViewsBuild as unknown as (telemetry: unknown) => {
  spells: Record<string, unknown>[];
};
const provOf = fn('provOf');
const SPELL_DEFS: Record<string, unknown> = SPELL_DEFS_P;

/** The spell item a Use Item names, as processOrder finds it: `{item, spell}`, or null. */
const itemCast = (c: Character, target: string) => {
  const it = c.items.find((x) => String(x['id']) === target || x['name'] === target);
  const effect = it?.['effect'] as { stat?: string; spell?: string } | undefined;
  return it && effect?.stat === 'castSpell' && effect.spell && SPELL_DEFS[effect.spell]
    ? { item: String(it['name']), spell: effect.spell }
    : null;
};
/** One order, as processOrder hands it over in phase `ph`: the Cast Spell function takes the context, then the hero,
 *  the order, the phase, its target and extra, his province, his realm and the spell item he works it from (or null),
 *  in that order. */
const play = (b: Board, c: Character, o: Order, ph = 0) => {
  b.tc._currentPhase = ph;
  b.tc._logCtx = { charId: c.id, phase: ph };
  const prov = provOf(b.tc, c);
  const player = c.player == null ? undefined : b.G.players[c.player];
  const { target, extra } = o;
  const action = fn('normaliseAction')(o) as string; // as processOrder reads it ("Cast Spell" from the order form)
  const castFrom = action === 'use_item' ? itemCast(c, target) : null;
  const call: Record<string, () => unknown> = {
    cast_spell: () => fn('resolveCastSpellOrder')(b.tc, c, o, ph, target, extra, prov, player, null),
    use_item: () =>
      castFrom
        ? fn('resolveCastSpellOrder')(b.tc, c, o, ph, target, extra, prov, player, castFrom)
        : fn('resolveUseItemOrder')(b.tc, c, target, prov),
    vanish: () => fn('resolveVanishOrder')(b.tc, c, prov),
    rest: () => fn('resolveRestOrder')(b.tc, c, prov),
    defend: () => undefined,
  };
  must(call[action], 'the order ' + action)();
  b.tc._logCtx = { charId: null, phase: null };
};
/** Runs `body` with the percentile rolls (d100) given in turn, and every other die at `die`: the board's
 *  withThesePercentileRollsInTurn (d100 stood in on its module, and pctRoll, which calls it inside that file). */
function rolls<T>(d100s: number[], body: () => T, die = 0.99999): T {
  return withThesePercentileRollsInTurn(engine, d100s, body, die);
}
const linesOf = (b: Board, c: Character) => b.lines().filter((l: Line) => l.charId === c.id);
const textOf = (b: Board, c: Character) =>
  linesOf(b, c)
    .map((l) => l.text)
    .join('\n');
const allText = (b: Board) =>
  b
    .lines()
    .map((l) => l.text)
    .join('\n');
const fresh = () => {
  const b = board(engine, world, 0);
  plainRealms(b);
  // each realm Neutral (a Divine realm counts its casters' White a level higher, R-280)
  b.G.players.forEach((pl) => {
    pl['heroes'] = [];
    pl['alignment'] = 'Neutral';
  });
  return b;
};
const realm = (b: Board, i = 0) => must(b.G.players[i], 'realm ' + String(i));
const at = (b: Board, skills: Record<string, number> = {}, s: Partial<HeroSpec> = {}) =>
  hero(b, { player: 0, at: b.X, skills: { melee: 2, tactical: 2, march: 1, ...skills }, ...s });
const rival = (b: Board, s: Partial<HeroSpec> = {}, skills: Record<string, number> = {}) =>
  at(b, skills, { player: 1, ...s });
/** The game's first hero (id 0), stood as `at` stands a hero: the id a world's first hero has. */
const theGamesFirstHero = (b: Board, skills: Record<string, number> = {}, s: Partial<HeroSpec> = {}) => {
  const h = at(b, skills, s);
  const where = must(b.G.world.provinces[h.location], 'where he stands');
  where.characters = where.characters.map((id) => (id === h.id ? 0 : id));
  h.id = 0;
  return h;
};
const o = (action: string, target: string | number = '', extra: string | number = ''): Order => ({
  action,
  target: String(target),
  extra: String(extra),
  desc: '',
});
const cast = (spell: string, extra: string | number = '') => o('cast_spell', spell, extra);
const ring1 = (b: Board, i: number) => must(b.ring1[i], 'a neighbour of the middle');
const G_ = (b: Board) => b.G as unknown as Record<string, unknown>;
/** Casts `spell` for `c` in phase `ph`, the order in the turn's list as processOrder reads it. */
const casts = (b: Board, c: Character, spell: string, extra: string | number = '', ph = 0) => {
  const order = cast(spell, extra);
  const list = b.G.turnOrders[c.id] ?? [null, null, null, null, null];
  list[ph] = order;
  b.G.turnOrders[c.id] = list;
  play(b, c, order, ph);
  return order as Order & { _castNotWorked?: boolean };
};

describe.each(CAST_SPELL_ORDER_CASES)('Cast Spell (%s), called directly: the whole-turn cases', (_, cases) => {
  test.each(cases.filter((c) => !c.wholeTurnOnly).map((c) => [c.name, c] as const))(
    '%s',
    (_name, c: CastSpellOrderCase) => {
      const b = board(engine, world, 0);
      const s = stageCase(b, c);
      b.G.turnOrders = Object.fromEntries(s.orders.map(([h, os]) => [h.id, os]));
      const { xp } = recording(() => {
        withCaseDice(engine, c.dice ?? LANDS, () => {
          for (let ph = 0; ph < 5; ph++)
            for (const [h] of s.orders) {
              const next = b.G.turnOrders[h.id]?.[ph];
              if (h.alive && next) play(b, h, next as Order, ph);
            }
        });
      });
      const { got, want } = c.check({ world: b.G, lines: linesOf(b, s.hero), all: b.lines(), turn: b.G.turn, xp }, s);
      expect(got).toEqual(want);
    },
  );
});

/** A line of the duel the stand-in fights, as the fact it is (every line is a fact). */
const THE_FIRST_BLOW = { kind: 'one fighter has the initiative', firstName: 'Brann' } as const;

/** Runs `body` with personal combat stood in by `end` (resolveCharVsChar, by vi.spyOn on its module for the test's
 *  length), recording the plans each side fought on. */
function duelEndsIn<T>(
  end: { atkHp: number; defHp: number; atkKilled?: boolean; defKilled?: boolean; narrative?: NarrativeLine[] },
  body: (plans: string[][][]) => T,
): T {
  const plans: string[][][] = [];
  const theDuel = vi.spyOn(theDuels, 'resolveCharVsChar').mockImplementation((_tc, _a, _d, atkPlan, defPlan) => {
    plans.push([[...must(atkPlan, "the attacker's plan")], [...must(defPlan, "the defender's plan")]]);
    return { narrative: end.narrative ?? [], atkKilled: false, defKilled: false, fledId: null, ...end }; // nobody fled
  });
  try {
    return body(plans);
  } finally {
    theDuel.mockRestore();
  }
}
/** Runs `body`, recording each kill credited (awardKillXP, by vi.spyOn on its module for the test's length, still
 *  credited) as [killer, slain]. */
function killsIn(body: () => void): [unknown, unknown][] {
  const was = theExperience.awardKillXP;
  const kills: [unknown, unknown][] = [];
  const theCredit = vi.spyOn(theExperience, 'awardKillXP').mockImplementation((tc, killer, slain, ...rest) => {
    kills.push([must(killer, 'the killer').id, must(slain, 'the slain').id]);
    was(tc, killer, slain, ...rest);
  });
  try {
    body();
  } finally {
    theCredit.mockRestore();
  }
  return kills;
}

// ── The casting ─────────────────────────────────────────────────────────────────────────────────────────────────
describe('Cast Spell, called directly: the casting', () => {
  test("each cast is recorded in the turn's statistics: phase, realm, hero, spell, school, level, chance, whether it landed, an item", () => {
    const b = fresh();
    const h = at(b, { white: 3 });
    const censer = item(b, 'Censer of Plenty');
    const w = at(b, {});
    w.items = [censer];
    rolls([1, 100], () => {
      casts(b, h, 'Holy Symbol', '', 2);
      casts(b, h, 'Holy Symbol', '', 3);
    });
    rolls([1], () => {
      play(b, w, o('use_item', String(censer['id']), b.X.id), 1);
    });
    const tel = theStatisticsOfTheTurn(b.tc['_tel']).spells;
    expect(tel).toEqual([
      { ph: 2, pi: 0, charId: h.id, spell: 'Holy Symbol', school: 'white', lvl: 3, chance: 60, ok: true, item: false },
      { ph: 3, pi: 0, charId: h.id, spell: 'Holy Symbol', school: 'white', lvl: 3, chance: 60, ok: false, item: false },
      {
        ph: 1,
        pi: 0,
        charId: w.id,
        spell: 'Bless Province',
        school: 'white',
        lvl: 3,
        chance: 95,
        ok: true,
        item: true,
      },
    ]);
  });

  test('a cast still works when the statistics have no list for spells', () => {
    const b = fresh();
    b.tc['_tel'] = {};
    const h = at(b, { white: 1 });
    rolls([1], () => casts(b, h, 'Holy Symbol'));
    expect(textOf(b, h)).toContain('there is nothing to cleanse');
  });

  test.each([
    [2, 1, 2],
    [3, 2, 3],
    [4, 3, 4],
  ])(
    'the Warlock (a minor title) casts once more a turn in his best school: White %i, limit %i, then %i',
    (white, plain, warlock) => {
      for (const [holds, want] of [
        [false, plain],
        [true, warlock],
      ] as const) {
        const b = fresh();
        const h = at(b, { white });
        if (holds) G_(b)['_minorHolders'] = { warlock: { charId: h.id } };
        rolls([1, 1, 1, 1, 1], () => {
          for (let ph = 0; ph < 5; ph++) casts(b, h, 'Holy Symbol', '', ph);
        });
        expect(linesOf(b, h).filter((l) => l.text.startsWith(`📊 ${h.name} casts`)).length).toBe(want);
      }
    },
  );

  test("the Warlock's extra cast is only in his best school", () => {
    const b = fresh();
    const h = at(b, { white: 2, psychic: 3 });
    G_(b)['_minorHolders'] = { warlock: { charId: h.id } };
    rolls([1, 1], () => {
      casts(b, h, 'Holy Symbol', '', 0);
      casts(b, h, 'Holy Symbol', '', 1);
    });
    expect(textOf(b, h)).toContain(`${h.name}: White Magic level 2 casting limit (1/1 per turn). Holy Symbol blocked.`);
  });

  test("a charmed enemy hero won't turn hostile magic on his own lord's people, and the refusal spends no slot", () => {
    const b = fresh();
    const h = at(b, { psychic: 2 });
    Object.assign(h, { _charmTempControl: true, _charmOriginalPlayer: 1 });
    const lord = rival(b, {}, { melee: 1 });
    const order = rolls([], () => casts(b, h, 'Psychic Blast', lord.id));
    expect(textOf(b, h)).toContain(
      `${h.name} lets the Psychic Blast die on their lips — the Charm bends their will, but not so far as to turn them on their own lord's people.`,
    );
    expect(order._castNotWorked).toBe(true);
    expect(lord.skills).toEqual({ melee: 1, tactical: 2, march: 1 });
  });

  test("a charmed hero won't turn hostile magic on his lord's hero who is the game's first (id 0), named by his id", () => {
    const b = fresh();
    const lord = theGamesFirstHero(b, { melee: 1 }, { player: 1 });
    const h = at(b, { psychic: 2 });
    Object.assign(h, { _charmTempControl: true, _charmOriginalPlayer: 1 });
    const order = rolls([], () => casts(b, h, 'Psychic Blast', '0'));
    expect(textOf(b, h)).toContain(`${h.name} lets the Psychic Blast die on their lips`);
    expect([!!order._castNotWorked, lord.skills]).toEqual([true, { melee: 1, tactical: 2, march: 1 }]);
  });

  test("a charmed hero may still turn other spells on his lord's people, and hostile ones on another realm's", () => {
    const b = fresh();
    const h = at(b, { psychic: 4 });
    Object.assign(h, { _charmTempControl: true, _charmOriginalPlayer: 1 });
    const lord = rival(b, {}, { melee: 1 });
    const other = at(b, {}, { player: 2 });
    rolls([1, 1], () => {
      casts(b, h, 'Clairvoyance', lord.id, 0);
      casts(b, h, 'Psychic Blast', other.id, 1);
    });
    expect(textOf(b, h)).toContain(`opens their mind's eye upon ${lord.name}`);
    expect(textOf(b, h)).toContain(`unleashes Psychic Blast — ${other.name}'s mind buckles`);
  });

  test('a hero of his realm named by a pre-order reference (a hero hired, raised or charmed this turn) is found by his id', () => {
    for (const kind of ['hired', 'resurrect', 'charm']) {
      const b = fresh();
      const h = at(b, { psychic: 1 });
      const f = at(b, {}, { troops: 2 });
      rolls([1], () => casts(b, h, 'Oratory', `${kind}_${String(f.id)}_via_${String(h.id)}_ph0`));
      expect(textOf(b, h)).toContain(`lifts ${f.name}'s troops`);
    }
  });

  // An Oratory at another realm's hero named by a pre-order reference: where his Invisibility holds, refused before the
  // roll by R-119's check, with a line naming no one; else its refusal names him.
  test("an Oratory at another realm's hero named by a pre-order reference finds no one where he is hidden, else names him", () => {
    const refusal = (hidden: boolean, watched: boolean) => {
      const b = fresh();
      const h = at(b, { psychic: 1 }, { player: 1 });
      const m = at(b);
      if (hidden) m['_invisTurn'] = b.G.turn;
      if (watched) realm(b, 1)['_clairCharThisTurn'] = m.id;
      rolls([1], () => casts(b, h, 'Oratory', `charm_${String(m.id)}_via_${String(h.id)}_ph0`));
      const line = must(
        linesOf(b, h).find((l) => l.text.includes('Oratory can only stir') || l.text.includes('finds no one')),
        'the refusal',
      ).text;
      return line.includes(m.name) ? 'names him' : line.replaceAll(h.name, 'Brann');
    };
    expect(refusal(true, false)).toBe(
      'Brann looks for the one Oratory was to be worked upon, and finds no one; it is never worked, and costs Brann nothing.',
    );
    expect(refusal(true, true)).toBe('names him');
    expect(refusal(false, false)).toBe('names him');
  });

  test('a pre-order reference to a hero nobody knows falls back to the caster himself', () => {
    const b = fresh();
    const h = at(b, { psychic: 1 });
    rolls([1], () => casts(b, h, 'Oratory', `hired_99999_via_${String(h.id)}_ph0`));
    expect(textOf(b, h)).toContain(`lifts their own troops`);
  });

  // A mark that names no hero finds none, so the spells that read it as the caster himself land on him; the game's
  // first hero (id 0) is found only where the mark names him.
  test("an Oratory that names no hero stirs the caster's own troops, not the game's first hero of another realm", () => {
    const b = fresh();
    const king = theGamesFirstHero(b, {}, { king: true, troops: 2 });
    const h = rival(b, { troops: 2 }, { psychic: 1 });
    const order = rolls([1], () => casts(b, h, 'Oratory', ''));
    expect(textOf(b, h)).toContain(
      `${h.name}'s stirring Oratory lifts their own troops — every army travelling with ${h.name} fights one quality level higher this turn.`,
    );
    expect([h['_oratoryBoost'], king['_oratoryBoost'], !!order._castNotWorked]).toEqual([1, undefined, false]);
  });

  test("in the realm of the game's first hero, a spell that names no hero lands on its caster, not on him", () => {
    const b = fresh();
    const beside = theGamesFirstHero(b, {}, { troops: 2 });
    const h = at(b, { psychic: 1 }, { troops: 2 });
    rolls([1], () => casts(b, h, 'Oratory', ''));
    expect
      .soft([h['_oratoryBoost'], beside['_oratoryBoost']], 'Oratory: the caster, then hero 0 beside him')
      .toEqual([1, undefined]);
    const b2 = fresh();
    const away = theGamesFirstHero(b2, {}, { at: ring1(b2, 0), troops: 2 });
    const m = at(b2, { illusory: 1 }, { troops: 10 });
    rolls([1], () => casts(b2, m, 'Phantasmal Armies', ''));
    expect(textOf(b2, m)).not.toContain('beyond its reach');
    expect(
      [(m['_phantoms'] as Unit[] | undefined)?.length, away['_phantoms']],
      'Phantasmal Armies: the caster, then hero 0 away',
    ).toEqual([1, undefined]);
  });

  test('a province mark of 0 still names province 0, the first of the map, from a province beside it', () => {
    const b = fresh();
    const first = must(b.G.world.provinces[0], 'province 0');
    const beside = must(b.nbrs(first)[0], 'a neighbour of province 0');
    const h = at(b, { elemental: 1 }, { at: beside });
    rolls([1], () => casts(b, h, 'Earthquake', '0'));
    expect([first.id, first['_earthquakeNoTax'], beside['_earthquakeNoTax']]).toEqual([0, b.G.turn, undefined]);
  });

  test("a hero of his realm named by a pre-order reference and standing elsewhere is refused before the roll, as R-119's check has it", () => {
    const b = fresh();
    const h = at(b, { psychic: 1 }, { troops: 2 });
    const f = at(b, {}, { at: ring1(b, 0), troops: 2 });
    const order = rolls([1], () => casts(b, h, 'Oratory', `hired_${String(f.id)}_via_${String(h.id)}_ph0`));
    expect(textOf(b, h)).toContain(`${h.name} looks for ${f.name} to work Oratory upon, and finds them gone`);
    expect([!!order._castNotWorked, h['_oratoryBoost'], f['_oratoryBoost']]).toEqual([true, undefined, undefined]);
  });

  test('a mastery spell worked last turn may be worked again this turn', () => {
    const b = fresh();
    const h = at(b, { white: 7 });
    h['_masterySpellUsed'] = { Sanctuary: b.G.turn - 1 };
    rolls([1], () => casts(b, h, 'Sanctuary', b.X.id));
    expect(b.X['_sanctuaryTurn']).toBe(b.G.turn);
    expect(h['_masterySpellUsed']).toEqual({ Sanctuary: b.G.turn });
  });

  test("a spell item's cast does not spend the Wailing Phylactery: the hero's own Necromancy spell after it still cannot fail", () => {
    const b = fresh();
    b.own(b.X, 0);
    const h = at(b, { necromancy: 3 });
    const bell = item(b, "Reaper's Bell");
    h.items = [bell, item(b, 'Wailing Phylactery')];
    b.X['battleGraves'] = companies(4);
    rolls([95, 100], () => {
      play(b, h, o('use_item', String(bell['id'])), 0);
      casts(b, h, 'Skeletal Armies', '', 1);
    });
    const t = textOf(b, h);
    expect(t).toContain(`casts Skeletal Armies (Necromancy 3): 95% chance [roll 95 ✓]`);
    expect(t).toContain(`casts Skeletal Armies (Necromancy 3): 100% chance [roll 100 ✓]`);
    expect(h['_necroAutoUsed']).toBe(true);
  });

  test('a cast refused at the casting limit, for want of skill or a mastery spell twice is marked as never worked', () => {
    const b = fresh();
    const h = at(b, { white: 7, psychic: 0 });
    const refused = rolls([1, 1], () => [
      casts(b, h, 'Sanctuary', b.X.id, 0),
      casts(b, h, 'Sanctuary', b.X.id, 1),
      casts(b, h, 'Oratory', '', 2),
    ]);
    expect(refused.map((x) => !!x._castNotWorked)).toEqual([false, true, true]);
  });
});

// ── What the turn's end takes back, seen mid-turn ───────────────────────────────────────────────────────────────
describe("Cast Spell, called directly: the spells' marks before the turn's end", () => {
  test('Part Sea: the parted sea is dry ground (a plain) marked with what it was, and fleets are barred from the next phase', () => {
    const b = fresh();
    const sea = ring1(b, 0);
    sea.terrain = 'sea';
    const h = at(b, { white: 1 });
    rolls([1], () => casts(b, h, 'Part Sea', sea.id, 2));
    expect([sea.terrain, sea['_partSea']]).toEqual(['plain', { orig: 'sea', turn: b.G.turn }]);
  });

  test("Part Sea: a battle on the parted seabed reads the plain's row, so Men-at-Arms fight at ×1.1 there, not ×1.0", () => {
    const b = fresh();
    const sea = ring1(b, 0);
    sea.terrain = 'sea';
    const h = at(b, { white: 1 });
    rolls([1], () => casts(b, h, 'Part Sea', sea.id, 0));
    expect(terrainMod('Men-at-Arms', sea.terrain)).toBe(1.1);
  });

  test('Flood: the province is sea, marked with what it was; on a parted sea, the parting is undone and the sea it was is kept as what it was', () => {
    const b = fresh();
    const p = ring1(b, 0);
    const sea = ring1(b, 1);
    sea.terrain = 'sea';
    const h = at(b, { white: 1, elemental: 3 });
    rolls([1, 1, 1], () => {
      casts(b, h, 'Flood', p.id, 0);
      casts(b, h, 'Part Sea', sea.id, 1);
      casts(b, h, 'Flood', sea.id, 2);
    });
    expect([p.terrain, p['_flood']]).toEqual(['sea', { orig: 'plain', turn: b.G.turn }]);
    expect([sea.terrain, sea['_partSea'], sea['_flood']]).toEqual(['sea', undefined, { orig: 'sea', turn: b.G.turn }]);
  });

  test('Flood on a forest flooded, then parted, keeps the forest as what it was: the turn gives back the land, not the sea', () => {
    const b = fresh();
    const p = ring1(b, 0);
    p.terrain = 'forest';
    const h = at(b, { white: 1, elemental: 3 });
    rolls([1, 1, 1], () => {
      casts(b, h, 'Flood', p.id, 0);
      casts(b, h, 'Part Sea', p.id, 1);
      casts(b, h, 'Flood', p.id, 2);
    });
    expect([p.terrain, p['_partSea'], p['_flood']]).toEqual(['sea', undefined, { orig: 'forest', turn: b.G.turn }]);
  });

  test("Part Sea on a forest flooded in spring lifts the Flood with the water (R-084): a beaten host next door may fall back onto the dry wood, and the turn's end gives back the forest", () => {
    const b = fresh();
    const wood = ring1(b, 0);
    wood.terrain = 'forest';
    const h = at(b, { white: 1, elemental: 1 });
    rolls([1, 1], () => {
      casts(b, h, 'Flood', wood.id, 0);
      casts(b, h, 'Part Sea', wood.id, 1);
    });
    expect([wood.terrain, wood['_flood'], wood['_partSea']]).toEqual([
      'plain',
      undefined,
      { orig: 'forest', turn: b.G.turn },
    ]);
    // the retreat's choice: the dry wood alone is a way out; beside ordinary land it is parted ground, taken only as a
    // last resort (as built; question 182)
    const farmland = ring1(b, 1);
    farmland.terrain = 'plain';
    expect(preferDryGround([wood]).map((p) => p.id)).toEqual([wood.id]);
    expect(preferDryGround([wood, farmland]).map((p) => p.id)).toEqual([farmland.id]);
  });

  test.each([
    [0, 'Air Elemental', 'the Howling Gale'],
    [0.2, 'Fire Elemental', 'the Living Conflagration'],
    [0.4, 'Earth Elemental', 'the Walking Mountain'],
    [0.6, 'Water Elemental', 'the Surging Tide'],
    [0.8, 'Darkness Elemental', 'the Devouring Shade'],
  ])('Elemental Summon: a die of %f calls a %s (%s), a Veteran that lasts the turn', (die, type, unitName) => {
    const b = fresh();
    b.own(b.X, 0);
    const h = at(b, { elemental: 1 });
    rolls([1], () => casts(b, h, 'Elemental Summon'), die);
    expect(h.armies).toEqual([
      { type, quality: 'Veteran', race: 'Elemental', unitName, _temporary: true, _expiresAfterPhase: -1 },
    ]);
    expect(h['_elementalSummonedThisTurn']).toBe(true);
  });

  test('Clairvoyance: a new casting replaces the old, and the watch runs from the phase it was cast', () => {
    const b = fresh();
    const h = at(b, { psychic: 3 });
    const m1 = rival(b);
    const m2 = rival(b);
    m2['_clairvoyantBy'] = [2];
    rolls([1, 1], () => {
      casts(b, h, 'Clairvoyance', m1.id, 0);
      casts(b, h, 'Clairvoyance', m2.id, 1);
    });
    expect([m1['_clairvoyantBy'], m2['_clairvoyantBy']]).toEqual([[], [2, 0]]);
    expect((b.tc['clairWatch'] as Record<number, unknown>)[0]).toEqual({ charId: m2.id, fromPhase: 1 });
    expect(realm(b)['_clairCharThisTurn']).toBe(m2.id);
  });

  test.each([
    ['plain', [0.4], 'sea'],
    ['plain', [0.6, 0], 'forest'],
    ['plain', [0.6, 0.5], 'desert'],
    ['plain', [0.6, 0.99999], 'jungle'],
    ['forest', [0.6, 0], 'plain'],
    ['jungle', [0.6, 0], 'plain'],
    ['jungle', [0.6, 0.5], 'mountain'],
    ['jungle', [0.6, 0.99999], 'desert'],
    ['sea', [0.4, 0.3], 'forest'],
    ['sea', [0.4, 0.7], 'desert'],
    ['sea', [0.4, 0.8], 'jungle'],
    ['sea', [0.6], 'sea'],
  ])('Illusory Terrain: %s ground, dice %j, seems %s', (terrain, dice, fake) => {
    const b = fresh();
    b.X.terrain = terrain;
    const h = at(b, { illusory: 1 });
    // every percentile roll a 1 (the board's withRolls: d100 and pctRoll stood in on their module)
    withRolls(engine, 1, () => withDice(engine, dice, () => casts(b, h, 'Illusory Terrain', b.X.id)));
    expect(b.X['_illusoryTerrain']).toEqual({ caster: 0, fake, appliedTurn: b.G.turn });
  });

  test('Oratory, Curse, phantoms, Invisibility and a Veil leave their marks on the hero for the turn', () => {
    const b = fresh();
    const h = at(b, { psychic: 6, illusory: 9, necromancy: 1 }, { troops: 10 });
    const m = rival(b);
    m.skills = { melee: 5 };
    rolls([1, 1, 1, 1, 1, 50], () => {
      casts(b, h, 'Oratory', '', 0);
      casts(b, h, 'Curse', m.id, 0);
      casts(b, h, 'Phantasmal Armies', '', 1);
      casts(b, h, 'Veil', '', 2);
      casts(b, h, 'Invisibility', '', 3);
    });
    expect(h['_oratoryBoost']).toBe(2);
    expect(m['_curses']).toEqual({ melee: 3 });
    expect((h['_phantoms'] as Unit[]).length).toBe(5);
    expect([h['_veilTurn'], h['_veilCastPhase'], h['_invisTurn']]).toEqual([b.G.turn, 2, b.G.turn]);
  });

  test("Phantasmal Armies' phantoms copy their company, tagged to it, and number the tags across the turn", () => {
    const b = fresh();
    const h = at(b, { illusory: 1 });
    h.armies = companies(10, 'Men-at-Arms', 'Crack');
    G_(b)['_phSeq'] = 4;
    rolls([1], () => casts(b, h, 'Phantasmal Armies'), 0);
    const tagged = h.armies.filter((u) => u['_phTag']);
    expect(tagged.map((u) => u['_phTag'])).toEqual(['ph5']);
    expect(h['_phantoms']).toEqual([
      { type: 'Men-at-Arms', quality: 'Crack', race: 'Human', unitName: tagged[0]?.unitName, _phantomOf: 'ph5' },
    ]);
  });
});

// ── Resurrect and Charm: the orders a realm wrote, and the guards a whole turn never reaches ─────────────────────
/** A fallen hero of `player` in the middle, his grave in the graveyard. */
const fallen = (b: Board, s: Partial<HeroSpec> = {}, grave: Record<string, unknown> = {}) => {
  const d = at(b, {}, s);
  d.alive = false;
  b.X.characters = b.X.characters.filter((id) => id !== d.id);
  const graves = (G_(b)['heroGraveyard'] as Record<string, unknown>[] | undefined) ?? [];
  G_(b)['heroGraveyard'] = [
    ...graves,
    {
      id: d.id,
      name: d.name,
      player: d.player,
      isKing: false,
      killedOnTurn: 0,
      location: b.X.id,
      served: [d.player],
      ...grave,
    },
  ];
  return d;
};
describe('Resurrect and Charm, called directly', () => {
  test('Resurrect: a body already raised this turn is not raised twice', () => {
    const b = fresh();
    const d = fallen(b);
    G_(b)['_resurrectedThisTurn'] = [d.id];
    const h = at(b, { white: 3 });
    rolls([1], () => casts(b, h, 'Resurrect', d.id));
    expect(textOf(b, h)).toContain(`${h.name}: ${d.name} has already been raised this turn.`);
    expect(d.alive).toBe(false);
  });

  test('Resurrect: a hero who is a king, though his grave does not say so, cannot be raised', () => {
    const b = fresh();
    const d = fallen(b, { king: true });
    const h = at(b, { white: 3 });
    rolls([1], () => casts(b, h, 'Resurrect', d.id));
    expect(textOf(b, h)).toContain(`${h.name}: kings cannot be resurrected.`);
    expect(d.alive).toBe(false);
  });

  test('Resurrect: with no graveyard at all, it is made, and nobody lies here', () => {
    const b = fresh();
    const h = at(b, { white: 3 });
    rolls([1], () => casts(b, h, 'Resurrect'));
    expect(G_(b)['heroGraveyard']).toEqual([]);
    expect(G_(b)['_resurrectedThisTurn']).toEqual([]);
    expect(textOf(b, h)).toContain(`no fallen hero you know of lies in ${b.X.name}`);
  });

  test('Resurrect: a body elsewhere is out of reach even when named and known', () => {
    const b = fresh();
    const d = fallen(b, {}, { location: ring1(b, 0).id });
    realm(b)['knownDeadHeroIds'] = [d.id];
    const h = at(b, { white: 3 });
    rolls([1], () => casts(b, h, 'Resurrect', d.id));
    expect(d.alive).toBe(false);
  });

  test("Resurrect: the realm's orders for the raised hero apply after the cast only; the rest of the turn is Defend; the caster's own card wins", () => {
    const b = fresh();
    const d = fallen(b);
    const h = at(b, { white: 3 });
    const other = at(b, { white: 1 });
    const mine = [o('rest'), o('rest'), o('explore'), o('defend'), null];
    const theirs = [o('rest'), o('rest'), o('rest'), o('rest'), o('rest')];
    G_(b)['_pendingResurrectOrders'] = [
      { heroId: d.id, casterId: other.id, castPhase: 1, player: 0, orders: theirs },
      { heroId: d.id, casterId: h.id, castPhase: 1, player: 0, orders: mine },
      { heroId: d.id, casterId: h.id, castPhase: 1, player: 1, orders: theirs },
    ];
    rolls([1], () => casts(b, h, 'Resurrect', d.id, 1));
    expect(b.G.turnOrders[d.id]).toEqual([
      null,
      null,
      mine[2],
      { action: 'defend', target: '', extra: '', desc: 'Defend' },
      { action: 'defend', target: '', extra: '', desc: 'Defend' },
    ]);
    expect(textOf(b, h)).toContain(
      `${d.name} takes up the orders ${realm(b).name} laid down for them — 1 phase of this turn remain to be acted on.`,
    );
  });

  test("Resurrect: another caster's card of the realm applies when the caster wrote none", () => {
    const b = fresh();
    const d = fallen(b);
    const h = at(b, { white: 3 });
    const other = at(b, { white: 1 });
    G_(b)['_pendingResurrectOrders'] = [
      { heroId: d.id, casterId: other.id, castPhase: 0, player: 0, orders: [null, o('explore'), null, null, null] },
    ];
    rolls([1], () => casts(b, h, 'Resurrect', d.id, 0));
    expect(b.G.turnOrders[d.id]?.[1]).toEqual(o('explore'));
  });

  test('Resurrect: a raised hero is put in the province once, and the graveyard forgets him', () => {
    const b = fresh();
    const d = fallen(b);
    b.X.characters.push(d.id);
    const h = at(b, { white: 3 });
    rolls([1], () => casts(b, h, 'Resurrect', d.id));
    expect(b.X.characters.filter((id) => id === d.id).length).toBe(1);
    expect(G_(b)['heroGraveyard']).toEqual([]);
    expect(G_(b)['_resurrectedThisTurn']).toEqual([d.id]);
    expect([d['killedThisTurn'], d['_justDefeated']]).toEqual([false, false]);
  });

  test("Charm: the realm's orders for the swayed hero apply after the cast only (the caster's own card); the rest is Defend; he can move at once", () => {
    const b = fresh();
    const w = at(b, {}, { player: null });
    w['alignment'] = 'Neutral';
    Object.assign(w, { _defend: { active: true }, _pursuit: { active: true, targetId: 1 }, _defendReactedPhase: 0 });
    const h = at(b, { psychic: 2 });
    const other = at(b, { psychic: 1 });
    G_(b)['_pendingCharmOrders'] = [
      { heroId: w.id, casterId: other.id, castPhase: 0, player: 0, orders: [null, o('rest'), o('rest'), null, null] },
      {
        heroId: w.id,
        casterId: h.id,
        castPhase: 0,
        player: 0,
        orders: [o('rest'), o('explore'), null, o('defend'), null],
      },
    ];
    rolls([1], () => casts(b, h, 'Charm', w.id, 0));
    expect(b.G.turnOrders[w.id]).toEqual([
      null,
      o('explore'),
      { action: 'defend', target: '', extra: '', desc: 'Defend' },
      { action: 'defend', target: '', extra: '', desc: 'Defend' },
      { action: 'defend', target: '', extra: '', desc: 'Defend' },
    ]);
    expect([w._defend, w._pursuit, w['_defendReactedPhase']]).toEqual([undefined, undefined, undefined]);
    expect((b.tc['movePoints'] as Record<number, number>)[w.id]).toBeGreaterThan(0);
    expect([w.player, w['hiredInPhase'], w['_charmedTurn']]).toEqual([0, 0, b.G.turn]);
  });

  test("Charm: an enemy hero seized drops his lord's orders after the cast: he acts on the caster's, and Defends where the caster wrote none (R-014)", () => {
    const b = fresh();
    const m = rival(b);
    const h = at(b, { psychic: 2 });
    b.G.turnOrders[m.id] = [o('rest'), o('explore'), o('practice'), o('move'), o('explore')];
    G_(b)['_pendingCharmOrders'] = [
      {
        heroId: m.id,
        casterId: h.id,
        castPhase: 1,
        player: 0,
        orders: [null, null, o('rest'), o('defend'), null],
      },
    ];
    rolls([1], () => casts(b, h, 'Charm', m.id, 1));
    const defends = { action: 'defend', target: '', extra: '', desc: 'Defend' };
    expect(m.player).toBe(0);
    // his lord's stand up to the cast's season
    expect(b.G.turnOrders[m.id]).toEqual([o('rest'), o('explore'), o('rest'), defends, defends]);
  });

  test('Charm: an enemy hero seized is marked as charmed by the realm, from the phase of the cast, his own lord remembered', () => {
    const b = fresh();
    const m = rival(b);
    const h = at(b, { psychic: 2 });
    rolls([1], () => casts(b, h, 'Charm', m.id, 2));
    expect([
      m.player,
      m['_charmOriginalPlayer'],
      m['_charmedByPlayer'],
      m['_charmedForPhase'],
      m['_charmTempControl'],
      m['_charmControlFrom'],
      m['_charmedTurn'],
    ]).toEqual([0, 1, 0, 2, true, 2, b.G.turn]);
  });

  test('Charm: the resistance never passes 95%', () => {
    const b = fresh();
    const w = at(b, {}, { player: null });
    w['alignment'] = 'Neutral';
    w['_charmResist'] = 80;
    const h = at(b, { psychic: 2 });
    rolls([1, 90], () => casts(b, h, 'Charm', w.id));
    expect(w['_charmResist']).toBe(95);
  });
});

// ── The Charm's backlash (charmBacklash) ────────────────────────────────────────────────────────────────────────
describe('a failed Charm brings the hero down on the caster (charmBacklash), called directly', () => {
  const backlash = (b: Board, caster: Character, t: Character, why = { kind: 'the Charm fizzled' }) => {
    b.tc._logCtx = { charId: caster.id, phase: 0 };
    return fn('charmBacklash')(b.tc, b.X, caster, t, why);
  };
  const pair = (b: Board) => {
    const caster = at(b, { psychic: 2 });
    const t = rival(b);
    // both realms are Neutral (fresh): each plan slays rather than takes captives (Ransom, R-400), so a fallen
    // hero dies as these tests read it; a capture is tests/unit/ransom-a-neutral-hero-takes-the-hero-he-strikes-down-…
    caster['encounterPlan'] = { tactics: ['ME'], duelStance: 'accept', takeCaptives: false };
    t['encounterPlan'] = { tactics: ['ME'], duelStance: 'accept', takeCaptives: false };
    return { caster, t };
  };
  test('no roll at all when the hero has gone, or fallen', () => {
    for (const how of ['gone', 'fallen']) {
      const b = fresh();
      const { caster, t } = pair(b);
      if (how === 'gone') t.location = ring1(b, 0).id;
      else t.alive = false;
      rolls([], () => backlash(b, caster, t));
      expect(b.lines()).toEqual([]);
    }
  });
  test.each([
    [50, true],
    [51, false],
  ])('a roll of %i: a fight is %s', (roll, fights) => {
    const b = fresh();
    const { caster, t } = pair(b);
    duelEndsIn({ atkHp: 10, defHp: 10 }, (plans) => {
      rolls([roll], () => backlash(b, caster, t, { kind: 'the Charm was resisted' }));
      expect(plans.length).toBe(fights ? 1 : 0);
    });
    expect(allText(b)).toContain(
      `📊 Charm backlash — ${t.name} may turn on ${caster.name} (the Charm was resisted): 50% [roll ${String(roll)} ${fights ? '✓' : '✗'}]`,
    );
    expect(b.X['_combatPlayersThisTurn'] ?? []).toEqual(fights ? [0, 1] : []);
  });
  // The fizzled Charm reads the mark as the cast does, once: the game's first hero (id 0), named by his id, and a hero
  // named by a pre-order reference may each round on the caster.
  test("a fizzled Charm at the game's first hero (id 0), or at a hero named by a pre-order reference, brings the backlash", () => {
    const fizzled = (mark: (t: Character, caster: Character) => string, first: boolean) => {
      const b = fresh();
      const t = first ? theGamesFirstHero(b, {}, { player: 1 }) : rival(b);
      const caster = at(b, { psychic: 2 });
      rolls([100, 51], () => casts(b, caster, 'Charm', mark(t, caster)));
      return allText(b).includes(
        `📊 Charm backlash — ${t.name} may turn on ${caster.name} (the spell fizzled): 50% [roll 51 ✗]`,
      );
    };
    expect(
      [fizzled(() => '0', true), fizzled((t, caster) => `charm_${String(t.id)}_via_${String(caster.id)}_ph0`, false)],
      'by id 0, then by a pre-order reference',
    ).toEqual([true, true]);
  });

  test('either side leading with Flee: no fight, and the one slipping away is named', () => {
    for (const who of ['caster', 't'] as const) {
      const b = fresh();
      const p = pair(b);
      p[who]['encounterPlan'] = { tactics: ['FLEE', 'ME'], duelStance: 'accept' };
      duelEndsIn({ atkHp: 10, defHp: 10 }, (plans) => {
        rolls([1], () => backlash(b, p.caster, p.t));
        expect(plans).toEqual([]);
      });
      expect(allText(b)).toContain(
        `${p.t.name} rounds on ${p.caster.name} as the enchantment fails — but ${p[who].name} is already slipping away, and there is no encounter.`,
      );
    }
  });
  test("the duel is fought on each side's combat tactics only (a spell as cast kept); none left means Melee", () => {
    const b = fresh();
    const { caster, t } = pair(b);
    t['encounterPlan'] = { tactics: ['AR', 'XX', 'CA:Fireball', 'ME'], duelStance: 'accept' };
    caster['encounterPlan'] = { tactics: ['XX', 'YY'], duelStance: 'accept' };
    duelEndsIn({ atkHp: 10, defHp: 10 }, (plans) => {
      rolls([1], () => backlash(b, caster, t));
      expect(plans).toEqual([[['AR', 'CA:Fireball', 'ME'], ['ME']]]);
    });
  });
  test("the duel's HP stand, at least 1, for both; a wanderer's HP are not his to lose", () => {
    const b = fresh();
    const { caster, t } = pair(b);
    duelEndsIn({ atkHp: 3, defHp: 7 }, () => rolls([1], () => backlash(b, caster, t)));
    expect([t.hp, caster.hp, t.alive, caster.alive]).toEqual([3, 7, true, true]);
    const b2 = fresh();
    const p2 = pair(b2);
    p2.t.player = null;
    duelEndsIn({ atkHp: 3, defHp: 5 }, () => rolls([1], () => backlash(b2, p2.caster, p2.t)));
    expect([p2.t.hp, p2.caster.hp]).toEqual([20, 5]);
  });
  test('a blow past 0 HP leaves the fallen at 1 HP, not below', () => {
    const b = fresh();
    const { caster, t } = pair(b);
    duelEndsIn({ atkHp: -3, defHp: -2 }, () => rolls([1], () => backlash(b, caster, t)));
    // the kill credited to the caster first is worth a point of HP to him, so his count is 1 or more
    expect([t.hp, caster.hp >= 1, t.alive, caster.alive]).toEqual([1, true, false, false]);
  });
  test("the hero who turned on the caster is cut down: the kill is the caster's", () => {
    const b = fresh();
    const { caster, t } = pair(b);
    const kills = killsIn(() =>
      duelEndsIn({ atkHp: 0, defHp: 9, atkKilled: true }, () => rolls([1], () => backlash(b, caster, t))),
    );
    expect(t.alive).toBe(false);
    expect(kills).toEqual([[caster.id, t.id]]);
    expect(allText(b)).toContain(`${t.name} is cut down by the enchanter they turned on.`);
  });
  test("the caster is slain: the kill is the hero's", () => {
    const b = fresh();
    const { caster, t } = pair(b);
    const kills = killsIn(() =>
      duelEndsIn({ atkHp: 9, defHp: 0, defKilled: true }, () => rolls([1], () => backlash(b, caster, t))),
    );
    expect(caster.alive).toBe(false);
    expect(kills).toEqual([[t.id, caster.id]]);
    expect(allText(b)).toContain(`${caster.name} is slain — the failed Charm was their last spell.`);
  });
  test('one who cannot be killed escapes the end, at 1 HP, credited to nobody', () => {
    for (const who of ['caster', 't'] as const) {
      const b = fresh();
      const p = pair(b);
      p[who]['_unkillable'] = true;
      const end = who === 't' ? { atkHp: 0, defHp: 9, atkKilled: true } : { atkHp: 9, defHp: 0, defKilled: true };
      const kills = killsIn(() => duelEndsIn(end, () => rolls([1], () => backlash(b, p.caster, p.t))));
      expect([p[who].alive, p[who].hp, kills]).toEqual([true, 1, []]);
    }
  });
  test("the fight's lines go to both realms, the drawing of blades in public", () => {
    const b = fresh();
    const { caster, t } = pair(b);
    duelEndsIn({ atkHp: 9, defHp: 9, narrative: [THE_FIRST_BLOW] }, () => rolls([1], () => backlash(b, caster, t)));
    const drawn = b.lines().find((l) => l.text.includes('blades are drawn'));
    expect([drawn?.targets, drawn?.['public'], drawn?.['charIds']]).toEqual([[0, 1], true, [t.id, caster.id]]);
    expect(b.lines().find((l) => l.text === theWordsOf(THE_FIRST_BLOW))?.targets).toEqual([0, 1]);
  });
});

// ── Properties ──────────────────────────────────────────────────────────────────────────────────────────────────
const seed = Number(process.env['KC_SEED']) >>> 0 || 1;
/** The inputs a property tries: `runs` of them, ten times as many in the nightly's KC_FULL run. */
const theRuns = (runs: number): number => (process.env['KC_FULL'] === '1' ? runs * 10 : runs);
/** What each input may take: a world staged and played on the engine's modules. */
const MS_AN_INPUT = 150;
const TIERS = ['Green', 'Average', 'Veteran', 'Crack', 'Elite'];
const tier = (q: unknown) => TIERS.indexOf(String(q));
const LIMIT = (level: number) => (level >= 4 ? 3 : level >= 3 ? 2 : 1);
/** The cast chance: 30% and 10% a level, the level counted to 5, and 10% more at level 8 (a school's Magic Level 8), to
 *  95% at most. */
const CHANCE = (level: number) => Math.min(95, 30 + 10 * Math.min(5, level) + (level >= 8 ? 10 : 0));
const aCompany = fc.record({ quality: fc.constantFrom(...TIERS), skeletal: fc.boolean() });
const raise = (spec: { quality: string; skeletal: boolean }[], label = 'Foe'): Unit[] =>
  spec.map((x, k) => ({
    type: 'Men-at-Arms',
    quality: x.quality,
    race: 'Human',
    unitName: `${label} c${String(k)}`,
    ...(x.skeletal ? { _isSkeletal: true } : {}),
  }));
describe('Cast Spell, called directly: properties', () => {
  test(
    'the casting limit: of k casts of one school in a turn, min(k, 1 / 2 / 3 by level) are rolled; the level shown and the chance count it to 5, with 10% more at level 8',
    timeLimitForPropertyRuns(theRuns(60), MS_AN_INPUT),
    () => {
      fc.assert(
        fc.property(fc.integer({ min: 1, max: 9 }), fc.integer({ min: 1, max: 5 }), (level, k) => {
          const b = fresh();
          const h = at(b, { white: level });
          rolls([1, 1, 1, 1, 1], () => {
            for (let ph = 0; ph < k; ph++) casts(b, h, 'Holy Symbol', '', ph);
          });
          const rolled = linesOf(b, h).filter((l) => l.text.startsWith(`📊 ${h.name} casts`));
          expect(rolled.length).toBe(Math.min(k, LIMIT(level)));
          expect(
            rolled.every((l) =>
              l.text.includes(`(White Magic ${String(Math.min(5, level))}): ${String(CHANCE(level))}% chance`),
            ),
          ).toBe(true);
        }),
        { seed, numRuns: theRuns(60) },
      );
    },
  );

  test(
    'a cast lands exactly when its roll is within the chance, and only then does the spell work',
    timeLimitForPropertyRuns(theRuns(80), MS_AN_INPUT),
    () => {
      fc.assert(
        fc.property(fc.integer({ min: 1, max: 9 }), fc.integer({ min: 1, max: 100 }), (level, roll) => {
          const b = fresh();
          const h = at(b, { white: level });
          rolls([roll], () => casts(b, h, 'Bless Province', b.X.id));
          expect(b.X['_blessedTurn'] === b.G.turn).toBe(roll <= CHANCE(level));
        }),
        { seed, numRuns: theRuns(80) },
      );
    },
  );

  test(
    'Curse: each skill is halved, rounded down, cast after cast; the skills themselves never change',
    timeLimitForPropertyRuns(theRuns(60), MS_AN_INPUT),
    () => {
      fc.assert(
        fc.property(
          fc.dictionary(fc.constantFrom('melee', 'tactical', 'march', 'spy', 'sage'), fc.integer({ min: 0, max: 9 })),
          fc.integer({ min: 1, max: 3 }),
          (skills, k) => {
            const b = fresh();
            const m = rival(b);
            m.skills = { ...skills };
            const h = at(b, { necromancy: 5 });
            rolls([1, 1, 1], () => {
              for (let ph = 0; ph < k; ph++) casts(b, h, 'Curse', m.id, ph);
            });
            const curses = (m['_curses'] as Record<string, number> | undefined) ?? {};
            for (const [sk, v] of Object.entries(skills)) {
              let now = v;
              for (let i = 0; i < k; i++) now = Math.floor(now / 2);
              expect(v - (curses[sk] ?? 0)).toBe(v > 0 ? now : v);
            }
            expect(m.skills).toEqual(skills);
          },
        ),
        { seed, numRuns: theRuns(60) },
      );
    },
  );

  test(
    'Psychic Blast: the skills fall by two levels in all (or all there are), none below 0',
    timeLimitForPropertyRuns(theRuns(80), MS_AN_INPUT),
    () => {
      fc.assert(
        fc.property(
          fc.dictionary(fc.constantFrom('melee', 'tactical', 'march', 'spy', 'sage'), fc.integer({ min: 0, max: 3 })),
          fc.double({ min: 0, max: 0.99999, noNaN: true }),
          (skills, die) => {
            const b = fresh();
            const m = rival(b);
            m.skills = { ...skills };
            const h = at(b, { psychic: 1 });
            const sum = (x: Record<string, number>) => Object.values(x).reduce((a, v) => a + v, 0);
            rolls([1], () => casts(b, h, 'Psychic Blast', m.id), die);
            expect(sum(skills) - sum(m.skills)).toBe(Math.min(2, sum(skills)));
            expect(Object.values(m.skills).every((v) => v >= 0)).toBe(true);
          },
        ),
        { seed, numRuns: theRuns(80) },
      );
    },
  );

  test(
    'Telekinetic Storm: min(level to 5, companies) are caught; each drops one tier, the Green and the dead are gone; no other changes',
    timeLimitForPropertyRuns(theRuns(80), MS_AN_INPUT),
    () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 9 }),
          fc.array(aCompany, { minLength: 1, maxLength: 8 }),
          fc.double({ min: 0, max: 0.99999, noNaN: true }),
          (level, spec, die) => {
            const b = fresh();
            const m = rival(b);
            m.armies = raise(spec);
            const before = new Map(m.armies.map((u) => [u.unitName, { ...u }]));
            const h = at(b, { psychic: level });
            rolls([1], () => casts(b, h, 'Telekinetic Storm', m.id), die);
            const n = Math.min(Math.min(level, 5), spec.length);
            // each company struck, as what became of it: gone (only the Green and the dead may go) or one tier down
            const struck = [...before].flatMap(([name, u]) => {
              const now = m.armies.find((x) => x.unitName === name);
              if (!now) return [u['_isSkeletal'] === true || u.quality === 'Green' ? 'gone' : 'gone wrongly'];
              if (now.quality === u.quality) return [];
              return [tier(now.quality) === tier(u.quality) - 1 ? 'down a tier' : 'changed wrongly'];
            });
            expect(struck.length).toBe(n);
            expect(struck.filter((x) => x.endsWith('wrongly'))).toEqual([]);
          },
        ),
        { seed, numRuns: theRuns(80) },
      );
    },
  );

  test(
    'Dominate: a quarter (at least one) of his companies change hands, none made or lost',
    timeLimitForPropertyRuns(theRuns(60), MS_AN_INPUT),
    () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 12 }),
          fc.integer({ min: 0, max: 3 }),
          fc.double({ min: 0, max: 0.99999, noNaN: true }),
          (n, own, die) => {
            const b = fresh();
            const m = rival(b);
            m.armies = companies(n, 'Men-at-Arms', 'Veteran', 'Foe');
            const h = at(b, { psychic: 9 }, { troops: own });
            const theHostGained = vi.spyOn(theHostsGained, 'resolveUnitGainInProvince').mockImplementation(() => false); // (Dominate reads nothing it returns)
            try {
              rolls([1], () => casts(b, h, 'Dominate', m.id), die);
            } finally {
              theHostGained.mockRestore();
            }
            const take = Math.max(1, Math.floor(n * 0.25));
            expect([m.armies.length, h.armies.length]).toEqual([n - take, own + take]);
          },
        ),
        { seed, numRuns: theRuns(60) },
      );
    },
  );

  test(
    'Chain Lightning: of three tenths of his companies caught, those blasted are gone, no more',
    timeLimitForPropertyRuns(theRuns(60), MS_AN_INPUT),
    () => {
      fc.assert(
        fc.property(fc.integer({ min: 1, max: 20 }), fc.double({ min: 0, max: 0.99999, noNaN: true }), (n, die) => {
          const b = fresh();
          const m = rival(b);
          m.armies = companies(n);
          const h = at(b, { elemental: 7 });
          rolls([1], () => casts(b, h, 'Chain Lightning', m.id), die);
          const pool = Math.floor(n * 0.3);
          const killed = n - m.armies.length;
          expect(killed).toBe(die < 0.5 ? pool : 0);
        }),
        { seed, numRuns: theRuns(60) },
      );
    },
  );

  test(
    'Divine Judgment: 10 and 3 a level (to 5) of damage, never below 1 HP; 2 and one each two levels of companies smitten',
    timeLimitForPropertyRuns(theRuns(40), MS_AN_INPUT),
    () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 9, max: 12 }),
          fc.integer({ min: 1, max: 60 }),
          fc.integer({ min: 0, max: 8 }),
          (level, hp, n) => {
            const b = fresh();
            const m = rival(b, { hp });
            m.armies = companies(n);
            const h = at(b, { white: level });
            rolls([1], () => casts(b, h, 'Divine Judgment', m.id));
            // R-248: the 25 is held to half his most HP (rival's hp is his most HP too), rounded down, and at least 1
            const theHit = Math.min(25, Math.max(1, Math.floor(hp / 2)));
            expect([m.hp, m.armies.length]).toEqual([Math.max(1, hp - theHit), n - Math.min(n, 4)]);
          },
        ),
        { seed, numRuns: theRuns(40) },
      );
    },
  );

  test('R-248: Divine Judgment on a 20 HP hero takes 10, not 25, and the line says the hit was held back', () => {
    const b = fresh();
    const m = rival(b, { hp: 20 });
    const h = at(b, { white: 9 });
    rolls([1], () => casts(b, h, 'Divine Judgment', m.id));
    expect(m.hp).toBe(10);
    expect(textOf(b, h)).toContain(
      "— 10 holy damage! The hit is held back: no single hit can take more than half a fighter's strength.",
    );
  });

  test(
    "Skeletal Armies and Death's Dominion raise as many as their level allows (never more than lie there), the best dead first; none are lost",
    timeLimitForPropertyRuns(theRuns(80), MS_AN_INPUT),
    () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 9 }),
          fc.array(fc.constantFrom(...TIERS), { maxLength: 7 }),
          fc.boolean(),
          (level, qualities, dominion) => {
            const b = fresh();
            b.own(b.X, 0);
            b.X['battleGraves'] = qualities.map((q, k) => ({
              type: 'Men-at-Arms',
              quality: q,
              race: 'Human',
              unitName: `Dead c${String(k)}`,
            }));
            const h = at(b, { necromancy: dominion ? Math.max(9, level) : level });
            rolls([1], () => casts(b, h, dominion ? "Death's Dominion" : 'Skeletal Armies'));
            const want = dominion ? Math.min(5, Math.max(9, level)) : level >= 5 ? 3 : level >= 3 ? 2 : 1;
            const raised = Math.min(qualities.length, want);
            const left = (b.X['battleGraves'] as Unit[]).map((g) => tier(g.quality));
            expect([h.armies.length, left.length]).toEqual([raised, qualities.length - raised]);
            const taken = [...qualities]
              .map(tier)
              .sort((a, c) => c - a)
              .slice(0, raised);
            expect(Math.min(...taken, 9)).toBeGreaterThanOrEqual(Math.max(...left, -1));
          },
        ),
        { seed, numRuns: theRuns(80) },
      );
    },
  );

  test(
    'Bless Province: the ward is 50% and 5% a counted White level to 5 (a Divine realm counts one more, R-280); the tax rises by 60 for every creed and caster (B-09d: the Divine blessing is gone)',
    timeLimitForPropertyRuns(theRuns(60), MS_AN_INPUT),
    () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 9 }),
          fc.constantFrom('Divine', 'Neutral', 'Undead'),
          fc.boolean(),
          (level, alignment, king) => {
            const b = fresh();
            realm(b)['alignment'] = alignment;
            const h = at(b, { white: level }, { king });
            rolls([1], () => casts(b, h, 'Bless Province', b.X.id));
            expect(b.X['_blessWardPct']).toBe(50 + 5 * Math.min(5, level + (alignment === 'Divine' ? 1 : 0)));
            expect(b.X['_blessedMult']).toBe(1.6);
          },
        ),
        { seed, numRuns: theRuns(60) },
      );
    },
  );

  test(
    "a hostile spell on another realm's hero never touches a hero of his own realm",
    timeLimitForPropertyRuns(theRuns(30), MS_AN_INPUT),
    () => {
      const SPELLS = [
        'Psychic Blast',
        'Telekinetic Storm',
        'Curse',
        'Charm',
        'Control Undead',
        'Mass Confusion',
        'Dominate',
        'Chain Lightning',
        'Divine Judgment',
      ];
      fc.assert(
        fc.property(fc.constantFrom(...SPELLS), (spell) => {
          const b = fresh();
          const f = at(b, { melee: 3 }, { troops: 4 });
          const before = JSON.stringify(f);
          const h = at(b, { white: 9, psychic: 9, necromancy: 9, elemental: 9 });
          rolls([1, 1], () => casts(b, h, spell, f.id));
          expect(JSON.stringify(f)).toBe(before);
        }),
        { seed, numRuns: theRuns(30) },
      );
    },
  );
});

// ── What the planted faults asked for: details only a direct call shows ────────────────────────────────────────
describe('Cast Spell, called directly: the details', () => {
  test("the backlash roll is the caster's realm's to see; a hero with no encounter plan is given one; a plan with no combat tactic fights in Melee", () => {
    const b = fresh();
    const caster = at(b, { psychic: 2 });
    caster['encounterPlan'] = { tactics: ['ME'], duelStance: 'accept' };
    const t = at(b, {}, { player: null });
    delete t['encounterPlan'];
    duelEndsIn({ atkHp: 9, defHp: 9 }, (plans) => {
      rolls([1], () => {
        b.tc._logCtx = { charId: caster.id, phase: 0 };
        fn('charmBacklash')(b.tc, b.X, caster, t, { kind: 'the Charm fizzled' });
      });
      // a wanderer with no plan of his own is given one, as any neutral hero is (ensureEncounterPlan)
      const own = (t['encounterPlan'] as { tactics: string[]; _auto?: boolean } | undefined) ?? { tactics: [] };
      expect([own._auto, plans.length]).toEqual([true, 1]);
    });
    expect(b.lines().find((l) => l.text.startsWith('📊 Charm backlash'))?.targets).toEqual([0]);
    const b2 = fresh();
    const c2 = at(b2, { psychic: 2 });
    c2['encounterPlan'] = { tactics: ['ME'], duelStance: 'accept' };
    const t2 = rival(b2);
    t2['encounterPlan'] = { tactics: ['XX', 'YY'], duelStance: 'accept' };
    duelEndsIn({ atkHp: 9, defHp: 9 }, (plans) => {
      rolls([1], () => fn('charmBacklash')(b2.tc, b2.X, c2, t2, { kind: 'the Charm fizzled' }));
      expect(plans).toEqual([[['ME'], ['ME']]]);
    });
  });

  test('a cast whose roll equals its chance is recorded as landed', () => {
    const b = fresh();
    const h = at(b, { white: 2 });
    rolls([50], () => casts(b, h, 'Holy Symbol'));
    expect(theStatisticsOfTheTurn(b.tc['_tel']).spells.map((x) => x['ok'])).toEqual([true]);
  });

  test("a pre-order reference to a hero nobody knows aims a province spell at the caster's own ground", () => {
    const b = fresh();
    const h = at(b, { white: 1 });
    rolls([1], () => casts(b, h, 'Bless Province', `hired_99999_via_${String(h.id)}_ph0`));
    expect(b.X['_blessedTurn']).toBe(b.G.turn);
  });

  test('Resurrect with no graveyard in the save does not fail', () => {
    const b = fresh();
    delete G_(b)['heroGraveyard'];
    delete G_(b)['_resurrectedThisTurn'];
    const h = at(b, { white: 3 });
    rolls([1], () => casts(b, h, 'Resurrect'));
    expect([G_(b)['heroGraveyard'], G_(b)['_resurrectedThisTurn']]).toEqual([[], []]);
    expect(textOf(b, h)).toContain('no fallen hero you know of lies in');
  });

  test('Charm aimed by a pre-order reference at a hero standing elsewhere finds him gone before the roll', () => {
    const b = fresh();
    const w = at(b, {}, { player: null, at: ring1(b, 0) });
    const h = at(b, { psychic: 2 });
    const order = rolls([1], () => casts(b, h, 'Charm', `charm_${String(w.id)}_via_${String(h.id)}_ph0`));
    expect(textOf(b, h)).toContain(`${h.name} looks for ${w.name} to work Charm upon, and finds them gone`);
    expect([w.player, !!order._castNotWorked]).toEqual([null, true]);
  });

  test("Charm: last turn's immunity is cleared even when the Charm is then resisted", () => {
    const b = fresh();
    const m = rival(b);
    m['encounterPlan'] = { tactics: ['FL'], duelStance: 'refuse' };
    Object.assign(m, { _charmImmuneTurn: b.G.turn - 1, _charmResist: 30 });
    const h = at(b, { psychic: 2 });
    rolls([1, 1, 99], () => casts(b, h, 'Charm', m.id));
    expect(textOf(b, h)).toContain('breaks against');
    expect(m['_charmImmuneTurn']).toBeUndefined();
  });

  test('Charm: a swayed wanderer is given his movement for the rest of the turn', () => {
    const b = fresh();
    const w = at(b, {}, { player: null });
    w['alignment'] = 'Neutral';
    (b.tc['movePoints'] as Record<number, number>)[w.id] = 0;
    const h = at(b, { psychic: 2 });
    rolls([1], () => casts(b, h, 'Charm', w.id));
    expect((b.tc['movePoints'] as Record<number, number>)[w.id]).toBeGreaterThan(0);
  });

  test('Clairvoyance on a fallen hero names where his grave lies, not where he fell; a read keeps the skills as they were', () => {
    const b = fresh();
    const d = fallen(b, { player: 1 }, { location: ring1(b, 0).id });
    const h = at(b, { psychic: 3 });
    const m = rival(b, {}, { melee: 3 });
    rolls([1, 1], () => {
      casts(b, h, 'Clairvoyance', d.id, 0);
      casts(b, h, 'Clairvoyance', m.id, 1);
    });
    expect(textOf(b, h)).toContain(`Their body lies in ${ring1(b, 0).name}.`);
    m.skills['melee'] = 9;
    const read = (realm(b)['_spiedHeroSkills'] as Record<number, { skills: Record<string, number> }>)[m.id];
    expect(read?.skills['melee']).toBe(3);
  });

  test('Telekinetic Storm: the die picks which companies are caught (at its lowest, not the first)', () => {
    const picked = (die: number) => {
      const b = fresh();
      const m = rival(b);
      m.armies = companies(3, 'Men-at-Arms', 'Elite', 'Guard');
      const h = at(b, { psychic: 1 });
      rolls([1], () => casts(b, h, 'Telekinetic Storm', m.id), die);
      return m.armies.filter((u) => u.quality !== 'Elite').map((u) => u.unitName);
    };
    expect(picked(0.99999)).toEqual(['Guard c0']);
    expect(picked(0)).toEqual(['Guard c1']);
  });

  test("Phantasmal Armies: phantoms already marching with the host don't count towards it", () => {
    const b = fresh();
    const h = at(b, { illusory: 1 });
    h.armies = [
      ...companies(10),
      ...companies(10, 'Men-at-Arms', 'Average', 'Shade').map((u) => ({ ...u, _phantom: true })),
    ];
    rolls([1], () => casts(b, h, 'Phantasmal Armies'));
    expect(textOf(b, h)).toContain('conjures phantasmal duplicates of 1 of their humanoid army');
  });

  test('Control Undead: the company seized leaves the hero and marches with the caster', () => {
    const b = fresh();
    b.own(b.X, 0);
    const m = rival(b);
    m.armies = [
      ...companies(1, 'Men-at-Arms', 'Veteran', 'Living'),
      { ...(companies(1, 'Men-at-Arms', 'Veteran', 'Bones')[0] as Unit), _isSkeletal: true },
    ];
    const h = at(b, { necromancy: 1 });
    rolls([1], () => casts(b, h, 'Control Undead', m.id));
    expect([m.armies.map((u) => u.unitName), h.armies.map((u) => u.unitName)]).toEqual([['Living c0'], ['Bones c0']]);
  });

  test('Control Undead counts a company undead as the Holy Symbol does: "Undead" in its type is enough (R-197)', () => {
    const b = fresh();
    b.own(b.X, 0);
    const m = rival(b);
    m.armies = [...companies(1, 'Men-at-Arms', 'Veteran', 'Living'), ...companies(1, 'Undead Host', 'Veteran', 'Host')];
    const h = at(b, { necromancy: 1 });
    rolls([1], () => casts(b, h, 'Control Undead', m.id));
    expect([m.armies.map((u) => u.unitName), h.armies.map((u) => u.unitName)]).toEqual([['Living c0'], ['Host c0']]);
  });

  test("Plague strikes at its caster's level: at Necromancy 2 a company sickens on a die under 20%, not on one of 20%", () => {
    for (const [die, sick] of [
      [0.15, true],
      [0.2, false],
    ] as const) {
      const b = fresh();
      const p = ring1(b, 0);
      b.own(p, 1);
      p.garrisonArmies = companies(1, 'Men-at-Arms', 'Veteran');
      const h = at(b, { necromancy: 2 });
      rolls([1], () => casts(b, h, 'Plague', p.id), die);
      expect(p.garrisonArmies[0]?.quality).toBe(sick ? 'Average' : 'Veteran');
    }
  });

  test('Cataclysm strikes only the hosts in the province, takes their companies off, and tells every realm struck and the owner', () => {
    const b = fresh();
    const p = ring1(b, 0);
    b.own(p, 1);
    const foe = rival(b, { at: p, troops: 5 });
    const ally = at(b, {}, { player: 2, at: p, troops: 2 });
    const away = rival(b, { at: ring1(b, 1), troops: 4 });
    const mine = at(b, {}, { at: p, troops: 3 });
    const h = at(b, { elemental: 9 });
    rolls([1], () => casts(b, h, 'Cataclysm', p.id));
    expect([foe.armies.length, ally.armies.length, away.armies.length, mine.armies.length]).toEqual([2, 0, 4, 3]);
    const line = b.lines().find((l) => l.text.startsWith(`☄ ${h.name} calls down a Cataclysm`));
    expect([...(line?.targets ?? [])].sort()).toEqual([1, 2]);
    expect(line?.text).toContain('— 5 enemy units destroyed');
  });

  test("Cataclysm's line goes to the province's owner even when none of his hosts stand there", () => {
    const b = fresh();
    const p = ring1(b, 0);
    b.own(p, 1);
    at(b, {}, { player: 2, at: p, troops: 2 });
    const h = at(b, { elemental: 9 });
    rolls([1], () => casts(b, h, 'Cataclysm', p.id));
    const line = b.lines().find((l) => l.text.startsWith(`☄ ${h.name} calls down a Cataclysm`));
    expect([...(line?.targets ?? [])].sort()).toEqual([1, 2]);
  });

  test("Divine Judgment refused on a hero of his own realm teaches him no White Magic; on a rival's, one roll", () => {
    const judged = (own: boolean) => {
      const b = fresh();
      const mark = own ? at(b, { melee: 3 }) : rival(b, { hp: 40 });
      const h = at(b, { white: 9 });
      const { xp } = recording(() => rolls([1], () => casts(b, h, 'Divine Judgment', mark.id)));
      return {
        refused: textOf(b, h).includes('Divine Judgment cannot be turned on your own heroes.'),
        lessons: xp.filter((x) => x.id === h.id && x.skill === 'white').length,
      };
    };
    expect(judged(true)).toEqual({ refused: true, lessons: 0 });
    expect(judged(false)).toEqual({ refused: false, lessons: 1 });
  });

  test("Death's Dominion raises five at most even when his items lift his Necromancy past 5 (9 trained, +2: 7)", () => {
    const b = fresh();
    b.own(b.X, 0);
    b.X['battleGraves'] = companies(7, 'Men-at-Arms', 'Average', 'Dead');
    const h = at(b, { necromancy: 9 });
    h.items = [item(b, 'Skull of the Undying')];
    expect(fn('effStat')(b.tc, h, 'necromancy')).toBe(7);
    rolls([1], () => casts(b, h, "Death's Dominion"));
    expect([h.armies.length, (b.X['battleGraves'] as Unit[]).length]).toEqual([5, 2]);
  });
});

// ── Where a skill gain follows a cast ────────────────────────────────────────────────────────────────────────────
// A cast whose spell is worked gives the caster one experience roll in its school; one the spell's own work ends (a mark
// out of reach, a refusal, nothing to work on) gives none. Each outcome of the eight spells whose work no other case
// reads for it: each spell's work returns whether it was worked, and the roll follows from that alone. The rolls are
// counted as they start (recording), so a caster at the skill cap counts as one below it would.
describe('where a skill gain follows a cast: one roll in its school when the spell is worked, none when its work ends the cast', () => {
  /** The experience rolls `h` starts in `school` while `body` plays, the casting roll a 1 (it lands). */
  const lessons = (h: Character, school: string, body: () => unknown, d100s = [1]) =>
    recording(() => rolls(d100s, body)).xp.filter((x) => x.id === h.id && x.skill === school).length;
  /** A mark that names no hero: a spell's mark out of the province is refused before the roll, so only a mark that
   *  names nobody reaches the first guard of a spell's work. */
  const nobody = { id: '' } as const;
  const beyond = (b: Board) =>
    must(
      b.G.world.provinces.find((p) => !b.near.includes(p) && p.terrain !== 'sea'),
      'a province beyond the middle',
    );

  test('Cataclysm: on a province beyond his reach, none; on the one beside him, one', () => {
    const cataclysm = (where: (b: Board) => { id: number }) => {
      const b = fresh();
      const h = at(b, { elemental: 9 });
      return lessons(h, 'elemental', () => casts(b, h, 'Cataclysm', where(b).id));
    };
    expect([cataclysm(beyond), cataclysm((b) => ring1(b, 0))]).toEqual([0, 1]);
  });

  test("Dominate: a mark that names no hero, his own realm's hero, a rival leading no troops: none; a rival's host here: one", () => {
    const dominate = (mark: (b: Board) => Character | typeof nobody) => {
      const b = fresh();
      const m = mark(b);
      const h = at(b, { psychic: 9 });
      return lessons(h, 'psychic', () => casts(b, h, 'Dominate', m.id));
    };
    expect([
      dominate(() => nobody),
      dominate((b) => at(b, {}, { troops: 4 })),
      dominate((b) => rival(b)),
      dominate((b) => rival(b, { troops: 4 })),
    ]).toEqual([0, 0, 0, 1]);
  });

  test("Divine Judgment: a mark that names no hero, his own realm's hero: none; a rival here: one", () => {
    const judgment = (mark: (b: Board) => Character | typeof nobody) => {
      const b = fresh();
      const m = mark(b);
      const h = at(b, { white: 9 });
      return lessons(h, 'white', () => casts(b, h, 'Divine Judgment', m.id));
    };
    expect([
      judgment(() => nobody),
      judgment((b) => at(b, { melee: 3 })),
      judgment((b) => rival(b, { hp: 40 })),
    ]).toEqual([0, 0, 1]);
  });

  test("Death's Dominion: where a neutral realm's host stands, or no army fell, none; over a field of graves, one", () => {
    const dominion = (stage: (b: Board) => void) => {
      const b = fresh();
      stage(b);
      const h = at(b, { necromancy: 9 });
      return lessons(h, 'necromancy', () => casts(b, h, "Death's Dominion"));
    };
    const graves = (b: Board) => {
      b.X['battleGraves'] = companies(3, 'Men-at-Arms', 'Average', 'Dead');
    };
    expect([
      dominion((b) => {
        graves(b);
        b.G.relations = { ...b.G.relations, '0-1': 'neutral' };
        rival(b, { troops: 2 });
      }),
      dominion((b) => {
        b.own(b.X, 0);
      }),
      dominion((b) => {
        b.own(b.X, 0);
        graves(b);
      }),
    ]).toEqual([0, 0, 1]);
  });

  test('Veil: drawn over his host, one', () => {
    const b = fresh();
    const h = at(b, { illusory: 9 }, { troops: 2 });
    expect(lessons(h, 'illusory', () => casts(b, h, 'Veil'))).toBe(1);
  });

  test('Phantasmal Armies: on a hero of his realm elsewhere, or a host of no humanoid company, none; on his own men, one', () => {
    const phantoms = (stage: (b: Board, h: Character) => string | number) => {
      const b = fresh();
      const h = at(b, { illusory: 3 }, { troops: 3 });
      const mark = stage(b, h);
      return lessons(h, 'illusory', () => casts(b, h, 'Phantasmal Armies', mark));
    };
    expect([
      phantoms((b) => at(b, {}, { at: ring1(b, 0), troops: 3 }).id),
      phantoms((_, h) => {
        h.armies = companies(2, 'Great Bears', 'Average');
        return '';
      }),
      phantoms(() => ''),
    ]).toEqual([0, 0, 1]);
  });

  test('Resurrect: each body it cannot raise, none; a fallen hero of his realm lying here, one', () => {
    const resurrect = (stage: (b: Board) => string | number, alignment = 'Neutral') => {
      const b = fresh();
      realm(b)['alignment'] = alignment;
      const mark = stage(b);
      const h = at(b, { white: 3 });
      return lessons(h, 'white', () => casts(b, h, 'Resurrect', mark));
    };
    expect([
      // nobody lies here
      resurrect(() => ''),
      // a fallen monarch of another realm
      resurrect((b) => fallen(b, { player: 1 }, { _monarch: true, player: 1 }).id),
      // his own realm's fallen monarch, but not the last to fall
      resurrect((b) => fallen(b, {}, { _monarch: true }).id),
      // a king's grave
      resurrect((b) => fallen(b, {}, { isKing: true }).id),
      // a soul an Undead realm holds bound
      resurrect((b) => fallen(b, {}, { _soulBoundBy: 1 }).id),
      // a hero of the creed across the gulf from his realm's
      resurrect((b) => fallen(b, {}, { alignment: 'Undead' }).id, 'Divine'),
      // a body already raised this turn
      resurrect((b) => {
        const d = fallen(b);
        G_(b)['_resurrectedThisTurn'] = [d.id];
        return d.id;
      }),
      // a grave whose hero is nowhere in the world
      resurrect((b) => {
        const d = fallen(b);
        b.G.characters = b.G.characters.filter((ch) => ch.id !== d.id);
        return d.id;
      }),
      // a hero who is a king, though his grave does not say so
      resurrect((b) => fallen(b, { king: true }).id),
      // raised
      resurrect((b) => fallen(b).id),
    ]).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 1]);
  });

  test('Charm: each mind it cannot sway, none; a lone rival hero swayed, one', () => {
    const charm = (stage: (b: Board) => Character | typeof nobody, d100s = [1], alignment = 'Neutral') => {
      const b = fresh();
      realm(b)['alignment'] = alignment;
      const m = stage(b);
      const h = at(b, { psychic: 3 });
      return lessons(h, 'psychic', () => casts(b, h, 'Charm', m.id), d100s);
    };
    /** The rolls a failed Charm's backlash, a duel, draws after `first`. */
    const theBacklash = (first: number[]) => [...first, ...Array.from({ length: 40 }, () => 50)];
    const wanderer = (b: Board, alignment = 'Neutral') => {
      const w = at(b, {}, { player: null });
      w['alignment'] = alignment;
      return w;
    };
    expect([
      // a mark that names no hero
      charm(() => nobody),
      // his own realm's hero
      charm((b) => at(b)),
      // a king
      charm((b) => rival(b, { king: true })),
      // a hero of a Good realm: a loyal heart
      charm((b) => {
        realm(b, 1)['alignment'] = 'Good';
        return rival(b);
      }),
      // a mind swayed lately
      charm(
        (b) => {
          const m = rival(b);
          m['_charmImmuneTurn'] = b.G.turn;
          return m;
        },
        theBacklash([1]),
      ),
      // a mind that resists: its resistance rolled under
      charm(
        (b) => {
          const w = wanderer(b);
          w['_charmResist'] = 60;
          return w;
        },
        theBacklash([1, 1]),
      ),
      // a hero leading troops
      charm((b) => rival(b, { troops: 2 })),
      // a wanderer his realm dismissed this turn
      charm((b) => {
        const w = wanderer(b);
        Object.assign(w, { _releasedTurn: b.G.turn, _releasedBy: 0 });
        return w;
      }),
      // a wanderer across the gulf from his realm's creed
      charm((b) => wanderer(b, 'Undead'), [1], 'Divine'),
      // swayed
      charm((b) => rival(b)),
    ]).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 1]);
  });
});
