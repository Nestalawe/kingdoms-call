// ── THE RANSOM PART OF THE REALM'S BLOCK ────
// A hero held captive gives no orders, so the form has no section for him. Each captive of the realm whose ransom may
// still be paid (R-407) stands instead in the realm's block at the top of the orders: his name, his captor's realm, the
// price and the last turn, and a button to pay it. The button's own pressed state (`aria-pressed`) is the choice the form
// sends and the treasury ledger counts (theRansomsTheFormPays).
import { kcArg, kcHtml, type KcSafeHtml } from '../shared/kc-safe.ts';
import type { ACaptivityAsTheReportGivesIt } from './the-order-forms-ledger-practice-note-order-list-and-magic-levels-on-the-orders-handed-them.ts';

/** A hero as the Ransom part reads him: his id and name, whether he lives, and who holds him, if anyone does. */
interface AHeroAsTheRansomPartReadsHim {
  readonly id: string | number;
  readonly name?: string | undefined;
  readonly alive?: boolean | undefined;
  readonly captive?: ACaptivityAsTheReportGivesIt | null | undefined;
}
/** A captive whose ransom may still be paid. */
interface ACaptiveToRansom {
  readonly id: string | number;
  readonly name: string;
  readonly heldBy: string;
  readonly price: number;
  readonly lastTurn: number;
}

/** The realm's captives whose ransom may still be paid with the orders of the turn `turn`: not one past his last turn to
 *  pay, nor one whose price an older report doesn't give. */
export function theCaptivesWhoseRansomMayStillBePaid(
  heroes: readonly AHeroAsTheRansomPartReadsHim[],
  turn: number,
): ACaptiveToRansom[] {
  return heroes.flatMap(({ id, name, alive, captive }) =>
    alive !== false && captive?.price !== undefined && captive.lastTurn !== undefined && turn <= captive.lastTurn
      ? [{ id, name: name ?? 'a hero', heldBy: captive.realmName, price: captive.price, lastTurn: captive.lastTurn }]
      : [],
  );
}

/** How a Ransom button looks: as the block's other buttons do, filled while it is pressed. */
const theLookOfTheButton = (pressed: boolean) =>
  `font-family:'Cinzel',serif;font-size:.68rem;padding:5px 10px;border:1px solid #701010;background:${pressed ? '#701010' : 'transparent'};color:${pressed ? '#fff' : '#701010'};border-radius:2px;cursor:pointer`;
const theWordsOnTheButton = (pressed: boolean) => (pressed ? '✓ Ransom will be paid' : '⛓ Pay the Ransom');

/** The Ransom part, each button pressed where `chosen` names the captive ('' with no captive to ransom: no part). */
export function theRansomPartOfTheRealmsBlock(
  captives: readonly ACaptiveToRansom[],
  chosen: readonly string[],
): KcSafeHtml | '' {
  if (!captives.length) return '';
  return kcHtml`<div id="orders-ransoms">
        <div style="font-family:Cinzel,serif;font-size:.8rem;color:var(--ink);display:flex;align-items:center;gap:8px;padding:8px 0 4px;border-top:1px solid var(--parchment-dark);margin-top:8px">
          <span style="font-size:1rem">⛓</span><span style="font-weight:600">Ransom</span></div>
        ${captives.map((x) => {
          const pressed = chosen.includes(String(x.id));
          return kcHtml`<div style="padding:3px 0;font-size:.78rem;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center">
          <span><strong>${x.name}</strong>, held captive by ${x.heldBy}: ${x.price}g, payable until turn ${x.lastTurn}.</span>
          <button type="button" id="ransom-pay-${x.id}" aria-pressed="${pressed ? 'true' : 'false'}" onclick="pressTheRansomButton(${kcArg(String(x.id))})" style="${theLookOfTheButton(pressed)}">${theWordsOnTheButton(pressed)}</button>
        </div>`;
        })}
        <div style="font-size:.72rem;color:#3a3224">A ransom is paid as this turn starts. The hero then stands in your home province, and gives orders again the turn after. Unpaid by the end of his last turn, he is released.</div>
      </div>`;
}

/** Presses the captive's Ransom button, or lets it out again. It is a change on the orders column like any other, so the
 *  treasury ledger is drawn again. */
export function pressTheRansomButton(heroId: string): void {
  const button = document.getElementById(`ransom-pay-${heroId}`);
  if (!button) return;
  const pressed = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(pressed));
  button.style.cssText = theLookOfTheButton(pressed);
  button.textContent = theWordsOnTheButton(pressed);
  button.dispatchEvent(new Event('change', { bubbles: true }));
}
