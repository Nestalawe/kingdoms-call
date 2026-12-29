// The audiences the engine's callers write beside a line's fact, read from their code: for each kind of line whose
// caller gives its audience, each form (tests/lib/the-form-of-the-audience-a-line-is-filed-with.ts) an event written
// out in src/engine/ gives it. tests/static/each-audience-a-caller-writes-beside-its-lines-fact-is-of-a-form-pinned-for-
// its-kind.test.ts holds them to the pinned table.
//
// What it reads: an object that holds a line's fact and its audience together, the audience written out as an object
// (`{ fact: { kind: '…' }, audience: { actor, realms, seen } }`) or by the engine's own
// seenThereInItsProvinceElseByTheWorld, whose form is the one it has in a province. A grant written with a value a
// turn may leave empty (a hero who serves no realm) reads as given; `seen` given on a condition reads both ways.
// What it can't: a line whose fact goes one way and its audience another (handed to a helper: `tell`, notifyTarget,
// logSplit, a fight's narrative), or whose audience another function makes. Those kinds are not in what it gives.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { ROOT } from '../../tools/building-the-site/build.ts';
import { THE_GMS_ALONE } from './the-form-of-the-audience-a-line-is-filed-with.ts';

const THE_ENGINE = path.join(ROOT, 'src/engine');
const SEEN_THERE = 'seenThereInItsProvinceElseByTheWorld';

/** One form a caller writes for a kind, and the first place it is written. */
export interface AFormACallerWrites {
  readonly kind: string;
  readonly form: string;
  readonly where: string;
}

const theProperty = (object: ts.ObjectLiteralExpression, name: string): ts.Expression | undefined => {
  for (const p of object.properties) {
    if (ts.isPropertyAssignment(p) && p.name.getText() === name) return p.initializer;
    if (ts.isShorthandPropertyAssignment(p) && p.name.text === name) return p.name;
  }
  return undefined;
};
const isNothing = (e: ts.Expression) =>
  e.kind === ts.SyntaxKind.NullKeyword || (ts.isIdentifier(e) && e.text === 'undefined');
const holdsNone = (e: ts.Expression) => isNothing(e) || (ts.isArrayLiteralExpression(e) && e.elements.length === 0);

/** Each value `seen` may have, undefined for none; null when the code doesn't say. */
function theSeens(e: ts.Expression | undefined): (string | undefined)[] | null {
  if (!e || isNothing(e)) return [undefined];
  if (ts.isStringLiteralLike(e)) return [e.text];
  if (!ts.isConditionalExpression(e)) return null;
  const [yes, no] = [theSeens(e.whenTrue), theSeens(e.whenFalse)];
  return yes && no ? [...yes, ...no] : null;
}

/** The forms an audience written out as `audience` has, `seen` the grant given beside it; null when it can't be read. */
function theForms(audience: ts.Expression, seen?: ts.Expression): string[] | null {
  if (!ts.isObjectLiteralExpression(audience) || audience.properties.some(ts.isSpreadAssignment)) return null;
  const gives = (name: string, empty: (e: ts.Expression) => boolean) => {
    const value = theProperty(audience, name);
    return value !== undefined && !empty(value);
  };
  const seens = theSeens(seen ?? theProperty(audience, 'seen'));
  return (
    seens?.map(
      (s) =>
        [
          ...(gives('realms', holdsNone) ? ['told'] : []),
          ...(gives('actor', isNothing) ? ['actor'] : []),
          ...(s === undefined ? [] : [`seen:${s}`]),
          ...(gives('except', holdsNone) ? ['except'] : []),
        ].join('+') || THE_GMS_ALONE,
    ) ?? null
  );
}

/** The forms of the audience an event written as `event` gives its line; null when it writes none that can be read. */
function theFormsOfTheEvent(event: ts.ObjectLiteralExpression): string[] | null {
  const audience = theProperty(event, 'audience');
  if (audience) return theForms(audience);
  for (const p of event.properties) {
    if (!ts.isSpreadAssignment(p) || !ts.isCallExpression(p.expression)) continue;
    const [its, seen] = p.expression.arguments;
    if (p.expression.expression.getText() === SEEN_THERE && its && seen) return theForms(its, seen);
  }
  return null;
}

/** Each form the callers in src/engine/ write for each kind of `kinds`, once a kind, in the files' order. */
export function theFormsTheCallersWrite(kinds: ReadonlySet<string>): AFormACallerWrites[] {
  const found = new Map<string, AFormACallerWrites>();
  const files = fs
    .readdirSync(THE_ENGINE, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.ts'))
    .map((f) => f.replaceAll('\\', '/'))
    .sort();
  for (const file of files) {
    const code = fs.readFileSync(path.join(THE_ENGINE, file), 'utf8');
    if (!code.includes('fact')) continue;
    const tree = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true);
    const kindsNamedIn = (node: ts.Node): string[] => {
      const named: string[] = [];
      const visit = (n: ts.Node) => {
        if (ts.isStringLiteralLike(n) && kinds.has(n.text)) named.push(n.text);
        ts.forEachChild(n, visit);
      };
      visit(node);
      return named;
    };
    const visit = (node: ts.Node) => {
      if (ts.isObjectLiteralExpression(node)) {
        const fact = theProperty(node, 'fact');
        const forms = fact && theFormsOfTheEvent(node);
        if (fact && forms) {
          const where = `src/engine/${file}:${String(tree.getLineAndCharacterOfPosition(node.getStart()).line + 1)}`;
          for (const kind of kindsNamedIn(fact))
            for (const form of forms) {
              const key = `${kind}: ${form}`;
              if (!found.has(key)) found.set(key, { kind, form, where });
            }
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(tree);
  }
  return [...found.values()];
}
