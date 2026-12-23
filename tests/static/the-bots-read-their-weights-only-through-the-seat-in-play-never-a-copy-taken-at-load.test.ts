// The bots read their weights only through the seat in play, never a copy taken at load (B-17ad1, BOT-L1): each bot
// realm's plan reads the weights its seat plays (src/engine/bots/the-weights-each-bot-realms-seat-plays-read-live-the-
// newest-when-no-seat-is-set.ts). Two ways round it would play the newest weights whatever the seat: a bots file that
// reads the first version's weights itself (THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION, or the first version's
// theWeightsOfThisKindABotOfThisAlignmentReads), and a module-level constant that reads a weight when its module loads
// (`export const BOT_X = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.kind.name`, or `.name` of an alias of a kind): it holds the
// number it read then, for ever. An alias of a whole kind (`const theX = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.kind`) is a
// live view, and a read inside a function or a getter happens when it is called: both are allowed.
// Can't see (none of them is in the code today; the review reads for them): an alias of the whole view (`const W =
// THE_WEIGHTS_OF_THE_SEAT_IN_PLAY; const n = W.war.x`); the view or a reader imported under another name (`as`);
// `Object.values(kind)` or another call handed a kind at load; and a copy taken into a local or a lazy cache inside a
// function and kept beyond the realm's plan.
// And every kind an alignment's overlay may change (THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES, which the seats' check
// and the overlay's schema hold an overlay to) is read with the realm's alignment somewhere, by its name written out: a
// listed kind no read takes would be an overlay that passes and changes nothing (B-31's sweep). The compiler holds the
// other half: the seat's read takes only a listed kind.
// Level 0 (static): the bots files' syntax trees; nothing runs.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { expect, test } from 'vitest';
import { ROOT } from '../../tools/building-the-site/build.ts';
import { THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES } from '../../src/schemas/the-weights-of-a-bot-version-each-kind-of-result-and-the-names-of-its-weights.ts';

const THE_BOTS = 'src/engine/bots';
const THE_SEATS_MODULE = 'the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
const THE_FIRST_VERSIONS_MODULE =
  'the-weights-of-the-bots-first-version-what-a-unit-of-each-kind-of-result-is-worth.ts';
const THE_FIRST_VERSIONS_NAMES = [
  'THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION',
  'theWeightsOfThisKindABotOfThisAlignmentReads',
];
const THE_VIEW = 'THE_WEIGHTS_OF_THE_SEAT_IN_PLAY';
const THE_SEATS_READ = 'theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay';

/** Each bots file but the seat's module and the first version's own, by its name, and its syntax tree. */
const theBotsFiles = fs
  .readdirSync(path.join(ROOT, THE_BOTS))
  .filter((f) => f.endsWith('.ts') && f !== THE_SEATS_MODULE && f !== THE_FIRST_VERSIONS_MODULE)
  .sort()
  .map((f) => ({
    file: f,
    source: ts.createSourceFile(f, fs.readFileSync(path.join(ROOT, THE_BOTS, f), 'utf8'), ts.ScriptTarget.Latest, true),
  }));

const where = (source: ts.SourceFile, node: ts.Node) =>
  `${source.fileName}:${String(source.getLineAndCharacterOfPosition(node.getStart()).line + 1)} ${node.getText()}`;

test('no bots file but the seat module reads the first version of the weights', () => {
  expect(theBotsFiles.length).toBeGreaterThan(10);
  const theReads: string[] = [];
  for (const { source } of theBotsFiles) {
    const visit = (node: ts.Node): void => {
      if (ts.isIdentifier(node) && THE_FIRST_VERSIONS_NAMES.includes(node.text)) theReads.push(where(source, node));
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  expect(theReads).toEqual([]);
});

/** Whether a function's body or a getter's runs only when called (so its reads happen then, not at load). */
const runsWhenCalled = (node: ts.Node) =>
  ts.isFunctionLike(node) && !ts.isCallSignatureDeclaration(node) && !ts.isConstructSignatureDeclaration(node);

test('no module-level constant in a bots file reads a weight when its module loads', () => {
  const theCopies: string[] = [];
  let theAliasesSeen = 0;
  for (const { source } of theBotsFiles) {
    // the aliases of a whole kind this file declares at its top level
    const theAliases = new Set<string>();
    for (const statement of source.statements)
      if (ts.isVariableStatement(statement))
        for (const d of statement.declarationList.declarations)
          if (
            ts.isIdentifier(d.name) &&
            d.initializer &&
            ts.isPropertyAccessExpression(d.initializer) &&
            ts.isIdentifier(d.initializer.expression) &&
            d.initializer.expression.text === THE_VIEW
          )
            theAliases.add(d.name.text);
    theAliasesSeen += theAliases.size;
    const isTheViewOrAnAlias = (e: ts.Expression) =>
      ts.isIdentifier(e) && (e.text === THE_VIEW || theAliases.has(e.text));
    const isAKind = (e: ts.Expression) =>
      (ts.isIdentifier(e) && theAliases.has(e.text)) ||
      (ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.expression) && e.expression.text === THE_VIEW);
    const visit = (node: ts.Node): void => {
      if (runsWhenCalled(node)) return;
      // a name of a kind read (`kind.name`, or the kind spread or taken apart), or the seat's read called
      if (ts.isPropertyAccessExpression(node) && isAKind(node.expression)) theCopies.push(where(source, node));
      else if (ts.isElementAccessExpression(node) && isAKind(node.expression)) theCopies.push(where(source, node));
      else if ((ts.isSpreadAssignment(node) || ts.isSpreadElement(node)) && isTheViewOrAnAlias(node.expression))
        theCopies.push(where(source, node));
      else if (
        ts.isVariableDeclaration(node) &&
        !ts.isIdentifier(node.name) &&
        node.initializer &&
        (isTheViewOrAnAlias(node.initializer) || isAKind(node.initializer))
      )
        theCopies.push(where(source, node));
      else if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === THE_SEATS_READ)
        theCopies.push(where(source, node));
      ts.forEachChild(node, visit);
    };
    for (const statement of source.statements) if (!runsWhenCalled(statement)) visit(statement);
  }
  expect(theAliasesSeen).toBeGreaterThan(30);
  expect(theCopies).toEqual([]);
});

test("every kind an alignment's overlay may change is read with the realm's alignment, by its name written out", () => {
  const theKindsRead = new Set<string>();
  const notWrittenOut: string[] = [];
  for (const { source } of theBotsFiles) {
    const visit = (node: ts.Node): void => {
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === THE_SEATS_READ) {
        const kind = node.arguments[0];
        if (kind && ts.isStringLiteral(kind)) theKindsRead.add(kind.text);
        else notWrittenOut.push(where(source, node));
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  expect(notWrittenOut, 'a read whose kind is not written out').toEqual([]);
  expect([...theKindsRead].sort(), 'the kinds read with the alignment').toEqual(
    [...THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES].sort(),
  );
});
