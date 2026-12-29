import {
  ALL_MAGIC_ITEMS_P,
  KC_UNIT_CLASS,
  LAIR_POOLS_CAT_P,
  LAIR_POOLS_MONSTER_P,
  MONSTERS_P,
  PRIMAL_ARMY_DEFS_P,
  PROVINCE_ARMIES_P,
  SAGE_DISCOVERIES_P,
} from '../../content/kingdoms-call-data.ts';
import { kcRng, kcRngStream } from '../../engine/rng.ts';
import { KC_BUILD_STAMP } from './startup.ts';
import {
  ARMY_COST_MASTER,
  ARMY_SPEED_MASTER,
  LEGACY_UNIT_RENAMES,
  migrateLegacyUnitNames,
} from '../../engine/army-tables.ts';
import { unitAbilityMult } from '../../engine/battle/strength.ts';
import { deleteReportedDispatch, doSignOut, loadReportedDispatches, show, submitChangePassword } from './sign-in.ts';
import {
  closeEditInvites,
  createGame,
  loadGames,
  openEditInvites,
  renderGameList,
  renderInviteCheckboxes,
  showNewGame,
  toggleInvite,
  updateBotHint,
  updateGameVisibility,
  updateMaxPlayersForMap,
  updateSeaHint,
} from './game-list.ts';
import { openGame, removePlayer, saveEditInvites, saveTurnMode } from './game-detail.ts';
import { giveACoastalHomeItsMissingFleet } from '../../engine/world/tables.ts';
import { deleteGame, loadTurnLog } from './turn-log.ts';
import { commitTurn0, runTurn0 } from './turn-zero.ts';
import { druIdPenaltyMult } from '../../engine/world/tables.ts';
import { getDruidLevel } from '../../engine/rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { unitTypeOf } from '../../engine/rules-on-plain-values/unit-types-and-base-strength.ts';
import { pickLairNameP } from '../../engine/names.ts';
import { itemEffectKey, lairItemTier } from '../../engine/items/tiers-and-hoards.ts';
import { migrateLairGuardiansV2 } from '../../engine/heroes/skills-and-hp.ts';
import { neutralDefBand } from '../../engine/rules-on-plain-values/the-garrison-band-a-neutral-provinces-tax-deals-its-defenders-in.ts';
import { setGameArchived, toggleArchivedView } from './game-list.ts';
import {
  gameArchived,
  probeGameMeta,
  probeMessaging,
  probeTelemetry,
  renderMessagingBanner,
  renderTelemetryBanner,
} from './startup.ts';
import { buildGameMeta } from './turn-mode.ts';
import { exportStats, forgetDeletedGames, openStats, renderStats } from './stats-tab.ts';
import {
  _LB_SEA,
  backfillGameRecords,
  buildGameRecords,
  probeLeaderboard,
  renderLeaderboardBanner,
  writeGameRecord,
} from './hall-of-fame.ts';
import { saveBlockEliminated, saveBotDiplomacy, updateTurnModeFields } from './turn-mode.ts';
import { autoTurnTick, refreshIfNewerBuild, doSignIn } from './auto-turn.ts';
import { BOT_SKILL_BUILD, generateBotSetups } from '../../engine/bots/setup.ts';
import { botBattleForce } from '../../engine/bots/intel.ts';
import { generateNewGame } from '../../engine/world/generate.ts';
import { getNeighborsP, hexDistP } from '../../engine/world/map-helpers.ts';
import { primalStrikeChance } from '../../engine/chances-and-lair-grades.ts';
import { buildTurnReport } from '../../views/turn-report.ts';
import { playerView } from '../../engine/sight/what-each-realm-may-see-of-the-world.ts';
import { runTurn } from './turn-shell.ts';
import { changePassword, closeChangePassword } from '../shared/signing-in-and-changing-the-password.ts';

