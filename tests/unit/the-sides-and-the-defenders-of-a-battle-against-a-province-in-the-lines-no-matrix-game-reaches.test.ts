// The sides and the defenders a battle names, in the lines no matrix game reaches, are the ones it names in play. By
// the matrix's coverage of both sets (npm run proof:unreached), no game reaches, in a battle against a province's
// defenders: a province held by its neutral defenders with no guard to lead them, nor by a realm's garrison with none,
// that repels the attacker (the line and the defenders' casualties name "the defenders of <province>" and "the garrison
// of <province>", and so do the clause of whom the attacker's company faced, "facing the defenders of <province>'s
// Company 0", the defenders' force header, "the garrison of <province> (<realm>)", and the onlookers' summary: R-233); an
// attacker storming ashore in a Raid the Coast; his Control Undead turning a defending unit.
// Also a line the matrix reaches but no other test reads: the attacker's company
// cut down in the rout when the province's defenders repel him and he has nowhere to retreat (no retreat, stood in;
// the beaten keep every company in the battle's fates, stood in, and from then on every die is 0.1, under the 15%).
// Nor, in a battle between two heroes' hosts: the defender's realm holding its own ground the harder, or the beaten
// attacker's Dwarven Guard holding a Shield Fort with no road out. This plays each, the attacker (or both commanders)
// alive and slain before the battle (each side then fights on as "<name>'s leaderless host"), and reads each line's
// words. What no bot order sets is stood in (vi.spyOn): where a beaten force can fall back to, a realm's defOwn
// discovery (the share the discoveries' registry's runner gives, stood in), a Shield Fort and the losses a beaten force
// takes (so that it keeps a company to hold the fort with); Control Undead's dice are fed in order from the moment the
// hero's spell is chosen (pickBattleSpell, stood in, which calls the real one): the cast roll, then the unit drawn.
// Every other die is a seeded stream's. Also two more no game reaches against a province's defenders: under the
// attacker's Lightning Advance the defenders fight with no terrain bonus (their strength in the turn's record falls;
// the Men-at-Arms' ×1.1 on the plain), and a guard slain before the battle (the duel's outcome stood in) leaves a
// sergeant of the garrison to take up the banner.
// Also a repelled attacker who marched out of the map's first province (its id 0) falls back to it, though the
// other ground open to him (stood in) is richer.
// Also the record the turn's statistics keep of a battle against a province's defenders, in the two
// forms no game reaches ('pvp': a realm's hero leading them, stood in as realm 1's king; 'neutral') and the garrison's,
// read through the views' theStatisticsOfTheTurn.
// Level 1 (unit): combatVsNPC and combatVsChar called directly on a world the engine makes from a fixed seed; no turn
// is played. Not lower: the lines sit inside the two battles, and their words in the views. Not higher: a whole turn
// adds dice and orders before the battle, and the flags these lines read are set by orders no bot gives.
import '../lib/the-whole-engine.ts';
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { createTurnContext } from '../../src/engine/turn/context.ts';
import { getNeighborsP } from '../../src/engine/world/map-helpers.ts';
import { combatVsChar } from '../../src/engine/battle/battles-between-heroes.ts';
import { combatVsNPC } from '../../src/engine/battle/battles-against-province-defenders.ts';
import * as retreats from '../../src/engine/units/sea-lift-stranding-and-retreats.ts';
import * as movement from '../../src/engine/units/movement.ts';
import * as fates from '../../src/engine/battle/fates.ts';
import * as theDiscoveries from '../../src/engine/rules/the-registry-of-discovery-effects.ts';
import * as spellChoice from '../../src/engine/magic/pre-battle-spell-choice.ts';
import * as duels from '../../src/engine/battle/pre-battle-duels.ts';
import type { ArmyInABattle } from '../../src/engine/army-tables.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import { theWordsOf } from '../../src/views/prose/the-words-of-each-line.ts';
import { theClauseOfWhomAUnitFaced } from '../../src/views/prose/the-words-of-a-battles-lines.ts';
import { theStatisticsOfTheTurn } from '../../src/views/the-statistics-of-the-turn.ts';
import type { ABattleAsTheStatisticsRecordIt } from '../../src/engine/battle/the-facts-a-battles-lines-record.ts';

// The GM's log echoes each line on the console: quiet while the battles write lines.
const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});
afterEach(() => {
  vi.restoreAllMocks();
});

