// The world as a realm's report was built from it, for a test that asks what the realm may see when its bots plan.
// A realm's report is built at the end of a turn, from the provinces its spies saw that turn (`_spiedProvincesThisTurn`)
// and the hero its Clairvoyance watched (`_clairCharThisTurn`). The next turn's start
// (movePoolsPerTurnTrackersEspionageResetsAndTheSaveSweepsBeforeTheBotsPlan) moves the spied provinces to
// `_spiedProvincesLastTurn` and clears the Clairvoyance before the bots plan, so a view read there leaves out the
// provinces, their neighbours and the hero the report showed. R-043: a bot may read what its report showed, no more.

/** What a realm's report showed of its spies' work: the provinces its spies saw and the hero its Clairvoyance watched. */
export interface WhatItsSpiesShowed {
  readonly spiedProvinces: readonly number[];
  readonly watchedByClairvoyance: number | null;
}

/** Each realm's spies' work as its report showed it, in the realms' order, read from the world at a turn's end (the
 *  world the next turn starts from, before it plays). */
export function whatEachRealmsSpiesShowedAtTheTurnsEnd(G: {
  readonly players: readonly object[];
}): WhatItsSpiesShowed[] {
  return G.players.map((p) => {
    const fields = new Map<string, unknown>(Object.entries(p));
    const spied = fields.get('_spiedProvincesThisTurn');
    const watched = fields.get('_clairCharThisTurn');
    return {
      spiedProvinces: Array.isArray(spied) ? spied.filter((id): id is number => typeof id === 'number') : [],
      watchedByClairvoyance: typeof watched === 'number' ? watched : null,
    };
  });
}

/** A copy of the world `G` with realm `realm`'s spies' work set back to what its report showed (`showed`), so a view of
 *  the copy reads the spied provinces and the watched hero its report did; the rest of the world as it stands now. */
export function theWorldWithARealmsSpiesAsItsReportShowed<S extends { players: object[] }>(
  G: S,
  realm: number,
  showed: WhatItsSpiesShowed | undefined,
): S {
  const copy = structuredClone(G);
  const me = copy.players[realm];
  if (me && showed)
    Object.assign(me, {
      _spiedProvincesThisTurn: [...showed.spiedProvinces],
      _clairCharThisTurn: showed.watchedByClairvoyance,
    });
  return copy;
}
