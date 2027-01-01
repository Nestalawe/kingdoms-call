import {
  isAMarchOrderedOnlyIfWon,
  theTakeCaptivesTheFormSends,
} from '../../shared/the-engines-rules-the-player-portal-shares.ts';
import { kcHtml } from '../shared/kc-safe.ts';
import { thePagesDb } from './startup.ts';
import { SEASONS } from './items-and-heroes.ts';
import { collectMessages, SIGNED_OUT_MID_LOAD } from './init.ts';
import { thePlayerIsSignedOut } from './game-lists.ts';
import { setMobileView } from './layout.ts';
import { currentHeroOrderP } from './move-analysis.ts';
import { bulletizeDesc } from './map-symbols.ts';
import { UNIT_ABILITIES } from '../../content/unit-abilities-their-names-numbers-and-words.ts';
import {
  getOrderExtra,
  getOrderTarget,
  predictedLocation,
  theRansomsTheFormPays,
  theValueOfAField,
  theValueOfThePagesField,
} from './the-orders-the-form-holds-handed-to-its-forecasts.ts';
import {
  inWords,
  theFieldOrNoWords,
  theWordsAFieldHolds,
} from './the-order-forms-forecast-where-a-hero-stands-what-he-carries-and-leads.ts';
import { theElementWithTheId } from '../shared/the-pages-element-with-the-id.ts';
import type { TheRealmsSeatAsThePageHoldsIt } from './map.ts';
import { thisOrElse } from '../shared/a-value-of-any-kind-read-as-javascript-reads-it.ts';

/** The realm's seat the page holds now (`currentGamePlayer`), read again after an await: another handler may have
 *  changed it meanwhile, which the compiler's narrowing of a global doesn't see. */
function theSeatOpenNow(): TheRealmsSeatAsThePageHoldsIt | null | undefined {
  return currentGamePlayer;
}