interface Character {
  id: number | string;
  name: string;
  player: number | null;
  isKing?: boolean;
  alive: boolean;
  location: number;
  armies: ArmyInABattle[];
  skills?: Record<string, number>;
  encounterPlan?: { tactics: string[]; duelStance: string };
  [key: string]: unknown;
}
interface Province {
  id: number;
  name: string;
  terrain: string;
  owner: number | null;
  row: number;
  col: number;
  characters: (number | string)[];
  neutralDefenders?: ArmyInABattle[];
  [key: string]: unknown;
}
interface World {
  turn: number;
  relations: Record<string, string>;
  characters: Character[];
  players: { name: string }[];
  world: { cols: number; rows: number; provinces: Province[] };
}

// A world of two bot realms, made by the engine from a fixed seed, kept as JSON: each battle stages a fresh copy.
kcRng.seed(1);
const THE_WORLD = JSON.stringify(
  generateNewGame(
    generateBotSetups([], 2, 0).map((b) => ({
      ...b,
      gamePlayerId: 'gp' + String(b.id),
      name: b.kingdomName,
    })),
    { cols: 10, rows: 6 },
    999,
    { seaPct: 10 },
  ),
);

/** `n` companies of the type and quality given. */
const companies = (n: number, quality: string, type = 'Men-at-Arms'): ArmyInABattle[] =>
  Array.from({ length: n }, (_, i) => ({ type, quality, race: 'Human', unitName: `Company ${String(i)}` }));

/** What a battle shows: its lines' words, the names of its commanders (realm 1's king for a battle between heroes),
 *  of realm 1 and of its province. */
interface WhatTheBattleShows {
  readonly words: readonly string[];
  /** The one line an onlooker reads of a battle against a province's defenders. */
  readonly summary: string;
  readonly atk: string;
  readonly def: string;
  readonly realm1: string;
  readonly province: string;
  /** The battles the turn's statistics record, and the two commanders' ids. */
  readonly battles: readonly ABattleAsTheStatisticsRecordIt[];
  readonly atkId: number | string;
  readonly defId: number | string;
}

/** A battle on a plain with a sea beside it, free of anyone else, fought by realm 0's king (attacking) at the head of
 *  the host given: against the province's own defenders (`defenders`: combatVsNPC, no guard to lead them), or against
 *  realm 1's king and his host (`def`: combatVsChar). The attacker (and the defender) alive or slain before the
 *  battle; `stage` sets what the battle reads before it is fought; the dice a seeded stream's, but for `dice`, fed in
 *  order from the moment the attacker's battle spell is chosen. */
function aBattle(
  hosts: {
    readonly atk: ArmyInABattle[];
    readonly defenders?: ArmyInABattle[];
    readonly def?: ArmyInABattle[];
    /** In a battle against the province's defenders, realm 1's king leads them, as a guard would. */
    readonly ledByRealm1sKing?: boolean;
  },
  slain: boolean,
  stage: (G: World, atk: Character, def: Character, field: Province) => void,
  dice: readonly number[] = [],
): WhatTheBattleShows {
  const G = JSON.parse(THE_WORLD) as World;
  const tc = createTurnContext(G, [], 3);
  tc._currentPhase = 1;
  tc._logCtx.phase = 1;
  G.relations['0-1'] = 'enemy';
  const [atk, def] = [0, 1].map((p) => G.characters.find((c) => c.alive && c.player === p && c.isKing));
  const field = G.world.provinces.find(
    (p) =>
      p.terrain === 'plain' &&
      p.owner === null &&
      getNeighborsP(p, G.world.cols, G.world.rows, G.world.provinces).some((n) => n.terrain === 'sea'),
  );
  if (!atk || !def || !field) throw new Error('the world has no king in realm 0 or 1, or no free plain by the sea');
  Object.assign(field, { characters: [], features: [], garrisonArmies: [], npcArmies: 0 });
  const moveTo = (c: Character) => {
    const from = G.world.provinces[c.location];
    if (from) from.characters = from.characters.filter((id) => id !== c.id);
    c.location = field.id;
    field.characters.push(c.id);
  };
  atk['_attackedFrom'] = atk.location;
  moveTo(atk);
  atk.armies = hosts.atk;
  atk.encounterPlan = { tactics: ['ME', 'ME', 'ME', 'ME', 'ME'], duelStance: 'refuse' };
  if (slain) atk.alive = false;
  if (hosts.def) {
    moveTo(def);
    def.armies = hosts.def;
    def.encounterPlan = { tactics: ['ME', 'ME', 'ME', 'ME', 'ME'], duelStance: 'refuse' };
    if (slain) def.alive = false;
  } else field.neutralDefenders = hosts.defenders ?? [];
  stage(G, atk, def, field);
  const stream = kcRngStream(7);
  const fed: { count: number | null } = { count: null };
  const realPick = spellChoice.pickBattleSpell;
  vi.spyOn(spellChoice, 'pickBattleSpell').mockImplementation((...args) => {
    fed.count ??= 0;
    return realPick(...args);
  });
  const was = kcRng.use(() =>
    fed.count !== null && fed.count < dice.length ? (dice[fed.count++] ?? stream()) : stream(),
  );
  let narrative: NarrativeLine[], summaryText: NarrativeLine | undefined;
  try {
    ({ narrative, summaryText } = (
      hosts.def
        ? combatVsChar(...([tc, atk, def, field] as unknown as Parameters<typeof combatVsChar>))
        : combatVsNPC(
            ...([tc, atk, field, hosts.ledByRealm1sKing ? def : null] as unknown as Parameters<typeof combatVsNPC>),
          )
    ) as { narrative: NarrativeLine[]; summaryText?: NarrativeLine });
  } finally {
    kcRng.use(was);
  }
  return {
    words: narrative.map((l) => theWordsOf(l)),
    summary: summaryText ? theWordsOf(summaryText) : '',
    atk: atk.name,
    def: def.name,
    realm1: G.players[1]?.name ?? '',
    province: field.name,
    battles: theStatisticsOfTheTurn(tc._tel).battles,
    atkId: atk.id,
    defId: def.id,
  };
}

