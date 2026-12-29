// The code the relation rows have taken names no relation: each
// function (or file's top level) the family's rows have taken holds no string naming a relation between two realms or
// the Treat declaration (`'enemy'`, `'allied'`, `'neutral'`, `'treat'`), whatever the code does with it (compared, a
// `case`, a list, a map's value, a literal type, or in a function nested inside). It asks the relation's one reader
// instead (the player portal's two, the map's popup and the Diplomacy card, content's states and the Treat: the count
// doesn't read the portal, so TAKEN alone holds them). Each row adds what it takes to TAKEN. With them, the ratchet's
// count of the relations the engine names outside src/engine/rules/ (tools/the-ratchet/ratchet.ts's relationChecksInEngine, by its
// helper relationChecksByFunction), so that count only falls: the helper counts each relation planted, and none in
// src/engine/rules/ or a page's code. Its two listed exceptions (a battle's kind and a death's cause, each a
// `'neutral'` of another sense) are each still in its function, and let only one string through.
//
// Level 0 (static): the files' syntax trees; nothing runs.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { ROOT } from '../../tools/building-the-site/build.ts';
import {
  compare,
  readBaseline,
  RELATION_VOCABULARY,
  relationChecksByFunction,
  relationChecksInEngine,
  THE_RELATION_WORDS_THAT_ARE_NOT_A_RELATION,
  theCodeFiles,
} from '../../tools/the-ratchet/ratchet.ts';
import { everyStringIn, TOP } from '../lib/the-strings-a-function-of-the-code-holds.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

/** Each planted case counts over every file of src/ twice: the tree as it is, then with the plant. */
const EACH_COUNTS_THE_TREE_TWICE = timeLimitForTheWork({ everyFileReads: 2 });

const THE_HOME = 'src/engine/realms/relations-and-captures.ts';
const THE_KEY_AND_THE_ENTRY =
  'src/engine/rules-on-plain-values/how-two-realms-stand-the-key-of-the-pair-and-the-state-its-entry-holds.ts';
const FAME = 'src/engine/heroes/fame-and-consecration.ts';
const STRATEGY = 'src/engine/bots/strategy.ts';
const WAR = 'src/engine/bots/war.ts';
const BOT_DIPLOMACY = 'src/engine/bots/bot-diplomacy-treats-and-wars-by-alignment-the-grudge-and-a-reckoning-claim.ts';
const MISSIONS = 'src/engine/bots/missions.ts';
const SPECIALISTS = 'src/engine/bots/specialists.ts';
const SPELLCRAFT = 'src/engine/bots/spellcraft.ts';
const PHASE_ONE = 'src/engine/bots/phase-one.ts';
const DIPLOMACY =
  'src/engine/turn/diplomacy-resolution-and-victory-the-reckoning-elimination-concession-and-the-announcement.ts';
/** Each function (or a file's top level) the relation rows have taken, by its file, from the row that took it: each
 *  row adds what it takes. */
