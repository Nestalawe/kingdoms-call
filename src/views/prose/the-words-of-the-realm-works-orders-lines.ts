// ── THE WORDS OF THE REALM WORKS ORDERS' LINES ──
// The views write the words of each fact the realm works orders' lines record (src/engine/orders/the-facts-the-realm-
// works-orders-lines-record.ts), in the same words the engine wrote before (orders/realm-works-orders-the-wild-and-
// grand-design.ts): a realm's tag after its hero's name (realmTag, turn/log-line-helpers.ts)
// and where a Wild Calling tore its beasts from (_wcHeard) are written as the engine wrote them there. A kind with no
// words here is a compile error (the `never` below).
import type {
  TheFactOfTheRealmWorksOrdersLine,
  WhereAWildCallingToreBeastsFrom,
} from '../../engine/orders/the-facts-the-realm-works-orders-lines-record.ts';
import {
  ALIGNMENT_ABILITIES,
  THE_ALIGNMENT_ORDERS,
  THE_NAME_OF_EACH_VOW,
} from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { KC_SKILL_LABELS } from '../../content/kingdoms-call-data.ts';
import { aHerosPriceThenHisWage } from '../../engine/rules-on-plain-values/a-wage-after-each-cut-and-ceiling-a-realms-discoveries-make.ts';
import { theWordsInATableFor } from './the-words-of-the-order-dispatchs-lines.ts';

/** A skill's name as the lines write it (its label, else its key). */
const theNameOfASkill = (skill: string): string => theWordsInATableFor(KC_SKILL_LABELS, skill) ?? skill;
/** Lend the King's Arm's name, as the books write it. */
const LEND = THE_ALIGNMENT_ORDERS['lend-the-kings-arm'];
const BLIGHT = THE_ALIGNMENT_ORDERS['blight-the-land'];
const HIDDEN_PATHS = THE_ALIGNMENT_ORDERS['hidden-paths'];
const CALL_THE_MIST = THE_ALIGNMENT_ORDERS['call-the-mist'];
const GROW = THE_ALIGNMENT_ORDERS['grow-the-wild'];
const PACT = THE_ALIGNMENT_ORDERS['trade-pact'];
/** Proclaim Crusade's and End Crusade's names, as the books write them. */
const PROCLAIM = THE_ALIGNMENT_ORDERS['proclaim-crusade'];
const END_CRUSADE = THE_ALIGNMENT_ORDERS['end-crusade'];
/** Embargo's name and numbers, as the books write them. */
const EMBARGO = THE_ALIGNMENT_ORDERS.embargo;
/** What an Embargo does to the realm named, as its lines write it. */
function whatAnEmbargoDoes(until: number): string {
  const n = EMBARGO.theNumbers;
  return `until the Early Winter of turn ${String(until)}, it collects ${String(n.theShareOfTheTax.value)}% less of its province tax, and its Creature and Monster companies cost ×${String(n.theFactorOnABeastsPrice.value)} to recruit`;
}

/** Consecrated ground's rules as a consecration's line writes them: its tax, from its row. */
function consecratedGroundsRulesInTheConsecrationsLine(): string {
  const theTax = ALIGNMENT_ABILITIES['consecrated-ground-tax'].theNumbers.theShareMoreTax.value;
  return `+${String(theTax)}% tax (Tithes)`;
}

/** A realm's tag after its hero's name, as realmTag wrote it: " (Westmarch)", or nothing for no realm (the Cast Spell
 *  order's prose writes it too). */
export function theRealmsTag(realmName: string | null): string {
  return realmName !== null ? ` (${realmName})` : '';
}

/** Where a Wild Calling tore beasts from, as the line names it. */
function whereAWildCallingToreBeastsFrom(from: WhereAWildCallingToreBeastsFrom): string {
  switch (from.kind) {
    case 'the garrison of a province':
      return `the garrison of ${from.provinceName}`;
    case "a hero's host":
      return from.heroName;
  }
}

