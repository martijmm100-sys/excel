/* =============================================================
   EXCEL LADDER — progressEngine.js
   Owns the player's saved state: XP, levels, day-streak, combo,
   node completion, world unlocking, daily quest, settings,
   exam history, and import/export.

   Persistence: localStorage with a graceful in-memory fallback so
   the app never crashes in private-browsing / storage-blocked modes.
   Everything attaches to the global `EL` namespace.
   ============================================================= */
(function () {
  "use strict";

  var EL = (window.EL = window.EL || {});

  var STORAGE_KEY = "excelLadder.save.v1";
  var SCHEMA_VERSION = 1;

  /* ---- date helpers ---- */
  function todayStr(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function daysBetween(aStr, bStr) {
    if (!aStr || !bStr) return Infinity;
    var a = new Date(aStr + "T00:00:00"), b = new Date(bStr + "T00:00:00");
    return Math.round((b - a) / 86400000);
  }

  /* ---- default save ---- */
  function freshState() {
    return {
      version: SCHEMA_VERSION,
      createdAt: Date.now(),
      lastSaved: Date.now(),
      xp: 0,
      totalAnswered: 0,
      totalCorrect: 0,
      dayStreak: 0,
      bestDayStreak: 0,
      bestCombo: 0,
      lastActiveDate: "",
      streakFreezes: 1,
      nodes: {},          // nodeId -> { stars, bestScore, completed, attempts, lastPlayed }
      badges: [],         // earned badge ids
      collectibles: [],   // earned tool ids
      bossVictories: [],  // world ids where boss beaten
      summitUnlocked: false,
      gameWon: false,
      bestExam: 0,
      examHistory: [],    // { date, score, total, byCat:{cat:{correct,total}} }
      dailyQuest: null,   // { date, type, label, icon, target, progress, claimed, rewardXp }
      seenIntro: false,
      settings: { sound: true, reducedMotion: false, haptics: true }
    };
  }

  /* ---- storage with fallback ---- */
  var memoryStore = null;       // used if localStorage unavailable
  var storageOk = true;
  function readRaw() {
    if (!storageOk) return memoryStore;
    try { return window.localStorage.getItem(STORAGE_KEY); }
    catch (e) { storageOk = false; return memoryStore; }
  }
  function writeRaw(str) {
    memoryStore = str;
    if (!storageOk) return;
    try { window.localStorage.setItem(STORAGE_KEY, str); }
    catch (e) { storageOk = false; }
  }

  var state = null;

  function load() {
    var raw = readRaw();
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        state = mergeDefaults(freshState(), parsed);
      } catch (e) { state = freshState(); }
    } else {
      state = freshState();
    }
    return state;
  }

  // shallow+nested merge so new fields appear after schema upgrades
  function mergeDefaults(def, saved) {
    var out = {};
    for (var k in def) {
      if (saved && Object.prototype.hasOwnProperty.call(saved, k)) {
        if (k === "settings" && typeof def[k] === "object") {
          out[k] = mergeDefaults(def[k], saved[k] || {});
        } else {
          out[k] = saved[k];
        }
      } else {
        out[k] = def[k];
      }
    }
    return out;
  }

  function save() {
    state.lastSaved = Date.now();
    writeRaw(JSON.stringify(state));
  }

  function get() { return state; }

  /* =============================================================
     XP & LEVELS
     ============================================================= */
  // Triangular-ish curve: gentle early, steeper later. Transparent + replayable.
  function levelInfo(xp) {
    var lvl = 1, need = 0, step = 120;
    while (xp >= need + step) { need += step; lvl++; step += 60; }
    return {
      level: lvl,
      levelStartXp: need,
      levelEndXp: need + step,
      into: xp - need,
      span: step,
      pct: Math.max(0, Math.min(1, (xp - need) / step))
    };
  }

  var RANKS = [
    { min: 1,  title: "Canyon Newcomer" },
    { min: 3,  title: "Trail Scout" },
    { min: 5,  title: "Cell Ranger" },
    { min: 8,  title: "Formula Tracker" },
    { min: 11, title: "Lookup Pathfinder" },
    { min: 14, title: "Pivot Climber" },
    { min: 18, title: "Query Cartographer" },
    { min: 22, title: "Dashboard Ranger" },
    { min: 27, title: "Canyon Summit Master" }
  ];
  function rankTitle(level) {
    var t = RANKS[0].title;
    for (var i = 0; i < RANKS.length; i++) if (level >= RANKS[i].min) t = RANKS[i].title;
    return t;
  }

  // Add XP; returns { leveledUp, newLevel, fromLevel }
  function addXp(amount) {
    var before = levelInfo(state.xp).level;
    state.xp = Math.max(0, state.xp + Math.round(amount));
    var after = levelInfo(state.xp).level;
    save();
    return { leveledUp: after > before, newLevel: after, fromLevel: before };
  }

  /* =============================================================
     DAILY STREAK (non-punitive; one streak-freeze can bridge a gap)
     ============================================================= */
  function touchActivity() {
    var today = todayStr();
    if (state.lastActiveDate === today) return;
    var gap = daysBetween(state.lastActiveDate, today);
    if (state.lastActiveDate === "") {
      state.dayStreak = 1;
    } else if (gap === 1) {
      state.dayStreak += 1;
    } else if (gap === 2 && state.streakFreezes > 0) {
      state.streakFreezes -= 1;      // freeze rescues a single missed day
      state.dayStreak += 1;
    } else {
      state.dayStreak = 1;
    }
    state.lastActiveDate = today;
    if (state.dayStreak > state.bestDayStreak) state.bestDayStreak = state.dayStreak;
    save();
  }

  /* =============================================================
     COMBO (consecutive correct in a run) — runtime, not persisted
     ============================================================= */
  var runCombo = 0;
  function comboHit() {
    runCombo += 1;
    if (runCombo > state.bestCombo) { state.bestCombo = runCombo; save(); }
    return runCombo;
  }
  function comboBreak() { runCombo = 0; }
  function comboValue() { return runCombo; }
  // multiplier grows with combo, capped to keep XP sane
  function comboMultiplier() {
    if (runCombo >= 10) return 3;
    if (runCombo >= 6) return 2.5;
    if (runCombo >= 4) return 2;
    if (runCombo >= 2) return 1.5;
    return 1;
  }

  /* =============================================================
     ANSWER ACCOUNTING
     ============================================================= */
  function recordAnswer(correct) {
    state.totalAnswered += 1;
    if (correct) state.totalCorrect += 1;
    save();
  }

  /* =============================================================
     NODE COMPLETION + STARS
     ============================================================= */
  // score is 0..1; stars: 3 for >=0.9, 2 for >=0.7, 1 for >=0.5
  function starsFor(score) {
    if (score >= 0.9) return 3;
    if (score >= 0.7) return 2;
    if (score >= 0.5) return 1;
    return 0;
  }
  function completeNode(nodeId, score) {
    var rec = state.nodes[nodeId] || { stars: 0, bestScore: 0, completed: false, attempts: 0, lastPlayed: 0 };
    rec.attempts += 1;
    rec.lastPlayed = Date.now();
    var stars = starsFor(score);
    var firstClear = !rec.completed && stars >= 1;
    if (stars >= 1) rec.completed = true;
    rec.stars = Math.max(rec.stars, stars);
    rec.bestScore = Math.max(rec.bestScore, score);
    state.nodes[nodeId] = rec;
    save();
    return { rec: rec, stars: stars, firstClear: firstClear };
  }
  function nodeRec(nodeId) { return state.nodes[nodeId] || null; }
  function isNodeDone(nodeId) { return !!(state.nodes[nodeId] && state.nodes[nodeId].completed); }

  /* =============================================================
     WORLD MASTERY + UNLOCK LOGIC (depends on EL.Course)
     ============================================================= */
  function worldNodes(worldId) {
    var w = EL.Course.getWorld(worldId);
    return w ? w.nodes : [];
  }
  function worldMastery(worldId) {
    var nodes = worldNodes(worldId);
    if (!nodes.length) return 0;
    var earned = 0, max = nodes.length * 3;
    for (var i = 0; i < nodes.length; i++) {
      var r = state.nodes[nodes[i].id];
      if (r) earned += r.stars;
    }
    return max ? earned / max : 0;
  }
  function worldCompleted(worldId) {
    var nodes = worldNodes(worldId);
    if (!nodes.length) return false;
    for (var i = 0; i < nodes.length; i++) if (!isNodeDone(nodes[i].id)) return false;
    return true;
  }
  // A world unlocks when the previous world is completed (world 1 always open).
  function isWorldUnlocked(worldId) {
    var worlds = EL.Course.worlds;
    var idx = worlds.findIndex(function (w) { return w.id === worldId; });
    if (idx <= 0) return true;
    return worldCompleted(worlds[idx - 1].id);
  }
  // Within a world, a node unlocks when the previous node in that world is done.
  function isNodeUnlocked(worldId, nodeId) {
    if (!isWorldUnlocked(worldId)) return false;
    var nodes = worldNodes(worldId);
    var idx = nodes.findIndex(function (n) { return n.id === nodeId; });
    if (idx <= 0) return true;
    return isNodeDone(nodes[idx - 1].id);
  }
  // Summit (final exam world) opens once all non-final worlds are complete.
  function checkSummitGate() {
    var worlds = EL.Course.worlds;
    for (var i = 0; i < worlds.length - 1; i++) {
      if (!worldCompleted(worlds[i].id)) return false;
    }
    if (!state.summitUnlocked) { state.summitUnlocked = true; save(); }
    return true;
  }

  function recordBossVictory(worldId) {
    if (state.bossVictories.indexOf(worldId) === -1) {
      state.bossVictories.push(worldId);
      save();
    }
  }

  /* =============================================================
     EXAM RESULTS
     ============================================================= */
  function recordExam(score, total, byCat) {
    var entry = { date: Date.now(), score: score, total: total, byCat: byCat };
    state.examHistory.unshift(entry);
    if (state.examHistory.length > 25) state.examHistory.pop();
    if (score > state.bestExam) state.bestExam = score;
    if (score >= 90 && !state.gameWon) state.gameWon = true;
    save();
    return entry;
  }

  /* =============================================================
     DAILY QUEST
     ============================================================= */
  var QUEST_POOL = [
    { type: "answers", label: "Answer 12 questions correctly", icon: "🎯", target: 12, rewardXp: 120 },
    { type: "lessons", label: "Finish 2 lessons", icon: "📚", target: 2, rewardXp: 100 },
    { type: "games",   label: "Win 2 mini-games", icon: "🎮", target: 2, rewardXp: 130 },
    { type: "combo",   label: "Reach a 5× combo", icon: "🔥", target: 5, rewardXp: 110 },
    { type: "stars",   label: "Earn 6 mastery stars", icon: "⭐", target: 6, rewardXp: 140 }
  ];
  // deterministic pick from the date so the quest is stable all day
  function ensureDailyQuest() {
    var today = todayStr();
    if (state.dailyQuest && state.dailyQuest.date === today) return state.dailyQuest;
    var seed = 0, s = today;
    for (var i = 0; i < s.length; i++) seed = (seed * 31 + s.charCodeAt(i)) >>> 0;
    var pick = QUEST_POOL[seed % QUEST_POOL.length];
    state.dailyQuest = {
      date: today, type: pick.type, label: pick.label, icon: pick.icon,
      target: pick.target, progress: 0, claimed: false, rewardXp: pick.rewardXp
    };
    save();
    return state.dailyQuest;
  }
  // advance quest progress; returns true if it just completed
  function questProgress(type, amount) {
    var q = ensureDailyQuest();
    if (q.type !== type || q.claimed) return false;
    var was = q.progress >= q.target;
    q.progress = Math.min(q.target, q.progress + (amount || 1));
    save();
    return !was && q.progress >= q.target;
  }
  function claimQuest() {
    var q = ensureDailyQuest();
    if (q.claimed || q.progress < q.target) return 0;
    q.claimed = true; save();
    addXp(q.rewardXp);
    return q.rewardXp;
  }

  /* =============================================================
     SETTINGS
     ============================================================= */
  function setSetting(key, val) {
    state.settings[key] = val;
    save();
  }

  /* =============================================================
     IMPORT / EXPORT / RESET
     ============================================================= */
  function exportJson() { return JSON.stringify(state, null, 2); }
  function importJson(str) {
    var parsed = JSON.parse(str);
    state = mergeDefaults(freshState(), parsed);
    save();
    return state;
  }
  function reset() {
    state = freshState();
    runCombo = 0;
    save();
    return state;
  }

  /* ---- expose ---- */
  EL.Progress = {
    load: load, save: save, get: get,
    levelInfo: levelInfo, rankTitle: rankTitle, addXp: addXp,
    touchActivity: touchActivity,
    comboHit: comboHit, comboBreak: comboBreak, comboValue: comboValue, comboMultiplier: comboMultiplier,
    recordAnswer: recordAnswer,
    starsFor: starsFor, completeNode: completeNode, nodeRec: nodeRec, isNodeDone: isNodeDone,
    worldMastery: worldMastery, worldCompleted: worldCompleted,
    isWorldUnlocked: isWorldUnlocked, isNodeUnlocked: isNodeUnlocked,
    checkSummitGate: checkSummitGate, recordBossVictory: recordBossVictory,
    recordExam: recordExam,
    ensureDailyQuest: ensureDailyQuest, questProgress: questProgress, claimQuest: claimQuest,
    setSetting: setSetting,
    exportJson: exportJson, importJson: importJson, reset: reset,
    todayStr: todayStr,
    storageAvailable: function () { return storageOk; }
  };
})();
