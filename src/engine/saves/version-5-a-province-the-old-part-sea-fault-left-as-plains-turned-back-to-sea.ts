// ── VERSION 5: A PROVINCE THE OLD PART SEA FAULT LEFT AS 'plains' TURNED BACK TO SEA (R-217, 2026-12-19) ────
// The numbered step of version 5 (THE_NUMBERED_STEPS_OF_THE_UPGRADE, upgrade-a-saved-game-and-check-it.ts). Before
// #859, a sea parted and then flooded in one turn could end the turn as 'plains': a ground no table knows (the plain's
// key is 'plain'), where no fleet could sail again, and the save kept it. On a save below version 5, once, after the
// upgrade's passes and before the check, each place that holds that ground is given the sea, the ground the fault
// mostly struck (R-217), one mend a place (THE_MENDS_OF_VERSION_5, in order):
//   1. the province's own ground (`terrain`);
//   2. the ground a spell still at work gives back at the turn's end (`_flood.orig`, `_partSea.orig`);
//   3. each realm's memory of a province (`_provMemory`), so its map shows the sea before it sees the province again.
// Nobody is moved and no owner changes (a maintainer's answer of 19 December 2026). It draws no dice and writes no
// line, and is safe to repeat: no build since #859 writes 'plains'.

/** The ground the old fault wrote, which no table knows. */
const THE_GROUND_THE_OLD_FAULT_LEFT = 'plains';
/** The ground it is turned back to. */
const THE_SEA = 'sea';

/** A province as the step reads it. */
interface AProvinceAsVersion5sStepReadsIt {
  terrain: string;
  _flood?: { orig: string } | undefined;
  _partSea?: { orig: string } | undefined;
}

/** A save as the step reads it: its world's provinces, and each realm's memory of the provinces it has seen. */
export interface ASaveAsVersion5sStepReadsIt {
  readonly world: { readonly provinces: readonly AProvinceAsVersion5sStepReadsIt[] };
  readonly players: readonly (
    { readonly _provMemory?: Readonly<Record<string, { terrain: string }>> | undefined } | null | undefined
  )[];
}

/** 1. The province's own ground. */
function everyProvincesOwnGroundTurnedBack(save: ASaveAsVersion5sStepReadsIt): void {
  for (const p of save.world.provinces) if (p.terrain === THE_GROUND_THE_OLD_FAULT_LEFT) p.terrain = THE_SEA;
}

/** 2. The ground a flood or a parted sea gives back at the turn's end. */
function theGroundASpellAtWorkGivesBackTurnedBack(save: ASaveAsVersion5sStepReadsIt): void {
  for (const p of save.world.provinces)
    for (const theSpell of [p._flood, p._partSea])
      if (theSpell?.orig === THE_GROUND_THE_OLD_FAULT_LEFT) theSpell.orig = THE_SEA;
}

/** 3. Each realm's memory of a province. */
function everyRealmsMemoryOfAProvinceTurnedBack(save: ASaveAsVersion5sStepReadsIt): void {
  for (const realm of save.players)
    for (const remembered of Object.values(realm?._provMemory ?? {}))
      if (remembered.terrain === THE_GROUND_THE_OLD_FAULT_LEFT) remembered.terrain = THE_SEA;
}

/** Version 5's mends, in order: one a place that can hold the old fault's ground. */
const THE_MENDS_OF_VERSION_5: readonly ((save: ASaveAsVersion5sStepReadsIt) => void)[] = [
  everyProvincesOwnGroundTurnedBack,
  theGroundASpellAtWorkGivesBackTurnedBack,
  everyRealmsMemoryOfAProvinceTurnedBack,
];

/** Turns every place the old Part Sea fault left as 'plains' back to sea, in place. */
export function everyProvinceTheOldPartSeaFaultLeftAsPlainsTurnedBackToSea(save: ASaveAsVersion5sStepReadsIt): void {
  for (const mend of THE_MENDS_OF_VERSION_5) mend(save);
}
