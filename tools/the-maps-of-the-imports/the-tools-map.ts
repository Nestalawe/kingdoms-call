// The tools map in tools/README.md: which folder of tools/ uses which, read from the imports by dependency-cruiser (the
// module map's runner, beside it), one line a folder, so the map can't drift from the code.
// tests/static/the-tools-map-in-the-tools-readme-is-generated-from-the-imports-and-no-two-tools-use-each-other.test.ts
// fails when the block differs from the code, when two folders use each other (directly or through others), or when a
// folder has no README.md or a tool sits loose at the top of tools/. Rewrite the block with:
//   npx tsx tools/the-maps-of-the-imports/the-tools-map.ts --write
import fs from 'node:fs';
import path from 'node:path';
import { dependencyCruiser } from './module-map.ts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
export const TOOLS_README = 'tools/README.md';
export const TOOLS_MAP_REWRITE_COMMAND = 'npx tsx tools/the-maps-of-the-imports/the-tools-map.ts --write';
const START = `<!-- The tools map: generated from the imports by ${TOOLS_MAP_REWRITE_COMMAND}. Don't edit it by hand. -->`;
const END = '<!-- End of the tools map. -->';

/** Each folder of tools/ (a file loose at its top counts as one), and the other folders its files import from, sorted.
 *  Every import counts, a type-only one too: it still ties the two folders together. */
export type TheToolsGraph = Record<string, string[]>;

interface CruisedModule {
  source: string;
  dependencies: { resolved: string }[];
}

/** The folder of tools/ a file is in (a file at the top of tools/: its own name), or null for a file outside tools/. */
const folderOf = (file: string): string | null => {
  const parts = file.split('/');
  return parts[0] === 'tools' && parts.length >= 2 ? (parts[1] ?? null) : null;
};

