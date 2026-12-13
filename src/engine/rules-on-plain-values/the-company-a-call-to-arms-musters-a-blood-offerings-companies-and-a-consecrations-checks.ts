// ── A Blood Offering's companies and a Consecration's checks (plan P1-11e22) ────────────────────────────────────────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can
// share them (P1-11a). Two creed orders' rules, moved as they were from their resolvers (Consecrate in
// src/engine/orders/realm-works-orders-…ts, the Blood Offering in src/engine/orders/explore-and-search-orders-…ts), so
// the order form's notes can later ask the turn's own: the companies a Blood Offering may take, and the ones it gives
// and raises; and why a hero may not consecrate a province (B-09d: any hero of a Divine realm; the limit a king's White
// set, and the Holy Sites discovery that raised it, went then). (The file's name keeps the company a Call to Arms
// mustered: that order went in B-09b, and its rule with it.)
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { AUnitAsItsRealmSeesIt } from './beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';

/** Whether a Blood Offering may take a company, to give or to raise: one borrowed for a while (summoned, charmed), a
 *  Wild Hunt beast or a skeleton can be neither offered nor raised. */
export function aBloodOfferingMayTakeTheCompany(a: AUnitAsItsRealmSeesIt): boolean {
  return !a.temporary && !a.wildHunt && !a.skeletal;
}
/** The companies a Blood Offering gives and raises, each by its place in the column, one raised for each given. */
export interface TheCompaniesABloodOfferingGivesAndRaises {
  readonly given: readonly number[];
  readonly raised: readonly number[];
}
/** The companies a Blood Offering gives and raises (each raised two tiers, capped at Elite). The player names them in
 *  the order's marks, "S:i,j|E:a,b": places in the column, the ones it may take, each once, none both. With a side
 *  named empty (or no marks, an older form's), the first company it may take is given and the second raised; with
 *  fewer than two, no offering (null). Each given raises one: the longer side is cut to the shorter. A company is read
 *  as its realm sees it (`seenAs`: the engine hands unitAsItsRealmSeesIt); a gap in the column is never taken. */
export function theCompaniesABloodOfferingGivesAndRaises<TheCompany>(
  _army: readonly TheCompany[],
  extra: string,
  seenAs: (company: TheCompany) => AUnitAsItsRealmSeesIt,
): TheCompaniesABloodOfferingGivesAndRaises | null {
  const _bOffElig = (i: number) => {
    const a = _army[i];
    return !!a && aBloodOfferingMayTakeTheCompany(seenAs(a));
  };
  let _sacI: number[] = [],
    _benI: number[] = [];
  const _bm = /S:([0-9,]*)\|E:([0-9,]*)/.exec((extra || '').trim());
  if (_bm) {
    _sacI = [
      ...new Set(
        String(_bm[1]) // the group always takes part in a match (its words, '' for none)
          .split(',')
          .filter((x) => x !== '')
          .map(Number),
      ),
    ].filter((i) => Number.isInteger(i) && _bOffElig(i));
    _benI = [
      ...new Set(
        String(_bm[2])
          .split(',')
          .filter((x) => x !== '')
          .map(Number),
      ),
    ].filter((i) => Number.isInteger(i) && _bOffElig(i) && !_sacI.includes(i));
  }
  // Legacy/no-selection fallback: sacrifice one own unit to raise one other by two tiers.
  if (_sacI.length === 0 || _benI.length === 0) {
    const _own = _army.map((a, i) => i).filter(_bOffElig);
    if (_own.length >= 2) {
      _sacI = _own.slice(0, 1); // the first, as [_own[0]]
      _benI = _own.slice(1, 2); // the second, as [_own[1]]
    } else return null;
  }
  const _bn = Math.min(_sacI.length, _benI.length); // each sacrifice funds exactly one empowerment
  return { given: _sacI.slice(0, _bn), raised: _benI.slice(0, _bn) };
}

