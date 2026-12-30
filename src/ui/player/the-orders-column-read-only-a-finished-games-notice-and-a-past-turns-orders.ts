// The orders column when no orders can be given (batch "the report and the map"): once the game is over the live
// order form is gone and the column says so (R-513), and a past turn shows the orders the realm sent that turn
// (R-514). Both are drawn in a container of its own, `#orders-read-only`,
// beside the live form's card and never inside it, so the live form's fields and anything typed into them are left as
// they were.
import { kcHtml, type KcSafeHtml } from '../shared/kc-safe.ts';
import { theElementWithTheId } from '../shared/the-pages-element-with-the-id.ts';
import { isAList } from '../shared/a-value-of-any-kind-read-as-javascript-reads-it.ts';
import { KC_SEASONS } from '../../content/kingdoms-call-data.ts';
import {
  THE_STATES_TWO_REALMS_STAND_IN,
  THE_TREAT_DECLARATION,
} from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { refreshOrdersVisibility } from './dispatches.ts';
import { DUEL_STANCES, tacticLabel } from './move-analysis.ts';

/** Whether the report now open is a finished game's: set as a report opens, read on coming back from a past turn. */
let theOpenGameIsOver = false;
export function theOpenGameIsOverNow(over: boolean) {
  theOpenGameIsOver = over;
}

/** The orders column shows the live order form. */
function theOrdersColumnShowsTheLiveForm() {
  theElementWithTheId('orders-read-only', HTMLElement).style.display = 'none';
  theElementWithTheId('orders-card', HTMLElement).style.display = 'block';
  refreshOrdersVisibility(true); // live turn: orders available; on desktop the desk tab decides display
}

/** The orders column shows `view`, read only, in place of the live form (which is hidden, not emptied). */
function theOrdersColumnShowsReadOnly(view: KcSafeHtml) {
  theElementWithTheId('orders-card', HTMLElement).style.display = 'none';
  const readOnly = theElementWithTheId('orders-read-only', HTMLElement);
  readOnly.innerHTML = String(view);
  readOnly.style.display = 'block';
  refreshOrdersVisibility(true); // the Orders tab stays: it has something to read
}

/** The orders column for the live turn: the order form, or, once the game is over, the notice that it is (R-513). */
export function theOrdersColumnShowsTheLiveTurn() {
  if (!theOpenGameIsOver) {
    theOrdersColumnShowsTheLiveForm();
    return;
  }
  theOrdersColumnShowsReadOnly(kcHtml`<h2 style="margin:0;padding:8px 0">⚜ Orders</h2>
    <div class="msg-info"><strong>The game is over.</strong> No more orders can be sent. Past turns' orders stay readable: choose a turn above.</div>`);
}

// ── A PAST TURN'S ORDERS, AS SENT (R-514) ────
// The GM page copies the orders each realm gave for a turn onto the realm's snapshot of that turn's result
// (`ordersGiven`, src/ui/gm/turn-shell.ts), since the realm's own row is cleared when the turn runs. The orders given
// while a realm read the report of the turn viewed are therefore on the NEXT snapshot, which the report screen hands
// in here as `next`. Heroes, provinces and realms are named from the report viewed, as they were that turn.

const isARecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const theFieldOf = (value: unknown, key: string): unknown => (isARecord(value) ? value[key] : undefined);
const theListOf = (value: unknown): readonly unknown[] => (isAList(value) ? value : []);
const inWords = (value: unknown): string =>
  typeof value === 'string' ? value : typeof value === 'number' ? String(value) : '';
/** The name of the one of `list` whose `key` reads as `id`, or no words. */
const theNameOfTheOne = (list: unknown, key: string, id: string): string =>
  inWords(
    theFieldOf(
      theListOf(list).find((one) => inWords(theFieldOf(one, key)) === id),
      'name',
    ),
  );

/** The id of a card the form adds for a hero not yet the realm's: hired, raised or charmed this turn. */
const A_PRE_ORDER_CARD = /^(hired|resurrect|charm)_(\d+)_via_.+_ph(\d+)$/;
const THE_PRE_ORDER_KINDS: Readonly<Partial<Record<string, string>>> = {
  hired: 'newly hired',
  resurrect: 'if raised',
  charm: 'if charmed',
};

