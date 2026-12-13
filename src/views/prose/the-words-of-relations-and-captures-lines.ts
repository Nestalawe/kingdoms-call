// ── THE WORDS OF THE LINES OF RELATIONS AND CAPTURES (plan P1-12d17: P1-12's Decisions of 2026-10-30, Decision 2) ──
// The views write the words of the facts the lines of relations and captures record (src/engine/realms/the-facts-
// relations-and-captures-lines-record.ts), in the same words the engine wrote before (realms/relations-and-
// captures.ts): the fallbacks for a conqueror or a realm not named, the units that rose joined, and the plurals from
// the counts.
import type { TheFactOfARelationsAndCapturesLine } from '../../engine/realms/the-facts-relations-and-captures-lines-record.ts';

/** The words of a line of relations and captures (each of its kinds). */
export function theWordsOfARelationsAndCapturesLine(fact: TheFactOfARelationsAndCapturesLine): string {
  switch (fact.kind) {
    case 'a consecration is broken as its province is captured':
      return `✨ The consecration of ${fact.provinceName} is broken — it has passed from ${fact.realmName}'s hands, and the hallowed light departs. The crown may sanctify new ground in its place.`;
    case 'holy ground an Undead realm takes is desecrated for good':
      return `💀 **Desecrated**: the altars of ${fact.provinceName} are defiled by the dead. It can never be made holy again, whoever holds it.`;
    case "a conquering column casts down a province's altars": {
      const rose = fact.unitsThatRose.map((u) => `${u.unitName} (now ${u.quality})`);
      return `✨ ${fact.heroName}'s column casts down the altars of ${fact.provinceName} — the ground is holy no longer. ${rose.length ? `Flushed with the deed, ${rose.join(', ')} gain${rose.length === 1 ? 's' : ''} an experience level.` : fact.theTroopsMayRise ? 'None of the troops is the better for it.' : 'The troops take no pride in the sacrilege.'}`;
    }
    case "a crusade's conquest is consecrated as it is won":
      return `✨ Crusade — ${fact.provinceName} is consecrated as it is won: ${fact.heroName}'s crusade claims it as holy ground at once, at no cost.`;
    case 'a realm is told a province has been captured from it': {
      const n = fact.unitsLed;
      const led = n === null ? '' : n > 0 ? `, leading ${String(n)} unit${n !== 1 ? 's' : ''}` : ', leading no units';
      return `🏴 ${fact.provinceName} has been captured from you by ${fact.conquerorName ?? 'an unknown commander'} (${fact.realmName ?? 'an enemy realm'})${led}.`;
    }
    default: {
      const aKindWithNoWords: never = fact;
      throw new Error(`the lines of relations and captures have no words for ${JSON.stringify(aKindWithNoWords)}`);
    }
  }
}
