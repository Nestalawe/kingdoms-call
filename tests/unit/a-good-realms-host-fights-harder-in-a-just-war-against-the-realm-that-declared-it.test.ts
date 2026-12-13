// A Good realm's host fights harder in a just war against the realm that declared it (B-09c2 item 13, R-279): a host of
// a Good realm fights at ×1.25 against a realm that declared war on the Good realm or on one of its allies, while that
// war lasts, attacking or defending, multiplied with the battle's other factors (R-258), and a line of the battle says
// so. When both realms declared in one turn, both count; an Evil or Undead crown that breaks an alliance into war
// (R-044) declares it; a war of a save made before the rule has no declarer, so no just war.
// The save holds the realms that declared each war (`theRealmsThatDeclaredEachWar`, version 3): diplomacy's reckoning
// writes it when a pair goes to war, and so does a war without warning as the turn begins; a pair that stops being at
// war keeps no record.
// Staged on a world of three bot realms made by the engine from a fixed seed: realm 0's hero attacks a field realm 1
// holds, either its king's host (combatVsChar) or its garrison alone (combatVsNPC); each side's just-war factor is read
// from its strength ladder's force-wide modifiers ('a-just-war'), and the lines from the battle's facts. Every die is a
// fixed stream's (kcRng.use). The diplomacy, the war without warning and the upgrade are called directly.
// Level 1 (unit): each function called directly, no turn played. Not lower: the factor sits inside each battle's
// stages, which read the realms, their relations and the record; the record is written by the turn's diplomacy. Not
// higher: a whole turn adds nothing the rule reads. In the battle against a province's defenders only the attacker's
// side is staged: there a Good realm's host meets the declarer's garrison; its defenders are a garrison or a guard,
// never a host.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { KC_SEASONS } from '../../src/content/kingdoms-call-data.ts';
import { THE_TREAT_DECLARATION } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_DIPLOMACY_LADDER } from '../../src/content/the-diplomacy-ladder-a-mutual-treats-step-a-wars-step-the-overtures-kind-and-the-small-games-alliance-limit.ts';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups, isBotRow } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { createTurnContext } from '../../src/engine/turn/context.ts';
import { diplomacyResolutionOverturesPeaceAlliancesWarAndWarFrontWarnings } from '../../src/engine/turn/diplomacy-resolution-and-victory-the-reckoning-elimination-concession-and-the-announcement.ts';
import { warWithoutWarningTitlesHeldSafeStartAndStaleOrderLinesGmRemovalsAndMessages } from '../../src/engine/turn/before-the-first-phase-war-without-warning-research-choices-messages-move-pools-and-default-defend.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import { addTheFieldsResolveTurnAdds } from '../lib/the-fields-resolve-turn-adds-to-the-turns-context.ts';
import { THE_SAVED_GAMES_VERSION_THIS_BUILD_WRITES } from '../../src/engine/saves/the-saved-games-version-this-build-writes.ts';
import {
  aBattleAgainstTheProvince,
  aBattleBetweenHeroes,
  aFieldAndTheGroundBesideIt,
  attackFrom,
  companies,
  MELEE_AND_NO_DUEL,
  own,
  place,
  theTurnsContext,
  type World,
} from '../lib/a-battle-called-directly.ts';

// The GM's log echoes each line on the console: quiet while the stages write lines.
const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

// A world of three bot realms, made by the engine from a fixed seed, kept as JSON: each case stages a fresh copy.
kcRng.seed(1);
const THE_WORLD = JSON.stringify(
  generateNewGame(
    generateBotSetups([], 3, 0).map((b) => ({ ...b, gamePlayerId: 'gp' + String(b.id), name: b.kingdomName })),
    { cols: 10, rows: 6 },
    999,
    { seaPct: 10 },
  ),
);

type TheRecord = Record<string, { by: number[]; inTheTurn: number }>;

/** The battle staged: realm 0's hero attacks a field realm 1 holds, defended by realm 1's king (`between two hosts`)
 *  or by its garrison alone; the realms of the creeds, the relations and the record of who declared each war given.
 *  Returns each side's just-war factor (1 for none) and the just-war lines the battle wrote. */
