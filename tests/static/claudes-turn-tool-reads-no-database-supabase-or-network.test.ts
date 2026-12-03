// Claude's turn tool (B-17aj, tools/claudes-turns/) reads no database, no Supabase and no network (BOT-C6): it sees
// what the realm sees, from a game replayed in memory and the player portal booted on a stand-in client. Each of its
// files imports nothing from src/db/ or supabase/, no Supabase client, and no network module, and calls no fetch. It
// reads the tool's direct imports only: the helpers it imports from tests/lib/ are the tests' own (boot.ts imports
// node:http for its static server, which the tool doesn't call).
// Level 0 (static): reads the tool's files; nothing runs.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';

const DIR = path.join(import.meta.dirname, '..', '..', 'tools', 'claudes-turns');
const FILES = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith('.ts')) : [];
const importsOf = (text: string): string[] =>
  [...text.matchAll(/(?:\bfrom\s+|\bimport\(\s*|\brequire\(\s*)['"]([^'"]+)['"]/g)].map((m) => m[1] ?? '');
const FORBIDDEN = [
  /(^|\/)src\/db\//,
  /(^|\/)supabase(\/|$)/,
  /^@supabase\//,
  /^node:(http|https|http2|net|tls|dgram|dns)$/,
  /^(http|https|net|tls|undici|ws)$/,
];

describe('Claude’s turn tool reads no database, no Supabase and no network', () => {
  test('the tool has its files', () => {
    expect(FILES.length).toBeGreaterThanOrEqual(4);
  });
  test.for(FILES)('%s', (file) => {
    const text = fs.readFileSync(path.join(DIR, file), 'utf8');
    expect(importsOf(text).filter((i) => FORBIDDEN.some((f) => f.test(i)))).toEqual([]);
    expect(text).not.toMatch(/\bfetch\s*\(|\bXMLHttpRequest\b|\bWebSocket\b/);
  });
});
