// 2026-10-13 (item 19): every personal-combat death is resolved before its "slain" line is written, so Battlefield
// Surgery can turn it into "at death's door, but not slain". handleHeroDeath is called only by reportHeroFall (which
// resolves the death, then writes the line), by the pre-battle duel (which does the same in its battle's narrative:
// tests/scenario/battlefield-surgery-lines-sit-inside-the-battle.test.ts plays it), and by its own copy guard; every
// other personal-combat death goes through reportHeroFall; and no "slain" line is written, by any call, earlier in a
// function than its call of handleHeroDeath, whatever form that call takes (a bare call, `const res = …`, a test).
//
// Level 0 (static): the GM portal's code, read by its syntax tree (tests/lib/source.ts), not run; the code anchors of the
// call sites are what is checked, which no turn shows. Until plan P1-14a these were the static checks at the end of
// tests/surgery-lines.test.js.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { expect, test } from 'vitest';
import { SRC, callsTo, compactPage, pageScripts } from '../lib/source.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const GM = 'kingdoms-call-gm-portal.html';

test(
  'handleHeroDeath is called only by reportHeroFall, the pre-battle duel and its own copy guard',
  timeLimitForTheWork({ everyFileReads: 1 }),
  () => {
    const calls = pageScripts(GM)
      .flatMap((f) => callsTo(f, 'handleHeroDeath'))
      .map((c) => c.within)
      .sort();
    expect(calls.join()).toBe('handleHeroDeath,preBattleDuel,reportHeroFall');
  },
);

test(
  'every other personal-combat death (thief, Charm backlash, lair, assassination, duel, shot, ambush, chase) goes through reportHeroFall',
  timeLimitForTheWork({ everyFileReads: 1 }),
  () => {
    expect((compactPage(GM).match(/reportHeroFall\(/g) ?? []).length).toBeGreaterThanOrEqual(13);
  },
);

/** The words that make a line a "slain" line: the death told as done. "not slain" (Battlefield Surgery's line) is not. */
const SLAIN = /(?<!not )\bslain\b|cut down|felled|falls in the duel|struck down/;
/** The calls that write a line: the engine's facts (emit), a battle's narrative (narrate) and the old log. */
const WRITERS = new Set(['emit', 'narrate', 'log']);

/** In `text`, the code of `file`: each call that writes a "slain" line and starts before a call of handleHeroDeath in
 *  the same function (a declaration, an expression or an arrow), as "<function>: <the call>". */
function slainLinesWrittenBeforeTheDeath(file: string, text: string): string[] {
  const tree = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const out: string[] = [];
  const visit = (fn: ts.Node, name: string) => {
    const writes: ts.CallExpression[] = [];
    const deaths: ts.CallExpression[] = [];
    const walk = (n: ts.Node) => {
      if (n !== fn && ts.isFunctionLike(n)) {
        visit(n, ts.isFunctionDeclaration(n) && n.name ? n.name.text : name);
        return;
      }
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) {
        if (n.expression.text === 'handleHeroDeath') deaths.push(n);
        else if (WRITERS.has(n.expression.text) && SLAIN.test(n.getText(tree))) writes.push(n);
      }
      ts.forEachChild(n, walk);
    };
    ts.forEachChild(fn, walk);
    if (deaths.length === 0) return;
    const firstDeath = Math.min(...deaths.map((d) => d.getStart(tree)));
    for (const w of writes)
      if (w.getStart(tree) < firstDeath) out.push(`${name}: ${w.getText(tree).replace(/\s+/g, ' ')}`);
  };
  visit(tree, '(top level)');
  return out;
}

const theFileOf = (fn: string) =>
  pageScripts(GM).find((f) => new RegExp(`export function ${fn}\\(`).test(fs.readFileSync(path.join(SRC, f), 'utf8')));

test('no "slain" line is written before the death is resolved', timeLimitForTheWork({ everyFileReads: 1 }), () => {
  const found = pageScripts(GM).flatMap((f) =>
    slainLinesWrittenBeforeTheDeath(f, fs.readFileSync(path.join(SRC, f), 'utf8')),
  );
  expect(found).toEqual([]);
});

test('the check sees a "slain" line written before `const res = handleHeroDeath(…)`, the form reportHeroFall uses', () => {
  const file = theFileOf('reportHeroFall');
  expect(file, 'the file that declares reportHeroFall').toBeDefined();
  const text = fs.readFileSync(path.join(SRC, file ?? ''), 'utf8');
  const call = '  const res = handleHeroDeath(turnContext, dead, killer, o);';
  expect(text, 'reportHeroFall resolves the death as `const res = …`').toContain(call);
  const planted = text.replace(call, `  emit(turnContext, { type: 'combat', fact: slain, ...place });\n${call}`);
  expect(slainLinesWrittenBeforeTheDeath(file ?? '', planted)).toEqual([
    "reportHeroFall: emit(turnContext, { type: 'combat', fact: slain, ...place })",
  ]);
});
