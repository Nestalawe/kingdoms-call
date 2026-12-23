// ── HOARD_CATEGORIES: a constant read as the page loads ────
// In its own file, not in src/engine/items/tiers-and-hoards.ts: src/engine/items/equipment.ts reads it as the page
// loads, and the two files are in one cycle of files that read each other, so the file that runs second could meet it
// before its line has run. A file that reads nothing runs before every file that reads it (docs/traps.md, "Top-level
// declaration order").
export const HOARD_CATEGORIES = ['weapon', 'armour', 'shield', 'helm', 'cloak', 'ring', 'amulet', 'combat', 'trinket'];
