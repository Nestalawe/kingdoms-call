// Signing in and changing the password, as the GM page and the player page both do it: the sign-in form's address and
// password sent, a refusal written in the page's own words, and the Change Password box (it opens over the page, checks
// the two passwords and sends the new one). Each page hands in its database's call and its words; what follows a
// sign-in (the page's own start-up) and a sign-out (each page clears its own state) stay on the page.
import { kcHtml } from './kc-safe.ts';
import { theElementWithTheId } from './the-pages-element-with-the-id.ts';
import { theField, thisOrElse } from './a-value-of-any-kind-read-as-javascript-reads-it.ts';

/** A refusal's words, as the database's sign-in and password calls answer it. */
interface ARefusal {
  readonly message: string;
}
/** A sign-in's answer, as the page reads it: the account signed in, else the refusal. */
interface ASignInAnswer<TheAccount> {
  readonly data: { readonly user: TheAccount | null };
  readonly error: ARefusal | null;
}
/** The words a page writes for the two refusals a player can mend himself. */
export interface ThePagesWordsForASignInRefused {
  /** For an account whose address is not confirmed yet. */
  readonly notConfirmed: string;
  /** For an address or password that doesn't match. */
  readonly incorrect: string;
}

/** Sends the sign-in form's address and password by `signIn`, writing "Signing in…" and any refusal (in the page's
 *  `words`) into the form's message. Answers the account signed in (`{ user }`), or null where the form was not
 *  filled in or the sign-in was refused: the message says why. */
export async function signInWithTheFormsAddressAndPassword<TheAccount>(
  signIn: (email: string, password: string) => PromiseLike<ASignInAnswer<TheAccount>>,
  words: ThePagesWordsForASignInRefused,
): Promise<{ readonly user: TheAccount | null } | null> {
  const email = theElementWithTheId('si-email', HTMLInputElement).value.trim();
  const pwd = theElementWithTheId('si-password', HTMLInputElement).value;
  const msg = theElementWithTheId('auth-msg', HTMLElement);
  if (!email || !pwd) {
    msg.innerHTML = '<div class="msg-error">Please enter your email and password.</div>';
    return null;
  }
  msg.innerHTML = '<div class="msg-info">Signing in…</div>';
  const { data, error } = await signIn(email, pwd);
  if (error) {
    let m = error.message;
    if (m.includes('Email not confirmed')) m = words.notConfirmed;
    if (m.includes('Invalid login')) m = words.incorrect;
    msg.innerHTML = String(kcHtml`<div class="msg-error">${m}</div>`);
    return null;
  }
  return { user: data.user };
}

// ── Change Password (Supabase updateUser — requires the active signed-in session) ──
export function changePassword() {
  if (document.getElementById('cp-overlay')) return;
  const ov = document.createElement('div');
  ov.id = 'cp-overlay';
  ov.style.cssText =
    'position:fixed;inset:0;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;z-index:99999';
  ov.innerHTML = `
    <div style="background:#f5ecd8;color:#1a1208;border:2px solid #c8922a;border-radius:6px;padding:20px;max-width:360px;width:90%">
      <div style="font-family:'Cinzel',serif;font-size:1rem;margin-bottom:12px;color:#7a1c1c">🔑 Change Password</div>
      <label style="font-size:.75rem;display:block;margin-bottom:2px">New password</label>
      <input type="password" id="cp-new" placeholder="At least 6 characters" style="width:100%;padding:7px;margin-bottom:8px;border:1px solid #c8922a;border-radius:3px;box-sizing:border-box" onkeydown="if(event.key==='Enter')document.getElementById('cp-new2').focus()">
      <label style="font-size:.75rem;display:block;margin-bottom:2px">Confirm new password</label>
      <input type="password" id="cp-new2" placeholder="Repeat password" style="width:100%;padding:7px;margin-bottom:8px;border:1px solid #c8922a;border-radius:3px;box-sizing:border-box" onkeydown="if(event.key==='Enter')submitChangePassword()">
      <div id="cp-msg" style="font-size:.78rem;margin-bottom:10px;min-height:16px"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button onclick="closeChangePassword()" style="padding:7px 14px;border:1px solid #999;background:#eee;border-radius:3px;cursor:pointer">Cancel</button>
        <button onclick="submitChangePassword()" style="padding:7px 14px;border:none;background:#7a1c1c;color:#fff;border-radius:3px;cursor:pointer">Update Password</button>
      </div>
    </div>`;
  document.body.appendChild(ov);
  theElementWithTheId('cp-new', HTMLInputElement).focus();
}
export function closeChangePassword() {
  const o = document.getElementById('cp-overlay');
  if (o) o.remove();
}
/** Checks the Change Password box's two passwords and sends the new one by `changeThePassword`, writing how it went
 *  into the box; the box closes a moment after the password is changed. Each page's `submitChangePassword` (the box's
 *  button) calls it with its database's call. */
export async function sendTheNewPassword(
  changeThePassword: (password: string) => PromiseLike<{ readonly error: ARefusal | null }>,
) {
  const p1 = theElementWithTheId('cp-new', HTMLInputElement).value;
  const p2 = theElementWithTheId('cp-new2', HTMLInputElement).value;
  const msg = theElementWithTheId('cp-msg', HTMLElement);
  if (!p1 || p1.length < 6) {
    msg.innerHTML = '<span style="color:#c00">Password must be at least 6 characters.</span>';
    return;
  }
  if (p1 !== p2) {
    msg.innerHTML = '<span style="color:#c00">Passwords do not match.</span>';
    return;
  }
  msg.innerHTML = '<span style="color:#231e16">Updating…</span>';
  try {
    const { error } = await changeThePassword(p1);
    if (error) {
      msg.innerHTML = String(kcHtml`<span style="color:#c00">${error.message}</span>`);
      return;
    }
    msg.innerHTML = '<span style="color:#1d5a1d">✓ Password updated.</span>';
    setTimeout(closeChangePassword, 1200);
  } catch (e) {
    // the thrown value's message: a thrown `null` has none, and reading it throws
    msg.innerHTML = String(
      kcHtml`<span style="color:#c00">${thisOrElse(theField(e, 'message'), 'Update failed.')}</span>`,
    );
  }
}
