// ── BOT_SCHOOLS: a constant read as the page loads ────
// It has a file of its own, which reads nothing, for this reason:
// src/engine/bots/missions.ts reads it as the page loads, and the two files are in one cycle of files that read each
// other: once the page is made of modules, the file that runs second could meet it before its line has run. A
// file that reads nothing runs before every file that reads it (docs/traps.md, "Top-level declaration order").
// NOT a copy of KC_MAGIC_SCHOOLS/KC_SKILLS: this ORDER is the tie-break priority. Leave it hand-kept (2026-09-27).
export const BOT_SCHOOLS: [string, ...string[]] = ['elemental', 'white', 'psychic', 'illusory', 'necromancy'];
