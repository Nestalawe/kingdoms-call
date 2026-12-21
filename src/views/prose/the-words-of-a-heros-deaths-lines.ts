// ── THE WORDS OF A HERO'S DEATH LINES (plan P1-12d5: P1-12's Decisions of 2026-10-26, Decisions 2 and 6) ──
// The views write the words of each fact a hero's death lines record (src/engine/heroes/the-facts-a-heros-death-lines-
// record.ts), in the same words the engine wrote before (heroes/hero-death-and-leaderless-hosts.ts). fmtRoll is in
// the-words-of-a-roll-a-host-and-a-skill-shown.ts. A kind with no words here is a compile error (the `never` below).
// Since P1-12d11 (P1-12's Decisions of 2026-10-29, Choices 1 and 2): the line of a hero slain outside a battle, in the
// words each caller of reportHeroFall handed in before (the chase, the ambush, the thief, the assassin, a failed Charm,
// a Challenge, a Sniper's Mark, a lair's guardian), and who slew the dead commander, written from its record.
import type {
  TheFactOfAHerosDeathsLine,
  TheSurgeonsReachAFallenHeroTooLate,
  TheOneWhoSlewAHero,
  AHeroIsSlainOutsideABattle,
} from '../../engine/heroes/the-facts-a-heros-death-lines-record.ts';
import { THE_NAME_OF_EACH_VOW } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { AUnitAsDescribeArmyNamesIt } from '../../engine/dice-and-army-names.ts';
import { fmtRoll } from './the-words-of-a-roll-a-host-and-a-skill-shown.ts';
import { theWordsOfTheItemsAHeroGained } from './the-words-of-the-items-a-hero-gained.ts';

/** Who slew the dead commander, in words: the killer's name, or "the Barrow Wight of Highmoor" for a lair's guardian
 *  ("the guardian of Highmoor" when the guardian has no name); null when the death recorded no one. */
function whoSlewHim(by: TheOneWhoSlewAHero | null): string | null {
  if (!by) return null;
  return 'killerName' in by ? by.killerName : `the ${by.guardianName ?? 'guardian'} of ${by.provinceName}`;
}

/** The words of a hero slain outside a battle, one sentence for each way he fell (each caller of reportHeroFall). */
function theWordsOfAHeroSlainOutsideABattle(fact: AHeroIsSlainOutsideABattle): string {
  switch (fact.how) {
    case 'at the end of the chase':
      return `${fact.heroName} has been slain at the end of the chase!`;
    case 'run down in the chase':
      return `${fact.heroName} is run down and slain!`;
    case 'in the ambush he laid':
      return `${fact.heroName} is cut down in the ambush they laid!`;
    case 'in the ambush':
      return `${fact.heroName} is struck down in the ambush!`;
    case "a thief's end":
      return `${fact.heroName} is cut down — a thief's end.`;
    case 'by the cornered thief':
      return `${fact.heroName} is slain by the cornered thief!`;
    case "by an assassin's blade":
      return `🗡 ${String(fact.killerName)}'s blade finds ${fact.heroName} in the dark — the hero is slain!`;
    case 'by the enchanter he turned on':
      return `${fact.heroName} is cut down by the enchanter they turned on.`;
    case 'by his failed Charm':
      return `${fact.heroName} is slain — the failed Charm was their last spell.`;
    case 'in the duel':
      return `${fact.heroName} falls in the duel!`;
    case 'by the shot':
      return `${fact.heroName} is felled by the shot!`;
    case "by a lair's guardian":
      return `💀 ${fact.heroName} has been slain by the ${fact.killerName ?? 'creature'}!`;
    default: {
      const aWayWithNoWords: never = fact.how;
      throw new Error(`a hero slain outside a battle has no words for ${JSON.stringify(aWayWithNoWords)}`);
    }
  }
}

/** How the dead commander fell, as his host's line says it: to whom, when known. */
function howTheyFell(slainBy: TheOneWhoSlewAHero | null): string {
  const by = whoSlewHim(slainBy);
  return by ? `after their commander fell to ${by}` : 'after their fall';
}

/** The summoned units whose binding fails, named: each its name and its type, or its type. */
function theSummonedUnits(units: readonly AUnitAsDescribeArmyNamesIt[]): string {
  return units.map((a) => `${a.unitName || a.type}${a.unitName ? ` (${a.type})` : ''}`).join(', ');
}

/** How many units a spared coward leaves behind: "1 unit", "3 units". */
function theUnits(count: number): string {
  return `${String(count)} unit${count !== 1 ? 's' : ''}`;
}

/** The words of the surgeons' line when they come too late (a hero's death's, and a duel's for his realm alone). */
export function theWordsOfTheSurgeonsComingTooLate(fact: Omit<TheSurgeonsReachAFallenHeroTooLate, 'kind'>): string {
  return `\u{1FA79} Battlefield Surgery: the surgeons reach ${fact.heroName} too late. ${fmtRoll(fact.chance, fact.roll)}`;
}