const TAKEN: readonly (readonly [file: string, fn: string, row: string])[] = [
  [THE_KEY_AND_THE_ENTRY, 'theStateThePairsEntryHolds', "B-06aq, a pair's entry: Neutral the content's"],
  [THE_HOME, 'relationBetween', "B-06aq, the reader: the entry's reader and the content's Neutral"],
  [THE_HOME, 'areEnemies', "B-06aq, at war: the content's state"],
  [THE_HOME, 'areAllied', "B-06aq, allied: the content's state"],
  [FAME, 'relOfReport', "B-06aq, the report's copy: the entry's reader"],
  [FAME, 'spotEnemyInOwnedProvince', "B-06aq, an ally: the content's state"],
  ['src/engine/bots/intel.ts', 'botRelationRaw', "B-06aq, the bots' copy: the entry's reader"],
  ['src/engine/titles/reckoning.ts', 'alliedBloc', "B-06aq, the Reckoning's copy: the entry's reader"],
  [
    'src/engine/sight/heroes-in-sight-features-discovered-and-army-size-bands.ts',
    'enemyCharVisibleTo',
    "B-06aq, at war: the content's state",
  ],
  ['src/engine/turn/intrusion-warnings.ts', 'generateIntrusionNotifications', "B-06aq, at war: the content's state"],
  ['src/engine/turn/log-line-helpers.ts', 'telRealmSnapshot', "B-06aq, at war and allied: the content's states"],
  [DIPLOMACY, 'validDecl', "B-06ar, a declaration and the small game's limit: the ladder's row"],
  [
    DIPLOMACY,
    'diplomacyResolutionOverturesPeaceAlliancesWarAndWarFrontWarnings',
    "B-06ar, each step: the ladder's row",
  ],
  [DIPLOMACY, '_tellOffered', "B-06ar, the overture's kind: the ladder's row"],
  [
    'src/engine/turn/before-the-first-phase-war-without-warning-research-choices-messages-move-pools-and-default-defend.ts',
    'warWithoutWarningTitlesHeldSafeStartAndStaleOrderLinesGmRemovalsAndMessages',
    "B-06ar, war without warning: the ladder's war",
  ],
  [
    'src/engine/turn/set-up-the-turns-start-repairs-and-the-merge-of-the-realms-orders.ts',
    'mergeTheRealmsSubmittedOrdersDeclarationsMessagesAndEncounterPlans',
    "B-06ar, a declaration refused at the safe start: the Treat and the ladder's war",
  ],
  [
    'src/engine/turn/after-the-phases-stand-offs-the-dead-graves-couriers-mass-healing-cowards-and-location-names.ts',
    'afterThePhasesStandOffsTheDeadGravesCouriersMassHealingCowardsAndLocationNames',
    "B-06ar, an ally healed: the content's state",
  ],
  [
    'src/engine/rules-on-plain-values/the-first-step-of-a-shortest-route-a-column-may-take.ts',
    'aProvinceIsSafePassageForARealmsColumn',
    "B-06ar, an ally's ground: the content's state",
  ],
  [
    'src/engine/rules-on-plain-values/where-a-column-may-step-the-ground-a-neutral-realms-border-and-ships-over-land.ts',
    'aColumnIsTurnedBackAtANeutralRealmsBorder',
    "B-06ar, a Neutral realm's border: the content's state",
  ],
  [STRATEGY, 'botPassable', "B-06au, an ally's ground: the content's state"],
  [STRATEGY, 'botUnderAttack', "B-06au, a foe's host: the content's state"],
  [STRATEGY, 'botDefenceNeed', "B-06au, a foe's host: the content's state"],
  [STRATEGY, 'botEnemyChars', "B-06au, a foe's hero: the content's state"],
  [STRATEGY, 'botEnemyHostsIn', "B-06au, a foe's host: the content's state"],
  [STRATEGY, 'botInContact', "B-06au, a foe's ground: the content's state"],
  [STRATEGY, 'botAtWar', "B-06au, at war: the content's state"],
  [STRATEGY, 'botMaxEnemyStack', "B-06au, a foe's host: the content's state"],
  [STRATEGY, 'botNavalEnemyCoast', "B-06au, a foe's coast: the content's state"],
  [STRATEGY, 'botHasMetPlayers', "B-06au, a pair's entry not Neutral: the content's state"],
  [STRATEGY, 'botNearbyThreat', "B-06au, a hero not allied: the content's state"],
  [STRATEGY, 'botIsEdge', "B-06au, a foe's ground: the content's state"],
  [STRATEGY, 'openCount', "B-06au, a foe's ground: the content's state"],
  [STRATEGY, 'botUpdateIntel', "B-06au, an ally's intel and a foe's hero: the content's states"],
  [WAR, 'botHeardBattle', 'B-06au; reads no relation since B-17k3'],
  [WAR, 'botWarBook', "B-06au, at war: the content's state"],
  [WAR, 'botWarAssess', "B-06au, allies, wars and Neutral: the content's states"],
  [WAR, 'botPlanAssaults', "B-06au, a foe's host: the content's state"],
  [WAR, 'isPinnedOrNeeded', "B-06au, a foe's ground: the content's state"],
  [
    BOT_DIPLOMACY,
    'botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim',
    "B-06au, the bots' diplomacy: the readers, the Treat and the ladder's war",
  ],
  [MISSIONS, 'botInfiltrateTarget', "B-06av, a foe's land and its depth: the content's state"],
  [MISSIONS, 'botAllyNear', "B-06av, an ally's hero: the content's state"],
  [MISSIONS, 'botRememberedHostAt', "B-06av, a foe's host remembered: the content's state"],
  [MISSIONS, 'botLairCandidates', "B-06av, a lair on ground not allied: the content's state"],
  [MISSIONS, 'botSeaStrike', "B-06av, an ally's waters: the content's state"],
  [MISSIONS, 'consider', "B-06av, a foe's coast: the content's state"],
  [MISSIONS, 'winnable', "B-06av, a foe's ground: the content's state"],
  [MISSIONS, 'passable', "B-06av, an ally's ground and waters: the content's state"],
  [MISSIONS, 'botMasteryPre', "B-06av, a foe's ground and hero: the content's state"],
  [MISSIONS, 'botDuelStance', "B-06av, a foe's hero: the content's state"],
  [SPECIALISTS, 'botRoamOrders', "B-06av, ground not allied: the content's state"],
  [SPECIALISTS, 'botSpyOrders', "B-06av, a hero not allied, an ally's, a foe's: the content's states"],
  [SPECIALISTS, 'hostile', "B-06av, a realm not allied, at war: the content's states"],
  [SPECIALISTS, 'botThiefOrders', "B-06av, a foe's ground: the content's state"],
  [SPECIALISTS, 'botRoleWork', "B-06av, a foe's hero and ground: the content's state"],
  [SPECIALISTS, 'botMageOrders', "B-06av, a foe's host remembered: the content's state"],
  [SPECIALISTS, 'botHomeThreat', "B-06av, a foe's host: the content's state"],
  [SPECIALISTS, 'botScanTargets', "B-06av, a foe's host, an ally's land, a foe's ground: the content's states"],
  [SPECIALISTS, 'botDistantStrike', "B-06av, a foe's ground: the content's state"],
  [SPELLCRAFT, 'enemyRel', "B-06av, at war: the content's state"],
  [SPELLCRAFT, 'botRaidTarget', "B-06av, a foe's ground: the content's state"],
  [SPELLCRAFT, 'botHuntTarget', "B-06av, a foe's hero: the content's state"],
  [SPELLCRAFT, 'botSpyTarget', "B-06av, ground not allied, a foe's: the content's states"],
  ['src/engine/bots/movement.ts', 'runBotMovement', "B-06av, an ally's ground, a foe's: the content's states"],
  [PHASE_ONE, 'botSafeStep', "B-06av, an ally's ground: the content's state"],
  [PHASE_ONE, 'runBotPhaseOne', "B-06av, a foe's ground: the content's state"],
  [PHASE_ONE, 'isEnemyChar', "B-06av, a hero not allied: the content's state"],
  ['src/ui/player/map-symbols.ts', '_ownerLineP', "B-06bu, the map's name for each state: the content's states"],
  [
    'src/ui/player/map-symbols.ts',
    '_renderDiplomacyInto',
    "B-06bu, the Diplomacy card's buttons: the content's states and the Treat",
  ],
  ['src/ui/player/map-symbols.ts', 'relBadge', "B-06bu, the Diplomacy card's badge: the content's states"],
  [
    'src/ui/player/map-symbols.ts',
    'pendingLabel',
    "B-06bu, a declaration pending on the Diplomacy card: the content's states and the Treat",
  ],
];