function aBattle(o: {
  battle: 'between two hosts' | 'against the garrison';
  creeds: [string, string, string];
  relations: Record<string, string>;
  declared: TheRecord;
}) {
  const G = JSON.parse(THE_WORLD) as World & { theRealmsThatDeclaredEachWar?: TheRecord };
  G.players.forEach((p, i) => {
    p.alignment = o.creeds[i] ?? 'Neutral';
  });
  G.relations = { ...o.relations };
  G.theRealmsThatDeclaredEachWar = structuredClone(o.declared);
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, field, 1);
  const hero = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const king = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
  if (!hero || !king) throw new Error('the world has no king in realm 0 or realm 1');
  for (const c of [hero, king])
    Object.assign(c, { items: [], skills: {}, alignment: 'Neutral', encounterPlan: MELEE_AND_NO_DUEL() });
  hero.armies = companies('Shieldwall Levies', 3, 'Average');
  attackFrom(G, hero, from, field);
  const was = kcRng.use(kcRngStream(7));
  let narrative: readonly NarrativeLine[];
  try {
    if (o.battle === 'between two hosts') {
      king.armies = companies('Shieldwall Levies', 3, 'Average');
      place(G, king, field);
      narrative = aBattleBetweenHeroes(theTurnsContext(G, 1), hero, king, field).narrative;
    } else {
      field.garrisonArmies = companies('Shieldwall Levies', 3, 'Average');
      field.neutralDefenders = field.garrisonArmies;
      narrative = aBattleAgainstTheProvince(theTurnsContext(G, 1), hero, field, null).narrative;
    }
  } finally {
    kcRng.use(was);
  }
  // each side's force-wide modifiers, as its strength ladder tells them (the attacker's first)
  const sides = narrative.flatMap((line) => {
    const fact = line as { kind?: string; theForceWideModifiers?: readonly { reason: string; m: number }[] };
    if (fact.kind === 'the strength ladder has no force-wide modifiers') return [1];
    return fact.kind === "the strength ladder's force-wide modifiers"
      ? [(fact.theForceWideModifiers ?? []).find((x) => x.reason === 'a-just-war')?.m ?? 1]
      : [];
  });
  return {
    attacker: sides[0],
    defender: sides[1],
    lines: narrative.flatMap((l) => {
      const kind = (l as { kind?: string }).kind ?? '';
      return kind.includes('just war') ? [kind] : [];
    }),
  };
}

const NONE = { attacker: 1, defender: 1, lines: [] };
const THE_ATTACKERS = "the attacker's host fights a just war";
const THE_DEFENDERS = "the defender's host fights a just war";

