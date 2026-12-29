import type { AnAnswerToTheGameMasterOffer } from '../../db/the-db-interface-and-its-areas.ts';
import { kcHtml } from '../shared/kc-safe.ts';
import { theElementWithTheId } from '../shared/the-pages-element-with-the-id.ts';
import { thePagesDb } from './startup.ts';
import { SIGNED_OUT_MID_LOAD, show, theSignInScreenSaying } from './init.ts';
import { startUpdatePolling, loadAllGames, thePlayerIsSignedOut } from './game-lists.ts';
import { thisOrElse } from '../shared/a-value-of-any-kind-read-as-javascript-reads-it.ts';
import { openReport } from './report.ts';
import { saveMessageReads, stopMessagePolling } from './dispatches.ts';
import {
  sendTheNewPassword,
  signInWithTheFormsAddressAndPassword,
} from '../shared/signing-in-and-changing-the-password.ts';

/** What was thrown's message: an error's message, a value's `message`; nothing thrown (`null`, `undefined`) has none. */
function theWordsOf(err: unknown): unknown {
  return err === null || err === undefined ? undefined : Reflect.get(Object(err), 'message');
}
/** What a player whose account has neither a name nor an address reads, and the portal stops there (R-293). */
const NO_NAME_AND_NO_ADDRESS = 'Your account has no name or email address: ask the GM.';
/** What a player reads when the portal fails to start for a reason it can't name (R-294); the cause goes to the
 *  console. */
export const THE_PORTAL_COULD_NOT_LOAD = "The portal couldn't load. Please refresh.";

// ── AUTH ────
export function setAuthTab(tab: unknown) {
  theElementWithTheId('tab-signin', HTMLElement).classList.toggle('active', tab === 'signin');
  theElementWithTheId('tab-signup', HTMLElement).classList.toggle('active', tab === 'signup');
  theElementWithTheId('auth-signin', HTMLElement).style.display = tab === 'signin' ? 'block' : 'none';
  theElementWithTheId('auth-signup', HTMLElement).style.display = tab === 'signup' ? 'block' : 'none';
  theElementWithTheId('auth-msg', HTMLElement).innerHTML = '';
}

export async function doSignIn() {
  const signedIn = await signInWithTheFormsAddressAndPassword(
    (email, password) => thePagesDb.signingIn.signInWithEmailAndPassword(email, password),
    {
      notConfirmed: 'Account not confirmed yet. Ask your GM, or check your email for a confirmation link.',
      incorrect: 'Email or password incorrect. Check your details and try again.',
    },
  );
  if (!signedIn) return;
  currentUser = signedIn.user;
  await onSignedIn();
}

export async function doSignUp() {
  const name = theElementWithTheId('su-name', HTMLInputElement).value.trim();
  const email = theElementWithTheId('su-email', HTMLInputElement).value.trim();
  const pwd = theElementWithTheId('su-password', HTMLInputElement).value;
  const pwd2 = theElementWithTheId('su-password2', HTMLInputElement).value;
  const msg = theElementWithTheId('auth-msg', HTMLElement);
  if (!name || !email || !pwd) {
    msg.innerHTML = '<div class="msg-error">Please fill in all fields.</div>';
    return;
  }
  if (pwd !== pwd2) {
    msg.innerHTML = '<div class="msg-error">Passwords do not match.</div>';
    return;
  }
  if (pwd.length < 6) {
    msg.innerHTML = '<div class="msg-error">Password must be at least 6 characters.</div>';
    return;
  }
  msg.innerHTML = '<div class="msg-info">Creating account…</div>';
  const { data, error } = await thePagesDb.signingIn.signUpWithEmailPasswordAndName(email, pwd, name);
  if (error) {
    msg.innerHTML = String(kcHtml`<div class="msg-error">${error.message}</div>`);
    return;
  }
  if (data.user && !data.session) {
    msg.innerHTML =
      '<div class="msg-success">Account created! Check your email for a confirmation link, then sign in.</div>';
    setTimeout(() => {
      setAuthTab('signin');
    }, 3000);
  } else if (data.user) {
    currentUser = data.user;
    await onSignedIn();
  }
}

export async function doSignOut() {
  try {
    stopMessagePolling();
    await saveMessageReads();
  } catch {
    // flush read marks before the session goes
  }
  await thePagesDb.signingIn.signOut();
  currentUser = null;
  currentProfile = null;
  currentGamePlayer = null;
  currentReport = null;
  location.reload(); // full reset so no stale state carries over when another player signs in on the same browser
}