/** The names the battle's force headers give (the header's machine form: the force a header names, a record written
 *  by the prose). */
const theHeadersNames = (words: readonly string[]): unknown[] =>
  words
    .filter((w) => w.startsWith('⚑FORCE⚑'))
    .map((w) => (JSON.parse(w.slice('⚑FORCE⚑'.length)) as { name: unknown }).name);

/** A side's name in a line: its commander's, or his host's once he fell before the battle. */
const sideOf = (name: string, slain: boolean) => (slain ? `${name}'s leaderless host` : name);
/** A side's own forces as the lines name them: "Sir Bren's forces", or "Sir Bren's leaderless forces". */
const sidesOwn = (name: string, slain: boolean, what: string) =>
  slain ? `${name}'s leaderless ${what}` : `${name}'s ${what}`;

describe.each([false, true])('a battle against a province with no guard, the attacker slain before it: %s', (slain) => {
  test('held by its neutral defenders, it falls to a Raid the Coast', () => {
    const shown = aBattle({ atk: companies(8, 'Elite'), defenders: companies(1, 'Green') }, slain, (G, atk, _, f) => {
      atk['_raidCarriedAt'] = { turn: G.turn, prov: f.id };
    });
    const atk = sideOf(shown.atk, slain);
    expect(shown.words).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/, held by its neutral defenders — a battle is initiated\.$/),
        `  ⚓ ${atk} storms ashore in a Raid the Coast — +25% strength.`,
      ]),
    );
  });

  test('its neutral defenders repel the attacker, who has nowhere to retreat', () => {
    vi.spyOn(retreats, 'retreatOptions').mockReturnValue([]);
    const shown = aBattle({ atk: companies(1, 'Green'), defenders: companies(8, 'Elite') }, slain, () => undefined);
    expect(shown.words).toEqual(
      expect.arrayContaining([
        expect.stringMatching(
          new RegExp(
            `^${sidesOwn(shown.atk, slain, 'forces')} are repelled! .*, the defenders of ${shown.province} hold their ground — neutral defenders never retreat!$`,
          ),
        ),
        `🛡 **the defenders of ${shown.province}'s forces** (defender):`,
      ]),
    );
    // the defenders' force header names them alike (no game reaches it)
    expect(theHeadersNames(shown.words)).toContain(`the defenders of ${shown.province}`);
  });

  test("held by a realm's garrison, it repels the attacker as the garrison of the province", () => {
    const shown = aBattle({ atk: companies(1, 'Green'), defenders: companies(8, 'Elite') }, slain, (_, __, ___, f) => {
      f.owner = 1;
    });
    expect(shown.words).toEqual(
      expect.arrayContaining([
        expect.stringMatching(new RegExp(`, held by ${shown.realm1}'s garrison — a battle is initiated\\.$`)),
        expect.stringMatching(
          new RegExp(
            `^${sidesOwn(shown.atk, slain, 'forces')} are repelled! .*, the garrison of ${shown.province} hold their ground — the garrison holds its walls!$`,
          ),
        ),
        `🛡 **the garrison of ${shown.province}'s forces** (defender):`,
      ]),
    );
    // and the garrison's force header alike, its realm in brackets as a hero's header gives his
    expect(theHeadersNames(shown.words)).toContain(`the garrison of ${shown.province} (${shown.realm1})`);
  });

  // R-233: one name for each force, with the same small letter whether it holds or is beaten, in the force's header, the
  // report's lines, the casualties' header and the onlookers' summary.
  test.each([
    ['its neutral defenders', 'the defenders of', 'the garrison of', null],
    ["a realm's garrison", 'the garrison of', 'the defenders of', 1],
  ] as const)('held by %s, every line names them "%s" the province, never "%s" it', (_, name, never, owner) => {
    for (const [atk, defenders] of [
      [companies(1, 'Green'), companies(8, 'Elite')],
      [companies(9, 'Elite'), companies(3, 'Green')],
    ] as const) {
      vi.restoreAllMocks(); // the battle before stood the spell's choice in
      const shown = aBattle({ atk: [...atk], defenders: [...defenders] }, slain, (_G, _atk, _def, f) => {
        f.owner = owner;
      });
      const itsName = `${name} ${shown.province}`;
      const all = [...shown.words, shown.summary];
      expect(shown.words).toContain(`🛡 **${itsName}'s forces** (defender):`);
      expect(shown.summary).toContain(itsName);
      expect(all.filter((w) => w.toLowerCase().includes(`${never} ${shown.province}`.toLowerCase()))).toEqual([]);
      // a capital only where the name opens a sentence of its own
      expect(all.filter((w) => new RegExp(`.The (?:defenders|garrison) of ${shown.province}`).test(w))).toEqual([]);
    }
  });

  // Whom the attacker's company faced (battleFacedClauses, read at the deploy and handed to rollUnitFates as `faced`):
  // a company of the defenders, named as their owner (the owner handed as a record, not words).
  test.each([
    ['its neutral defenders', 'the defenders of', () => undefined],
    ["a realm's garrison", 'the garrison of', (f: Province) => Object.assign(f, { owner: 1 })],
  ] as const)('held by %s, the attacker\'s company faced one of "%s" the province\'s companies', (_, owner, hold) => {
    const told: string[] = [];
    const realFates = fates.rollUnitFates;
    vi.spyOn(fates, 'rollUnitFates').mockImplementation((force, o) => {
      const f = o.faced;
      for (const a of force ?? []) {
        const whom = a && f ? (typeof f === 'function' ? f(a) : f.get?.(a)) : null;
        if (whom) told.push(theClauseOfWhomAUnitFaced(whom));
      }
      return realFates(force, o);
    });
    const shown = aBattle({ atk: companies(1, 'Green'), defenders: companies(8, 'Elite') }, slain, (_, __, ___, f) => {
      hold(f);
    });
    expect(told).toEqual([`facing ${owner} ${shown.province}'s Company 0`]);
  });

  test('its neutral defenders repel the attacker with nowhere to retreat: his company is cut down in the rout', () => {
    vi.spyOn(retreats, 'retreatOptions').mockReturnValue([]);
    // the beaten keep every company in the battle's fates; from then on every die is 0.1, under the 15% chance a
    // company with no road out is cut down
    vi.spyOn(fates, 'rollUnitFates').mockImplementation((force, o) => {
      if (!o.won) kcRng.use(() => 0.1);
      return { survived: (force ?? []).length, died: 0, promoted: 0, demoted: 0, disbanded: 0, held: 0 };
    });
    const shown = aBattle({ atk: companies(1, 'Green'), defenders: companies(8, 'Elite') }, slain, () => undefined);
    expect(shown.words).toContain(
      `${sidesOwn(shown.atk, slain, 'forces')} have nowhere to retreat — they rally desperately but take heavy additional losses!`,
    );
    // the units' fates: the defenders' one line, then the attacker's company's
    expect(shown.words.filter((w) => w.startsWith('— '))).toEqual([
      '— All forces survive the engagement.',
      '— Company 0 are cut down in the rout — no escape!',
    ]);
  });

  test('its neutral defenders repel the attacker with nowhere to retreat, and the dice cut none down: the line says so', () => {
    vi.spyOn(retreats, 'retreatOptions').mockReturnValue([]);
    // as above, but from then on every die is 0.9, over the 15% chance: the trapped are rolled first, then told
    vi.spyOn(fates, 'rollUnitFates').mockImplementation((force, o) => {
      if (!o.won) kcRng.use(() => 0.9);
      return { survived: (force ?? []).length, died: 0, promoted: 0, demoted: 0, disbanded: 0, held: 0 };
    });
    const shown = aBattle({ atk: companies(1, 'Green'), defenders: companies(8, 'Elite') }, slain, () => undefined);
    expect(shown.words).toContain(
      `${sidesOwn(shown.atk, slain, 'forces')} have nowhere to retreat — they rally desperately, and no company more is cut down.`,
    );
    expect(shown.words.filter((w) => w.includes('no escape'))).toEqual([]);
  });
});

