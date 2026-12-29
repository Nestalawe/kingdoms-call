// The db project's setup (tests/setup/the-local-supabase.ts) reads the local Supabase's
// address and keys from `supabase status`, and refuses any address but this machine's (127.0.0.1, localhost), so the
// access layer's tests can never reach the live or the staging database; and a status without its address or keys
// (the local Supabase not running) stops the run with the reason.
// A status that can't be asked for says why: a program that couldn't be started is reported as that, never as
// a Supabase that isn't running; a status that ends with an error comes with the CLI's own words.
// Level 1 (unit): functions of the status, or the error, they are handed; the db project runs them on the real one.
import { describe, expect, test } from 'vitest';
import { theLocalSupabasesAddressAndKeys, whyTheStatusFailed } from '../setup/the-local-supabase.ts';

const KEYS = { ANON_KEY: 'a-local-anon-key', SERVICE_ROLE_KEY: 'a-local-service-key' };

describe("the access layer's tests take only the local Supabase's address", () => {
  test.for(['http://127.0.0.1:54321', 'http://localhost:54321'])('%s is taken, with its keys', (url) => {
    expect(theLocalSupabasesAddressAndKeys({ API_URL: url, ...KEYS })).toEqual({
      url,
      anonKey: 'a-local-anon-key',
      serviceRoleKey: 'a-local-service-key',
    });
  });

  test.for(['https://abcdefghijklmnop.supabase.co', 'http://127.0.0.2:54321', 'http://localhost.example.test:54321'])(
    '%s is refused',
    (url) => {
      expect(() => theLocalSupabasesAddressAndKeys({ API_URL: url, ...KEYS })).toThrow(
        /run only against the local Supabase/,
      );
    },
  );

  test('a status without its address or a key stops the run, saying the local Supabase may not be running', () => {
    for (const status of [KEYS, { API_URL: 'http://127.0.0.1:54321', ANON_KEY: 'a' }, {}])
      expect(() => theLocalSupabasesAddressAndKeys(status)).toThrow(/is the local Supabase running\?/);
  });
});

test('a program that never started is not called a Supabase that is not running', () => {
  const neverStarted = Object.assign(new Error('spawnSync npx ENOENT'), { code: 'ENOENT', status: null });
  expect(whyTheStatusFailed(neverStarted)).toMatch(/couldn't be started.*ENOENT/);
  expect(whyTheStatusFailed(neverStarted)).not.toMatch(/running/);
  // npx itself failed before the CLI ran: it couldn't fetch the CLI, or its own script isn't there
  for (const stderr of ['npm error code ENOTFOUND\nnpm error network', 'Error: Cannot find module npx-cli.js'])
    expect(whyTheStatusFailed(Object.assign(new Error('x'), { status: 1, stderr }))).toMatch(/couldn't be started/);
});

test('a status that ends with an error says to start the local Supabase, with what the CLI said', () => {
  const ended = Object.assign(new Error('Command failed'), { status: 1, stderr: 'no such container: a-database\n' });
  expect(whyTheStatusFailed(ended)).toMatch(/need the local Supabase running \(npx supabase@2\.120\.0 start;/);
  expect(whyTheStatusFailed(ended)).toContain('no such container: a-database');
});