// ── Change Display Name (2026-09-27b) ──────────────────────────────────────────────────────────
// The name a PERSON is known by, in `profiles.name`. It is NOT the realm name: the realm is chosen
// per game on the join form and written to game_players.display_name, and the same player rules a
// differently-named realm in every game. The Hall of Fame keys every player statistic on the auth
// account and prints whatever this name is at the time it is read, so changing it here renames the
// player on every game they have ever played rather than splitting their record in two.
export function changeDisplayName() {
  if (document.getElementById('dn-overlay')) return;
  const cur = thisOrElse((currentProfile?.name ?? '') || currentUser?.user_metadata?.['display_name'], '');
  const ov = document.createElement('div');
  ov.id = 'dn-overlay';
  ov.style.cssText =
    'position:fixed;inset:0;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;z-index:99999';
  ov.innerHTML = String(kcHtml`
    <div style="background:#f5ecd8;color:#1a1208;border:2px solid #c8922a;border-radius:6px;padding:20px;max-width:380px;width:90%">
      <div style="font-family:'Cinzel',serif;font-size:1rem;margin-bottom:6px;color:#7a1c1c">✏ Change Display Name</div>
      <div style="font-size:.8rem;margin-bottom:12px;color:#4a3a22">This is <strong>you</strong>, not your realm. Your realm is named afresh in every game you join; this name follows you across all of them and is what the Hall of Fame records your wins under. Changing it updates your name on every game you have played.</div>
      <label style="font-size:.75rem;display:block;margin-bottom:2px">Display name</label>
      <input type="text" id="dn-name" maxlength="40" value="${cur}" placeholder="How other players will see you" style="width:100%;padding:7px;margin-bottom:8px;border:1px solid #c8922a;border-radius:3px;box-sizing:border-box" onkeydown="if(event.key==='Enter')submitDisplayName()">
      <div id="dn-msg" style="font-size:.78rem;margin-bottom:10px;min-height:16px"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button onclick="closeDisplayName()" style="padding:7px 14px;border:1px solid #999;background:#eee;border-radius:3px;cursor:pointer">Cancel</button>
        <button onclick="submitDisplayName()" style="padding:7px 14px;border:none;background:#7a1c1c;color:#fff;border-radius:3px;cursor:pointer">Save Name</button>
      </div>
    </div>`);
  document.body.appendChild(ov);
  const f = theElementWithTheId('dn-name', HTMLInputElement);
  f.focus();
  f.select();
}
export function closeDisplayName() {
  const o = document.getElementById('dn-overlay');
  if (o) o.remove();
}
/** The box closed and the sign-in screen shown, saying why (R-294): a name can't be saved signed out. */
function theDisplayNameBoxGivesWayToSigningIn(): void {
  closeDisplayName();
  theSignInScreenSaying(SIGNED_OUT_MID_LOAD);
}
export async function submitDisplayName() {
  const msg = theElementWithTheId('dn-msg', HTMLElement);
  const name = (theElementWithTheId('dn-name', HTMLInputElement).value || '').trim();
  if (name.length < 2) {
    msg.innerHTML = '<span style="color:#c00">Please give a name of at least two characters.</span>';
    return;
  }
  if (currentUser === null) {
    theDisplayNameBoxGivesWayToSigningIn();
    return;
  }
  const theAccountsId = currentUser.id;
  msg.innerHTML = '<span style="color:#231e16">Saving…</span>';
  try {
    // upsert, not update: an account created before the profiles trigger existed has no row yet
    const { error } = await thePagesDb.theAccountsNames.giveThisAccountItsName(theAccountsId, name);
    if (error) {
      if (await thePlayerIsSignedOut()) {
        theDisplayNameBoxGivesWayToSigningIn();
        return;
      }
      msg.innerHTML = String(kcHtml`<span style="color:#c00">${error.message}</span>`);
      return;
    }
    try {
      await thePagesDb.signingIn.changeTheNameKeptWithTheSignIn(name);
    } catch {
      // keep the auth copy in step; not fatal
    }
    currentProfile = Object.assign({}, currentProfile ?? {}, { id: theAccountsId, name });
    const el = document.getElementById('player-name-display');
    if (el) el.textContent = name;
    msg.innerHTML = '<span style="color:#1d5a1d">✓ Saved — this is your name on every game you have played.</span>';
    setTimeout(closeDisplayName, 1400);
  } catch (e) {
    msg.innerHTML = String(
      kcHtml`<span style="color:#c00">${thisOrElse(theWordsOf(e), 'Could not save the name.')}</span>`,
    );
  }
}

// ── Change Password: the box is the shared one; its button sends the new password by this page's database ──
export async function submitChangePassword() {
  await sendTheNewPassword((password) => thePagesDb.signingIn.changeThePassword(password));
}

/** The account signed in as it stands now: a sign-out in another tab may have cleared it while the page waited. */
function theAccountSignedInNow(): typeof currentUser {
  return currentUser;
}