describe('a Good realm’s host in the battle between two hosts', () => {
  test('attacking the realm that declared war on it: ×1.25 for the attacker', () => {
    expect(
      aBattle({
        battle: 'between two hosts',
        creeds: ['Good', 'Neutral', 'Neutral'],
        relations: { '0-1': 'enemy' },
        declared: { '0-1': { by: [1], inTheTurn: 2 } },
      }),
    ).toEqual({ attacker: 1.25, defender: 1, lines: [THE_ATTACKERS] });
  });
  test('defending against the realm that declared war on it: ×1.25 for the defender', () => {
    expect(
      aBattle({
        battle: 'between two hosts',
        creeds: ['Neutral', 'Good', 'Neutral'],
        relations: { '0-1': 'enemy' },
        declared: { '0-1': { by: [0], inTheTurn: 2 } },
      }),
    ).toEqual({ attacker: 1, defender: 1.25, lines: [THE_DEFENDERS] });
  });
  test('against a realm that declared war on its ally (the war with the Good realm itself not declared by it)', () => {
    expect(
      aBattle({
        battle: 'between two hosts',
        creeds: ['Good', 'Neutral', 'Neutral'],
        relations: { '0-1': 'enemy', '0-2': 'allied', '1-2': 'enemy' },
        declared: { '1-2': { by: [1], inTheTurn: 2 } },
      }),
    ).toEqual({ attacker: 1.25, defender: 1, lines: [THE_ATTACKERS] });
  });
  test('two Good realms that both declared in one turn: both count, so both fight at ×1.25', () => {
    expect(
      aBattle({
        battle: 'between two hosts',
        creeds: ['Good', 'Good', 'Neutral'],
        relations: { '0-1': 'enemy' },
        declared: { '0-1': { by: [0, 1], inTheTurn: 2 } },
      }),
    ).toEqual({ attacker: 1.25, defender: 1.25, lines: [THE_ATTACKERS, THE_DEFENDERS] });
  });
  test('none: a war the Good realm declared; a war with no declarer (an older save’s); a foe of a realm not Good', () => {
    const at = (creeds: [string, string, string], declared: TheRecord) =>
      aBattle({ battle: 'between two hosts', creeds, relations: { '0-1': 'enemy' }, declared });
    expect(at(['Good', 'Neutral', 'Neutral'], { '0-1': { by: [0], inTheTurn: 2 } })).toEqual(NONE);
    expect(at(['Good', 'Neutral', 'Neutral'], {})).toEqual(NONE);
    expect(at(['Neutral', 'Divine', 'Neutral'], { '0-1': { by: [1], inTheTurn: 2 } })).toEqual(NONE);
  });
  test('none once the ally’s war has ended in peace, though the record were left', () => {
    expect(
      aBattle({
        battle: 'between two hosts',
        creeds: ['Good', 'Neutral', 'Neutral'],
        relations: { '0-1': 'enemy', '0-2': 'allied' },
        declared: { '1-2': { by: [1], inTheTurn: 2 } },
      }),
    ).toEqual(NONE);
  });
});

describe('a Good realm’s host in the battle against a province’s defenders', () => {
  test('attacking the garrison of the realm that declared war on it: ×1.25 for the attacker', () => {
    expect(
      aBattle({
        battle: 'against the garrison',
        creeds: ['Good', 'Neutral', 'Neutral'],
        relations: { '0-1': 'enemy' },
        declared: { '0-1': { by: [1], inTheTurn: 2 } },
      }),
    ).toEqual({ attacker: 1.25, defender: 1, lines: [THE_ATTACKERS] });
  });
});

// ── who declared each war, as the turn writes it ────
// A world of four bot realms, made likewise: a game of three may only declare war (R-255), so peace needs four.
kcRng.seed(1);
const A_WORLD_OF_FOUR = JSON.stringify(
  generateNewGame(
    generateBotSetups([], 4, 0).map((b) => ({ ...b, gamePlayerId: 'gp' + String(b.id), name: b.kingdomName })),
    { cols: 10, rows: 8 },
    999,
    { seaPct: 10 },
  ),
);
/** A fresh copy of the world of four on turn `turn`: the realms of the creeds given (the fourth Neutral), every realm met by every other, the
 *  relations and the record given. */
function aWorld(o: {
  turn: number;
  creeds: [string, string, string];
  relations?: Record<string, string>;
  declared?: TheRecord;
}): GameState {
  const G = JSON.parse(A_WORLD_OF_FOUR) as GameState;
  G.turn = o.turn;
  G.players.forEach((p, i) => {
    p.alignment = o.creeds[i] ?? 'Neutral';
    p._encountered = G.players.map((_, j) => j).filter((j) => j !== i);
  });
  G.relations = o.relations ?? {};
  G.theRealmsThatDeclaredEachWar = o.declared ?? {};
  return G;
}
function aTurnOn(G: GameState, declarations: Record<number, Record<number, string>>): TurnContext {
  const tc = addTheFieldsResolveTurnAdds(createTurnContext(G, [], G.turn), { KC_SEASONS, isBotRow });
  tc._currentPhase = null;
  const theTurn = tc as unknown as TurnContext;
  theTurn.diploDeclarations = declarations;
  return theTurn;
}
const theReckoning = (G: GameState, declarations: Record<number, Record<number, string>>) => {
  diplomacyResolutionOverturesPeaceAlliancesWarAndWarFrontWarnings(aTurnOn(G, declarations));
};
const WAR = THE_DIPLOMACY_LADDER.aWarIsDeclaredAs;

