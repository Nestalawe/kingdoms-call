// Whether a realm has conceded (B-17ct: the rule the Reckoning's claim asks, which the bots also read; it was in
// src/engine/bots/intel.ts).

export function botConceded(
  G: {
    readonly players?:
      readonly ((object & { readonly conceded?: boolean | undefined }) | null | undefined)[] | null | undefined;
  },
  pi: number,
): boolean {
  return !!(G.players ?? [])[pi]?.conceded;
}
