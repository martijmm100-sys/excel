/* =============================================================
   EXCEL LADDER — gameEngine.js
   Three reusable, mobile-first game engines that read a GameSpec
   from courseData.js. All interaction is TAP-based (no HTML5 drag),
   which is far more reliable on phones. Markup matches styles.css.

     engine "rounds"  — multiple-choice rounds. Skins reuse CSS:
                        platformer (.game-platformer), climb (.game-climb,
                        ladder rungs), monster (boss-stage + HP bar),
                        match / treasure / chart (clean).
     engine "bucket"  — tap a token, then tap a bucket to place it
                        (skins pivot, dashboard). Uses .buckets/.bucket/.token.
     engine "order"   — reorder steps with ▲/▼, then check. Uses .order-game.

   Public API:
     EL.Game.play(mountEl, spec, hooks)
       hooks.onAnswer(isCorrect) -> may return an XP number to float
       hooks.onFinish({ score, correct, total, perfect })
   ============================================================= */
(function () {
  "use strict";
  var EL = (window.EL = window.EL || {});
  var R = function () { return EL.Reward || {}; };

  /* ---------- tiny DOM helper ---------- */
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
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function sfx(name) { try { if (R().sound) R().sound(name); } catch (e) {} }
  function haptic(name) { try { var H = R().HAPTIC; if (H && H[name]) H[name](); } catch (e) {} }
  function confetti(i) { try { if (R().confetti) R().confetti(i); } catch (e) {} }
  function floatChip(t) { try { if (R().floatChip) R().floatChip(t); } catch (e) {} }
  var LETTERS = ["A", "B", "C", "D", "E", "F"];

  function play(mount, spec, hooks) {
    hooks = hooks || {};
    clear(mount);
    var engine = spec.engine || "rounds";
    if (engine === "bucket") return renderBucket(mount, spec, hooks);
    if (engine === "order") return renderOrder(mount, spec, hooks);
    return renderRounds(mount, spec, hooks);
  }

  /* =============================================================
     ROUNDS ENGINE
     ============================================================= */
  function renderRounds(mount, spec, hooks) {
    var rounds = spec.rounds || [];
    var total = rounds.length;
    var skin = spec.skin || "match";
    var isBoss = skin === "monster";
    var isClimb = skin === "climb";
    var lives = (typeof spec.lives === "number") ? spec.lives : 0; // 0 = no life limit
    var st = { i: 0, correct: 0, livesLeft: lives, combo: 0 };

    var wrapClass = "game" + (skin === "platformer" ? " game-platformer" : isClimb ? " game-climb" : "");
    var wrap = el("div", { class: wrapClass });
    mount.appendChild(wrap);

    /* intro */
    var introKids = [];
    if (isBoss && spec.boss) {
      introKids.push(el("div", { class: "boss-stage" }, [
        el("div", { class: "boss-emoji", text: spec.boss.emoji || "👾" }),
        el("div", { class: "boss-name", text: spec.boss.name || "Boss" })
      ]));
    }
    introKids.push(el("p", { class: "game-intro", text: spec.intro || "Answer each question correctly." }));
    if (lives > 0) introKids.push(el("p", { class: "game-sub", text: "You have " + lives + " lives — and a retry is always free, with no progress lost." }));
    introKids.push(el("button", { class: "btn gold full", onclick: start }, ["Start"]));
    var intro = el("div", { class: "glass card center" }, introKids);
    wrap.appendChild(intro);

    var topHost, bossStage, hpFill, rbFill, rbCount, rbLives, climbScene, qCard;

    function start() {
      wrap.removeChild(intro);
      topHost = el("div", {});
      wrap.appendChild(topHost);
      buildTop();
      qCard = el("div", { class: "glass card" });
      wrap.appendChild(qCard);
      showRound();
    }

    function buildTop() {
      clear(topHost);
      if (isBoss) {
        bossStage = el("div", { class: "boss-stage" }, [
          el("div", { class: "boss-emoji", text: (spec.boss && spec.boss.emoji) || "👾" }),
          el("div", { class: "boss-name", text: (spec.boss && spec.boss.name) || "Boss" }),
          el("div", { class: "hp-track" }, [ (hpFill = el("div", { class: "hp-fill" })) ])
        ]);
        topHost.appendChild(bossStage);
      }
      if (isClimb) {
        climbScene = el("div", { class: "climb-scene" });
        topHost.appendChild(climbScene);
        renderClimb();
      }
      var rb = el("div", { class: "run-bar" }, [
        el("div", { class: "rb-track" }, [ (rbFill = el("div", { class: "rb-fill" })) ]),
        (rbCount = el("div", { class: "rb-count" })),
        (rbLives = el("div", { class: "rb-lives" }))
      ]);
      topHost.appendChild(rb);
      updateTop();
    }

    function renderClimb() {
      if (!climbScene) return;
      clear(climbScene);
      climbScene.appendChild(el("div", { class: "climber", text: "🧗" }));
      for (var r = 0; r < total; r++) {
        climbScene.appendChild(el("div", { class: "rung" + (r < st.correct ? " reached" : "") }));
      }
    }

    function updateTop() {
      var answered = st.i; // questions answered so far
      if (rbFill) rbFill.style.width = Math.round((answered / total) * 100) + "%";
      if (rbCount) rbCount.textContent = Math.min(st.i + 1, total) + " / " + total;
      if (rbLives) rbLives.textContent = lives > 0 ? "❤".repeat(Math.max(0, st.livesLeft)) : (st.combo >= 2 ? "🔥x" + st.combo : "");
      if (isBoss && hpFill) hpFill.style.width = (100 - Math.round((st.correct / total) * 100)) + "%";
    }

    function showRound() {
      clear(qCard);
      var r = rounds[st.i];
      qCard.appendChild(el("p", { class: "q-stem" + (r.mono ? " is-mono" : ""), text: r.stem }));
      var choices = el("div", { class: "choices" });
      r.choices.forEach(function (c, idx) {
        var b = el("button", { class: "choice" + (r.mono ? " is-mono" : ""), onclick: function () { pick(idx, choices, r, b); } }, [
          document.createTextNode(c),
          el("span", { class: "pick", text: LETTERS[idx] })
        ]);
        choices.appendChild(b);
      });
      qCard.appendChild(choices);
      updateTop();
    }

    function pick(idx, choicesEl, r, btn) {
      var btns = choicesEl.querySelectorAll(".choice");
      for (var k = 0; k < btns.length; k++) { btns[k].disabled = true; if (k !== idx && k !== r.answer) btns[k].classList.add("dim"); }
      var correct = idx === r.answer;
      btns[r.answer].classList.add("correct");
      if (!correct) btns[idx].classList.add("wrong");

      if (correct) {
        st.correct++; st.combo++;
        sfx(st.combo >= 3 ? "combo" : "correct"); haptic("correct");
        if (isBoss && bossStage) { bossStage.classList.add("hit"); setTimeout(function () { bossStage.classList.remove("hit"); }, 420); }
        if (isClimb) renderClimb();
      } else {
        st.combo = 0;
        sfx("wrong"); haptic("wrong");
        if (lives > 0) st.livesLeft--;
      }
      var xp = hooks.onAnswer ? hooks.onAnswer(correct) : 0;
      if (xp) floatChip("+" + xp + " XP");

      var fb = el("div", { class: "feedback " + (correct ? "good" : "bad") }, [
        el("div", { class: "f-head" }, [ correct ? "✓ Correct" : "✗ Not quite" ]),
        el("div", { class: "f-explain", text: r.explain || "" })
      ]);
      qCard.appendChild(fb);

      var ended = (lives > 0 && st.livesLeft <= 0);
      var lastQ = st.i >= total - 1;
      qCard.appendChild(el("button", { class: "btn gold full", onclick: function () {
        if (ended || lastQ) return finish();
        st.i++; updateTop(); showRound();
        qCard.scrollIntoView({ behavior: "smooth", block: "start" });
      } }, [ ended ? "See results" : (lastQ ? "Finish" : "Next") ]));
      fb.scrollIntoView({ behavior: "smooth", block: "center" });
      updateTop();
    }

    function finish() {
      var score = total ? st.correct / total : 0;
      results(wrap, score, st.correct, total,
        function () { play(mount, spec, hooks); },
        function () { hooks.onFinish && hooks.onFinish({ score: score, correct: st.correct, total: total, perfect: st.correct === total }); },
        isBoss && spec.boss ? spec.boss : null);
    }
  }

  /* =============================================================
     BUCKET ENGINE  (tap token -> tap bucket)
     ============================================================= */
  function renderBucket(mount, spec, hooks) {
    var zones = spec.zones || [];
    var tokens = (spec.tokens || []).map(function (t) { return { id: t.id, label: t.label, zone: t.zone, placed: null }; });
    var selected = null;
    var graded = false;

    var wrap = el("div", { class: "game bucket-game" });
    mount.appendChild(wrap);

    var intro = el("div", { class: "glass card center" }, [
      el("p", { class: "game-intro", text: spec.intro || "Tap a field, then tap the area where it belongs." }),
      el("button", { class: "btn gold full", onclick: start }, ["Start"])
    ]);
    wrap.appendChild(intro);

    var tray, board, checkBtn, card;
    function start() {
      wrap.removeChild(intro);
      tray = el("div", { class: "tokens" });
      board = el("div", { class: "buckets" });
      zones.forEach(function (z) {
        board.appendChild(el("div", { class: "bucket", "data-zone": z.id, onclick: function () { dropInto(z.id); } }, [
          el("div", { class: "b-title", text: z.title })
        ]));
      });
      checkBtn = el("button", { class: "btn gold full", onclick: grade, disabled: "true" }, ["Check Placement"]);
      card = el("div", { class: "glass card" }, [
        el("p", { class: "hint", text: "Tap a field to pick it up, then tap an area to drop it. Tap a placed field to send it back." }),
        tray, board, checkBtn
      ]);
      wrap.appendChild(card);
      renderAll();
    }

    function renderAll() {
      // tray
      clear(tray);
      tokens.forEach(function (t) {
        if (t.placed) return;
        tray.appendChild(el("button", {
          class: "token" + (selected === t.id ? " selected" : ""),
          onclick: function (e) { e.stopPropagation(); selectTok(t.id); }
        }, [t.label]));
      });
      if (!tokens.some(function (t) { return !t.placed; })) {
        tray.appendChild(el("span", { class: "hint", text: "All fields placed — check your work." }));
      }
      // buckets
      zones.forEach(function (z) {
        var bucketEl = board.querySelector('[data-zone="' + z.id + '"]');
        // remove existing chips (keep the title)
        var chips = bucketEl.querySelectorAll(".b-chip");
        for (var i = 0; i < chips.length; i++) chips[i].remove();
        tokens.filter(function (t) { return t.placed === z.id; }).forEach(function (t) {
          var cls = "b-chip";
          if (graded) cls += (t.zone === z.id ? " ok" : " no");
          bucketEl.appendChild(el("button", {
            class: cls,
            onclick: function (e) { e.stopPropagation(); if (!graded) { t.placed = null; selected = null; sfx("click"); renderAll(); } }
          }, [t.label]));
        });
        if (graded) bucketEl.classList.add("target-ok");
      });
      checkBtn.disabled = tokens.every(function (t) { return t.placed; }) ? false : true;
    }

    function selectTok(id) { selected = (selected === id) ? null : id; sfx("click"); renderAll(); }
    function dropInto(zoneId) {
      if (graded || !selected) return;
      var t = tokens.filter(function (x) { return x.id === selected; })[0];
      if (t) { t.placed = zoneId; selected = null; sfx("click"); haptic("tap"); renderAll(); }
    }

    function grade() {
      graded = true;
      var correct = tokens.filter(function (t) { return t.placed === t.zone; }).length;
      var total = tokens.length;
      var score = total ? correct / total : 0;
      if (hooks.onAnswer) for (var c = 0; c < correct; c++) hooks.onAnswer(true);
      sfx(score === 1 ? "win" : "open"); haptic(score === 1 ? "win" : "tap");
      checkBtn.disabled = true;
      renderAll();
      results(wrap, score, correct, total,
        function () { play(mount, spec, hooks); },
        function () { hooks.onFinish && hooks.onFinish({ score: score, correct: correct, total: total, perfect: score === 1 }); },
        null);
    }
  }

  /* =============================================================
     ORDER ENGINE  (reorder steps with ▲/▼)
     ============================================================= */
  function renderOrder(mount, spec, hooks) {
    var steps = spec.steps || [];
    var order = shuffleArr(steps.map(function (_, i) { return i; }));
    if (order.length > 1 && order.every(function (v, i) { return v === i; })) order.push(order.shift());
    var graded = false;

    var wrap = el("div", { class: "game order-game" });
    mount.appendChild(wrap);

    var intro = el("div", { class: "glass card center" }, [
      el("p", { class: "game-intro", text: spec.intro || "Put the steps in the correct order." }),
      el("button", { class: "btn gold full", onclick: start }, ["Start"])
    ]);
    wrap.appendChild(intro);

    var list, card;
    function start() {
      wrap.removeChild(intro);
      list = el("div", { class: "order-list" });
      card = el("div", { class: "glass card" }, [
        el("p", { class: "hint", text: "Use ▲ / ▼ to reorder the steps, then Check." }),
        list,
        el("button", { class: "btn gold full", onclick: grade }, ["Check Order"])
      ]);
      wrap.appendChild(card);
      renderList();
    }

    function renderList() {
      clear(list);
      order.forEach(function (stepIdx, pos) {
        var cls = "order-step";
        if (graded) cls += (stepIdx === pos ? " ok" : " no");
        list.appendChild(el("div", { class: cls }, [
          el("div", { class: "o-num", text: String(pos + 1) }),
          el("div", { class: "o-text", text: steps[stepIdx] }),
          el("div", { class: "o-moves" }, [
            el("button", { onclick: function () { move(pos, -1); }, "aria-label": "Move up" }, ["▲"]),
            el("button", { onclick: function () { move(pos, 1); }, "aria-label": "Move down" }, ["▼"])
          ])
        ]));
      });
    }

    function move(pos, dir) {
      if (graded) return;
      var t = pos + dir;
      if (t < 0 || t >= order.length) return;
      var tmp = order[pos]; order[pos] = order[t]; order[t] = tmp;
      sfx("click"); haptic("tap");
      renderList();
    }

    function grade() {
      graded = true;
      var correct = 0;
      order.forEach(function (stepIdx, pos) { if (stepIdx === pos) correct++; });
      var total = steps.length;
      var score = total ? correct / total : 0;
      renderList();
      if (hooks.onAnswer) for (var c = 0; c < correct; c++) hooks.onAnswer(true);
      sfx(score === 1 ? "win" : "open"); haptic(score === 1 ? "win" : "tap");
      results(wrap, score, correct, total,
        function () { play(mount, spec, hooks); },
        function () { hooks.onFinish && hooks.onFinish({ score: score, correct: correct, total: total, perfect: score === 1 }); },
        null);
    }
  }

  /* =============================================================
     SHARED RESULTS PANEL
     ============================================================= */
  function results(wrap, score, correct, total, onRetry, onDone, boss) {
    var pct = Math.round(score * 100);
    var perfect = correct === total;
    var emoji, msg;
    if (perfect) { emoji = "🏆"; msg = boss ? "Flawless victory!" : "Perfect run!"; }
    else if (pct >= 80) { emoji = "🎉"; msg = "Strong work!"; }
    else if (pct >= 50) { emoji = "💪"; msg = "Good effort — keep climbing."; }
    else { emoji = "🧗"; msg = "Tough one. Retry to master it."; }
    if (pct >= 80) confetti(perfect ? "big" : "small");

    var panel = el("div", { class: "glass card center game-result" }, [
      el("div", { class: "result-emoji", text: emoji }),
      (boss && perfect) ? el("div", { class: "result-defeat", text: (boss.name || "Boss") + " defeated!" }) : null,
      el("div", { class: "result-score", text: pct + "%" }),
      el("div", { class: "result-sub", text: correct + " / " + total + " correct" }),
      el("p", { class: "result-msg", text: msg }),
      el("div", { class: "result-actions" }, [
        el("button", { class: "btn ghost", onclick: function () { onRetry(); } }, ["Retry"]),
        el("button", { class: "btn gold", onclick: function () { onDone(); } }, ["Continue"])
      ])
    ]);
    wrap.appendChild(panel);
    panel.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function shuffleArr(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  EL.Game = { play: play };
})();
