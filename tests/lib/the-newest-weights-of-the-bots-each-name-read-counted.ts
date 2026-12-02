// The newest weights of the bots, each name read counted (B-17ad1): a seat to plant for one realm, to show that a pass
// over that realm reads its seat and a pass over the others never does. The numbers are the newest, so a pass plans
// the same orders on it.
//
//   const theSeats = await import('../../src/engine/bots/the-weights-each-bot-realms-seat-plays-…ts'); // after the engine
//   const { reads, seat } = theNewestWeightsCounted(theSeats);
//   theSeats.whileTheseSeatsArePlayed(new Map([[1, seat]]), () => pass(G, new Set([1])));   // reads.count > 0
//
// Hand it the seat's module the engine uses: on the engine's modules, the one imported after loadTheEngineOnItsModules.
import type { TheWeightsOfABotVersion } from '../../src/schemas/the-weights-of-a-bot-version-each-kind-of-result-and-the-names-of-its-weights.ts';
import type { ABotVersionsWeightsAndTheOverlayOfEachAlignment } from '../../src/engine/bots/the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';

/** The newest weights (the seat module's), each kind behind a counter of the names read in it. */
export function theNewestWeightsCounted(theSeatsModule: {
  readonly THE_NEWEST_WEIGHTS_OF_THE_BOTS: ABotVersionsWeightsAndTheOverlayOfEachAlignment;
}) {
  const theNewest = theSeatsModule.THE_NEWEST_WEIGHTS_OF_THE_BOTS;
  const reads = { count: 0 };
  const weights: TheWeightsOfABotVersion = { ...theNewest.weights };
  for (const kind of Object.keys(weights))
    Object.defineProperty(weights, kind, {
      enumerable: true,
      value: new Proxy(Reflect.get(theNewest.weights, kind), {
        get(target: object, name): unknown {
          reads.count++;
          return Reflect.get(target, name);
        },
      }),
    });
  const seat: ABotVersionsWeightsAndTheOverlayOfEachAlignment = { weights, overlays: theNewest.overlays };
  return { reads, seat };
}
