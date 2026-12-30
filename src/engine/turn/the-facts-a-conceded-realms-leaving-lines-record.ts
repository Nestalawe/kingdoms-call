// ── THE FACTS THE LINES OF A CONCEDED REALM'S LEAVING RECORD ──
// At a turn's start each realm that conceded leaves the world, once (R-576: a-realm-that-conceded-leaves-the-world-….ts,
// beside this file): the world is told in one line that names no province (R-188), the realm itself in one line what
// became of its heroes, its units and its land, and each other realm it touched in a line of its own. The facts hold the
// values the words are written with, as the world holds them; the prose writes the words
// (src/views/prose/the-words-of-a-conceded-realms-leaving-lines.ts). Each is filed on its own, with the audience its
// event names (its event's).
import type { TheAudienceOfAKindOfLine } from './events-and-their-audiences.ts';

/** A hero as the realm's line names him: his name, and the province he is left in. */
export interface AHeroLeftBehindAsTheLineNamesHim {
  readonly heroName: string;
  readonly provinceName: string;
}

/** What each line records. */
export type TheFactOfAConcededRealmsLeavingLine =
  | {
      /** Told to the world. */
      readonly kind: 'a realm that conceded leaves the world';
      readonly realmName: string;
      /** It still held a province. */
      readonly itHeldLand: boolean;
    }
  | {
      /** Told to the realm that conceded. */
      readonly kind: 'a realm that conceded is told what became of its own';
      readonly theChieftains: AHeroLeftBehindAsTheLineNamesHim[];
      readonly theWanderers: AHeroLeftBehindAsTheLineNamesHim[];
      /** Its provinces, neutral again. */
      readonly provinceNames: string[];
      /** Its units outside its land, now mercenary bands. */
      readonly theBands: number;
      /** Its risen dead outside its land, crumbled (R-215). */
      readonly theDeadThatCrumbled: number;
      /** The beasts a Wild Hunt bound, gone back to the wild (R-440). */
      readonly theBeasts: number;
    }
  | {
      /** Told to the realm that held him captive. */
      readonly kind: 'a captive wanders free as his realm concedes';
      readonly heroName: string;
      readonly realmName: string;
      readonly provinceName: string;
    }
  | {
      /** Told to his realm, and to the realm that conceded. */
      readonly kind: "a captive is freed as his captor's realm concedes";
      readonly heroName: string;
      readonly realmName: string;
      /** Where he goes home to; where he is released, when his realm holds no land. */
      readonly provinceName: string;
      readonly hisRealmHoldsLand: boolean;
    }
  | {
      /** Told to his own realm. */
      readonly kind: 'a charmed hero serves his own lord again as his charmer concedes';
      readonly heroName: string;
      readonly realmName: string;
    }
  | {
      /** Told to the realm that conceded, and to each realm whose hero's soul it held (R-346). */
      readonly kind: 'the souls an Undead realm held bound are freed as it concedes';
      readonly realmName: string;
      readonly heroNames: string[];
    };

/** Each kind's audience: its event's (each is filed on its own). */
export const THE_AUDIENCE_OF_EACH_KIND_OF_A_CONCEDED_REALMS_LEAVING_LINE: Readonly<
  Record<TheFactOfAConcededRealmsLeavingLine['kind'], Extract<TheAudienceOfAKindOfLine, "its event's">>
> = {
  'a realm that conceded leaves the world': "its event's",
  'a realm that conceded is told what became of its own': "its event's",
  'a captive wanders free as his realm concedes': "its event's",
  "a captive is freed as his captor's realm concedes": "its event's",
  'a charmed hero serves his own lord again as his charmer concedes': "its event's",
  'the souls an Undead realm held bound are freed as it concedes': "its event's",
};