describe('the realms that declared each war, as the turn writes them', () => {
  test('a war one realm declares at the reckoning of turn 5 records it; one both declare records both', () => {
    const G = aWorld({ turn: 5, creeds: ['Neutral', 'Neutral', 'Neutral'] });
    theReckoning(G, { 0: { 1: WAR }, 1: {}, 2: { 0: WAR, 1: WAR } });
    expect([G.relations['0-1'], G.theRealmsThatDeclaredEachWar]).toEqual([
      'enemy',
      { '0-1': { by: [0], inTheTurn: 5 }, '0-2': { by: [2], inTheTurn: 5 }, '1-2': { by: [2], inTheTurn: 5 } },
    ]);
    const H = aWorld({ turn: 5, creeds: ['Neutral', 'Neutral', 'Neutral'] });
    theReckoning(H, { 0: { 1: WAR }, 1: { 0: WAR } });
    expect(H.theRealmsThatDeclaredEachWar).toEqual({ '0-1': { by: [0, 1], inTheTurn: 5 } });
  });
  test('an Evil crown that breaks an alliance declares no war: the pair is neutral, as for any realm (R-305)', () => {
    const G = aWorld({ turn: 5, creeds: ['Evil', 'Neutral', 'Neutral'], relations: { '0-1': 'allied' } });
    theReckoning(G, { 0: { 1: WAR } });
    expect([G.relations['0-1'], G.theRealmsThatDeclaredEachWar]).toEqual([undefined, {}]);
  });
  test('a war that ends in peace keeps no record; a war that goes on keeps its own, whoever declares again', () => {
    const G = aWorld({
      turn: 9,
      creeds: ['Neutral', 'Neutral', 'Neutral'],
      relations: { '0-1': 'enemy', '0-2': 'enemy' },
      declared: { '0-1': { by: [0], inTheTurn: 5 }, '0-2': { by: [2], inTheTurn: 5 } },
    });
    theReckoning(G, { 0: { 1: THE_TREAT_DECLARATION, 2: WAR }, 1: { 0: THE_TREAT_DECLARATION }, 2: { 0: WAR } });
    expect(G.theRealmsThatDeclaredEachWar).toEqual({ '0-2': { by: [2], inTheTurn: 5 } });
  });
  test('an Evil realm’s war without warning as the turn begins records it; the foe declaring back that turn counts too', () => {
    const G = aWorld({ turn: 7, creeds: ['Evil', 'Neutral', 'Neutral'] });
    warWithoutWarningTitlesHeldSafeStartAndStaleOrderLinesGmRemovalsAndMessages(aTurnOn(G, { 0: { 1: WAR } }));
    expect([G.relations['0-1'], G.theRealmsThatDeclaredEachWar]).toEqual([
      'enemy',
      { '0-1': { by: [0], inTheTurn: 7 } },
    ]);
    theReckoning(G, { 0: { 1: WAR }, 1: { 0: WAR } });
    expect(G.theRealmsThatDeclaredEachWar).toEqual({ '0-1': { by: [0, 1], inTheTurn: 7 } });
  });
});

describe('an older save (version 2) is upgraded to version 3', () => {
  test('its wars have no declarer: the record is empty', () => {
    const G = aWorld({ turn: 12, creeds: ['Good', 'Neutral', 'Neutral'], relations: { '0-1': 'enemy' } });
    const old: Partial<GameState> = G;
    delete old.theRealmsThatDeclaredEachWar;
    G.schemaVersion = 2;
    upgradeGameState(G);
    // the version this build writes: version 3's step, and every later one, ran
    expect([G.schemaVersion, G.theRealmsThatDeclaredEachWar]).toEqual([THE_SAVED_GAMES_VERSION_THIS_BUILD_WRITES, {}]);
  });
});