// ══ THE NEW PLAYER'S BRIEFING — RACE, ALIGNMENT, TEMPER ═══════════════════════════════════
// STANDING RULE (a maintainer's decision of 27 September): these three boxes are the ONLY thing most players
// read before committing to a realm for a whole game, and they are the first thing that goes stale. Keep them
// SHORT — the main things a newcomer needs to choose — and update them in the SAME change as any
// rule they describe. The deep detail lives in the rulebook; this is the shop window.
export function updateAlignmentDesc() {
  const sel = document.getElementById('join-alignment');
  const desc = document.getElementById('join-alignment-desc');
  if (!(sel instanceof HTMLSelectElement) || !desc) return;
  // Alignment decides your realm's signature order, its battle fervour, and which heroes will
  // serve you (the further a hero's own alignment sits from yours, the more they cost; Divine and
  // Undead will never serve one another). Only ONE realm per game may be Divine, and one Undead.
  // Each description is words, none empty: `?? ''` gives what `|| ''` gave.
  const DESCS: Readonly<Partial<Record<string, string>>> = {
    Divine:
      "✨ **Divine:** The holy crown. Your heroes' trained White Magic counts one level higher. Any hero of yours with White Magic 2+ may **Consecrate** a province beside your capital or your holy ground, for 5g each. Your armies smite the unholy: ×1.5 against Evil, ×1.75 against Undead, and fight ×1.5 defending holy ground, where the dead of a battle leave no grave. Your king may **Proclaim Crusade** against a realm at war, for 10% of your income each turn: your armies fight it at ×1.5, your heroes have +10% to catch its heroes they hunt and fight its heroes at Melee +1, blows 25% harder, and the land you take from it is holy ground at once (**End Crusade** ends it). Consecrate provinces: +30% tax (Tithes), and companies of your own peoples recruited on consecrated ground muster as Veterans. A fallen hero, your king too, returns to life at the start of the next turn, on consecrated ground — no other realm can do that — unless he was slain on blighted land, or a hero of an Undead realm slew him and bound his soul (until that realm's king falls). Blighted or desecrated land can never be consecrated. Your creed gives your armies no fanatical zeal of its own: only your realm's discoveries can stir it. Will not hire Undead heroes, and dark ones cost extra. One Divine realm per game.",
    Good: "⚔ **Good:** The steady defender. Your heroes' trained Tactical counts one level higher. Fellowship of the Table: in a battle, each companion with Tactical 1 or more beside him adds 1 to the commander's Tactical, and a hero struck down by another hero with a companion beside him is not slain: his companions carry him off the field with 1 HP, though he loses a magic item to his foe; against a lair's guardians he adds half his best companion's Melee; and a Rest with a companion heals double. Shield of the Realm: companies garrisoned in your own provinces draw half wages and fight ×1.5 defending them, and a host on Defend answers an attack on your land as far as 2 provinces away. After each battle won, a hero's Victor's Choice: the best beaten company joins him for half its price, or 3g for each beaten company, or his best fallen company lives. Swear a Vow: each hero may take one of five vows for life, each granting him something and forbidding him something. Lend the King's Arm: once a turn, your king lends a hero his level in a skill until the turn's end, added to the hero's own, for what he does with it and his mastery perks (never a mastery order); wages and fame keep their own. Watch-fires: as far as 2 provinces from your land, where you have been before, you see every other realm's hero and every local chieftain leading companies, with his host's size, and a hero's best skill once you have met his realm. Loyal hearts: no Charm can take your heroes, and they stay even unpaid. You may not ally with an Evil or Undead realm, though you may make peace. Shared sight: you and your ally see what the other sees of a realm you are both at war with. Defend your ally's land: your hosts on Defend answer an attack on your ally's provinces too, and your hosts and your ally's join, or lead, the defence of each other's provinces: leading it, they fight at ×1.25 in the defence of each other's provinces. Gifts of friendship: you and each ally earn gold every turn you stay allied, 2g the first turn allied, rising 2g each turn after. A just war: their hosts fight at ×1.25 against a realm that declared war on them or their ally. Your creed gives your armies no fanatical zeal of its own: only your realm's discoveries can stir it. Heroes of most alignments are cheap to hire. A forgiving choice.",
    Druidic:
      "🌿 **Druidic:** The wild crown. Your king starts with Druid +1. Your heroes' trained Druid counts one level higher, and from Druid 1 they lead 2 more beasts than their Druid. A host's Creatures draw half wages in forest and jungle, and each hero in a people's province earns 1g a turn for each 2 Druid levels. A hero of yours in forest or jungle heals half his most HP at each turn's end. Your king may take the **Hidden Paths**: until the next turn's orders, his host is hidden in forest and jungle from a realm's border and its watch-fires. Your heroes with Druid 3 or more may **Grow the Wild**: plains or desert you hold becomes forest or jungle, for good, for 5g. Your heroes lead **Creature** armies (thunderbirds, ents, bears, giants, unicorns, mammoths, rocs, whales and great turtles) by their Druid, as in every realm, and each level of Druid above the need of a beast adds +40% to it; beyond those 2 more, a hero leads at most as many beasts as his Druid level, and none at Druid 0. Your creed gives your armies no fanatical zeal of its own: only your discoveries can stir it. Every company of yours fights at ×1.5 in forest and jungle, and your host fights at ×1.5 attacking an unclaimed Creature province. Your home province is always forest or jungle.",
    Neutral:
      "⚖ **Neutral:** The merchant crown, and the easiest to learn. Your heroes' trained Sage counts one level higher. **Guilds:** trained Spy and Thief count one level higher and rise at double the chance. **Open ranks:** every humanoid company fights at ×1.2, whatever its race, and your heroes lead any people with no Druid. **Condottieri:** bands you hire fight at ×1.5, ×1.75 against beasts. **Deserters turn mercenary:** foes you beat who would disband become bands for hire. **The League hires best:** bands cost you half, join a tier higher, and drift towards your capital. **Markets: +20% tax from every province**, the cheapest heroes in the world (2–3g whatever their alignment, plus the premium any realm pays for a skilled hero). **Broker** lets the king hire a distant wandering hero, or buy a spy report on any province you hold, have visited or have explored, without leaving home. **Trade Pact** lets any hero buy the humanoid land he stands in, 2g a point of tax, or 3g if another realm holds it, and its holder gets half; with no battle. **Ransom:** your heroes take the enemy heroes they strike down captive, never a king; their realms may ransom them in the 3 turns after. **Embargo** lets the king squeeze a realm you have met: less tax, dearer beasts.",
    Pagan:
      "\u{1F525} **Pagan:** The old gods, for a price. Your heroes' trained Explorer counts one level higher. King starts with Explorer +1. At a woken ritual site of your gods or an ally's you may **Perform Rite**: the **Wild Hunt** binds two of the beasts of a wild province (the site's own, or one beside it) to your host — the only way to field Creatures or Monsters with no Druid magic — or the **Rite of Blood** sacrifices units to make an equal number far better. The **Rite of Awakening** wakes the ritual site of a province you hold for 5g: sacred to your gods, it pays you 3g every turn. A ritual site is found by exploring, as a lair is: holding its province does not show it, and an unfound one cannot be woken; the one beside your capital is known to you from the start. The **Rite of Supplanting** takes one sacred to a Pagan realm not your ally for 5g. The **Rite of the Ley**, free, steps a hero and his host to another woken site of your gods or an ally's, arriving as a march would. **Call the Mist** (king): to the turn's end, every host and garrison at and beside your woken sites is hidden from realms not your allies (only Clairvoyance sees through; each still sees its own land). **The ancestors' watch**: you see where each of your fallen heroes lies, and beside, until he is raised, and meet the realms you see there. **Favour of the Old Gods**: +10% strength a point of Favour for every company of yours, 1 point for each ritual-site province you hold whose site you have found and 1 more for each one woken for your gods. **Ground of the Old Gods**: at least ×1.5 defending a ritual-site province you hold, in place of Favour if higher. **Blood Harvest**: you earn +2g for every enemy unit you destroy in a victory, and for each a 50% chance that one of the victor's companies rises a tier.",
    Evil: "💀 **Evil:** The tyrant. Your king starts with Druid +1, and your heroes lead **Monster** armies (trolls, basilisks, manticores, dragons, krakens) by their Druid, as any realm's, and from Druid 1 lead 2 more beasts than their Druid; a Monster lifts the whole force to ×1.5 attacking, ×1.25 defending, and any force fights at ×1.5 in Monster country. Every win leaves the enemy in **Terror** (−10% a stack when you or your allies attack them, each stack for three turns, or until the province changes hands), and each terrorised province pays you 1g a turn; your heroes **Spread Dread** where they stand. Once a turn your king may lead a **Night Attack** on a province next door: no volley and no help from a host on Defend meet him, and the enemy commander's Tactical counts half.",
    Undead:
      "💀 **Undead:** The deathless. Your heroes' trained Necromancy counts one level higher, and each barrow held adds one more. A barrow is found by exploring, as a lair is, and gives you nothing until your realm has found it; the one near your capital is known to you from the start. King starts with Necromancy +1 and 2 skeletal companies and no others. Skeletal armies cost just 1g, need no Druid skill, and the dead fear nothing: skeletal companies fight at ×1.5 when led. Once a turn your king may **Bind the Bones**: each skeletal company with him rises a tier, up to Crack, for 2g a company. Your heroes may **Blight the Land** of a province you hold, for good, for 3g: it pays 1 tax, but each blighted province pays you an extra 5g a turn (6g in all). Your slain king rises again at a barrow you hold, and your heroes bind the souls of the Divine heroes they slay. Holy ground you take is never holy again. Will not hire Divine heroes. One Undead realm per game.",
  };
  desc.innerHTML = String(bulletizeDesc(DESCS[sel.value] ?? ''));
}