/** The tools graph of the checkout at `root`, read by dependency-cruiser from tools/'s imports. */
export function theToolsGraph(root = ROOT): TheToolsGraph {
  const args = ['tools', '--include-only', '^tools/', '--exclude', '\\.d\\.ts$'];
  const parsed: unknown = JSON.parse(dependencyCruiser(args, 'json', root));
  const modules =
    typeof parsed === 'object' && parsed !== null && 'modules' in parsed && Array.isArray(parsed.modules)
      ? (parsed.modules as unknown[])
      : [];
  // Every folder of tools/ has its line, one with no TypeScript in it too (tools/merging/).
  const uses = new Map<string, Set<string>>(
    fs
      .readdirSync(path.join(root, 'tools'), { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => [e.name, new Set<string>()]),
  );
  for (const m of modules) {
    if (!isCruisedModule(m)) continue;
    const from = folderOf(m.source);
    if (from === null) continue;
    const used = uses.get(from) ?? new Set<string>();
    uses.set(from, used);
    for (const d of m.dependencies) {
      const to = folderOf(d.resolved);
      if (to !== null && to !== from) used.add(to);
    }
  }
  return Object.fromEntries([...uses.keys()].sort().map((f) => [f, [...(uses.get(f) ?? [])].sort()]));
}

function isCruisedModule(m: unknown): m is CruisedModule {
  return (
    typeof m === 'object' &&
    m !== null &&
    'source' in m &&
    typeof m.source === 'string' &&
    'dependencies' in m &&
    Array.isArray(m.dependencies)
  );
}

/** Each set of folders that use each other, directly or through others (a strongly connected group of two or more),
 *  written as its folders in order with the first again at the end: "balance → claudes-turns → balance". */
export function theFoldersThatUseEachOther(graph: TheToolsGraph): string[] {
  const reaches = (from: string, to: string): boolean => {
    const seen = new Set<string>();
    const next = [...(graph[from] ?? [])];
    for (let f = next.pop(); f !== undefined; f = next.pop()) {
      if (f === to) return true;
      if (seen.has(f)) continue;
      seen.add(f);
      next.push(...(graph[f] ?? []));
    }
    return false;
  };
  const placed = new Set<string>();
  const groups: string[] = [];
  for (const folder of Object.keys(graph).sort()) {
    if (placed.has(folder)) continue;
    const group = Object.keys(graph)
      .sort()
      .filter((other) => other === folder || (reaches(folder, other) && reaches(other, folder)));
    if (group.length < 2) continue;
    for (const f of group) placed.add(f);
    groups.push([...group, folder].join(' → '));
  }
  return groups;
}

/** What breaks "one folder a tool, each with its README": each file loose at the top of tools/ (but tools/README.md
 *  itself), and each folder with no README.md. */
export function theToolsWithoutAFolderOrAReadme(root = ROOT): string[] {
  const dir = path.join(root, 'tools');
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    .flatMap((e) => {
      if (e.isDirectory())
        return fs.existsSync(path.join(dir, e.name, 'README.md')) ? [] : [`tools/${e.name}/ has no README.md`];
      return e.name === 'README.md' ? [] : [`tools/${e.name} is loose at the top of tools/: give it a folder`];
    });
}

/** The folders a README's line names by their links (`[\`name/\`](../name/README.md)`), from `start` to the next blank
 *  line, sorted; null when the README has no such line. */
function theFoldersALineLinks(readme: string, start: string): string[] | null {
  const at = readme.indexOf(start);
  if (at < 0) return null;
  const rest = readme.slice(at + start.length);
  const line = rest.slice(
    0,
    ['\n- ', '\n\n']
      .map((end) => rest.indexOf(end))
      .filter((i) => i >= 0)
      .sort((a, b) => a - b)[0],
  );
  return [...line.matchAll(/\[`([\w-]+)\/`\]\(\.\.\/([\w-]+)\/README\.md\)/g)]
    .filter((m) => m[1] === m[2])
    .map((m) => m[1] ?? '')
    .sort();
}

/** Each folder whose README's "It uses:" or "Used by:" line names other tools than the graph gives it: what a folder
 *  uses, and the folders that use it. */
export function theReadmesThatDifferFromTheMap(graph: TheToolsGraph, root = ROOT): string[] {
  return Object.keys(graph).flatMap((folder) => {
    const file = path.join(root, 'tools', folder, 'README.md');
    if (!fs.existsSync(file)) return [];
    const readme = fs.readFileSync(file, 'utf8');
    const uses = graph[folder] ?? [];
    const usedBy = Object.keys(graph)
      .filter((other) => (graph[other] ?? []).includes(folder))
      .sort();
    const problems: string[] = [];
    const said = theFoldersALineLinks(readme, '- It uses:');
    if (said?.join() !== uses.join())
      problems.push(
        `tools/${folder}/README.md's "It uses:" names ${said?.join(', ') ?? 'no line'}: the map, ${uses.join(', ') || 'none'}`,
      );
    const saidBy = theFoldersALineLinks(readme, '- Used by:');
    if (saidBy?.join() !== usedBy.join())
      problems.push(
        `tools/${folder}/README.md's "Used by:" names ${saidBy?.join(', ') ?? 'no line'}: the map, ${usedBy.join(', ') || 'none'}`,
      );
    return problems;
  });
}

/** The block between the two markers, as tools/README.md holds it: one line a folder, the folders it uses. */
export function theToolsMapBlock(graph: TheToolsGraph): string {
  const lines = Object.entries(graph).map(([folder, used]) =>
    used.length === 0
      ? `- \`${folder}/\` uses no other tool.`
      : `- \`${folder}/\` uses ${used.map((u) => `\`${u}/\``).join(', ')}.`,
  );
  return `${START}\n\n${lines.join('\n')}\n\n${END}`;
}

/** The text of tools/README.md from its first marker to its last, or null when it has no such block. */
export function theToolsMapBlockIn(doc: string): string | null {
  const start = doc.indexOf(START);
  const end = doc.indexOf(END);
  return start < 0 || end < start ? null : doc.slice(start, end + END.length);
}

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) {
  const file = path.join(ROOT, TOOLS_README);
  const doc = fs.readFileSync(file, 'utf8');
  const old = theToolsMapBlockIn(doc);
  if (old === null) throw new Error(`${TOOLS_README} has no tools map block (its first line: ${START})`);
  const now = theToolsMapBlock(theToolsGraph());
  if (process.argv.includes('--write')) {
    fs.writeFileSync(
      file,
      doc.replace(old, () => now),
    );
    console.log(old === now ? 'The tools map was up to date.' : `Rewrote the tools map in ${TOOLS_README}.`);
  } else {
    console.log(now);
  }
}
