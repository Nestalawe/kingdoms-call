import { kcDbGuard } from '../../db/kc-db-guard.ts';
import { KC_DB_MIN, thePagesDb } from './startup.ts';
import { init, THE_PORTAL_COULD_NOT_LOAD, theSpinnerSays } from './sign-in.ts';

// ── BOOT ────
void kcDbGuard(thePagesDb, KC_DB_MIN).then(() =>
  init().catch((err: unknown) => {
    // a failed start: plain words for the player, the cause to the console (R-294)
    console.error('Init error:', err);
    theSpinnerSays(THE_PORTAL_COULD_NOT_LOAD);
  }),
);
