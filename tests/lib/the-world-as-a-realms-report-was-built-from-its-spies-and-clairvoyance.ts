// The world as a realm's report was built from it, for a test that asks what the realm may see when its bots plan.
// A realm's report is built at the end of a turn, from the provinces its spies saw that turn (`_spiedProvincesThisTurn`)
// and the hero its Clairvoyance watched (`_clairCharThisTurn`). The next turn's start
// (movePoolsPerTurnTrackersEspionageResetsAndTheSaveSweepsBeforeTheBotsPlan) moves the spied provinces to
// `_spiedProvincesLastTurn` and clears the Clairvoyance before the bots plan, so a view read there leaves out the
// provinces, their neighbours and the hero the report showed. R-043: a bot may read what its report showed, no more.
// One route: the world each turn starts from is read before the turn plays (`beforeTheTurnPlays`), and the world a view
// is read from is rebuilt from that reading (`theWorldAsItsReportShowed`), which refuses a turn it has no reading for.

/** What a realm's report showed of its spies' work: the provinces its spies saw and the hero its Clairvoyance watched. */
interface WhatItsSpiesShowed {
  readonly spiedProvinces: readonly number[];
  readonly watchedByClairvoyance: number | null;
}

/** Each realm's spies' work as its report showed it, in the realms' order, read from the world at a turn's end. */
function whatEachRealmsSpiesShowed(G: { readonly players: readonly object[] }): WhatItsSpiesShowed[] {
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

/** Each realm's world as its report was built, through a game: `beforeTheTurnPlays` with the world each turn starts
 *  from (last turn's end, before the turn plays), then `theWorldAsItsReportShowed` with the world as it stands when
 *  the bots plan: a copy with that realm's spies' work set back to what its report showed, the rest as it stands now. */
export function theWorldsAsEachRealmsReportWasBuilt() {
  let reading: { turn: number; byRealm: WhatItsSpiesShowed[] } | null = null;
  return {
    beforeTheTurnPlays(G: { readonly turn: number; readonly players: readonly object[] }): void {
      reading = { turn: G.turn, byRealm: whatEachRealmsSpiesShowed(G) };
    },
    theWorldAsItsReportShowed<S extends { turn: number; players: object[] }>(G: S, realm: number): S {
      if (reading?.turn !== G.turn)
        throw new Error(`no reading of turn ${String(G.turn)}: call beforeTheTurnPlays with the world it starts from`);
      const showed = reading.byRealm[realm];
      const copy = structuredClone(G);
      const me = copy.players[realm];
      if (me && showed)
        Object.assign(me, {
          _spiedProvincesThisTurn: [...showed.spiedProvinces],
          _clairCharThisTurn: showed.watchedByClairvoyance,
        });
      return copy;
    },
  };
}
