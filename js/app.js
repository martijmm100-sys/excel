/* =============================================================
   EXCEL LADDER — app.js
   The coordinator: boots the app, routes between the 11 screens,
   renders each one against the existing styles.css classes, and
   wires XP, combos, badges, unlocks, the daily quest, and the
   Summit Exam together.

   Screens: splash, home, map, world, lesson, game, practice,
            practiceRun, exam, victory, achievements, settings.
   ============================================================= */
(function () {
  "use strict";
  var EL = (window.EL = window.EL || {});
  var P = function () { return EL.Progress; };
  var Rw = function () { return EL.Reward; };
  var C = function () { return EL.Course; };
  var Q = function () { return EL.Questions; };

  /* ---------- DOM helpers ---------- */
  function el(tag, props, kids) {
    var node = document.createElement(tag);
    if (props) Object.keys(props).forEach(function (k) {
      if (k === "class") node.className = props[k];
      else if (k === "html") node.innerHTML = props[k];
      else if (k === "text") node.textContent = props[k];
      else if (k.slice(0, 2) === "on" && typeof props[k] === "function") node.addEventListener(k.slice(2), props[k]);
      else node.setAttribute(k, props[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) node.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return node;
  }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function fmt(n) { return (n || 0).toLocaleString(); }

  var mount, navEl, current = { route: "splash", params: {} }, pendingLevelUp = null;

  /* =============================================================
     ROUTER + NAV
     ============================================================= */
  var SCREENS;
  function go(route, params) { current = { route: route, params: params || {} }; render(); }
  function render() {
    var build = SCREENS[current.route] || Home;
    clear(mount);
    var scr = el("div", { class: "screen" });
    mount.appendChild(scr);
    build(scr, current.params);
    setNav();
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  var NAV_MAP = { home: "home", map: "map", world: "map", practice: "practice", practiceRun: "practice", achievements: "achievements", settings: "settings" };
  var HIDE_NAV = { splash: 1, lesson: 1, game: 1, exam: 1, victory: 1, practiceRun: 1 };
  function setNav() {
    var hide = !!HIDE_NAV[current.route];
    navEl.hidden = hide;
    mount.classList.toggle("no-nav", hide);
    var active = NAV_MAP[current.route];
    var btns = navEl.querySelectorAll(".nav-btn");
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle("active", btns[i].getAttribute("data-route") === active);
  }

  /* =============================================================
     SCORING / AWARD HELPERS
     ============================================================= */
  function awardAnswer(correct) {
    if (correct) {
      var combo = P().comboHit();
      var mult = P().comboMultiplier();
      var xp = Math.round(10 * mult);
      var r = P().addXp(xp);
      P().recordAnswer(true);
      P().questProgress("answers", 1);
      var q = P().ensureDailyQuest();
      if (q.type === "combo" && combo > q.progress) P().questProgress("combo", combo - q.progress);
      if (r.leveledUp) pendingLevelUp = r.newLevel;
      return xp;
    }
    P().comboBreak();
    P().recordAnswer(false);
    return 0;
  }

  function completeNodeFlow(node, world, score) {
    var res = P().completeNode(node.id, score);
    if (res.firstClear) {
      if (node.type === "lesson") P().questProgress("lessons", 1);
      if (res.stars > 0) P().questProgress("stars", res.stars);
    }
    if ((node.type === "game" || node.type === "boss") && score >= 0.5) P().questProgress("games", 1);
    if (node.type === "boss" && score >= 0.5) { P().recordBossVictory(world.id); Rw().awardCollectibleForWorld(world.id); }
    P().checkSummitGate();
    flushCelebrations();
  }
  function flushCelebrations() {
    var earned = Rw().checkBadges();
    if (pendingLevelUp) {
      var lvl = pendingLevelUp; pendingLevelUp = null;
      var title = P().rankTitle(lvl);
      if (earned.length) Rw().toast({ icon: "⭐", title: "Level " + lvl + "!", sub: "New rank: " + title });
      else Rw().levelUpModal(lvl, title);
    }
  }

  function openNode(world, node) {
    if (node.type === "lesson") return go("lesson", { worldId: world.id, nodeId: node.id });
    if (node.type === "game" || node.type === "boss") return go("game", { worldId: world.id, nodeId: node.id });
    if (node.type === "exam") return go("exam", {});
  }

  function findNextNode() {
    var worlds = C().worlds;
    for (var i = 0; i < worlds.length; i++) {
      var w = worlds[i];
      if (!P().isWorldUnlocked(w.id)) continue;
      for (var j = 0; j < w.nodes.length; j++) {
        var n = w.nodes[j];
        if (n.type === "exam") {
          if (P().checkSummitGate() && !P().get().gameWon) return { world: w, node: n };
          continue;
        }
        if (P().isNodeUnlocked(w.id, n.id) && !P().isNodeDone(n.id)) return { world: w, node: n };
      }
    }
    return null;
  }

  function totalStars() {
    var s = P().get(), t = 0;
    for (var k in s.nodes) if (s.nodes[k]) t += (s.nodes[k].stars || 0);
    return t;
  }
  function nodesDone() {
    var s = P().get(), t = 0;
    for (var k in s.nodes) if (s.nodes[k] && s.nodes[k].completed) t++;
    return t;
  }

  /* ---------- shared: render a lesson example (grid or formula) ---------- */
  function buildExample(ex) {
    if (!ex) return null;
    if (ex.kind === "formula") {
      return el("div", {}, [
        el("div", { class: "formula", text: ex.code || "" }),
        ex.caption ? el("p", { class: "hint", text: ex.caption }) : null
      ]);
    }
    if (ex.kind === "grid" && ex.grid) {
      var g = ex.grid, hl = g.highlight || [];
      var thead = el("thead", {}, [ (function () {
        var tr = el("tr", {}, [ el("th", { text: "" }) ]);
        (g.labels || []).forEach(function (lab) { tr.appendChild(el("th", { text: lab })); });
        return tr;
      })() ]);
      var tbody = el("tbody", {});
      (g.rows || []).forEach(function (row, r) {
        var excelRow = r + 2;
        var tr = el("tr", {}, [ el("th", { text: String(excelRow) }) ]);
        row.forEach(function (val, c) {
          var addr = String.fromCharCode(65 + c) + excelRow;
          tr.appendChild(el("td", { class: hl.indexOf(addr) > -1 ? "hl" : "", text: String(val) }));
        });
        tbody.appendChild(tr);
      });
      return el("div", { class: "xl-grid" }, [ el("table", {}, [ thead, tbody ]) ]);
    }
    return null;
  }

  function backLink(label, fn) { return el("button", { class: "back-link", onclick: fn }, ["‹ " + label]); }

  /* =============================================================
     SPLASH
     ============================================================= */
  function Splash(scr) {
    scr.appendChild(el("div", { class: "splash" }, [
      el("div", { class: "badge-emoji", text: "🏔️" }),
      el("h1", { text: "Excel Ladder" }),
      el("div", { class: "river-rule" }),
      el("p", { class: "tagline", text: "Climb Little River Canyon and rise from spreadsheet novice to Microsoft 365 Excel master — one challenge at a time." }),
      el("div", { class: "start-wrap" }, [
        el("button", { class: "btn gold full", onclick: function () { go("home"); } }, ["Begin the Climb"])
      ]),
      el("button", { class: "back-link", onclick: function () { go("map"); }, style: "margin-top:14px" }, ["See the canyon map ›"]),
      el("p", { class: "sub-note", text: "Works offline once loaded • Your progress is saved on this device" })
    ]));
  }

  /* =============================================================
     HOME DASHBOARD
     ============================================================= */
  function Home(scr) {
    var s = P().get();
    var li = P().levelInfo(s.xp);
    var rank = P().rankTitle(li.level);
    var toNext = Math.max(0, li.levelEndXp - s.xp);

    // header + XP card
    var head = el("div", { class: "glass card" }, [
      el("div", { class: "home-head" }, [
        el("div", { class: "avatar-ring" }, [ el("span", { text: "🧗" }) ]),
        el("div", { class: "who" }, [
          el("div", { class: "rank-title", text: rank }),
          el("div", { class: "rank-sub", text: "Level " + li.level + " • " + fmt(s.xp) + " XP" })
        ])
      ]),
      el("div", { class: "xp-wrap" }, [
        el("div", { class: "xp-meta" }, [
          el("span", { text: "LEVEL " + li.level }),
          el("span", { text: toNext + " XP to level " + (li.level + 1) })
        ]),
        el("div", { class: "xp-track" }, [ el("div", { class: "xp-fill", style: "width:" + Math.round(li.pct * 100) + "%" }) ])
      ])
    ]);
    scr.appendChild(head);

    // stats
    scr.appendChild(el("div", { class: "stat-row" }, [
      el("div", { class: "glass stat flame" }, [ el("div", { class: "num", text: String(s.dayStreak || 0) }), el("div", { class: "lbl", text: "Day Streak" }) ]),
      el("div", { class: "glass stat gem" }, [ el("div", { class: "num", text: String(nodesDone()) }), el("div", { class: "lbl", text: "Cleared" }) ]),
      el("div", { class: "glass stat star" }, [ el("div", { class: "num", text: String(totalStars()) }), el("div", { class: "lbl", text: "Stars" }) ])
    ]));

    // continue card
    var next = findNextNode();
    var nextCard = el("div", { class: "glass card next-card" }, [ el("div", { class: "glow-orb" }) ]);
    if (next) {
      var typeLabel = next.node.type === "lesson" ? "Lesson" : next.node.type === "boss" ? "Boss Battle" : next.node.type === "exam" ? "Final Exam" : "Mini-Game";
      nextCard.appendChild(el("div", { class: "eyebrow", text: "Continue your climb" }));
      nextCard.appendChild(el("h3", { text: next.node.title }));
      nextCard.appendChild(el("p", { text: next.world.name + " • " + typeLabel }));
      nextCard.appendChild(el("button", { class: "btn gold full", onclick: function () { openNode(next.world, next.node); } }, ["Continue ›"]));
    } else {
      nextCard.appendChild(el("div", { class: "eyebrow", text: "Canyon complete" }));
      nextCard.appendChild(el("h3", { text: "You've mastered the climb" }));
      nextCard.appendChild(el("p", { text: "Replay any world to sharpen your stars, or retake the Summit Exam." }));
      nextCard.appendChild(el("button", { class: "btn gold full", onclick: function () { go("map"); } }, ["Open the Map"]));
    }
    scr.appendChild(nextCard);

    // daily quest
    var q = P().ensureDailyQuest();
    var qpct = Math.round((q.progress / q.target) * 100);
    var questCard = el("div", { class: "glass card quest" }, [
      el("div", { class: "q-ico", text: q.icon }),
      el("div", { class: "q-body" }, [
        el("div", { class: "q-title", text: "Daily Quest" }),
        el("div", { class: "q-prog", text: q.label + " — " + q.progress + "/" + q.target }),
        el("div", { class: "q-bar" }, [ el("i", { style: "width:" + qpct + "%" }) ])
      ]),
      (function () {
        if (q.claimed) return el("div", { class: "q-reward", text: "Claimed ✓" });
        if (q.progress >= q.target) return el("button", { class: "btn gold sm", onclick: function () {
          var got = P().claimQuest();
          if (got) Rw().toast({ icon: "🎁", title: "Quest reward!", sub: "+" + got + " XP" });
          flushCelebrations(); render();
        } }, ["Claim +" + q.rewardXp]);
        return el("div", { class: "q-reward", text: "+" + q.rewardXp + " XP" });
      })()
    ]);
    scr.appendChild(questCard);

    scr.appendChild(el("div", { class: "spacer-16" }));
    scr.appendChild(el("button", { class: "btn ghost full", onclick: function () { go("map"); } }, ["🗺️  View Canyon Map"]));
  }

  /* =============================================================
     CANYON MAP
     ============================================================= */
  function MapScreen(scr) {
    var done = nodesDone(), totalNodes = C().countNodes();
    var pct = totalNodes ? Math.round((done / totalNodes) * 100) : 0;

    scr.appendChild(el("div", { class: "map-head" }, [
      el("h2", { text: "Little River Canyon" }),
      el("p", { text: done + " of " + totalNodes + " challenges cleared • " + pct + "% to the summit" })
    ]));
    scr.appendChild(el("div", { class: "summit-flag", text: "🏔️" }));

    var trail = el("div", { class: "trail" }, [ el("div", { class: "trail-fill", style: "height:" + pct + "%" }) ]);
    C().worlds.forEach(function (w) {
      var completed = P().worldCompleted(w.id);
      var unlocked = P().isWorldUnlocked(w.id);
      var cls = "world-node " + (completed ? "completed" : unlocked ? "unlocked" : "locked");
      var stars = 0, max = w.nodes.length * 3;
      w.nodes.forEach(function (n) { var r = P().nodeRec(n.id); if (r) stars += r.stars; });
      var node = el("div", { class: cls, onclick: function () {
        if (unlocked || completed) go("world", { worldId: w.id });
        else Rw().toast({ icon: "🔒", title: "Locked", sub: "Finish the previous world to unlock " + w.name });
      } }, [
        el("div", { class: "marker", text: w.emoji }),
        el("div", { class: "w-body" }, [
          el("div", { class: "w-name", text: w.world + ". " + w.name }),
          el("div", { class: "w-sub", text: completed ? "Mastered" : unlocked ? "In progress" : "Locked" }),
          el("div", { class: "w-stars", text: "⭐ " + stars + " / " + max })
        ]),
        (!unlocked && !completed) ? el("div", { class: "lock-chip", text: "🔒" }) : null
      ]);
      trail.appendChild(node);
    });
    scr.appendChild(trail);
  }

  /* ===== expose internal refs for part B (assigned at end) ===== */
  EL._app = {
    el: el, clear: clear, fmt: fmt, go: go, render: render,
    awardAnswer: awardAnswer, completeNodeFlow: completeNodeFlow, flushCelebrations: flushCelebrations,
    openNode: openNode, findNextNode: findNextNode, totalStars: totalStars, nodesDone: nodesDone,
    buildExample: buildExample, backLink: backLink,
    Splash: Splash, Home: Home, MapScreen: MapScreen,
    getCurrent: function () { return current; }, setScreens: function (s) { SCREENS = s; },
    getMount: function () { return mount; }, getNav: function () { return navEl; },
    setMount: function (m, n) { mount = m; navEl = n; }
  };
})();

/* =============================================================
   EXCEL LADDER — app.js (part B): remaining screens + boot
   ============================================================= */
(function () {
  "use strict";
  var EL = window.EL;
  var A = EL._app;
  var el = A.el, clear = A.clear, fmt = A.fmt, go = A.go;
  var awardAnswer = A.awardAnswer, completeNodeFlow = A.completeNodeFlow, flushCelebrations = A.flushCelebrations;
  var openNode = A.openNode, buildExample = A.buildExample, backLink = A.backLink, nodesDone = A.nodesDone;
  var P = function () { return EL.Progress; };
  var Rw = function () { return EL.Reward; };
  var C = function () { return EL.Course; };
  var Qz = function () { return EL.Questions; };

  function typeMeta(t) {
    if (t === "lesson") return { ico: "📖", label: "Lesson" };
    if (t === "game") return { ico: "🎮", label: "Mini-Game" };
    if (t === "boss") return { ico: "👹", label: "Boss Battle" };
    if (t === "exam") return { ico: "🏔️", label: "Final Exam" };
    return { ico: "•", label: "" };
  }

  function masteryRing(pct) {
    var R = 40, CIRC = 2 * Math.PI * R;
    var off = CIRC * (1 - Math.max(0, Math.min(1, pct)));
    var svg =
      '<svg width="92" height="92" viewBox="0 0 92 92">' +
        '<defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#ffcf5c"/><stop offset="100%" stop-color="#46f0c4"/>' +
        '</linearGradient></defs>' +
        '<circle class="ring-bg" cx="46" cy="46" r="' + R + '" stroke-width="8"/>' +
        '<circle class="ring-fg" cx="46" cy="46" r="' + R + '" stroke-width="8" ' +
          'stroke-dasharray="' + CIRC.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
      '</svg>';
    return el("div", { class: "mastery-ring", html: svg + '<div class="ring-pct">' + Math.round(pct * 100) + "%</div>" });
  }

  /* =============================================================
     WORLD DETAIL
     ============================================================= */
  function World(scr, params) {
    var w = C().getWorld(params.worldId);
    if (!w) return go("map");
    scr.appendChild(backLink("Canyon Map", function () { go("map"); }));

    scr.appendChild(el("div", { class: "glass card world-hero" }, [
      el("div", { class: "w-emoji", text: w.emoji }),
      el("h2", { text: w.world + ". " + w.name }),
      el("p", { text: w.subtitle }),
      masteryRing(P().worldMastery(w.id))
    ]));

    var list = el("div", { class: "node-list" });
    w.nodes.forEach(function (n) {
      var meta = typeMeta(n.type);
      var done = P().isNodeDone(n.id);
      var unlocked = (n.type === "exam") ? P().checkSummitGate() : P().isNodeUnlocked(w.id, n.id);
      var rec = P().nodeRec(n.id);
      var statTxt;
      if (n.type === "exam") statTxt = unlocked ? "100 questions • pass at 90" : "Locked — clear every world first";
      else if (done) statTxt = "★".repeat(rec.stars) + "☆".repeat(3 - rec.stars) + "  •  best " + Math.round((rec.bestScore || 0) * 100) + "%";
      else if (unlocked) statTxt = (n.minutes || 0) + " min";
      else statTxt = "Locked";

      var cls = "node-item" + (done ? " done" : "") + (n.type === "boss" ? " boss" : "") + (!unlocked ? " locked" : "");
      list.appendChild(el("div", { class: cls, onclick: function () { if (unlocked) openNode(w, n); } }, [
        el("div", { class: "n-ico", text: meta.ico }),
        el("div", { class: "n-body" }, [
          el("div", { class: "n-type", text: meta.label }),
          el("div", { class: "n-title", text: n.title }),
          el("div", { class: "n-stat", text: statTxt })
        ]),
        el("div", { class: "n-go", text: unlocked ? "›" : "🔒" })
      ]));
    });
    scr.appendChild(list);
  }

  /* =============================================================
     LESSON  (Learn -> Check)
     ============================================================= */
  function Lesson(scr, params) {
    var w = C().getWorld(params.worldId);
    var found = C().findNode(params.nodeId);
    if (!w || !found) return go("map");
    var node = found.node;
    var st = { step: 0, wrongs: 0 };
    renderStep();

    function top(active) {
      return el("div", { class: "lesson-top" }, [
        backLink(w.name, function () { go("world", { worldId: w.id }); }),
        el("div", { class: "progress-dots" }, [
          el("div", { class: "dot" + (active === 0 ? " on" : "") }),
          el("div", { class: "dot" + (active === 1 ? " on" : "") })
        ])
      ]);
    }

    function renderStep() {
      clear(scr);
      if (st.step === 0) {
        scr.appendChild(top(0));
        var card = el("div", { class: "glass card lesson-card" }, [
          el("div", { class: "step-eyebrow eyebrow", text: "LESSON • " + w.name }),
          el("h2", { text: node.title })
        ]);
        var concept = el("div", { class: "concept" });
        (node.concept || []).forEach(function (p) { concept.appendChild(el("p", { text: p })); });
        card.appendChild(concept);
        var ex = buildExample(node.example); if (ex) card.appendChild(ex);
        if (node.why) card.appendChild(el("div", { class: "why" }, [ el("div", { class: "why-h", text: "Why it matters" }), el("div", { text: node.why }) ]));
        if (node.pitfall) card.appendChild(el("div", { class: "pitfall" }, [ el("div", { class: "why-h", text: "Common pitfall" }), el("div", { text: node.pitfall }) ]));
        if (node.apply) card.appendChild(el("p", { class: "q-context", html: "<b>In practice:</b> " + escapeHtml(node.apply) }));
        scr.appendChild(card);
        scr.appendChild(el("div", { class: "spacer-16" }));
        scr.appendChild(el("button", { class: "btn gold full", onclick: function () { st.step = 1; renderStep(); } }, ["Quiz me ›"]));
      } else {
        scr.appendChild(top(1));
        var chk = node.check || {};
        var qcard = el("div", { class: "glass card lesson-card" }, [
          el("div", { class: "step-eyebrow eyebrow", text: "CHECK YOUR UNDERSTANDING" }),
          el("p", { class: "q-stem" + (chk.mono ? " is-mono" : ""), text: chk.stem })
        ]);
        var choices = el("div", { class: "choices" });
        (chk.choices || []).forEach(function (c, idx) {
          var b = el("button", { class: "choice" + (chk.mono ? " is-mono" : ""), onclick: function () { pick(idx, choices, chk, qcard); } }, [
            document.createTextNode(c), el("span", { class: "pick", text: String.fromCharCode(65 + idx) })
          ]);
          choices.appendChild(b);
        });
        qcard.appendChild(choices);
        scr.appendChild(qcard);
      }
    }

    function pick(idx, choicesEl, chk, qcard) {
      var btns = choicesEl.querySelectorAll(".choice");
      for (var k = 0; k < btns.length; k++) { btns[k].disabled = true; if (k !== idx && k !== chk.answer) btns[k].classList.add("dim"); }
      var correct = idx === chk.answer;
      btns[chk.answer].classList.add("correct");
      if (!correct) btns[idx].classList.add("wrong");
      var xp = awardAnswer(correct);
      if (xp) Rw().floatChip("+" + xp + " XP");

      var fb = el("div", { class: "feedback " + (correct ? "good" : "bad") }, [
        el("div", { class: "f-head" }, [ correct ? "✓ Correct" : "✗ Not quite" ]),
        el("div", { class: "f-explain", text: chk.explain || "" })
      ]);
      if (correct && chk.apply) fb.appendChild(el("div", { class: "f-apply", html: "<b>Apply it:</b> " + escapeHtml(chk.apply) }));
      qcard.appendChild(fb);

      if (correct) {
        var score = st.wrongs === 0 ? 1 : 0.7;
        qcard.appendChild(el("button", { class: "btn gold full", onclick: function () {
          completeNodeFlow(node, w, score);
          go("world", { worldId: w.id });
        } }, ["Finish lesson ›"]));
      } else {
        st.wrongs++;
        qcard.appendChild(el("button", { class: "btn ghost full", onclick: function () { renderStep(); } }, ["Try again"]));
      }
      fb.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function escapeHtml(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  /* =============================================================
     GAME / BOSS  (delegates to EL.Game)
     ============================================================= */
  function Game(scr, params) {
    var w = C().getWorld(params.worldId);
    var found = C().findNode(params.nodeId);
    if (!w || !found || !found.node.game) return go("world", { worldId: params.worldId });
    var node = found.node;
    scr.appendChild(backLink(w.name, function () { go("world", { worldId: w.id }); }));
    scr.appendChild(el("div", { class: "eyebrow", text: (node.type === "boss" ? "BOSS BATTLE • " : "MINI-GAME • ") + w.name }));
    scr.appendChild(el("h2", { class: "section-title", text: node.title }));
    var arena = el("div", {});
    scr.appendChild(arena);
    EL.Game.play(arena, node.game, {
      onAnswer: function (correct) { return awardAnswer(correct); },
      onFinish: function (res) { completeNodeFlow(node, w, res.score); go("world", { worldId: w.id }); }
    });
  }

  /* =============================================================
     PRACTICE picker
     ============================================================= */
  var practiceCfg = { category: null, difficulty: null, count: 10 };
  function Practice(scr) {
    scr.appendChild(el("h2", { class: "section-title", text: "🎯 Practice Drills" }));
    scr.appendChild(el("p", { class: "muted", text: "Sharpen any topic with a quick drill. Questions are drawn at random and earn XP just like the climb." }));
    scr.appendChild(el("div", { class: "spacer-16" }));

    // difficulty
    var diffCard = el("div", { class: "glass card" }, [ el("div", { class: "eyebrow", text: "Difficulty" }) ]);
    var diffRow = el("div", { class: "btn-row", style: "margin-top:10px" });
    [["Any", null], ["Easy", "easy"], ["Medium", "medium"], ["Hard", "hard"]].forEach(function (d) {
      diffRow.appendChild(el("button", {
        class: "btn sm " + (practiceCfg.difficulty === d[1] ? "gold" : "ghost"),
        onclick: function () { practiceCfg.difficulty = d[1]; render2(); }
      }, [d[0]]));
    });
    diffCard.appendChild(diffRow);
    scr.appendChild(diffCard);
    scr.appendChild(el("div", { class: "spacer-16" }));

    // topics
    var topicCard = el("div", { class: "glass card" }, [ el("div", { class: "eyebrow", text: "Topic" }) ]);
    var topicWrap = el("div", { class: "collect-row", style: "margin-top:10px" });
    var cats = [["All Topics", null]].concat(Qz().categories().map(function (c) { return [c, c]; }));
    cats.forEach(function (c) {
      topicWrap.appendChild(el("button", {
        class: "tool-chip" + (practiceCfg.category === c[1] ? " have" : ""),
        onclick: function () { practiceCfg.category = c[1]; render2(); }
      }, [c[0]]));
    });
    topicCard.appendChild(topicWrap);
    scr.appendChild(topicCard);
    scr.appendChild(el("div", { class: "spacer-16" }));

    // count + start
    var countRow = el("div", { class: "btn-row" });
    [10, 20].forEach(function (n) {
      countRow.appendChild(el("button", { class: "btn sm " + (practiceCfg.count === n ? "gold" : "ghost"), onclick: function () { practiceCfg.count = n; render2(); } }, [n + " questions"]));
    });
    scr.appendChild(countRow);
    scr.appendChild(el("div", { class: "spacer-16" }));
    scr.appendChild(el("button", { class: "btn gold full", onclick: function () {
      go("practiceRun", { category: practiceCfg.category, difficulty: practiceCfg.difficulty, count: practiceCfg.count });
    } }, ["Start Drill ›"]));

    function render2() { go("practice"); }
  }

  /* =============================================================
     PRACTICE RUN  (reuses the rounds engine)
     ============================================================= */
  function PracticeRun(scr, params) {
    var qs = Qz().drawPractice(params.count || 10, { category: params.category, difficulty: params.difficulty });
    var label = (params.category || "All topics") + (params.difficulty ? " • " + params.difficulty : "");
    scr.appendChild(backLink("Practice", function () { go("practice"); }));
    if (!qs.length) { scr.appendChild(el("div", { class: "glass card center" }, [ el("p", { text: "No questions match that filter." }) ])); return; }
    var spec = {
      engine: "rounds", skin: "match", lives: 0,
      intro: "Practice drill — " + label + " (" + qs.length + " questions).",
      rounds: qs.map(function (q) { return { stem: q.q, choices: q.choices, answer: q.answer, explain: q.explain }; })
    };
    var arena = el("div", {});
    scr.appendChild(arena);
    EL.Game.play(arena, spec, {
      onAnswer: function (correct) { return awardAnswer(correct); },
      onFinish: function () { flushCelebrations(); go("practice"); }
    });
  }

  /* =============================================================
     SUMMIT EXAM  (100 questions, pass at 90)
     ============================================================= */
  function Exam(scr) {
    var st = { started: false, i: 0, correct: 0, perCat: {}, qs: [] };
    renderExam();

    function renderExam() {
      clear(scr);
      if (!st.started) {
        scr.appendChild(backLink("Map", function () { go("map"); }));
        scr.appendChild(el("div", { class: "glass card center" }, [
          el("div", { class: "badge-emoji", text: "🏔️", style: "font-size:3rem" }),
          el("h2", { class: "section-title", text: "The Summit Exam" }),
          el("p", { class: "muted", text: "100 questions drawn at random from a bank of 250, covering everything from the canyon floor to the summit. Score 90 or higher to conquer the climb." }),
          el("p", { class: "muted", text: "Retakes are always free — and reshuffled, so no two attempts are the same." }),
          el("div", { class: "spacer-16" }),
          el("button", { class: "btn gold full", onclick: function () { st.started = true; st.qs = Qz().drawExam(100); renderExam(); } }, ["Begin the Summit Exam"])
        ]));
        return;
      }
      scr.appendChild(backLink("Leave exam", function () {
        if (window.confirm("Leave the exam? Your progress on this attempt will be lost.")) go("map");
      }));
      var rb = el("div", { class: "run-bar" }, [
        el("div", { class: "rb-track" }, [ el("div", { class: "rb-fill", style: "width:" + Math.round((st.i / st.qs.length) * 100) + "%" }) ]),
        el("div", { class: "rb-count", text: (st.i + 1) + " / " + st.qs.length })
      ]);
      scr.appendChild(rb);
      var q = st.qs[st.i];
      var card = el("div", { class: "glass card" }, [ el("p", { class: "q-stem", text: q.q }) ]);
      var choices = el("div", { class: "choices" });
      q.choices.forEach(function (c, idx) {
        var b = el("button", { class: "choice", onclick: function () { answer(idx, choices, q, b); } }, [
          document.createTextNode(c), el("span", { class: "pick", text: String.fromCharCode(65 + idx) })
        ]);
        choices.appendChild(b);
      });
      card.appendChild(choices);
      scr.appendChild(card);
    }

    function answer(idx, choicesEl, q, btn) {
      var btns = choicesEl.querySelectorAll(".choice");
      for (var k = 0; k < btns.length; k++) btns[k].disabled = true;
      var correct = idx === q.answer;
      btn.classList.add(correct ? "correct" : "wrong");
      if (!correct) btns[q.answer].classList.add("correct");
      if (correct) st.correct++;
      var pc = st.perCat[q.category] || { c: 0, t: 0 };
      pc.t++; if (correct) pc.c++; st.perCat[q.category] = pc;
      var xp = awardAnswer(correct);
      if (xp) Rw().floatChip("+" + xp);
      setTimeout(function () {
        st.i++;
        if (st.i >= st.qs.length) finishExam();
        else renderExam();
      }, 430);
    }

    function finishExam() {
      var byCat = {};
      Object.keys(st.perCat).forEach(function (cat) { byCat[cat] = st.perCat[cat].c / st.perCat[cat].t; });
      P().recordExam(st.correct, st.qs.length, byCat);
      flushCelebrations(); // awards summit_master (gameWon) + sharpshooter badges, level-ups
      go("victory", { passed: st.correct >= 90, score: st.correct, total: st.qs.length, perCat: st.perCat });
    }
  }

  /* =============================================================
     VICTORY / EXAM RESULT  (with weak-area report)
     ============================================================= */
  function Victory(scr, params) {
    var passed = !!params.passed, score = params.score || 0, total = params.total || 100;
    if (passed) Rw().confetti("big");

    var head;
    if (passed) {
      head = el("div", { class: "victory" }, [
        el("div", { class: "trophy", text: "🏆" }),
        el("h1", { text: "Summit Conquered!" }),
        el("div", { class: "score-big", text: score + " / " + total }),
        el("p", { text: "You've proven mastery across the whole canyon — from cells and formatting to PivotTables, Power Query, dynamic arrays, LAMBDA, and dashboards. Excel Ladder complete." })
      ]);
    } else {
      head = el("div", { class: "glass card center" }, [
        el("div", { class: "result-emoji", text: "🧗", style: "font-size:3rem" }),
        el("h2", { class: "section-title", text: "So close!" }),
        el("div", { class: "score-big", text: score + " / " + total, style: "color:var(--gold)" }),
        el("p", { class: "muted", text: "You need 90 to reach the summit. Review your weak areas below, drill them, and try again — the exam reshuffles every time." })
      ]);
    }
    scr.appendChild(head);

    // weak-area report
    var cats = Object.keys(params.perCat || {});
    if (cats.length) {
      cats.sort(function (a, b) { return (params.perCat[a].c / params.perCat[a].t) - (params.perCat[b].c / params.perCat[b].t); });
      var report = el("div", { class: "glass card" }, [ el("div", { class: "eyebrow", text: "Performance by topic (weakest first)" }) ]);
      var listEl = el("div", { class: "result-cats" });
      cats.forEach(function (cat) {
        var pc = params.perCat[cat], pct = pc.c / pc.t;
        var lvl = pct >= 0.8 ? "hi" : pct >= 0.5 ? "mid" : "lo";
        listEl.appendChild(el("div", { class: "cat-row" }, [
          el("div", { class: "c-name", text: cat + "  (" + pc.c + "/" + pc.t + ")" }),
          el("div", { class: "c-bar" }, [ el("i", { class: lvl, style: "width:" + Math.round(pct * 100) + "%" }) ]),
          el("div", { class: "c-pct", text: Math.round(pct * 100) + "%" })
        ]));
      });
      report.appendChild(listEl);
      scr.appendChild(report);
    }

    scr.appendChild(el("div", { class: "spacer-16" }));
    var actions = el("div", { class: "btn-row" });
    if (passed) {
      actions.appendChild(el("button", { class: "btn gold", onclick: function () { go("achievements"); } }, ["View Badges"]));
      actions.appendChild(el("button", { class: "btn ghost", onclick: function () { go("map"); } }, ["Back to Map"]));
    } else {
      actions.appendChild(el("button", { class: "btn gold", onclick: function () { go("exam"); } }, ["Retake Exam"]));
      actions.appendChild(el("button", { class: "btn ghost", onclick: function () { go("practice"); } }, ["Practice"]));
    }
    scr.appendChild(actions);
    if (!passed) { scr.appendChild(el("div", { class: "spacer-8" })); scr.appendChild(el("button", { class: "back-link", onclick: function () { go("map"); } }, ["‹ Back to Map"])); }
  }

  /* =============================================================
     ACHIEVEMENTS
     ============================================================= */
  function Achievements(scr) {
    var s = P().get();
    var badges = Rw().BADGES, owned = s.badges || [];
    scr.appendChild(el("h2", { class: "section-title", text: "🏅 Achievements" }));
    scr.appendChild(el("p", { class: "muted", text: owned.length + " of " + badges.length + " badges earned" }));
    scr.appendChild(el("div", { class: "spacer-16" }));

    var grid = el("div", { class: "ach-grid" });
    badges.forEach(function (b) {
      var have = owned.indexOf(b.id) > -1;
      grid.appendChild(el("div", { class: "glass badge " + (have ? "earned" : "locked"), title: b.desc }, [
        el("div", { class: "b-emoji", text: b.emoji }),
        el("div", { class: "b-name", text: have ? b.name : "Locked" })
      ]));
    });
    scr.appendChild(grid);

    scr.appendChild(el("div", { class: "spacer-24" }));
    scr.appendChild(el("h2", { class: "section-title", text: "🧰 Excel Tools Collected" }));
    scr.appendChild(el("p", { class: "muted", text: "Defeat each world's boss to collect its tool." }));
    var coll = el("div", { class: "collect-row" });
    Rw().COLLECTIBLES.forEach(function (c) {
      var have = (s.collectibles || []).indexOf(c.id) > -1;
      coll.appendChild(el("div", { class: "tool-chip" + (have ? " have" : ""), text: c.emoji + " " + (have ? c.name : "???") }));
    });
    scr.appendChild(coll);

    if (s.bestExam > 0) {
      scr.appendChild(el("div", { class: "spacer-24" }));
      scr.appendChild(el("div", { class: "glass card center" }, [
        el("div", { class: "eyebrow", text: "Best Summit Exam" }),
        el("div", { class: "score-big", text: s.bestExam + " / 100", style: "color:var(--river-glow);font-size:2.4rem;margin:8px 0" }),
        el("p", { class: "muted", text: s.gameWon ? "Summit conquered. 🏔️" : "90 to conquer the summit — keep climbing." })
      ]));
    }
  }

  /* =============================================================
     SETTINGS
     ============================================================= */
  function Settings(scr) {
    var s = P().get();
    scr.appendChild(el("h2", { class: "section-title", text: "⚙️ Settings" }));

    var card = el("div", { class: "glass card" });
    card.appendChild(settingRow("Sound effects", "Arcade tones for answers, combos, and wins.", "sound", s.settings.sound !== false));
    card.appendChild(settingRow("Haptics", "Vibration feedback on supported devices.", "haptics", s.settings.haptics !== false));
    card.appendChild(settingRow("Reduced motion", "Calms animations and confetti.", "reducedMotion", !!s.settings.reducedMotion));
    scr.appendChild(card);

    scr.appendChild(el("div", { class: "spacer-24" }));
    scr.appendChild(el("h2", { class: "section-title", text: "Your Data" }));
    var data = el("div", { class: "glass card" }, [
      el("p", { class: "muted", text: "Progress is saved on this device" + (P().storageAvailable() ? "." : ", but this browser is blocking storage (private mode?) — progress may not persist.") }),
      el("div", { class: "spacer-16" }),
      el("div", { class: "btn-row" }, [
        el("button", { class: "btn ghost", onclick: exportProgress }, ["Export Progress"]),
        el("button", { class: "btn sunset", onclick: resetProgress }, ["Reset"])
      ])
    ]);
    scr.appendChild(data);

    scr.appendChild(el("div", { class: "spacer-24" }));
    scr.appendChild(el("p", { class: "sub-note center", text: "Excel Ladder • Little River Canyon edition • " + C().countNodes() + " challenges • " + Qz().count + "-question exam bank" }));

    function settingRow(title, desc, key, on) {
      var toggle = el("div", { class: "toggle" + (on ? " on" : ""), role: "switch", "aria-checked": on ? "true" : "false" });
      toggle.addEventListener("click", function () {
        on = !on;
        P().setSetting(key, on);
        toggle.classList.toggle("on", on);
        toggle.setAttribute("aria-checked", on ? "true" : "false");
        if (key === "reducedMotion") document.body.classList.toggle("reduced", on);
        if (key === "sound" && on) Rw().sound("click");
      });
      return el("div", { class: "setting-row" }, [
        el("div", { class: "s-body" }, [ el("div", { class: "s-title", text: title }), el("div", { class: "s-desc", text: desc }) ]),
        toggle
      ]);
    }
    function exportProgress() {
      try {
        var blob = new Blob([P().exportJson()], { type: "application/json" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url; a.download = "excel-ladder-progress.json";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        Rw().toast({ icon: "💾", title: "Progress exported", sub: "Saved as excel-ladder-progress.json" });
      } catch (e) { Rw().toast({ icon: "⚠️", title: "Export failed", sub: "Your browser blocked the download." }); }
    }
    function resetProgress() {
      if (window.confirm("Reset ALL progress? This clears your XP, stars, badges, and exam history. This cannot be undone.")) {
        P().reset();
        document.body.classList.remove("reduced");
        Rw().toast({ icon: "🔄", title: "Progress reset", sub: "A fresh climb begins." });
        go("home");
      }
    }
  }

  /* =============================================================
     SCREEN REGISTRY + BOOT
     ============================================================= */
  A.setScreens({
    splash: A.Splash, home: A.Home, map: A.MapScreen,
    world: World, lesson: Lesson, game: Game,
    practice: Practice, practiceRun: PracticeRun,
    exam: Exam, victory: Victory,
    achievements: Achievements, settings: Settings
  });

  function init() {
    var mount = document.getElementById("app");
    var nav = document.getElementById("bottomNav");
    A.setMount(mount, nav);

    P().load();
    var s = P().get();
    if (s.settings && s.settings.reducedMotion) document.body.classList.add("reduced");
    try { Rw().initCanvas(); } catch (e) {}
    P().touchActivity();
    P().ensureDailyQuest();

    var btns = nav.querySelectorAll(".nav-btn");
    for (var i = 0; i < btns.length; i++) {
      (function (b) { b.addEventListener("click", function () { go(b.getAttribute("data-route")); }); })(btns[i]);
    }

    var hasActivity = (s.xp > 0) || nodesDone() > 0 || (s.examHistory && s.examHistory.length > 0);
    go(hasActivity ? "home" : "splash");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
