// BOT-V3 made structural (R-043, R-240): a computer realm plans from its input alone, so the bots' code can't
// quietly read past its realm's view.
// - No file of src/engine/bots/ names the saved game's type (`GameState`, or the turn's context `TurnContext`, which
//   holds it) but the files that make or feed a computer realm's input: the input's own file, the kept world's (the
//   turn keeps the world as it loads the save), the plan's entry point, the bots' diplomacy (both make the inputs from
//   the turn's context) and the door the turn sends the computer realms' orders through (it calls the plan).
// - No file of src/engine/bots/ names the input's field for the saved game (`theSavedGameForTheReadsStillToFix`):
//   the field is gone, and stays gone.
// - No other file of src/engine/bots/ imports anything from the turn's context module, or anything from the saved
//   game's schema but the records of one thing a realm holds or sees (a company, a hero, an item, a province, its note
//   of a rival hero): the shapes the view's copies of them take, never the saved game whole. So an alias or a type
//   worked out from one can't bring the saved game in.
// - The bots' diplomacy takes the turn's context to make the inputs, yet names its world (`G`) only where it must: in
//   making the inputs, in the Safe Start check (it runs before any input is made), in destructuring the context, and in
//   the grudge recorder (a turn step that writes onto the bots' records the wars human realms declared on them, no
//   decision of theirs). Its declaration loop reads each realm's input alone.
// - What the bots keep as the turn begins (the relations then, what the Loremaster's board listed) is kept by the
//   game's key in the kept world's file, which the turn feeds; the passes read it through their input's key.
// - Nothing in src/ makes a computer realm's input (theInputAComputerRealmPlansFrom, theInputsOfTheComputerRealms) but
//   the input's own file, the plan's entry point, the bots' diplomacy and the turn's research choice (R-240); nor does
//   any other file name a maker at all (an import under another name, a type worked out from one).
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
/** The saved game's schema and the turn's context module, as a file of src/engine/bots/ imports them. */
const THE_SAVED_GAMES_SCHEMA = '../../schemas/saved-game-state.ts';
const THE_TURNS_CONTEXT_MODULE = '../turn/context.ts';
/** The records of the saved game's schema a bots' file may import: each of one thing a realm holds or sees. */
const THE_RECORDS_A_BOTS_FILE_MAY_IMPORT = new Set(['Army', 'BotIntelHero', 'Character', 'Item', 'Province']);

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

/** Each import from the saved game's schema or the turn's context module that a bots' file outside the makers may not
 *  make: every name from the context module, and from the schema every name but the records it may import (each by
 *  the name it is imported by, whatever it is renamed to), a namespace or a default import whole; with its line. */
function everyRefusedImportOf(file: string, text: string): string[] {
  const found: string[] = [];
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const lineOf = (node: ts.Node) => String(source.getLineAndCharacterOfPosition(node.getStart()).line + 1);
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
    const from = statement.moduleSpecifier.text;
    if (from !== THE_SAVED_GAMES_SCHEMA && from !== THE_TURNS_CONTEXT_MODULE) continue;
    const clause = statement.importClause;
    if (!clause) continue;
    if (clause.name) found.push(`the default of ${from} (line ${lineOf(clause)})`);
    const bindings = clause.namedBindings;
    if (bindings && ts.isNamespaceImport(bindings)) found.push(`all of ${from} (line ${lineOf(bindings)})`);
    if (bindings && ts.isNamedImports(bindings))
      for (const element of bindings.elements) {
        const imported = (element.propertyName ?? element.name).text;
        if (from === THE_TURNS_CONTEXT_MODULE || !THE_RECORDS_A_BOTS_FILE_MAY_IMPORT.has(imported))
          found.push(`${imported} from ${from} (line ${lineOf(element)})`);
      }
  }
  return found;
}

/** The bots' diplomacy, and the places in it that may name the turn's world `G`: the calls that make the inputs and
 *  check Safe Start, the destructuring of the context, and the grudge recorder. */