export function unitAbilityText(type: string): string {
  // Each ability is words, none empty: `?? ''` gives what `|| ''` gave.
  const abilities: Readonly<Partial<Record<string, string>>> = UNIT_ABILITIES;
  return abilities[type] ?? '';
}
// the unit ability descriptions were removed from the map pop-ups; instead they surface as a hover
// tooltip on the unit's icon+label wherever units are listed in Your Realm and Your Provinces. Only
// wraps when the unit actually has an always-on ability. Item 1: magic-item lore — the engine
// attaches `lore` (a short narrative that states the effect in plain words) to every item in the
// report; hovering the item's name shows it, like a unit's ability tip.
export function itemLoreTip<Inner>(it: unknown, inner: Inner): Inner {
  // the description is printed after every item, so the item shows no hover pop-up.
  return inner;
}
// ── "Acquired this turn" ────
// A pack says nothing about when each piece was won, so a relic taken from a lair this turn would read
// exactly like one carried since the founding. The GM report flags every item that was not in the
// character's pack when the turn began (buildTurnReport → acquiredThisTurn); this prints that flag
// as a small badge (🆕) at the START of the item's line, in the Chronicle and in the orders form alike.
export function itemAcquiredTagP(it: unknown) {
  if (!it || !Reflect.get(Object(it), 'acquiredThisTurn')) return '';
  return kcHtml`<span title="Acquired this turn" style="display:inline-block;font-size:.7rem;color:#123008;background:#eaf5e2;border:1px solid #5d8a3c;border-radius:2px;padding:0 5px;margin-right:5px;vertical-align:1px;white-space:nowrap">🆕 Acquired this turn</span>`;
}
export function unitAbilityTip(type: string, inner: unknown) {
  const ab = unitAbilityText(type);
  if (!ab) return inner;
  return kcHtml`<span title="${ab}" style="cursor:help;border-bottom:1px dotted var(--stone)">${inner}</span>`;
}

