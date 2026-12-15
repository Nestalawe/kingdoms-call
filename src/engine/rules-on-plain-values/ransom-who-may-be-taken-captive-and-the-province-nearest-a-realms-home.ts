// ── RANSOM: WHO MAY BE TAKEN CAPTIVE, AND THE PROVINCE NEAREST A REALM'S HOME (B-09l items 4-5, R-400 to R-408) ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can
// share them (P1-11a). The turn (heroes/ransom-a-hero-taken-captive-and-his-host-sent-home.ts), the bots and the order
// form ask the same checks. Whether a realm's alignment takes captives is the row's here (the form's field); the turn
// asks the registry's runner ("fate: a realm's alignment takes the foe its hero strikes down captive").
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

const THE_RANSOMS_NUMBERS = ALIGNMENT_ABILITIES.ransom.theNumbers;

/** A captive's ransom: 1g for each level of the skills he has trained (R-407). */
export function theRansomOfACaptive(skills: Readonly<Record<string, number | undefined>> | null | undefined): number {
  const levels = Object.values(skills ?? {}).reduce<number>((sum, level) => sum + Math.max(0, level ?? 0), 0);
  return levels * THE_RANSOMS_NUMBERS.theGoldForEachSkillLevel.value;
}

/** Whether a captive's realm may pay his ransom in the turn: one of the three after the turn he was taken (R-407). */
export function mayACaptivesRealmPayHisRansomInTheTurn(theTurnHeWasTaken: number, turn: number): boolean {
  return turn > theTurnHeWasTaken && turn <= theTurnHeWasTaken + THE_RANSOMS_NUMBERS.theTurnsToPay.value;
}

/** The last turn a captive's realm may pay his ransom in. */
export const theLastTurnARansomMayBePaidIn = (theTurnHeWasTaken: number): number =>
  theTurnHeWasTaken + THE_RANSOMS_NUMBERS.theTurnsToPay.value;

/** Whether a captive unpaid at the end of the turn is released: the third turn after his capture is over (R-407). */
export function wasACaptiveLeftUnpaidTooLong(theTurnHeWasTaken: number, turn: number): boolean {
  return turn >= theLastTurnARansomMayBePaidIn(theTurnHeWasTaken);
}

/** The hit points a captive keeps (the row's). */
export const THE_HIT_POINTS_A_CAPTIVE_KEEPS = THE_RANSOMS_NUMBERS.theHitPointsACaptiveKeeps.value;

/** Whether a computer realm pays a ransom: its treasury keeps its last wage bill after the price. */
export function doesAComputerRealmPayARansom(gold: number, price: number, theLastWageBill: number): boolean {
  return gold - price >= theLastWageBill;
}

/** Whether the heroes of a realm of the alignment take captives (the order form's Take captives field; the bots). */
export const doesAnAlignmentTakeCaptives = (theAlignment: unknown): boolean =>
  ALIGNMENT_ABILITIES.ransom.alignment === theAlignment;

/** Whether a hero's plan takes captives: on unless it says false (R-400: a hero with no setting takes captives). */
export function doesAHerosPlanTakeCaptives(plan: { readonly takeCaptives?: boolean | undefined } | null | undefined) {
  return plan?.takeCaptives !== false;
}

/** Whether a hero is held captive (Ransom): he gives no orders, travels with his captor, can't be hunted and draws no
 *  wage until he is ransomed, freed or released. */
export function isAHeroHeldCaptive(hero: { readonly captive?: unknown } | null | undefined): boolean {
  return hero?.captive != null;
}

/** A hero as the check of a capture reads him: his realm, whether he is a king or a neutral guard, whether he lives, and
 *  whether he is held already. */
export interface AHeroAsACaptureReadsHim {
  readonly player: number | null;
  readonly isKing?: boolean | undefined;
  readonly _isNeutralGuard?: boolean | undefined;
  readonly alive?: boolean | undefined;
  readonly captive?: unknown;
}

/** Whether a hero may take his foe captive, the realm's alignment aside (the turn asks the registry for it): the captor
 *  serves a realm, lives and is free; the foe serves another realm, is no king (R-402), no neutral guard, and is not held
 *  already. A wanderer serves no realm, so no realm could ransom him: he is never taken, and never takes one. */
export function mayAHeroTakeHisFoeCaptive(captor: AHeroAsACaptureReadsHim, foe: AHeroAsACaptureReadsHim): boolean {
  return (
    captor.player != null &&
    captor.alive !== false &&
    !isAHeroHeldCaptive(captor) &&
    foe.player != null &&
    foe.player !== captor.player &&
    foe.isKing !== true &&
    foe._isNeutralGuard !== true &&
    !isAHeroHeldCaptive(foe)
  );
}

/** Whether a commander beaten in a battle lost enough of his companies to be taken (R-402): the row's share (half) or
 *  more of those he led into it (none led, none lost: not taken). */
export function didABeatenCommanderLoseEnoughToBeTaken(theCompaniesHeLedIn: number, theCompaniesHeLost: number) {
  return (
    theCompaniesHeLedIn > 0 &&
    theCompaniesHeLost >= theCompaniesHeLedIn * THE_RANSOMS_NUMBERS.theShareOfHisCompaniesABeatenCommanderLoses.value
  );
}

/** The province of a realm nearest a province, over land (a breadth-first walk through land provinces, any realm's;
 *  the start counts, at no distance), ties to the lowest id; null when no province of the realm is in reach (R-408, and
 *  a captive's host falling back). `isTheRealms` says whether a province is the realm's; `theLandNextTo` names the land
 *  provinces next to one. */
export function theProvinceOfARealmNearestOverLand(
  from: number,
  isTheRealms: (province: number) => boolean,
  theLandNextTo: (province: number) => readonly number[],
): number | null {
  const seen = new Set<number>([from]);
  let ring: number[] = [from];
  while (ring.length > 0) {
    const theRealms = ring.filter(isTheRealms);
    if (theRealms.length > 0) return Math.min(...theRealms);
    const next: number[] = [];
    for (const p of ring)
      for (const n of theLandNextTo(p))
        if (!seen.has(n)) {
          seen.add(n);
          next.push(n);
        }
    ring = next;
  }
  return null;
}

/** The order form's Take captives field (R-400): its two choices, by the value the field holds and the words it shows. */
export const THE_TAKE_CAPTIVES_OPTIONS = [
  { code: 'take', label: 'Take captives: a hero of another realm he strikes down is taken alive, to be ransomed' },
  { code: 'slay', label: 'Slay as before: no captives' },
] as const;

/** The setting the form sends for the field's value: true for "take", false for "slay", none for anything else (the
 *  field not shown). */
export function theTakeCaptivesTheFormSends(theFieldsValue: unknown): boolean | undefined {
  if (theFieldsValue === 'take') return true;
  if (theFieldsValue === 'slay') return false;
  return undefined;
}
