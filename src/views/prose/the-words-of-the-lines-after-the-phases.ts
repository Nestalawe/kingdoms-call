// ── THE WORDS OF THE LINES AFTER THE PHASES ──
// The views write the words of each fact the lines after the phases record (src/engine/turn/the-facts-the-lines-after-
// the-phases-record.ts), in the same words the engine wrote before (turn/after-the-phases-stand-offs-the-dead-graves-
// couriers-mass-healing-cowards-and-location-names.ts): the companies that crumbled joined with semicolons, a parcel's
// items and the Elven companies joined with commas, a realm with no name "the realm", a province with none "safety", the
// healer's own wounds "them" and "their", and the plurals from the counts ("They crumble" for two or more companies in
// all, R-234), a neutral hero's lesson from its record (a skill's label from SKILL_LABELS, else its slug), and a parcel's
// equip note from its record. A kind with no words here is a compile error (the `never` below).
import type {
  ANeutralHerosLesson,
  SkeletalCompaniesThatCrumbled,
  TheFactOfALineAfterThePhases,
} from '../../engine/turn/the-facts-the-lines-after-the-phases-record.ts';
import { KC_SKILL_LABELS as SKILL_LABELS } from '../../content/kingdoms-call-data.ts';
import { THE_NAME_OF_EACH_VOW } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { theWordsOfTheItemsAHeroGained } from './the-words-of-the-items-a-hero-gained.ts';

/** Skeletal companies that crumbled, as the line tells them: "2 skeletal units under Aldric in Highmoor — …". */
function theCompaniesThatCrumbled(crumbled: SkeletalCompaniesThatCrumbled): string {
  const units = `${String(crumbled.unitCount)} skeletal unit${crumbled.unitCount !== 1 ? 's' : ''}`;
  switch (crumbled.kind) {
    case 'skeletal companies crumble under a hero with no Necromancy':
      return `${units} under ${crumbled.heroName}${crumbled.provinceName !== null ? ` in ${crumbled.provinceName}` : ''} — ${crumbled.heroName} has no Necromancy to hold them together`;
    case 'skeletal companies left to garrison a province crumble':
      return `${units} left to garrison ${crumbled.provinceName} — no one was left to command them`;
    default: {
      const aKindWithNoWords: never = crumbled;
      throw new Error(`the crumbled companies have no words for ${JSON.stringify(aKindWithNoWords)}`);
    }
  }
}

/** A neutral hero's lesson: "📜 Ilsa in Karnholt rides out to Bram in Runedrift to learn — Sage rises to 1.", "… learns
 *  from Bram — …", or "… hones their craft — …". */
function theWordsOfANeutralHerosLesson(lesson: ANeutralHerosLesson): string {
  const labelOfASkill: Readonly<Partial<Record<string, string>>> = SKILL_LABELS; // read by any skill's name
  const hero = `📜 ${lesson.heroName}${lesson.provinceName !== null ? ` in ${lesson.provinceName}` : ''}`;
  const rises = `${labelOfASkill[lesson.skill] ?? lesson.skill} rises to ${String(lesson.level)}.`;
  const { teacher } = lesson;
  if (teacher === null) return `${hero} hones their craft — ${rises}`;
  return teacher.nearby
    ? `${hero} rides out to ${teacher.name}${teacher.provinceName !== null ? ` in ${teacher.provinceName}` : ''} to learn — ${rises}`
    : `${hero} learns from ${teacher.name} — ${rises}`;
}