export function updateRaceDesc() {
  const sel = document.getElementById('join-race');
  const desc = document.getElementById('join-race-desc');
  if (!(sel instanceof HTMLSelectElement) || !desc) return;
  // Race decides which troops your home province can raise. Each people's own racial abilities are set aside for now
  // (R-431), and each box says so (R-062: the boxes change with the rule).
  // Two rules apply to everybody: a commander leading troops of their OWN race fights at +20% and
  // needs no Druid skill for them, and the two ancient feuds (Human↔Orc, Elf↔Dwarf) cost a
  // commander 20% when leading the rival kin's troops.
  // Each description is words, none empty: `?? ''` gives what `|| ''` gave.
  const DESCS: Readonly<Partial<Record<string, string>>> = {
    Human:
      "🛡 **Human:** The all-rounders — the widest choice of troops (Levies and sturdy Men-at-Arms, Longbows, the best horse in the game) and the strongest navy (the Galleons). No terrain is closed to them. Feud with Orcs. The easiest race to play. The peoples' own racial abilities are set aside for now; new ones are coming.",
    Elven:
      "🏹 **Elven:** Archers and woodsmen. Swift Eagle Riders scout and strike, and Stag Riders are at home among the trees and take a flank there. Weakest in the open. Feud with Dwarves. The peoples' own racial abilities are set aside for now; new ones are coming.",
    Dwarven:
      "⛏ **Dwarven:** The anvil. Mountain Guns and armoured Ironclads hit very hard, and Ironhoof Rams are the one cavalry sure-footed in the mountains. Slow to march. Feud with Elves. The peoples' own racial abilities are set aside for now; new ones are coming.",
    Orcish:
      "⚔ **Orcish:** The horde. Cheap, fast troops you can afford in numbers — Goblin Hordes (two a turn), Black Arrows, Warg Riders, Berserkers and flying Wyvern Riders. Quality is poor; you win by numbers and speed. Feud with Humans. The peoples' own racial abilities are set aside for now; new ones are coming.",
  };
  desc.innerHTML = String(bulletizeDesc(DESCS[sel.value] ?? ''));
}

export function updateTemperDesc() {
  const sel = document.getElementById('join-temper');
  const desc = document.getElementById('join-temper-desc');
  if (!(sel instanceof HTMLSelectElement) || !desc) return;
  // Temper is how your KING behaves in personal combat — duels, lair guardians, ambushes. It does
  // nothing in army battles. It is the single biggest factor in whether your king survives.
  // Each description is words, none empty: `?? ''` gives what `|| ''` gave.
  const DESCS: Readonly<Partial<Record<string, string>>> = {
    Berserk:
      '🔥 **Berserk:** The hammer. +18% to hit and +3 damage in melee — far the hardest hitter — and shrugs off 12% of every blow and arrow. But enemies hit them 10% more easily, and they fight on until nearly dead. The most likely of all to be killed.',
    Brave:
      '🦁 **Brave:** The soldier. Good at everything (+12% melee, +8% archery, +1 damage) and, once per fight, **Second Wind**: when first badly wounded they recover about a quarter of their health. No weakness. The safe default.',
    Cautious:
      '🧭 **Cautious:** The survivor. Enemies are 14% less likely to hit them (and can never beat 66% however skilled), every melee blow that does land does 2 less damage, and a missed attack draws a **40% riposte**. No attack bonus — they win by outlasting. The hardest king to kill.',
    Cowardly:
      '🏃 **Cowardly:** The archer and the spy. +22% archery, +15% to Steal, best in the game at breaking off and fleeing, and if struck down they may beg for mercy and be spared. Poor with a blade. The sensible choice for a king you cannot afford to lose.',
  };
  desc.innerHTML = String(bulletizeDesc(DESCS[sel.value] ?? ''));
}