// The turn's statistics keep each battle's record (ui/gm/hall-of-fame.ts writes it into turn_events), its kind and the
// defending realm by who defends the province. By the matrix's coverage, no game reaches two of its forms: a
// realm's hero leading the defenders ('pvp', his realm defending) and a province's own defenders with no guard and no
// realm holding it, or held by the attacker's own realm ('neutral').
describe("the turn's statistics record a battle against a province's defenders by who defends it", () => {
  test.each([
    ['its own defenders, the province held by no realm', 'neutral', null],
    ["its own defenders, the province held by the attacker's realm", 'neutral', 0],
    ["a realm's garrison", 'garrison', 1],
  ] as const)('%s: recorded as %s', (_, kind, owner) => {
    const shown = aBattle({ atk: companies(8, 'Elite'), defenders: companies(1, 'Green') }, false, (_G, _a, _d, f) => {
      f.owner = owner;
    });
    expect(shown.battles.map((b) => [b.kind, b.atkPi, b.atkChar, b.defPi, b.defChar])).toEqual([
      [kind, 0, shown.atkId, owner === 1 ? 1 : null, null],
    ]);
  });

  test("a realm's hero leading the defenders: 'pvp', his realm and he defending", () => {
    const shown = aBattle(
      { atk: companies(8, 'Elite'), defenders: companies(1, 'Green'), ledByRealm1sKing: true },
      false,
      () => undefined,
    );
    expect(shown.battles.map((b) => [b.kind, b.atkPi, b.atkChar, b.defPi, b.defChar])).toEqual([
      ['pvp', 0, shown.atkId, 1, shown.defId],
    ]);
  });
});