/** Why a hero may not consecrate the province he stands in, each check in the turn's order (B-09d). */
export type WhyAHeroMayNotConsecrateAProvince<TheList extends readonly number[]> =
  | { readonly refused: 'it is not a province of his realm' }
  | { readonly refused: 'it is the capital' }
  | { readonly refused: 'it is blighted' }
  | { readonly refused: 'it is desecrated' }
  | { readonly refused: 'it is consecrated already' }
  | { readonly refused: 'it borders neither the capital nor holy ground' }
  | { readonly refused: 'his White Magic is too low'; readonly theLeast: number }
  | { readonly refused: 'the treasury cannot pay'; readonly thePrice: number }
  | { readonly refused: null; readonly theConsecrated: TheList; readonly thePrice: number };
/** The facts a Consecration's checks read, each asked only once the checks before it have passed (as the turn asks
 *  them: an older save's single consecration is folded into its list by asking). */
export interface TheFactsAConsecrationsChecksRead<TheList extends readonly number[]> {
  /** The province he stands in: its id, and whether it is his realm's. */
  readonly theProvinceId: number;
  readonly itIsHisRealms: boolean;
  /** The capital holy ground grows from: the realm's founding capital while the realm holds it, else none (R-283). */
  readonly theCapital: () => number | null;
  /** Whether the province is blighted (never made holy: B-09h, R-340); none asked, none is. */
  readonly isItBlighted?: () => boolean;
  /** Whether an Undead realm took it while holy (never made holy again: B-09h, R-349); none asked, none is. */
  readonly isItDesecrated?: () => boolean;
  /** The provinces the realm holds consecrated (the list the turn adds to). */
  readonly theConsecrated: () => TheList;
  /** The provinces beside the one he stands in. */
  readonly theProvincesBesideIt: () => readonly number[];
  /** His White Magic as it counts (his items and his realm's alignment skill counted, R-280). */
  readonly hisWhiteAsItCounts: () => number;
  /** The gold in his realm's treasury. */
  readonly theTreasury: () => number;
}
/** Why a hero may not consecrate the province he stands in, or (refused: null) that he may (B-09d): it must be his
 *  realm's; not the capital itself (R-282); never blighted land (R-340) nor desecrated (R-349); not consecrated already; beside the capital while the realm holds it, or
 *  beside a province the realm holds consecrated (holy ground grows one province at a time: R-281, R-283); his White
 *  Magic must count the least level the order's row gives; and the treasury must hold its price. No limit. The answer
 *  carries what the turn's lines name: the least White, the price, and the list to add to. */
export function whyAHeroMayNotConsecrateAProvince<TheList extends readonly number[]>(
  facts: TheFactsAConsecrationsChecksRead<TheList>,
): WhyAHeroMayNotConsecrateAProvince<TheList> {
  const { thePrice, theLeastWhiteMagic } = THE_ALIGNMENT_ORDERS.consecrate.theNumbers;
  if (!facts.itIsHisRealms) return { refused: 'it is not a province of his realm' };
  const theCapital = facts.theCapital();
  if (facts.theProvinceId === theCapital) return { refused: 'it is the capital' };
  if (facts.isItBlighted?.() === true) return { refused: 'it is blighted' };
  if (facts.isItDesecrated?.() === true) return { refused: 'it is desecrated' };
  const _cList = facts.theConsecrated();
  if (_cList.includes(facts.theProvinceId)) return { refused: 'it is consecrated already' };
  const besideIt = facts.theProvincesBesideIt();
  if (!besideIt.some((id) => id === theCapital || _cList.includes(id)))
    return { refused: 'it borders neither the capital nor holy ground' };
  if (facts.hisWhiteAsItCounts() < theLeastWhiteMagic.value)
    return { refused: 'his White Magic is too low', theLeast: theLeastWhiteMagic.value };
  if (facts.theTreasury() < thePrice.value) return { refused: 'the treasury cannot pay', thePrice: thePrice.value };
  return { refused: null, theConsecrated: _cList, thePrice: thePrice.value };
}