// ── SUBMIT-WRAP MARKUP — ONE SOURCE OF TRUTH ────
// The submit buttons are torn down and rebuilt in four different situations (past-turn view,
// by hand at each site, which is how the "Submit Anyway / Go Back" pair ended up somewhere else on
// the page from the button they replace. Everything now routes through these two helpers so the
// whole submit control stays in the sticky bottom block, together, at all times.
export function normalSubmitWrapHtml(verb: string) {
  const turn = (currentReport?._liveTurn ?? 0) || (currentReport?.turn ?? 0) || 1;
  return kcHtml`
    <button class="btn btn-ghost" onclick="doSaveOrders()" style="flex:0 0 auto;padding:10px 16px">💾 Save Draft</button>
    <button class="btn btn-crimson btn-full" id="submit-btn" onclick="submitOrders()" style="flex:1;padding:12px;font-size:.85rem">
      ${verb || 'Submit'} Orders for Turn ${turn}
    </button>`;
}
// ── SUBMITTED-STATE INDICATOR ────
// The "✓ Orders submitted" pill was written ONCE when a report opened and never revised, so every
// path that un-submits a turn in the database left it standing: Revise Orders, and — the one that
// actually misleads — saving a draft after hitting Resubmit, which writes orders_submitted=false
// while the pill still claims the orders are in. This is the single place the flag and its
// indicator are changed together; call it instead of touching either by hand.
export function setOrdersSubmittedUI(submitted: unknown) {
  if (currentGamePlayer) currentGamePlayer.orders_submitted = !!submitted;
  const pill = document.getElementById('report-status-pill');
  if (pill)
    pill.innerHTML = submitted
      ? '<span class="pill pill-blue">✓ Orders submitted</span>'
      : '<span class="pill pill-amber">⏳ Orders needed</span>';
}

export function restoreSubmitWrap(verb: string): void {
  const w = document.getElementById('orders-submit-wrap');
  if (!w) return;
  w.innerHTML = String(normalSubmitWrapHtml(verb));
  w.style.display = 'flex';
  w.style.gap = '8px';
}

export function cancelSubmit() {
  theElementWithTheId('orders-msg', HTMLElement).innerHTML = '';
  restoreSubmitWrap('Submit');
}

/** Shows a save of the orders refused in the order form's message line: in the database's words, or, to a player who is
 *  signed out, in R-294's. The form stays as it is, so nothing typed is lost. */
export async function showTheRefusalOfASaveInTheOrderForm(message: string): Promise<void> {
  const words = (await thePlayerIsSignedOut()) ? SIGNED_OUT_MID_LOAD : `Error: ${message}`;
  theElementWithTheId('orders-msg', HTMLElement).innerHTML = String(kcHtml`<div class="msg-error">${words}</div>`);
}

/** What an order's line adds for a Move or a Forced March whose box "only if I won the battle before it" is ticked (R-582), so the
 *  orders as sent say it wherever they are read. */
function theWordsOfAMarchOrderedOnlyIfWon(action: unknown, extra: unknown): string {
  if (action !== 'Move' && action !== 'Forced March') return '';
  return isAMarchOrderedOnlyIfWon(inWords(extra)) ? ' — only if I won the battle before it' : '';
}

