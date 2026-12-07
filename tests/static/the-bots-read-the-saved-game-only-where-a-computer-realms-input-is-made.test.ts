// B-17ck, BOT-V3 made structural (R-043, R-240): a computer realm plans from its input alone, so the bots' code can't
// quietly read past its realm's view.
// - No file of src/engine/bots/ names the saved game's type (`GameState`, or the turn's context `TurnContext`, which
//   holds it) but the files that make or feed a computer realm's input: the input's own file, the kept world's (the
//   turn keeps the world as it loads the save), the plan's entry point, the bots' diplomacy (both make the inputs from
//   the turn's context) and the door the turn sends the computer realms' orders through (it calls the plan).
// - No file of src/engine/bots/ names the input's field for the saved game (`theSavedGameForTheReadsStillToFix`):
//   B-17ck deletes it.
// - Nothing in src/ makes a computer realm's input (theInputAComputerRealmPlansFrom, theInputsOfTheComputerRealms) but
//   the input's own file, the plan's entry point, the bots' diplomacy and the turn's research choice (R-240).
// The finder finds a planted read of each kind, and nothing in a line that only mentions one in a comment or a string.
// Level 0 (static): the files' syntax trees; nothing runs.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { expect, test } from 'vitest';
import { ROOT } from '../../tools/building-the-site/build.ts';

/** The names that are the saved game, or hold it. */
const THE_SAVED_GAMES_NAMES = new Set(['GameState', 'TurnContext', 'theSavedGameForTheReadsStillToFix']);
/** The functions that make a computer realm's input. */
const THE_INPUTS_MAKERS = new Set(['theInputAComputerRealmPlansFrom', 'theInputsOfTheComputerRealms']);

/** The bots' files that make or feed a computer realm's input, which may name the saved game's type (never the field). */
const THE_BOTS_FILES_THAT_MAKE_OR_FEED_THE_INPUT = new Set([
  'the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts',
  'the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts',
  'bot-realms-plan-the-turn-concessions-movement-muster-economy-actions-hygiene-the-reckoning-and-the-duel-forecast.ts',
  'bot-diplomacy-treats-and-wars-by-alignment-the-grudge-and-a-reckoning-claim.ts',
  'the-computer-realms-orders-through-the-player-portals-door.ts',
]);
/** The files of src/ that make a computer realm's input (R-240), each by its path from src/. */
const THE_FILES_THAT_MAKE_THE_INPUT = new Set([
  'engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts',
  'engine/bots/bot-realms-plan-the-turn-concessions-movement-muster-economy-actions-hygiene-the-reckoning-and-the-duel-forecast.ts',
  'engine/bots/bot-diplomacy-treats-and-wars-by-alignment-the-grudge-and-a-reckoning-claim.ts',
  'engine/turn/before-the-first-phase-war-without-warning-research-choices-messages-move-pools-and-default-defend.ts',
]);

/** Each identifier of the text named in `names` (a type, a value, a property or an import), with its line (1-based),
 *  in the order written. Comments and strings are not identifiers, so a mention there is not found. */
function everyUseOf(names: ReadonlySet<string>, file: string, text: string): string[] {
  const found: string[] = [];
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const visit = (node: ts.Node): void => {
    if ((ts.isIdentifier(node) || ts.isPrivateIdentifier(node)) && names.has(node.text))
      found.push(`${node.text} (line ${String(source.getLineAndCharacterOfPosition(node.getStart()).line + 1)})`);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}
/** Each call of one of `names` in the text (`f(…)`, `module.f(…)`), with its line (1-based). */
function everyCallOf(names: ReadonlySet<string>, file: string, text: string): string[] {
  const found: string[] = [];
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      const callee = ts.isPropertyAccessExpression(node.expression) ? node.expression.name : node.expression;
      if (ts.isIdentifier(callee) && names.has(callee.text))
        found.push(`${callee.text} (line ${String(source.getLineAndCharacterOfPosition(node.getStart()).line + 1)})`);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

const SRC = path.join(ROOT, 'src');
const BOTS = path.join(SRC, 'engine/bots');
const THE_BOTS_FILES = fs
  .readdirSync(BOTS)
  .filter((name) => name.endsWith('.ts'))
  .sort();
const EVERY_FILE_OF_SRC = fs
  .readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .filter((name) => name.endsWith('.ts'))
  .map((name) => name.split(path.sep).join('/'))
  .sort();

test('the bots have files to read, and each file named as a maker is there', () => {
  expect(THE_BOTS_FILES).toContain('intel.ts');
  for (const name of THE_BOTS_FILES_THAT_MAKE_OR_FEED_THE_INPUT) expect(THE_BOTS_FILES).toContain(name);
  for (const name of THE_FILES_THAT_MAKE_THE_INPUT) expect(EVERY_FILE_OF_SRC).toContain(name);
});

test.for(THE_BOTS_FILES)('src/engine/bots/%s reads the saved game only where an input is made', (name) => {
  const text = fs.readFileSync(path.join(BOTS, name), 'utf8');
  const names = THE_BOTS_FILES_THAT_MAKE_OR_FEED_THE_INPUT.has(name)
    ? new Set(['theSavedGameForTheReadsStillToFix'])
    : THE_SAVED_GAMES_NAMES;
  expect(everyUseOf(names, name, text)).toEqual([]);
});

test('nothing in src/ makes a computer realm’s input but the plan, the diplomacy and the research choice', () => {
  const makers = EVERY_FILE_OF_SRC.filter(
    (name) => everyCallOf(THE_INPUTS_MAKERS, name, fs.readFileSync(path.join(SRC, name), 'utf8')).length > 0,
  );
  expect(makers.filter((name) => !THE_FILES_THAT_MAKE_THE_INPUT.has(name))).toEqual([]);
});

// The finder finds what it should: the saved game's type in an import, a parameter and a type's index, the field read
// through an input, a maker called alone or through its module; and nothing in a comment, a string or another name.
test('the finder reads a planted read of each kind, and nothing else', () => {
  const planted = `
    import type { GameState } from '../../schemas/saved-game-state.ts';
    function f(G: GameState, tc: TurnContext): GameState['players'][number] { return input.theSavedGameForTheReadsStillToFix; }
    const a = theInputAComputerRealmPlansFrom(G, 0), b = theInputs.theInputsOfTheComputerRealms(G, seats);
    // GameState and theSavedGameForTheReadsStillToFix in a comment; theInputAComputerRealmPlansFrom(G, 0) too
    const notReads = ['GameState', 'theInputAComputerRealmPlansFrom(G)', GameStateLike, aTurnContextOf(x)];`;
  expect(everyUseOf(THE_SAVED_GAMES_NAMES, 'planted.ts', planted)).toEqual([
    'GameState (line 2)',
    'GameState (line 3)',
    'TurnContext (line 3)',
    'GameState (line 3)',
    'theSavedGameForTheReadsStillToFix (line 3)',
  ]);
  expect(everyCallOf(THE_INPUTS_MAKERS, 'planted.ts', planted)).toEqual([
    'theInputAComputerRealmPlansFrom (line 4)',
    'theInputsOfTheComputerRealms (line 4)',
  ]);
});
