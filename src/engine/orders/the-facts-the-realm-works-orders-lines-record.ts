// ── THE FACTS THE REALM WORKS ORDERS' LINES RECORD (plan P1-12d7: P1-12's Decisions of 2026-10-26, Decisions 2, 6
// and 7) ──
// The lines the orders of a realm's creed (Consecrate, Broker, Swear a Vow, Lend the King's Arm, Proclaim and End Crusade, Spread Dread, Night Attack, Bind the Bones, and the refusal of the
// removed Awaken the Wild, Call from the Pit, Call to Arms and Harvest the Field) and three masteries (Awaken Grove, Wild Calling, Grand
// Design) write (orders/realm-works-orders-consecration-muster-broker-the-wild-and-grand-design.ts, and each creed's
// order in orders/alignment/): each refusal, the province consecrated, the hero brokered or the word bought, the dead
// raised, the vow sworn, the bones bound, the grove awoken, the wild called, the Wonder raised. Each kind holds plain values: a name as
// the world or the content holds it, a count, a
// cost, a flag for a word chosen by it, and where a Wild Calling tore its beasts from as records of their values; the prose writes every word (src/views/prose/the-words-of-
// the-realm-works-orders-lines.ts). A realm named after its hero in a line the province's onlookers read is its name
// as the world holds it (null: none), never its tag's words. Each is filed on its own, with the audience its event
// names (Decision 6: its event's). A Broker's hero just let go by another realm is told in the Hire Hero order's own
// kind (the same rule and the same words: the-facts-the-recruit-and-hire-orders-lines-record.ts).
import type { AVow } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { TheAudienceOfAKindOfLine } from '../turn/events-and-their-audiences.ts';

/** Where a Wild Calling tore beasts from, when they served another: an enemy's garrison, or a hero's host. */
export type WhereAWildCallingToreBeastsFrom =
  { kind: 'the garrison of a province'; provinceName: string } | { kind: "a hero's host"; heroName: string };

