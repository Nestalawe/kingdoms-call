// A host of a Good realm or of its ally defending the other's province fights harder (B-09c2 item 11, beside R-277):
// in a battle between heroes, when the defending commander's realm is allied with the province's owner, one of the two
// is Good and the attacker is at war with both, the defenders' position is multiplied by the row's ×1.25, with the
// defender's edge and the battle's other factors (R-258), and a line of the battle says so. Shield of the Realm's ×1.5
// is the owner's own and doesn't stack with it: a Good realm defending its own province fights at ×1.5 alone. Allies
// neither of which is Good, or an owner at peace with the attacker, fight at the defender's edge alone.
// One staged field: realm 0's king attacks a free plain held by realm 2, defended by realm 1's king. The defenders'
// position is read from the strength ladder's force-wide modifiers ('defenders-position'), and the line from the
// battle's facts. What it reads depends on no die (every die is a fixed stream's, kcRng.use).
// Level 1 (unit): combatVsChar called directly, no turn played. Not lower: the factor sits inside the battle's set-up
// stage (h0-to-h2), which reads the realms, the province and both commanders. Not higher: a turn adds nothing the rule
// reads. The battle against a province's defenders (combatVsNPC) is not staged: its defenders are always the province's
// own (its garrison or a neutral guard), never an ally's host, so the factor never arises there.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { KC_SEASONS } from '../../src/content/kingdoms-call-data.ts';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups, isBotRow } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { createTurnContext } from '../../src/engine/turn/context.ts';
import { combatVsChar } from '../../src/engine/battle/battles-between-heroes.ts';
import type { ArmyInABattle } from '../../src/engine/army-tables.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import { addTheFieldsResolveTurnAdds } from '../lib/the-fields-resolve-turn-adds-to-the-turns-context.ts';

// The GM's log echoes each line on the console: quiet while the battles write lines.
const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

interface Character {
  id: number | string;
  player: number | null;
  isKing?: boolean;
  alive: boolean;
  location: number;
  armies: ArmyInABattle[];
  items?: unknown[];
  alignment?: string;
  encounterPlan?: { tactics: string[]; duelStance: string };
  [key: string]: unknown;
}
interface Province {
  id: number;
  terrain: string;
  owner: number | null;
  characters: (number | string)[];
  [key: string]: unknown;
}
interface World {
  relations: Record<string, string>;
  players: { alignment?: string }[];
  characters: Character[];
  world: { provinces: Province[] };
}

// A world of three bot realms, made by the engine from a fixed seed, kept as JSON: each battle stages a fresh copy.
kcRng.seed(1);
const THE_WORLD = JSON.stringify(
  generateNewGame(
    generateBotSetups([], 3, 0).map((b) => ({ ...b, gamePlayerId: 'gp' + String(b.id), name: b.kingdomName })),
    { cols: 10, rows: 6 },
    999,
    { seaPct: 10 },
  ),
);

const men = (n: number, who: string): ArmyInABattle[] =>
  Array.from({ length: n }, (_, k) => ({
    type: 'Men-at-Arms',
    quality: 'Average',
    race: 'Human',
    unitName: `Men-at-Arms of ${who} ${String(k)}`,
  }));

/** The battle staged: realm 0 attacks the field realm 2 holds, defended by the king of `theDefendersRealm` (1, its
 *  ally, or 2, its own); the creeds of realms 1 and 2 as given (realm 0 Neutral); realm 0 at war with both, unless the
 *  owner is at peace with it. Returns the defenders' position and whether the battle tells of the ally's ground. */