test("a battle against a province's defenders: the attacker's Control Undead turns a defending unit to his side", () => {
  const shown = aBattle(
    {
      atk: companies(2, 'Average'),
      defenders: [{ type: 'Men-at-Arms', quality: 'Average', race: 'Undead', unitName: 'Grey Watch' }],
    },
    false,
    (_, atk) => {
      atk.skills = { ...atk.skills, necromancy: 5 };
      atk.encounterPlan = { tactics: ['CA:Control Undead', 'ME', 'ME', 'ME', 'ME'], duelStance: 'refuse' };
    },
    [0, 0],
  );
  expect(shown.words).toContain(`  ☠ Control Undead turns the Grey Watch — it defects to ${shown.atk}'s side!`);
});

describe.each([false, true])('a battle between heroes, both commanders slain before it: %s', (slain) => {
  test("the defender's realm holds its own ground the harder", () => {
    vi.spyOn(theDiscoveries, 'theShareARealmsDiscoveriesFortifyItsOwnGroundBy').mockReturnValue(0.1);
    const shown = aBattle({ atk: companies(2, 'Average'), def: companies(2, 'Average') }, slain, (_, __, ___, f) => {
      f.owner = 1;
    });
    expect(shown.words).toContain(
      `  🛡 ${sideOf(shown.def, slain)}'s realm holds its own ground the harder (+10% defence).`,
    );
  });

  test("the beaten attacker's Dwarven Guard hold a Shield Fort with no road out", () => {
    vi.spyOn(movement, 'shieldFortHolds').mockReturnValue(true);
    vi.spyOn(retreats, 'retreatOptions').mockReturnValue([]);
    // the beaten keep every company: the fort has someone to hold it
    vi.spyOn(fates, 'rollUnitFates').mockImplementation((force) => ({
      survived: (force ?? []).length,
      died: 0,
      promoted: 0,
      demoted: 0,
      disbanded: 0,
      held: 0,
    }));
    const shown = aBattle(
      { atk: companies(1, 'Green', 'Dwarven Guard'), def: companies(8, 'Elite') },
      slain,
      () => undefined,
    );
    expect(shown.words).toContainEqual(
      expect.stringContaining(
        ` — with no road out, ${sideOf(shown.atk, slain)}'s Dwarven Guard lock shields where they stand. None are cut down in flight, and ${shown.province} remains contested.`,
      ),
    );
  });
});