/** A hero the report viewed doesn't list among the realm's own, by his id: one it saw, could hire or knew fallen. */
function theNameOfAHeroTheReportKnows(viewed: unknown, id: string): string {
  return (
    theNameOfTheOne(theFieldOf(viewed, 'characters'), 'id', id) ||
    theNameOfTheOne(theFieldOf(viewed, 'visibleChars'), 'id', id) ||
    theNameOfTheOne(
      Object.values(
        isARecord(theFieldOf(viewed, 'provinceOrderData')) ? (theFieldOf(viewed, 'provinceOrderData') ?? {}) : {},
      ).flatMap((province) => theListOf(theFieldOf(province, 'availableHeroes'))),
      'id',
      id,
    ) ||
    theNameOfTheOne(theFieldOf(viewed, 'knownDeadHeroes'), 'id', id) ||
    theNameOfTheOne(theFieldOf(viewed, 'graveyard'), 'id', id) ||
    'A hero'
  );
}

/** An order's target as the form sent it, in words: a province or a hero by its name that turn, a direction as it is,
 *  and anything else as sent. */
function theTargetInWords(target: string, viewed: unknown): string {
  if (target.startsWith('prov:')) {
    const provinces = theFieldOf(theFieldOf(viewed, 'worldMeta'), 'provinces');
    return theNameOfTheOne(provinces, 'id', target.slice(5)) || `province ${target.slice(5)}`;
  }
  if (target.startsWith('char:')) return theNameOfAHeroTheReportKnows(viewed, target.slice(5));
  if (target.startsWith('dir:')) return target.slice(4);
  return target;
}

/** One season's line of a hero's orders: Defend where he was given none. */
function aSeasonsOrder(season: string, order: unknown, viewed: unknown) {
  const action = inWords(theFieldOf(order, 'action'));
  if (!action || action === 'Defend' || action === 'defend')
    return kcHtml`<div style="font-size:.78rem;padding:2px 0;color:var(--stone)">${season}: <em>Defend</em></div>`;
  const target = theTargetInWords(inWords(theFieldOf(order, 'target')), viewed);
  const extra = inWords(theFieldOf(order, 'extra'));
  return kcHtml`<div style="font-size:.78rem;padding:2px 0">${season}: <strong>${action}</strong>${target ? ` — ${target}` : ''}${extra ? ` (${extra})` : ''}</div>`;
}

/** A hero's encounter plan as sent: his tactics in order, his answer to a duel, his notes and his alignment's choices. */
function aHerosPlan(plan: unknown) {
  if (!isARecord(plan)) return '';
  const tactics = theListOf(plan['tactics'])
    .map((code) => tacticLabel(inWords(code)).split(' — ')[0] ?? '')
    .filter(Boolean);
  const stance = inWords(plan['duelStance']);
  const stanceInWords = (DUEL_STANCES.find((d) => d.code === stance)?.label.split(' — ')[0] ?? '') || stance;
  const notes = inWords(plan['notes']);
  const victorsChoice = inWords(plan['victorsChoice']);
  const lines = [
    tactics.length ? `If attacked: ${tactics.join(', then ')}` : '',
    stanceInWords ? `Duels: ${stanceInWords}` : '',
    victorsChoice ? `Victor's choice: ${victorsChoice}` : '',
    plan['takeCaptives'] === true ? 'Takes captives' : '',
    notes ? `Notes: ${notes}` : '',
  ].filter(Boolean);
  return kcHtml`${lines.map((line) => kcHtml`<div style="font-size:.74rem;padding:1px 0;color:var(--stone)">${line}</div>`)}`;
}

/** A hero's card: his name that turn, his five orders and his plan. A card for a hero hired, raised or charmed this
 *  turn has no order up to the season that brings him. */