/** The words of one fact of the lines after the phases. */
export function theWordsOfALineAfterThePhases(fact: TheFactOfALineAfterThePhases): string {
  switch (fact.kind) {
    case 'skeletal companies crumble with no necromancer to hold them':
      return `\u{1F480} The dead will not stand alone. ${fact.crumbled.map(theCompaniesThatCrumbled).join('; ')}. ${fact.crumbled.reduce((n, c) => n + c.unitCount, 0) === 1 ? 'It crumbles' : 'They crumble'} to dust — a skeletal host holds together only while a character of at least Necromancy 1 leads it.`;
    case 'a necromancer senses graves underfoot':
      return `💀 ${fact.heroName} feels the dead of ${fact.provinceName} stirring underfoot — battlefield graves lie in this province, though nothing tells how many or what they hold.`;
    case 'a neutral hero learns a skill':
      return theWordsOfANeutralHerosLesson(fact.lesson);
    case 'a consecration is broken as its province passes from the realm':
      return `✨ The consecration of ${fact.provinceName} is broken — it has passed from ${fact.realmName}'s hands, and the hallowed light departs. The crown may sanctify new ground in its place.`;
    case "a courier's parcel finds no one left to receive it":
      return `📦 A courier bearing ${fact.itemNames.join(', ')}${fact.senderName !== null ? ` from ${fact.senderName}` : ''} finds no one left to receive it — the parcel is lost.`;
    case "a courier's parcel reaches its hero as the season closes":
      return `📦 A courier reaches ${fact.heroName} with ${fact.itemNames.join(', ')}${fact.senderName !== null ? ` from ${fact.senderName}` : ''} — delivered as the season closes, ready to use next turn.`;
    case "a courier's parcel reaches a hero who no longer serves its sender":
      return `📦 The courier sent${fact.senderName !== null ? ` by ${fact.senderName}` : ''} with ${fact.itemNames.join(', ')} finds that ${fact.heroName} no longer serves ${fact.realmName ?? 'the realm'}${fact.theKingWhoHasIt !== null ? `, and has fallen — the parcel goes to ${fact.theKingWhoHasIt}, the king he served` : ` — ${fact.heroName} keeps the parcel`}.`;
    case "a hero a courier's parcel reaches notes how he carries it":
      return theWordsOfTheItemsAHeroGained(fact.theItemsHeGained);
    case 'Elven companies that slipped a battle scatter with no land to return to':
      return `🍃 ${String(fact.unitCount)} Elven unit${fact.unitCount !== 1 ? 's' : ''} broke free of battle and made for home — but ${fact.realmName ?? 'the realm'} holds no land left to return to, and they scatter into the wild, lost.`;
    case 'Elven companies that slipped a battle find their way home':
      return `🍃 ${fact.unitNames.join(', ')} (${String(fact.unitNames.length)} unit${fact.unitNames.length !== 1 ? 's' : ''}) slipped away from battle and have found their way home to ${fact.provinceName}, rejoining the garrison there.`;
    case "a master's Mass Healing mends a friend's wounds":
      return `✨ ${fact.healerName ?? 'An unseen friend'}'s Mass Healing washes over ${fact.healsHimself ? 'them' : fact.healedName} — ${fact.healsHimself ? 'their' : fact.healedName + "'s"} wounds close (+${String(fact.hpGained)} HP → ${String(fact.hp)}/${String(fact.maxHp)}${fact.hp >= fact.maxHp ? ', fully restored' : ''}).`;
    case "a sworn hero's vow tends a friend's wounds":
      return `🕊 ${fact.healerName ?? 'An unseen friend'}'s ${THE_NAME_OF_EACH_VOW[fact.vow]} tends ${fact.healsHimself ? 'them' : fact.healedName} — ${fact.healsHimself ? 'their' : fact.healedName + "'s"} wounds close (+${String(fact.hpGained)} HP → ${String(fact.hp)}/${String(fact.maxHp)}${fact.hp >= fact.maxHp ? ', fully restored' : ''}).`;
    case "a sworn hero's vow lifts the Terror and the plague from his province":
      return `🕊 ${fact.healerName}'s ${THE_NAME_OF_EACH_VOW[fact.vow]} lifts ${[fact.theTerror ? 'the Terror' : '', fact.thePlague ? 'the plague' : ''].filter((w) => w !== '').join(' and ')} from ${fact.provinceName}.`;
    case 'Green healing mends a hero in the wood':
      return `🌿 Green healing: the wood mends ${fact.heroName} (+${String(fact.hpGained)} HP → ${String(fact.hp)}/${String(fact.maxHp)}).`;
    case "a hero's maximum hit points are now earned in battle":
      return `📜 A new reckoning of vigour: ${fact.heroName}'s maximum HP is now earned in battle rather than set by skill — ${String(fact.oldMaxHp)} becomes ${String(fact.newMaxHp)}. Victories over lair guardians and enemy commanders will raise it from here.`;
    case "a hero's maximum hit points fall with a gift of his race set aside":
      return `⚖ ${fact.heroName}'s maximum HP falls by ${String(fact.by)}, to ${String(fact.maxHp)}: ${fact.theGift}, his people's racial ability, is set aside for now.`;
    case 'a coward spared on the field makes his way home':
      return `🏳 ${fact.heroName}, spared on the field, makes their way back to ${fact.provinceName ?? 'safety'}.`;
    default: {
      const aKindWithNoWords: never = fact;
      throw new Error(`the lines after the phases have no words for ${JSON.stringify(aKindWithNoWords)}`);
    }
  }
}