describe("a battle against a province's defenders, in the lines no game reaches (plan P1-10b24)", () => {
  test("under the attacker's Lightning Advance the defenders fight with no terrain bonus: their strength falls", () => {
    const fight = (advance: boolean) =>
      aBattle({ atk: companies(8, 'Elite'), defenders: companies(3, 'Average') }, false, (G, atk) => {
        if (advance) atk['_lightningAdvanceTurn'] = G.turn;
      }).battles;
    const [onTheirGround] = fight(false);
    vi.restoreAllMocks(); // (each battle stands in the spell's choice afresh)
    const [caughtUnready] = fight(true);
    if (!onTheirGround || !caughtUnready) throw new Error('a battle the turn did not record');
    expect(caughtUnready.defStr).toBeLessThan(onTheirGround.defStr);
  });

  test('their guard slain before the battle: a sergeant of the garrison takes up the banner', () => {
    vi.spyOn(duels, 'preBattleDuel').mockReturnValue({ atkMorale: 1, defMorale: 1, atkSlain: false, defSlain: true });
    const shown = aBattle(
      { atk: companies(8, 'Elite'), defenders: companies(1, 'Green'), ledByRealm1sKing: true },
      false,
      () => undefined,
    );
    expect(shown.words).toContain(
      `⚑ With ${shown.def} slain before the host, a battle-worn sergeant of the garrison takes up the fallen banner — the defenders close ranks and fight on, leaderless but unbowed.`,
    );
  });

  test("repelled, he falls back to the map's first province he came from, though the other ground open to him is richer", () => {
    let atk: Character | undefined;
    let first: Province | undefined;
    const shown = aBattle({ atk: companies(1, 'Green'), defenders: companies(8, 'Elite') }, false, (G, a, _, f) => {
      atk = a;
      first = G.world.provinces[0];
      const richer = G.world.provinces.find((p) => p.id !== 0 && p.id !== f.id && p.terrain !== 'sea');
      if (!first || !richer || f.id === 0) throw new Error('could not stage: the field is the first province');
      Object.assign(first, { tax: 0 });
      Object.assign(richer, { tax: 9 });
      a['_attackedFrom'] = first.id;
      // the ground open to him: the richer first, as the best retreat and the first of the list would take it
      vi.spyOn(retreats, 'retreatOptions').mockReturnValue([richer, first] as never);
    });
    expect(shown.words).toContain(`${shown.atk}'s forces retreat to ${String(first?.name)}.`);
    expect(atk?.location).toBe(0);
  });
});

// The battle factors of a realm's alignment the alignment abilities' registry holds, which no other test pins, at both
// battles (`def`: combatVsChar, realm 1's king defending; `defenders`: combatVsNPC, realm 1's garrison
// or the province's own defenders): consecrated ground's −15% to an Undead or Evil attacker (there is none: no line, no
// factor), Shield of the Realm, Home of
// the Wild (the realm's or only the commander's creed), the Reign of Fear (there is none: no line, no step) and the
// Deathless March (there is none: a beaten host of skeletons alone has nowhere to retreat, as any other). Each is read
// in the battle's lines (its own line, and its factor in the strength ladder), none hangs on a die, and each is shown
// not to act for a creed that doesn't hold it.
/** The realms' creeds and what else the staging sets on them (each realm's discoveries none). */
const theRealms = (G: World, ...each: readonly Record<string, unknown>[]): void => {
  const realms = (G as unknown as { players: Record<string, unknown>[] }).players;
  each.forEach((what, i) => Object.assign(realms[i] ?? {}, { discoveries: [] }, what));
};
/** Whether a line holds the words. */
const aLineHolds = (words: readonly string[], part: string): boolean => words.some((w) => w.includes(part));