/** What a line of the realm works orders records. */
export type TheFactOfTheRealmWorksOrdersLine =
  | { kind: 'the gods answer a consecration only from a Divine crown'; heroName: string }
  | { kind: 'only a province of the realm can be consecrated'; heroName: string }
  | { kind: 'the capital is where holy ground begins'; heroName: string; provinceName: string }
  | { kind: 'the province is already consecrated'; provinceName: string }
  /** B-09h, R-340: blighted land is never made holy. */
  | { kind: 'blighted land is never made holy'; heroName: string; provinceName: string }
  /** B-09h (Desecrate, R-349): holy ground an Undead realm took is never consecrated again. */
  | { kind: 'desecrated land is never made holy again'; heroName: string; provinceName: string }
  | { kind: 'holy ground grows only beside the capital or holy ground'; heroName: string; provinceName: string }
  | {
      kind: 'consecration flows from the White arts';
      heroName: string;
      /** The least White Magic a consecrating hero must count (its row's). */
      theLeast: number;
    }
  | { kind: 'the treasury cannot pay for a consecration'; heroName: string; cost: number }
  | {
      kind: 'a hero consecrates a province';
      heroName: string;
      provinceName: string;
      /** How many the realm holds consecrated now, this one with them, and the gold it cost. */
      consecrated: number;
      cost: number;
    }
  | { kind: "the king has already given a king's order of this kind this turn"; heroName: string; orderName: string }
  | { kind: 'only a Neutral crown keeps brokers'; heroName: string }
  | { kind: "only the king commands the realm's brokers"; heroName: string }
  | { kind: 'the brokers find no such hero within reach'; heroName: string }
  | { kind: 'a hero will not treat with the brokers across the alignment gulf'; heroName: string }
  | { kind: 'a king cannot afford a brokered hero'; heroName: string; wantedName: string; wage: number }
  | {
      kind: "a wandering hero accepts the realm's terms by courier";
      heroName: string;
      race: string;
      alignment: string;
      provinceName: string;
      realmName: string;
      wage: number;
      /** The wage a turn he draws once his realm's hero-wage discoveries cut it (R-232; his wage where none does). */
      wageATurn: number;
      /** The season he may act from (null: next turn). */
      seasonName: string | null;
    }
  | { kind: 'the brokers reach only provinces the realm has seen'; heroName: string }
  | { kind: 'the treasury cannot pay for brokered word'; heroName: string }
  | { kind: 'the brokers buy word from a province'; heroName: string; provinceName: string }
  | { kind: 'a Broker order names no target'; heroName: string }
  | {
      kind: 'the orders that called beasts are no more';
      heroName: string;
      /** The order was Call from the Pit (else Awaken the Wild). */
      itWasCallFromThePit: boolean;
    }
  | { kind: 'Call to Arms is no more'; heroName: string }
  | { kind: 'Harvest the Field is no more'; heroName: string }
  | { kind: 'a hero whose realm keeps no vows cannot swear one'; heroName: string }
  | { kind: 'a Swear a Vow order names no vow'; heroName: string }
  | { kind: 'a hero who has sworn a vow swears no other'; heroName: string; vow: AVow }
  | { kind: 'a hero who leads companies cannot swear a vow whose bond forbids them'; heroName: string; vow: AVow }
  | { kind: 'a vow is sworn only in a province of the realm'; heroName: string; provinceName: string }
  | {
      kind: 'another living hero of the realm holds the vow';
      heroName: string;
      vow: AVow;
      /** The hero who holds it, as the world names him. */
      holderName: string;
    }
  | { kind: 'a hero swears a vow'; heroName: string; vow: AVow; provinceName: string }
  | { kind: 'only an Evil realm spreads dread'; heroName: string }
  | { kind: 'dread is spread only beyond the realm'; heroName: string; provinceName: string }
  | { kind: 'Terror already grips the province'; heroName: string; provinceName: string }
  | {
      kind: 'a hero spreads dread';
      /** The realm whose Terror it is, by its seat and its name (the count reads the seat). */
      realm: number;
      realmName: string;
      heroName: string;
      provinceName: string;
    }
  | { kind: "only a Good crown lends the king's arm"; heroName: string }
  | { kind: 'only the king lends his arm'; heroName: string }
  | { kind: 'only an Evil crown strikes by night'; heroName: string }
  | { kind: 'only the king leads a Night Attack'; heroName: string }
  | { kind: 'a Night Attack falls only on a neighbouring province'; heroName: string }
  | {
      kind: 'the king strikes by night';
      /** The king's realm, by its seat (the count reads it). */
      realm: number;
      heroName: string;
      provinceName: string;
    }
  | { kind: 'only an Undead crown binds the bones'; heroName: string }
  | { kind: 'only the king binds the bones'; heroName: string }
  | { kind: 'no skeletal company with the king can rise'; heroName: string }
  | { kind: 'the treasury cannot pay to bind the bones'; heroName: string; cost: number }
  | {
      kind: 'the king binds the bones';
      /** The king's realm, by its seat (the count reads it). */
      realm: number;
      heroName: string;
      provinceName: string;
      /** Each company that rose, by its name, and the tier it rose to. */
      theRisen: { unitName: string; quality: string }[];
      cost: number;
    }
  // Blight the Land (B-09h, R-338): its refusals, then the blight
  | { kind: 'only an Undead realm blights the land'; heroName: string }
  | { kind: 'only land of the realm can be blighted'; heroName: string; provinceName: string }
  | { kind: 'a capital is never blighted'; heroName: string; provinceName: string }
  | { kind: "the wild's land is never blighted"; heroName: string; provinceName: string }
  | { kind: 'the province is blighted already'; heroName: string; provinceName: string }
  | { kind: 'the treasury cannot pay to blight the land'; heroName: string; cost: number }
  | {
      kind: 'a hero blights the land';
      /** The hero's realm, by its seat (the count reads it). */
      realm: number;
      heroName: string;
      provinceName: string;
      cost: number;
    }
  // Hidden Paths (B-09i item 10, R-361): its refusals, then the order
  | { kind: 'only a Druidic crown walks the hidden paths'; heroName: string }
  | { kind: 'only the king walks the hidden paths'; heroName: string }
  | { kind: 'the king takes the hidden paths'; heroName: string }
  // Call the Mist (B-09j item 10, R-382): its refusals, then the order
  | { kind: 'only a Pagan crown calls the mist'; heroName: string }
  | { kind: 'only the king calls the mist'; heroName: string }
  | { kind: 'the king calls the mist'; heroName: string }
  // Grow the Wild (B-09i item 11, R-363, R-364): its refusals, then the ground grown
  | { kind: 'only a Druidic realm grows the wild'; heroName: string }
  | { kind: 'the wild grows forest or jungle'; heroName: string }
  | { kind: 'only land of the realm grows wild'; heroName: string; provinceName: string }
  | { kind: 'only plains or desert grow wild'; heroName: string; provinceName: string }
  | { kind: 'a hero lacks the Druid to grow the wild'; heroName: string; level: number }
  | { kind: 'the treasury cannot pay to grow the wild'; heroName: string; cost: number }
  | {
      kind: 'a hero grows the wild';
      /** The hero's realm, by its seat (the count reads it). */
      realm: number;
      heroName: string;
      provinceName: string;
      /** The ground it is now: forest or jungle. */
      ground: string;
      cost: number;
    }
  // Trade Pact (B-09l items 2-3, R-398): its refusals, then the province bought
  | { kind: 'only a Neutral realm makes a trade pact'; heroName: string }
  | { kind: 'a trade pact buys no land of his own realm'; heroName: string; provinceName: string }
  | { kind: 'a trade pact buys no realm’s home province'; heroName: string; provinceName: string }
  | { kind: 'a trade pact buys no land its holder’s companies stand in'; heroName: string; provinceName: string }
  | { kind: 'a trade pact buys no land where a battle is unresolved'; heroName: string; provinceName: string }
  | { kind: 'a trade pact buys only humanoid land'; heroName: string; provinceName: string }
  | { kind: 'the treasury cannot pay for a trade pact'; heroName: string; cost: number }
  | {
      kind: 'a hero makes a trade pact';
      /** The hero's realm, by its seat (the count reads it). */
      realm: number;
      realmName: string;
      heroName: string;
      provinceName: string;
      cost: number;
      /** The chieftain who held it, now a wandering hero there, or null for none. */
      guardName: string | null;
      /** The companies that became mercenary bands there. */
      bands: number;
      /** The realm that held it, by its seat, its name and the share of the price it got (R-396), or null for none. */
      seller: number | null;
      sellerName: string | null;
      sellersShare: number | null;
    }
  | { kind: "a Lend the King's Arm order names no hero"; heroName: string }
  | { kind: 'the king cannot lend his arm to himself'; heroName: string }
  | {
      kind: 'the king lends his arm only to a hero of his realm';
      heroName: string;
      /** The hero the order names, as the world names him. */
      otherName: string;
    }
  | { kind: 'the king cannot lend his arm to a fallen hero'; heroName: string; otherName: string }
  | { kind: "a Lend the King's Arm order names no skill"; heroName: string }
  | {
      kind: 'the king holds no level in the skill to lend';
      heroName: string;
      /** The skill the order names, by its key (KC_SKILLS). */
      skill: string;
    }
  | {
      kind: 'the king lends a hero his arm';
      /** The king. */
      heroName: string;
      /** The hero he lends it to. */
      otherName: string;
      /** The skill, by its key (KC_SKILLS). */
      skill: string;
      /** The king's trained level in it, which the hero counts to the turn's end. */
      level: number;
    }
  | { kind: 'only a Divine crown proclaims a crusade'; heroName: string }
  | { kind: 'only the king proclaims a crusade'; heroName: string }
  | { kind: 'a crusade must name another realm'; heroName: string }
  | {
      kind: 'a crusade is proclaimed only against a realm at war';
      heroName: string;
      /** The realm the order names, as the world names it. */
      foeName: string;
    }
  | { kind: 'the realm already crusades against the foe'; heroName: string; foeName: string }
  | {
      kind: 'the treasury cannot pay for a crusade';
      heroName: string;
      /** The crusade's price, in gold. */
      cost: number;
    }
  | { kind: 'a Divine king proclaims a crusade'; heroName: string; foeName: string; cost: number }
  | { kind: 'only a Divine crown ends a crusade'; heroName: string }
  | { kind: 'only the king ends a crusade'; heroName: string }
  | { kind: 'the realm holds no crusade against the realm named'; heroName: string }
  | { kind: 'a Divine king ends a crusade'; heroName: string; foeName: string }
  // B-09k item 9: Embargo (R-391), its refusals, and the realm named told it is under one; `until` the last turn whose
  // Early Winter it covers
  | { kind: 'only a Neutral crown lays an embargo'; heroName: string }
  | { kind: 'only the king lays an embargo'; heroName: string }
  | { kind: 'an embargo must name another realm'; heroName: string }
  | { kind: 'an embargo names only a realm the crown has met'; heroName: string; realmName: string }
  | { kind: 'the treasury cannot pay for an embargo'; heroName: string; cost: number }
  | { kind: 'a Neutral king lays an embargo'; heroName: string; realmName: string; cost: number; until: number }
  | { kind: 'a realm is put under an embargo'; byRealmName: string; until: number }
  | { kind: 'a hero lacks the Druid mastery to Awaken a Grove'; heroName: string }
  | { kind: 'Awaken Grove works only in an owned forest, jungle or wild province'; heroName: string }
  | { kind: 'a druid awakens the grove'; heroName: string; provinceName: string }
  | {
      kind: 'onlookers see a druid awaken the grove';
      heroName: string;
      /** His realm, as the world names it (null: none). */
      realmName: string | null;
      provinceName: string;
    }
  | { kind: 'a hero lacks the Druid mastery to sound a Wild Calling'; heroName: string }
  | {
      kind: "the beasts of a hero's host answer a Wild Calling";
      heroName: string;
      provinceName: string;
      /** How many of his units broke and followed the caller. */
      lost: number;
    }
  | { kind: 'nothing wild stands here to answer a Wild Calling'; heroName: string; provinceName: string }
  | {
      kind: 'not one wild creature breaks for a Wild Calling';
      heroName: string;
      called: number;
      provinceName: string;
    }
  | {
      kind: 'wild creatures answer a Wild Calling';
      heroName: string;
      provinceName: string;
      /** How many answered, of how many wild creatures that heard the call. */
      won: number;
      called: number;
      tornFrom: WhereAWildCallingToreBeastsFrom[];
    }
  | {
      kind: 'onlookers see wild creatures answer a Wild Calling';
      heroName: string;
      /** His realm, as the world names it (null: none). */
      realmName: string | null;
      provinceName: string;
      won: number;
    }
  | { kind: 'a hero lacks the Sage mastery to realise a Grand Design'; heroName: string }
  | { kind: 'the realm has already completed its Grand Design'; realmName: string }
  | {
      kind: "a hero completes the realm's Grand Design";
      heroName: string;
      realmName: string;
      /** The Wonder, as the content (or the world, for an alignment the content lacks) names and describes it. */
      wonderName: string;
      wonderDescription: string;
      provinceName: string;
    };

