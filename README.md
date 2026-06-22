# Excel Ladder 🏔️🪜

**Climb Little River Canyon and rise from spreadsheet novice to Microsoft 365 Excel master.**

Excel Ladder is a self-contained, mobile-first arcade learning game. It teaches Excel from the absolute basics (what a workbook is) through advanced territory (PivotTables, Power Query, dynamic arrays, `LET`/`LAMBDA`, dashboards) across **10 themed worlds**, then tests you with a **100-question Summit Exam** drawn at random from a **250-question bank** — score **90/100** to conquer the climb.

It is built with **vanilla HTML, CSS, and JavaScript** — no frameworks, no build step, no server, no external libraries, no tracking. It runs offline once loaded and installs to your iPhone home screen as a PWA.

---

## 1. What you get

- **10 worlds, 49 challenges (~25 hours of guided content in this starter build)** — lessons, mini-games, and boss battles, each gated so you progress in order.
- **3 reusable game engines** — multiple-choice "rounds" (with platformer, ladder-climb, and boss/HP skins), a tap-to-place "bucket" engine (PivotTable field arena, dashboard layout), and a step-ordering engine (Power Query cleanup).
- **A 250-question exam bank** across 19 topic areas; the final exam pulls 100 unique questions and shuffles answer order every attempt.
- **Healthy gamification** — XP, transparent levels, day streaks, answer combos, 19 badges, 10 collectible "Excel tools," a stable daily quest, mastery stars, and confetti. No dark patterns, no pay-to-win, no endless-engagement traps.
- **Accessibility** — large tap targets, reduced-motion mode, sound and haptics toggles, safe-area support for the iPhone notch/Dynamic Island.

---

## 2. Run it locally

No tools required.

- **Easiest:** double-click `index.html` — it opens in your browser and works immediately (scripts are loaded as classic scripts specifically so `file://` works).
- **Recommended (enables the service worker / offline install):** serve the folder over a local web server, e.g.:
  ```bash
  cd excel-ladder
  python3 -m http.server 8000
  # then open http://localhost:8000
  ```

> The service worker and "Add to Home Screen" install only activate over `http(s)://`, not `file://`. The game itself works fine either way.

---

## 3. Deploy to GitHub Pages

1. Create a new GitHub repository and upload the **contents** of this folder (so `index.html` sits at the repo root, or inside a `/docs` folder).
2. In the repo: **Settings → Pages**.
3. Under **Build and deployment**, set **Source = Deploy from a branch**, pick your branch (e.g. `main`) and folder (`/root` or `/docs`), then **Save**.
4. Wait ~1 minute; your game is live at `https://<your-user>.github.io/<repo>/`.

**Why it "just works" on a project subpath:** every path in this project is **relative** (`js/app.js`, `icons/icon-192.png`, `start_url: "."`, service-worker scope `"."`). There are no leading-slash absolute paths, so it runs correctly whether it's at a domain root or under `/<repo>/`.

To update after changes: re-upload the changed files and **bump the `CACHE` version string** in `service-worker.js` (e.g. `excel-ladder-v1` → `v2`) so returning visitors get the new version instead of the cached one.

---

## 4. Project structure

```
excel-ladder/
├─ index.html            App shell: background, render target, bottom nav, script order
├─ styles.css            All styling (canyon theme, design tokens, every screen + game)
├─ manifest.json         PWA metadata (name, colors, icons)
├─ service-worker.js     Offline-first caching of the app shell
├─ icons/                icon-180 / 192 / 512 (PWA + iOS home-screen)
└─ js/
   ├─ courseData.js      The curriculum: 10 worlds, every lesson + game spec
   ├─ questionBank.js    The 250-question exam/practice bank
   ├─ progressEngine.js  Save state, XP/levels, stars, unlocks, quests (localStorage)
   ├─ rewardEngine.js    Sound (Web Audio), haptics, confetti, toasts, badges
   ├─ gameEngine.js      The 3 game engines (rounds / bucket / order)
   └─ app.js             Router + all 11 screens, wiring everything together
```

