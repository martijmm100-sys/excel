/* =============================================================
   EXCEL LADDER — courseData.js
   The curriculum: 10 worlds climbing Little River Canyon, each with
   lessons, arcade mini-games, and a boss. Content targets Microsoft
   365 Excel and is written to be practical, not trivia-only.

   ---- NODE SCHEMA ----------------------------------------------
   World: { id, name, emoji, subtitle, world#, nodes:[ Node ] }

   Lesson node:
     { id, type:"lesson", title, minutes,
       concept:[ "paragraph", ... ],
       example:{ kind:"formula", code, caption } | { kind:"grid", grid:{labels,rows,highlight} },
       why, pitfall, apply,
       check:{ stem, mono?, choices:[...], answer:idx, explain, apply } }

   Game node:  { id, type:"game", title, minutes, game:<GameSpec> }
   Boss node:  { id, type:"boss", title, minutes, game:<GameSpec> }
   Exam node:  { id, type:"exam", title }   (world 10 only)

   GameSpec.engine = "rounds" | "bucket" | "order"  (see gameEngine.js)

   ---- HOW TO EXPAND TO ~100 HOURS / 250 NODES ------------------
   Ships ~3 lessons + 1–2 games + 1 boss per world (~55 nodes) — enough
   to prove every engine and the full unlock/reward/exam loop. To grow:
     1. Add more lesson objects to any world's `nodes` array.
     2. Add `rounds` to games, or new game nodes reusing the 3 engines.
     3. Keep `minutes` honest so hour totals add up.
   Unlock order, mastery, badges, and the map all derive from `nodes`.
   ============================================================= */
