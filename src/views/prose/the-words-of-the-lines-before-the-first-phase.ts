// ── THE WORDS OF THE LINES BEFORE THE FIRST PHASE ──
// The views write the words of each fact the lines before the first phase record (src/engine/turn/the-facts-the-lines-
// before-the-first-phase-record.ts), in the same words the engine wrote before (turn/before-the-first-phase-war-without-
// warning-research-choices-messages-move-pools-and-default-defend.ts): a realm with no name by its seat ("Realm 2" in a
// war without warning, "Player 2" in a dispatch), a finder with none "a scholar", the leads set aside joined with
// commas, and the plurals from the counts; a line the order merge held as the merge wrote it (a realm with no name "a
// player", the heroes it set aside joined with commas). A kind with no words here is a compile error (the `never`
// below).
import type {
  ALineTheOrderMergeHeld,
  ARealmAsALineBeforeTheFirstPhaseNamesIt,
  TheFactOfALineBeforeTheFirstPhase,
} from '../../engine/turn/the-facts-the-lines-before-the-first-phase-record.ts';
import { theCreedsThatMayNotAlly } from './the-words-of-diplomacy-and-victorys-lines.ts';

/** The heroes a realm sent orders for that are not in its service, as the line names them: "Aldric, Bram, and 2 more
 *  that name no hero in the game", or "1 that names no hero in the game". */
function theHeroesNamedAndTheRestCounted(heroNames: readonly string[], theRest: number): string {
  if (theRest === 0) return heroNames.join(', ');
  const nameOrNames = theRest === 1 ? 'names' : 'name';
  const theRestCounted = heroNames.length
    ? `and ${String(theRest)} more that ${nameOrNames} no hero in the game`
    : `${String(theRest)} that ${nameOrNames} no hero in the game`;
  return [...heroNames, theRestCounted].join(', ');
}

/** The words of a line the order merge held until the turn's log was ready: "🏳 Eastmarch has CONCEDED the game. …",
 *  "⚠ Ignoring stale orders from a player — submitted for Turn 4, not Turn 5.", or "⚠ Set aside from Eastmarch's
 *  orders: …". */
export function theWordsOfALineTheOrderMergeHeld(line: ALineTheOrderMergeHeld): string {
  const realmName = line.realmName ?? 'a player';
  switch (line.kind) {
    case 'a realm concedes the game':
      return `\u{1F3F3} ${line.realmName} has CONCEDED the game. Its heroes lay down their ambitions and will only defend what they hold from now on.`;
    case 'orders stamped for another turn are ignored':
      return `⚠ Ignoring stale orders from ${realmName} — submitted for Turn ${String(line.stampedFor)}, not Turn ${String(line.turn)}.`;
    case "skills sent for a realm's heir beyond his points are set aside":
      return `⚠ Set aside from ${realmName}'s orders: skills for its heir ${line.heirName} that are not his crowned skills plus at most ${String(line.points)} points (no more than 2 in one skill); he keeps his crowned skills.`;
    case "orders sent for heroes not in the realm's service are set aside":
      return `⚠ Set aside from ${realmName}'s orders: what it sent for heroes not in its service (${theHeroesNamedAndTheRestCounted(line.heroNames, line.theRest)}).`;
    case 'orders not in a form the game uses are set aside':
      return `⚠ Set aside from ${realmName}'s orders: orders not in a form the game uses, for heroes ${line.heroKeys.join(', ')}; each Defends in that phase instead.`;
    case 'parts of encounter plans the game does not offer are set aside':
      return `⚠ Set aside from ${realmName}'s orders: parts of encounter plans that are not among what the game offers, for heroes ${line.heroKeys.join(', ')}; each keeps the rest of his plan.`;
    default: {
      const aKindWithNoWords: never = line;
      throw new Error(`a line the order merge held has no words for ${JSON.stringify(aKindWithNoWords)}`);
    }
  }
}