const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');
const isARelation = (word: string): boolean => RELATION_VOCABULARY.has(word);

test.for(TAKEN)('%s: %s names no relation (%s)', ([file, fn]) => {
  const text = read(file);
  const counts = relationChecksByFunction(file, text);
  expect(fn === TOP || counts.has(fn), `${file} declares ${fn}`).toBe(true);
  expect(counts.get(fn) ?? 0, `${fn}'s names of a relation (the ratchet's helper)`).toBe(0);
  const theExceptions = THE_RELATION_WORDS_THAT_ARE_NOT_A_RELATION.filter(([f, g]) => f === file && g === fn).map(
    ([, , word]) => word,
  );
  expect(everyStringIn(file, text, fn, isARelation), `every string in ${fn} naming a relation`).toEqual(theExceptions);
});

test('the vocabulary holds the three states of a relation and the Treat declaration, and no other word', () => {
  expect([...RELATION_VOCABULARY]).toEqual(['enemy', 'allied', 'neutral', 'treat']);
});

// A listed exception that its function no longer holds would let a new relation through: each is still there, once.
test.for(THE_RELATION_WORDS_THAT_ARE_NOT_A_RELATION)('%s: %s still holds its %s (%s)', ([file, fn, word]) => {
  expect(
    everyStringIn(file, read(file), fn, (w) => w === word),
    `${fn}'s ${word}`,
  ).toEqual([word]);
  expect(relationChecksByFunction(file, read(file)).get(fn) ?? 0, `${fn}'s relations, its exception let through`).toBe(
    0,
  );
});

