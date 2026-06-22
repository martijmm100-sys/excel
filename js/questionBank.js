/* =============================================================
   EXCEL LADDER — questionBank.js
   A 250-question bank covering Microsoft 365 Excel end to end.
   The Summit Exam randomly draws 100 unique questions from this
   bank; 90/100 wins. Because the draw is random, every run differs.

   Each question:
     { id, category, difficulty: "easy"|"medium"|"hard",
       q, choices:[4 strings], answer: index 0-3, explain, apply }

   Categories (also used for the exam's weak-area report):
     Basics, Formatting, Formulas, Functions, Tables, Lookups,
     DynamicArrays, TextDates, Conditional, Charts, Pivot,
     PowerQuery, DataModel, Dashboards, WhatIf, Collab,
     Automation, Advanced, Analysis

   ---- HOW TO ADD MORE QUESTIONS --------------------------------
   Call q(category, difficulty, question, [choices], answerIndex,
          explanation, applicationNote). IDs auto-increment (Q001…).
   Keep four choices and a single correct index. The exam, practice
   drills, and category filters pick these up automatically — no
   other code changes needed. Add as many as you like beyond 250.
   ============================================================= */
(function () {
  "use strict";
  var EL = (window.EL = window.EL || {});

  var bank = [];
  var n = 0;
  function q(category, difficulty, text, choices, answer, explain, apply) {
    n += 1;
    var id = "Q" + (n < 10 ? "00" + n : n < 100 ? "0" + n : "" + n);
    bank.push({ id: id, category: category, difficulty: difficulty, q: text,
                choices: choices, answer: answer, explain: explain, apply: apply });
  }

  /* ===================== BASICS (12) ===================== */
  q("Basics","easy","What is a single Excel file called?",["A sheet","A workbook","A cell","A range"],1,"An Excel file is a workbook; it contains one or more worksheets.","Each workbook can hold a Data tab, a Calc tab, and a Dashboard tab together.");
  q("Basics","easy","The intersection of column C and row 5 has what address?",["5C","C5","CC5","C-5"],1,"Column letter first, then row number: C5.","Reading addresses lets you trace any report value to its source cell.");
  q("Basics","easy","Which keyboard shortcut saves the workbook?",["Ctrl+P","Ctrl+S","Ctrl+Z","Ctrl+A"],1,"Ctrl+S (Cmd+S on Mac) saves.","Save often; pair with version history when coauthoring.");
  q("Basics","easy","The command strip with Home, Insert, Data tabs is the…",["Status bar","Ribbon","Formula bar","Name box"],1,"That tabbed command strip is the ribbon.","Knowing which tab holds a command speeds up navigation enormously.");
  q("Basics","easy","Where can you see the true contents (e.g., a formula) of a selected cell?",["Title bar","Formula bar","Status bar","Sheet tab"],1,"The formula bar shows the underlying value or formula.","Always audit inherited workbooks by reading the formula bar.");
  q("Basics","medium","Which file format preserves formulas, formatting, and multiple sheets?",[".csv",".txt",".xlsx",".prn"],2,".xlsx is the modern format that keeps everything.","Keep models as .xlsx; export .csv only for systems needing raw values.");
  q("Basics","medium","Saving a formula-rich workbook as .csv will…",["Keep formulas","Keep only the last values","Add a chart","Lock the file"],1,"CSV stores plain values only; formulas, formats, and extra sheets are lost.","Never archive a working model as CSV — you lose the logic.");
  q("Basics","easy","The small box showing the active cell's address (e.g., 'B7') is the…",["Name box","Formula bar","Ribbon","Quick Access bar"],0,"The Name box (left of the formula bar) shows/sets the active cell or named range.","Type a range name in the Name box to jump straight to it.");
  q("Basics","medium","Worksheet tabs at the bottom of a workbook let you…",["Change fonts","Organize multiple sheets","Insert charts","Protect cells"],1,"Tabs separate related sheets; right-click to rename, color, move, or copy.","Separate raw data, calculations, and the dashboard onto their own tabs.");
  q("Basics","easy","Numbers and dates align to which side of a cell by default?",["Left","Right","Center","Top"],1,"Numbers/dates align right; text aligns left by default.","Left-aligned 'numbers' usually mean values stored as text.");
  q("Basics","medium","To keep header rows visible while scrolling a long list, use…",["Merge Cells","Freeze Panes","Wrap Text","Hide Rows"],1,"View ▸ Freeze Panes keeps chosen rows/columns visible.","Freeze the header row of a 10,000-row log so labels stay on screen.");
  q("Basics","hard","Pressing Ctrl+Arrow key in a data region jumps to…",["The next sheet","The edge of the data block","Cell A1","The ribbon"],1,"Ctrl+Arrow jumps to the last non-empty cell in that direction.","Ctrl+Shift+Arrow selects to the edge — fast for selecting whole columns of data.");

  /* ===================== FORMATTING (12) ===================== */
  q("Formatting","easy","Changing a cell's number format (e.g., to Currency) changes…",["The stored value","Only how it is displayed","The formula","The sheet name"],1,"Formatting changes display only; the underlying value is unchanged.","Store true unit costs; let Currency format add the symbol.");
  q("Formatting","easy","To display 0.075 as 7.5%, apply which format?",["Currency","Percentage","Scientific","Text"],1,"Percentage format shows 0.075 as 7.5% without changing the value.","Store rates as decimals and format as % so they stay calculable.");
  q("Formatting","medium","To keep the leading zero in a part number like 0087, format the cell as…",["Number","Text","General","Accounting"],1,"Text preserves leading zeros; Number would store 87.","Part IDs and ZIP codes should be Text to protect leading zeros.");
  q("Formatting","medium","A cell shows 5 but the formula bar shows 4.6. You reduced decimals shown. The value is…",["5","4.6","Rounded to 5","0"],1,"Reducing decimals changes display only; the value remains 4.6.","Use ROUND to change the actual value when downstream math must match the display.");
  q("Formatting","easy","The fill handle is located at the…",["Top-left of a cell","Bottom-right corner of a selection","Center of the ribbon","Formula bar"],1,"It's the small square at a selection's bottom-right; drag it to fill.","Double-click it to copy a formula down the length of the adjacent column.");
  q("Formatting","medium","To create the sequence 10, 20, 30 with the fill handle, you must first enter…",["Just 10","10 and 20","10 and 10","=10*x"],1,"Provide two values (10 and 20) so Excel detects the +10 step.","A single value just copies; two values define the pattern.");
  q("Formatting","easy","Which tab holds font, fill color, and alignment commands?",["Data","Home","Review","View"],1,"Everyday formatting lives on the Home tab.","Cell styles on Home keep a report visually consistent.");
  q("Formatting","medium","To center a title across several columns WITHOUT breaking sorting/filtering, use…",["Merge & Center","Center Across Selection","Wrap Text","Indent"],1,"Center Across Selection looks merged but doesn't break table tools.","Avoid merged cells in data areas; they break sort, filter, and pivots.");
  q("Formatting","easy","Wrap Text does what to a long entry in a narrow column?",["Deletes extra text","Shows it on multiple lines within the cell","Converts it to a number","Hides the cell"],1,"Wrap Text displays the content on multiple lines inside the cell.","Wrap long defect descriptions so the column stays readable.");
  q("Formatting","medium","The Format Painter (paintbrush) does what?",["Copies values","Copies formatting to other cells","Creates a chart","Locks cells"],1,"It copies a cell's formatting; double-click to apply to many areas.","Standardize a report's look quickly by painting one styled cell onto others.");
  q("Formatting","hard","Custom number format 0\"%\" vs the Percentage format differ because…",["They are identical","Percentage multiplies the display by 100; a custom code appending % does not","Custom formats can't show %","Percentage stores text"],1,"Percentage format multiplies the displayed value by 100; appending a literal % via custom format does not.","Know the difference so 0.05 doesn't display as 0% when you intended 5%.");
  q("Formatting","medium","Accounting vs Currency format: a key difference is…",["Accounting can't show decimals","Accounting aligns currency symbols and zeros as dashes","Currency is text","They never differ"],1,"Accounting format aligns symbols/decimals in a column and shows zero as a dash.","Use Accounting for tidy financial columns where symbols should line up.");

  /* ===================== FORMULAS (18) ===================== */
  q("Formulas","easy","Every Excel formula must begin with which character?",["+","=","@","#"],1,"The leading = tells Excel to compute rather than store text.","Without =, '=A1+A2' is just text and won't calculate.");
  q("Formulas","easy","Which operator raises a number to a power?",["*","^","%","/"],1,"The caret ^ is exponentiation, e.g., =2^3 equals 8.","Use ^ for area/volume or compounding calculations.");
  q("Formulas","easy","=A2*B2 is better than =120*0.12 because it…",["Is shorter","Updates when A2 or B2 change","Uses less memory","Avoids the = sign"],1,"Cell references keep results live as inputs change.","Reference inputs; never bury constants inside formulas.");
  q("Formulas","medium","What does =10+6/2 evaluate to?",["8","13","11","16"],1,"Division before addition: 6/2=3, then 10+3=13.","Check operator precedence before blaming the data for a wrong total.");
  q("Formulas","medium","What does =(10+6)/2 evaluate to?",["8","13","11","16"],0,"Parentheses first: 10+6=16, then 16/2=8.","Use parentheses to force the order you intend.");
  q("Formulas","medium","What does =2+3*4 evaluate to?",["20","14","24","9"],1,"Multiplication first: 3*4=12, then 2+12=14.","A missing parenthesis is a top cause of silently wrong numbers.");
  q("Formulas","easy","Which reference is fully absolute (never moves when copied)?",["A1","$A1","A$1","$A$1"],3,"$A$1 locks both column and row.","Anchor a single shared input like a tax-rate cell with $A$1.");
  q("Formulas","medium","$A1 when copied across columns will…",["Keep column A, change the row label only when copied down","Lock the column A, leave the row relative","Lock the row 1","Move freely"],1,"$A1 locks the column; the row stays relative.","Use column-locked refs to point every row at the same key column.");
  q("Formulas","medium","Copying =B2*$F$1 from row 2 to row 5 yields…",["=B5*$F$4","=B5*$F$1","=B2*$F$1","=B5*F1"],1,"B2 is relative (→B5); $F$1 is absolute (stays).","Lock shared inputs so they don't drift as you fill a column.");
  q("Formulas","medium","Which key cycles a reference A1 → $A$1 → A$1 → $A1 while editing?",["F2","F4","F9","F12"],1,"F4 toggles the absolute/mixed/relative variants.","F4 is the fastest way to add or change dollar signs.");
  q("Formulas","easy","=10/0 produces which error?",["#N/A","#DIV/0!","#VALUE!","#REF!"],1,"Dividing by zero throws #DIV/0!.","Guard divisions with IFERROR when the denominator can be zero/blank.");
  q("Formulas","easy","A misspelled function name like =SUMM(A1:A9) returns…",["#VALUE!","#NAME?","#REF!","#NUM!"],1,"#NAME? means Excel doesn't recognize the name.","Check spelling and that the function exists in your version.");
  q("Formulas","medium","Deleting a column that a formula referenced causes…",["#N/A","#REF!","#VALUE!","#NAME?"],1,"#REF! means a reference is no longer valid.","Avoid by referencing Table columns by name, which adapt to structure changes.");
  q("Formulas","medium","=\"abc\"+5 returns which error?",["#VALUE!","#N/A","#SPILL!","#NULL!"],0,"Math on text yields #VALUE! (wrong data type).","If 'numbers' cause #VALUE!, they may be stored as text — convert them.");
  q("Formulas","medium","Which formula safely returns 0 instead of a divide error?",["=A2/B2","=IF(A2/B2)","=IFERROR(A2/B2,0)","=ERROR(A2/B2,0)"],2,"IFERROR(value, fallback) catches the error and returns the fallback.","Use blank \"\" instead of 0 when a clean dashboard look matters.");
  q("Formulas","hard","In Excel, =-2^2 evaluates to…",["-4","4","2","-2"],1,"Unary negation binds before exponentiation in Excel, so (-2)^2 = 4 (a known difference from standard math notation).","Wrap as =-(2^2) if you actually want -4; this trips up many users.");
  q("Formulas","hard","The range operator that means 'through' (e.g., A1:A10) is the…",["Comma","Colon","Semicolon","Space"],1,"The colon defines a contiguous range; a space is the intersection operator.","A1:A10 is a range; A1,A10 (comma) is a union of two cells.");
  q("Formulas","hard","=SUM(A1:A5 A3:A8) using a space returns…",["A union of both ranges","The intersection (A3:A5)","An error always","Zero"],1,"A space is the intersection operator; the overlap is A3:A5.","Intersection is rarely used intentionally; an accidental space can change results.");

  /* ===================== FUNCTIONS (22) ===================== */
  q("Functions","easy","Which function totals a range of numbers?",["AVERAGE","SUM","COUNT","MAX"],1,"SUM adds the numbers in a range.","=SUM(tbl[Scrap]) totals a table column and auto-expands.");
  q("Functions","easy","Which function returns the arithmetic mean?",["SUM","MEDIAN","AVERAGE","MODE"],2,"AVERAGE returns the mean of the numbers.","AVERAGE ignores text and blank cells in the range.");
  q("Functions","easy","COUNT counts cells that contain…",["Any value","Only numbers","Only text","Only blanks"],1,"COUNT counts numeric cells only.","Use COUNT for 'how many numeric readings,' not for text IDs.");
  q("Functions","easy","COUNTA counts cells that are…",["Numeric only","Not empty (any type)","Text only","Errors only"],1,"COUNTA counts all non-empty cells, including text.","Use COUNTA to count filled rows of text part numbers.");
  q("Functions","easy","Which returns the largest value in a range?",["MIN","MAX","LARGE only","BIG"],1,"MAX returns the maximum; MIN returns the minimum.","MAX/MIN flag the worst and best readings on a log.");
  q("Functions","medium","=ROUND(3.14159, 2) returns…",["3.14","3.1","3.142","3"],0,"ROUND(number, 2) keeps two decimals → 3.14.","ROUND changes the real value, unlike reducing displayed decimals.");
  q("Functions","medium","=ROUND(248, -1) returns…",["248","250","240","200"],1,"A negative digit count rounds to tens → 250.","Round to tens/hundreds for tidy reporting figures.");
  q("Functions","easy","=IF(B2>=40,\"Pass\",\"Fail\") returns \"Pass\" when…",["B2<40","B2>=40","B2 is text","B2 is blank"],1,"The test B2>=40 must be true for the first result.","IF builds pass/fail and status columns from raw values.");
  q("Functions","medium","AND(x,y) is TRUE when…",["Either is true","Both are true","Neither is true","Only x is true"],1,"AND requires every argument to be true.","Use AND for 'all conditions must hold' ship/hold gates.");
  q("Functions","medium","OR(x,y) is TRUE when…",["Both must be true","At least one is true","Neither is true","Only the last is true"],1,"OR is true if any argument is true.","Use OR to trigger on any of several alarm conditions.");
  q("Functions","medium","NOT(TRUE) returns…",["TRUE","FALSE","1","Error"],1,"NOT reverses a logical value; NOT(TRUE)=FALSE.","Use NOT to invert a condition, e.g., NOT(ISBLANK(A2)).");
  q("Functions","medium","IFS is preferable to nested IFs when…",["There is one condition","There are several mutually exclusive conditions","You need a chart","Data is text"],1,"IFS handles multiple conditions in order without deep nesting.","=IFS(score>=90,\"A\",score>=80,\"B\",TRUE,\"C\") is cleaner than nested IFs.");
  q("Functions","medium","=SUMIF(A2:A100,\"Line 7\",B2:B100) does what?",["Counts Line 7 rows","Sums B where A equals 'Line 7'","Averages B","Sorts the data"],1,"SUMIF(range, criteria, sum_range) totals matching rows.","Total scrap for one line without filtering the whole sheet.");
  q("Functions","medium","SUMIFS differs from SUMIF because it…",["Only sums one column","Supports multiple criteria","Cannot sum","Is older"],1,"SUMIFS allows many criteria pairs; note its sum_range comes first.","Sum scrap where Line=7 AND Shift=A with one SUMIFS.");
  q("Functions","hard","In SUMIFS, the sum_range is positioned…",["Last","First","Second","It has none"],1,"SUMIFS(sum_range, criteria_range1, criteria1, …) — sum_range is first (opposite of SUMIF).","Mixing up SUMIF vs SUMIFS argument order is a common bug.");
  q("Functions","medium","=COUNTIF(C2:C100,\">100\") returns…",["The sum over 100","The count of cells greater than 100","The max","An error"],1,"COUNTIF counts cells meeting the criteria.","Count how many readings exceed a spec limit.");
  q("Functions","medium","=COUNTIFS(A:A,\"7\",B:B,\"A\") counts rows where…",["A=7 OR B=A","A=7 AND B=A","A=7 only","B=A only"],1,"COUNTIFS applies all criteria with AND logic.","Count Line-7 + Shift-A records in one formula.");
  q("Functions","medium","=AVERAGEIF(A2:A50,\"7\",B2:B50) returns…",["Count of Line 7","Average of B where A is 7","Sum of B","Max of B"],1,"AVERAGEIF averages the sum_range rows matching the criteria.","Average cycle time for just Line 7.");
  q("Functions","medium","Criteria like \">=\"&E1 in SUMIFS/COUNTIFS is used to…",["Concatenate text only","Build a comparison using a cell value","Create a chart","Round numbers"],1,"Joining an operator string with a cell lets criteria reference a cell, e.g., \">=\"&E1.","Make thresholds dynamic by pointing criteria at an input cell.");
  q("Functions","hard","=ROUNDUP(2.1,0) and =ROUNDDOWN(2.9,0) return…",["3 and 2","2 and 3","2 and 2","3 and 3"],0,"ROUNDUP always rounds away from zero (2.1→3); ROUNDDOWN toward zero (2.9→2).","Use ROUNDUP for safety stock / container counts that can't be fractional.");
  q("Functions","hard","Which counts non-blank cells but is itself a single function (not COUNT)?",["COUNTBLANK","COUNTA","COUNTIF only","DCOUNT"],1,"COUNTA counts non-empty cells; COUNTBLANK counts empty ones.","Pair COUNTA and COUNTBLANK to audit completeness of a log.");
  q("Functions","medium","=AVERAGE(A1:A3) where A1=10, A2=blank, A3=20 returns…",["10","15","30","6.67"],1,"AVERAGE ignores the blank, averaging 10 and 20 → 15.","Blanks are skipped, but zeros are included — know the difference.");

  /* ===================== TABLES (12) ===================== */
  q("Tables","easy","Which shortcut converts a range into an Excel Table?",["Ctrl+T","Ctrl+L only","Ctrl+P","Ctrl+B"],0,"Ctrl+T (or Ctrl+L) creates a Table.","Base pivots and charts on a Table so they grow automatically.");
  q("Tables","easy","A key benefit of an Excel Table is that it…",["Prevents editing","Auto-expands as rows are added","Deletes duplicates automatically","Hides formulas"],1,"Tables grow to include adjacent new rows automatically.","New shifts logged below a Table flow into the monthly pivot.");
  q("Tables","medium","A structured reference to a column is written as…",["TableName.Column","TableName[Column]","Column!Table","{Column}"],1,"Syntax is TableName[ColumnName], e.g., tblDefects[Scrap].","Named columns make formulas readable and structure-proof.");
  q("Tables","medium","Filtering a Table to one value does what to non-matching rows?",["Deletes them","Hides them temporarily","Moves them","Sums them"],1,"Filtering hides rows; clearing the filter restores them.","Filter to investigate a spike, then clear — data is untouched.");
  q("Tables","medium","To sort by Line and then by Date within each line, use…",["Sort one column only","A multi-level sort on the whole table","Cut and paste","Random sort"],1,"A multi-level sort keeps records intact while ordering by multiple keys.","Always sort the entire table so values stay with their record.");
  q("Tables","easy","Which Table feature adds a SUM/COUNT row at the bottom?",["Header Row","Total Row","Banded Rows","Filter Button"],1,"Enable the Total Row from Table Design to add aggregations.","The Total Row updates with filters — handy for quick subtotals.");
  q("Tables","medium","Which practice most reliably breaks sorting and pivots?",["Using a Table","Merged cells inside the data","One header row","Consistent codes"],1,"Merged cells in the data area break core table tools.","Use Center Across Selection instead of merging in data ranges.");
  q("Tables","medium","'Tidy data' means…",["One value per row","One record per row, one header row","Merged headers","Totals inside the data"],1,"One record per row with a single header row and no merges.","Tidy data is the prerequisite for FILTER, lookups, and pivots.");
  q("Tables","easy","Ctrl+Shift+L in Excel toggles…",["Bold","Filters (AutoFilter)","Save","Freeze panes"],1,"Ctrl+Shift+L turns filter dropdowns on/off.","Quickly enable filters on any range, not just Tables.");
  q("Tables","hard","A self-referencing Table formula =[@Qty]*[@Price] uses…",["Absolute refs","The @ (this-row) operator","A macro","A pivot"],1,"[@Column] refers to the current row's value in that column.","Row formulas in Tables auto-fill down — write once, applies to all rows.");
  q("Tables","medium","Renaming a Table (e.g., to tblDefects) is done in…",["Formula bar","Table Design ▸ Table Name","File menu","Page Layout"],1,"Set the name on the Table Design tab (Name box also works).","Meaningful Table names make structured formulas self-documenting.");
  q("Tables","hard","Removing duplicates from a Table is found under…",["Insert tab","Table Design ▸ Remove Duplicates (or Data tab)","Review tab","View tab"],1,"Remove Duplicates lives on Table Design and the Data tab.","De-dupe a parts list before using it as a lookup source.");

  /* ===================== LOOKUPS (20) ===================== */
  q("Lookups","easy","XLOOKUP's first three arguments, in order, are…",["return, lookup, value","lookup_value, lookup_array, return_array","table, col, row","value, range, index"],1,"Lookup value, where to look, what to return.","=XLOOKUP(A2, Parts[No], Parts[Price]) pulls a price by part number.");
  q("Lookups","easy","By default, XLOOKUP performs which match?",["Approximate","Exact","Wildcard","Reverse"],1,"XLOOKUP defaults to exact match — safer than legacy VLOOKUP.","Exact-by-default avoids the silent wrong-value trap.");
  q("Lookups","medium","Which XLOOKUP argument supplies a value when nothing is found?",["match_mode","if_not_found","search_mode","return_array"],1,"The 4th argument, if_not_found, replaces #N/A.","Set it to \"Not found\" or \"\" to keep dashboards clean.");
  q("Lookups","medium","VLOOKUP searches which column of its table_array?",["The rightmost","The leftmost","Any column","The middle"],1,"VLOOKUP looks in the leftmost column and returns to the right.","This left-column limit is a key reason to prefer XLOOKUP.");
  q("Lookups","easy","In =VLOOKUP(A2,Parts,3,FALSE), FALSE requests…",["Approximate match","Exact match","Reverse search","Case match"],1,"FALSE/0 forces an exact match.","On inherited VLOOKUPs, a missing FALSE is the first bug to check.");
  q("Lookups","medium","VLOOKUP's third argument (col_index_num) is…",["A cell address","The column position to return, counted from the left","A criteria","A boolean"],1,"It is the column number within the table_array, counting the lookup column as 1.","Inserting a column shifts positions — XLOOKUP/INDEX-MATCH avoid this fragility.");
  q("Lookups","medium","INDEX(range, position) returns…",["The position of a value","The value at that position","The sum","TRUE/FALSE"],1,"INDEX returns the value located at the given position.","Pair with MATCH to locate the position first.");
  q("Lookups","medium","MATCH(value, range, 0) returns…",["The value","Its position in the range (exact)","The average","An error always"],1,"The 0 means exact match; MATCH returns the position.","MATCH = 'which row'; INDEX = 'value in that row.'");
  q("Lookups","medium","=INDEX(Parts[Price], MATCH(A2, Parts[No], 0)) does what?",["Sums prices","Returns the price for part A2","Sorts the table","Counts parts"],1,"MATCH finds A2's row; INDEX returns the Price there.","INDEX/MATCH looks both directions, unlike VLOOKUP.");
  q("Lookups","medium","Which lookups can return a value to the LEFT of the key column?",["VLOOKUP only","XLOOKUP or INDEX/MATCH","HLOOKUP only","None"],1,"XLOOKUP and INDEX/MATCH look in any direction.","Use them when the value you need sits left of the matching key.");
  q("Lookups","easy","A lookup returns #N/A. It means…",["Divide by zero","No match was found","A cell was deleted","Wrong format"],1,"#N/A = 'not available'; the value wasn't found.","On reconciliations, #N/A usefully flags items missing from one list.");
  q("Lookups","hard","To wrap a lookup so a miss shows blank, you can use…",["=IFERROR(XLOOKUP(...),\"\")","=ERROR(...)","=NA(...)","=BLANK(...)"],0,"IFERROR (or XLOOKUP's if_not_found) converts a miss to \"\".","Prefer XLOOKUP's built-in if_not_found; reserve IFERROR for other errors.");
  q("Lookups","medium","HLOOKUP differs from VLOOKUP in that it searches…",["Down a column","Across a row","Diagonally","Both"],1,"HLOOKUP looks along a top row instead of a left column.","Rare today; XLOOKUP handles both orientations.");
  q("Lookups","hard","XMATCH improves on MATCH by…",["Being slower","Defaulting to exact match and supporting reverse search","Only working on text","Requiring sorting"],1,"XMATCH defaults to exact match and can search last-to-first.","Use XMATCH to find the most recent occurrence by searching in reverse.");
  q("Lookups","hard","CHOOSE(2,\"A\",\"B\",\"C\") returns…",["A","B","C","2"],1,"CHOOSE returns the item at the given index — the 2nd is \"B\".","CHOOSE can reorder columns or build small decision tables.");
  q("Lookups","hard","A reason INDEX/MATCH survives inserted columns better than VLOOKUP is…",["It uses a fixed number","It references ranges, not a positional column index","It is older","It needs sorting"],1,"VLOOKUP's hard-coded col_index breaks when columns shift; INDEX/MATCH references actual ranges.","For long-lived models, INDEX/MATCH or XLOOKUP resist structural edits.");
  q("Lookups","medium","XLOOKUP can return an entire row or column (an array) at once. True or false?",["True","False","Only with arrays add-in","Only in VBA"],0,"XLOOKUP can return a multi-cell return_array (e.g., a whole record), which spills.","Return several fields for a matched key in one formula.");
  q("Lookups","hard","Approximate-match VLOOKUP requires the lookup column to be…",["Unsorted","Sorted ascending","Text only","Empty"],1,"Approximate match assumes the first column is sorted ascending; otherwise results are wrong.","This is why approximate match is dangerous on unsorted data — use exact.");
  q("Lookups","medium","To look up a price by BOTH part and plant, a clean modern approach is…",["Two VLOOKUPs added","XLOOKUP with a concatenated key or FILTER","HLOOKUP","Goal Seek"],1,"Match on a combined key (part&plant) via XLOOKUP, or use FILTER on two conditions.","Composite-key lookups handle multi-dimension reference tables.");
  q("Lookups","hard","XLOOKUP's search_mode of -1 means…",["Search first-to-last","Search last-to-first","Binary ascending","Binary descending"],1,"search_mode -1 searches from the last item to the first.","Use -1 to grab the latest record when keys repeat over time.");

  /* ===================== DYNAMIC ARRAYS (14) ===================== */
  q("DynamicArrays","easy","A formula that returns many results into neighboring cells is said to…",["Merge","Spill","Wrap","Freeze"],1,"Dynamic arrays 'spill' results into adjacent cells.","One FILTER can replace dozens of copy-down formulas.");
  q("DynamicArrays","medium","FILTER(array, include) returns…",["A single value","The rows where the include test is TRUE","A chart","The average"],1,"FILTER keeps rows where the condition is TRUE.","=FILTER(tbl, tbl[Line]=7) lists only Line-7 records, live.");
  q("DynamicArrays","easy","UNIQUE(range) does what?",["Sorts values","Returns the distinct values","Counts values","Sums values"],1,"UNIQUE returns each value once.","Build a live list of distinct part numbers that resizes itself.");
  q("DynamicArrays","easy","SORT(range) returns…",["The sum","The range ordered","Unique values","A filter"],1,"SORT orders the values (ascending by default).","Sort a filtered list newest-first for a tidy report.");
  q("DynamicArrays","medium","To reference a spilled range that starts in D2, you write…",["D2*","D2#","D2!","#D2"],1,"The # (spill operator) means the whole spilled range from D2.","Use D2# so dependent charts/formulas track the array's changing size.");
  q("DynamicArrays","medium","SEQUENCE(5) returns…",["The number 5","1,2,3,4,5 spilled","Five blanks","A random number"],1,"SEQUENCE builds a list of sequential numbers.","Generate row indexes or period numbers without typing them.");
  q("DynamicArrays","medium","A #SPILL! error means…",["A typo","The spill range is blocked by other content","Divide by zero","Wrong file type"],1,"Something occupies the cells the array needs; clear them.","Keep the area below/right of a dynamic formula empty.");
  q("DynamicArrays","medium","SORTBY(array, by_array) is used to…",["Sort by a different column/array","Filter rows","Count uniques","Round numbers"],0,"SORTBY orders one array using the values of another.","Sort parts by scrap quantity even if scrap isn't the first column.");
  q("DynamicArrays","hard","TAKE(array, 3) returns…",["The last 3 rows","The first 3 rows","Every 3rd row","3 random rows"],1,"TAKE(array, rows) returns the first N rows (negative N takes from the end).","Show a 'Top 5' by sorting then TAKE(...,5).");
  q("DynamicArrays","hard","VSTACK(a, b) does what?",["Joins arrays side by side","Stacks arrays vertically (more rows)","Sorts them","Removes duplicates"],1,"VSTACK stacks vertically; HSTACK joins horizontally.","Combine monthly spill ranges into one tall list with VSTACK.");
  q("DynamicArrays","hard","TEXTSPLIT(\"7-A\",\"-\") returns…",["7A","7 and A in separate cells","-","An error"],1,"TEXTSPLIT divides text by a delimiter into spilled cells.","Split a combined 'Line-Shift' field into two columns with a formula.");
  q("DynamicArrays","medium","FILTER's third argument (if_empty) is used to…",["Sort results","Show a message when no rows match","Count rows","Format cells"],1,"if_empty returns a value (e.g., \"None\") when nothing matches.","Avoid #CALC! by supplying \"None\" when a filter finds no rows.");
  q("DynamicArrays","hard","RANDARRAY(3,2) returns…",["One random number","A 3-row by 2-column array of random numbers","Three text values","An error"],1,"RANDARRAY builds an array of random numbers of the given size.","Generate sample datasets for testing a model.");
  q("DynamicArrays","hard","Combining =SORT(UNIQUE(FILTER(...))) is powerful because it…",["Needs helper columns","Chains live, self-resizing transformations in one cell","Only works in VBA","Requires sorting first"],1,"Each function feeds the next, producing a single self-updating result.","Build a 'unique active parts for Line 7, sorted' list in one formula.");

  /* ===================== TEXT & DATES (16) ===================== */
  q("TextDates","easy","LEFT(\"WG-44\",2) returns…",["WG","44","W","G-"],0,"LEFT takes characters from the start; 2 → 'WG'.","Extract a prefix code from a combined ID.");
  q("TextDates","easy","RIGHT(\"WG-44\",2) returns…",["WG","44","-4","4"],1,"RIGHT takes characters from the end; 2 → '44'.","Pull a trailing sequence number from a part ID.");
  q("TextDates","medium","MID(\"ABC-123\",5,3) returns…",["ABC","123","C-1","-12"],1,"MID(text, start, length): start at position 5, take 3 → '123'.","Carve a middle segment out of a structured code.");
  q("TextDates","easy","LEN(\"Excel\") returns…",["4","5","6","1"],1,"LEN counts characters; 'Excel' has 5.","Validate that IDs are the expected length.");
  q("TextDates","easy","TRIM(\"  hi  \") returns…",["'  hi  '","'hi'","'hi '","' hi'"],1,"TRIM removes leading/trailing spaces (and extra internal spaces).","Clean imported text that arrives padded with spaces.");
  q("TextDates","medium","CLEAN(text) is used to remove…",["Spaces","Non-printable characters","Numbers","Duplicates"],1,"CLEAN strips non-printable control characters from imported text.","Fix data pasted from systems that include hidden characters.");
  q("TextDates","medium","TEXT(0.085,\"0.0%\") returns…",["8.5%","0.085","0.1","8%"],0,"TEXT formats a number as text using a format code → '8.5%'.","Build clean labels that combine numbers and units.");
  q("TextDates","medium","VALUE(\"1250\") does what?",["Keeps it as text","Converts text to the number 1250","Errors","Rounds it"],1,"VALUE converts a numeric string into a real number.","Repair 'numbers stored as text' so SUM works.");
  q("TextDates","medium","TEXTJOIN(\"-\",TRUE,\"7\",\"A\") returns…",["7A","7-A","-7A","7--A"],1,"TEXTJOIN(delimiter, ignore_empty, …) joins with the delimiter → '7-A'.","Rebuild a composite key from separate fields.");
  q("TextDates","easy","TODAY() returns…",["The current date","The current date and time","A random date","Always Jan 1"],0,"TODAY() returns today's date (no time); NOW() includes time.","Drive 'days until due' calculations from TODAY().");
  q("TextDates","medium","Because dates are serial numbers, =B2-A2 (two dates) returns…",["Text","The number of days between them","An error","A percentage"],1,"Subtracting dates yields the day count.","Compute lead time = ship date − order date.");
  q("TextDates","medium","YEAR(\"2026-06-22\") returns…",["2026","6","22","26"],0,"YEAR extracts the year component.","Group records by year for annual roll-ups.");
  q("TextDates","medium","EOMONTH(date,0) returns…",["The first day of the month","The last day of that month","Today","The year"],1,"EOMONTH(start, months): 0 → end of the current month.","Set invoice or reporting cutoffs to month-end automatically.");
  q("TextDates","hard","NETWORKDAYS(start,end) returns…",["Total calendar days","Working days excluding weekends","Hours","Months"],1,"NETWORKDAYS counts weekdays (and excludes listed holidays).","Compute working-day lead times for SLAs and schedules.");
  q("TextDates","hard","CONCAT vs CONCATENATE: CONCAT improves on it by…",["Adding delimiters automatically","Accepting whole ranges","Sorting text","Removing spaces"],1,"CONCAT (and TEXTJOIN) accept ranges; the legacy CONCATENATE took individual items.","Use TEXTJOIN for delimiters; CONCAT for simple range joins.");
  q("TextDates","hard","To split 'Smith, John' into two columns without formulas, use…",["Flash Fill or Text to Columns","Goal Seek","A pivot","Conditional formatting"],0,"Flash Fill (Ctrl+E) or Data ▸ Text to Columns splits text quickly.","Flash Fill learns your pattern from one example and fills the rest.");

  /* ===================== CONDITIONAL FORMATTING & VALIDATION (12) ===================== */
  q("Conditional","easy","Conditional formatting changes a cell's appearance based on…",["The sheet name","Its value or a formula","The file size","The print area"],1,"It styles cells by value or by a custom formula rule.","Make overdue dates turn red automatically.");
  q("Conditional","easy","Which conditional format shades cells along a gradient by value?",["Icon Set","Color Scale","Data Bar only","Top 10"],1,"Color Scales apply a gradient across the value range.","Spot hot/cold zones in a measurement grid at a glance.");
  q("Conditional","medium","To highlight an ENTIRE row when column D is overdue, the rule formula references…",["$D$2","$D2","D$2","D2"],1,"Lock the column only ($D2) so every cell in the row reads column D, row-relative.","Row highlighting always uses a column-locked, row-relative reference.");
  q("Conditional","medium","Data validation is primarily used to…",["Format numbers","Control what can be entered in a cell","Create charts","Sum ranges"],1,"It restricts entries (lists, ranges, dates) and can prompt/alert users.","A defect-code dropdown prevents typos that break grouping.");
  q("Conditional","easy","A dropdown list in a cell is created with…",["Conditional formatting","Data Validation ▸ List","A pivot","Flash Fill"],1,"Data Validation with the List option builds a dropdown.","Constrain entries to approved codes for clean data.");
  q("Conditional","medium","Icon Sets in conditional formatting are best for…",["Exact values","Quick status symbols (e.g., traffic lights)","Sorting","Joining text"],1,"Icon Sets show categorical status visually.","Show red/amber/green status on KPI rows.");
  q("Conditional","medium","To flag duplicate entries automatically, use conditional formatting's…",["Top/Bottom Rules","Highlight Cells ▸ Duplicate Values","Color Scales","Data Bars"],1,"Duplicate Values rule highlights repeats.","Catch double-entered records before they skew counts.");
  q("Conditional","hard","A validation rule allowing only dates on/after today uses Allow = Date with…",["between two fixed dates","greater than or equal to =TODAY()","text length","a list"],1,"Set 'Date' ▸ 'greater than or equal to' ▸ =TODAY().","Block back-dated entries on a containment-date field.");
  q("Conditional","medium","Conditional formatting rules are managed/ordered in…",["Page Setup","Manage Rules (Conditional Formatting menu)","Name Manager","Data Validation"],1,"Use Manage Rules to edit, reorder, and set 'Stop If True'.","Rule order matters when multiple rules target the same cells.");
  q("Conditional","hard","'Stop If True' in a rule list does what?",["Deletes the rule","Prevents lower-priority rules from applying when this one is true","Always applies all rules","Sorts the rules"],1,"It halts evaluation of subsequent rules for that cell when the rule is true.","Use it to layer rules without unwanted overlap.");
  q("Conditional","medium","An Input Message in data validation appears…",["After an error","When the cell is selected, to guide entry","Only when printing","Never"],1,"The Input Message shows on selection to instruct the user.","Tell users the expected format before they type.");
  q("Conditional","hard","Data validation can reference a dynamic spilled list for its dropdown using…",["A merged cell","A spill reference like =Codes#","A chart","A macro only"],1,"Point the List source at a spill range (e.g., =Codes#) so the dropdown updates automatically.","A dropdown that grows as your approved-code list grows — no maintenance.");

  /* ===================== CHARTS (14) ===================== */
  q("Charts","easy","Which chart best shows a trend over time?",["Pie","Line","Doughnut","Radar"],1,"Line charts show change over time clearly.","Plot monthly scrap rate as a line to reveal the trend.");
  q("Charts","easy","Which chart best compares values across categories?",["Line","Column/Bar","Scatter","Area"],1,"Column/bar charts compare categories.","Compare scrap quantity across production lines.");
  q("Charts","medium","Which chart shows the relationship between two numeric variables?",["Pie","Scatter","Bar","Doughnut"],1,"A scatter (XY) plot reveals correlation between two numbers.","Plot machine temperature vs defect count to spot a relationship.");
  q("Charts","medium","A combo chart is used to…",["Show one series","Overlay two series with different scales","Replace a pivot","Sort data"],1,"Combo charts plot two series, often with a secondary axis.","Show scrap quantity (columns) and scrap rate % (line) together.");
  q("Charts","easy","Pie charts are appropriate when showing…",["A trend","Parts of a single whole (few slices)","Two variables","A time series"],1,"Pies show composition of one whole; keep slices few.","For many categories, a bar chart reads better than a pie.");
  q("Charts","medium","Tiny in-cell charts that show a trend per row are called…",["Slicers","Sparklines","Icons","Data bars"],1,"Sparklines are miniature charts inside a single cell.","Put a sparkline beside each line's row to show its weekly trend.");
  q("Charts","medium","Truncating a chart's value axis (not starting at zero) can…",["Improve accuracy","Mislead by exaggerating small differences","Add data","Sort categories"],1,"A non-zero baseline can visually exaggerate differences.","Start value axes at zero unless there's a clear, labeled reason.");
  q("Charts","easy","To add data labels showing each point's value, use…",["Chart Elements ▸ Data Labels","A pivot","Goal Seek","Flash Fill"],0,"Chart Elements (the +) lets you toggle Data Labels.","Label key points so readers don't have to estimate from the axis.");
  q("Charts","medium","A chart built on an Excel Table will…",["Need manual range updates","Update automatically as the Table grows","Break on new rows","Convert to a pivot"],1,"Table-based charts expand with the data.","Base charts on Tables so new shifts appear without re-pointing ranges.");
  q("Charts","medium","Which chart suits showing distribution of a single variable (e.g., measurement spread)?",["Histogram","Pie","Line","Doughnut"],0,"A histogram shows frequency distribution across bins.","Visualize the spread of a measured dimension against spec limits.");
  q("Charts","hard","A secondary axis is needed when two series…",["Have the same units","Have very different scales/units","Are both text","Are identical"],1,"Different magnitudes/units warrant a secondary axis for readability.","Plot count vs percentage on one chart using a secondary axis.");
  q("Charts","hard","A stacked column chart is best for showing…",["A single value","How parts contribute to a total across categories","Correlation","A trend line only"],1,"Stacked columns show composition within each category's total.","Show defect-type contribution to total scrap per line.");
  q("Charts","medium","The chart title should ideally…",["Be omitted","State the takeaway, not just the metric name","Be the file name","List all data"],1,"A good title communicates the message ('Scrap down 18% since March').","Lead with the insight so readers grasp it instantly.");
  q("Charts","hard","To compare actual vs target on one bar, a clean approach is a…",["Pie","Bullet-style/combo chart","Scatter","Radar"],1,"A bullet/combo chart overlays actual against a target marker.","Show monthly output vs target compactly on a dashboard.");

  /* ===================== PIVOTTABLES (20) ===================== */
  q("Pivot","easy","A PivotTable's four field areas are Rows, Columns, Values, and…",["Titles","Filters","Borders","Macros"],1,"Rows, Columns, Values, Filters are the four areas.","Category → Rows/Columns; the number → Values; scope → Filters.");
  q("Pivot","easy","The number you want to aggregate goes in which area?",["Rows","Columns","Values","Filters"],2,"Values holds the aggregated measure (Sum, Count, etc.).","Put 'Scrap Qty' in Values, summarized as Sum.");
  q("Pivot","easy","Category labels you list down the side go in…",["Values","Rows","Filters","Legend"],1,"Rows lists categories vertically.","Defect codes down the rows, totals in Values.");
  q("Pivot","medium","After the source data changes, a PivotTable shows new numbers only after you…",["Re-insert it","Refresh it","Re-type values","Print it"],1,"Pivots cache data; Refresh updates them.","Build on a Table and Refresh on open to stay current.");
  q("Pivot","medium","To total a field, set its Value Field Settings summary to…",["Count","Sum","Max","Product"],1,"Sum totals the values; the same field as Count answers a different question.","Sum scrap quantity; Count records — choose deliberately.");
  q("Pivot","medium","Big clickable filter buttons attached to a pivot are…",["Sparklines","Slicers","Splitters","Segments"],1,"Slicers are visual filters; timelines are date slicers.","Add a Line slicer so supervisors filter the report themselves.");
  q("Pivot","medium","Grouping a daily date field by Month and Year lets you…",["Delete dates","Summarize daily data into months","Sort alphabetically","Create a chart only"],1,"Right-click ▸ Group ▸ Months/Years rolls daily data up.","Summarize a daily log by month without helper columns.");
  q("Pivot","medium","A PivotChart is…",["A static picture","A chart linked to a PivotTable that updates with it","A slicer","A data table"],1,"PivotCharts visualize a pivot and respond to its filters/slicers.","One slicer can drive both the pivot and its chart.");
  q("Pivot","hard","'Show Values As ▸ % of Grand Total' converts values to…",["Raw counts","Each value's share of the total","Running dates","Ranks"],1,"It expresses each value as a percentage of the grand total.","Show each defect code's share of total scrap instantly.");
  q("Pivot","hard","A calculated field in a pivot lets you…",["Edit source rows","Create a new measure from existing fields (e.g., Scrap/Total)","Add a slicer","Sort rows"],1,"Calculated fields derive new values from existing numeric fields.","Add a Scrap Rate field as Scrap ÷ Produced inside the pivot.");
  q("Pivot","medium","The most common cause of a pivot 'not picking up new rows' is…",["Wrong font","Source is a fixed range, not a Table","Too many slicers","Hidden columns"],1,"A static range excludes new rows; a Table auto-expands.","Convert the source to a Table (Ctrl+T) before building the pivot.");
  q("Pivot","medium","To see the underlying rows behind a pivot number, you can…",["Double-click the value cell","Delete the pivot","Add a chart","Sort the data"],0,"Double-clicking a value drills through to a new sheet of those records.","Investigate a high scrap cell by drilling into its source rows.");
  q("Pivot","hard","Repeating row labels for a flat, exportable layout is set via…",["Tabular layout + Repeat Item Labels","Compact layout","A slicer","Conditional formatting"],0,"Report Layout ▸ Tabular Form and Repeat All Item Labels flatten the pivot.","Produce a pivot you can paste into another system as tidy rows.");
  q("Pivot","hard","One slicer can control multiple pivots if you…",["Copy it","Use Report Connections to link them","Merge cells","Use VBA only"],1,"Report/Filter Connections link a slicer to several PivotTables.","Drive an entire dashboard's pivots from one set of slicers.");
  q("Pivot","medium","Pivots require the source data to be…",["Merged","Tidy (one header row, one record per row)","Sorted","Formatted as currency"],1,"Tidy data with a single header row is required.","Merged cells or blank header cells will block or break the pivot.");
  q("Pivot","hard","'% of Column Total' is useful to compare…",["Absolute counts","Composition within each column","Dates","Ranks only"],1,"It shows each cell as a percent of its column's total.","Compare each shift's defect mix as percentages.");
  q("Pivot","medium","To stop a pivot auto-resizing column widths on refresh, uncheck…",["'Autofit column widths on update' in PivotTable Options","Grand Totals","Slicers","Subtotals"],0,"PivotTable Options ▸ Layout & Format controls autofit on update.","Keep a dashboard's layout stable across refreshes.");
  q("Pivot","hard","A Timeline slicer works only with fields that are…",["Text","Genuine dates","Numbers","Booleans"],1,"Timelines require a real date field.","Ensure the date column is true dates, not text, before adding a timeline.");
  q("Pivot","medium","Subtotals in a pivot can be toggled from…",["The Design tab (Subtotals)","Page Setup","Name Manager","Flash Fill"],0,"Design ▸ Subtotals turns group subtotals on/off.","Hide subtotals for a clean, single-level summary.");
  q("Pivot","hard","Adding the same field to Values twice lets you…",["Crash Excel","Show it two ways at once (e.g., Sum and % of Total)","Delete it","Sort it"],1,"A field can appear multiple times in Values with different summaries.","Show scrap as both a total and a % of grand total side by side.");

  /* ===================== POWER QUERY (14) ===================== */
  q("PowerQuery","easy","Power Query is found under which ribbon group?",["Insert ▸ Charts","Data ▸ Get & Transform","Review ▸ Protect","View ▸ Show"],1,"Data ▸ Get Data / Get & Transform launches Power Query.","Use it to import and clean external files repeatably.");
  q("PowerQuery","easy","Power Query's biggest advantage is that cleaning steps…",["Look nicer","Replay automatically on Refresh","Delete the source","Sum data"],1,"Recorded steps re-run when you refresh with new data.","Turn a monthly re-clean into a one-click refresh.");
  q("PowerQuery","medium","'Use First Row as Headers' (Promote Headers) is used when…",["Data has no headers","Row 1 holds the column names","You need a chart","Numbers are text"],1,"Promote Headers turns the first data row into column names.","Fix exports where the header sits in row 1 as data.");
  q("PowerQuery","medium","When should you set column data types in a query?",["Last","Early in the step list","Never","Only for text"],1,"Type early so later steps operate on correctly typed columns.","Reliable order: promote headers, set types, remove junk, then split/merge.");
  q("PowerQuery","medium","To combine January and February tables with identical columns, use…",["Merge","Append","Pivot","Group By"],1,"Append stacks tables into more rows.","Append twelve monthly files into one annual table.");
  q("PowerQuery","medium","To add columns from another query by matching a key, use…",["Append","Merge","Transpose","Fill Down"],1,"Merge joins on a key, adding columns (like a lookup).","Merge a part master into transactions to add descriptions.");
  q("PowerQuery","medium","Split Column by Delimiter would turn '7-A' into…",["One column","Two columns (7 and A)","A number","A date"],1,"Splitting on '-' produces two columns.","Separate a combined Line-Shift field for independent analysis.");
  q("PowerQuery","easy","After transforming, you return results to Excel with…",["Save As","Close & Load","Print","Freeze Panes"],1,"Close & Load drops the query result onto a sheet (or the model).","Load to a Table for formulas, or to the Data Model for pivots.");
  q("PowerQuery","hard","'Load To… Only Create Connection' is useful when you want to…",["Show a table","Stage a query for merging without loading rows","Delete data","Make a chart"],1,"Connection-only queries can feed merges/appends without taking sheet space.","Stage reference queries, then merge them into a final output.");
  q("PowerQuery","hard","Unpivoting columns converts…",["Rows to columns","Wide cross-tab columns into tall key/value rows","Text to numbers","Dates to text"],1,"Unpivot turns month-across-columns data into tidy long form.","Unpivot a cross-tab so it becomes pivot/analysis-ready.");
  q("PowerQuery","medium","Power Query's recorded steps appear in the…",["Name Manager","Applied Steps pane","Formula bar only","Status bar"],1,"Applied Steps lists each transformation; you can edit or reorder them.","Click a step to see the data at that point and debug the query.");
  q("PowerQuery","hard","The language behind Power Query transformations is…",["DAX","M","VBA","SQL only"],1,"Power Query uses the M language (Advanced Editor).","Knowing a little M lets you tweak steps the UI can't express.");
  q("PowerQuery","medium","Filtering rows in Power Query (vs in the sheet) is better because it…",["Is permanent and replays on refresh","Can't be undone","Adds a chart","Sorts faster"],0,"Query filters are part of the repeatable pipeline.","Drop scrapped/void records every refresh automatically.");
  q("PowerQuery","hard","Removing duplicates in Power Query keeps…",["The last row only","The first occurrence of each duplicate","No rows","Random rows"],1,"Remove Duplicates keeps the first occurrence based on selected columns.","De-dupe a master list before merging it as a lookup.");

  /* ===================== DATA MODEL / POWER PIVOT (8) ===================== */
  q("DataModel","medium","The Data Model lets you analyze multiple tables by creating…",["Merged cells","Relationships between tables","More sheets","Charts only"],1,"Relationships join tables on keys so one pivot can use several tables.","Relate a transactions table to a parts table without merging them.");
  q("DataModel","medium","A relationship typically links a key that is unique in one table to a matching key that…",["Is also unique","Repeats in the other table","Is text only","Is hidden"],1,"It's a one-to-many: a unique key (parts) to a repeating key (transactions).","Parts.PartNo (unique) ↔ Transactions.PartNo (many).");
  q("DataModel","hard","A 'measure' in Power Pivot is…",["A column of raw data","A reusable calculation written in DAX","A slicer","A chart"],1,"Measures are DAX formulas computed at query time (e.g., Total Scrap).","Define [Scrap Rate] once and reuse it across pivots.");
  q("DataModel","hard","DAX stands for…",["Data Analysis Expressions","Dynamic Array Extensions","Direct Access XML","Data Auto eXport"],0,"DAX (Data Analysis Expressions) is the formula language of the Data Model.","DAX powers measures and calculated columns in Power Pivot/Power BI.");
  q("DataModel","hard","A star schema arranges tables as…",["Many-to-many webs","A central fact table linked to dimension tables","One giant table","Random links"],1,"A central fact (events) connects to dimensions (date, part, line).","Star schemas make models fast and pivots intuitive.");
  q("DataModel","medium","You'd use the Data Model instead of one flat table when…",["Data is tiny","You have multiple related tables and millions of rows","You only need SUM","Data is text"],1,"The model handles large, multi-table data efficiently with relationships.","Combine huge transaction logs with reference tables without VLOOKUP sprawl.");
  q("DataModel","hard","A calculated column in the model differs from a measure because it…",["Is computed per row and stored","Is computed only at query time","Can't use DAX","Is a chart"],0,"Calculated columns compute row-by-row and are stored; measures aggregate at query time.","Prefer measures for aggregations; columns for row-level attributes.");
  q("DataModel","medium","CALCULATE in DAX is used to…",["Sort data","Change the filter context of a calculation","Make a chart","Import data"],1,"CALCULATE evaluates an expression under modified filters.","Compute scrap for a specific line regardless of the pivot's filters.");

  /* ===================== DASHBOARDS (8) ===================== */
  q("Dashboards","easy","A KPI card on a dashboard is…",["A pie chart","A big number with a label showing one key metric","A slicer","A pivot"],1,"KPI cards surface a single headline metric prominently.","Show First-Pass Yield as a large, labeled figure.");
  q("Dashboards","medium","The single most important KPI belongs…",["Bottom-right","Top-left","On a hidden tab","Centered and tiny"],1,"Readers scan top-left first (F-pattern).","Lead with the decision metric; support flows down/right.");
  q("Dashboards","medium","Good dashboards interactivity is usually provided by…",["Merged cells","Slicers and timelines","More colors","Hidden formulas"],1,"Slicers/timelines let users filter without editing the model.","Let a supervisor pick a line and week with two taps.");
  q("Dashboards","medium","'Chartjunk' refers to…",["Useful labels","Decoration that adds no information and obscures the data","Axis titles","Legends"],1,"Excess gridlines, 3-D effects, and clutter hurt readability.","Strip non-essential ink so the signal stands out.");
  q("Dashboards","medium","Dashboards should generally fit…",["Ten tabs","One screen for the key view","A single cell","A printed book"],1,"The headline view should be graspable on one screen.","Link to detail tabs instead of cramming everything in.");
  q("Dashboards","hard","Consistent color meaning across a dashboard matters because…",["It looks festive","Readers learn the code (e.g., red = bad) and read faster","It's required","It saves memory"],1,"Consistent semantics speed comprehension and avoid confusion.","Keep red = out-of-spec everywhere on the report.");
  q("Dashboards","hard","To keep a dashboard's data current with minimal effort, build it on…",["Pasted values","Tables/queries that refresh","Screenshots","Merged ranges"],1,"Live Tables, pivots, and queries update on refresh.","Refresh-on-open keeps the dashboard honest with no manual edits.");
  q("Dashboards","medium","A dashboard title/subtitle should…",["Be omitted","State scope and the takeaway (what, where, when)","List formulas","Be the filename"],1,"Clear titles orient the reader to scope and message.","'Line 7 Scrap — June 2026' beats 'Sheet1'.");

  /* ===================== WHAT-IF ANALYSIS (8) ===================== */
  q("WhatIf","easy","Goal Seek finds…",["A chart type","The input value that produces a target result","Duplicate rows","A pivot"],1,"Goal Seek back-solves an input to hit a target output.","Find the price needed to reach a 15% margin.");
  q("WhatIf","medium","Goal Seek requires you to specify Set cell, To value, and…",["By changing cell","A chart","A filter","A macro"],0,"You name the target cell, the target value, and the input cell to vary.","Set Margin to 15% by changing the Price cell.");
  q("WhatIf","medium","Scenario Manager is used to…",["Store and compare sets of input values","Clean data","Make charts","Sort rows"],0,"It saves named input sets (e.g., Best/Base/Worst) to compare outcomes.","Compare output under optimistic vs conservative assumptions.");
  q("WhatIf","medium","A Data Table (What-If) shows how results change as…",["The font changes","One or two inputs vary across a range","You sort","You filter"],1,"Data Tables compute results across a grid of input values.","See profit across a range of prices and volumes at once.");
  q("WhatIf","hard","Solver differs from Goal Seek because it can…",["Only change one cell","Optimize with multiple variables and constraints","Make charts","Clean data"],1,"Solver handles multiple changing cells plus constraints to maximize/minimize a target.","Optimize a production mix subject to capacity limits.");
  q("WhatIf","medium","A risk of Goal Seek is that it…",["Adds rows","Overwrites the actual input cell with the found value","Deletes charts","Locks the file"],1,"It changes the input cell, so note the original value first.","Record the starting price before running Goal Seek on it.");
  q("WhatIf","hard","Solver is enabled via…",["The Insert tab by default","File ▸ Options ▸ Add-ins (Solver Add-in)","Right-click","Flash Fill"],1,"Solver is an add-in you activate in Options ▸ Add-ins.","Turn it on once to access constrained optimization.");
  q("WhatIf","medium","Goal Seek works best on models where the output…",["Is text","Depends on the input through formulas","Is a picture","Is random"],1,"There must be a formula path from the input to the target output.","Margin must be computed from price for Goal Seek to solve it.");

  /* ===================== COLLABORATION & PROTECTION (8) ===================== */
  q("Collab","easy","Coauthoring (multiple people editing at once) requires the file to be…",["On a local drive","Saved to OneDrive/SharePoint","A CSV","Printed"],1,"Real-time coauthoring needs cloud storage (OneDrive/SharePoint).","Store shared trackers in the cloud so the team edits together.");
  q("Collab","medium","Version History lets you…",["Delete the file","Restore an earlier saved version","Add a chart","Sort data"],1,"It keeps prior versions you can view or restore.","Recover a tracker after an accidental overwrite.");
  q("Collab","medium","Sheet protection is used to…",["Speed up Excel","Lock cells so users can't change protected ones","Make charts","Import data"],1,"Protect Sheet prevents edits to locked cells (cells are locked by default).","Lock formula cells but leave input cells editable.");
  q("Collab","hard","To let users type in some cells while protecting the rest, you…",["Protect everything","Unlock the input cells, then protect the sheet","Hide the sheet","Use a macro"],1,"Clear the Locked property on input cells before protecting the sheet.","A protected form with only data-entry cells unlocked.");
  q("Collab","medium","Modern Comments (threaded) differ from Notes because they…",["Can't be deleted","Support replies/conversations","Are pictures","Are formulas"],1,"Comments are threaded discussions; Notes are simple annotations.","Resolve a data question via a comment thread on the cell.");
  q("Collab","medium","Workbook protection (Protect Workbook) primarily prevents…",["Typing in cells","Adding/deleting/renaming/moving sheets","Charts","Sorting"],1,"It protects the workbook structure (the sheet tabs).","Stop colleagues from deleting the Data tab a dashboard relies on.");
  q("Collab","hard","A good accessibility practice for shared workbooks is to…",["Use color alone to convey meaning","Add alt text and avoid color-only cues","Merge many cells","Hide headers"],1,"Add alt text to visuals and pair color with labels/icons.","Don't rely on red alone — add a symbol or text for colorblind users.");
  q("Collab","medium","The Accessibility Checker is found on which tab?",["Insert","Review","Data","View"],1,"Review ▸ Check Accessibility scans for issues.","Run it before sharing a report widely.");

  /* ===================== AUTOMATION (8) ===================== */
  q("Automation","easy","A macro is…",["A chart","A recorded/coded sequence of actions you can replay","A pivot","A slicer"],1,"Macros automate repetitive actions; the Macro Recorder writes VBA.","Record a monthly formatting routine and replay it in one click.");
  q("Automation","medium","The traditional programming language behind Excel macros is…",["Python","VBA","M","DAX"],1,"VBA (Visual Basic for Applications) underlies classic macros.","Edit recorded macros in the VBA editor for flexibility.");
  q("Automation","medium","Office Scripts automate Excel on the web using…",["VBA","TypeScript","DAX","M"],1,"Office Scripts use TypeScript and run in Excel on the web/desktop.","Standardize a recurring report layout with an Office Script.");
  q("Automation","medium","Power Automate is best for…",["In-cell math","Triggering workflows across apps (email, approvals, files)","Charting","Sorting"],1,"It orchestrates flows between services and can run Office Scripts.","Email a refreshed report automatically every Monday.");
  q("Automation","hard","A macro-enabled workbook must be saved with which extension?",[".xlsx",".xlsm",".csv",".xlsb only"],1,".xlsm preserves macros; plain .xlsx strips them.","Save automation workbooks as .xlsm or the code is lost.");
  q("Automation","medium","Before automating a task, the key question is…",["Is it colorful?","Is it stable and repetitive enough to beat the upkeep?","Is it text?","Is it small?"],1,"Automate stable, repetitive work where the payoff exceeds maintenance.","Don't automate a one-off; do automate the weekly grind.");
  q("Automation","hard","A safer alternative to macros for simple repetitive cleanup is often…",["Power Query","Merged cells","Manual edits","Screenshots"],0,"Power Query handles much recurring cleanup without code.","Prefer Power Query for repeatable imports/transforms over fragile macros.");
  q("Automation","medium","Macro security matters because macros can…",["Only format cells","Run arbitrary code, including malicious code","Not be disabled","Only sort"],1,"Macros execute code; enable them only from trusted sources.","Keep macro settings restrictive and vet shared .xlsm files.");

  /* ===================== ADVANCED FORMULAS (10) ===================== */
  q("Advanced","medium","LET is used to…",["Lock cells","Name intermediate values inside a formula for reuse/clarity","Make charts","Import data"],1,"LET(name, value, …, calc) names sub-results, improving readability and speed.","=LET(r,Scrap/Total,IF(r>0.05,\"High\",\"OK\")) computes the rate once.");
  q("Advanced","hard","LAMBDA lets you…",["Sort data","Define a reusable custom function","Add a slicer","Clean text only"],1,"LAMBDA(params, calc) creates a function you can name and reuse.","Define SCRAPRATE once and call =SCRAPRATE(B2,C2) anywhere.");
  q("Advanced","hard","To reuse a LAMBDA across the workbook, you…",["Paste it everywhere","Name it in Name Manager","Save as CSV","Use a macro"],1,"Name the LAMBDA (e.g., SCRAPRATE) in Name Manager to call it like a built-in.","Central definitions mean one fix updates every use.");
  q("Advanced","hard","MAP(array, LAMBDA) does what?",["Sums the array","Applies a function to each element, returning an array","Sorts it","Filters it"],1,"MAP transforms each element via a LAMBDA, spilling the results.","Apply a custom calculation to every row without copy-down.");
  q("Advanced","hard","REDUCE is used to…",["Shrink columns","Accumulate an array into a single result","Make charts","Split text"],1,"REDUCE folds an array into one value using an accumulator LAMBDA.","Build a custom running total or weighted aggregate.");
  q("Advanced","hard","SCAN is like REDUCE but it…",["Returns only the final value","Returns the intermediate accumulator at each step","Sorts","Filters"],1,"SCAN returns the running accumulator for every element (e.g., a running total).","Produce a running cumulative scrap column in one formula.");
  q("Advanced","hard","BYROW(array, LAMBDA) returns…",["One value per column","One result per row","A sorted array","A filtered array"],1,"BYROW applies a LAMBDA to each row, returning a column of results.","Compute a per-row metric (e.g., row max) across a table at once.");
  q("Advanced","hard","BYCOL(array, LAMBDA) returns…",["One result per column","One result per row","A pivot","Text only"],0,"BYCOL applies a LAMBDA to each column, returning a row of results.","Get a per-column summary across many columns in one formula.");
  q("Advanced","hard","MAKEARRAY(r, c, LAMBDA(i,j,…)) builds…",["A single value","An r×c array computed from row/column indexes","A chart","A pivot"],1,"MAKEARRAY generates an array of the given size using the index-based LAMBDA.","Construct a custom matrix (e.g., a multiplication grid) programmatically.");
  q("Advanced","medium","The main readability benefit of LET in a long formula is…",["Color","Naming repeated sub-expressions so they're computed once and labeled","Sorting","Charting"],1,"Names make intent clear and avoid recomputing the same expression.","Refactor a sprawling nested formula into named, legible steps.");

  /* ===================== PRACTICAL ANALYSIS (14) ===================== */
  q("Analysis","medium","To find part numbers present in List A but missing from List B, a clean approach is…",["A pie chart","XLOOKUP from A into B and flag #N/A (or ISNA)","Goal Seek","Merge cells"],1,"Looking up each A value in B; an #N/A means it's missing from B.","Reconcile a received-parts list against the expected order.");
  q("Analysis","medium","To total scrap for only Line 7 across a log, use…",["=SUM(all)","=SUMIF(Line,\"7\",Scrap)","=COUNT(Scrap)","A chart"],1,"SUMIF totals the rows matching the criteria.","Report per-line scrap without filtering the whole sheet.");
  q("Analysis","medium","The fastest way to summarize 50,000 transaction rows by category is…",["Manual addition","A PivotTable","Reading each row","A single SUM"],1,"PivotTables aggregate huge datasets instantly by category.","Summarize a month of production by line and defect code in seconds.");
  q("Analysis","medium","To clean a recurring messy CSV export the same way every month, use…",["Manual edits","Power Query","Conditional formatting","A chart"],1,"Power Query records the cleanup and replays it on refresh.","One-click refresh of a machine-log import each week.");
  q("Analysis","medium","To compute a scrap RATE column safely, use…",["=Scrap/Produced","=IFERROR(Scrap/Produced,\"\")","=Scrap-Produced","=Scrap*Produced"],1,"Guard the division so lines with zero produced show blank, not #DIV/0!.","Keep a yield dashboard clean for lines that haven't run yet.");
  q("Analysis","medium","To count how many tasks are overdue today, use…",["=COUNTIF(Due,\"<\"&TODAY())","=SUM(Due)","=TODAY()","A pivot only"],0,"COUNTIF with the criteria \"<\"&TODAY() counts past-due dates.","Drive an 'overdue' KPI card on a tracker.");
  q("Analysis","hard","To pull the latest reading per machine when timestamps repeat, a modern approach is…",["VLOOKUP exact","XLOOKUP with search_mode -1 (last-to-first)","SUM","A pie chart"],1,"Searching last-to-first returns the most recent matching record.","Show each machine's most recent calibration value.");
  q("Analysis","medium","To compare budget vs actual by month, the clearest visual is a…",["Scatter","Clustered column (or combo) by month","Pie","Doughnut"],1,"Clustered columns compare two series per category; a combo adds a variance line.","Show monthly maintenance budget vs actual at a glance.");
  q("Analysis","medium","To standardize inconsistent defect codes ('por','POR','Porosity') for grouping, you should…",["Ignore it","Map them to one standard code (lookup or Power Query)","Sort them","Color them"],1,"Mapping variants to a single canonical code makes grouping reliable.","A code lookup ensures every 'porosity' rolls up together.");
  q("Analysis","hard","To build a live 'Top 5 defects this month' list, combine…",["SORT/SORTBY + TAKE on filtered data","Goal Seek","Merge cells","A static copy"],0,"Filter the month, SORTBY scrap descending, then TAKE the top 5 — all live.","A self-updating Top-5 panel on a quality dashboard.");
  q("Analysis","medium","To reconcile inventory counts to system quantities, you'd compute…",["Counted × System","Counted − System as a variance, flag non-zero","Counted + System","A pie chart"],1,"The variance (counted − system) highlights discrepancies to investigate.","Conditional-format non-zero variances to focus the count audit.");
  q("Analysis","medium","To track on-time delivery, a useful status formula is…",["=IF(Actual<=Promised,\"On time\",\"Late\")","=SUM(dates)","=Actual*Promised","=TODAY()"],0,"Compare actual to promised date to classify each delivery.","Feed an on-time-delivery percentage KPI from this status column.");
  q("Analysis","hard","When a SUM looks too low after an import, the FIRST thing to check is…",["The chart colors","Whether numbers are stored as text (left-aligned)","The file name","The font"],1,"Text-stored numbers are excluded from SUM; alignment is the tell.","Convert text numbers (VALUE / Text to Columns) so totals are correct.");
  q("Analysis","medium","To make a monthly quality report repeatable with minimal effort, you should…",["Rebuild it each month","Base it on Tables + Power Query + pivots that refresh","Retype the data","Screenshot last month"],1,"Live Tables, queries, and pivots refresh with new data — no rebuild.","Drop in the new month's file, click Refresh, and the report updates.");

  /* =============================================================
     PUBLIC API + EXAM DRAW
     ============================================================= */
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // return a question copy with its choices shuffled and answer remapped
  function shuffleChoices(question) {
    var idx = question.choices.map(function (_, i) { return i; });
    var order = shuffle(idx);
    var newChoices = order.map(function (i) { return question.choices[i]; });
    var newAnswer = order.indexOf(question.answer);
    return {
      id: question.id, category: question.category, difficulty: question.difficulty,
      q: question.q, choices: newChoices, answer: newAnswer,
      explain: question.explain, apply: question.apply
    };
  }

  function categories() {
    var seen = {}, out = [];
    bank.forEach(function (q) { if (!seen[q.category]) { seen[q.category] = 1; out.push(q.category); } });
    return out;
  }
  function byCategory(cat) { return bank.filter(function (q) { return q.category === cat; }); }
  function byId(id) { return bank.filter(function (q) { return q.id === id; })[0] || null; }

  // Draw n UNIQUE questions at random (no duplicates), in random order,
  // each with its answer choices shuffled. Used by the Summit Exam.
  function drawExam(count) {
    var picked = shuffle(bank).slice(0, Math.min(count, bank.length));
    return picked.map(shuffleChoices);
  }

  // Draw a practice set, optionally filtered by category and/or difficulty.
  function drawPractice(count, opts) {
    opts = opts || {};
    var pool = bank.filter(function (q) {
      if (opts.category && q.category !== opts.category) return false;
      if (opts.difficulty && q.difficulty !== opts.difficulty) return false;
      return true;
    });
    return shuffle(pool).slice(0, Math.min(count, pool.length)).map(shuffleChoices);
  }

  EL.Questions = {
    all: bank,
    count: bank.length,
    categories: categories,
    byCategory: byCategory,
    byId: byId,
    drawExam: drawExam,
    drawPractice: drawPractice,
    shuffleChoices: shuffleChoices
  };
})();
