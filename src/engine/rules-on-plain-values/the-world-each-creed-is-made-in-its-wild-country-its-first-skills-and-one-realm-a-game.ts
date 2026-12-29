// The world each creed is made in: its wild country, its first skills and one realm a game. Each reads its abilities'
// rows, the sites' table or the ladder (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts), not the
// registry's runner: world creation asks them once, at no stage of a turn, and the player portal shares the last
// (src/shared/: the join form), and this folder may import only src/content. Their registry entries have no stage (the
// registry's unit test lists them).
import {
  ALIGNMENT_ABILITIES,
  THE_LADDER_OF_THE_ALIGNMENTS,
  THE_SITES_OF_THE_WORLD,
  type AlignmentAbilitySlug,
} from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { KC_SKILLS } from '../../content/kingdoms-call-data.ts';

/** The rows of the list of the alignment (an alignment no row holds, or none, holds none). */
const theAbilitiesOfTheListOf = <S extends AlignmentAbilitySlug>(theList: readonly S[], theAlignment: unknown): S[] =>
  theList.filter((slug) => ALIGNMENT_ABILITIES[slug].alignment === theAlignment);

/** Whether a realm of the alignment in the game lets world creation place the ritual stones (with none, no die is
 *  drawn for them). */
export const doTheRitualStonesStandWithARealmOf = (theAlignment: unknown): boolean =>
  THE_SITES_OF_THE_WORLD['the-ritual-stones'].theAlignmentThatMustBeInTheGame === theAlignment;

/** Whether a realm of the alignment in the game lets world creation (or a running world's upgrade) place the barrows
 *  (with none, no die is drawn for them: R-332). */
export const doTheBarrowsLieWithARealmOf = (theAlignment: unknown): boolean =>
  THE_SITES_OF_THE_WORLD['the-barrows'].theAlignmentThatMustBeInTheGame === theAlignment;

/** Whether a site is one with no guardian, never cleared and never searched: a ritual site or a barrow (R-333). */
export const isASiteWithNoGuardian = (
  f:
    | { readonly ritualSite?: boolean | null | undefined; readonly barrow?: boolean | null | undefined }
    | null
    | undefined,
): boolean => !!f && (!!f.ritualSite || !!f.barrow);

/** The barrows a realm holds: its provinces among `provinces` that hold one (R-335: each raises its necromancers a
 *  level). A gap in the list, or among a province's features, is passed over. */
export function theBarrowsARealmHolds(
  provinces:
    | readonly (
        | {
            readonly owner?: number | null | undefined;
            readonly features?:
              readonly ({ readonly barrow?: boolean | null | undefined } | null | undefined)[] | null | undefined;
          }
        | null
        | undefined
      )[]
    | null
    | undefined,
  realm: number | null | undefined,
): number {
  if (realm == null) return 0;
  return (provinces ?? []).filter((p) => p?.owner === realm && (p.features ?? []).some((f) => !!f?.barrow)).length;
}

/** Whether a capital of the alignment opens beside a primal forest or jungle with ritual stones. */
export const doesACapitalOfTheAlignmentOpenBesideTheRitualStones = (theAlignment: unknown): boolean =>
  theAbilitiesOfTheListOf(['a-pagan-capital-opens-beside-the-ritual-stones'], theAlignment).length > 0;

/** Whether a capital of the alignment opens beside Creatures (and has them within two provinces), where the map allows. */
export const doesACapitalOfTheAlignmentOpenBesideCreatures = (theAlignment: unknown): boolean =>
  theAbilitiesOfTheListOf(['a-druidic-capital-opens-beside-creatures'], theAlignment).length > 0;

/** Whether a capital of the alignment opens beside Monsters (and has them within two provinces), where the map allows. */
export const doesACapitalOfTheAlignmentOpenBesideMonsters = (theAlignment: unknown): boolean =>
  theAbilitiesOfTheListOf(['an-evil-capital-opens-beside-monsters'], theAlignment).length > 0;