/** The words of one fact of the realm works orders' lines. */
export function theWordsOfTheRealmWorksOrdersLine(fact: TheFactOfTheRealmWorksOrdersLine): string {
  switch (fact.kind) {
    case 'the gods answer a consecration only from a Divine crown':
      return `${fact.heroName} kneels and prays, but the gods answer only ${THE_ALIGNMENT_ORDERS.consecrate.alignment} crowns — Consecration is not for this realm.`;
    case 'only a province of the realm can be consecrated':
      return `${fact.heroName}: only a province of your own realm can be consecrated — take and hold this land first.`;
    case 'the capital is where holy ground begins':
      return `${fact.heroName}: ${fact.provinceName} is your capital, where holy ground begins — consecrate a province beside it.`;
    case 'desecrated land is never made holy again':
      return `${fact.heroName}: ${fact.provinceName} was desecrated by an Undead realm, and it can never be made holy again.`;
    case 'blighted land is never made holy':
      return `${fact.heroName}: ${fact.provinceName} is blighted, and blighted land can never be made holy.`;
    case 'the province is already consecrated':
      return `${fact.provinceName} is already consecrated — the ground is holy and needs no second blessing.`;
    case 'holy ground grows only beside the capital or holy ground':
      return `${fact.heroName}: ${fact.provinceName} borders neither your capital nor your consecrated ground — holy ground grows one province at a time, beside your capital while you hold it, or beside ground already consecrated.`;
    case 'consecration flows from the White arts':
      return `${fact.heroName}: consecration flows from the White arts — a hero must count White Magic ${String(fact.theLeast)} or more to sanctify ground.`;
    case 'the treasury cannot pay for a consecration':
      return `${fact.heroName}: the treasury cannot pay the ${String(fact.cost)}g a consecration costs.`;
    case 'a hero consecrates a province':
      return `✨ ${fact.heroName} consecrates ${fact.provinceName} for ${String(fact.cost)}g! Holy ground: ${consecratedGroundsRulesInTheConsecrationsLine()}, and your fallen can be restored only here — they rise in the nearest consecrated province, which then gives up its consecration. If it is captured the consecration breaks at once and the conquerors are emboldened. (${String(fact.consecrated)} consecrated; holy ground may now grow beside it too.)`;
    case "the king has already given a king's order of this kind this turn":
      return `${fact.heroName}: the king has already given a ${fact.orderName} order this turn — a king gives each kind of his orders only once a turn.`;
    case 'only a Neutral crown keeps brokers':
      return `${fact.heroName}: only a Neutral crown keeps the web of factors and go-betweens that Brokering requires.`;
    case "only the king commands the realm's brokers":
      return `${fact.heroName}: only the KING commands the realm's brokers.`;
    case 'the brokers find no such hero within reach':
      return `${fact.heroName}'s brokers find no such hero within reach of the realm's agents.`;
    case 'a king cannot afford a brokered hero':
      return `${fact.heroName} cannot afford ${fact.wantedName} — needs ${String(fact.wage)}g/turn.`;
    case "a wandering hero accepts the realm's terms by courier": {
      const _bActs = `They may act from ${fact.seasonName ?? 'next turn'} onwards, from where they stand.`;
      return `🤝 Brokered: ${fact.heroName} (${fact.race}, ${fact.alignment}) in ${fact.provinceName} accepts ${fact.realmName}'s terms by courier — ${aHerosPriceThenHisWage(fact.wage, fact.wageATurn)}. ${_bActs}`;
    }
    case 'the brokers reach only provinces the realm has seen':
      return `${fact.heroName}: your brokers can only reach provinces the realm has seen.`;
    case 'the treasury cannot pay for brokered word':
      return `${fact.heroName}: brokered intelligence costs 2g — the treasury cannot cover it.`;
    case 'the brokers buy word from a province':
      return `🤝 ${fact.heroName}'s brokers buy word from ${fact.provinceName} (2g).`;
    case 'a Broker order names no target':
      return `${fact.heroName}: Broker requires a target — a hero to hire or a province to buy word from.`;
    case 'the orders that called beasts are no more': {
      const _gone = fact.itWasCallFromThePit ? 'Call from the Pit' : 'Awaken the Wild';
      return `${fact.heroName}: ${_gone} is no more — Creatures and Monsters now come only by recruiting them where they live.`;
    }
    case 'Call to Arms is no more':
      return `${fact.heroName}: Call to Arms is no more.`;
    case 'Harvest the Field is no more':
      return `${fact.heroName}: Harvest the Field is no more: raise the dead with Skeletal Armies.`;
    case 'only an Evil realm spreads dread':
      return `${fact.heroName}: only the heroes of an ${THE_ALIGNMENT_ORDERS['spread-dread'].alignment} realm spread dread.`;
    case 'dread is spread only beyond the realm':
      return `${fact.heroName}: ${fact.provinceName} is your own realm's ground — dread is spread only in a province your realm doesn't hold.`;
    case 'a hero spreads dread anew where Terror grips':
      if (!fact.theTerrorIsHisRealms)
        return `💀 Spread Dread — ${fact.heroName} spreads dread anew through ${fact.provinceName}: no stack is added, and the ${fact.stacks === 1 ? '1 stack' : `${String(fact.stacks)} stacks`} of another realm's Terror there ${fact.stacks === 1 ? 'is' : 'are'} renewed.`;
      return `💀 Spread Dread — ${fact.heroName} spreads dread anew through ${fact.provinceName}: no stack is added, and the ${fact.stacks === 1 ? '1 stack of Terror there lasts' : `${String(fact.stacks)} stacks of Terror there last`} three turns from this turn.`;
    case 'a hero spreads dread':
      return `💀 Spread Dread — ${fact.heroName} spreads dread through ${fact.provinceName}: a stack of ${fact.realmName}'s Terror falls on it, and its defenders fight demoralised against ${fact.realmName} and its allies, for three turns or until the province changes hands.`;
    case 'a hero whose realm keeps no vows cannot swear one':
      return `${fact.heroName}: only the heroes of a ${THE_ALIGNMENT_ORDERS['swear-a-vow'].alignment} realm swear vows.`;
    case 'a Swear a Vow order names no vow':
      return `${fact.heroName}: ${THE_ALIGNMENT_ORDERS['swear-a-vow'].name} must name one of the five vows.`;
    case 'a hero who has sworn a vow swears no other':
      return `${fact.heroName} has already sworn the ${THE_NAME_OF_EACH_VOW[fact.vow]} — a hero swears one vow, and keeps it until they die.`;
    case 'a hero who leads companies cannot swear a vow whose bond forbids them':
      return `${fact.heroName} cannot swear the ${THE_NAME_OF_EACH_VOW[fact.vow]} while leading companies: its bond forbids leading any. Hand them over or garrison them first.`;
    case 'a vow is sworn only in a province of the realm':
      return `${fact.heroName}: a vow is sworn only in a province of your own realm — ${fact.provinceName} is not yours.`;
    case 'another living hero of the realm holds the vow':
      return `${fact.heroName} cannot swear the ${THE_NAME_OF_EACH_VOW[fact.vow]}: ${fact.holderName} holds it — each vow is held by one hero of the realm at a time.`;
    case 'a hero swears a vow':
      return `⚜ ${THE_ALIGNMENT_ORDERS['swear-a-vow'].name} — ${fact.heroName} swears the ${THE_NAME_OF_EACH_VOW[fact.vow]} in ${fact.provinceName}, and will keep it until they die.`;
    case "only a Good crown lends the king's arm":
      return `${fact.heroName}: only the king of a ${LEND.alignment} realm may give ${LEND.name}.`;
    case 'only an Evil crown strikes by night':
      return `${fact.heroName}: only the king of an ${THE_ALIGNMENT_ORDERS['night-attack'].alignment} realm strikes by night.`;
    case 'only the king leads a Night Attack':
      return `${fact.heroName}: only the king leads a ${THE_ALIGNMENT_ORDERS['night-attack'].name}.`;
    case 'a Night Attack falls only on a neighbouring province':
      return `${fact.heroName}: a ${THE_ALIGNMENT_ORDERS['night-attack'].name} falls only on a province next to the one he stands in.`;
    case 'the king strikes by night':
      return `🌙 ${THE_ALIGNMENT_ORDERS['night-attack'].name} — ${fact.heroName} leads his host into ${fact.provinceName} under cover of darkness: no volley greets it and no host on watch rides out to meet it.`;
    case 'only an Undead crown binds the bones':
      return `${fact.heroName}: only the king of an ${THE_ALIGNMENT_ORDERS['bind-the-bones'].alignment} realm binds the bones.`;
    case 'only the king binds the bones':
      return `${fact.heroName}: only the king may give ${THE_ALIGNMENT_ORDERS['bind-the-bones'].name}.`;
    case 'no skeletal company with the king can rise':
      return `${fact.heroName}: no skeletal company with him can rise a tier, so ${THE_ALIGNMENT_ORDERS['bind-the-bones'].name} is not given (nothing is paid).`;
    case 'the treasury cannot pay to bind the bones':
      return `${fact.heroName}: the treasury cannot pay ${String(fact.cost)}g for even one company, so ${THE_ALIGNMENT_ORDERS['bind-the-bones'].name} is not given.`;
    case 'the king binds the bones':
      return `💀 ${THE_ALIGNMENT_ORDERS['bind-the-bones'].name} — ${fact.heroName} binds the dead in ${fact.provinceName} for ${String(fact.cost)}g: ${fact.theRisen.map((x) => `${x.unitName} rise to ${x.quality}`).join(', ')}.`;
    case 'only an Undead realm blights the land':
      return `${fact.heroName}: only the heroes of an ${BLIGHT.alignment} realm blight the land.`;
    case 'only land of the realm can be blighted':
      return `${fact.heroName}: ${fact.provinceName} is not your realm's — you may blight only land your realm holds.`;
    case 'a capital is never blighted':
      return `${fact.heroName}: ${fact.provinceName} is a capital, and a capital is never blighted.`;
    case 'the sea is never blighted':
      return `${fact.heroName}: ${fact.provinceName} is open sea, and the sea is never blighted.`;
    case 'the province is blighted already':
      return `${fact.heroName}: ${fact.provinceName} is blighted already.`;
    case 'the treasury cannot pay to blight the land':
      return `${fact.heroName}: the treasury cannot pay ${String(fact.cost)}g to blight the land.`;
    case 'a hero blights the land':
      return `💀 ${BLIGHT.name} — ${fact.heroName} blights ${fact.provinceName} for ${String(fact.cost)}g: for good, it pays ${String(BLIGHT.theNumbers.theTaxOfBlightedLand.value)} tax to whoever holds it, raises no living companies, and can never be made holy.`;
    case 'only a Pagan crown calls the mist':
      return `${fact.heroName}: only the king of a ${CALL_THE_MIST.alignment} realm calls the mist.`;
    case 'only the king calls the mist':
      return `${fact.heroName}: only the king may give ${CALL_THE_MIST.name}.`;
    case 'the king calls the mist':
      return `\u{1F32B} ${CALL_THE_MIST.name} — ${fact.heroName} calls the mist: until the turn's end, every host and garrison at and beside the ritual sites sacred to your realm's gods is hidden from realms not your allies, and their Defend does not ride out there.`;
    case 'only a Druidic crown walks the hidden paths':
      return `${fact.heroName}: only the king of a ${HIDDEN_PATHS.alignment} realm walks the hidden paths.`;
    case 'only the king walks the hidden paths':
      return `${fact.heroName}: only the king may give ${HIDDEN_PATHS.name}.`;
    case 'the king takes the hidden paths':
      return `🌿 ${HIDDEN_PATHS.name} — ${fact.heroName} takes the hidden paths: until the next turn's orders, his host is hidden in forest and jungle from the sight of a realm's border and from its watch-fires.`;
    case 'only a Druidic realm grows the wild':
      return `${fact.heroName}: only the heroes of a ${GROW.alignment} realm grow the wild.`;
    case 'the wild grows forest or jungle':
      return `${fact.heroName}: ${GROW.name} names the ground to grow, forest or jungle, and this order names neither.`;
    case 'only land of the realm grows wild':
      return `${fact.heroName}: ${fact.provinceName} is not your realm's — the wild grows only on land your realm holds.`;
    case 'only plains or desert grow wild':
      return `${fact.heroName}: ${fact.provinceName} is not plains or desert, so the wild cannot grow there.`;
    case 'a hero lacks the Druid to grow the wild':
      return `${fact.heroName}: ${GROW.name} needs Druid ${String(fact.level)} or more, as it counts.`;
    case 'the treasury cannot pay to grow the wild':
      return `${fact.heroName}: the treasury cannot pay ${String(fact.cost)}g to grow the wild.`;
    case 'a hero grows the wild':
      return `🌿 ${GROW.name} — ${fact.heroName} grows the wild at ${fact.provinceName} for ${String(fact.cost)}g: it is ${fact.ground} now, for good.`;
    case 'only a Neutral realm makes a trade pact':
      return `${fact.heroName}: only the heroes of a ${PACT.alignment} realm make a ${PACT.name}.`;
    case 'a trade pact buys no land of his own realm':
      return `${fact.heroName}: ${fact.provinceName} is your realm's already — a ${PACT.name} buys another's land.`;
    case 'a trade pact buys no realm’s home province':
      return `${fact.heroName}: ${fact.provinceName} is a realm's home province, and no ${PACT.name} can buy it.`;
    case 'a trade pact buys no land its holder’s companies stand in':
      return `${fact.heroName}: the companies of the realm that holds ${fact.provinceName} stand there, so no ${PACT.name} can buy it.`;
    case 'a trade pact buys no land where a battle is unresolved':
      return `${fact.heroName}: a battle in ${fact.provinceName} is not yet decided, so no ${PACT.name} can buy it.`;
    case 'a trade pact buys only humanoid land':
      return `${fact.heroName}: the people of ${fact.provinceName} are not Human, Elven, Dwarven or Orcish, so no ${PACT.name} can buy it.`;
    case 'the treasury cannot pay for a trade pact':
      return `${fact.heroName}: the treasury cannot pay the ${String(fact.cost)}g a ${PACT.name} costs here.`;
    case 'a hero makes a trade pact':
      return `⚖ ${PACT.name} — ${fact.heroName} buys ${fact.provinceName}${fact.sellerName ? ` from ${fact.sellerName}` : ''} for ${String(fact.cost)}g, with no battle, and it passes to ${fact.realmName}.${fact.sellerName && fact.sellersShare !== null ? ` ${fact.sellerName} is paid ${String(fact.sellersShare)}g.` : ''}${fact.guardName ? ` Its chieftain, ${fact.guardName}, wanders there.` : ''}${fact.bands > 0 ? ` ${String(fact.bands)} of its compan${fact.bands === 1 ? 'y is a mercenary band' : 'ies are mercenary bands'} there, for hire.` : ''}`;
    case 'only the king lends his arm':
      return `${fact.heroName}: only the king may give ${LEND.name}.`;
    case "a Lend the King's Arm order names no hero":
      return `${fact.heroName}: ${LEND.name} must name a hero of your realm.`;
    case 'the king cannot lend his arm to himself':
      return `${fact.heroName}: ${LEND.name} must name another hero of your realm — the king cannot lend his arm to himself.`;
    case 'the king lends his arm only to a hero of his realm':
      return `${fact.heroName} cannot lend his arm to ${fact.otherName}: ${LEND.name} names a hero of your own realm.`;
    case 'the king cannot lend his arm to a fallen hero':
      return `${fact.heroName} cannot lend his arm to ${fact.otherName}, who has fallen.`;
    case "a Lend the King's Arm order names no skill":
      return `${fact.heroName}: ${LEND.name} must name one of the skills.`;
    case 'the king holds no level in the skill to lend':
      return `${fact.heroName} holds no level in ${theNameOfASkill(fact.skill)} to lend.`;
    case 'the king lends a hero his arm':
      return `👑 ${LEND.name} — ${fact.heroName} lends ${fact.otherName} his ${theNameOfASkill(fact.skill)} ${String(fact.level)}: until the turn's end ${fact.otherName} counts ${theNameOfASkill(fact.skill)} ${String(fact.level)} in place of his own, and the king counts none.`;
    case 'only a Divine crown proclaims a crusade':
      return `${fact.heroName}: only the king of a ${PROCLAIM.alignment} realm may give ${PROCLAIM.name}.`;
    case 'only the king proclaims a crusade':
      return `${fact.heroName}: only the king may give ${PROCLAIM.name}.`;
    case 'a crusade must name another realm':
      return `${fact.heroName}: ${PROCLAIM.name} must name another realm.`;
    case 'a crusade is proclaimed only against a realm at war':
      return `${fact.heroName} cannot proclaim a crusade against ${fact.foeName}: a crusade is proclaimed only against a realm you are at war with.`;
    case 'the realm already crusades against the foe':
      return `${fact.heroName}: your realm already crusades against ${fact.foeName}.`;
    case 'the treasury cannot pay for a crusade':
      return `${fact.heroName} cannot proclaim a crusade: the treasury cannot pay its ${String(fact.cost)}g.`;
    case 'a Divine king proclaims a crusade':
      return `✨ ${PROCLAIM.name} — ${fact.heroName} proclaims a crusade against ${fact.foeName}, for ${String(fact.cost)}g: your armies fight its forces at ×${String(ALIGNMENT_ABILITIES['a-divine-realms-hosts-on-crusade'].theNumbers.theStrengthOnCrusade.value)}, and the crusade is paid for again at each Early Winter.`;
    case 'only a Divine crown ends a crusade':
      return `${fact.heroName}: only the king of a ${END_CRUSADE.alignment} realm may give ${END_CRUSADE.name}.`;
    case 'only the king ends a crusade':
      return `${fact.heroName}: only the king may give ${END_CRUSADE.name}.`;
    case 'the realm holds no crusade against the realm named':
      return `${fact.heroName}: ${END_CRUSADE.name} must name a realm your realm crusades against.`;
    case 'a Divine king ends a crusade':
      return `✨ ${END_CRUSADE.name} — ${fact.heroName} ends the crusade against ${fact.foeName}.`;
    case 'only a Neutral crown lays an embargo':
      return `${fact.heroName}: only the king of a Neutral realm lays an ${EMBARGO.name}.`;
    case 'only the king lays an embargo':
      return `${fact.heroName}: only the king lays an ${EMBARGO.name}.`;
    case 'an embargo must name another realm':
      return `${fact.heroName}: an ${EMBARGO.name} must name another realm.`;
    case 'an embargo names only a realm the crown has met':
      return `${fact.heroName}: your crown has not met ${fact.realmName}, so it cannot lay an ${EMBARGO.name} on it.`;
    case 'the treasury cannot pay for an embargo':
      return `${fact.heroName}: the treasury cannot pay the ${String(fact.cost)}g an ${EMBARGO.name} costs.`;
    case 'a Neutral king lays an embargo':
      return `⚖ ${EMBARGO.name} — ${fact.heroName} lays an ${EMBARGO.name} on ${fact.realmName} for ${String(fact.cost)}g: ${whatAnEmbargoDoes(fact.until)}.`;
    case 'a realm is put under an embargo':
      return `⚖ ${fact.byRealmName} lays an ${EMBARGO.name} on your realm: ${whatAnEmbargoDoes(fact.until)}.`;
    case 'a hero lacks the Druid mastery to Awaken a Grove':
      return `${fact.heroName} lacks the Druid mastery (7) to Awaken a Grove.`;
    case 'Awaken Grove works only in an owned forest, jungle or wild province':
      return `${fact.heroName}: Awaken Grove works only while standing in an OWNED forest, jungle or wild (Creature or Monster) province.`;
    case 'a druid awakens the grove':
      return `🌳 ${fact.heroName} awakens the grove of ${fact.provinceName} — Forest Ents tear their roots from the earth to march under your banner until the turn's end.`;
    case 'onlookers see a druid awaken the grove':
      return `🌳 ${fact.heroName}${theRealmsTag(fact.realmName)} awakens the grove of ${fact.provinceName} — Forest Ents tear their roots from the earth to march under their banner until the turn's end.`;
    case 'a hero lacks the Druid mastery to sound a Wild Calling':
      return `${fact.heroName} lacks the Druid mastery (9) to sound a Wild Calling.`;
    case "the beasts of a hero's host answer a Wild Calling":
      return `🐾 The beasts of ${fact.heroName}'s host break their bonds and answer a Wild Calling in ${fact.provinceName} — ${String(fact.lost)} unit${fact.lost !== 1 ? 's' : ''} lost.`;
    case 'nothing wild stands here to answer a Wild Calling':
      return `${fact.heroName} sounds a Wild Calling, but nothing wild stands in ${fact.provinceName} to answer it.`;
    case 'not one wild creature breaks for a Wild Calling':
      return `🐾 ${fact.heroName} sounds a Wild Calling over ${String(fact.called)} wild creature${fact.called !== 1 ? 's' : ''} in ${fact.provinceName} — not one of them breaks for the call.`;
    case 'wild creatures answer a Wild Calling': {
      const _wcFrom = fact.tornFrom.length
        ? ` (torn from ${fact.tornFrom.map(whereAWildCallingToreBeastsFrom).join(' and ')})`
        : '';
      return `🐾 ${fact.heroName} sounds a Wild Calling in ${fact.provinceName} — ${String(fact.won)} of ${String(fact.called)} wild creature${fact.called !== 1 ? 's' : ''} answer and fall in behind your banner${_wcFrom}!`;
    }
    case 'onlookers see wild creatures answer a Wild Calling':
      return `🐾 ${fact.heroName}${theRealmsTag(fact.realmName)} sounds a Wild Calling in ${fact.provinceName} — ${String(fact.won)} wild creature${fact.won !== 1 ? 's' : ''} answer and fall in behind their banner.`;
    case 'a hero lacks the Sage mastery to realise a Grand Design':
      return `${fact.heroName} lacks the Sage mastery (9) to realise a Grand Design.`;
    case 'the realm has already completed its Grand Design':
      return `${fact.realmName} has already completed its Grand Design — there can be only one.`;
    case "a hero completes the realm's Grand Design":
      return `🏗 ${fact.heroName} completes ${fact.realmName}'s Grand Design — the ${fact.wonderName}, a Wonder of the age, raised in ${fact.provinceName}! ${fact.wonderDescription} Its blessings last only while ${fact.realmName} holds ${fact.provinceName} — lose the province and they lapse; retake it and they return.`;
    default: {
      const aKindWithNoWords: never = fact;
      throw new Error(`the realm works orders' lines have no words for ${JSON.stringify(aKindWithNoWords)}`);
    }
  }
}
