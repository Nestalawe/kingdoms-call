// A copy of src/ in the temporary folder, as the tests plant one (tests/lib/source.ts's plantedSrc, loadEngine({src})),
// builds with the repository's TypeScript settings (tsconfig.json), not Vite's defaults: Vite reads the settings that
// change the code it writes from the nearest tsconfig.json above a file, and a copy there has none (B-31's sweep).
// The setting that shows it: the repository's `verbatimModuleSyntax` keeps an import whose name is used only as a type
// (the imported file runs); Vite's defaults drop it (the file never runs).
// - the site's build options (tools/building-the-site/build.ts's siteOptions), on a made-up folder outside the
//   repository, keep such an import;
// - the engine's bundle (tests/lib/engine.ts's buildEngineBundle) starts from the same options as the site's build
//   (build.ts's aBuildOf), read from its text: a test that imports the engine's loader would raise the ratchet's
//   count of them.
// Level 1 (unit): it runs Vite on a made-up folder; no game is played. Static can't: what Vite writes is the question.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build as viteBuild } from 'vite';
import { afterAll, describe, expect, test } from 'vitest';
import { siteOptions } from '../../tools/building-the-site/build.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const ROOT = path.resolve(import.meta.dirname, '../..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-copy-settings-test-'));
afterAll(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

// A file that says it ran, and an import of its value whose name is used only as a type.
const VALUE_FILE = "export const kcProbeValue = 1;\nconsole.log('the probe value file ran');\n";
const PROBE =
  "import { kcProbeValue } from './value.ts';\nexport const kcProbeTakes = (x: typeof kcProbeValue) => x;\n";

describe('a copy outside the repository', () => {
  test(
    'built with the site’s options, keeps an import used only as a type',
    timeLimitForTheWork({ siteBuilds: 1 }),
    async () => {
      const dir = path.join(tmp, 'site');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'value.ts'), VALUE_FILE);
      fs.writeFileSync(path.join(dir, 'probe.ts'), PROBE);
      const site = siteOptions(dir, path.join(tmp, 'no-public'));
      const result = await viteBuild({
        ...site,
        publicDir: false,
        build: {
          ...site.build,
          write: false,
          rolldownOptions: { input: path.join(dir, 'probe.ts'), preserveEntrySignatures: 'strict' },
        },
      });
      const code = (Array.isArray(result) ? result : [result])
        .flatMap((r) => ('output' in r ? r.output : []))
        .flatMap((o) => (o.type === 'chunk' ? [o.code] : []))
        .join('\n');
      expect(code).toContain('kcProbeTakes');
      expect(code).toContain('the probe value file ran');
    },
  );

  test('the engine’s bundle starts from the options the site’s build starts from', () => {
    const text = (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf8');
    const bundle = text('tests/lib/engine.ts').split('export async function buildEngineBundle')[1] ?? '';
    expect(bundle.split('\n}\n')[0]).toContain('...aBuildOf(src),');
    expect(text('tools/building-the-site/build.ts').split('export function siteOptions')[1]).toContain(
      '...aBuildOf(src),',
    );
  });
});