/** The land terrains world creation deals a home of the alignment from, in the order the die reads them, or none (a
 *  realm whose home is dealt from every land terrain). */
export function theTerrainsAHomeOfTheAlignmentIsDealtFrom(
  theAlignment: unknown,
): readonly ('plain' | 'forest' | 'mountain' | 'desert' | 'jungle')[] | undefined {
  const [slug] = theAbilitiesOfTheListOf(['a-druidic-home-is-forest-or-jungle'], theAlignment);
  return slug === undefined ? undefined : ALIGNMENT_ABILITIES[slug].theTerrainsItsHomeIsDealtFrom;
}

/** A skill a king starts with, a level more: its key and the levels. */
export interface ASkillAKingStartsWith {
  readonly theSkill: (typeof KC_SKILLS)[number];
  readonly theLevelsMore: number;
}

/** The skill a king of the alignment, or an heir crowned later, starts with a level more, or none (a realm of no
 *  creed, or of one that gives none). */
export function theSkillAKingOfTheAlignmentStartsWith(theAlignment: unknown): ASkillAKingStartsWith | undefined {
  const [slug] = theAbilitiesOfTheListOf(
    [
      'a-divine-king-starts-with-white-magic',
      'a-druidic-king-starts-with-druid',
      'an-evil-king-starts-with-druid',
      'a-pagan-king-starts-with-explorer',
      'an-undead-king-starts-with-necromancy',
    ],
    theAlignment,
  );
  if (slug === undefined) return undefined;
  const row = ALIGNMENT_ABILITIES[slug];
  return { theSkill: row.theSkillItGives, theLevelsMore: row.theNumbers.theLevelsMore.value };
}

/** How many skeletal companies a king of the alignment starts with (R-523: an Undead king's 2), or none. */
export function theSkeletalCompaniesAKingOfTheAlignmentStartsWith(theAlignment: unknown): number {
  const [slug] = theAbilitiesOfTheListOf(['an-undead-king-starts-with-a-skeletal-company'], theAlignment);
  return slug === undefined ? 0 : ALIGNMENT_ABILITIES[slug].theNumbers.theCompanies.value;
}

/** Whether those skeletal companies are his only ones, the two of his realm's own race left out (R-523: an Undead
 *  king's are). */
export function doTheSkeletalCompaniesAKingOfTheAlignmentStartsWithReplaceHisOwn(theAlignment: unknown): boolean {
  const [slug] = theAbilitiesOfTheListOf(['an-undead-king-starts-with-a-skeletal-company'], theAlignment);
  return slug !== undefined && ALIGNMENT_ABILITIES[slug].theyReplaceTheCompaniesOfHisRealmsOwnRace;
}

/** The skill a wandering hero of the alignment is dealt if his deal didn't give it him, or none. */
export function theSkillAWandererOfTheAlignmentIsSureOf(theAlignment: unknown): string | undefined {
  const [slug] = theAbilitiesOfTheListOf(['a-druidic-wanderer-knows-the-druids-craft'], theAlignment);
  return slug === undefined ? undefined : ALIGNMENT_ABILITIES[slug].theSkillItGives;
}

/** The wandering heroes' deck of alignments: each rung's cards, in the ladder's order (the deal draws by it). */
export const theWanderingHeroesDeckOfAlignments = (): string[] =>
  THE_LADDER_OF_THE_ALIGNMENTS.theRungs.flatMap((rung) =>
    Array<string>(rung.theWanderersCardsInTheDeck.value).fill(rung.alignment),
  );

/** The alignments only one realm a game may hold, in their rows' order (Divine, then Undead). */
export const theAlignmentsOnlyOneRealmAGameMayHold = (): string[] =>
  (['one-divine-realm-a-game', 'one-undead-realm-a-game'] as const).map((slug) => ALIGNMENT_ABILITIES[slug].alignment);