describe.each(['def', 'defenders'] as const)(
  "a realm's alignment's battle factors, in a battle with %s (plan P1-19au2)",
  (site) => {
    test.each(['Undead', 'Evil', 'Neutral'] as const)(
      "a %s attacker of a province its owner consecrated is no longer weakened: no ×0.85 among the whole force's factors (B-09d, item 1)",
      (creed) => {
        const shown = aBattle(
          { atk: companies(2, 'Average'), [site]: companies(2, 'Average') },
          false,
          (G, _a, _d, f) => {
            theRealms(G, { alignment: creed }, { alignment: 'Divine', consecratedProvIds: [f.id] });
            f.owner = 1;
          },
        );
        expect(aLineHolds(shown.words, `The ground of ${shown.province} is consecrated`)).toBe(false);
        expect(aLineHolds(shown.words, 'consecrated ground ×0.85')).toBe(false);
      },
    );

    test.each([
      ['Good', true],
      ['Neutral', false],
    ] as const)(
      'realm 1 %s defending a province it owns: Shield of the Realm %s, its position ×1.5 the harder (B-09b)',
      (creed, held) => {
        const shown = aBattle(
          { atk: companies(2, 'Average'), [site]: companies(2, 'Average') },
          false,
          (G, _a, _d, f) => {
            theRealms(G, { alignment: 'Neutral' }, { alignment: creed });
            f.owner = 1;
          },
        );
        expect(aLineHolds(shown.words, 'Shield of the Realm')).toBe(held);
        // the plain's position is ×1.25 (the base of the row's ladder, staged as Neutral); Shield of the Realm lifts it
        // ×1.5
        expect(aLineHolds(shown.words, "defender's position ×1.25 ")).toBe(!held);
        expect(aLineHolds(shown.words, "defender's position ×1.875 ")).toBe(held);
      },
    );

    test("a Good realm 0 attacking realm 1's province: no Shield of the Realm for the attacker, the defender's position ×1.25 (B-09b)", () => {
      const shown = aBattle(
        { atk: companies(2, 'Average'), [site]: companies(2, 'Average') },
        false,
        (G, _a, _d, f) => {
          theRealms(G, { alignment: 'Good' }, { alignment: 'Neutral' });
          f.owner = 1;
        },
      );
      expect(aLineHolds(shown.words, 'Shield of the Realm')).toBe(false);
      expect(aLineHolds(shown.words, "defender's position ×1.25 ")).toBe(true);
    });

    test('a Good realm 1 in a province nobody owns: no Shield of the Realm, the position ×1.25 (B-09b)', () => {
      const shown = aBattle(
        { atk: companies(2, 'Average'), [site]: companies(2, 'Average') },
        false,
        (G, _a, _d, f) => {
          theRealms(G, { alignment: 'Neutral' }, { alignment: 'Good' });
          f.owner = null;
        },
      );
      expect(aLineHolds(shown.words, 'Shield of the Realm')).toBe(false);
      expect(aLineHolds(shown.words, "defender's position ×1.25 ")).toBe(true);
    });

    test("Shield of the Realm and the realm's own-ground discovery multiply (R-258): ×1.25 × 1.5 × 1.1, written ×2.063 (B-09b)", () => {
      vi.spyOn(theDiscoveries, 'theShareARealmsDiscoveriesFortifyItsOwnGroundBy').mockReturnValue(0.1);
      const shown = aBattle(
        { atk: companies(2, 'Average'), [site]: companies(2, 'Average') },
        false,
        (G, _a, _d, f) => {
          theRealms(G, { alignment: 'Neutral' }, { alignment: 'Good' });
          f.owner = 1;
        },
      );
      expect(aLineHolds(shown.words, 'Shield of the Realm')).toBe(true);
      expect(aLineHolds(shown.words, 'holds its own ground the harder (+10% defence)')).toBe(true);
      expect(aLineHolds(shown.words, "defender's position ×2.063 ")).toBe(true);
    });

    test.each([
      ['in a province nobody owns', null, 'banner', true],
      ["in realm 1's province", 1, 'banner', true],
      ["in his own realm's province", 0, 'banner', false],
      ['in a province nobody owns', null, 'quest', false],
      ['in a province nobody owns', null, null, false],
    ] as const)(
      "a Good realm 0's king attacking %s (its owner: realm %s; his vow: %s): the Vow of the Banner's ×1.5 %s (B-09b)",
      (_where, owner, vow, held) => {
        const shown = aBattle(
          { atk: companies(2, 'Average'), [site]: companies(2, 'Average') },
          false,
          (G, a, _d, f) => {
            theRealms(G, { alignment: 'Good' }, { alignment: 'Neutral' });
            Object.assign(a, { vow });
            f.owner = owner;
          },
        );
        expect(aLineHolds(shown.words, 'true to his Vow of the Banner')).toBe(held);
        expect(aLineHolds(shown.words, 'Vow of the Banner ×1.5')).toBe(held);
      },
    );

    test.each([
      ['the realm', 'Druidic', 'Neutral', true],
      ['the commander alone (R-352: he brings nothing)', 'Neutral', 'Druidic', false],
      ['neither', 'Neutral', 'Neutral', false],
    ] as const)(
      'Creatures in a forest, %s Druidic: Home of the Wild a factor of the whole force (B-09i)',
      (_, realm, commander, wild) => {
        const shown = aBattle(
          { atk: companies(2, 'Average', 'Forest Ents'), [site]: companies(2, 'Average') },
          false,
          (G, atk, _d, f) => {
            theRealms(G, { alignment: realm }, { alignment: 'Neutral' });
            atk['alignment'] = commander;
            f.terrain = 'forest';
          },
        );
        expect(aLineHolds(shown.words, '× Home of the Wild ×1.5')).toBe(wild);
        expect(aLineHolds(shown.words, 'host fights on its wild ground (×1.5)')).toBe(wild);
        // no step of each unit: the units' figure is the same with or without it
        expect(aLineHolds(shown.words, 'Home of the Wild ×1.5 (2 units)')).toBe(false);
      },
    );

    test.each([
      ['Evil', false],
      ['Neutral', false],
    ] as const)(
      "a %s attacker's Monsters on ground his realm's Terror grips: the Reign of Fear %s (B-09f: it went), no ×1.5 step",
      (creed, fear) => {
        const shown = aBattle(
          { atk: companies(2, 'Average', 'Cave Trolls'), [site]: companies(2, 'Average') },
          false,
          (G, _a, _d, f) => {
            theRealms(G, { alignment: creed }, { alignment: 'Neutral' });
            Object.assign(f, { _terrorStacks: 1, _terrorisedBy: 0 });
          },
        );
        expect(aLineHolds(shown.words, 'Reign of Fear —')).toBe(fear);
        expect(aLineHolds(shown.words, 'Reign of Fear ×1.5 (2 units)')).toBe(fear);
        // the host's units after the step, as the row's base gives them (a lower figure without it)
        expect(aLineHolds(shown.words, 'Units: base 44 → 54 (')).toBe(fear);
      },
    );

    test.each([
      ['Undead', false],
      ['Neutral', false],
    ] as const)(
      "a %s attacker's host of skeletons alone, beaten with no road out: the Deathless March %s (B-09g: it went), it has nowhere to retreat",
      (creed, deathless) => {
        vi.spyOn(retreats, 'retreatOptions').mockReturnValue([]);
        // the beaten keep every company: the march has someone to make it
        vi.spyOn(fates, 'rollUnitFates').mockImplementation((force) => ({
          survived: (force ?? []).length,
          died: 0,
          promoted: 0,
          demoted: 0,
          disbanded: 0,
          held: 0,
        }));
        const skeletons = companies(1, 'Green').map((a) => ({ ...a, _isSkeletal: true }));
        const shown = aBattle({ atk: skeletons, [site]: companies(8, 'Elite') }, false, (G) => {
          theRealms(G, { alignment: creed }, { alignment: 'Neutral' });
        });
        expect(aLineHolds(shown.words, '💀 Deathless March —')).toBe(deathless);
        expect(aLineHolds(shown.words, 'nowhere to retreat')).toBe(true);
      },
    );
  },
);

