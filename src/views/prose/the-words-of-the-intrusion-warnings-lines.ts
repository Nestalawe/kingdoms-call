// ── THE WORDS OF THE INTRUSION WARNINGS' LINES ──
// The views write the words of each fact the intrusion warnings' lines record (src/engine/turn/the-facts-the-intrusion-
// warnings-lines-record.ts), in the same words the engine wrote before (turn/intrusion-warnings.ts,
// flushIntrusionNotifications): the phases he was seen in as one season, a run of them ("Spring–Late Summer") or a list,
// and his force's size, or how it shifted and what it was when last seen; what a sighting did not record is left
// out. A kind with no words here is a compile error
// (the `never` below).
import type { TheFactOfAnIntrusionWarningsLine } from '../../engine/turn/the-facts-the-intrusion-warnings-lines-record.ts';
import { THE_WORDS_OF_EACH_BAND_OF_AN_ARMYS_SIZE as THE_WORDS_OF_EACH_BAND } from '../../content/the-sight-rules-numbers-an-armys-size-band-spotting-an-enemy-in-an-owned-province-and-a-spys-success.ts';

/** The phases a hero was seen in, as the warning names them: one season, a run of them, or a list; a phase of no
 *  name left out, and none known: none (the line says nothing of when). */
function thePhasesSeen(fact: TheFactOfAnIntrusionWarningsLine): string | null {
  const { phases, seasonNames } = fact;
  const named = seasonNames.filter((n) => n !== undefined);
  if (!named.length) return null;
  if (named.length < seasonNames.length) return named.join(', ');
  if (phases.length === 1) return named[0] ?? null;
  const contiguous = Number(phases[phases.length - 1]) - Number(phases[0]) === phases.length - 1;
  if (contiguous) return `${String(named[0])}–${String(named[named.length - 1])}`; // en-dash range
  return named.join(', ');
}

/** " during <the phases>", or nothing where no phase is known. */
function during(fact: TheFactOfAnIntrusionWarningsLine): string {
  const seen = thePhasesSeen(fact);
  return seen === null ? '' : ` during ${seen}`;
}

/** His force, as the warning tells it: its one size, or how it shifted; what isn't known left out. */
function theForceSeen(fact: TheFactOfAnIntrusionWarningsLine): string {
  if (!fact.sizesSeen.some((x) => x !== undefined)) return '';
  const theOneSize = fact.sizesSeen[0];
  if (fact.sizesSeen.length === 1)
    return ` They appear to be leading ${theOneSize === undefined ? 'undefined' : THE_WORDS_OF_EACH_BAND[theOneSize]}.`;
  if (fact.lastSize === undefined) return ' Their strength shifted.';
  const lastSeason = fact.seasonNames[fact.seasonNames.length - 1];
  return ` Their strength shifted — most recently${lastSeason === undefined ? '' : ` (${lastSeason})`} leading ${THE_WORDS_OF_EACH_BAND[fact.lastSize]}.`;
}

/** The words of one fact of the intrusion warnings' lines. */
export function theWordsOfAnIntrusionWarningsLine(fact: TheFactOfAnIntrusionWarningsLine): string {
  switch (fact.kind) {
    case "an enemy hero is spotted in a province of the realm's own":
      return `[Intelligence] ${fact.heroName} of ${fact.realmName} was spotted in your province of ${fact.provinceName}${during(fact)}.${theForceSeen(fact)}`;
    case "a hero of another realm shares a province with the realm's forces":
      return `[Intelligence] A hero of ${fact.realmName} (${fact.heroName}) shared ${fact.provinceName} with your forces${during(fact)}.${theForceSeen(fact)}`;
    default: {
      const aKindWithNoWords: never = fact;
      throw new Error(`the intrusion warnings' lines have no words for ${JSON.stringify(aKindWithNoWords)}`);
    }
  }
}
