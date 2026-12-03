// knip (plan P1-13, Decisions 2 and 4; npm run knip): files nothing imports, exports nothing reads, and dependencies
// nothing uses. The site's entries are the pages' own (each template's <script type="module" src>, read by
// tools/the-sites-pages/pages.ts, so there is no second list); the tests', the tools' and the balance scenarios'
// (tests/balance/scenarios/*.ts, loaded by name) are below. An export read only in its own file counts as used: P1-09d's codemod
// exported every top-level name. What knip finds is counted by the ratchet (unusedCode), so it only falls; plan P1-13's
// Decision 13 brings it to zero (P1-23), and then knip exits 0.
import type { KnipConfig } from 'knip';
import { pageEntries, pageNames } from './tools/the-sites-pages/pages.ts';

const pages = pageNames().flatMap((page) => pageEntries(page).modules.map((m) => 'src/' + m));

const config = {
  entry: [
    ...pages,
    // The files once loose in tools/ and those once in tools/balance/, each in its tool's folder since B-17bb; the
    // tools map is the module map's new neighbour.
    'tools/building-the-site/*.ts',
    'tools/the-dev-server/*.ts',
    'tools/checking-the-code/*.ts',
    'tools/the-ratchet/*.ts',
    'tools/the-maps-of-the-imports/*.ts',
    'tools/the-sites-pages/*.ts',
    'tools/the-worlds-makings-stage-list/*.ts',
    'tools/balance/*.ts',
    'tools/the-seeded-games-their-setup-and-their-figures/*.ts',
    'tools/the-league/*.ts',
    'tools/the-tuning-tool/*.ts',
    'tools/github/*.ts',
    'tools/deploy/*.ts',
    'tools/hooks/*.ts',
    'tools/mutants/*.ts',
    'tools/saves/*.ts',
    'tests/tools/*.ts',
    'tests/lib/*.ts',
    'tests/balance/scenarios/*.ts',
  ],
  project: ['src/**/*.ts', 'tools/**/*.ts', 'tests/**/*.{js,ts,mts}', '!tests/quarantine/**'],
  ignore: ['tests/quarantine/**'],
  // The generated database types (src/db/database.types.ts: npx supabase gen types typescript --local; plan P1-17,
  // Decision 5) come with helper types no code uses yet; the file is never edited by hand, so its unused exports and
  // types aren't findings. Any other kind in it still is.
  ignoreIssues: { 'src/db/database.types.ts': ['exports', 'types'] },
  ignoreExportsUsedInFile: true,
} satisfies KnipConfig;

export default config;