export async function doSaveOrders(): Promise<void> {
  const chars = currentReport?.characters ?? [];
  const orders: Partial<Record<string, unknown>> = {};
  const encounterPlans: Partial<Record<string, unknown>> = {};
  chars.forEach((c) => {
    orders[c.id] = SEASONS.map((_, ph) => {
      const action = theFieldOrNoWords(theValueOfThePagesField(`po-action-${String(c.id)}-${String(ph)}`));
      const target = getOrderTarget(c.id, ph);
      const extra = getOrderExtra(c.id, ph);
      return {
        action,
        target,
        extra,
        desc:
          inWords(action) + (target ? ' — ' + inWords(target) : '') + theWordsOfAMarchOrderedOnlyIfWon(action, extra),
      };
    });
    const tacHidden = document.getElementById(`ep-tactics-${String(c.id)}`);
    const notesEl = document.getElementById(`ep-notes-${String(c.id)}`);
    const preSchool = theWordsAFieldHolds(
      theFieldOrNoWords(theValueOfThePagesField(`ep-preschool-${String(c.id)}`)),
    ).toLowerCase();
    if (tacHidden instanceof HTMLInputElement) {
      const tacts = (tacHidden.value || 'ME').split(',').filter(Boolean);
      if (preSchool) tacts.push(`CS:${preSchool}`);
      encounterPlans[c.id] = {
        tactics: tacts,
        notes: theFieldOrNoWords(notesEl ? theValueOfAField(notesEl) : undefined),
        duelStance: thisOrElse(theValueOfThePagesField(`ep-duel-${String(c.id)}`), 'refuse'),
        victorsChoice: thisOrElse(theValueOfThePagesField(`ep-victors-choice-${String(c.id)}`), undefined),
        takeCaptives: theTakeCaptivesTheFormSends(theValueOfThePagesField(`ep-take-captives-${String(c.id)}`)),
      };
    }
  });
  const gp = currentGamePlayer;
  if (!gp?.id) {
    console.warn('doSaveOrders: no currentGamePlayer');
    return;
  }
  // Don't save if we're viewing a past turn report
  if (document.getElementById('prev-report-banner')?.style.display === 'block') {
    console.warn('doSaveOrders: blocked — viewing past turn report');
    return;
  }
  const kingSkills: Partial<Record<string, unknown>> = {};
  chars.forEach((c) => {
    if (c._isHeir)
      kingSkills[c.id] = {
        skills: c.skills ?? {},
        pending: thisOrElse(c._pendingSkillAllocation, 0),
        name: c.name ?? '',
        temper: c.temper ?? '',
        base: c._heirBase ?? c.skills ?? {},
      };
  });
  // Stamp the draft with the turn it belongs to, as a submission is — so neither this form nor the
  // GM engine can mistake last turn's draft for this turn's orders.
  const _draftTurn = (currentReport?._liveTurn ?? 0) || (currentReport?.turn ?? 0) || 1;
  const _payload = JSON.stringify({
    orders,
    encounterPlans,
    kingSkills,
    diplomacy: diploChoices,
    discoveryChoices,
    callReckoning: reckoningCall,
    concede: concedeGame,
    messages: collectMessages(),
    heroOrder: currentHeroOrderP(),
    ...theRansomsAsTheOrdersSendThem(chars),
    forTurn: _draftTurn,
  });
  // Saved for the turn the form shows: a form left open while the turn ran is refused, never saved onto the new turn.
  const { error: saveErr } = await thePagesDb.theOrders.saveThisRealmsDraft(String(gp.game_id), _draftTurn, _payload);
  if (saveErr) {
    await showTheRefusalOfASaveInTheOrderForm(saveErr.message);
    return;
  }
  if (currentGamePlayer) currentGamePlayer.orders = _payload; // keep the in-memory draft fresh for light re-renders
  // Saving a draft writes orders_submitted=false, so the turn is NOT submitted from this moment on
  // — the indicator has to say so, or a player who saves a draft after a Resubmit walks away
  // believing orders are with the GM when they are not.
  setOrdersSubmittedUI(false);
  const msg = document.getElementById('save-msg');
  if (msg) {
    msg.style.display = 'block';
    setTimeout(() => {
      msg.style.display = 'none';
    }, 3000);
  }
}