function aHerosOrdersAsSent(
  how: { readonly mark: string; readonly name: string; readonly note?: string; readonly from?: number },
  orders: unknown,
  plan: unknown,
  viewed: unknown,
) {
  const given = theListOf(orders);
  return kcHtml`<div style="margin-bottom:12px;border:1px ${how.note ? 'dashed' : 'solid'} var(--stone);border-radius:3px;overflow:hidden">
      <div style="font-family:Cinzel,serif;font-size:.85rem;padding:6px 10px;background:var(--parchment-dark)">${how.mark} ${how.name}${how.note ? kcHtml` <span style="font-size:.68rem;color:var(--stone)">(${how.note})</span>` : ''}</div>
      <div style="padding:6px 10px">
        ${KC_SEASONS.map((season, ph) =>
          how.from !== undefined && ph <= how.from
            ? kcHtml`<div style="font-size:.78rem;padding:2px 0;color:var(--stone)"><em>${season}: —</em></div>`
            : aSeasonsOrder(season, given[ph], viewed),
        )}
        ${aHerosPlan(plan)}
      </div>
    </div>`;
}

/** What the realm declared, chose and called beside its heroes' orders: the declarations by realm, the research kept,
 *  the reckoning, a concession and the ransoms paid. */
function theRealmsOwnOrdersAsSent(given: Readonly<Record<string, unknown>>, viewed: unknown) {
  const known = theFieldOf(theFieldOf(viewed, 'diplomacy'), 'known');
  const declarations = Object.entries(isARecord(given['diplomacy']) ? given['diplomacy'] : {}).map(
    ([realm, declared]) => {
      const name =
        theNameOfTheOne(theFieldOf(viewed, 'allKingdoms'), 'index', realm) ||
        theNameOfTheOne(known, 'index', realm) ||
        `Realm ${realm}`;
      const stood = theFieldOf(
        theListOf(known).find((one) => inWords(theFieldOf(one, 'index')) === realm),
        'relation',
      );
      const inWordsDeclared =
        declared === THE_STATES_TWO_REALMS_STAND_IN.atWar
          ? stood === THE_STATES_TWO_REALMS_STAND_IN.allied
            ? 'Break Alliance'
            : 'Declare War'
          : declared === THE_TREAT_DECLARATION
            ? stood === THE_STATES_TWO_REALMS_STAND_IN.atWar
              ? 'Propose Peace'
              : 'Propose Alliance'
            : inWords(declared);
      return `${name}: ${inWordsDeclared}`;
    },
  );
  const research = Object.entries(isARecord(given['discoveryChoices']) ? given['discoveryChoices'] : {}).map(
    ([key, kept]) => {
      const pair = theListOf(theFieldOf(viewed, 'pendingDiscoveryChoices')).find(
        (one) => inWords(theFieldOf(one, 'key')) === key,
      );
      return `Research kept: ${theNameOfTheOne(theFieldOf(pair, 'options'), 'id', inWords(kept)) || 'a discovery'}`;
    },
  );
  const ransoms = theListOf(given['payRansoms']).length;
  const lines = [
    ...declarations,
    ...research,
    given['callReckoning'] === true ? 'The reckoning was called.' : '',
    ransoms ? `Ransoms paid: ${String(ransoms)}` : '',
    given['concede'] === true ? 'Your realm conceded the game.' : '',
  ].filter(Boolean);
  if (!lines.length) return '';
  return kcHtml`<div style="margin-bottom:12px;border:1px solid var(--stone);border-radius:3px;overflow:hidden">
      <div style="font-family:Cinzel,serif;font-size:.85rem;padding:6px 10px;background:var(--parchment-dark)">⚜ Your realm</div>
      <div style="padding:6px 10px">${lines.map((line) => kcHtml`<div style="font-size:.78rem;padding:2px 0">${line}</div>`)}</div>
    </div>`;
}

/** The orders a snapshot holds as the realm sent them for the turn `label`, parsed: `'none'` where the realm gave
 *  none the turn took (none at all, or ones written for another turn, which the turn refuses), `'not kept'` where the
 *  snapshot has none to show (a turn run before they were kept, a snapshot that is missing, or orders no one can
 *  read). */
