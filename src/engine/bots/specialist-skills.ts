// ── BOT_SPECIALIST_SKILLS: a constant read as the page loads ────
// It has a file of its own, which reads nothing, for this reason:
// src/engine/bots/specialists.ts reads it as the page loads, and the two files are in one cycle of files that read each
// other: once the page is made of modules, the file that runs second could meet it before its line has run. A
// file that reads nothing runs before every file that reads it (docs/traps.md, "Top-level declaration order").
export const BOT_SPECIALIST_SKILLS = {
  scholar: 'sage',
  scout: 'explorer',
  spy: 'spy',
  thief: 'thief',
  slayer: 'melee',
  mage: 'magic',
}; // 'magic' = the mage's two focus schools (botMageSchools), not a skill key