(function () {
  "use strict";
  var EL = (window.EL = window.EL || {});

  function check(stem, choices, answer, explain, apply, mono) {
    return { stem: stem, choices: choices, answer: answer, explain: explain, apply: apply, mono: !!mono };
  }

  var worlds = [
    /* ========================= WORLD 1 ========================= */
    {
      id: "w1", name: "Canyon Floor", emoji: "🏕️", world: 1,
      subtitle: "Excel orientation — workbooks, sheets, the ribbon, and getting around.",
      nodes: [
        {
          id: "w1l1", type: "lesson", title: "Workbooks, Worksheets & Cells", minutes: 35,
          concept: [
            "An Excel file is a workbook. Inside it are worksheets (tabs at the bottom). Each worksheet is a grid of cells.",
            "Columns run vertically and are labeled with letters (A, B, C). Rows run horizontally and are numbered (1, 2, 3). A cell is the intersection — its address is the column letter then the row number, like B7."
          ],
          example: { kind: "grid", grid: { labels: ["Item", "Qty", "Cost"], rows: [["Bolts", 120, 0.12], ["Washers", 340, 0.04]], highlight: ["B2"] } },
          why: "Every formula you ever write refers to cells by address. If you can read B7 as 'column B, row 7,' you can read any formula.",
          pitfall: "Confusing the column letter and row number order. It is always letter-then-number (A1), never number-then-letter.",
          apply: "On a defect log, column A might hold the date, B the part number, and C the defect type. Each row is one record.",
          check: check(
            "A value sits in the 3rd column, 5th row. What is its cell address?",
            ["E3", "C5", "5C", "3E"], 1,
            "The 3rd column is C and the 5th row is 5, so the address is C5 — column letter first, row number second.",
            "Reading addresses fluently lets you trace any report back to its source cells."
          )
        },
        {
          id: "w1l2", type: "lesson", title: "The Ribbon & Formula Bar", minutes: 30,
          concept: [
            "The ribbon is the command strip across the top, organized into tabs: Home, Insert, Page Layout, Formulas, Data, Review, View.",
            "The formula bar (just above the grid) shows what is really inside the selected cell. A cell can display 1,250 but the formula bar may reveal it is actually =SUM(B2:B9)."
          ],
          example: { kind: "formula", code: "=SUM(B2:B9)", caption: "The cell shows a total; the formula bar shows the formula behind it." },
          why: "Beginners trust what a cell displays. Pros check the formula bar to see how a number was produced — essential for auditing a report.",
          pitfall: "Typing over a cell without checking the formula bar first, destroying a formula someone relied on.",
          apply: "Before editing an inherited production tracker, click each summary cell and read the formula bar to learn how it was built.",
          check: check(
            "A cell displays 95% but you need to know how it was calculated. Where do you look?",
            ["The status bar", "The formula bar", "The Page Layout tab", "The cell's comment"], 1,
            "The formula bar shows the actual contents — the formula or value — behind whatever the cell displays.",
            "Auditing inherited workbooks starts with reading the formula bar."
          )
        },
        {
          id: "w1l3", type: "lesson", title: "Save, Open, Export & Sheet Tabs", minutes: 30,
          concept: [
            "Save early and often (Ctrl+S, or Cmd+S on Mac). Save As lets you choose a format: .xlsx is the modern default; .csv is plain text with no formulas or formatting; .pdf is for sharing a fixed snapshot.",
            "Worksheet tabs at the bottom organize related sheets in one workbook — a Data tab, a Calc tab, a Dashboard tab. Right-click a tab to rename, color, move, or copy it."
          ],
          example: { kind: "grid", grid: { labels: ["Sheet", "Purpose"], rows: [["Data", "raw records"], ["Dashboard", "the report"]] } },
          why: "Choosing the wrong format quietly loses work. Exporting to CSV strips every formula and leaves only the last calculated values.",
          pitfall: "Saving a finished model as .csv 'to make it smaller' — this deletes all formulas, formatting, and extra sheets.",
          apply: "Keep raw imported data on its own tab and never edit it by hand; build analysis on separate tabs that reference it.",
          check: check(
            "You save a formula-heavy workbook as .csv. What happens to the formulas?",
            ["They are preserved", "They convert to PDF", "They are lost — only values remain", "They move to a hidden sheet"], 2,
            "CSV is plain text. It stores only the final values of cells; all formulas, formatting, and additional sheets are discarded.",
            "Use .xlsx to keep a working model; export .csv only when a system specifically needs raw values."
          )
        },
        {
          id: "w1g1", type: "game", title: "Ribbon Run", minutes: 20,
          game: {
            engine: "rounds", skin: "match", intro: "Match each task to the ribbon tab where you'd find it.", lives: 3,
            rounds: [
              { stem: "You want to insert a chart. Which ribbon tab?", choices: ["Home", "Insert", "Review", "View"], answer: 1, explain: "Charts, tables, and pictures live on the Insert tab." },
              { stem: "You want to import data from a file. Which tab?", choices: ["Data", "Home", "Insert", "Formulas"], answer: 0, explain: "Get & Transform (Power Query) and other imports are on the Data tab." },
              { stem: "You want bold text and cell fill color. Which tab?", choices: ["View", "Formulas", "Home", "Data"], answer: 2, explain: "Everyday formatting (font, fill, alignment, number format) is on the Home tab." },
              { stem: "You want headers to stay visible while scrolling. Which tab has Freeze Panes?", choices: ["View", "Insert", "Review", "Home"], answer: 0, explain: "Freeze Panes, zoom, and gridline toggles are on the View tab." },
              { stem: "You want to add a comment for a colleague. Which tab?", choices: ["Data", "Review", "Home", "Insert"], answer: 1, explain: "Comments, notes, spelling, and protection are on the Review tab." }
            ]
          }
        },
        {
          id: "w1boss", type: "boss", title: "Boss: The Lost Navigator", minutes: 15,
          game: {
            engine: "rounds", skin: "monster", boss: { emoji: "🧭", name: "The Lost Navigator" },
            intro: "A gremlin scrambled the basics. Answer correctly to land each hit!", lives: 0,
            rounds: [
              { stem: "Which is a valid cell address?", choices: ["12B", "B12", "B-12", "#B12"], answer: 1, explain: "Column letter first (B), then row number (12): B12." },
              { stem: "What does Ctrl+S do?", choices: ["Sort", "Save", "Select all", "Insert sheet"], answer: 1, explain: "Ctrl+S (Cmd+S on Mac) saves the workbook." },
              { stem: "Which file format keeps formulas?", choices: [".csv", ".txt", ".xlsx", ".pdf"], answer: 2, explain: ".xlsx preserves formulas, formatting, and all sheets." },
              { stem: "The strip of tabs (Home, Insert, Data...) is called the…", choices: ["Formula bar", "Ribbon", "Name box", "Status bar"], answer: 1, explain: "That command strip is the ribbon." },
              { stem: "Where do you confirm what a cell truly contains?", choices: ["Name box", "Formula bar", "Sheet tab", "Title bar"], answer: 1, explain: "The formula bar reveals the real contents behind the displayed value." }
            ]
          }
        }
      ]
    },

    /* ========================= WORLD 2 ========================= */
    {
      id: "w2", name: "River Crossing", emoji: "🌊", world: 2,
      subtitle: "Data entry & formatting — numbers, text, dates, fill handle, and clean styling.",
      nodes: [
        {
          id: "w2l1", type: "lesson", title: "Numbers, Text & Dates", minutes: 35,
          concept: [
            "Excel quietly classifies what you type. Numbers and dates align right by default; text aligns left. That alignment is a free clue about how Excel sees a value.",
            "Dates are stored as serial numbers (1 = Jan 1, 1900). That is why you can subtract two dates to get the number of days between them."
          ],
          example: { kind: "grid", grid: { labels: ["Entry", "Excel sees"], rows: [["1250", "number (right)"], ["WG-44", "text (left)"], ["6/22/2026", "date (right)"]] } },
          why: "If a 'number' is sitting on the left, Excel is treating it as text and your SUM will ignore it. Alignment is your early-warning system.",
          pitfall: "Numbers stored as text. They look fine but break math. A small green triangle in the corner often flags them.",
          apply: "Part numbers like 0044 should be text (to keep leading zeros); quantities should be real numbers so they can be summed.",
          check: check(
            "A column of quantities is left-aligned and your SUM returns 0. The likely cause is:",
            ["The cells are merged", "The numbers are stored as text", "The sheet is protected", "AutoCalc is off"], 1,
            "Left alignment on numbers signals they are stored as text, which SUM ignores. Convert them to real numbers (VALUE, or Text to Columns).",
            "Imported ERP data frequently arrives as text numbers; checking alignment catches it instantly."
          )
        },
        {
          id: "w2l2", type: "lesson", title: "Fill Handle & AutoFill", minutes: 30,
          concept: [
            "The fill handle is the small square at the bottom-right of a selection. Drag it to copy a value, continue a pattern, or extend a formula down a column.",
            "Excel recognizes patterns: type Jan and Feb, select both, and drag to get Mar, Apr, May. Double-click the fill handle to fill down to the end of the adjacent data."
          ],
          example: { kind: "grid", grid: { labels: ["Month", "Week"], rows: [["Jan", 1], ["Feb", 2], ["Mar", 3]], highlight: ["A4"] } },
          why: "Filling 500 sequential dates or copying a formula down 10,000 rows by hand is slow and error-prone. The fill handle does it in one motion.",
          pitfall: "Dragging a single number expecting a sequence — one cell just copies. Provide at least two cells so Excel can detect the step.",
          apply: "Build a maintenance schedule by typing the first two due dates, then dragging to project the rest of the year.",
          check: check(
            "You type 5 in a cell and drag the fill handle down. What do you get?",
            ["5, 6, 7, 8…", "5, 5, 5, 5…", "An error", "5, 10, 15…"], 1,
            "A single value just copies. To create a sequence, enter at least two values (5 and 6) so Excel can detect the increment.",
            "Double-clicking the fill handle instantly copies a formula down to match the neighboring column's length."
          )
        },
        {
          id: "w2l3", type: "lesson", title: "Number Formats vs. Real Values", minutes: 30,
          concept: [
            "Formatting changes how a value looks, not what it is. A cell holding 0.5 can be displayed as 50%, $0.50, or 0.50 — the stored value is still 0.5.",
            "Use the right format: Currency for money, Percentage for rates, Short Date for dates, Number with set decimals for measurements. Let the format add symbols instead of typing '$' or '%' yourself, so the underlying number stays usable."
          ],
          example: { kind: "formula", code: "Stored: 0.085   →   Displayed: 8.5%", caption: "Percent format multiplies the display by 100 and adds %; the stored value is unchanged." },
          why: "Typing '8.5%' as text breaks math. Formatting 0.085 as a percentage keeps it a real number you can multiply and sum.",
          pitfall: "Reducing decimals shown and assuming the value rounded. The display shows 3 but the cell still holds 3.4 — use ROUND to change the actual value.",
          apply: "On a cost report, store true unit costs and format as currency; never paste '$0.12' as text, or downstream SUMs fail.",
          check: check(
            "A cell shows 3 but the formula bar shows 3.4. You reduced the decimals shown. The stored value is now:",
            ["3", "3.0", "3.4", "Rounded to 3"], 2,
            "Changing decimal places only changes the display. The cell still stores 3.4; use the ROUND function to change the real value.",
            "This is why subtotals can look 'off by one' — the display rounded but the math used full precision."
          )
        },
        {
          id: "w2g1", type: "game", title: "Format Forge", minutes: 20,
          game: {
            engine: "rounds", skin: "platformer", intro: "Pick the right number format for each scenario. Wrong picks crumble the platform!", lives: 3,
            rounds: [
              { stem: "A column of sales dollars. Best format?", choices: ["Percentage", "Currency", "Scientific", "Text"], answer: 1, explain: "Currency adds the symbol and thousands separators while keeping the value numeric." },
              { stem: "A scrap rate stored as 0.042. Display as 4.2% using…", choices: ["Currency", "Number", "Percentage", "Date"], answer: 2, explain: "Percentage format displays 0.042 as 4.2% without changing the stored value." },
              { stem: "Part numbers like 0087 that must keep the leading zero. Format the cells as…", choices: ["Number", "Text", "Currency", "General"], answer: 1, explain: "Text preserves leading zeros; Number would store 87." },
              { stem: "A delivery date 2026-06-22. Best format?", choices: ["Short Date", "Percentage", "Accounting", "Fraction"], answer: 0, explain: "Short Date displays the serial number as a readable date and keeps date math working." },
              { stem: "A measured thickness of 12.375 mm needing 3 decimals. Use…", choices: ["Currency 3dp", "Number 3 decimals", "Percentage", "General"], answer: 1, explain: "Number format with 3 decimal places shows precision without a currency or percent symbol." }
            ]
          }
        },
        {
          id: "w2boss", type: "boss", title: "Boss: The Formatting Phantom", minutes: 15,
          game: {
            engine: "rounds", skin: "monster", boss: { emoji: "👻", name: "The Formatting Phantom" },
            intro: "It disguises values to fool you. See through each disguise!", lives: 0,
            rounds: [
              { stem: "Text numbers are usually aligned to the…", choices: ["Right", "Center", "Left", "Top"], answer: 2, explain: "Text aligns left by default; real numbers align right." },
              { stem: "To create 2, 4, 6, 8 with the fill handle, first enter…", choices: ["Just 2", "2 and 4", "2 and 2", "=2*x"], answer: 1, explain: "Provide 2 and 4 so Excel detects the +2 step." },
              { stem: "Displaying 0.25 as 25% changes the stored value to…", choices: ["25", "0.25 (unchanged)", "2.5", "100"], answer: 1, explain: "Formatting changes only the display; the value stays 0.25." },
              { stem: "To actually round 3.4 to 3 in the cell's value, use…", choices: ["Fewer decimals shown", "=ROUND(3.4,0)", "Currency format", "Wrap text"], answer: 1, explain: "=ROUND(3.4,0) changes the real value; reducing decimals only changes the display." },
              { stem: "Dates are stored internally as…", choices: ["Text", "Serial numbers", "Pictures", "Formulas"], answer: 1, explain: "Dates are serial numbers, which is why date subtraction gives a day count." }
            ]
          }
        }
      ]
    },

    /* ========================= WORLD 3 ========================= */
    {
      id: "w3", name: "Formula Falls", emoji: "💧", world: 3,
      subtitle: "Formula fundamentals — operators, the equals sign, order of operations, and errors.",
      nodes: [
        {
          id: "w3l1", type: "lesson", title: "The Equals Sign & Operators", minutes: 35,
          concept: [
            "Every formula starts with =. That tells Excel 'compute this,' not 'store this text.' Without it, A1+A2 is just words.",
            "Math operators: + add, - subtract, * multiply, / divide, ^ power. You build formulas from cell references and operators, e.g., =A2*B2 multiplies two cells."
          ],
          example: { kind: "formula", code: "=A2*B2", caption: "Multiply quantity (A2) by unit cost (B2) to get a line total." },
          why: "Referencing cells instead of typing numbers means the result updates automatically whenever inputs change — the entire point of a spreadsheet.",
          pitfall: "Hard-coding numbers in a formula (=120*0.12). When the price changes you must hunt down every formula. Reference the cells instead.",
          apply: "A line-total column =Qty*UnitCost recalculates instantly when a quantity is corrected upstream.",
          check: check(
            "Why is =A2*B2 better than typing =120*0.12 for a line total?",
            ["It is shorter", "It updates automatically when A2 or B2 change", "It uses less memory", "It avoids the equals sign"], 1,
            "Cell references make the result live: edit the inputs and the formula recomputes. Hard-coded numbers must be edited manually everywhere.",
            "Reference inputs, never bury constants in formulas — it is the difference between a model and a calculator."
          )
        },
        {
          id: "w3l2", type: "lesson", title: "Order of Operations", minutes: 35,
          concept: [
            "Excel evaluates in this order: parentheses, then percent, then exponent (^), then multiply/divide (left to right), then add/subtract (left to right).",
            "So =2+3*4 is 14, not 20, because multiplication happens before addition. Use parentheses to force a different order: =(2+3)*4 is 20."
          ],
          example: { kind: "formula", code: "=(B2+B3)*C2", caption: "Parentheses force the addition to happen before the multiply." },
          why: "A misplaced or missing parenthesis is one of the most common sources of silently wrong numbers — the formula runs fine but computes the wrong thing.",
          pitfall: "Assuming left-to-right reading. =100-20*2 is 60 (the 20*2 happens first), not 160.",
          apply: "An overtime pay formula =(Hours-40)*Rate*1.5 needs the parentheses, or only the 40 gets the multiplier.",
          check: check(
            "What does =10+6/2 evaluate to?",
            ["8", "13", "11", "16"], 1,
            "Division happens before addition: 6/2 = 3, then 10+3 = 13. Use parentheses, =(10+6)/2, if you wanted 8.",
            "When a total looks wrong, check operator precedence before blaming the data."
          )
        },
        {
          id: "w3l3", type: "lesson", title: "Reading Formula Errors", minutes: 30,
          concept: [
            "Errors are Excel telling you what went wrong. Common ones: #DIV/0! (divide by zero), #N/A (lookup found nothing), #VALUE! (wrong data type), #REF! (a referenced cell was deleted), #NAME? (a misspelled function/name), #SPILL! (a dynamic array can't spill).",
            "Wrap risky formulas in IFERROR to show a friendly result: =IFERROR(A2/B2,0) returns 0 instead of #DIV/0! when B2 is empty."
          ],
          example: { kind: "formula", code: "=IFERROR(Revenue/Units, 0)", caption: "If Units is 0 or blank, show 0 instead of #DIV/0!." },
          why: "Errors cascade — one #N/A can poison a whole SUM. Knowing each error's meaning turns debugging from guessing into reading.",
          pitfall: "Blanket-wrapping everything in IFERROR and hiding real problems. Fix the cause when you can; mask only known, harmless cases.",
          apply: "On a yield dashboard, =IFERROR(Good/Total,\"\") leaves the cell blank for lines that haven't run yet, avoiding a wall of #DIV/0!.",
          check: check(
            "A lookup returns #N/A. What does that mean?",
            ["You divided by zero", "The lookup value was not found", "A cell was deleted", "The function name is misspelled"], 1,
            "#N/A means 'not available' — the lookup searched but found no match. #NAME? would indicate a misspelled function instead.",
            "On reconciliation sheets, #N/A is useful — it flags items present in one list but missing from the other."
          )
        },
        {
          id: "w3g1", type: "game", title: "Formula Platformer", minutes: 25,
          game: {
            engine: "rounds", skin: "platformer", intro: "Jump only on the platform with the correct formula. Wrong platforms crumble into the falls!", lives: 3,
            rounds: [
              { stem: "Line total = quantity (A2) times unit price (B2). Pick the correct formula:", mono: true, choices: ["=A2+B2", "=A2*B2", "A2*B2", "=A2/B2"], answer: 1, explain: "Multiply with *, and every formula must start with =. So =A2*B2." },
              { stem: "Add cells C2 through C20. Pick the formula:", mono: true, choices: ["=SUM(C2:C20)", "=SUM(C2-C20)", "=C2+C20", "=ADD(C2:C20)"], answer: 0, explain: "SUM with a colon range: =SUM(C2:C20). The colon means 'through.'" },
              { stem: "Average of B2:B11. Pick the formula:", mono: true, choices: ["=MEAN(B2:B11)", "=AVG(B2:B11)", "=AVERAGE(B2:B11)", "=SUM(B2:B11)/B11"], answer: 2, explain: "The function is AVERAGE (not AVG or MEAN): =AVERAGE(B2:B11)." },
              { stem: "Force (D2 plus D3) to happen before times E2:", mono: true, choices: ["=D2+D3*E2", "=(D2+D3)*E2", "=D2+(D3*E2)", "=D2+D3+E2"], answer: 1, explain: "Parentheses override precedence: =(D2+D3)*E2 adds first, then multiplies." },
              { stem: "Show 0 instead of an error when dividing A2 by B2:", mono: true, choices: ["=A2/B2", "=IF(A2/B2)", "=IFERROR(A2/B2,0)", "=ERROR(A2/B2)"], answer: 2, explain: "=IFERROR(A2/B2,0) returns 0 if the division errors (e.g., B2 is 0)." }
            ]
          }
        },
        {
          id: "w3boss", type: "boss", title: "Boss: Error Monster Battle", minutes: 20,
          game: {
            engine: "rounds", skin: "monster", boss: { emoji: "👹", name: "The Error Swarm" },
            intro: "Six error monsters block the falls. Name each error correctly to defeat it!", lives: 0,
            rounds: [
              { stem: "=10/0 produces which error?", mono: true, choices: ["#N/A", "#DIV/0!", "#VALUE!", "#REF!"], answer: 1, explain: "Dividing by zero throws #DIV/0!." },
              { stem: "=\"text\"+5 produces which error?", mono: true, choices: ["#VALUE!", "#NAME?", "#SPILL!", "#NULL!"], answer: 0, explain: "Math on text yields #VALUE! — the wrong data type for the operation." },
              { stem: "You delete a column a formula referenced. The formula now shows…", mono: true, choices: ["#NAME?", "#REF!", "#N/A", "#DIV/0!"], answer: 1, explain: "#REF! means a reference is no longer valid because the target was deleted." },
              { stem: "=SUMM(A1:A9) — a typo'd function name — returns…", mono: true, choices: ["#VALUE!", "#REF!", "#NAME?", "#NUM!"], answer: 2, explain: "#NAME? indicates an unrecognized name, usually a misspelled function." },
              { stem: "=VLOOKUP(\"X\", table, 2, FALSE) when X isn't in the table returns…", mono: true, choices: ["#N/A", "#SPILL!", "#VALUE!", "0"], answer: 0, explain: "An exact-match lookup with no match returns #N/A." },
              { stem: "A dynamic array can't expand because a cell below it isn't empty. That's…", mono: true, choices: ["#REF!", "#SPILL!", "#CALC!", "#NAME?"], answer: 1, explain: "#SPILL! means the spill range is blocked; clear the cells in the way." }
            ]
          }
        }
      ]
    },

    /* ========================= WORLD 4 ========================= */
    {
      id: "w4", name: "Reference Ridge", emoji: "🪜", world: 4,
      subtitle: "Cell references and core functions — relative, absolute, mixed, and the essential toolkit.",
      nodes: [
        {
          id: "w4l1", type: "lesson", title: "Relative, Absolute & Mixed References", minutes: 40,
          concept: [
            "A normal reference like A1 is relative: copy the formula down and it shifts to A2, A3, and so on. That is usually what you want.",
            "A dollar sign locks part of the reference. $A$1 is fully absolute (never moves). A$1 locks the row only. $A1 locks the column only. Press F4 to cycle through these while editing."
          ],
          example: { kind: "formula", code: "=B2*$F$1", caption: "$F$1 (a fixed tax rate) stays put as the formula copies down; B2 shifts to B3, B4…" },
          why: "Mixed and absolute references let one formula fill an entire table correctly. Without them you'd rewrite the formula in every cell.",
          pitfall: "Forgetting to lock a shared input (like a rate cell). As you copy down, the reference drifts off the rate onto blank cells, giving wrong or zero results.",
          apply: "Multiply each line item by a single tax-rate cell using =Qty*Price*$TaxCell so every row points at the same rate.",
          check: check(
            "You copy =B2*$F$1 from row 2 down to row 5. What does the row-5 formula read?",
            ["=B5*$F$4", "=B5*$F$1", "=B2*$F$1", "=B5*F1"], 1,
            "B2 is relative so it becomes B5; $F$1 is absolute so it stays $F$1. Result: =B5*$F$1.",
            "Anchor any single shared input ($F$1) so it doesn't drift when you fill a column."
          )
        },
        {
          id: "w4l2", type: "lesson", title: "SUM, AVERAGE, MIN, MAX, COUNT, COUNTA", minutes: 35,
          concept: [
            "These are the workhorses. SUM totals, AVERAGE means, MIN/MAX find extremes. COUNT counts cells containing numbers; COUNTA counts cells that are not empty (any value, including text).",
            "The difference matters: COUNT(A2:A100) ignores text headers and blanks; COUNTA(A2:A100) counts every non-blank cell."
          ],
          example: { kind: "formula", code: "=COUNTA(A2:A100)   vs   =COUNT(A2:A100)", caption: "COUNTA counts all non-empty cells; COUNT counts only numeric ones." },
          why: "Picking the wrong counter silently miscounts. Counting how many parts were logged (text IDs) needs COUNTA, not COUNT.",
          pitfall: "Using COUNT on a column of text part numbers and getting 0 — COUNT only sees numbers.",
          apply: "Records logged today: =COUNTA(B2:B500) counts every filled row regardless of whether entries are text or numbers.",
          check: check(
            "A column holds text part numbers. To count how many are filled in, use:",
            ["COUNT", "COUNTA", "SUM", "MAX"], 1,
            "COUNTA counts non-empty cells of any type, including text. COUNT only counts numeric values, so it would return 0 here.",
            "Headcounts, record counts, and 'how many filled' questions almost always want COUNTA."
          )
        },
        {
          id: "w4l3", type: "lesson", title: "IF, AND, OR — Logical Decisions", minutes: 40,
          concept: [
            "IF(test, value_if_true, value_if_false) makes a decision. =IF(B2>=40,\"Pass\",\"Fail\") returns Pass when B2 is at least 40.",
            "Combine conditions with AND (all must be true) and OR (any can be true): =IF(AND(B2>=40,C2=\"Done\"),\"Ship\",\"Hold\")."
          ],
          example: { kind: "formula", code: "=IF(AND(Qty>=40, Status=\"Done\"), \"Ship\", \"Hold\")", caption: "Ship only when both conditions hold; otherwise Hold." },
          why: "IF turns raw data into decisions and flags. It is the backbone of status columns, pass/fail logic, and categorization.",
          pitfall: "Nesting many IFs when IFS or a lookup would be clearer. Also: quoting numbers (\"40\") turns them into text and breaks comparisons.",
          apply: "Flag overdue tasks: =IF(TODAY()>DueDate,\"OVERDUE\",\"OK\") gives an instant status column.",
          check: check(
            "=IF(AND(B2>=40, C2=\"Done\"), \"Ship\", \"Hold\") returns \"Ship\" when…",
            ["B2>=40 OR C2 is Done", "B2>=40 AND C2 is Done", "Either condition is false", "C2 is blank"], 1,
            "AND requires every condition to be true, so both B2>=40 and C2=\"Done\" must hold for the result to be \"Ship\".",
            "Use AND for 'all of these' gates and OR for 'any of these' triggers."
          )
        },
        {
          id: "w4g1", type: "game", title: "Cell Reference Climb", minutes: 25,
          game: {
            engine: "rounds", skin: "climb", intro: "Climb the canyon ladder by choosing the right reference style for each rung.", lives: 3,
            rounds: [
              { stem: "Lock both the column and the row of cell F1.", mono: true, choices: ["F1", "$F1", "F$1", "$F$1"], answer: 3, explain: "$F$1 fixes both — fully absolute." },
              { stem: "Lock the column but let the row change when copied down.", mono: true, choices: ["$F1", "F$1", "$F$1", "F1"], answer: 0, explain: "$F1 locks the column (F) and leaves the row relative." },
              { stem: "Lock the row but let the column change when copied across.", mono: true, choices: ["$F1", "F$1", "$F$1", "F1"], answer: 1, explain: "F$1 locks the row (1) and leaves the column relative." },
              { stem: "Which key cycles F1 → $F$1 → F$1 → $F1 while editing?", choices: ["F2", "F4", "F9", "Tab"], answer: 1, explain: "F4 cycles a reference through the absolute/mixed/relative variants." },
              { stem: "Copy =A2*$D$1 down two rows. The result is…", mono: true, choices: ["=A4*$D$3", "=A4*$D$1", "=A2*$D$1", "=A4*D1"], answer: 1, explain: "A2 becomes A4 (relative); $D$1 stays put (absolute)." }
            ]
          }
        },
        {
          id: "w4boss", type: "boss", title: "Boss: The Reference Wraith", minutes: 20,
          game: {
            engine: "rounds", skin: "monster", boss: { emoji: "🪦", name: "The Reference Wraith" },
            intro: "It drifts your references and miscounts your data. Pin it down!", lives: 0,
            rounds: [
              { stem: "To total numbers in D2:D50, use…", mono: true, choices: ["=COUNT(D2:D50)", "=SUM(D2:D50)", "=AVERAGE(D2:D50)", "=MAX(D2:D50)"], answer: 1, explain: "SUM totals a numeric range." },
              { stem: "To count filled text cells in A2:A50, use…", choices: ["COUNT", "COUNTA", "SUM", "MIN"], answer: 1, explain: "COUNTA counts non-empty cells of any type." },
              { stem: "=IF(B2>100,\"High\",\"Low\") returns \"High\" when…", mono: true, choices: ["B2 = 100", "B2 < 100", "B2 > 100", "B2 is text"], answer: 2, explain: "The test B2>100 is true only when B2 exceeds 100." },
              { stem: "Which reference never moves when copied?", mono: true, choices: ["A1", "$A1", "A$1", "$A$1"], answer: 3, explain: "$A$1 is fully absolute and never shifts." },
              { stem: "=MAX(C2:C20) returns…", choices: ["The total", "The largest value", "The count", "The average"], answer: 1, explain: "MAX returns the largest number in the range." }
            ]
          }
        }
      ]
    },

    /* ========================= WORLD 5 ========================= */
    {
      id: "w5", name: "Table Trail", emoji: "📋", world: 5,
      subtitle: "Excel Tables, structured references, sorting, filtering, and clean-data habits.",
      nodes: [
        {
          id: "w5l1", type: "lesson", title: "Excel Tables (Ctrl+T)", minutes: 35,
          concept: [
            "Select your data and press Ctrl+T to turn it into an Excel Table. Tables auto-expand when you add rows, carry filter buttons, and keep formatting consistent.",
            "Every table has a name (Table1, or rename it tblDefects). Formulas can then refer to columns by name instead of shifting cell ranges."
          ],
          example: { kind: "formula", code: "=SUM(tblDefects[Scrap])", caption: "A structured reference totals the Scrap column by name — and grows automatically." },
          why: "Tables make ranges dynamic. A chart or PivotTable built on a table updates automatically as new rows arrive — no re-pointing ranges.",
          pitfall: "Leaving blank rows or columns inside the data — Excel may not include them. Keep one unbroken block with a single header row.",
          apply: "Convert a daily production log to a table so the monthly PivotTable and KPI formulas pick up new shifts automatically.",
          check: check(
            "Why convert a growing data range into an Excel Table?",
            ["It makes cells bigger", "It auto-expands and enables structured references", "It deletes duplicates", "It prevents editing"], 1,
            "Tables grow automatically as rows are added and let you reference columns by name, so downstream formulas and charts stay current.",
            "Always base PivotTables and dashboards on a Table so new data flows through without maintenance."
          )
        },
        {
          id: "w5l2", type: "lesson", title: "Sorting & Filtering", minutes: 30,
          concept: [
            "Sorting reorders rows by one or more columns (A→Z, largest first, oldest→newest). A multi-level sort can sort by Line, then by Date within each line.",
            "Filtering temporarily hides rows that don't match a condition, without deleting anything. Filter dropdowns appear automatically on tables."
          ],
          example: { kind: "grid", grid: { labels: ["Line", "Scrap"], rows: [["7", 14], ["8", 9], ["7", 22]] } },
          why: "Filtering lets you focus a 50,000-row log on just last week's Line 7 rejects in seconds, then clear the filter to see everything again.",
          pitfall: "Sorting only one column of a dataset (not the whole table), which scrambles rows by detaching values from their record. Always sort the entire table.",
          apply: "Filter a defect table to one defect code and one shift to investigate a spike, then remove the filter — data is untouched.",
          check: check(
            "What does filtering a table do to the rows that don't match?",
            ["Deletes them", "Hides them temporarily", "Moves them to a new sheet", "Converts them to text"], 1,
            "Filtering only hides non-matching rows. Clearing the filter brings them all back — nothing is deleted.",
            "Filter to investigate; sort to organize. Neither destroys data when done on the full table."
          )
        },
        {
          id: "w5l3", type: "lesson", title: "Clean-Data Habits", minutes: 30,
          concept: [
            "Good analysis starts with tidy data: one header row, one record per row, one value per cell, no merged cells in the data area, and consistent spelling/codes.",
            "Keep raw data and calculations separate. Don't bury totals inside the data block — totals and notes belong outside the table or in a Total Row."
          ],
          example: { kind: "grid", grid: { labels: ["Date", "Line", "DefectCode"], rows: [["2026-06-22", "7", "POR"], ["2026-06-22", "8", "SHK"]] } },
          why: "PivotTables, FILTER, and lookups all assume tidy data. Merged cells and stray subtotals are the #1 reason these tools 'don't work.'",
          pitfall: "Merged cells inside data. They look neat but break sorting, filtering, and PivotTables. Use 'Center Across Selection' for headings instead.",
          apply: "Standardize defect codes (always 'POR', never 'por' or 'Porosity') so every grouping and lookup matches reliably.",
          check: check(
            "Which practice will most reliably break a PivotTable built on your data?",
            ["Using an Excel Table", "Merged cells inside the data", "Consistent column headers", "One record per row"], 1,
            "Merged cells inside the data area break sorting, filtering, and PivotTables. Keep the data area free of merges.",
            "Tidy data — one header row, one record per row, no merges — is the foundation every Excel analysis tool depends on."
          )
        },
        {
          id: "w5g1", type: "game", title: "Table Tamer", minutes: 20,
          game: {
            engine: "rounds", skin: "match", intro: "Pick the cleanest, most reliable choice for each table situation.", lives: 3,
            rounds: [
              { stem: "Shortcut to create an Excel Table from a range:", choices: ["Ctrl+T", "Ctrl+P", "Ctrl+Shift+L", "Ctrl+B"], answer: 0, explain: "Ctrl+T converts the selected range into a Table. (Ctrl+Shift+L toggles filters.)" },
              { stem: "Total the Scrap column of a table named tblDefects:", mono: true, choices: ["=SUM(D:D)", "=SUM(tblDefects[Scrap])", "=SUM(Scrap)", "=TOTAL(tblDefects)"], answer: 1, explain: "Structured reference: =SUM(tblDefects[Scrap]) totals that column by name and auto-expands." },
              { stem: "You need last week's Line 7 rows only, temporarily. Use…", choices: ["Sort", "Filter", "Delete", "Hide columns"], answer: 1, explain: "Filtering hides non-matching rows temporarily without deleting data." },
              { stem: "Best way to sort a dataset by Line then Date:", choices: ["Sort column A only", "Multi-level sort on the whole table", "Cut and paste rows", "Random shuffle"], answer: 1, explain: "A multi-level sort on the entire table keeps each record intact while ordering by Line, then Date." },
              { stem: "Which breaks sorting and PivotTables?", choices: ["A header row", "Merged cells in the data", "An ID column", "Consistent codes"], answer: 1, explain: "Merged cells inside the data area break core table tools." }
            ]
          }
        },
        {
          id: "w5boss", type: "boss", title: "Boss: The Filter Beast", minutes: 20,
          game: {
            engine: "rounds", skin: "monster", boss: { emoji: "🐉", name: "The Filter Beast" },
            intro: "It tangles your rows and hides your headers. Restore order!", lives: 0,
            rounds: [
              { stem: "Tables auto-expand when you…", choices: ["Save", "Add a row of data below", "Print", "Zoom in"], answer: 1, explain: "Adding adjacent rows extends the table automatically." },
              { stem: "Filtering permanently deletes the hidden rows. True or false?", choices: ["True", "False"], answer: 1, explain: "False — filtering only hides rows; clearing it restores them." },
              { stem: "Structured reference for a column is written as…", mono: true, choices: ["TableName.Column", "TableName[Column]", "Column!Table", "[Column]Table"], answer: 1, explain: "Syntax is TableName[ColumnName], e.g., tblDefects[Scrap]." },
              { stem: "Tidy data means one ___ per row.", choices: ["value", "record", "formula", "sheet"], answer: 1, explain: "One record (observation) per row is a core tidy-data rule." },
              { stem: "To keep a heading centered without merging, use…", choices: ["Merge & Center", "Center Across Selection", "Wrap Text", "Indent"], answer: 1, explain: "Center Across Selection looks merged but doesn't break tools." }
            ]
          }
        }
      ]
    },

    /* ========================= WORLD 6 ========================= */
    {
      id: "w6", name: "Lookup Ledges", emoji: "🧭", world: 6,
      subtitle: "XLOOKUP, INDEX/MATCH, and reference functions — pulling data across tables.",
      nodes: [
        {
          id: "w6l1", type: "lesson", title: "XLOOKUP — The Modern Lookup", minutes: 45,
          concept: [
            "XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode], [search_mode]) finds a value in one column and returns the matching value from another.",
            "It defaults to an exact match, can look left or right, and lets you supply a friendly message when nothing is found — all improvements over VLOOKUP."
          ],
          example: { kind: "formula", code: "=XLOOKUP(A2, Parts[PartNo], Parts[Price], \"Not found\")", caption: "Find A2's part number in the Parts table and return its price; show 'Not found' if missing." },
          why: "XLOOKUP is the single most useful data-joining function. It pulls a price, a description, or a status from a reference table into your working sheet.",
          pitfall: "Skipping the if_not_found argument, so a missing value returns a raw #N/A. Supply a message or \"\" to keep reports clean.",
          apply: "Pull the standard cost for each part number on a production log straight from the master part table.",
          check: check(
            "Which XLOOKUP argument returns a friendly message when no match is found?",
            ["match_mode", "search_mode", "if_not_found", "return_array"], 2,
            "The 4th argument, if_not_found, is returned when the lookup value isn't located — e.g., \"Not found\" instead of #N/A.",
            "Always set if_not_found on lookups feeding a dashboard so missing data reads cleanly."
          )
        },
        {
          id: "w6l2", type: "lesson", title: "VLOOKUP — Legacy Awareness", minutes: 30,
          concept: [
            "VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup]) is the older lookup you'll still meet in inherited workbooks. It searches the leftmost column and returns a value from a column to its right by position number.",
            "Always pass FALSE (or 0) as the last argument for an exact match. Leaving it blank does an approximate match, which silently returns wrong values on unsorted data."
          ],
          example: { kind: "formula", code: "=VLOOKUP(A2, Parts, 3, FALSE)", caption: "Find A2 in the first column of Parts and return the 3rd column — exact match." },
          why: "You must be able to read and fix VLOOKUPs in existing files, even though XLOOKUP is preferred for new work.",
          pitfall: "Forgetting FALSE → approximate match returns the closest lower value, not an error, so the mistake hides. Also, VLOOKUP can't look to the left of the key column.",
          apply: "When auditing a legacy cost sheet, confirm each VLOOKUP ends in FALSE; convert fragile ones to XLOOKUP.",
          check: check(
            "What does the FALSE in =VLOOKUP(A2, Parts, 3, FALSE) request?",
            ["Approximate match", "Exact match", "Reverse search", "Case sensitivity"], 1,
            "FALSE (or 0) forces an exact match. Omitting it defaults to approximate match, which can return wrong values on unsorted data.",
            "On any VLOOKUP you inherit, the missing FALSE is the first thing to check."
          )
        },
        {
          id: "w6l3", type: "lesson", title: "INDEX & MATCH", minutes: 40,
          concept: [
            "INDEX(return_range, position) returns the value at a position. MATCH(lookup_value, lookup_range, 0) finds the position of a value. Together they form a flexible lookup.",
            "=INDEX(Parts[Price], MATCH(A2, Parts[PartNo], 0)) finds the row where PartNo equals A2, then returns the Price from that row. Unlike VLOOKUP, the lookup column can be anywhere."
          ],
          example: { kind: "formula", code: "=INDEX(Parts[Price], MATCH(A2, Parts[PartNo], 0))", caption: "MATCH finds the row; INDEX returns the price from that row." },
          why: "INDEX/MATCH looks both directions, survives inserted columns better than VLOOKUP, and underpins more advanced two-way lookups.",
          pitfall: "Mismatched range sizes between INDEX and MATCH. Keep the MATCH lookup range and the INDEX return range the same height.",
          apply: "Where the key column sits to the right of the value you need, INDEX/MATCH (or XLOOKUP) works; VLOOKUP cannot.",
          check: check(
            "In =INDEX(Parts[Price], MATCH(A2, Parts[PartNo], 0)), what is MATCH's job?",
            ["Return the price", "Return the row position of A2", "Sort the table", "Sum the prices"], 1,
            "MATCH returns the position (row number within the range) where A2 is found; INDEX then returns the Price at that position.",
            "Think of it as: MATCH = 'which row,' INDEX = 'give me the value in that row.'"
          )
        },
        {
          id: "w6g1", type: "game", title: "XLOOKUP Treasure Run", minutes: 25,
          game: {
            engine: "rounds", skin: "treasure", intro: "Use lookup logic to find the hidden canyon supplies. Choose the formula that retrieves the right cache!", lives: 3,
            rounds: [
              { stem: "Find part A2's price in Parts[PartNo]/Parts[Price], exact match, with a fallback message:", mono: true, choices: ["=XLOOKUP(A2, Parts[Price], Parts[PartNo])", "=XLOOKUP(A2, Parts[PartNo], Parts[Price], \"Not found\")", "=VLOOKUP(A2, Parts[Price], 2)", "=INDEX(A2, Parts[Price])"], answer: 1, explain: "Lookup value, then the column to search (PartNo), then the column to return (Price), then the not-found message." },
              { stem: "Which lookup can return a value to the LEFT of the key column?", choices: ["VLOOKUP only", "XLOOKUP or INDEX/MATCH", "HLOOKUP", "None can"], answer: 1, explain: "XLOOKUP and INDEX/MATCH can look in any direction; VLOOKUP only returns columns to the right." },
              { stem: "Equivalent of VLOOKUP(A2, Parts, 3, FALSE) using INDEX/MATCH (Price is col 3 = Parts[Price]):", mono: true, choices: ["=INDEX(Parts[Price], MATCH(A2, Parts[PartNo], 0))", "=MATCH(Parts[Price], A2, 0)", "=INDEX(A2, Parts[Price])", "=XMATCH(Parts, A2)"], answer: 0, explain: "MATCH locates A2's row in PartNo; INDEX returns Price from that row." },
              { stem: "To avoid a raw #N/A from XLOOKUP, set the…", choices: ["search_mode", "if_not_found argument", "match_mode to 2", "return_array to 0"], answer: 1, explain: "if_not_found (4th argument) provides a clean fallback instead of #N/A." },
              { stem: "VLOOKUP's last argument is left blank. The risk is…", choices: ["It errors immediately", "Approximate match returns wrong values silently", "It becomes case-sensitive", "It reverses the table"], answer: 1, explain: "Blank = approximate match, which can return the wrong nearby value without any error." }
            ]
          }
        },
        {
          id: "w6boss", type: "boss", title: "Boss: The Lookup Lurker", minutes: 20,
          game: {
            engine: "rounds", skin: "monster", boss: { emoji: "🦑", name: "The Lookup Lurker" },
            intro: "It hides matches in the deep. Drag each value into the light!", lives: 0,
            rounds: [
              { stem: "XLOOKUP's first three arguments, in order:", choices: ["return, lookup, value", "lookup_value, lookup_array, return_array", "table, index, match", "value, column, row"], answer: 1, explain: "lookup_value, then where to look (lookup_array), then what to return (return_array)." },
              { stem: "By default XLOOKUP performs a(n)…", choices: ["Approximate match", "Exact match", "Wildcard match", "Reverse match"], answer: 1, explain: "XLOOKUP defaults to exact match — safer than legacy VLOOKUP." },
              { stem: "MATCH(A2, Parts[PartNo], 0) returns…", choices: ["The price", "The position of A2", "TRUE/FALSE", "An error"], answer: 1, explain: "The 0 means exact match; MATCH returns the position within the range." },
              { stem: "A lookup returns #N/A. Most likely…", choices: ["Divide by zero", "No matching value exists", "A cell was deleted", "Wrong file format"], answer: 1, explain: "#N/A means the lookup value wasn't found." },
              { stem: "Preferred lookup for brand-new work:", choices: ["VLOOKUP", "XLOOKUP", "LOOKUP", "OFFSET"], answer: 1, explain: "XLOOKUP is the modern default: flexible, exact by default, with a built-in fallback." }
            ]
          }
        }
      ]
    },

    /* ========================= WORLD 7 ========================= */
    {
      id: "w7", name: "Pivot Peak", emoji: "🔺", world: 7,
      subtitle: "PivotTables and analysis — summarize thousands of rows in seconds.",
      nodes: [
        {
          id: "w7l1", type: "lesson", title: "PivotTable Basics", minutes: 45,
          concept: [
            "A PivotTable summarizes a large table without formulas. You drag field names into four areas — Rows, Columns, Values, Filters — and Excel aggregates the data live.",
            "The source must be tidy (one header row, one record per row). Insert ▸ PivotTable, point it at your table, and a blank field layout appears."
          ],
          example: { kind: "grid", grid: { labels: ["Line", "Defects"], rows: [["7", 42], ["8", 31], ["9", 18]] } },
          why: "PivotTables answer 'how much by what' instantly — scrap by line, sales by month, hours by employee — across tens of thousands of rows.",
          pitfall: "Building a PivotTable on a fixed range, then adding new rows that fall outside it. Base it on an Excel Table so it grows, and Refresh after data changes.",
          apply: "Drop a month of defect records into a PivotTable to see scrap quantity by line and defect code in one grid.",
          check: check(
            "What must you do after the source data behind a PivotTable changes?",
            ["Re-insert the PivotTable", "Refresh the PivotTable", "Re-type the values", "Nothing — it's automatic instantly"], 1,
            "PivotTables cache their data. After the source changes you must Refresh (right-click ▸ Refresh) for new numbers to appear.",
            "Build on a Table and Refresh on open — your summaries then track the latest data with minimal effort."
          )
        },
        {
          id: "w7l2", type: "lesson", title: "Rows, Columns, Values & Filters", minutes: 40,
          concept: [
            "Rows and Columns set the grid's categories. Values holds the numbers being aggregated. Filters lets you scope the whole table (e.g., one shift).",
            "In Values, choose the summary: Sum (totals), Count (how many), Average, Max, etc. The same field summarized as Count vs Sum answers very different questions."
          ],
          example: { kind: "formula", code: "Rows: Defect Code   |   Values: Sum of Scrap Qty", caption: "Each defect code becomes a row; the scrap quantity is totaled per code." },
          why: "Knowing which area a field belongs in is the core PivotTable skill. Category → Rows/Columns; the number to crunch → Values; the scope filter → Filters.",
          pitfall: "Putting a number you want to total into Rows (which lists every value separately) instead of Values (which aggregates it).",
          apply: "Rows = Line, Columns = Shift, Values = Sum of Scrap gives a line-by-shift scrap matrix at a glance.",
          check: check(
            "You want total scrap quantity per defect code. Where does Scrap Qty go?",
            ["Rows", "Columns", "Values (as Sum)", "Filters"], 2,
            "The number you aggregate goes in Values, summarized as Sum. Defect code goes in Rows as the category.",
            "Category to Rows/Columns, the measure to Values — internalize this and PivotTables click."
          )
        },
        {
          id: "w7l3", type: "lesson", title: "Slicers, Timelines & Grouping", minutes: 35,
          concept: [
            "Slicers are big clickable filter buttons; timelines are slicers for dates. Both make a PivotTable (or dashboard) interactive without touching the field list.",
            "Grouping rolls detail into buckets — group dates into months/quarters, or group numbers into ranges — so a daily log summarizes by month in two clicks."
          ],
          example: { kind: "grid", grid: { labels: ["Quarter", "Scrap"], rows: [["Q1", 410], ["Q2", 360]] } },
          why: "Slicers turn a static PivotTable into a self-serve report a supervisor can filter themselves; grouping turns noisy detail into a readable summary.",
          pitfall: "Grouping dates and then being surprised that all years collapse together — group by Years and Months to keep them separate.",
          apply: "Add a Line slicer and a date timeline so anyone can view scrap for a chosen line and week with two taps.",
          check: check(
            "What is the quickest way to summarize a daily date field by month in a PivotTable?",
            ["Add a helper column with MONTH()", "Group the date field by Month", "Sort by date", "Filter each month"], 1,
            "Right-click a date in the PivotTable ▸ Group ▸ Months (and Years) summarizes daily data by month with no helper columns.",
            "Grouping is faster than helper columns for standard date roll-ups inside a Pivot."
          )
        },
        {
          id: "w7g1", type: "game", title: "Field Sorter", minutes: 20,
          game: {
            engine: "rounds", skin: "match", intro: "Where does each field belong in the PivotTable? Pick the right area.", lives: 3,
            rounds: [
              { stem: "'Sum of Scrap Qty' belongs in…", choices: ["Rows", "Values", "Filters", "Columns"], answer: 1, explain: "Numbers you aggregate go in Values." },
              { stem: "'Defect Code' as the row categories belongs in…", choices: ["Values", "Rows", "Filters", "Legend"], answer: 1, explain: "Categories you list down the side go in Rows." },
              { stem: "Scope the whole pivot to one Shift only. Put Shift in…", choices: ["Values", "Rows", "Filters", "Columns"], answer: 2, explain: "A whole-table scope control goes in Filters (or as a slicer)." },
              { stem: "Show months across the top of the grid. Month goes in…", choices: ["Rows", "Columns", "Values", "Filters"], answer: 1, explain: "Categories spread across the top go in Columns." },
              { stem: "Big clickable filter buttons are called…", choices: ["Slicers", "Sparklines", "Splitters", "Segments"], answer: 0, explain: "Slicers are visual, clickable filters." }
            ]
          }
        },
        {
          id: "w7boss", type: "boss", title: "Boss: PivotTable Sorting Arena", minutes: 25,
          game: {
            engine: "bucket", skin: "pivot",
            intro: "Drag (tap a field, then tap an area) to build a scrap-by-line report. Place every field in its correct PivotTable area to win.",
            zones: [
              { id: "rows", title: "Rows" },
              { id: "cols", title: "Columns" },
              { id: "values", title: "Values" },
              { id: "filters", title: "Filters" }
            ],
            tokens: [
              { id: "f1", label: "Line", zone: "rows" },
              { id: "f2", label: "Shift", zone: "cols" },
              { id: "f3", label: "Sum of Scrap Qty", zone: "values" },
              { id: "f4", label: "Plant", zone: "filters" },
              { id: "f5", label: "Defect Code", zone: "rows" },
              { id: "f6", label: "Count of Records", zone: "values" }
            ]
          }
        }
      ]
    },

    /* ========================= WORLD 8 ========================= */
    {
      id: "w8", name: "Query Caverns", emoji: "⛏️", world: 8,
      subtitle: "Power Query — import once, clean repeatably, refresh forever.",
      nodes: [
        {
          id: "w8l1", type: "lesson", title: "The Power Query Workflow", minutes: 45,
          concept: [
            "Power Query (Data ▸ Get Data) imports data and records every cleaning step you take. You transform in its editor, then Close & Load to drop the result onto a sheet.",
            "The magic is repeatability: next month, replace the source file and click Refresh — every step replays automatically. No re-cleaning by hand."
          ],
          example: { kind: "formula", code: "Get Data → Transform (steps recorded) → Close & Load → Refresh", caption: "Each recorded step replays on Refresh, so cleanup is one-time work." },
          why: "Most analysts waste hours re-cleaning the same export every cycle. Power Query turns that into a one-click refresh, eliminating manual rework.",
          pitfall: "Doing cleanup by hand on the sheet instead of in Power Query — then having to redo it all next month. Record it once in the query.",
          apply: "Import a messy machine-log CSV, clean it in Power Query, and each week just drop in the new file and Refresh.",
          check: check(
            "What is the main advantage of cleaning data in Power Query instead of by hand?",
            ["It looks nicer", "The steps replay automatically on Refresh", "It deletes the source file", "It is the only way to sum data"], 1,
            "Power Query records each transformation as a step. Swap the source and Refresh, and all steps replay — no manual rework.",
            "Any recurring import should live in Power Query so the monthly refresh is a single click."
          )
        },
        {
          id: "w8l2", type: "lesson", title: "Common Transformations", minutes: 40,
          concept: [
            "Core moves: Promote Headers (make row 1 the column names), Change Type (set each column to text/number/date), Remove Columns you don't need, Split Column (e.g., split 'Line-Shift' on the dash), and Remove Duplicates.",
            "Order matters: set data types early and remove junk before merging, so later steps operate on clean, typed columns."
          ],
          example: { kind: "grid", grid: { labels: ["Raw", "After split"], rows: [["7-A", "7 | A"], ["8-B", "8 | B"]] } },
          why: "These few transforms handle the vast majority of real-world cleanup: fixing headers, types, splitting combined fields, and de-duplicating.",
          pitfall: "Changing data types last. If you split or filter before typing, locale/text issues can creep in. Type columns early in the step list.",
          apply: "Split a combined 'Line-Shift' field into two columns so you can pivot scrap by line and by shift independently.",
          check: check(
            "In Power Query, when should you usually set column data types?",
            ["Last, after everything else", "Early in the step list", "Never — Excel guesses", "Only for dates"], 1,
            "Setting types early means later steps (split, filter, merge) operate on correctly typed columns, avoiding subtle errors.",
            "A reliable query: promote headers, set types, remove junk, then split/merge."
          )
        },
        {
          id: "w8l3", type: "lesson", title: "Merge vs. Append", minutes: 35,
          concept: [
            "Append stacks queries on top of each other — same columns, more rows (e.g., combine Jan, Feb, Mar logs into one long table).",
            "Merge joins queries side by side on a matching key — like a lookup that brings columns from another query (e.g., add part descriptions to a transaction list)."
          ],
          example: { kind: "formula", code: "Append = stack rows (more rows)   |   Merge = join columns (more columns)", caption: "Append grows the table downward; Merge grows it sideways on a key." },
          why: "Append consolidates periodic files; Merge enriches data by joining reference tables — together they replace fragile copy-paste and lookup chains.",
          pitfall: "Using Merge when you meant Append (or vice-versa). If you want more rows, Append; if you want more columns from a key match, Merge.",
          apply: "Append twelve monthly exports into one annual table, then Merge in a part master to add descriptions and standard costs.",
          check: check(
            "You have January and February logs with identical columns and want one combined table. Use:",
            ["Merge", "Append", "Group By", "Pivot"], 1,
            "Append stacks tables with the same columns into more rows. Merge joins on a key to add columns — not what's needed here.",
            "More rows → Append; more columns from a matching key → Merge."
          )
        },
        {
          id: "w8g1", type: "game", title: "Transform Picker", minutes: 20,
          game: {
            engine: "rounds", skin: "treasure", intro: "Choose the right Power Query transform for each cleanup task.", lives: 3,
            rounds: [
              { stem: "Row 1 holds the column names, not data. Use…", choices: ["Remove Duplicates", "Promote Headers", "Split Column", "Merge"], answer: 1, explain: "Use Transform ▸ Use First Row as Headers (Promote Headers)." },
              { stem: "A 'Line-Shift' column needs to become two columns. Use…", choices: ["Split Column", "Append", "Group By", "Fill Down"], answer: 0, explain: "Split Column (by delimiter '-') separates it into two columns." },
              { stem: "Combine 12 monthly files with identical columns. Use…", choices: ["Merge", "Append", "Pivot", "Unpivot"], answer: 1, explain: "Append stacks the rows into one table." },
              { stem: "Add descriptions from a part master by matching PartNo. Use…", choices: ["Append", "Merge", "Transpose", "Fill Up"], answer: 1, explain: "Merge joins on the PartNo key to bring in extra columns." },
              { stem: "Numbers imported as text won't sum after load. In the query, fix with…", choices: ["Change Type to number", "Remove Columns", "Promote Headers", "Sort"], answer: 0, explain: "Set the column's data type to a number (Whole/Decimal) early." }
            ]
          }
        },
        {
          id: "w8boss", type: "boss", title: "Boss: Power Query Cleanup Cave", minutes: 25,
          game: {
            engine: "order", skin: "query",
            intro: "Order the cleanup steps correctly. A reliable query types and trims data before it splits, merges, or loads. Put the steps in the right sequence.",
            steps: [
              "Connect to the source CSV (Get Data)",
              "Promote the first row to headers",
              "Set each column's data type (text / number / date)",
              "Remove the columns you don't need",
              "Split the 'Line-Shift' column on the dash",
              "Remove duplicate rows",
              "Close & Load to the worksheet"
            ]
          }
        }
      ]
    },

    /* ========================= WORLD 9 ========================= */
    {
      id: "w9", name: "Dashboard Overlook", emoji: "📊", world: 9,
      subtitle: "Charts, conditional formatting, KPIs, and executive-ready reporting.",
      nodes: [
        {
          id: "w9l1", type: "lesson", title: "Choosing the Right Chart", minutes: 40,
          concept: [
            "Match the chart to the question. Column/bar = compare categories. Line = trend over time. Scatter = relationship between two numeric variables. Pie = parts of one whole (use sparingly, few slices).",
            "A combo chart overlays two series with different scales (e.g., scrap quantity as columns and scrap rate as a line on a secondary axis)."
          ],
          example: { kind: "grid", grid: { labels: ["Question", "Chart"], rows: [["Trend over months", "Line"], ["Compare lines", "Column"], ["Qty vs rate", "Combo"]] } },
          why: "The wrong chart hides the story. A pie chart of 12 months can't show a trend; a line chart makes it obvious in a glance.",
          pitfall: "Truncating the value axis so small differences look huge — misleading. Start value axes at zero unless there's a clear, labeled reason.",
          apply: "Show monthly scrap as a line for trend, and a column chart of defect codes to compare which defect dominates.",
          check: check(
            "You want to show a scrap-rate trend across 12 months. The best chart is:",
            ["Pie", "Line", "Scatter", "Doughnut"], 1,
            "A line chart shows change over time clearly. Pie/doughnut show parts of a whole and can't display a 12-point trend well.",
            "Time on the x-axis almost always means a line chart."
          )
        },
        {
          id: "w9l2", type: "lesson", title: "Conditional Formatting & Data Validation", minutes: 40,
          concept: [
            "Conditional formatting changes a cell's look based on its value — highlight rules, color scales, icon sets, or a custom formula (e.g., highlight the whole row when a due date has passed).",
            "Data validation controls what can be entered — a dropdown list, a number range, or a date limit — with an input prompt and an error message to guide users."
          ],
          example: { kind: "formula", code: "Rule: =$D2<TODAY()  →  fill row red (overdue)", caption: "A formula-based conditional format flags overdue rows automatically." },
          why: "These two features make a sheet self-explaining and self-policing: problems light up automatically, and bad data is blocked at entry.",
          pitfall: "Writing a conditional-format formula with the wrong reference lock. To shade an entire row by one column, lock the column only ($D2), not the row.",
          apply: "A dropdown of valid defect codes (data validation) plus red highlighting of overdue containment dates (conditional formatting) keeps a tracker clean.",
          check: check(
            "To highlight an entire row when the date in column D is overdue, the rule formula should reference:",
            ["$D$2", "$D2", "D$2", "D2"], 1,
            "Lock the column only ($D2) so the rule reads column D for every cell in the row while the row number adjusts down the table.",
            "Row-based highlighting always uses a column-locked, row-relative reference like $D2."
          )
        },
        {
          id: "w9l3", type: "lesson", title: "Dashboard Design Principles", minutes: 40,
          concept: [
            "An executive dashboard answers the top questions on one screen: a few KPI cards (big numbers with labels), one or two focused charts, and slicers for interactivity.",
            "Design for clarity: most important metric top-left (people read F-shaped), consistent colors, minimal gridlines and chartjunk, and clear titles that state the takeaway."
          ],
          example: { kind: "grid", grid: { labels: ["Zone", "Content"], rows: [["Top", "KPI cards"], ["Left", "Slicers"], ["Main", "Trend chart"]] } },
          why: "A cluttered dashboard buries the decision. A disciplined layout lets a leader grasp status in seconds and drill in only if needed.",
          pitfall: "Cramming every chart you can build onto one tab. Cut anything that doesn't drive a decision; link to detail tabs instead.",
          apply: "A foundry quality dashboard: scrap-rate KPI card, monthly trend line, top-defects bar chart, and Line/Date slicers — nothing more.",
          check: check(
            "Where does the single most important KPI belong on a dashboard?",
            ["Bottom-right", "Top-left", "Hidden tab", "Center, tiny"], 1,
            "Readers scan top-left first (F-pattern), so the headline KPI belongs there. Supporting detail flows down and right.",
            "Lead with the decision metric; everything else supports it."
          )
        },
        {
          id: "w9g1", type: "game", title: "Chart Builder Challenge", minutes: 25,
          game: {
            engine: "rounds", skin: "chart", intro: "Choose the correct chart type for each data scenario. Build the dashboard piece by piece!", lives: 3,
            rounds: [
              { stem: "Monthly revenue over two years — show the trend.", choices: ["Pie", "Line", "Scatter", "Radar"], answer: 1, explain: "Line charts show change over time." },
              { stem: "Compare scrap quantity across 6 production lines.", choices: ["Column/Bar", "Line", "Pie", "Bubble"], answer: 0, explain: "Column or bar charts compare values across categories." },
              { stem: "Relationship between machine temperature and defect count.", choices: ["Pie", "Line", "Scatter", "Stacked column"], answer: 2, explain: "Scatter plots reveal the relationship between two numeric variables." },
              { stem: "Scrap quantity (units) and scrap rate (%) on one chart.", choices: ["Two pies", "Combo chart with secondary axis", "Single bar", "Doughnut"], answer: 1, explain: "A combo chart plots two different scales — columns for qty, a line for rate on a secondary axis." },
              { stem: "Share of total defects by 4 defect codes (one period).", choices: ["Line", "Scatter", "Pie (few slices)", "Histogram"], answer: 2, explain: "A pie can show parts of a single whole when slices are few; for many categories, prefer a bar chart." }
            ]
          }
        },
        {
          id: "w9boss", type: "boss", title: "Boss: Dashboard Design Boss", minutes: 25,
          game: {
            engine: "bucket", skin: "dashboard",
            intro: "Assemble an executive quality dashboard. Place each component in the zone where it belongs (tap a component, then tap a zone).",
            zones: [
              { id: "top", title: "Top Bar — KPIs" },
              { id: "left", title: "Left Rail — Filters" },
              { id: "main", title: "Main — Primary Chart" },
              { id: "side", title: "Side — Supporting Chart" }
            ],
            tokens: [
              { id: "d1", label: "Scrap-Rate KPI Card", zone: "top" },
              { id: "d2", label: "First-Pass Yield KPI Card", zone: "top" },
              { id: "d3", label: "Line slicer", zone: "left" },
              { id: "d4", label: "Date timeline", zone: "left" },
              { id: "d5", label: "Monthly scrap trend (line)", zone: "main" },
              { id: "d6", label: "Top defect codes (bar)", zone: "side" }
            ]
          }
        }
      ]
    },

    /* ========================= WORLD 10 ========================= */
    {
      id: "w10", name: "Summit Trial", emoji: "🏔️", world: 10,
      subtitle: "Mastery review and the final exam — prove you can apply it all.",
      nodes: [
        {
          id: "w10l1", type: "lesson", title: "Dynamic Arrays & Spill", minutes: 45,
          concept: [
            "Modern Excel functions return many results from one formula — they 'spill' into neighboring cells. FILTER(array, include) returns matching rows; SORT and SORTBY order them; UNIQUE removes duplicates; SEQUENCE builds a list of numbers.",
            "A spilled range is referenced with a # suffix: if =UNIQUE(A2:A100) lives in D2, then D2# means the whole spilled list. If a cell in the spill path isn't empty, you get #SPILL!."
          ],
          example: { kind: "formula", code: "=SORT(UNIQUE(FILTER(Parts[Name], Parts[Line]=7)))", caption: "Filter Line-7 parts, drop duplicates, and sort — one formula, many results." },
          why: "Dynamic arrays replace many copy-down formulas and helper columns with a single, self-resizing formula — cleaner and far easier to maintain.",
          pitfall: "Leaving stray data in a spill's path (causing #SPILL!), or forgetting the # when referencing a spilled range elsewhere.",
          apply: "Build a live 'unique active part numbers for Line 7' list that resizes itself as the source data changes.",
          check: check(
            "What does the # in =D2# refer to?",
            ["A comment", "The entire spilled range starting at D2", "An error", "Absolute reference"], 1,
            "The # (spill operator) references the whole dynamic array that spilled from D2, however large it currently is.",
            "Use spill references (D2#) so dependent formulas and charts track a dynamic array's size automatically."
          )
        },
        {
          id: "w10l2", type: "lesson", title: "Advanced Formulas: LET & LAMBDA", minutes: 45,
          concept: [
            "LET(name, value, …, calculation) names intermediate results inside a formula, so you compute something once and reuse it — clearer and faster: =LET(rate, scrap/total, IF(rate>0.05, \"High\", \"OK\")).",
            "LAMBDA(parameters, calculation) defines your own reusable function. Name it in Name Manager (e.g., SCRAPRATE) and call it like any built-in function across the workbook."
          ],
          example: { kind: "formula", code: "=LET(r, Scrap/Total, IF(r>0.05, \"High\", \"OK\"))", caption: "Compute the rate once as r, then reuse it — readable and efficient." },
          why: "LET makes long formulas legible and avoids recomputing the same sub-expression; LAMBDA lets you package complex logic into a named function you reuse everywhere.",
          pitfall: "Over-nesting without LET, producing unreadable mega-formulas. Name the parts. With LAMBDA, test thoroughly before sharing — errors propagate to every use.",
          apply: "Define SCRAPRATE = LAMBDA(good, total, 1-good/total) once, then call =SCRAPRATE(B2,C2) on any sheet.",
          check: check(
            "What does LET do in a formula?",
            ["Locks a cell", "Names intermediate values for reuse and clarity", "Creates a chart", "Imports data"], 1,
            "LET assigns names to values/expressions inside a formula so you compute them once and reference them by name — clearer and often faster.",
            "Reach for LET whenever a formula repeats the same sub-expression or grows hard to read."
          )
        },
        {
          id: "w10l3", type: "lesson", title: "What-If Analysis & Automation Awareness", minutes: 40,
          concept: [
            "What-if tools: Goal Seek finds the input that produces a target output (Data ▸ What-If ▸ Goal Seek: set cell, to value, by changing cell). Scenario Manager stores input sets to compare outcomes; Data Tables show how results change across input ranges.",
            "Automation awareness: macros/VBA record and replay actions; Office Scripts do the same for Excel on the web with TypeScript; Power Automate triggers flows across apps. Automate only stable, repetitive tasks — the payoff must beat the upkeep."
          ],
          example: { kind: "formula", code: "Goal Seek: set Margin cell to 15% by changing Price cell", caption: "Goal Seek back-solves the price needed to hit a 15% margin." },
          why: "What-if analysis answers 'what input hits my target,' essential for pricing, capacity, and break-even. Knowing the automation options tells you when to stop doing things by hand.",
          pitfall: "Automating an unstable, rarely-run task — the script breaks and costs more than it saved. Also: Goal Seek changes the actual input cell, so note the original value first.",
          apply: "Use Goal Seek to find the throughput needed to hit a monthly output target; use Office Scripts to standardize a recurring report layout.",
          check: check(
            "Goal Seek is best for which task?",
            ["Cleaning imported data", "Finding the input value that yields a target result", "Building a chart", "Removing duplicates"], 1,
            "Goal Seek back-solves: you specify the target output and the cell to change, and it finds the input that hits the target.",
            "For 'what value do I need to reach X,' Goal Seek is the fastest path."
          )
        },
        {
          id: "w10exam", type: "exam", title: "🏔️ The Summit Exam — 100 Questions"
        }
      ]
    }
  ]; /* end worlds */

  /* =============================================================
     PUBLIC API — everything the app reads about the curriculum
     ============================================================= */
  var byId = {};
  worlds.forEach(function (w) { byId[w.id] = w; });

  function allNodes() {
    var out = [];
    worlds.forEach(function (w) {
      w.nodes.forEach(function (n) { out.push({ world: w, node: n }); });
    });
    return out;
  }
  function totalMinutes() {
    var m = 0;
    worlds.forEach(function (w) { w.nodes.forEach(function (n) { m += (n.minutes || 0); }); });
    return m;
  }
  function worldMinutes(worldId) {
    var w = byId[worldId]; if (!w) return 0;
    return w.nodes.reduce(function (s, n) { return s + (n.minutes || 0); }, 0);
  }
  function findNode(nodeId) {
    for (var i = 0; i < worlds.length; i++) {
      var w = worlds[i];
      for (var j = 0; j < w.nodes.length; j++) {
        if (w.nodes[j].id === nodeId) return { world: w, node: w.nodes[j], index: j };
      }
    }
    return null;
  }

  EL.Course = {
    worlds: worlds,
    getWorld: function (id) { return byId[id] || null; },
    findNode: findNode,
    allNodes: allNodes,
    totalMinutes: totalMinutes,
    worldMinutes: worldMinutes,
    countNodes: function () { return allNodes().length; }
  };
})();