export async function doSubmitOrders(): Promise<void> {
  const chars = currentReport?.characters ?? [];
  const btn = document.getElementById('submit-btn');
  if (btn instanceof HTMLButtonElement) {
    btn.disabled = true;
    btn.textContent = 'Saving…';
  }

  // The turn the form shows: the database refuses the orders if the game has moved on since (or its deadline passed).
  const expectedTurn = (currentReport?._liveTurn ?? 0) || (currentReport?.turn ?? 0) || 1;
  if (!currentGamePlayer?.id) {
    theElementWithTheId('orders-msg', HTMLElement).innerHTML =
      '<div class="msg-error">Session error — please reload the page.</div>';
    restoreSubmitWrap('Submit');
    return; // rebuild a live #submit-btn (the Submit-Anyway path removed it)
  }

  const orders: Partial<Record<string, unknown>> = {};
  const encounterPlans: Partial<Record<string, unknown>> = {};
  chars.forEach((c) => {
    orders[c.id] = SEASONS.map((_, ph) => {
      const action = thisOrElse(theValueOfThePagesField(`po-action-${String(c.id)}-${String(ph)}`), 'Defend');
      const target = getOrderTarget(c.id, ph);
      const extra = getOrderExtra(c.id, ph);
      const _spyName =
        action === 'Spy' && inWords(theFieldOrNoWords(target)).startsWith('char:')
          ? ((currentReport?.visibleChars ?? []).find((x) => inWords(x.id) === inWords(target).slice(5))?.name ?? '') ||
            null
          : null;
      const desc =
        inWords(action) +
        (target &&
        action !== 'Move' &&
        action !== 'Defend' &&
        action !== 'Rest' &&
        action !== 'Spy' &&
        action !== 'Explore'
          ? ` — ${inWords(target)}`
          : '') +
        (_spyName ? ` — on ${_spyName}` : '') +
        theWordsOfAMarchOrderedOnlyIfWon(action, extra);
      // 2026-09-29: a Search Lair order names its lair by index within a province — send the province
      // this form was written for, so the engine never searches a different lair if the move there fails.
      if (action === 'Search Lair' || action === 'Search Feature') {
        const _pl = predictedLocation(c.id, ph);
        if (_pl?.id != null) return { action, target, extra, desc, prov: _pl.id };
      }
      return { action, target, extra, desc };
    });
    // Collect encounter plan
    const tacHidden = document.getElementById(`ep-tactics-${String(c.id)}`);
    const notesEl = document.getElementById(`ep-notes-${String(c.id)}`);
    const preSchool = theWordsAFieldHolds(
      theFieldOrNoWords(theValueOfThePagesField(`ep-preschool-${String(c.id)}`)),
    ).toLowerCase();
    if (tacHidden instanceof HTMLInputElement) {
      const tacts = (tacHidden.value || 'ME').split(',').filter(Boolean);
      if (preSchool) tacts.push(`CS:${preSchool}`);
      encounterPlans[c.id] = {
        tactics: tacts,
        notes: theFieldOrNoWords(notesEl ? theValueOfAField(notesEl) : undefined),
        duelStance: thisOrElse(theValueOfThePagesField(`ep-duel-${String(c.id)}`), 'refuse'),
        victorsChoice: thisOrElse(theValueOfThePagesField(`ep-victors-choice-${String(c.id)}`), undefined),
        takeCaptives: theTakeCaptivesTheFormSends(theValueOfThePagesField(`ep-take-captives-${String(c.id)}`)),
      };
    }
  });
  // Also collect orders for any dynamically-injected hired hero cards
  document.querySelectorAll('[id^="hired-hero-orders-"]').forEach((card) => {
    const sel = card.querySelector('select[id^="po-action-hired_"]');
    if (!sel) return;
    const cid = sel.id.replace(/^po-action-/, '').replace(/-\d+$/, '');
    orders[cid] = SEASONS.map((_, ph) => ({
      action: thisOrElse(theValueOfThePagesField(`po-action-${cid}-${String(ph)}`), 'Defend'),
      target: getOrderTarget(cid, ph),
      extra: getOrderExtra(cid, ph),
      desc: '',
    }));
    const hTac = document.getElementById(`ep-tactics-${cid}`);
    if (hTac instanceof HTMLInputElement) {
      const hTacts = (hTac.value || 'ME').split(',').filter(Boolean);
      const hPre = theWordsAFieldHolds(theFieldOrNoWords(theValueOfThePagesField(`ep-preschool-${cid}`))).toLowerCase();
      if (hPre) hTacts.push(`CS:${hPre}`);
      encounterPlans[cid] = {
        tactics: hTacts,
        notes: theFieldOrNoWords(theValueOfThePagesField(`ep-notes-${cid}`)),
        duelStance: thisOrElse(theValueOfThePagesField(`ep-duel-${cid}`), 'refuse'),
        victorsChoice: thisOrElse(theValueOfThePagesField(`ep-victors-choice-${cid}`), undefined),
        takeCaptives: theTakeCaptivesTheFormSends(theValueOfThePagesField(`ep-take-captives-${cid}`)),
      };
    }
  });
  // Resurrection pre-order cards. Same shape as the hired-hero collection above; the GM parses the
  // synthetic id and holds these as pending until the raise actually succeeds.
  document.querySelectorAll('[id^="resurrect-orders-"]').forEach((card) => {
    const sel = card.querySelector('select[id^="po-action-resurrect_"]');
    if (!sel) return;
    const rid = sel.id.replace(/^po-action-/, '').replace(/-\d+$/, '');
    orders[rid] = SEASONS.map((_, ph) => ({
      action: thisOrElse(theValueOfThePagesField(`po-action-${rid}-${String(ph)}`), 'Defend'),
      target: getOrderTarget(rid, ph),
      extra: getOrderExtra(rid, ph),
      desc: '',
    }));
    const rTac = document.getElementById(`ep-tactics-${rid}`);
    if (rTac instanceof HTMLInputElement) {
      encounterPlans[rid] = {
        tactics: (rTac.value || 'ME').split(',').filter(Boolean),
        notes: theFieldOrNoWords(theValueOfThePagesField(`ep-notes-${rid}`)),
        duelStance: thisOrElse(theValueOfThePagesField(`ep-duel-${rid}`), 'refuse'),
      };
    }
  });
  // Charm pre-order cards — same shape as the resurrect collection above; the GM parses the
  // synthetic 'charm_…' id and holds these pending until the Charm actually lands on the wandering
  // hero.
  document.querySelectorAll('[id^="charm-orders-"]').forEach((card) => {
    const sel = card.querySelector('select[id^="po-action-charm_"]');
    if (!sel) return;
    const cid = sel.id.replace(/^po-action-/, '').replace(/-\d+$/, '');
    orders[cid] = SEASONS.map((_, ph) => ({
      action: thisOrElse(theValueOfThePagesField(`po-action-${cid}-${String(ph)}`), 'Defend'),
      target: getOrderTarget(cid, ph),
      extra: getOrderExtra(cid, ph),
      desc: '',
    }));
    const cTac = document.getElementById(`ep-tactics-${cid}`);
    if (cTac instanceof HTMLInputElement) {
      encounterPlans[cid] = {
        tactics: (cTac.value || 'ME').split(',').filter(Boolean),
        notes: theFieldOrNoWords(theValueOfThePagesField(`ep-notes-${cid}`)),
        duelStance: thisOrElse(theValueOfThePagesField(`ep-duel-${cid}`), 'refuse'),
      };
    }
  });
  // Collect royal-succession skill allocations for any newly-crowned heir.
  const kingSkills: Partial<Record<string, unknown>> = {};
  chars.forEach((c) => {
    if (c._isHeir)
      kingSkills[c.id] = {
        skills: c.skills ?? {},
        pending: thisOrElse(c._pendingSkillAllocation, 0),
        name: c.name ?? '',
        temper: c.temper ?? '',
        base: c._heirBase ?? c.skills ?? {},
      };
  });
  const _subPayload = JSON.stringify({
    orders,
    encounterPlans,
    kingSkills,
    diplomacy: diploChoices,
    discoveryChoices,
    callReckoning: reckoningCall,
    concede: concedeGame,
    messages: collectMessages(),
    heroOrder: currentHeroOrderP(),
    ...theRansomsAsTheOrdersSendThem(chars),
    forTurn: expectedTurn,
  });
  const { error } = await thePagesDb.theOrders.submitThisRealmsOrders(
    String(currentGamePlayer.game_id),
    expectedTurn,
    _subPayload,
  );
  if (error) {
    await showTheRefusalOfASaveInTheOrderForm(error.message);
    restoreSubmitWrap('Submit');
    return; // rebuild a live #submit-btn (the Submit-Anyway path removed it)
  }
  // 2026-09-23: keep the in-memory copy equal to what was SUBMITTED. Only a draft save updated it,
  // so Revise Orders (without a reload) re-filled the form from the last DRAFT — any change made
  // after that draft was silently lost from the revised form.
  const seat = theSeatOpenNow();
  if (seat) seat.orders = _subPayload;
  theElementWithTheId('orders-msg', HTMLElement).innerHTML = '';
  const sent = String(kcHtml`
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;width:100%">
      <span style="color:var(--forest);font-size:.85rem;flex:1">✓ Orders submitted successfully! The GM will be notified.</span>
      <button class="btn btn-ghost" style="padding:8px 16px;font-size:.8rem" onclick="resubmitOrders()">↺ Resubmit Orders</button>
    </div>`);
  theElementWithTheId('orders-submit-wrap', HTMLElement).innerHTML = sent;
  setOrdersSubmittedUI(true);
  // On mobile, drop the player back to the Turn Report now their orders are in.
  setMobileView('report');
}

/** The captives the form pays for (Pay the Ransom), by id, as the payload's field; no button pressed, no field. */
function theRansomsAsTheOrdersSendThem(chars: readonly { readonly id: string | number }[]): { payRansoms?: string[] } {
  const payRansoms = theRansomsTheFormPays(chars.map((c) => String(c.id)));
  return payRansoms.length ? { payRansoms } : {};
}
