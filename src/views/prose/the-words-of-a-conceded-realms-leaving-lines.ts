// ── THE WORDS OF THE LINES OF A CONCEDED REALM'S LEAVING ──
// The views write the words of the facts these lines record (src/engine/turn/the-facts-a-conceded-realms-leaving-lines-
// record.ts): what the world, the realm that conceded and the realms it touched are told as it leaves the world (R-576).
import type {
  AHeroLeftBehindAsTheLineNamesHim,
  TheFactOfAConcededRealmsLeavingLine,
} from '../../engine/turn/the-facts-a-conceded-realms-leaving-lines-record.ts';

/** Each hero with the province he is left in: "Sir Aldric (Fernwick), Dame Orla (Saltmere)". */
const eachWithHisProvince = (heroes: readonly AHeroLeftBehindAsTheLineNamesHim[]): string =>
  heroes.map((h) => `${h.heroName} (${h.provinceName})`).join(', ');

/** The words of a line of a conceded realm's leaving. */
export function theWordsOfAConcededRealmsLeavingLine(fact: TheFactOfAConcededRealmsLeavingLine): string {
  switch (fact.kind) {
    case 'a realm that conceded leaves the world':
      return `\u{1F3F3} ${fact.realmName} has left the world. Its king is gone, and its alliances and wars are over. ${fact.itHeldLand ? 'Its provinces are neutral again, held by any units it left there. ' : ''}Its heroes serve it no longer.`;
    case 'a realm that conceded is told what became of its own': {
      const { theChieftains, theWanderers, provinceNames, theBands, theDeadThatCrumbled, theBeasts } = fact;
      return [
        '\u{1F3F3} Your realm has left the world, and your king with it.',
        provinceNames.length > 0
          ? `Neutral again, each held by any units you left there: ${provinceNames.join(', ')}.`
          : '',
        theChieftains.length > 0
          ? `Now local chieftains, guarding their provinces: ${eachWithHisProvince(theChieftains)}.`
          : '',
        theWanderers.length > 0 ? `Now wandering heroes: ${eachWithHisProvince(theWanderers)}.` : '',
        theBands > 0 ? `Your units outside your land are mercenaries now: ${String(theBands)}.` : '',
        theDeadThatCrumbled > 0
          ? `Your skeletal units outside your land crumbled to dust: ${String(theDeadThatCrumbled)}.`
          : '',
        theBeasts > 0 ? `The beasts your Wild Hunts bound went back to the wild: ${String(theBeasts)}.` : '',
      ]
        .filter((sentence) => sentence !== '')
        .join(' ');
    }
    case 'a captive wanders free as his realm concedes':
      return `\u{1F3F3} ${fact.realmName} has left the world, so nobody will pay a ransom for your captive ${fact.heroName}. He goes free in ${fact.provinceName}, a wandering hero.`;
    case "a captive is freed as his captor's realm concedes":
      return `\u{1F3F3} ${fact.realmName} has left the world, and its captive ${fact.heroName} ${fact.hisRealmHoldsLand ? `goes home to ${fact.provinceName} with no ransom` : `goes free in ${fact.provinceName}, a wandering hero: his own realm holds no land to go home to`}.`;
    case 'a charmed hero serves his own lord again as his charmer concedes':
      return `\u{1F3F3} ${fact.realmName} has left the world, and its Charm on ${fact.heroName} is broken. He serves you again.`;
    case 'the souls an Undead realm held bound are freed as it concedes':
      return `\u{1F54A}\uFE0F ${fact.realmName} has left the world, and the souls it held bound go free: ${fact.heroNames.join(', ')}. Divine Grace may return them as if just fallen: at the start of the next turn.`;
    default: {
      const aKindWithNoWords: never = fact;
      throw new Error(`a conceded realm's leaving has no words for ${JSON.stringify(aKindWithNoWords)}`);
    }
  }
}
