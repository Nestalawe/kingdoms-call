// The sides of a battle between heroes, in the lines no matrix game reaches, are named by their commanders (plan
// P1-12d22: P1-12d's battle slice, Decision 6). By the matrix's coverage of both sets (npm run proof:unreached on the
// row), no game reaches a defender's Grand Stratagem or Feigned Retreat, an attacker storming ashore in a Raid the
// Coast, the sanctuary wards of a province sapping either side, or a winner's corsairs closing the sea lanes to the
// loser, in a battle between two heroes' hosts. This plays each, with both commanders alive and with both slain before
// the battle (each side then fights on as "<name>'s leaderless host"), and reads each line's words: the side each line
// names is the one it names in play. The corsairs' lines need a Corsair company, which no realm raises any more
// (and since R-147 none holds the sea lanes: KD-517 parks the lines' removal), so whether a force holds the sea
// lanes and where a beaten force can fall back to are stood in (vi.spyOn, the registry's aForceHoldsTheSeaLanes and retreatOptions): the winner holds them, and the
// loser could fall back to a sea or a land province. The realm discoveries' line can't be played: what discoveries add
// to the whole army (whatARealmsDiscoveriesAddToTheWholeArmy, discoveryArmyBonus before P1-19aa) is always 0 (Parked).
// Since the mutation session of 2026-10-31, also a line the matrix reaches but no test read: an Evil defender's monsters'
// savage fury names the defender's side (every die at 0.99, so neither side is seized by zeal, which takes its place).
// Since the mutation session of 2026-11-01: a defender's fanatical zeal comes from his own realm's fanaticism
// discoveries, never the attacker's (Righteous Fervour, +30% defending, held by one realm or the other; both realms
// Neutral, 0% since B-09k, and every die at 0.25, so a side is seized at 30% and not at 0%).
// Since B-09d (item 1), consecrated ground no longer doubles a defender's chance of zeal: a Divine defender on his
// realm's consecrated ground rolls his discoveries' share alone (Sacred Oaths' 15%, every die at 0.2: not seized; at
// 0.1, seized in the usual words, with no altars); and each side's chance is its own realm's creed's (since B-09k, when Neutral's 10% went: a Neutral side's
// discovery share against an Undead side, which rolls none, every die at 0.1).
// Since B-09b (R-262): a Good defender's whole chance of zeal is his realm's discoveries' share (Righteous Fervour's
// 30%), seized at a die of 0.25 and not at 0.5; the attacker, at Good's 0%, never.
// Since P1-12d31, the pursuits' lines (no game reaches a Shield Fort leaving the Manticore Pride or the Shark Shoals
// nothing, nor the Shark Shoals tearing into the beaten): each names the winner and the loser, with the War-Horn's and
// the no-room lines before them naming each side. Which pursuits each force makes and whether a Shield Fort holds are
// stood in (vi.spyOn, movement's pursuitsOfTheBeaten and shieldFortHolds): every pursuit, each adding a tenth.
// Since P1-10b25, also a mark no game reaches: under the attacker's Lightning Advance the defender's companies fight with
// no terrain bonus (his strength before the fortune of the battle falls; the Men-at-Arms' ×1.1 on the plain).
// The battle keeps its name and signature, so this passes on the code before the row (P1-12d22's base), as after.
// Level 1 (unit): combatVsChar called directly on a world the engine makes from a fixed seed; no turn is played. Not
// lower: the lines sit inside combatVsChar, and their words in the views. Not higher: a whole turn adds dice and orders
// before the battle, and the flags these lines read are set by orders no bot gives.
import '../lib/the-whole-engine.ts';
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { KC_SEASONS } from '../../src/content/kingdoms-call-data.ts';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups, isBotRow } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { createTurnContext } from '../../src/engine/turn/context.ts';
import { combatVsChar } from '../../src/engine/battle/battles-between-heroes.ts';
import * as theRegistry from '../../src/engine/rules/the-registry-of-content-effects.ts';
import * as retreats from '../../src/engine/units/sea-lift-stranding-and-retreats.ts';
import * as movement from '../../src/engine/units/movement.ts';
import * as fates from '../../src/engine/battle/fates.ts';
import type { ArmyInABattle } from '../../src/engine/army-tables.ts';
import type {
  HowTheGroundLetsAPursuitRun,
  ThePursuitsLine,
} from '../../src/engine/rules/the-registry-of-content-effects.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import { theWordsOf } from '../../src/views/prose/the-words-of-each-line.ts';
import { addTheFieldsResolveTurnAdds } from '../lib/the-fields-resolve-turn-adds-to-the-turns-context.ts';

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
  encounterPlan?: { tactics: string[]; duelStance: string };
  [key: string]: unknown;
}
interface Province {
  id: number;
  name: string;
  terrain: string;
  owner: number | null;
  characters: (number | string)[];
  [key: string]: unknown;
}
interface World {
  turn: number;
  relations: Record<string, string>;
  characters: Character[];
  world: { provinces: Province[] };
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

/** `n` companies of Men-at-Arms of the quality given. */
const companies = (n: number, quality: string): ArmyInABattle[] =>
  Array.from({ length: n }, (_, i) => ({
    type: 'Men-at-Arms',
    quality,
    race: 'Human',
    unitName: `Company ${String(i)}`,
  }));

/** What a battle shows: its lines' words, and the names of its two commanders and of its province. */
interface WhatTheBattleShows {
  readonly words: readonly string[];
  readonly atk: string;
  readonly def: string;
  readonly province: string;
  /** The defender's strength before the fortune of the battle, as its line holds it. */
  readonly defBase: number | undefined;
}

/** A battle on a free plain between realm 0's king (attacking) and realm 1's, each at the head of the host given, both
 *  alive or both slain before the battle; `stage` sets what the battle reads (on the world, the two kings and the
 *  plain) before it is fought, the dice a seeded stream's (or the dice given). */
function aBattle(
  hosts: { readonly atk: ArmyInABattle[]; readonly def: ArmyInABattle[] },
  bothSlain: boolean,
  stage: (G: World, atk: Character, def: Character, field: Province) => void,
  dice: () => number = kcRngStream(7),
): WhatTheBattleShows {
  const G = JSON.parse(THE_WORLD) as World;
  const tc = addTheFieldsResolveTurnAdds(createTurnContext(G, [], 3), { KC_SEASONS, isBotRow });
  tc._currentPhase = 1;
  tc._logCtx.phase = 1;
  G.relations['0-1'] = 'enemy';
  const [atk, def] = [0, 1].map((p) => G.characters.find((c) => c.alive && c.player === p && c.isKing));
  const field = G.world.provinces.find((p) => p.terrain === 'plain' && p.owner === null);
  if (!atk || !def || !field) throw new Error('the world has no king in realm 0 or 1, or no free plain');
  Object.assign(field, { characters: [], features: [], garrisonArmies: [], npcArmies: 0 });
  for (const c of [atk, def]) {
    const from = G.world.provinces[c.location];
    if (from) from.characters = from.characters.filter((id) => id !== c.id);
    c.location = field.id;
    field.characters.push(c.id);
    c.encounterPlan = { tactics: ['ME', 'ME', 'ME', 'ME', 'ME'], duelStance: 'refuse' };
    if (bothSlain) c.alive = false;
  }
  atk.armies = hosts.atk;
  def.armies = hosts.def;
  stage(G, atk, def, field);
  const was = kcRng.use(dice);
  let narrative: NarrativeLine[];
  try {
    narrative = (
      combatVsChar(...([tc, atk, def, field] as unknown as Parameters<typeof combatVsChar>)) as {
        narrative: NarrativeLine[];
      }
    ).narrative;
  } finally {
    kcRng.use(was);
  }
  return {
    words: narrative.map((l) => theWordsOf(l)),
    atk: atk.name,
    def: def.name,
    province: field.name,
    defBase: narrative.flatMap((l) => (l.kind === 'the fortune of the battle' ? [l.defBase] : []))[0],
  };
}

/** A side's name in a line: its commander's, or his host's once he fell before the battle. */
const sideOf = (name: string, slain: boolean) => (slain ? `${name}'s leaderless host` : name);
/** A side's own forces as the lines name them: "Sir Bren's forces", or "Sir Bren's leaderless forces". */
const sidesOwn = (name: string, slain: boolean, what: string) =>
  slain ? `${name}'s leaderless ${what}` : `${name}'s ${what}`;

describe.each([false, true])('a battle between heroes, both commanders slain before it: %s', (slain) => {
  test("the defender's Grand Stratagem and Feigned Retreat, the attacker's Raid the Coast, the sanctuary wards on each side", () => {
    const shown = aBattle(
      { atk: companies(2, 'Average'), def: companies(2, 'Average') },
      slain,
      (G, atk, def, field) => {
        def['_grandStratagemTurn'] = G.turn;
        def['_feignedRetreatTurn'] = G.turn;
        atk['_raidCarriedAt'] = { turn: G.turn, prov: field.id };
        // warded by a realm that is neither side's: both sides are its enemies
        Object.assign(field, { _sanctuaryTurn: G.turn, _sanctuaryBy: 2 });
      },
    );
    const [atk, def] = [sideOf(shown.atk, slain), sideOf(shown.def, slain)];
    expect(shown.words).toEqual(
      expect.arrayContaining([
        `  📜 ${def} unfolds a Grand Stratagem — the defence holds at +20% strength.`,
        `  🏳 ${def}'s Feigned Retreat springs shut — the counter-attack strikes at +25% strength.`,
        `  ⚓ ${atk} storms ashore in a Raid the Coast — the amphibious assault hits at +25% strength.`,
        `  ✨ The sanctuary wards of ${shown.province} sap ${sidesOwn(shown.atk, slain, 'attackers')} (−25% strength).`,
        `  ✨ The sanctuary wards of ${shown.province} sap ${sidesOwn(shown.def, slain, 'attackers')} (−25% strength).`,
      ]),
    );
  });

  test.each([
    ['the attacker wins', 'atk', 'def'],
    ['the defender wins', 'def', 'atk'],
  ] as const)("%s: the winner's corsairs close the sea lanes to the loser", (_, winner, loser) => {
    vi.spyOn(theRegistry, 'aForceHoldsTheSeaLanes').mockReturnValue(true);
    const shown = aBattle(
      winner === 'atk'
        ? { atk: companies(8, 'Elite'), def: companies(1, 'Green') }
        : { atk: companies(1, 'Green'), def: companies(8, 'Elite') },
      slain,
      (G, _atk, _def, field) => {
        const sea = G.world.provinces.find((p) => p.terrain === 'sea');
        const land = G.world.provinces.find((p) => p.terrain !== 'sea' && p.id !== field.id);
        if (!sea || !land) throw new Error('the world has no sea, or one province of land only');
        vi.spyOn(retreats, 'retreatOptions').mockReturnValue([sea, land] as unknown as ReturnType<
          typeof retreats.retreatOptions
        >);
      },
    );
    const name = { atk: sideOf(shown.atk, slain), def: sideOf(shown.def, slain) };
    expect(shown.words).toContain(
      `⛵ ${name[winner]}'s corsairs close the sea lanes — ${name[loser]} cannot slip away by water.`,
    );
  });

  test.each([
    ['the attacker wins', 'atk', 'def', false],
    ['the defender wins', 'def', 'atk', false],
    ['the attacker wins, the beaten hold a Shield Fort', 'atk', 'def', true],
    ['the defender wins, the beaten hold a Shield Fort', 'def', 'atk', true],
  ] as const)("%s: each pursuit's line names the winner and the loser", (_, winner, loser, fort) => {
    const aPursuit = (line: ThePursuitsLine, onTheGround: HowTheGroundLetsAPursuitRun) => ({
      line,
      theFractionAddedToEachBeatenUnitsDeathRoll: 0.1,
      theFactorOnTheWinnersOwnDeathRolls: 1,
      onTheGround,
    });
    vi.spyOn(movement, 'pursuitsOfTheBeaten').mockReturnValue([
      aPursuit('the free lances ride the beaten down', 'by the war-horn of the plains'),
      aPursuit('the warg riders run the beaten down', 'it finds no room'),
      aPursuit('the manticore pride hunts the beaten', 'it runs'),
      aPursuit('the shark shoals tear into the beaten crews', 'it runs'),
    ]);
    vi.spyOn(movement, 'shieldFortHolds').mockReturnValue(fort);
    const shown = aBattle(
      winner === 'atk'
        ? { atk: companies(8, 'Elite'), def: companies(1, 'Green') }
        : { atk: companies(1, 'Green'), def: companies(8, 'Elite') },
      slain,
      () => undefined,
    );
    const name = { atk: sideOf(shown.atk, slain), def: sideOf(shown.def, slain) };
    const [w, l] = [name[winner], name[loser]];
    expect(shown.words).toEqual(
      expect.arrayContaining([
        `📯 ${name.atk}'s War-Horn of the Plains sounds — the Free Lances ride the broken enemy down even in plain country.`,
        `📯 ${name.def}'s War-Horn of the Plains sounds — the Free Lances ride the broken enemy down even in plain country.`,
        `🐎 ${name.atk}'s Free Lances find no room to ride in plain country — the broken enemy scatters into cover.`,
        `🐎 ${name.def}'s Free Lances find no room to ride in plain country — the broken enemy scatters into cover.`,
        ...(fort
          ? [
              `🛡 ${l}'s Dwarven Guard lock shields as they give ground — ${w}'s Free Lances find no broken backs to ride down.`,
              `🛡 ${l}'s Dwarven Guard lock shields as they give ground — ${w}'s Warg Riders find no broken backs to run down.`,
              `🛡 ${l}'s Dwarven Guard lock shields as they give ground — ${w}'s Manticore Pride find no broken backs to hunt.`,
              `🛡 ${l}'s Dwarven Guard lock shields as they give ground — ${w}'s Shark Shoals find nothing in the water.`,
            ]
          : [
              `🐎 ${w}'s Free Lances ride down the broken companies (+10% losses to ${l}).`,
              `🐺 ${w}'s Warg Riders run down the broken companies before they can get clear (+10% losses to ${l}).`,
              `🦂 ${w}'s Manticore Pride hunt the broken companies down before they can get clear (+10% losses to ${l}).`,
              `🦈 Feeding Frenzy — ${w}'s Shark Shoals tear into ${l}'s beaten crews as they founder (+10% losses to ${l}).`,
            ]),
      ]),
    );
  });

  test("an Evil defender's monsters: their savage fury names the defender's side, never the attacker's", () => {
    // every die at 0.99: neither side is seized by fanatical zeal (Evil's 25%), which would take the fury's place
    const shown = aBattle(
      {
        atk: companies(2, 'Average'),
        def: [
          ...companies(1, 'Average'),
          { type: 'Cave Trolls', quality: 'Average', race: 'Troll', unitName: 'Troll Band' },
        ],
      },
      slain,
      (G) => {
        const realms = (G as unknown as { players: { alignment?: string }[] }).players;
        realms.forEach((realm, i) => {
          realm.alignment = i === 1 ? 'Evil' : 'Neutral';
        });
      },
      () => 0.99,
    );
    const fury = shown.words.filter((w) => w.includes('driven to savage fury'));
    expect(fury).toEqual([`${sideOf(shown.def, slain)}'s monsters are driven to savage fury! (+25% strength)`]);
  });

  test.each([
    ['the defender', 1, true],
    ['the attacker', 0, false],
  ] as const)(
    "a defender's fanatical zeal comes from his own realm's discoveries: Righteous Fervour held by %s's realm",
    (_, theRealmThatHoldsIt, theDefenderIsSeized) => {
      // Both realms Neutral (0% each since B-09k, R-262); Righteous Fervour (ag09) adds 30% to its realm's side when it
      // defends. Every die at 0.25: a side with 30% is seized by zeal, a side with 0% is not, so the defender is seized
      // only when his own realm holds it, and the attacker never (the discovery adds nothing to the side that attacks).
      const shown = aBattle(
        { atk: companies(2, 'Average'), def: companies(2, 'Average') },
        slain,
        (G) => {
          const realms = (G as unknown as { players: { alignment?: string; discoveries?: { id: string }[] }[] })
            .players;
          realms.forEach((realm, i) => {
            realm.alignment = 'Neutral';
            realm.discoveries = i === theRealmThatHoldsIt ? [{ id: 'ag09' }] : [];
          });
        },
        () => 0.25,
      );
      const zeal = shown.words.filter((w) => w.includes('fanatical zeal'));
      expect(zeal).toEqual(
        theDefenderIsSeized
          ? [`${sidesOwn(shown.def, slain, 'forces')} fight with fanatical zeal! (+30% defending strength)`]
          : [],
      );
    },
  );
});

describe.each([false, true])(
  "a Good defender's zeal is his realm's discoveries' share alone, both commanders slain before it: %s (R-262, B-09b)",
  (slain) => {
    test.each([
      [0.5, false],
      [0.25, true],
    ] as const)(
      'both realms Good, the defender holding Righteous Fervour, every die at %s: seized %s',
      (die, seized) => {
        // Good's creed gives no zeal (0%); Righteous Fervour (ag09) adds 30% to its realm's side when it defends, so the
        // defender's whole chance is 30%: a die of 0.25 seizes him, 0.5 doesn't. The attacker, at 0%, never is.
        const shown = aBattle(
          { atk: companies(2, 'Average'), def: companies(2, 'Average') },
          slain,
          (G) => {
            const realms = (G as unknown as { players: { alignment?: string; discoveries?: { id: string }[] }[] })
              .players;
            realms.forEach((realm, i) => {
              realm.alignment = 'Good';
              realm.discoveries = i === 1 ? [{ id: 'ag09' }] : [];
            });
          },
          () => die,
        );
        expect(shown.words.filter((w) => w.includes('fanatical zeal'))).toEqual(
          seized
            ? [`${sidesOwn(shown.def, slain, 'forces')} fight with fanatical zeal! (+30% defending strength)`]
            : [],
        );
      },
    );
  },
);

describe.each([false, true])(
  "an attacker's War Chants, both commanders slain before it: %s (R-213, B-09g)",
  (slain) => {
    test.each([
      ['Evil', true],
      ['Undead', false],
    ] as const)('the attacker %s, holding War Chants, every die at 0.1: seized %s', (creed, seized) => {
      // War Chants (ro07) adds 15% to its realm's side when it attacks. Evil's creed gives no zeal of its own (0%), so
      // its whole chance is 15% and a die of 0.1 seizes it; an Undead realm never rolls zeal, whatever its discoveries
      // add (R-213). The defender, Good, has 0%.
      const shown = aBattle(
        { atk: companies(2, 'Average'), def: companies(2, 'Average') },
        slain,
        (G) => {
          const realms = (G as unknown as { players: { alignment?: string; discoveries?: { id: string }[] }[] })
            .players;
          realms.forEach((realm, i) => {
            realm.alignment = i === 0 ? creed : 'Good';
            realm.discoveries = i === 0 ? [{ id: 'ro07' }] : [];
          });
        },
        () => 0.1,
      );
      expect(shown.words.filter((w) => w.includes('fanatical zeal'))).toEqual(
        seized ? [`${sidesOwn(shown.atk, slain, 'forces')} fight with fanatical zeal! (+30% attacking strength)`] : [],
      );
    });
  },
);

describe.each([false, true])(
  "each side's chance of zeal is its own realm's creed's, both commanders slain before it: %s (plan P1-19au1)",
  (slain) => {
    test.each([
      ['Undead', 'Neutral'],
      ['Neutral', 'Undead'],
    ] as const)('the attacker %s, the defender %s: only the Neutral side is seized', (atkCreed, defCreed) => {
      // No creed gives a chance of its own since B-09k (R-262), so each side holds its role's zeal discovery: the
      // attacker's realm War Chants (ro07, 15% attacking), the defender's Righteous Fervour (ag09, 30% defending).
      // Every die at 0.1: the Neutral side is seized at its discovery's share; the Undead side never rolls zeal, whatever
      // its discoveries add (R-213), so a side read at the other's creed would swap the line.
      const shown = aBattle(
        { atk: companies(2, 'Average'), def: companies(2, 'Average') },
        slain,
        (G) => {
          const realms = (G as unknown as { players: { alignment?: string; discoveries?: { id: string }[] }[] })
            .players;
          realms.forEach((realm, i) => {
            realm.alignment = i === 0 ? atkCreed : defCreed;
            realm.discoveries = [{ id: i === 0 ? 'ro07' : 'ag09' }];
          });
        },
        () => 0.1,
      );
      expect(shown.words.filter((w) => w.includes('fanatical zeal'))).toEqual([
        atkCreed === 'Neutral'
          ? `${sidesOwn(shown.atk, slain, 'forces')} fight with fanatical zeal! (+30% attacking strength)`
          : `${sidesOwn(shown.def, slain, 'forces')} fight with fanatical zeal! (+30% defending strength)`,
      ]);
    });
  },
);

describe.each([false, true])(
  "a Divine defender on his realm's consecrated ground, both commanders slain before it: %s (B-09d, item 1)",
  (slain) => {
    test.each([
      [0.2, false],
      [0.1, true],
    ] as const)(
      "his chance of zeal is his realm's discoveries' share alone, not doubled: every die at %s, seized %s",
      (die, seized) => {
        // Both realms Divine (0% since B-09d); the defender's realm holds Sacred Oaths (ad05, +15%), owns the field and
        // has consecrated it. Undoubled, 15% doesn't seize him at a die of 0.2 and does at 0.1; doubled (the old rule),
        // 30% would at 0.2 too, and in the altars' words. The attacker, at 0%, never is.
        const shown = aBattle(
          { atk: companies(2, 'Average'), def: companies(2, 'Average') },
          slain,
          (G, _atk, _def, field) => {
            const realms = (
              G as unknown as {
                players: { alignment?: string; discoveries?: { id: string }[]; consecratedProvIds?: number[] }[];
              }
            ).players;
            realms.forEach((realm, i) => {
              realm.alignment = 'Divine';
              realm.discoveries = i === 1 ? [{ id: 'ad05' }] : [];
              realm.consecratedProvIds = i === 1 ? [field.id] : [];
            });
            field.owner = 1;
          },
          () => die,
        );
        const zeal = shown.words.filter((w) => w.includes('fanatical zeal'));
        expect(zeal).toEqual(
          seized
            ? [`${sidesOwn(shown.def, slain, 'forces')} fight with fanatical zeal! (+30% defending strength)`]
            : [],
        );
      },
    );
  },
);

describe('a battle between heroes, in a mark no game reaches (plan P1-10b25)', () => {
  test("under the attacker's Lightning Advance the defender's companies fight with no terrain bonus: his strength falls", () => {
    // every die at 0.99: neither side is seized by zeal, and no company fights a tier higher
    const fight = (advance: boolean) =>
      aBattle(
        { atk: companies(2, 'Average'), def: companies(2, 'Average') },
        false,
        (G, atk) => {
          if (advance) atk['_lightningAdvanceTurn'] = G.turn;
        },
        () => 0.99,
      ).defBase;
    const onHisGround = fight(false),
      caughtUnready = fight(true);
    if (onHisGround === undefined || caughtUnready === undefined) throw new Error('a battle with no fortune line');
    expect(caughtUnready).toBeLessThan(onHisGround);
  });
});

// Since batch 5 (its battle lines): the lines before the battle name a commander slain in the duel by his leaderless
// host, as every later line does: the volley's head line, here the attacker's two companies of archers.
describe.each([false, true])("the volley's line before the battle, both commanders slain before it: %s", (slain) => {
  test("the attacker's archery names his side as every other line does", () => {
    const archers = (n: number): ArmyInABattle[] =>
      Array.from({ length: n }, (_, i) => ({
        type: 'Yeoman Longbows',
        quality: 'Average',
        race: 'Human',
        unitName: `Bow ${String(i)}`,
      }));
    const shown = aBattle({ atk: archers(2), def: companies(3, 'Average') }, slain, () => undefined);
    expect(shown.words).toContain(`🏹 ${sideOf(shown.atk, slain)}'s archery: 2 units`);
  });
});

// Since the review of batch 5: a beaten side with nowhere to retreat names each company cut down as its side's, by its
// leaderless host when its commander fell before the battle, never as if he still led it (where it could fall back to
// stood in as nowhere; the beaten keep every company in the battle's fates, then every die is 0.1, under the 15%).
describe.each([false, true])('a trapped side, both commanders slain before the battle: %s', (slain) => {
  test.each([
    ['the defender is beaten', 'def'],
    ['the attacker is beaten', 'atk'],
  ] as const)("%s: each company cut down with no escape is named as its side's", (_, beaten) => {
    vi.spyOn(retreats, 'retreatOptions').mockReturnValue([]);
    vi.spyOn(fates, 'rollUnitFates').mockImplementation((force, o) => {
      if (!o.won) kcRng.use(() => 0.1);
      return { survived: (force ?? []).length, died: 0, promoted: 0, demoted: 0, disbanded: 0, held: 0 };
    });
    const shown = aBattle(
      beaten === 'def'
        ? { atk: companies(8, 'Elite'), def: companies(1, 'Green') }
        : { atk: companies(1, 'Green'), def: companies(8, 'Elite') },
      slain,
      () => undefined,
      () => 0.5,
    );
    expect(shown.words.filter((w) => w.startsWith('— ') && w.includes('no escape'))).toEqual([
      `— ${sideOf(shown[beaten], slain)}'s Company 0 are cut down with no escape!`,
    ]);
  });
});