const THE_BOTS_DIPLOMACY = 'bot-diplomacy-treats-and-wars-by-alignment-the-grudge-and-a-reckoning-claim.ts';
const THE_CALLS_THAT_MAY_NAME_THE_WORLD = new Set(['theInputsOfTheComputerRealms', 'safeStartLocked']);
const THE_FUNCTIONS_THAT_MAY_NAME_THE_WORLD = new Set(['theBotsRememberEachHumanRealmsWarOnThemOnceTheyHaveDeclared']);
/** Each `G` the text names outside the places the bots' diplomacy may name it, with its line. */
function everyUseOfTheWorldOutsideItsPlaces(file: string, text: string): string[] {
  const found: string[] = [];
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const allowed = (node: ts.Node): boolean =>
    ts.findAncestor(
      node.parent,
      (n) =>
        (ts.isCallExpression(n) &&
          ts.isIdentifier(n.expression) &&
          THE_CALLS_THAT_MAY_NAME_THE_WORLD.has(n.expression.text)) ||
        (ts.isVariableDeclaration(n) && ts.isObjectBindingPattern(n.name)) ||
        (ts.isFunctionDeclaration(n) && !!n.name && THE_FUNCTIONS_THAT_MAY_NAME_THE_WORLD.has(n.name.text)),
    ) !== undefined;
  const visit = (node: ts.Node): void => {
    if (ts.isIdentifier(node) && node.text === 'G' && !allowed(node))
      found.push(`G (line ${String(source.getLineAndCharacterOfPosition(node.getStart()).line + 1)})`);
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
  const refused = THE_BOTS_FILES_THAT_MAKE_OR_FEED_THE_INPUT.has(name) ? [] : everyRefusedImportOf(name, text);
  expect(refused).toEqual([]);
});

test('the bots’ diplomacy names the turn’s world only to make the inputs, check Safe Start and record the grudges', () => {
  const text = fs.readFileSync(path.join(BOTS, THE_BOTS_DIPLOMACY), 'utf8');
  expect(everyUseOfTheWorldOutsideItsPlaces(THE_BOTS_DIPLOMACY, text)).toEqual([]);
  // and finds one planted in its declaration loop, a read of a rival's record off the world
  const planted = text.replace(
    'const asItsCardShowsIt = view.realms[rival];',
    'const asItsCardShowsIt = view.realms[rival] ?? G.players[rival];',
  );
  expect(planted).not.toBe(text);
  expect(everyUseOfTheWorldOutsideItsPlaces(THE_BOTS_DIPLOMACY, planted)).toHaveLength(1);
});

/** The files of src/ whose text writes a maker's name: the others can't name one, so their trees aren't made. (An escape
 *  can write a name too, so a file with one is read in full.) */
const THE_FILES_THAT_WRITE_A_MAKER = EVERY_FILE_OF_SRC.filter((name) => {
  const text = fs.readFileSync(path.join(SRC, name), 'utf8');
  return text.includes('\\u') || [...THE_INPUTS_MAKERS].some((maker) => text.includes(maker));
});

test('nothing in src/ makes a computer realm’s input but the plan, the diplomacy and the research choice', () => {
  // each of the files that make it writes a maker's name, so the narrowing finds them
  expect(THE_FILES_THAT_WRITE_A_MAKER).toEqual(expect.arrayContaining([...THE_FILES_THAT_MAKE_THE_INPUT]));
  const makers = THE_FILES_THAT_WRITE_A_MAKER.filter(
    (name) => everyCallOf(THE_INPUTS_MAKERS, name, fs.readFileSync(path.join(SRC, name), 'utf8')).length > 0,
  );
  expect(makers.filter((name) => !THE_FILES_THAT_MAKE_THE_INPUT.has(name))).toEqual([]);
  // nor names a maker at all elsewhere: an import under another name, or a type worked out from one
  const naming = THE_FILES_THAT_WRITE_A_MAKER.filter(
    (name) =>
      !THE_FILES_THAT_MAKE_THE_INPUT.has(name) &&
      everyUseOf(THE_INPUTS_MAKERS, name, fs.readFileSync(path.join(SRC, name), 'utf8')).length > 0,
  );
  expect(naming).toEqual([]);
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
  // a maker imported under another name and a type worked out from it; the saved game's schema and the turn's context
  const aliased = `
    import { theInputAComputerRealmPlansFrom as plantedMaker } from './the-input.ts';
    const make = (w: Parameters<typeof plantedMaker>[0]) => plantedMaker(w, 0);
    import type { Character, Province as AProvince, GameState as TheWorld } from '../../schemas/saved-game-state.ts';
    import type { TurnContext as Context } from '../turn/context.ts';
    import * as Everything from '../../schemas/saved-game-state.ts';`;
  expect(everyUseOf(THE_INPUTS_MAKERS, 'aliased.ts', aliased)).toEqual(['theInputAComputerRealmPlansFrom (line 2)']);
  expect(everyCallOf(THE_INPUTS_MAKERS, 'aliased.ts', aliased)).toEqual([]);
  expect(everyRefusedImportOf('aliased.ts', aliased)).toEqual([
    'GameState from ../../schemas/saved-game-state.ts (line 4)',
    'TurnContext from ../turn/context.ts (line 5)',
    'all of ../../schemas/saved-game-state.ts (line 6)',
  ]);
});
