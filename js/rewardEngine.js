/* =============================================================
   EXCEL LADDER — rewardEngine.js
   The dopamine layer (the *healthy* kind): XP flashes, confetti,
   generated sound effects, optional haptics, toasts, badges, and
   collectible Excel tools. No external assets — confetti is canvas,
   sound is the Web Audio API.
   ============================================================= */
(function () {
  "use strict";
  var EL = (window.EL = window.EL || {});

  /* ---- reduced-motion awareness ---- */
  function motionReduced() {
    if (document.body.classList.contains("reduced")) return true;
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
    catch (e) { return false; }
  }
  function soundOn() {
    var s = EL.Progress && EL.Progress.get();
    return !s || s.settings.sound !== false;
  }
  function hapticsOn() {
    var s = EL.Progress && EL.Progress.get();
    return (!s || s.settings.haptics !== false) && typeof navigator.vibrate === "function";
  }

  /* =============================================================
     SOUND — synthesized tones via Web Audio (no files)
     ============================================================= */
  var actx = null;
  function ctx() {
    if (actx) { if (actx.state === "suspended") actx.resume(); return actx; }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      actx = new AC();
      return actx;
    } catch (e) { return null; }
  }
  function tone(freq, dur, type, gain, when) {
    var c = ctx(); if (!c) return;
    var t0 = c.currentTime + (when || 0);
    var osc = c.createOscillator(), g = c.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.15, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(c.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  var SFX = {
    click:   function () { tone(420, 0.06, "triangle", 0.08); },
    correct: function () { tone(660, 0.10, "sine", 0.16); tone(990, 0.14, "sine", 0.12, 0.08); },
    wrong:   function () { tone(200, 0.18, "sawtooth", 0.12); tone(150, 0.22, "sawtooth", 0.10, 0.06); },
    combo:   function () { tone(880, 0.08, "sine", 0.14); tone(1175, 0.10, "sine", 0.12, 0.06); tone(1568, 0.12, "sine", 0.10, 0.12); },
    badge:   function () { tone(784, 0.12, "triangle", 0.16); tone(1047, 0.16, "triangle", 0.14, 0.10); },
    levelup: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.16, "triangle", 0.15, i * 0.09); }); },
    win:     function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.22, "sine", 0.16, i * 0.12); }); },
    hit:     function () { tone(330, 0.10, "square", 0.12); },
    open:    function () { tone(523, 0.10, "sine", 0.12); tone(784, 0.14, "sine", 0.10, 0.08); }
  };
  function sound(name) { if (soundOn() && SFX[name]) try { SFX[name](); } catch (e) {} }

  /* =============================================================
     HAPTICS — feature-detected, graceful no-op fallback
     ============================================================= */
  function haptic(pattern) { if (hapticsOn()) try { navigator.vibrate(pattern); } catch (e) {} }
  var HAPTIC = {
    tap: function () { haptic(8); },
    correct: function () { haptic(14); },
    wrong: function () { haptic([0, 40, 30, 40]); },
    win: function () { haptic([0, 30, 40, 30, 40, 60]); },
    badge: function () { haptic([0, 20, 30, 20]); }
  };

  /* =============================================================
     CONFETTI — canvas particle burst (palette-colored)
     ============================================================= */
  var canvas, cctx, particles = [], rafId = null, dpr = 1;
  function setupCanvas() {
    canvas = document.getElementById("fxCanvas");
    if (!canvas) return false;
    cctx = canvas.getContext("2d");
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    return true;
  }
  function resizeCanvas() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
  }
  var COLORS = ["#19c39a", "#46f0c4", "#ffcf5c", "#ff7a45", "#ff4d6d", "#eaf6f2"];
  function spawn(x, y, count, power) {
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = (Math.random() * 0.6 + 0.4) * (power || 9);
      particles.push({
        x: x * dpr, y: y * dpr,
        vx: Math.cos(ang) * spd * dpr,
        vy: (Math.sin(ang) * spd - (Math.random() * 4 + 2)) * dpr,
        size: (Math.random() * 6 + 4) * dpr,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        life: 1, decay: Math.random() * 0.012 + 0.006,
        shape: Math.random() > 0.5 ? "rect" : "circle"
      });
    }
    if (!rafId) loop();
  }
  function loop() {
    if (!cctx) { rafId = null; return; }
    cctx.clearRect(0, 0, canvas.width, canvas.height);
    var grav = 0.22 * dpr;
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.vy += grav; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.rot += p.vr; p.life -= p.decay;
      if (p.life <= 0 || p.y > canvas.height + 40) { particles.splice(i, 1); continue; }
      cctx.save();
      cctx.globalAlpha = Math.max(0, p.life);
      cctx.translate(p.x, p.y); cctx.rotate(p.rot); cctx.fillStyle = p.color;
      if (p.shape === "rect") cctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      else { cctx.beginPath(); cctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); cctx.fill(); }
      cctx.restore();
    }
    if (particles.length) rafId = requestAnimationFrame(loop);
    else { cctx.clearRect(0, 0, canvas.width, canvas.height); rafId = null; }
  }
  // celebratory shower from the top
  function confetti(intensity) {
    if (!canvas && !setupCanvas()) return;
    if (motionReduced()) { lightFlash(); return; }
    var n = intensity === "big" ? 140 : intensity === "small" ? 40 : 90;
    var bursts = intensity === "big" ? 5 : 3;
    for (var b = 0; b < bursts; b++) {
      var x = window.innerWidth * (0.2 + Math.random() * 0.6);
      spawn(x, window.innerHeight * 0.2, Math.round(n / bursts), 11);
    }
  }
  function burst(x, y) {
    if (!canvas && !setupCanvas()) return;
    if (motionReduced()) return;
    spawn(x, y, 26, 8);
  }
  function lightFlash() {
    // reduced-motion celebration: a brief screen glow
    var f = document.createElement("div");
    f.style.cssText = "position:fixed;inset:0;z-index:75;pointer-events:none;background:radial-gradient(circle at 50% 40%, rgba(70,240,196,.28), transparent 60%);opacity:0;transition:opacity .25s ease;";
    document.body.appendChild(f);
    requestAnimationFrame(function () { f.style.opacity = "1"; });
    setTimeout(function () { f.style.opacity = "0"; setTimeout(function () { f.remove(); }, 300); }, 260);
  }

  /* =============================================================
     TOASTS + FLOATING XP CHIPS + LEVEL-UP MODAL
     ============================================================= */
  function toast(opts) {
    var host = document.getElementById("toastHost");
    if (!host) return;
    var el = document.createElement("div");
    el.className = "toast";
    el.innerHTML =
      '<div class="t-ico">' + (opts.icon || "✨") + "</div>" +
      '<div class="t-text"><div class="t-title"></div>' +
      (opts.sub ? '<div class="t-sub"></div>' : "") + "</div>";
    el.querySelector(".t-title").textContent = opts.title || "";
    if (opts.sub) el.querySelector(".t-sub").textContent = opts.sub;
    host.appendChild(el);
    setTimeout(function () {
      el.classList.add("out");
      setTimeout(function () { el.remove(); }, 320);
    }, opts.duration || 2600);
  }

  function floatChip(text) {
    var el = document.createElement("div");
    el.className = "float-chip";
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 1150);
  }

  function levelUpModal(level, title) {
    sound("levelup"); HAPTIC.win(); confetti("big");
    var host = document.getElementById("modalHost");
    if (!host) return;
    host.hidden = false;
    host.innerHTML =
      '<div class="modal glass">' +
        '<div class="m-emoji">⭐</div>' +
        "<h3>Level " + level + "!</h3>" +
        "<p>You climbed to a new rank: <b>" + title + "</b>. The canyon trail rises ahead.</p>" +
        '<button class="btn gold full" id="luClose">Keep Climbing</button>' +
      "</div>";
    host.querySelector("#luClose").addEventListener("click", function () {
      sound("click"); host.hidden = true; host.innerHTML = "";
    });
  }

  function rewardModal(opts) {
    var host = document.getElementById("modalHost");
    if (!host) return;
    sound(opts.sfx || "badge"); HAPTIC.badge();
    if (opts.confetti) confetti(opts.confetti);
    host.hidden = false;
    host.innerHTML =
      '<div class="modal glass">' +
        '<div class="m-emoji">' + (opts.emoji || "🏅") + "</div>" +
        "<h3>" + (opts.title || "Reward!") + "</h3>" +
        "<p>" + (opts.body || "") + "</p>" +
        '<button class="btn full" id="rmClose">' + (opts.cta || "Nice!") + "</button>" +
      "</div>";
    host.querySelector("#rmClose").addEventListener("click", function () {
      sound("click"); host.hidden = true; host.innerHTML = "";
      if (opts.onClose) opts.onClose();
    });
  }

  /* =============================================================
     BADGES
     ============================================================= */
  function worldDone(id) { return EL.Progress.worldCompleted(id); }
  var BADGES = [
    { id: "first_steps", name: "First Steps", emoji: "👣", desc: "Clear your first challenge.",
      test: function (s) { return Object.keys(s.nodes).some(function (k) { return s.nodes[k].completed; }); } },
    { id: "formula_scout", name: "Formula Scout", emoji: "🧮", desc: "Complete Formula Falls.",
      test: function () { return worldDone("w3"); } },
    { id: "cell_ranger", name: "Cell Ranger", emoji: "🎚️", desc: "Complete Reference Ridge.",
      test: function () { return worldDone("w4"); } },
    { id: "table_trailblazer", name: "Table Trailblazer", emoji: "📋", desc: "Complete Table Trail.",
      test: function () { return worldDone("w5"); } },
    { id: "lookup_legend", name: "Lookup Legend", emoji: "🧭", desc: "Complete Lookup Ledges.",
      test: function () { return worldDone("w6"); } },
    { id: "pivot_climber", name: "Pivot Peak Climber", emoji: "🔺", desc: "Complete Pivot Peak.",
      test: function () { return worldDone("w7"); } },
    { id: "query_master", name: "Power Query Cave Master", emoji: "⛏️", desc: "Complete Query Caverns.",
      test: function () { return worldDone("w8"); } },
    { id: "dashboard_architect", name: "Dashboard Overlook Architect", emoji: "📊", desc: "Complete Dashboard Overlook.",
      test: function () { return worldDone("w9"); } },
    { id: "summit_master", name: "Canyon Summit Excel Master", emoji: "🏔️", desc: "Score 90+ on the Summit Exam.",
      test: function (s) { return s.gameWon; } },
    { id: "streak_3", name: "Trail Habit", emoji: "🔥", desc: "Reach a 3-day streak.",
      test: function (s) { return s.bestDayStreak >= 3; } },
    { id: "streak_7", name: "Canyon Regular", emoji: "🔥", desc: "Reach a 7-day streak.",
      test: function (s) { return s.bestDayStreak >= 7; } },
    { id: "streak_30", name: "Ranger's Resolve", emoji: "🗓️", desc: "Reach a 30-day streak.",
      test: function (s) { return s.bestDayStreak >= 30; } },
    { id: "combo_5", name: "On a Roll", emoji: "⚡", desc: "Hit a 5× combo.",
      test: function (s) { return s.bestCombo >= 5; } },
    { id: "combo_10", name: "Unstoppable", emoji: "🌟", desc: "Hit a 10× combo.",
      test: function (s) { return s.bestCombo >= 10; } },
    { id: "sharp_50", name: "Sharpshooter", emoji: "🎯", desc: "Answer 50 questions correctly.",
      test: function (s) { return s.totalCorrect >= 50; } },
    { id: "sharp_250", name: "Marksman", emoji: "🏹", desc: "Answer 250 questions correctly.",
      test: function (s) { return s.totalCorrect >= 250; } },
    { id: "boss_3", name: "Monster Hunter", emoji: "👾", desc: "Defeat 3 bosses.",
      test: function (s) { return s.bossVictories.length >= 3; } },
    { id: "perfect_10", name: "Perfectionist", emoji: "💎", desc: "Earn 3 stars on 10 challenges.",
      test: function (s) { var n = 0; for (var k in s.nodes) if (s.nodes[k].stars >= 3) n++; return n >= 10; } },
    { id: "explorer", name: "Trail Opener", emoji: "🚩", desc: "Unlock the Summit Trial.",
      test: function (s) { return s.summitUnlocked; } }
  ];
  function badgeById(id) { for (var i = 0; i < BADGES.length; i++) if (BADGES[i].id === id) return BADGES[i]; return null; }

  // evaluate all; award + announce any newly earned; returns array of newly earned badge objs
  function checkBadges() {
    var s = EL.Progress.get();
    var earned = [];
    for (var i = 0; i < BADGES.length; i++) {
      var b = BADGES[i];
      if (s.badges.indexOf(b.id) === -1 && b.test(s)) {
        s.badges.push(b.id);
        earned.push(b);
      }
    }
    if (earned.length) {
      EL.Progress.save();
      // announce the first via modal, rest via toast (avoid stacking modals)
      var first = earned[0];
      rewardModal({
        emoji: first.emoji, title: "Badge Earned: " + first.name,
        body: first.desc, cta: "Add to wall", sfx: "badge", confetti: "small"
      });
      for (var j = 1; j < earned.length; j++) {
        toast({ icon: earned[j].emoji, title: "Badge: " + earned[j].name, sub: earned[j].desc });
      }
    }
    return earned;
  }

  /* =============================================================
     COLLECTIBLE EXCEL TOOLS — awarded on boss victory per world
     ============================================================= */
  var COLLECTIBLES = [
    { id: "tape_measure", name: "Surveyor's Tape (Navigation)", emoji: "📐", world: "w1" },
    { id: "paint_kit", name: "Formatting Paint Kit", emoji: "🎨", world: "w2" },
    { id: "abacus", name: "Formula Abacus", emoji: "🧮", world: "w3" },
    { id: "anchor", name: "Absolute Anchor ($)", emoji: "⚓", world: "w4" },
    { id: "filter_net", name: "Table Filter Net", emoji: "🕸️", world: "w5" },
    { id: "compass", name: "XLOOKUP Compass", emoji: "🧭", world: "w6" },
    { id: "pivot_lens", name: "Pivot Lens", emoji: "🔍", world: "w7" },
    { id: "pickaxe", name: "Query Pickaxe", emoji: "⛏️", world: "w8" },
    { id: "easel", name: "Dashboard Easel", emoji: "🖼️", world: "w9" },
    { id: "summit_torch", name: "Summit Torch", emoji: "🔦", world: "w10" }
  ];
  function awardCollectibleForWorld(worldId) {
    var s = EL.Progress.get();
    var c = COLLECTIBLES.find(function (x) { return x.world === worldId; });
    if (c && s.collectibles.indexOf(c.id) === -1) {
      s.collectibles.push(c.id);
      EL.Progress.save();
      toast({ icon: c.emoji, title: "Tool collected!", sub: c.name });
      return c;
    }
    return null;
  }

  /* ---- expose ---- */
  EL.Reward = {
    sound: sound, SFX: SFX,
    haptic: haptic, HAPTIC: HAPTIC,
    confetti: confetti, burst: burst,
    toast: toast, floatChip: floatChip,
    levelUpModal: levelUpModal, rewardModal: rewardModal,
    BADGES: BADGES, badgeById: badgeById, checkBadges: checkBadges,
    COLLECTIBLES: COLLECTIBLES, awardCollectibleForWorld: awardCollectibleForWorld,
    motionReduced: motionReduced,
    initCanvas: setupCanvas
  };
})();