test.each([
  ['Undead', false],
  ['Neutral', false],
] as const)(
  "a battle between heroes: a %s defender's host of skeletons alone, beaten with no road out: the Deathless March %s (B-09g: it went), it has nowhere to retreat",
  (creed, deathless) => {
    vi.spyOn(retreats, 'retreatOptions').mockReturnValue([]);
    vi.spyOn(fates, 'rollUnitFates').mockImplementation((force) => ({
      survived: (force ?? []).length,
      died: 0,
      promoted: 0,
      demoted: 0,
      disbanded: 0,
      held: 0,
    }));
    const shown = aBattle(
      { atk: companies(8, 'Elite'), def: companies(1, 'Green').map((a) => ({ ...a, _isSkeletal: true })) },
      false,
      (G) => {
        theRealms(G, { alignment: 'Neutral' }, { alignment: creed });
      },
    );
    expect(aLineHolds(shown.words, '💀 Deathless March —')).toBe(deathless);
    expect(aLineHolds(shown.words, 'nowhere to retreat')).toBe(true);
  },
);

describe('a commander sworn to the Banner, in the duel before a battle between heroes (B-09b)', () => {
  test.each([
    ['the Banner', 'banner', true],
    ['the Quest', 'quest', false],
    ['no vow', null, false],
  ] as const)(
    "realm 0's king sworn to %s (%s), set to refuse, against a king who refuses: he rides out and challenges, %s",
    (_name, vow, challenges) => {
      const shown = aBattle({ atk: companies(2, 'Average'), def: companies(2, 'Average') }, false, (G, a, _d, f) => {
        theRealms(G, { alignment: 'Good' }, { alignment: 'Neutral' });
        Object.assign(a, { vow });
        f.owner = 1;
      });
      expect(aLineHolds(shown.words, `${shown.atk} rides out and challenges ${shown.def} to single combat`)).toBe(
        challenges,
      );
    },
  );
});