/** Each kind's audience: its event's (a kind filed on its own). */
export const THE_AUDIENCE_OF_EACH_KIND_OF_THE_REALM_WORKS_ORDERS_LINE: Readonly<
  Record<TheFactOfTheRealmWorksOrdersLine['kind'], Extract<TheAudienceOfAKindOfLine, "its event's">>
> = {
  'the gods answer a consecration only from a Divine crown': "its event's",
  'only a province of the realm can be consecrated': "its event's",
  'the capital is where holy ground begins': "its event's",
  'the province is already consecrated': "its event's",
  'blighted land is never made holy': "its event's",
  'desecrated land is never made holy again': "its event's",
  'holy ground grows only beside the capital or holy ground': "its event's",
  'consecration flows from the White arts': "its event's",
  'the treasury cannot pay for a consecration': "its event's",
  'a hero consecrates a province': "its event's",
  "the king has already given a king's order of this kind this turn": "its event's",
  'only a Neutral crown keeps brokers': "its event's",
  "only the king commands the realm's brokers": "its event's",
  'the brokers find no such hero within reach': "its event's",
  'a hero will not treat with the brokers across the alignment gulf': "its event's",
  'a king cannot afford a brokered hero': "its event's",
  "a wandering hero accepts the realm's terms by courier": "its event's",
  'the brokers reach only provinces the realm has seen': "its event's",
  'the treasury cannot pay for brokered word': "its event's",
  'the brokers buy word from a province': "its event's",
  'a Broker order names no target': "its event's",
  'the orders that called beasts are no more': "its event's",
  'Call to Arms is no more': "its event's",
  'Harvest the Field is no more': "its event's",
  'a hero whose realm keeps no vows cannot swear one': "its event's",
  'a Swear a Vow order names no vow': "its event's",
  'a hero who has sworn a vow swears no other': "its event's",
  'a hero who leads companies cannot swear a vow whose bond forbids them': "its event's",
  'a vow is sworn only in a province of the realm': "its event's",
  'another living hero of the realm holds the vow': "its event's",
  'a hero swears a vow': "its event's",
  'only an Evil realm spreads dread': "its event's",
  'dread is spread only beyond the realm': "its event's",
  'Terror already grips the province': "its event's",
  'a hero spreads dread': "its event's",
  "only a Good crown lends the king's arm": "its event's",
  'only the king lends his arm': "its event's",
  'only an Evil crown strikes by night': "its event's",
  'only the king leads a Night Attack': "its event's",
  'a Night Attack falls only on a neighbouring province': "its event's",
  'the king strikes by night': "its event's",
  'only an Undead crown binds the bones': "its event's",
  'only the king binds the bones': "its event's",
  'no skeletal company with the king can rise': "its event's",
  'the treasury cannot pay to bind the bones': "its event's",
  'the king binds the bones': "its event's",
  'only an Undead realm blights the land': "its event's",
  'only land of the realm can be blighted': "its event's",
  'a capital is never blighted': "its event's",
  "the wild's land is never blighted": "its event's",
  'the province is blighted already': "its event's",
  'the treasury cannot pay to blight the land': "its event's",
  'a hero blights the land': "its event's",
  'only a Druidic crown walks the hidden paths': "its event's",
  'only the king walks the hidden paths': "its event's",
  'the king takes the hidden paths': "its event's",
  'only a Pagan crown calls the mist': "its event's",
  'only the king calls the mist': "its event's",
  'the king calls the mist': "its event's",
  'only a Druidic realm grows the wild': "its event's",
  'the wild grows forest or jungle': "its event's",
  'only land of the realm grows wild': "its event's",
  'only plains or desert grow wild': "its event's",
  'a hero lacks the Druid to grow the wild': "its event's",
  'the treasury cannot pay to grow the wild': "its event's",
  'a hero grows the wild': "its event's",
  'only a Neutral realm makes a trade pact': "its event's",
  'a trade pact buys no land of his own realm': "its event's",
  'a trade pact buys no realm’s home province': "its event's",
  'a trade pact buys no land its holder’s companies stand in': "its event's",
  'a trade pact buys no land where a battle is unresolved': "its event's",
  'a trade pact buys only humanoid land': "its event's",
  'the treasury cannot pay for a trade pact': "its event's",
  'a hero makes a trade pact': "its event's",
  "a Lend the King's Arm order names no hero": "its event's",
  'the king cannot lend his arm to himself': "its event's",
  'the king lends his arm only to a hero of his realm': "its event's",
  'the king cannot lend his arm to a fallen hero': "its event's",
  "a Lend the King's Arm order names no skill": "its event's",
  'the king holds no level in the skill to lend': "its event's",
  'the king lends a hero his arm': "its event's",
  'only a Divine crown proclaims a crusade': "its event's",
  'only the king proclaims a crusade': "its event's",
  'a crusade must name another realm': "its event's",
  'a crusade is proclaimed only against a realm at war': "its event's",
  'the realm already crusades against the foe': "its event's",
  'the treasury cannot pay for a crusade': "its event's",
  'a Divine king proclaims a crusade': "its event's",
  'only a Divine crown ends a crusade': "its event's",
  'only the king ends a crusade': "its event's",
  'the realm holds no crusade against the realm named': "its event's",
  'a Divine king ends a crusade': "its event's",
  'only a Neutral crown lays an embargo': "its event's",
  'only the king lays an embargo': "its event's",
  'an embargo must name another realm': "its event's",
  'an embargo names only a realm the crown has met': "its event's",
  'the treasury cannot pay for an embargo': "its event's",
  'a Neutral king lays an embargo': "its event's",
  'a realm is put under an embargo': "its event's",
  'a hero lacks the Druid mastery to Awaken a Grove': "its event's",
  'Awaken Grove works only in an owned forest, jungle or wild province': "its event's",
  'a druid awakens the grove': "its event's",
  'onlookers see a druid awaken the grove': "its event's",
  'a hero lacks the Druid mastery to sound a Wild Calling': "its event's",
  "the beasts of a hero's host answer a Wild Calling": "its event's",
  'nothing wild stands here to answer a Wild Calling': "its event's",
  'not one wild creature breaks for a Wild Calling': "its event's",
  'wild creatures answer a Wild Calling': "its event's",
  'onlookers see wild creatures answer a Wild Calling': "its event's",
  'a hero lacks the Sage mastery to realise a Grand Design': "its event's",
  'the realm has already completed its Grand Design': "its event's",
  "a hero completes the realm's Grand Design": "its event's",
};
