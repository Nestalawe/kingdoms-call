// The db project's own setup (vitest.config.mts): before the access layer's tests, it finds
// the local Supabase (`npx supabase@2.120.0 status`, the CLI pinned as everywhere else) and hands its address and keys
// to the tests (inject('theLocalSupabase')). It refuses any address but this machine's: no test reaches the live or the
// staging database, and no production key is ever read. The local keys are the CLI's own, the same on every machine.
import { execFileSync } from 'node:child_process';
import type { TestProject } from 'vitest/node';
import {
  THE_PINNED_SUPABASE_CLI,
  theLocalSupabasesStatus,
} from '../../tools/starting-a-program/starting-a-program-on-any-computer.ts';

/** The local Supabase's address and keys, from its status; throws, with the reason, when it isn't running or the
 *  address is another machine's. */
export function theLocalSupabasesAddressAndKeys(status: Record<string, unknown>): {
  url: string;
  anonKey: string;
  serviceRoleKey: string;
} {
  const url = status['API_URL'];
  const anonKey = status['ANON_KEY'];
  const serviceRoleKey = status['SERVICE_ROLE_KEY'];
  if (typeof url !== 'string' || typeof anonKey !== 'string' || typeof serviceRoleKey !== 'string')
    throw new Error('supabase status gave no API_URL, ANON_KEY or SERVICE_ROLE_KEY: is the local Supabase running?');
  const host = new URL(url).hostname;
  if (host !== '127.0.0.1' && host !== 'localhost')
    throw new Error(`The access layer's tests run only against the local Supabase; this address is ${host}'s.`);
  return { url, anonKey, serviceRoleKey };
}

// npx failing before the CLI ran: npm's own error (it couldn't fetch the CLI), or no npx script beside Node.
const NPX_ITSELF_FAILED = /^npm (?:error|ERR!)|Cannot find module/m;

/** Why `supabase status` gave nothing, from what execFileSync threw: the program couldn't be started, or it ran and
 *  ended with an error, as it does when the local Supabase isn't running. */
export function whyTheStatusFailed(e: unknown): string {
  const { status, stderr } = Object(e) as { status?: unknown; stderr?: unknown };
  const said = typeof stderr === 'string' ? stderr.trim() : '';
  if (typeof status !== 'number' || NPX_ITSELF_FAILED.test(said))
    return (
      "The access layer's tests couldn't ask for the local Supabase's status: the Supabase CLI couldn't be started " +
      `(${said || String(e)})`
    );
  return (
    `The access layer's tests need the local Supabase running (npx supabase@${THE_PINNED_SUPABASE_CLI} start; ` +
    `supabase/README.md): supabase status failed (${said || String(e)})`
  );
}

export default function setup(project: TestProject): void {
  let text: string;
  try {
    const { file, args } = theLocalSupabasesStatus();
    text = execFileSync(file, args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (e) {
    throw new Error(whyTheStatusFailed(e), { cause: e });
  }
  const status: unknown = JSON.parse(text);
  if (typeof status !== 'object' || status === null) throw new Error('supabase status gave no object: ' + text);
  project.provide('theLocalSupabase', theLocalSupabasesAddressAndKeys({ ...status }));
}