Scripts load in dependency order (data → engines → app). Everything attaches to a single global namespace, `window.EL` (`EL.Course`, `EL.Questions`, `EL.Progress`, `EL.Reward`, `EL.Game`).

---

## 5. The course data (`js/courseData.js`)

`EL.Course.worlds` is an array of worlds. Each world has an `id`, `name`, `emoji`, and a list of `nodes`. A node is one of:

- **`lesson`** — `concept` (paragraphs), an optional `example` (a `formula` block or a small `grid`), a `why`, a `pitfall`, an `apply` note, and a `check` (one multiple-choice question with `stem`, `choices`, `answer`, `explain`, `apply`).
- **`game` / `boss`** — a `game` spec consumed by the game engine (see §6).
- **`exam`** — the Summit Exam node (only `w10exam`).

> **Starter vs. full curriculum.** This build ships ~25 hours of fully authored content (49 nodes) to keep the file readable and fast. The data format is designed to scale to the full ~100-hour vision simply by adding more `lesson` and `game` nodes — no engine changes required. The header comment in `courseData.js` documents the schema.

---

## 6. The question bank (`js/questionBank.js`)

`EL.Questions` exposes the 250-question bank and the draw logic:

- `EL.Questions.all` — every question `{ id, category, difficulty, q, choices[4], answer, explain, apply }`.
- `EL.Questions.drawExam(100)` — 100 **unique** questions in random order, each with **answer choices shuffled** (so memorizing positions doesn't help).
- `EL.Questions.drawPractice(n, { category, difficulty })` — a filtered practice set.
- `EL.Questions.categories()` / `byCategory(cat)` / `byId(id)`.

Questions span 19 areas: Basics, Formatting, Formulas, Functions, Tables, Lookups, Dynamic Arrays, Text & Dates, Conditional Formatting, Charts, PivotTables, Power Query, Data Model, Dashboards, What-If, Collaboration, Automation, Advanced Formulas, and Practical Analysis.

---

## 7. How to extend it

**Add a question** — in `questionBank.js`, add a line anywhere in the build section:
```js
q("Lookups", "medium",
  "Your question text?",
  ["Choice A", "Choice B", "Choice C", "Choice D"], 2,   // 2 = correct index (0-based)
  "Why the answer is correct.",
  "A practical way to use it.");
```
IDs auto-increment (`Q251`, …). The exam, practice drills, and topic filters pick it up automatically.

**Add a lesson** — in `courseData.js`, add a node to a world's `nodes` array:
```js
{
  id: "w3l4", type: "lesson", title: "New Lesson", minutes: 30,
  concept: ["First idea.", "Second idea."],
  example: { kind: "formula", code: "=SUM(A2:A10)", caption: "What it does." },
  why: "Why it matters.",
  pitfall: "A common mistake.",
  apply: "How you'd use it at work.",
  check: { stem: "Question?", choices: ["A","B","C","D"], answer: 1,
           explain: "Why.", apply: "Apply it." }
}
```

**Add a mini-game** — add a node with a `game` spec. Three engines are available:
```js
// rounds (skins: platformer | climb | match | monster | treasure | chart)
{ id:"w3g2", type:"game", title:"My Game", minutes:20,
  game:{ engine:"rounds", skin:"match", lives:3, intro:"…",
    rounds:[ { stem:"Q?", mono:false, choices:["A","B","C","D"], answer:0, explain:"…" } ] } }

// bucket (tap a token, then tap a zone)
{ id:"w7g2", type:"game", title:"Sort It", minutes:20,
  game:{ engine:"bucket", skin:"pivot", intro:"…",
    zones:[ {id:"rows",title:"Rows"}, {id:"values",title:"Values"} ],
    tokens:[ {id:"t1",label:"Defect Code",zone:"rows"}, {id:"t2",label:"Sum of Scrap",zone:"values"} ] } }

// order (reorder steps to match the listed order)
{ id:"w8g2", type:"game", title:"Sequence", minutes:20,
  game:{ engine:"order", skin:"query", intro:"…",
    steps:[ "First step", "Second step", "Third step" ] } }   // listed in CORRECT order
```
A node becomes a **boss** by setting `type:"boss"`; add `boss:{ emoji:"👾", name:"The Boss" }` for the monster skin to render an HP bar.

---

## 8. Progress & saving

All progress is stored locally via `localStorage` under the key `excelLadder.save.v1` (XP, levels, per-node stars/best scores, unlocks, badges, collectibles, daily quest, exam history, settings). 

- Nothing leaves the device. There is no account and no network call.
- **Settings → Export Progress** downloads a JSON backup; the engine can re-import it.
- **Settings → Reset** clears everything after a confirmation.
- If the browser blocks storage (e.g., strict private mode), the app falls back to in-memory state for the session and tells you in Settings.

---

## 9. Static-site limitations (by design)

Because there is no backend:

- Progress is **per-device / per-browser** — it does not sync across devices, and clearing site data erases it (export first).
- There is **no leaderboard, multi-user, or cloud save**.
- Content is shipped in the JS files; updating questions/lessons means editing those files and redeploying.

These are deliberate trade-offs for a zero-cost, privacy-respecting, instantly-deployable app.

## 10. A future backend path (optional)

If you later want cloud sync, leaderboards, or accounts, the cleanest upgrade keeps the current front end and adds a thin API:

1. Stand up a small serverless backend (e.g., a Cloudflare Worker + KV/D1, or any REST endpoint).
2. Replace the read/write internals of `progressEngine.js` (`load`, `save`, `exportJson`, `importJson`) with `fetch` calls to that API, keeping the same function signatures — no other file needs to change.
3. Add a lightweight auth token (or device ID) and POST exam results to a `/leaderboard` route, then add a screen that reads it.

Because the UI talks to progress **only through `EL.Progress`**, swapping the storage layer is isolated and low-risk.

---

## Glossary

| Term | Meaning |
|---|---|
| **PWA (Progressive Web App)** | A website that can be installed to a device home screen and run offline, via a manifest + service worker. |
| **Service worker** | A background script that intercepts network requests and serves cached files, enabling offline use. |
| **`localStorage`** | A browser key-value store (~5 MB) that persists data on the device between visits. |
| **Vanilla JS** | Plain JavaScript with no frameworks or libraries. |
| **App shell** | The minimal HTML/CSS/JS needed to render the interface, cached for instant/offline loads. |
| **Node (curriculum)** | A single challenge in a world: a lesson, mini-game, boss, or the exam. |
| **World** | A themed group of nodes (e.g., *Formula Falls*) that unlocks the next once completed. |
| **Boss battle** | A harder, themed challenge at the end of a world that awards a collectible tool. |
| **XP / Level** | Experience points earned per correct answer; levels follow a transparent, escalating curve. |
| **Combo** | Consecutive correct answers; a higher combo multiplies XP (capped to stay fair). |
| **Mastery stars** | 1–3 stars per node based on score (≥50% = 1★, ≥70% = 2★, ≥90% = 3★). |
| **Daily quest** | A small daily goal (stable for the whole day) that grants bonus XP. |
| **Spill / dynamic array** | A modern Excel formula that returns many results into neighboring cells; referenced with `#`. |
| **PivotTable** | An Excel tool that summarizes large tables by dragging fields into Rows, Columns, Values, and Filters. |
| **Power Query** | Excel's *Get & Transform* tool that records data-cleaning steps and replays them on refresh. |
| **`XLOOKUP` / `INDEX`+`MATCH`** | Functions that look up a value in one column and return a matching value from another. |
| **`LET` / `LAMBDA`** | Advanced functions: `LET` names intermediate values; `LAMBDA` defines a reusable custom function. |
| **Maskable icon** | An app icon that fills its safe zone so the OS can crop it to any shape without clipping content. |

---

*Excel Ladder — Little River Canyon edition. Built as a single, static, offline-capable web app. Trademarks (Microsoft, Excel) belong to their respective owners; this is an independent educational project.*