// ── The GM portal's deliberate globals ────
// The page's scripts are ES modules, so a top-level name belongs to its own file: an inline on…="…" handler, a
// test's W.eval or a browser spec's page.evaluate can't reach it. This file, the last one its entry (page.ts) imports,
// puts on window the names they need, in two lists: first the names the page's inline handlers call (in its template
// and in its kcHtml strings), then the names its tests reach. Each name says the file that declares it.
// tests/static/page-globals.test.ts keeps both lists exact: a name a handler or a test needs that is missing fails it,
// and so does a name nothing needs. Only functions and constants go on a list, because a list copies each value once
// and a variable that changes later would go stale here. Those are declared globals instead (14 on this page):
// `globalThis.<name> = <value>;` where they are declared, read and written by their bare names.
// The names its inline handlers call.
Object.assign(window, {
  backfillGameRecords, // ui/gm/hall-of-fame.ts
  changePassword, // ui/shared/signing-in-and-changing-the-password.ts
  closeChangePassword, // ui/shared/signing-in-and-changing-the-password.ts
  closeEditInvites, // ui/gm/game-list.ts
  commitTurn0, // ui/gm/turn-zero.ts
  createGame, // ui/gm/game-list.ts
  deleteGame, // ui/gm/turn-log.ts
  deleteReportedDispatch, // ui/gm/sign-in.ts
  doSignIn, // ui/gm/auto-turn.ts
  doSignOut, // ui/gm/sign-in.ts
  exportStats, // ui/gm/stats-tab.ts
  forgetDeletedGames, // ui/gm/stats-tab.ts
  gameArchived, // ui/gm/startup.ts
  loadGames, // ui/gm/game-list.ts
  openEditInvites, // ui/gm/game-list.ts
  openGame, // ui/gm/game-detail.ts
  openStats, // ui/gm/stats-tab.ts
  removePlayer, // ui/gm/game-detail.ts
  renderGameList, // ui/gm/game-list.ts
  renderInviteCheckboxes, // ui/gm/game-list.ts
  renderStats, // ui/gm/stats-tab.ts
  runTurn, // ui/gm/turn-shell.ts
  runTurn0, // ui/gm/turn-zero.ts
  saveBlockEliminated, // ui/gm/turn-mode.ts
  saveBotDiplomacy, // ui/gm/turn-mode.ts
  saveEditInvites, // ui/gm/game-detail.ts
  saveTurnMode, // ui/gm/game-detail.ts
  setGameArchived, // ui/gm/game-list.ts
  show, // ui/gm/sign-in.ts
  showNewGame, // ui/gm/game-list.ts
  submitChangePassword, // ui/gm/sign-in.ts
  toggleArchivedView, // ui/gm/game-list.ts
  toggleInvite, // ui/gm/game-list.ts
  updateBotHint, // ui/gm/game-list.ts
  updateGameVisibility, // ui/gm/game-list.ts
  updateMaxPlayersForMap, // ui/gm/game-list.ts
  updateSeaHint, // ui/gm/game-list.ts
  updateTurnModeFields, // ui/gm/turn-mode.ts
});
// The names its tests reach.
Object.assign(window, {
  _LB_SEA, // ui/gm/hall-of-fame.ts
  ALL_MAGIC_ITEMS_P, // content/kingdoms-call-data.ts
  ARMY_COST_MASTER, // engine/army-tables.ts
  ARMY_SPEED_MASTER, // engine/army-tables.ts
  autoTurnTick, // ui/gm/auto-turn.ts
  giveACoastalHomeItsMissingFleet, // engine/world/tables.ts
  BOT_SKILL_BUILD, // engine/bots/setup.ts
  botBattleForce, // engine/bots/intel.ts
  buildGameMeta, // ui/gm/turn-mode.ts
  buildGameRecords, // ui/gm/hall-of-fame.ts
  buildTurnReport, // views/turn-report.ts
  druIdPenaltyMult, // engine/world/tables.ts
  generateBotSetups, // engine/bots/setup.ts
  generateNewGame, // engine/world/generate.ts
  getDruidLevel, // engine/rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts
  getNeighborsP, // engine/world/map-helpers.ts
  hexDistP, // engine/world/map-helpers.ts
  itemEffectKey, // engine/items/tiers-and-hoards.ts
  KC_BUILD_STAMP, // ui/gm/startup.ts
  KC_UNIT_CLASS, // content/kingdoms-call-data.ts
  kcRng, // engine/rng.ts
  kcRngStream, // engine/rng.ts
  LAIR_POOLS_CAT_P, // content/kingdoms-call-data.ts
  LAIR_POOLS_MONSTER_P, // content/kingdoms-call-data.ts
  lairItemTier, // engine/items/tiers-and-hoards.ts
  LEGACY_UNIT_RENAMES, // engine/army-tables.ts
  loadReportedDispatches, // ui/gm/sign-in.ts
  loadTurnLog, // ui/gm/turn-log.ts
  migrateLairGuardiansV2, // engine/heroes/skills-and-hp.ts
  migrateLegacyUnitNames, // engine/army-tables.ts
  MONSTERS_P, // content/kingdoms-call-data.ts
  neutralDefBand, // engine/rules-on-plain-values/the-garrison-band-a-neutral-provinces-tax-deals-its-defenders-in.ts
  pickLairNameP, // engine/names.ts
  playerView, // engine/sight/what-each-realm-may-see-of-the-world.ts
  PRIMAL_ARMY_DEFS_P, // content/kingdoms-call-data.ts
  primalStrikeChance, // engine/chances-and-lair-grades.ts
  probeGameMeta, // ui/gm/startup.ts
  probeLeaderboard, // ui/gm/hall-of-fame.ts
  probeMessaging, // ui/gm/startup.ts
  probeTelemetry, // ui/gm/startup.ts
  PROVINCE_ARMIES_P, // content/kingdoms-call-data.ts
  refreshIfNewerBuild, // ui/gm/auto-turn.ts
  renderLeaderboardBanner, // ui/gm/hall-of-fame.ts
  renderMessagingBanner, // ui/gm/startup.ts
  renderTelemetryBanner, // ui/gm/startup.ts
  SAGE_DISCOVERIES_P, // content/kingdoms-call-data.ts
  unitAbilityMult, // engine/battle/strength.ts
  unitTypeOf, // engine/rules-on-plain-values/unit-types-and-base-strength.ts
  writeGameRecord, // ui/gm/hall-of-fame.ts
});