/** The words of one fact of a hero's death lines. */
export function theWordsOfAHerosDeathsLine(fact: TheFactOfAHerosDeathsLine): string {
  switch (fact.kind) {
    case 'a hero is slain outside a battle':
      return theWordsOfAHeroSlainOutsideABattle(fact);
    case 'the surgeons reach a fallen hero too late':
      return theWordsOfTheSurgeonsComingTooLate(fact);
    case "the binding of a fallen hero's summoned units fails": {
      const one = fact.units.length === 1;
      return `✨ With ${fact.heroName} fallen, the binding fails and ${theSummonedUnits(fact.units)} ${one ? 'dissolves' : 'dissolve'} back into the ${one ? 'realm that' : 'realms that'} spawned ${one ? 'it' : 'them'}.`;
    }
    case "the Wild Hunt's beasts of a hero who fell or fled return to the wild":
      return `\u{1F43E} With ${fact.heroName} ${fact.heFled ? 'fled' : 'fallen'}, the Wild Hunt's binding breaks: ${theSummonedUnits(fact.beasts)} ${fact.beasts.length === 1 ? 'slips' : 'slip'} back into the wild.`;
    case "a fallen hero's armies scatter as mercenaries": {
      const by = whoSlewHim(fact.slainBy);
      return by
        ? `${fact.heroName}'s armies, their commander slain by ${by}, scatter — they wander as mercenaries near ${fact.provinceName || 'their last position'}.`
        : `${fact.heroName}'s armies scatter — they wander as mercenaries near ${fact.provinceName || 'their last position'}.`;
    }
    case "a fallen hero's armies garrison his realm's province":
      return `${fact.heroName}'s armies garrison in ${fact.provinceName} ${howTheyFell(fact.slainBy)}.`;
    case "a fallen hero's armies hold the open sea and claim it for his realm":
      return `${fact.heroName}'s armies hold ${fact.provinceName} ${howTheyFell(fact.slainBy)} — the water is claimed for ${fact.realmName ?? 'the realm'} and they garrison it.`;
    case "a fallen hero's leaderless armies retreat to his realm's ground": {
      const by = whoSlewHim(fact.slainBy);
      return by
        ? `${fact.heroName}'s leaderless armies retreat to ${fact.provinceName}, their commander slain by ${by}.`
        : `${fact.heroName}'s leaderless armies retreat to ${fact.provinceName}.`;
    }
    case "a comrade whose vow forbids him companies does not take up a spared coward's host":
      return `🏳 ${fact.comradeName} is bound by the ${THE_NAME_OF_EACH_VOW[fact.vow]} and may lead no companies: ${fact.heroName}'s host in ${fact.provinceName} does not fall in under them.`;
    case "a spared coward's host falls in under another commander":
      return `🏳 ${fact.heroName} begged for his life and is gone, but his host does not follow him: ${theUnits(fact.unitCount)} hold their ground in ${fact.provinceName} and fall in under ${fact.heirName}.`;
    case "a spared coward's host takes its place in the province's garrison":
      return `🏳 ${fact.heroName} abandons his command in ${fact.provinceName} — with no officer left to lead them, ${theUnits(fact.unitCount)} of his host take their place in the province garrison.`;
    case 'a spared coward slips away and leaves his host leaderless':
      return `🏳 ${fact.heroName} slips away from ${fact.provinceName} with his life, leaving ${theUnits(fact.unitCount)} leaderless on ground the realm does not hold.`;
    case "a hero is struck down at death's door but not slain":
      return `\u{1FA79} ${fact.heroName} is struck down — at death's door, but not slain.`;
    case 'the blow meant for a vanished hero passes through shadow':
      return `🌫 The blow meant for ${fact.heroName} passes through shadow — they vanished, and cannot be touched this season.`;
    case 'Battlefield Surgery saves a fallen hero':
      return `\u{1FA79} Battlefield Surgery: ${fact.heroName} is dragged from the field at death's door — the realm's surgeons pull ${fact.isKing ? 'the king' : 'them'} back with 1 HP. ${fmtRoll(fact.chance, fact.roll)}`;
    case "a hero's companions carry him off the field":
      return `🤝 Fellowship of the Table: ${fact.heroName}'s companions carry him off the field with ${String(fact.hitPoints)} HP${
        fact.itemNames.length && fact.strikerName !== null
          ? ` — ${fact.strikerName} takes his ${fact.itemNames.join(', ')}.`
          : fact.itemNames.length
            ? ` — his ${fact.itemNames.join(', ')} is lost.`
            : '.'
      }`;
    case 'a hero is taken captive':
      return `⛓ Ransom: ${fact.heroName} is struck down but not slain — ${fact.captorName} of ${fact.captorRealmName} takes him captive, to be ransomed${
        fact.itemNames.length ? `, and takes his ${fact.itemNames.join(', ')}` : ''
      }.`;
    case "a captive's leaderless host falls back to his realm's province":
      return `⛓ With ${fact.heroName} taken captive, ${theUnits(fact.unitCount)} of his host fall back, leaderless, to ${fact.provinceName}.`;
    case "a captive's leaderless host scatters as mercenaries":
      return `⛓ With ${fact.heroName} taken captive and none of his realm's land in reach, ${theUnits(fact.unitCount)} of his host scatter as mercenary bands in ${fact.provinceName}.`;
    case "a captive's ransom is paid":
      return `⛓ Ransom: ${fact.realmName} pays ${String(fact.price)}g to ${fact.captorRealmName} for ${fact.heroName}, who is free and stands in ${fact.provinceName}; he gives orders again next turn.`;
    case "a realm cannot pay a captive's ransom":
      return `⛓ Ransom: the treasury is short of the ${String(fact.price)}g ransom for ${fact.heroName}; nothing is paid, and he stays a captive.`;
    case 'a captive is freed when his captor falls':
      return `⛓ Ransom: with his captor fallen, ${fact.heroName} is free, unransomed, and makes his way home to ${fact.provinceName}.`;
    case 'a captive whose realm fell is released':
      return `⛓ Ransom: with his realm fallen, no one will pay for ${fact.heroName}: he is released in ${fact.provinceName}, a wandering hero.`;
    case 'an unransomed captive is released':
      return `⛓ Ransom: no ransom came for ${fact.heroName}; he is released in ${fact.provinceName}, a wandering hero anyone may hire.`;
    case "a fallen commander's host fights on under its senior captain":
      return `⚑ ${fact.heroName} has fallen, but the battle for ${fact.provinceName} is not done — the senior captain takes up the banner and the host fights on.`;
    case "a fallen hero's possessions pass on":
      return `${fact.heroName}'s possessions — ${fact.itemNames.join(', ')} — pass to ${fact.recipientName}.`;
    case "a hero takes a fallen foe's possessions":
      return `🗡 ${fact.recipientName} takes ${fact.heroName}'s possessions from the fallen: ${fact.itemNames.join(', ')}.`;
    case "a hero notes how he carries a fallen foe's possessions":
      return theWordsOfTheItemsAHeroGained(fact.theItemsHeGained);
    case "a fallen hero's possessions are lost with no heir":
      return `${fact.heroName}'s possessions are lost — no heir to receive them.`;
    case 'a fallen Divine monarch will rise again on holy ground':
      return `✨ ${fact.heroName}, monarch of a Divine realm, has fallen — but the divine do not abandon their anointed while the realm keeps holy ground. No heir will be crowned: the crown lies empty only until the turn ends, and ${fact.heroName} will rise again at the start of the next turn, in the nearest consecrated province (which gives up its consecration to restore them), at half health, without armies or items. Should the realm lose all its consecrated ground first, the grace is lost and an heir is crowned. Until then the realm has no king: no diplomacy may be declared and no Reckoning called.`;
    case 'a fallen Divine monarch has no holy ground to return to':
      return `✨ ${fact.heroName}, monarch of a Divine realm, has fallen — and the realm holds no consecrated ground to which the divine could return them. An heir must take the crown.`;
    case "a Divine hero's soul is taken by an Undead realm's hero":
      return `💀 **The soul taken**: ${fact.slayerName} binds the soul of ${fact.heroName}. Neither Divine Grace nor any Resurrect can reach him while the Undead king lives${fact.wasKing ? '; his heir takes the crown' : ''}. When that king falls, the soul goes free.`;
    case 'a Divine hero slain on blighted land is beyond Divine Grace':
      return `🥀 ${fact.heroName} fell on blighted land: Divine Grace cannot reach him there, and he will not return by it.`;
    case 'the souls a fallen Undead king held bound are freed':
      return `🕊️ With ${fact.kingName} fallen, the souls his realm held bound go free: ${fact.heroNames.join(', ')}. Divine Grace may return them as if just fallen: at the start of the turn after next.`;
    case 'a fallen Undead king waits to rise at a barrow':
      return `💀 ${fact.heroName}, king of an Undead realm, has fallen — but no heir is crowned while he waits. If the realm holds a barrow at the start of the next turn, he rises there, at the one nearest where he fell, at half health, without armies or items; if it holds none, an heir takes the crown.`;
    case "an Evil realm's Terror falls where its hero slays a hero":
      return `💀 ${fact.realmName}'s Terror falls on ${fact.provinceName}, where ${fact.slayerName} slew ${fact.heroName} — the armies defending there fight demoralised against ${fact.realmName} and its allies, until the province changes hands.`;
    default: {
      const aKindWithNoWords: never = fact;
      throw new Error(`a hero's death lines have no words for ${JSON.stringify(aKindWithNoWords)}`);
    }
  }
}
