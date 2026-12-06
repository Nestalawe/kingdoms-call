// The module map in its topic file, docs/architecture/the-layers-of-src-and-the-module-map-generated-from-its-imports.md
// (plan P1-13, Decision 11): which folder of src/ imports which, drawn by dependency-cruiser's Mermaid reporter from
// the code itself (with .dependency-cruiser.mts's options), one box a folder; GitHub draws the block.
// tests/static/the-module-map-in-its-topic-file-is-generated-from-the-imports.test.ts fails when the block differs from
// the code. Rewrite it with:  npx tsx tools/the-maps-of-the-imports/module-map.ts --write
// The tools map (the-tools-map.ts, beside it) runs dependency-cruiser the same way, through dependencyCruiser below.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { packageProgram } from '../starting-a-program/starting-a-program-on-any-computer.ts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
export const MODULE_MAP_FILE = 'docs/architecture/the-layers-of-src-and-the-module-map-generated-from-its-imports.md';
export const REWRITE_COMMAND = 'npx tsx tools/the-maps-of-the-imports/module-map.ts --write';
const START = `<!-- The module map: generated from the imports by ${REWRITE_COMMAND}. Don't edit it by hand. -->`;
const END = '<!-- End of the module map. -->';

// One box a folder: the engine's rules on plain values and its rule registry apart from the rest of the engine, each
// page's code apart.
const FOLDERS =
  '^src/(engine/rules-on-plain-values|engine/rules|engine|views|content|shared|schemas|db|ui/[^/]+|rulebook)/';

/** What dependency-cruiser prints for `args` (the folder to read first, then its options) in the reporter
 *  `outputType`, run in `root` with .dependency-cruiser.mts's options. */
export function dependencyCruiser(args: readonly string[], outputType: 'mermaid' | 'json', root = ROOT): string {
  const depcruise = packageProgram(ROOT, 'dependency-cruiser', 'depcruise', [...args, '--output-type', outputType]);
  return execFileSync(depcruise.file, depcruise.args, {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  }).trim();
}

/** The Mermaid flowchart of src/'s folders and the imports between them, as dependency-cruiser draws it. */
export function moduleMap(root = ROOT): string {
  const args = ['src', '--include-only', '^src/', '--exclude', '\\.d\\.ts$', '--collapse', FOLDERS];
  return dependencyCruiser(args, 'mermaid', root);
}

/** The block between the two markers, as the module map's topic file holds it (the markers and the fence around it). */
export function mapBlock(map: string): string {
  return `${START}\n\n\`\`\`mermaid\n${map}\n\`\`\`\n\n${END}`;
}

/** The text of the module map's topic file from its first marker to its last, or null when it has no such block. */
export function blockIn(doc: string): string | null {
  const start = doc.indexOf(START);
  const end = doc.indexOf(END);
  return start < 0 || end < start ? null : doc.slice(start, end + END.length);
}

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) {
  const file = path.join(ROOT, MODULE_MAP_FILE);
  const doc = fs.readFileSync(file, 'utf8');
  const old = blockIn(doc);
  if (old === null) throw new Error(`${MODULE_MAP_FILE} has no module map block (its first line: ${START})`);
  const now = mapBlock(moduleMap());
  if (process.argv.includes('--write')) {
    fs.writeFileSync(
      file,
      doc.replace(old, () => now),
    );
    console.log(old === now ? 'The module map was up to date.' : `Rewrote the module map in ${MODULE_MAP_FILE}.`);
  } else {
    console.log(now);
  }
}
