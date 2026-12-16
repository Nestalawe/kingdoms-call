// THE BANDS AT THE CAPITAL (B-50e, a maintainer's answers of 16 December 2026): a computer realm whose alignment marks
// the bands it hires, and whose capital they therefore come to, hires every band waiting there that it can pay
// (theBandsARealmHiresAtItsCapital, bots/strategy.ts) before its heroes raise a company. A waiting band may leave at any
// turn's end, so where no hero stands there, the nearest hero with no host who can arrive this turn goes. The march
// (bots/movement.ts) asks once a turn, when the lone heroes' purchases of land are planned.
import { doesARealmsAlignmentMarkABandItHires } from '../rules/the-registry-of-alignment-abilities.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import { theVowWhoseBondForbidsAHeroToLeadCompanies } from '../rules-on-plain-values/the-vow-a-hero-holds-and-the-vows-still-free-among-his-realms-heroes.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import { botTheProvinceOnTheMap, type ABotRealmsLedger } from './intel.ts';
import {
  botHomeId,
  botMoveOrder,
  botPathDirs,
  botPathLen,
  botRecruitOrder,
  theBandsARealmHiresAtItsCapital,
  theBandsForHireIn,
} from './strategy.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

/** How many companies he leads: none where an older save keeps no list. */
const howManyCompaniesHeLeads = (c: Character): number => asItsGuardReadsIt(c.armies)?.length ?? 0;

/** The hero who hires the bands waiting at the capital, and his way there (none for one who stands there), or null
 *  when no band waits or no hero can be there this turn. Of those there: the one who leads the most companies, then a
 *  hero with none, the king last of them. Else the nearest hero with no host, never the king. Not a hero whose vow
 *  forbids him companies, nor one who raises ships or flyers for himself. */
export function theHeroWhoHiresTheBands(
  input: TheInputAComputerRealmPlansFrom,
  theHeroes: readonly Character[],
  L: ABotRealmsLedger,
): { c: Character; way: PhaseOrder[] } | null {
  const home = botHomeId(input);
  if (home == null || !doesARealmsAlignmentMarkABandItHires(input.realm()?.alignment)) return null;
  if (!theBandsForHireIn(input, home, L).length) return null;
  const free = theHeroes.filter(
    (c) =>
      theVowWhoseBondForbidsAHeroToLeadCompanies(c) === null && c._botRole !== 'admiral' && c._botRole !== 'skygeneral',
  );
  const [there] = free
    .filter((c) => c.location === home)
    .sort((a, b) => howManyCompaniesHeLeads(b) - howManyCompaniesHeLeads(a) || Number(a.isKing) - Number(b.isKing));
  if (there) return { c: there, way: [] };
  const [nearest] = free
    .flatMap((c) => {
      if (c.isKing || howManyCompaniesHeLeads(c)) return [];
      const d = botPathLen(input, input.seat, botTheProvinceOnTheMap(input, c.location), home, true);
      return d !== null && d < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON ? [{ c, d }] : [];
    })
    .sort((a, b) => a.d - b.d);
  if (!nearest) return null;
  const from = botTheProvinceOnTheMap(input, nearest.c.location);
  const way = (botPathDirs(input, input.seat, from, home, nearest.d, true) ?? []).flatMap((d) =>
    d === undefined ? [] : [botMoveOrder(d, 'To the capital, to hire the bands there')],
  );
  return { c: nearest.c, way };
}

/** The Recruit order that hires every band waiting at the capital the realm can pay, or null for none. */
export function theOrderThatHiresTheBands(input: TheInputAComputerRealmPlansFrom, L: ABotRealmsLedger) {
  const home = botHomeId(input);
  return home == null ? null : botRecruitOrder(theBandsARealmHiresAtItsCapital(input, home, L), null);
}
