// The engine of a planted copy of src/, for a unit test that calls it on code with a fault or a recorder planted in it.
//
//   const engine = await ofAPlantedCopysEngine({ 'engine/…/s09-….ts': (code, file) => … }, async (from) => ({
//     kcRng: (await from<typeof import('../../src/engine/rng.ts')>('engine/rng.ts')).kcRng,
//   }));
//
// Await it at the top of the test file, never in a hook: making the copy and importing it read every file of src/
// twice, which on a busy computer took a hook past its time limit, so the whole file failed; a file's loading has no
// limit. The copy is removed as soon as its modules are in memory, so no hook removes it either.
import path from 'node:path';
import { plantedSrc } from './source.ts';
import { importTheWholeEngineFrom } from './the-whole-engine.ts';

/** What `read` takes from the modules of a copy of src/ with `edits` made (plantedSrc's), the whole engine imported
 *  first. `from` imports one of the copy's files, named from src/. */
export async function ofAPlantedCopysEngine<T>(
  edits: Parameters<typeof plantedSrc>[0],
  read: (from: <M>(file: string) => Promise<M>) => Promise<T>,
): Promise<T> {
  const copy = plantedSrc(edits);
  try {
    await importTheWholeEngineFrom(copy.dir);
    return await read(async <M>(file: string) => (await import(path.join(copy.dir, file))) as M);
  } finally {
    copy.remove();
  }
}