/** A realm's name, else "Realm N" by its seat (a war without warning). */
function theRealmsNameOrItsNumber(realm: ARealmAsALineBeforeTheFirstPhaseNamesIt): string {
  return realm.realmName ?? 'Realm ' + String(realm.seat + 1);
}

/** A realm's name, else "Player N" by its seat (a dispatch). */
function theRealmsNameOrItsPlayer(realm: ARealmAsALineBeforeTheFirstPhaseNamesIt): string {
  return realm.realmName ?? 'Player ' + String(realm.seat + 1);
}

/** The words of one fact of the lines before the first phase. */
export function theWordsOfALineBeforeTheFirstPhase(fact: TheFactOfALineBeforeTheFirstPhase): string {
  switch (fact.kind) {
    case 'a realm pursues one of the leads its scholars found last turn': {
      const lostNames = fact.leadsSetAsideNames.join(', ');
      return `💡 ${fact.alreadyKnownName !== null ? `${fact.realmName} already knows ${fact.alreadyKnownName}, so its scholars pursue` : fact.chosenByTheRealm ? `${fact.realmName} pursues` : `No choice was sent, so ${fact.realmName}'s scholars choose for themselves and pursue`} **${fact.discoveryName}** (${fact.category}), found by ${fact.finderName ?? 'a scholar'} last turn. ${fact.description}${lostNames ? ` The other lead — ${lostNames} — is set aside and forgotten for good.` : ''}`;
    }
    case 'an alliance the creeds forbid ends in peace':
      return `💔 The alliance between ${theRealmsNameOrItsNumber(fact.first)} and ${theRealmsNameOrItsNumber(fact.second)} ends: ${theCreedsThatMayNotAlly()}. The two realms are NEUTRAL once more — neither may march an army across the other's border.`;
    case 'an Evil or Undead realm declares war without warning':
      return `⚔ ${theRealmsNameOrItsNumber(fact.declarer)} declares war on ${theRealmsNameOrItsNumber(fact.foe)} and marches without warning — ${fact.undead ? 'the dead keep no truce' : 'the wicked keep no faith'}. War stands between the two realms from this very season.`;
    case "a realm's diplomacy is set aside before the Safe Start ends":
      return `🕊 Safe Start: no Treat or declaration of war may be made before the orders for Turn ${String(fact.safeStartTurn)}. Your diplomacy this turn was set aside — relations are unchanged.`;
    case "a line the order merge held until the turn's log was ready":
      return theWordsOfALineTheOrderMergeHeld(fact.line);
    case 'a realm the GM removed withdraws and concedes':
      return `\u{1F3F3} ${fact.realmName} has withdrawn from the game and CONCEDES. Its heroes lay down their ambitions and will only defend what they hold from now on.`;
    case 'a dispatch reaches a realm':
      return `📨 Dispatch from ${theRealmsNameOrItsPlayer(fact.sender)}: “${fact.message}”`;
    case 'a realm keeps a copy of the dispatch it sent':
      return `📨 You sent to ${fact.recipients.map(theRealmsNameOrItsPlayer).join(', ')}: “${fact.message}”`;
    case 'the chronicles record the lairs under fitting names':
      return `\u{1F5FA} The chronicles are corrected: ${String(fact.lairs)} lair${fact.lairs !== 1 ? 's are' : ' is'} now recorded under a name befitting what dwells there.`;
    case "the world's guardians are re-measured five hit points frailer":
      return `\u{1F489} The world's guardians are re-measured: ${String(fact.guardians)} lair-keeper${fact.guardians !== 1 ? 's are' : ' is'} 5 hit points frailer than before.`;
    case "a hero's suit of mithril is withdrawn with a gift of his race set aside":
      return `⚖ ${fact.heroName}'s suit of Mithril Armour is withdrawn: ${fact.theGift}, his people's racial ability, is set aside for now.`;
    default: {
      const aKindWithNoWords: never = fact;
      throw new Error(`the lines before the first phase have no words for ${JSON.stringify(aKindWithNoWords)}`);
    }
  }
}
