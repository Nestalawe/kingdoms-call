// ── VERSION 3: THE RECORDS OF THE DIPLOMACY AN OLDER SAVE IS GIVEN (B-09c2, 2026-12-11) ────
// The numbered step of version 3 (THE_NUMBERED_STEPS_OF_THE_UPGRADE, upgrade-a-saved-game-and-check-it.ts). On a save
// below version 3, once, after the upgrade's passes and before the check, each record of the diplomacy version 3
// requires is given to it, one mend a record (THE_MENDS_OF_VERSION_3, in order):
//   1. the turn each alliance began (`theTurnEachAllianceBegan`, R-278's gifts of friendship): each pair the save holds
//      allied counts from the upgrade, so its first turn after it (the save's turn, the next to be played) is its
//      first allied turn.
//   2. the realms that declared each war (`theRealmsThatDeclaredEachWar`, R-279's just war): none, as an older save
//      never kept who declared its wars, so they have no declarer.
// It draws no dice and writes no line, and is safe to repeat: a record the save holds is kept.
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';

/** A save as the step reads it: the turn it is at, its relations, and the records version 3 adds. */
export interface ASaveAsVersion3sStepReadsIt {
  readonly turn?: number | undefined;
  readonly relations?: Readonly<Record<string, string>> | null | undefined;
  theTurnEachAllianceBegan?: Record<string, number> | undefined;
  theRealmsThatDeclaredEachWar?: Record<string, { by: number[]; inTheTurn: number }> | undefined;
}

/** 1. The turn each alliance began: every allied pair without one counts from the save's turn. */
function theTurnEachAllianceBeganGiven(save: ASaveAsVersion3sStepReadsIt): void {
  const theRecord = (save.theTurnEachAllianceBegan ??= {});
  for (const [thePair, theState] of Object.entries(save.relations ?? {}))
    if (theState === THE_STATES_TWO_REALMS_STAND_IN.allied && theRecord[thePair] == null)
      theRecord[thePair] = save.turn ?? 1;
}

/** 2. The realms that declared each war: an empty record, its wars of no declarer. */
function theRealmsThatDeclaredEachWarGiven(save: ASaveAsVersion3sStepReadsIt): void {
  save.theRealmsThatDeclaredEachWar ??= {};
}

/** Version 3's mends, in order: one a record of the diplomacy it adds. */
const THE_MENDS_OF_VERSION_3: readonly ((save: ASaveAsVersion3sStepReadsIt) => void)[] = [
  theTurnEachAllianceBeganGiven,
  theRealmsThatDeclaredEachWarGiven,
];

/** Gives an older save the records of the diplomacy version 3 requires, in place. */
export function theRecordsOfTheDiplomacyAnOlderSaveIsGiven(save: ASaveAsVersion3sStepReadsIt): void {
  for (const mend of THE_MENDS_OF_VERSION_3) mend(save);
}