export async function onSignedIn() {
  if (currentUser === null) {
    theSignInScreenSaying(SIGNED_OUT_MID_LOAD);
    return;
  }
  // Load profile
  const { data: profile } = await thePagesDb.theAccountsNames.theNameOfThisAccount(currentUser.id); // never email
  // signed out while the profile was read (in another tab, say): the sign-in screen, and why (R-294)
  const account = theAccountSignedInNow();
  if (account === null) {
    theSignInScreenSaying(SIGNED_OUT_MID_LOAD);
    return;
  }
  currentProfile = profile;
  // the name a player is shown by: his name, else the first part of his address; neither stops here (R-293)
  const name: unknown = (profile?.name ?? '') || account.user_metadata?.['display_name'];
  const theAddressesFirstPart = (account.email ?? '').split('@')[0] ?? '';
  if (!name && !theAddressesFirstPart) {
    theSignInScreenSaying(NO_NAME_AND_NO_ADDRESS);
    return;
  }
  Reflect.set(
    theElementWithTheId('player-name-display', HTMLElement),
    'textContent',
    thisOrElse(name, theAddressesFirstPart),
  );
  // a game opened from My Games reloads the page with "#game=<slot>" in the address, so this fresh
  // load lands straight in that game's report (and a browser refresh while reading a report comes
  // back to the same report, not to My Games). The games list still loads, in the background, so
  // polling and the "← My Games" list are ready when needed.
  const _gm = /^#game=([A-Za-z0-9_-]+)$/.exec(location.hash || '');
  if (_gm) {
    show('sec-report');
    loadAllGames()
      .then(() => {
        startUpdatePolling();
      })
      .catch(() => {
        // the report opens whether or not the games list loads
      });
    await openReport(String(_gm[1])); // the group always takes part in the match: the same words
    return;
  }
  show('sec-games');
  await loadAllGames();
  startUpdatePolling(); // keep the games list live and flag newly-resolved turns
}
// open a game with a FULL browser reload. The reload picks up the latest portal build and a clean
// state; the hash tells onSignedIn which report to open. Nothing unsaved can be lost here — this is
// only reachable from the My Games list, never from inside an orders form.
export function openGameFresh(gamePlayerId: string | number | boolean) {
  try {
    history.replaceState(null, '', location.pathname + location.search + '#game=' + encodeURIComponent(gamePlayerId));
  } catch {
    // the reload still opens My Games
  }
  location.reload();
}
export async function answerGmOffer(fn: AnAnswerToTheGameMasterOffer) {
  const ask = theElementWithTheId('gm-offer-ask', HTMLElement);
  ask.querySelectorAll('button').forEach((b) => {
    b.disabled = true;
  });
  const msg = theElementWithTheId('gm-offer-msg', HTMLElement);
  msg.innerHTML = '';
  const { error } = await thePagesDb.theRoles.answerTheGameMasterOffer(fn);
  ask.querySelectorAll('button').forEach((b) => {
    b.disabled = false;
  });
  if (error) {
    msg.className = 'msg-error';
    msg.textContent = error.message;
    return false;
  }
  return true;
}
export async function acceptGmOffer() {
  if (!(await answerGmOffer('gm_accept_offer'))) return;
  theElementWithTheId('gm-offer-ask', HTMLElement).style.display = 'none';
  theElementWithTheId('gm-offer-done', HTMLElement).style.display = 'block';
}
export async function declineGmOffer() {
  if (!confirm('Turn down the offer to become a Game Master? The Overlord would have to offer again.')) return;
  if (await answerGmOffer('gm_decline_offer'))
    theElementWithTheId('gm-offer-banner', HTMLElement).style.display = 'none';
}

// ── INIT ────
export async function init() {
  try {
    theElementWithTheId('spinner', HTMLElement).style.display = 'none';
    const {
      data: { session },
      error,
    } = await thePagesDb.signingIn.theSessionKeptInThisBrowser();
    if (error) {
      // the database's own words, on the kept session refused
      theSpinnerSays('Connection error: ' + error.message + '. Check your internet connection and refresh.');
      console.error('Init failed:', error);
      return;
    }
    if (session) {
      currentUser = session.user;
      await onSignedIn();
    } else show('sec-auth');
  } catch (e) {
    // a failed start, for a reason the portal can't name: plain words, the cause to the console (R-294)
    console.error('Init failed:', e);
    theSpinnerSays(THE_PORTAL_COULD_NOT_LOAD);
  }
}
/** The loading line, shown, saying `words`. */
export function theSpinnerSays(words: string) {
  const spinner = theElementWithTheId('spinner', HTMLElement);
  spinner.style.display = 'block';
  spinner.textContent = words;
}