// The helper finds what it counts: each form of a relation planted in one function of the engine (an arrow given to a
// name counts for that name, as a named function does; one outside every function for the top level), and none of
// what isn't a relation or is a literal type or a property's key; an exception lets one string of its function
// through, and no more.
test("the ratchet's helper counts each relation, a literal type's and a key's aside, and each exception once", () => {
  const planted = `
    type Relation = 'enemy' | 'allied';
    const LABEL = { neutral: 'Neutral', x: 'treat' };
    export function planted(r: string) {
      const a = (r === 'enemy') + ['allied', 'neutral'].length;
      const inner = () => \`treat\`;
      return a + inner() + (r || 'neutral') + 'peace' + 'war' + 'hostile' + 'self';
    }`;
  expect(Object.fromEntries(relationChecksByFunction('src/engine/planted.ts', planted))).toEqual({
    [TOP]: 1,
    planted: 4,
    inner: 1,
  });
  const theBattle =
    'src/engine/battle/the-battle-against-the-defenders/n11-to-n13-the-casualties-the-rout-and-the-end.ts';
  const theStage = 'theCasualtiesTheRoutAndTheEndOfTheBattleAgainstTheDefenders';
  const twice = `export function ${theStage}() { return 'neutral' + 'neutral' + 'enemy'; }`;
  expect(relationChecksByFunction(theBattle, twice).get(theStage), 'one neutral let through, not two').toBe(2);
});

// The count on the tree is the ratchet's baseline; a relation planted in an engine function raises it by one, in the
// bots too, and the ratchet fails on it; one planted in src/engine/rules/ or a page's code isn't counted.
test.for([
  ['src/engine/realms/relations-and-captures.ts', "return 'allied';", 1],
  ['src/engine/bots/war.ts', "return ['enemy', 'treat'];", 2],
  ['src/engine/rules/the-registry-of-alignment-abilities.ts', "return 'enemy';", 0],
  ['src/ui/player/map-symbols.ts', "return 'neutral';", 0],
] as const)('%s: %s raises relationChecksInEngine by %i', EACH_COUNTS_THE_TREE_TWICE, ([file, body, rise]) => {
  const files = theCodeFiles();
  const asTheyAre = { ...readBaseline(), relationChecksInEngine: relationChecksInEngine(files) };
  expect(asTheyAre.relationChecksInEngine, 'relationChecksInEngine on the tree as it is').toBe(
    readBaseline()['relationChecksInEngine'],
  );
  const withThePlant = files.map(([f, text]): [string, string] =>
    f === file ? [f, `${text}\nexport function aPlantedRelation() { ${body} }\n`] : [f, text],
  );
  const planted = { ...asTheyAre, relationChecksInEngine: relationChecksInEngine(withThePlant) };
  expect(planted.relationChecksInEngine, `relationChecksInEngine with ${body} planted in ${file}`).toBe(
    asTheyAre.relationChecksInEngine + rise,
  );
  expect(compare(asTheyAre, planted).rose, 'the ratchet fails on a rise').toHaveLength(rise > 0 ? 1 : 0);
});