function theOrdersASnapshotHolds(
  next: unknown,
  label: number,
): Readonly<Record<string, unknown>> | 'none' | 'not kept' {
  if (!isARecord(next) || !Object.hasOwn(next, 'ordersGiven')) return 'not kept';
  let given: unknown = next['ordersGiven'];
  if (given === null || given === '') return 'none';
  if (typeof given === 'string') {
    try {
      given = JSON.parse(given);
    } catch {
      return 'not kept';
    }
  }
  if (!isARecord(given)) return 'not kept';
  const forTurn = given['forTurn'];
  if (forTurn !== undefined && forTurn !== null && forTurn !== label) return 'none';
  return given;
}

/** The orders column for a past turn: the orders the realm sent that turn, read only, or why there are none to show.
 *  `label` is the turn as the player knew it, `viewed` the report of that turn, `next` the snapshot after it. */
export function theOrdersColumnShowsAPastTurnsOrders(label: number, viewed: unknown, next: unknown) {
  const heading = kcHtml`<h2 style="margin:0;padding:8px 0">⚜ Orders — Turn ${label}</h2>`;
  const given = theOrdersASnapshotHolds(next, label);
  if (given === 'not kept' || given === 'none') {
    theOrdersColumnShowsReadOnly(
      kcHtml`${heading}<div class="msg-info">${given === 'none' ? 'No orders were sent for this turn.' : "Orders weren't kept for this turn."}</div>`,
    );
    return;
  }
  const orders = given['orders'];
  const plans = given['encounterPlans'];
  const arrangement = theListOf(given['heroOrder']).map(inWords);
  const placeOf = (hero: unknown): number => {
    const at = arrangement.indexOf(inWords(theFieldOf(hero, 'id')));
    return at < 0 ? arrangement.length : at;
  };
  // (a hero held captive that turn gave no orders: he has no card)
  const isCaptive = (hero: unknown) => isARecord(theFieldOf(hero, 'captive'));
  const theHeroesThatTurn = theListOf(theFieldOf(viewed, 'characters'));
  const captives = theHeroesThatTurn.filter(isCaptive).map((hero) => inWords(theFieldOf(hero, 'id')));
  const heroes = theHeroesThatTurn
    .filter((hero) => theFieldOf(hero, 'alive') !== false && !A_PRE_ORDER_CARD.test(inWords(theFieldOf(hero, 'id'))))
    .filter((hero) => !isCaptive(hero))
    .toSorted((a, b) => placeOf(a) - placeOf(b));
  const listed = new Set([...heroes.map((hero) => inWords(theFieldOf(hero, 'id'))), ...captives]);
  const others = Object.keys(isARecord(orders) ? orders : {}).filter((id) => !listed.has(id));
  theOrdersColumnShowsReadOnly(kcHtml`${heading}
    <div style="font-size:.76rem;color:var(--stone);padding:0 0 8px">The orders your realm gave this turn, as sent. Read only.</div>
    ${theRealmsOwnOrdersAsSent(given, viewed)}
    ${heroes.map((hero) => {
      const id = inWords(theFieldOf(hero, 'id'));
      return aHerosOrdersAsSent(
        { mark: theFieldOf(hero, 'isKing') ? '👑' : '⚔', name: inWords(theFieldOf(hero, 'name')) || 'A hero' },
        theFieldOf(orders, id),
        theFieldOf(plans, id),
        viewed,
      );
    })}
    ${others.map((id) => {
      const card = A_PRE_ORDER_CARD.exec(id);
      return aHerosOrdersAsSent(
        card
          ? {
              mark: '⚔',
              name: theNameOfAHeroTheReportKnows(viewed, card[2] ?? ''),
              note: THE_PRE_ORDER_KINDS[card[1] ?? ''] ?? '',
              from: parseInt(card[3] ?? '0'),
            }
          : { mark: '⚔', name: theNameOfAHeroTheReportKnows(viewed, id) },
        theFieldOf(orders, id),
        theFieldOf(plans, id),
        viewed,
      );
    })}`);
}
