// A Spy on a hero: his chance to read the hero beside him, and the shares his realm's spying discoveries add where he
// spies (R-167). On plain values so the order form gives the turn's own figure: resolveSpyOrder asks the chance, and
// the discoveries' registry asks whether an effect for spies reaches where he spies; the order form asks both, and the
// shares, from the discoveries its report lists and the province where the hero will spy.
//
// The shares here are those of the registry's two stages a Spy on a hero adds, "orderOutcome: a realm's discoveries
// add to a spy's chance" and "… add to spying on a hero" (src/engine/rules/the-registry-of-discovery-effects.ts, which
// the player portal may not import), each stage's one kind read from its content row. The unit test
// the-order-forms-spy-on-a-hero-counts-his-realms-discoveries-as-the-turn-does holds them to the registry's runners.
import { SAGE_DISCOVERIES_P } from '../../content/kingdoms-call-data.ts';
import {
  DISCOVERY_EFFECTS_THE_REGISTRY_HOLDS,
  type TheEffectOfADiscovery,
} from '../../content/discovery-effects-their-kinds-numbers-and-words.ts';
import { dispFloor } from './a-number-shown-to-a-player-rounded-down.ts';

/** The province a spy spies in or on, as a realm's discoveries that help or hinder him read it (resolveSpyOrder, the
 *  report's odds and the order form: plan P1-19ad, R-167). Each question is asked only by an effect that needs it. */
export interface WhereASpyActsAsARealmsDiscoveriesReadIt {
  /** The province's ground, or none (the report's odds name no province). */
  readonly theGround: string | null | undefined;
  /** Whether the province touches the sea. */
  readonly isItCoastal: () => boolean;
  /** Whether it is the home of the realm whose discoveries these are (until P1-15f3 asking could fix a realm's home;
   *  the save's upgrade does now). */
  readonly isItTheRealmsHome: () => boolean;
}

/** Whether an effect for spies reaches where the spy acts: the ground, the coast and the home its row names, asked in
 *  that order (resolveSpyOrder's scope, moved as it was). */
export function doesASpysDiscoveryReachWhereHeActs(
  e: TheEffectOfADiscovery,
  facts: WhereASpyActsAsARealmsDiscoveriesReadIt,
): boolean {
  return (
    (!e.terrains || (facts.theGround != null && e.terrains.includes(facts.theGround))) &&
    (!e.coastal || facts.isItCoastal()) &&
    (!e.home || facts.isItTheRealmsHome())
  );
}

/** A spy's chance, in percent, to read a hero beside him (resolveSpyOrder): 25% and 10% a Spy level, with the shares his
 *  realm's discoveries add to a spy's chance and to spying on a hero, rounded down as a player is shown it, never under
 *  5% nor over 95%. A Master Spy or the Crystal Orb makes it certain; the caller asks that. */
export function theChanceASpyReadsAHeroBesideHim(
  theSpyLevel: number,
  whatHisRealmsDiscoveriesAddToASpysChance: number,
  whatTheyAddToSpyingOnAHero: number,
): number {
  return Math.max(
    5,
    Math.min(
      95,
      dispFloor(
        (0.25 + 0.1 * theSpyLevel + whatHisRealmsDiscoveriesAddToASpysChance + whatTheyAddToSpyingOnAHero) * 100,
      ),
    ),
  );
}

/** The shares a realm's discoveries add to a Spy on a hero where he spies, from the discoveries as a list names them by
 *  id (the report's `discoveries`): each held effect of the kind of the stage, either slot, where it reaches, added in
 *  the order the realm holds them. */
export function theSharesARealmsDiscoveriesAddToASpyOnAHero(
  theDiscoveries: readonly ({ readonly id?: unknown } | null | undefined)[] | null | undefined,
  facts: WhereASpyActsAsARealmsDiscoveriesReadIt,
): { readonly toASpysChance: number; readonly toSpyingOnAHero: number } {
  const theShareOfTheKind = (kind: string) => {
    let s = 0;
    for (const d of theDiscoveries ?? []) {
      const theRow = d ? SAGE_DISCOVERIES_P.find((r) => r.id === d.id) : undefined;
      if (!theRow) continue;
      for (const e of [theRow.effect, theRow.effect2]) {
        if (e?.kind === kind && doesASpysDiscoveryReachWhereHeActs(e, facts)) s += e.pct ?? 0;
      }
    }
    return s;
  };
  return {
    toASpysChance: theShareOfTheKind(DISCOVERY_EFFECTS_THE_REGISTRY_HOLDS.spying.kind),
    toSpyingOnAHero: theShareOfTheKind(DISCOVERY_EFFECTS_THE_REGISTRY_HOLDS['spying-on-a-hero'].kind),
  };
}
