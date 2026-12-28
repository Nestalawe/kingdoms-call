// jsdom's package, loaded as a test file loads: a page test that boots pages (tests/lib/boot.ts's bootJsdom) imports this
// file, so no test's or hook's time holds the package's first load. bootJsdom loads it only when a page is first booted
// (its other callers, the browser specs and the tools among them, may never boot one), and on a busy Windows computer
// that load takes several times what a boot does (a file's first boot took 26 s to 30 s, each later one 5 s to 8 s).
//
//   import '../lib/jsdom-loaded-with-the-file.ts';
import { createRequire } from 'node:module';

createRequire(import.meta.url)('jsdom');