function theDefence(o: {
  theDefendersRealm: 1 | 2;
  theDefendersCreed: string;
  theOwnersCreed: string;
  theOwnerAtPeaceWithTheAttacker?: boolean;
  theDefenderAndTheOwnerAllied?: boolean;
}) {
  const G = JSON.parse(THE_WORLD) as World;
  const tc = addTheFieldsResolveTurnAdds(createTurnContext(G, [], 3), { KC_SEASONS, isBotRow });
  tc._currentPhase = 1;
  tc._logCtx.phase = 1;
  G.relations = {
    '0-1': 'enemy',
    '0-2': o.theOwnerAtPeaceWithTheAttacker ? 'neutral' : 'enemy',
    '1-2': (o.theDefenderAndTheOwnerAllied ?? true) ? 'allied' : 'neutral',
  };
  G.players.forEach((realm, i) => {
    realm.alignment = i === 0 ? 'Neutral' : i === 1 ? o.theDefendersCreed : o.theOwnersCreed;
  });
  if (o.theDefendersRealm === 2) {
    const p2 = G.players[2];
    if (p2) p2.alignment = o.theOwnersCreed;
  }
  const atk = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const def = G.characters.find((c) => c.alive && c.player === o.theDefendersRealm && c.isKing);
  const field = G.world.provinces.find((p) => p.terrain === 'plain' && p.owner === null);
  if (!atk || !def || !field)
    throw new Error('the world has no king in realm 0 or the defending realm, or no free plain');
  Object.assign(field, { characters: [], features: [], garrisonArmies: [], npcArmies: 0, owner: 2 });
  for (const c of [atk, def]) {
    const from = G.world.provinces[c.location];
    if (from) from.characters = from.characters.filter((id) => id !== c.id);
    c.location = field.id;
    field.characters.push(c.id);
    c.items = [];
    c.alignment = 'Neutral';
    c.encounterPlan = { tactics: ['ME', 'ME', 'ME', 'ME', 'ME'], duelStance: 'refuse' };
  }
  atk['_attackedFrom'] = atk.location;
  atk.armies = men(3, 'the attack');
  def.armies = men(3, 'the defence');
  const was = kcRng.use(kcRngStream(7));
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
  const positions = narrative.flatMap((l) =>
    l.kind === "the strength ladder's force-wide modifiers"
      ? l.theForceWideModifiers.filter((x) => x.reason === 'defenders-position').map((x) => x.m)
      : [],
  );
  return {
    position: positions[0],
    toldOfTheAllysGround: narrative.some((l) => l.kind === "the defender's host defends its ally's ground"),
    toldOfItsOwnGround: narrative.some((l) => l.kind === "the defender's host defends ground held justly"),
  };
}

test("a Good realm's host defending its ally's province, or its ally's defending the Good realm's, fights at ×1.25 more", () => {
  const theGoodDefends = theDefence({ theDefendersRealm: 1, theDefendersCreed: 'Good', theOwnersCreed: 'Neutral' });
  const theAllyDefends = theDefence({ theDefendersRealm: 1, theDefendersCreed: 'Neutral', theOwnersCreed: 'Good' });
  // the defender's edge ×1.25, then the ally's ground's ×1.25
  expect(theGoodDefends).toEqual({ position: 1.5625, toldOfTheAllysGround: true, toldOfItsOwnGround: false });
  expect(theAllyDefends).toEqual({ position: 1.5625, toldOfTheAllysGround: true, toldOfItsOwnGround: false });
});

test('allies neither Good, realms not allied, or an owner at peace with the attacker: the defender’s edge alone', () => {
  const edgeAlone = { position: 1.25, toldOfTheAllysGround: false, toldOfItsOwnGround: false };
  expect(theDefence({ theDefendersRealm: 1, theDefendersCreed: 'Neutral', theOwnersCreed: 'Divine' })).toEqual(
    edgeAlone,
  );
  expect(
    theDefence({
      theDefendersRealm: 1,
      theDefendersCreed: 'Good',
      theOwnersCreed: 'Neutral',
      theDefenderAndTheOwnerAllied: false,
    }),
  ).toEqual(edgeAlone);
  expect(
    theDefence({
      theDefendersRealm: 1,
      theDefendersCreed: 'Good',
      theOwnersCreed: 'Neutral',
      theOwnerAtPeaceWithTheAttacker: true,
    }),
  ).toEqual(edgeAlone);
});

test("a Good realm defending its own province fights at Shield of the Realm's ×1.5 alone, not the ally's ×1.25 too", () => {
  expect(theDefence({ theDefendersRealm: 2, theDefendersCreed: 'Neutral', theOwnersCreed: 'Good' })).toEqual({
    position: 1.875,
    toldOfTheAllysGround: false,
    toldOfItsOwnGround: true,
  });
});
