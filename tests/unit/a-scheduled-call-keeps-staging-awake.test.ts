// The call that keeps staging awake (.github/scripts/staging.ts, keepAwake): Supabase pauses a free project whose
// database is asked too little for a week, so a scheduled workflow (.github/workflows/keep-staging-awake.yml) asks
// staging's database its version. It asks staging's database alone, once, with the public key; it never asks the live
// one; and when staging doesn't answer, it says how a maintainer restores it.
// Level 1 (unit): the script's function on a stand-in for the network. Static can't: it runs code. The workflow's own
// text (when it runs, what it may do) is checked in static/harness.test.ts.
import { describe, expect, test } from 'vitest';
import { keepAwake, type AFetch } from '../../.github/scripts/staging.ts';

const STAGING_ADDRESS = 'https://yquaxxzdepqquitlgxkh.supabase.co';
const KEY = 'sb_publishable_example_key_1234567890';

/** A network that answers every call the same way, keeping what it was asked. */
function aNetworkAnswering(answer: () => Promise<Response>) {
  const asked: { url: string; init: RequestInit }[] = [];
  const fetchFn: AFetch = (url, init) => {
    asked.push({ url, init });
    return answer();
  };
  return { asked, fetchFn };
}

describe('the call that keeps staging awake', () => {
  test("asks staging's database its version, once, with the public key, and says what it answered", async () => {
    const { asked, fetchFn } = aNetworkAnswering(() => Promise.resolve(Response.json('20261229090000')));
    expect(await keepAwake({ url: STAGING_ADDRESS, key: KEY, fetchFn })).toBe('20261229090000');
    expect(asked.map((a) => a.url)).toEqual([`${STAGING_ADDRESS}/rest/v1/rpc/kc_db_version`]);
    expect(asked[0]?.init.method).toBe('POST');
    expect(new Headers(asked[0]?.init.headers).get('apikey')).toBe(KEY);
  });

  test('never asks the live database, nor an address that is no Supabase project', async () => {
    const { asked, fetchFn } = aNetworkAnswering(() => Promise.resolve(Response.json('20261229090000')));
    const live = 'https://yymsnsrpggpgmzgcfrys.supabase.co';
    await expect(keepAwake({ url: live, key: KEY, fetchFn })).rejects.toThrow(/live/);
    await expect(keepAwake({ url: '', key: KEY, fetchFn })).rejects.toThrow(/address/);
    expect(asked).toEqual([]);
  });

  test.each([
    ['it refuses the connection', () => Promise.reject(new TypeError('fetch failed')), /fetch failed/],
    ['it answers that it is paused', () => Promise.resolve(new Response('', { status: 540 })), /HTTP 540/],
    ['its answer is no version', () => Promise.resolve(Response.json({ message: 'hm' })), /no version/],
  ])('fails, saying how to restore staging, when %s', async (_, answer, why) => {
    const { fetchFn } = aNetworkAnswering(answer);
    const said = keepAwake({ url: STAGING_ADDRESS, key: KEY, fetchFn });
    await expect(said).rejects.toThrow(why);
    await expect(said).rejects.toThrow(/Supabase dashboard/);
  });
});
