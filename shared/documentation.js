/* LIONS - "Reading the data": the content module behind web/reading-the-data.html.
 *
 * ONE source for all 26 entries. Loaded by that page and by NOTHING else - the four
 * dashboards and Case Look-Up get their link and their marker targets from
 * `shared/config.js`'s REFERENCES, which they already load, so nothing here is on any
 * dashboard's load list, which is fixed: adding to it, removing from it or reordering
 * it breaks the page.
 *
 * NOTHING IS FETCHED AT PAGE LOAD except one range request. Every entry declares the
 * national cubes it needs; an entry that needs none renders instantly, an entry that needs
 * one fetches it on first open and every later entry that needs the same cube renders
 * immediately. See ENTRY_CUBES.
 *
 * Templating, deliberately tiny so a check can reason about it:
 *   {{key}}      a figure. Must sit inside a [[ ]] clause.
 *   [[ ... ]]    a droppable clause. Dropped whole if any figure inside is absent.
 * Anything outside a clause is standing prose and must read as a complete sentence with
 * no numbers in it. An automated check asserts that, and asserts that no live value is
 * written into a copy string.
 *
 * House style: no em dashes anywhere in this file, including in user-facing copy.
 *
 * Do not edit a copy string without moving DOC_REVISED and the hash.
 */
(function () {
  "use strict";

  /* ── the stamps. They cover WORDING only. ────────────────────────────────
     PROSE_SHA hashes this module's own strings: HEAD, the GROUPS walk, and each QUOTED
     figure's value beside its source. COPY_SHA hashes the copy authored in the page,
     #doc-copy-html in web/reading-the-data.html, which is what a visitor reads.
     An automated check recomputes both; an edit that does not move the
     matching stamp goes red. Neither can force REVISED to be right - they can only make
     a silent prose edit impossible.
     PROSE_SHA covered `src` and never `v`, and GROUPS is empty, so for a while it
     covered no figure and no page copy at all.  */
  var REVISED   = '2026-12-17';
  var PROSE_SHA = '69c4aefd';   /* recomputed by that same check; there is no generator script */
  var COPY_SHA  = '0f49a112';   /* same check, over #doc-copy-html in reading-the-data.html */

  /* ── surfaces ─────────────────────────────────────────────────────────── */
  var SURFACES = {
    index:        'Criminal Cases',
    civil:        'Civil Matters and Cases',
    agency:       'Cases by Referring Agency',
    declinations: 'Criminal Matter Declinations',
    lookup:       'Case Look-Up'
  };

  /* ── supplied data ────────────────────────────────────────────────────── */
  var DATA = {};                       /* cubeName -> rows */
  function has(n) { return !!DATA[n]; }
  function rows(n) { return DATA[n] || []; }

  /* ── helpers ──────────────────────────────────────────────────────────── */
  function num(r, k) { var v = +r[k]; return isFinite(v) ? v : 0; }
  function edge(n) { var m = ''; rows(n).forEach(function (r) { if (r.ym > m) m = r.ym; }); return m; }
  /* largest Y whose 30 Sep is at or before the edge, capped at the DOJ report year
     so the page compares like with like */
  function lastFullFY(n) {
    var e = edge(n); if (!e) return null;
    var y = +e.slice(0, 4); y = (e.slice(5) >= '09') ? y : y - 1;
    return Math.min(y, DOJ_REPORT_FY);
  }
  function fyWin(y) { return [(y - 1) + '-10', y + '-09']; }
  function inWin(ym, w) { return !w || (ym >= w[0] && ym <= w[1]); }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function pct(x, dp) { return (x * 100).toFixed(dp == null ? 1 : dp) + '%'; }
  function over(ratio) { return ((ratio - 1) * 100).toFixed(1) + '%'; }

  /* ── QUOTED figures. Tier B = printed elsewhere. Tier C = measured by us. ──
     Every one carries the exact source string that must appear in the same entry. */
  var DOJ_FY25 = 'United States Attorneys’ Annual Statistical Report, Fiscal Year 2025, ' +
                 'Executive Office for United States Attorneys, retrieved 3 September 2026.';
  var DOJ_REPORT_FY = 2025;   /* the fiscal year of the latest DOJ report quoted here */
  var DOJ_5YR  = 'Five editions of the United States Attorneys’ Annual Statistical Report, ' +
                 'fiscal years 2021 to 2025, Table 4, "United States Attorneys’ Offices’ Civil ' +
                 'Caseload", printed pages 17 to 19, each as of 30 September. All five retrieved ' +
                 '3 September 2026.';
  var DOJ_T5_CITE = 'Seventeen editions of the United States Attorneys’ Annual Statistical Report, ' +
                 'fiscal years 2009 to 2025, Table 5, "Civil Matters and Cases by Cause of Action", ' +
                 'each as of 30 September. Retrieved 3 and 28 September 2026.';
  var DOJ_T2A_CITE = 'Five editions of the United States Attorneys’ Annual Statistical Report, ' +
                 'fiscal years 2021 to 2025, Table 2A, "Disposition of Criminal Cases and Defendants in ' +
                 'United States District Court", printed pages 5 to 7, each for the fiscal year ended ' +
                 '30 September. Retrieved 17 December 2026.';
  var OURS_JUL = 'Measured on this site’s July 2026 data.';
  var OURS_OCT = 'Measured on this site’s October 2026 data.';

  var QUOTED = {
    doj_3b_cases: { v: '63,954',  src: DOJ_FY25 },
    doj_3b_defs:  { v: '76,409',  src: DOJ_FY25 },
    cl_fy_cases:  { v: '88,042', src: OURS_OCT },
    decl_old_all: { v: '658,958', src: OURS_JUL },
    decl_old_fy:  { v: '25,855',  src: OURS_JUL },
    dev_lo:       { v: '2.9',     src: OURS_JUL },
    dev_hi:       { v: '5.4',     src: OURS_JUL },
    rev_22mo:     { v: '0.5%',    src: OURS_JUL },
    rev_34mo:     { v: '0.2%',    src: OURS_JUL },
    cl_imputed:   { v: '2%',      src: OURS_JUL },
    cl_mag_dc:    { v: '58,379',  src: OURS_JUL },
    doj_gap_lo:   { v: '3.5%',    src: DOJ_5YR },
    doj_gap_hi:   { v: '7.6%',    src: DOJ_5YR },
    mag_excl:     { v: '23,426',    src: OURS_OCT },
    mag_1325:     { v: '15,116',    src: OURS_OCT },
    no_dc_n:      { v: '2,708,164', src: OURS_OCT },
    no_dc_d:      { v: '4,499,724', src: OURS_OCT },
    no_dc_pct:    { v: '60.2%',     src: OURS_OCT },
    /* the received-date entry, both halves quoted from ONE measurement: a rebuild
       moves a live denominator and not a quoted numerator, so they are never mixed */
    pend_imp_n:   { v: '225,697',   src: OURS_JUL },
    pend_imp_pct: { v: '7.79%',     src: OURS_JUL },
    pend_sep_n:   { v: '21,765',    src: OURS_JUL },
    pend_sep_d:   { v: '105,463',   src: OURS_JUL }
  };

  /* ── LIVE figures. Each names the cube it needs; absent cube, absent figure. ── */
  var LIVE = {
    /* the first month matters_pending carries, read from the cube and never typed */
    mp_first_month: { needs: 'civil_pending_cube', fn: function () {
      if (!pendingHas('matters_pending')) return null; var f = null;
      rows('civil_pending_cube').forEach(function (r) {
        if (r.district !== undefined && r.district !== 'National') return;
        if (r.matters_pending !== '' && r.matters_pending != null && (f === null || r.ym < f)) f = r.ym;
      });
      if (!f) return null;
      var M = ['January','February','March','April','May','June','July','August','September','October','November','December'];
      return M[+f.slice(5) - 1] + ' ' + f.slice(0, 4);
    } },
    crim_fy: { needs: 'lions_cube', fn: function () { return lastFullFY('lions_cube'); } },

    crim_fy_cases: { needs: 'lions_cube', fn: function () {
      var w = fyWin(lastFullFY('lions_cube')), t = 0;
      rows('lions_cube').forEach(function (r) {
        if (r.grp === 'ALL' && r.subcat === 'ALL' && r.occ === 'all' && inWin(r.ym, w)) t += num(r, 'cases_filed');
      });
      return fmt(t);
    } },

    crim_fy_defs: { needs: 'lions_cube', fn: function () {
      var w = fyWin(lastFullFY('lions_cube')), t = 0;
      rows('lions_cube').forEach(function (r) {
        if (r.grp === 'ALL' && r.subcat === 'ALL' && r.occ === 'all' && inWin(r.ym, w)) t += num(r, 'defendants_filed');
      });
      return fmt(t);
    } },

    crim_case_pct: { needs: 'lions_cube', fn: function () {
      return pct(rawCrim('cases_filed') / 63954);
    } },
    crim_def_pct: { needs: 'lions_cube', fn: function () {
      return pct(rawCrim('defendants_filed') / 76409);
    } },

    /* over-count: numerator is a SUM OF PARTS, denominator is the cube's own total row
       grp='ALL' AND subcat='ALL'. That row exists only at occ='all' (382 rows, verified
       rather than assumed), which is why occ is pinned here and not taken from the page. */
    oc_umb_all_parts: { needs: 'lions_cube', fn: function () { return fmt(oc(null, 'umb', 'cases_filed').parts); } },
    oc_umb_all_total: { needs: 'lions_cube', fn: function () { return fmt(oc(null, 'umb', 'cases_filed').total); } },
    oc_umb_all_pct:   { needs: 'lions_cube', fn: function () { return over(oc(null, 'umb', 'cases_filed').ratio); } },
    oc_umb_fy_pct:    { needs: 'lions_cube', fn: function () { return over(oc('fy', 'umb', 'cases_filed').ratio); } },
    oc_spec_all_pct:  { needs: 'lions_cube', fn: function () { return over(oc(null, 'spec', 'cases_filed').ratio); } },
    oc_spec_fy_pct:   { needs: 'lions_cube', fn: function () { return over(oc('fy', 'spec', 'cases_filed').ratio); } },

    decl_all: { needs: 'decl_cat_cube', fn: function () {
      var t = 0; rows('decl_cat_cube').forEach(function (r) { if (r.category === 'ALL') t += num(r, 'declined'); });
      return fmt(t);
    } },
    decl_fy: { needs: 'decl_cat_cube', fn: function () {
      var w = fyWin(lastFullFY('decl_cat_cube')), t = 0;
      rows('decl_cat_cube').forEach(function (r) { if (r.category === 'ALL' && inWin(r.ym, w)) t += num(r, 'declined'); });
      return fmt(t);
    } },
    decl_fy_year:  { needs: 'decl_cat_cube', fn: function () { return lastFullFY('decl_cat_cube'); } },
    decl_reasons:  { needs: 'decl_cat_cube', fn: function () {
      var s = {}; rows('decl_cat_cube').forEach(function (r) { s[r.reason] = 1; });
      return String(Object.keys(s).length);
    } },

    civ_causes: { needs: 'civil_cube', fn: function () {
      var s = {}; rows('civil_cube').forEach(function (r) { if (r.category !== 'ALL') s[r.category] = 1; });
      return String(Object.keys(s).length);
    } },

    ag_all_pct: { needs: 'agency_cube', fn: function () {
      var tot = 0, parts = 0;
      rows('agency_cube').forEach(function (r) {
        var isAll = r.department === 'ALL' && r.subagency === 'ALL';
        if (isAll && r.occ === 'lead') tot += num(r, 'cases_filed');
        if (!isAll && r.occ === 'all') parts += num(r, 'cases_filed');
      });
      return tot ? over(parts / tot) : null;
    } },

    ag_fy_cases: { needs: 'agency_cube', fn: function () {
      var w = fyWin(lastFullFY('agency_cube')), t = 0;
      rows('agency_cube').forEach(function (r) {
        if (r.department === 'ALL' && r.subagency === 'ALL' && r.occ === 'lead' && inWin(r.ym, w)) t += num(r, 'cases_filed');
      });
      return fmt(t);
    } },

    ca_min_pct: { needs: 'civil_agency_cube+civil_cube', fn: function () { var r = caRange(); return r && (r.lo).toFixed(2) + '%'; } },
    ca_max_pct: { needs: 'civil_agency_cube+civil_cube', fn: function () { var r = caRange(); return r && (r.hi).toFixed(2) + '%'; } }
  };

  function rawCrim(metric) {
    var w = fyWin(lastFullFY('lions_cube')), t = 0;
    rows('lions_cube').forEach(function (r) {
      if (r.grp === 'ALL' && r.subcat === 'ALL' && r.occ === 'all' && inWin(r.ym, w)) t += num(r, metric);
    });
    return t;
  }
  function oc(win, mode, metric) {
    var w = win === 'fy' ? fyWin(lastFullFY('lions_cube')) : null, total = 0, parts = 0;
    rows('lions_cube').forEach(function (r) {
      if (r.occ !== 'all' || !inWin(r.ym, w)) return;
      if (r.grp === 'ALL' && r.subcat === 'ALL') { total += num(r, metric); return; }
      if (r.grp === 'ALL') return;
      if (mode === 'umb' ? r.subcat === 'ALL' : r.subcat !== 'ALL') parts += num(r, metric);
    });
    return { parts: parts, total: total, ratio: total ? parts / total : 0 };
  }
  var CA_COLS = ['matters_received', 'cases_filed', 'matters_terminated', 'cases_terminated',
                 'd_judg_us', 'd_settle', 'd_against', 'd_dismissed', 'd_other'];
  function caRange() {
    if (!has('civil_agency_cube') || !has('civil_cube')) return null;
    var a = {}, b = {}, out = [];
    rows('civil_agency_cube').forEach(function (r) {
      if (r.department !== 'ALL' || r.subagency !== 'ALL') return;
      CA_COLS.forEach(function (c) { var k = r.role + '|' + c; a[k] = (a[k] || 0) + num(r, c); });
    });
    rows('civil_cube').forEach(function (r) {
      if (r.category !== 'ALL') return;
      CA_COLS.forEach(function (c) { var k = r.role + '|' + c; b[k] = (b[k] || 0) + num(r, c); });
    });
    Object.keys(a).forEach(function (k) { if (b[k]) out.push(100 * (a[k] / b[k] - 1)); });
    if (!out.length) return null;
    out.sort(function (x, y) { return x - y; });
    return { lo: out[0], hi: out[out.length - 1] };
  }

  /* ── the five-year civil flow table, computed live against printed DOJ figures ── */
  var DOJ_T4 = { 2021: [62789, 65931], 2022: [57313, 63419], 2023: [69588, 65224],
                 2024: [81763, 72272], 2025: [82261, 67578] };
  function civFlowTable() {
    if (!has('civil_cube')) return null;
    var out = [];
    Object.keys(DOJ_T4).sort().forEach(function (y) {
      var w = fyWin(+y);
      if (w[1] > edge('civil_cube')) return;                 /* never show a year the data has not reached */
      var f = 0, t = 0;
      rows('civil_cube').forEach(function (r) {
        if (r.category !== 'ALL' || !inWin(r.ym, w)) return;
        f += num(r, 'cases_filed'); t += num(r, 'cases_terminated');
      });
      out.push({ fy: +y, ourF: f, dojF: DOJ_T4[y][0], ourT: t, dojT: DOJ_T4[y][1] });
    });
    return out.length ? out : null;
  }

  /* ── the five-year terminated-defendant table, ours live from the cube's total row.
        DOJ's side is Table 2A: [defendants terminated, of them guilty]. Its total is the sum
        of the five outcome columns, because the table prints no total. ── */
  var DOJ_T2A = { 2021: [56353, 51966], 2022: [62462, 57506], 2023: [66966, 61925],
                  2024: [64851, 60545], 2025: [73693, 69240] };
  function crimTerminatedTable() {
    if (!has('lions_cube')) return null;
    var out = [];
    Object.keys(DOJ_T2A).sort().forEach(function (y) {
      var w = fyWin(+y);
      if (w[1] > edge('lions_cube')) return;                 /* never show a year the data has not reached */
      var t = 0, g = 0;
      rows('lions_cube').forEach(function (r) {
        if (r.grp !== 'ALL' || r.subcat !== 'ALL' || r.occ !== 'all' || !inWin(r.ym, w)) return;
        t += num(r, 'defendants_terminated'); g += num(r, 'guilty');
      });
      if (t) out.push({ fy: +y, ourT: t, dojT: DOJ_T2A[y][0], ourG: g / t, dojG: DOJ_T2A[y][1] / DOJ_T2A[y][0] });
    });
    return out.length ? out : null;
  }

  /* ── the "filed" decomposition. Quoted whole; every row is a measurement. ── */
  var FILED_STEPS = [
    ['Prosecutions handled only in a magistrate court, with no district court record at all', '-23,283'],
    ['Proceedings that happen after a case has been decided', '-14,076'],
    ['Cases whose district court filing falls after the fiscal year ends', '-3,600'],
    ['Cases with a district court record but no usable filing date', '-1,442'],
    ['Cases first filed in another kind of court', '-504'],
    ['Cases brought back in at the start of the fiscal year', '+3,292']
  ];

  /* Copy is authored in the page as HTML when present (see #doc-copy-html).
     The build below will fall back to empty defaults when no page-supplied
     HTML is available. */

  function loadCopyFromPage() {
    try {
      if (typeof document === 'undefined') return null;
      var el = document.getElementById('doc-copy-json');
      if (!el) return null;
      return JSON.parse(el.textContent || el.innerText || '{}');
    } catch (e) {
      return null;
    }
  }

  var __PAGE_COPY = loadCopyFromPage() || {};

  /* populate the copy structures from the page-supplied JSON */
  var HEAD = __PAGE_COPY.HEAD || { button: 'Documentation', stand: '', scope: '', expand: 'Expand all', collapse: 'Collapse all', stamp: 'Last published update ', stamp2: '', applies: 'Applies to: ', filterLbl: 'Notes that affect', filterAll: 'Every dashboard', filterCount: function (n, t, name) { return 'Showing ' + n + ' of ' + t + ' notes, the ones that affect ' + name + '.'; }, filterClear: 'Show all ', backTo: 'Back to ', backGeneric: 'Back', retired: function (id) { return 'The note you followed a link to has been retired and is no longer on this page. Nothing else has moved. The reference was ' + id + '.'; } };

  var GROUPS = __PAGE_COPY.GROUPS || [];
  var PAGE_SURFACES = __PAGE_COPY.SURFACES || null;
  if (PAGE_SURFACES && Object.keys(PAGE_SURFACES).length) { SURFACES = PAGE_SURFACES; }
  var PAGE_QUOTED = __PAGE_COPY.QUOTED || {};
  if (PAGE_QUOTED && Object.keys(PAGE_QUOTED).length) {
    Object.keys(PAGE_QUOTED).forEach(function(k){ QUOTED[k] = PAGE_QUOTED[k]; });
  }
  var ENTRY_IDS = __PAGE_COPY.ENTRY_IDS || [];
  var RETIRED = __PAGE_COPY.RETIRED || [];

  if (typeof HEAD.filterCount !== 'function') {
    HEAD.filterCount = function (n, t, name) { return 'Showing ' + n + ' of ' + t + ' notes, the ones that affect ' + name + '.'; };
  }
  if (typeof HEAD.retired !== 'function') {
    HEAD.retired = function (id) { return 'The note you followed a link to has been retired and is no longer on this page. The reference was ' + id + '.'; };
  }

  /* ── figure resolution ────────────────────────────────────────────────── */
  function figure(key) {
    if (QUOTED[key]) return { v: QUOTED[key].v, src: QUOTED[key].src, quoted: true };
    var d = LIVE[key];
    if (!d) return null;
    var need = d.needs.split('+');
    for (var i = 0; i < need.length; i++) if (!has(need[i])) return null;
    var v;
    try { v = d.fn(); } catch (e) { return null; }
    if (v === null || v === undefined || v === '' || v === 'NaN') return null;
    return { v: String(v), quoted: false };
  }

  /* ── template ─────────────────────────────────────────────────────────── */
  function renderText(s) {
    var out = '', used = [];
    s.split(/(\[\[[\s\S]*?\]\])/).forEach(function (part) {
      if (part.slice(0, 2) !== '[[') { out += esc(part); return; }
      var inner = part.slice(2, -2), keys = [], ok = true;
      inner.replace(/\{\{(\w+)\}\}/g, function (_, k) { keys.push(k); return ''; });
      var vals = {};
      keys.forEach(function (k) { var f = figure(k); if (!f) ok = false; else { vals[k] = f; } });
      if (!ok) return;                                     /* fail-safe: drop the clause whole */
      out += esc(inner).replace(/\{\{(\w+)\}\}/g, function (_, k) {
        used.push(k);
        return '<span class="doc-fig' + (vals[k].quoted ? ' doc-q' : '') + '">' + esc(vals[k].v) + '</span>';
      });
    });
    return { html: out, used: used };
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* ── the pending comparison. DOJ's side is printed and cited. OUR side is read
        live from the cube, never supplied and never written down, so a rebuild moves
        it without anyone editing this file.
        A row renders only when both halves are available.                         ── */
  var DOJ_T5 = {
    /* metric, fiscal year, role -> DOJ's printed figure, Table 5 Totals rows */
    cases_pending: {
      2021: { Plaintiff: 9563, Defendant: 79847, Other: 7722 },
      2022: { Plaintiff: 8716, Defendant: 70642, Other: 6622 },
      2023: { Plaintiff: 7390, Defendant: 70616, Other: 6814 },
      2024: { Plaintiff: 7004, Defendant: 73778, Other: 6864 },
      2025: { Plaintiff: 7104, Defendant: 83887, Other: 7837 }
    },
    matters_pending: {
      /* FY2009-FY2020: Table 5, Matters Pending, each role's Totals row; each year's three
         roles sum to that report's printed Grand Total. FY2005 has no entry. */
      2009: { Plaintiff: 8818, Defendant: 1290, Other: 3703 },
      2010: { Plaintiff: 8428, Defendant: 1065, Other: 3977 },
      2011: { Plaintiff: 8917, Defendant: 1036, Other: 4397 },
      2012: { Plaintiff: 8220, Defendant: 939, Other: 4906 },
      2013: { Plaintiff: 8353, Defendant: 1081, Other: 5439 },
      2014: { Plaintiff: 7425, Defendant: 995, Other: 5390 },
      2015: { Plaintiff: 7027, Defendant: 1386, Other: 5601 },
      2016: { Plaintiff: 6327, Defendant: 1546, Other: 5371 },
      2017: { Plaintiff: 6184, Defendant: 956, Other: 5368 },
      2018: { Plaintiff: 5675, Defendant: 778, Other: 5674 },
      2019: { Plaintiff: 7227, Defendant: 785, Other: 4664 },
      2020: { Plaintiff: 7715, Defendant: 795, Other: 4800 },
      2021: { Plaintiff: 7945, Defendant: 860, Other: 4293 },
      2022: { Plaintiff: 7437, Defendant: 902, Other: 4111 },
      2023: { Plaintiff: 7136, Defendant: 936, Other: 4092 },
      2024: { Plaintiff: 7204, Defendant: 862, Other: 4030 },
      2025: { Plaintiff: 4925, Defendant: 892, Other: 3027 }
    }
  };
  var ROLE_WORDS = { Plaintiff: 'U.S. as plaintiff', Defendant: 'U.S. as defendant',
                     Other: 'all other designations',
                     /* a SUM of the three role rows: the cube carries no role=ALL row, and the
                        three roles partition, each record carrying exactly one. DOJ's grand
                        total is the same sum of its three role blocks. */
                     All: 'all three roles, added together' };
  var METRIC_WORDS = { cases_pending: 'Cases pending', matters_pending: 'Matters pending' };

  /* The pending series live in their OWN cubes, not as a column on civil_cube:
     civil_pending_cube (ym, [district,] category, role, cases_pending) and
     civil_agency_pending_cube. Whichever the page loaded is the one read here.
     matters_pending is a column in both, EMPTY before the first month it is counted
     from, and an empty cell is absent, never a zero.

     ZERO SUPPRESSION. These cubes omit zero rows: a missing month inside the
     cube's own spine is a ZERO, not a gap. Reading them row by row would make a
     real zero indistinguishable from an absent one, so every read goes through
     pendingAt(), which reconstructs against the spine. */
  function pendingCube() {
    if (has('civil_pending_cube')) return 'civil_pending_cube';
    if (has('civil_agency_pending_cube')) return 'civil_agency_pending_cube';
    return null;
  }
  function pendingHas(metric) {
    var c = pendingCube(); if (!c) return false;
    var r = rows(c)[0];
    return !!(r && Object.prototype.hasOwnProperty.call(r, metric));
  }
  function isTotalRow(r) {
    return (r.category === 'ALL') || (r.department === 'ALL' && r.subagency === 'ALL');
  }
  /* a value at a month, with the suppression contract applied */
  function pendingAt(metric, ym, role) {
    var c = pendingCube(); if (!c) return null;
    var lo = null, hi = null, v = null;
    rows(c).forEach(function (r) {
      if (r.district !== undefined && r.district !== 'National') return;   /* national grain only */
      /* an EMPTY cell is absent, never a zero (+"" is 0 in JS), and the spine is the
         column's own coverage, so months before a column begins read null */
      if (r[metric] === '' || r[metric] === undefined) return;
      if (lo === null || r.ym < lo) lo = r.ym;
      if (hi === null || r.ym > hi) hi = r.ym;
      if (isTotalRow(r) && r.role === role && r.ym === ym) v = num(r, metric);
    });
    if (v !== null) return v;
    if (lo === null || ym < lo || ym > hi) return null;   /* outside the spine: absent, not zero */
    return 0;                                             /* inside the spine: a suppressed zero */
  }
  function pendingRows() {
    var c = pendingCube(); if (!c) return null;
    var e = edge(c), out = [];
    ['cases_pending', 'matters_pending'].forEach(function (m) {
      if (!pendingHas(m)) return;                        /* the release guard, per metric */
      Object.keys(DOJ_T5[m]).sort().forEach(function (y) {
        var asOf = y + '-09';
        if (asOf > e) return;                            /* never a year the data has not reached */
        ['Plaintiff', 'Defendant', 'Other'].forEach(function (role) {
          var ours = pendingAt(m, asOf, role);
          /* a reconstructed zero RENDERS. Hiding a fault is worse than showing an
             absurd number. Do not guess and do
             not hide. Only a genuinely unavailable figure drops the clause. */
          if (ours === null) return;
          out.push([METRIC_WORDS[m], 'FY' + y, ROLE_WORDS[role], ours, DOJ_T5[m][y][role]]);
        });
        /* the all-roles row, drawn only when all three role rows were, so a total is never
           a sum over a missing part */
        var tot = pendingTotal(m, y);
        if (tot) out.push([METRIC_WORDS[m], 'FY' + y, ROLE_WORDS.All, tot.ours, tot.doj, 'tot']);
      });
    });
    return out.length ? out : null;
  }
  /* ours and DOJ's for all three roles at one 30 September, or null when any one of the
     three is unavailable */
  function pendingTotal(m, y) {
    if (!pendingHas(m) || !DOJ_T5[m][y]) return null;
    var c = pendingCube(); if (!c || (y + '-09') > edge(c)) return null;
    var ours = 0, doj = 0, ok = true;
    ['Plaintiff', 'Defendant', 'Other'].forEach(function (role) {
      var v = pendingAt(m, y + '-09', role);
      if (v === null) ok = false; else { ours += v; doj += DOJ_T5[m][y][role]; }
    });
    return ok ? { ours: ours, doj: doj } : null;
  }
  function wrapTable(html, label) {
    if (!html) return '';
    return '<div class="doc-tblwrap" role="region" tabindex="0" aria-label="' + esc(label) + '">' + html + '</div>';
  }
  function table(kind) {
    if (kind === 'filed-steps') {
      return '<table class="doc-tbl"><caption>Where the difference comes from, case by case</caption>' +
        '<thead><tr><th scope="col">Reason</th><th scope="col">Cases</th></tr></thead><tbody>' +
        FILED_STEPS.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td class="n">' + esc(r[1]) + '</td></tr>'; }).join('') +
        '<tr class="tot"><td>Total difference</td><td class="n">-39,613</td></tr></tbody></table>';
    }
    if (kind === 'civ-flow') {
      var d = civFlowTable(); if (!d) return '';
      return '<table class="doc-tbl"><caption>Civil cases, this site against DOJ’s published table, all districts and all causes</caption>' +
        '<thead><tr><th scope="col">Fiscal year</th><th scope="col">Filed here</th><th scope="col">Filed, DOJ</th>' +
        '<th scope="col">Difference</th><th scope="col">Terminated here</th><th scope="col">Terminated, DOJ</th>' +
        '<th scope="col">Difference</th></tr></thead><tbody>' +
        d.map(function (r) {
          return '<tr><td>' + r.fy + '</td><td class="n">' + fmt(r.ourF) + '</td><td class="n">' + fmt(r.dojF) + '</td>' +
            '<td class="n">' + word(r.ourF / r.dojF) + '</td><td class="n">' + fmt(r.ourT) + '</td>' +
            '<td class="n">' + fmt(r.dojT) + '</td><td class="n">' + word(r.ourT / r.dojT) + '</td></tr>';
        }).join('') + '</tbody></table>';
    }
    if (kind === 'crim-terminated') {
      var ct = crimTerminatedTable(); if (!ct) return '';
      return '<table class="doc-tbl"><caption>Criminal defendants terminated, this site against DOJ’s published table, all districts and all categories</caption>' +
        '<thead><tr><th scope="col">Fiscal year</th><th scope="col">Terminated here</th><th scope="col">Terminated, DOJ</th>' +
        '<th scope="col">Share guilty here</th><th scope="col">Share guilty, DOJ</th></tr></thead><tbody>' +
        ct.map(function (r) {
          return '<tr><td>' + r.fy + '</td><td class="n">' + fmt(r.ourT) + '</td><td class="n">' + fmt(r.dojT) + '</td>' +
            '<td class="n">' + pct(r.ourG) + '</td><td class="n">' + pct(r.dojG) + '</td></tr>';
        }).join('') + '</tbody></table>';
    }
    if (kind === 'pending-cases' || kind === 'pending-matters') {
      var want = kind === 'pending-cases' ? 'Cases pending' : 'Matters pending';
      var PR = (pendingRows() || []).filter(function (r) { return r[0] === want; });
      if (!PR.length) return '';
      return '<table class="doc-tbl"><caption>' + esc(want) + ', this site against DOJ’s published table, all districts and all causes, each as at 30 September</caption>' +
        '<thead><tr><th scope="col">Fiscal year</th><th scope="col">United States role</th>' +
        '<th scope="col">Here</th><th scope="col">DOJ published</th><th scope="col">Difference</th></tr></thead><tbody>' +
        PR.map(function (r) {
          return '<tr' + (r[5] === 'tot' ? ' class="tot"' : '') + '><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td>' +
            '<td class="n">' + fmt(r[3]) + '</td><td class="n">' + fmt(r[4]) + '</td>' +
            '<td class="n">' + word(r[3] / r[4]) + '</td></tr>';
        }).join('') + '</tbody></table>';
    }
    return '';
  }
  /* direction is carried by a WORD, never by a sign or a colour */
  function word(ratio) {
    var d = Math.abs(ratio - 1) * 100;
    if (d < 0.05) return 'the same';
    return d.toFixed(1) + '% ' + (ratio > 1 ? 'above' : 'below');
  }

  /* ── which national cube each entry needs, and nothing more. This IS the lazy
        fetch plan: an entry that needs nothing renders instantly, and an entry that
        needs a cube fetches it on first open and never again in the session.
        Raw / gzipped, measured on the published files:
          lions_cube 5.37 / 0.65 · civil_cube 0.79 / 0.19 · agency_cube 1.48 / 0.27
          civil_agency_cube 1.92 / 0.39 · decl_cat_cube 2.06 / 0.17
          civil_pending_cube 0.56 / 0.08 · civil_agency_pending_cube 1.41 / 0.18 MiB
        Nothing is fetched at page load.                                            */
  var ENTRY_CUBES = {
    'e-dc-only':            ['lions_cube'],
    'e-filed-two':          ['lions_cube'],
    'e-out-doj':            ['lions_cube'],
    'e-doj-3b':             ['lions_cube'],
    'e-doj-t4':             ['civil_cube'],
    'e-doj-t5-cases':       ['civil_pending_cube'],
    'e-pending-entry-date': ['civil_pending_cube'],   /* its table and its first-month clause read the pending cube */
    'e-two-crim':           ['lions_cube', 'agency_cube'],
    'e-cat-overlap':        ['lions_cube'],
    'e-ag-overlap':         ['agency_cube']
  };
  var CUBE_BASE = './data/';   /* the page sits at web/ root, beside data/ */
  var inflight = {};
  function fetchCube(name) {
    if (DATA[name]) return Promise.resolve(true);
    if (inflight[name]) return inflight[name];
    inflight[name] = fetch(CUBE_BASE + name + '_national.csv', { cache: 'reload' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { DATA[name] = parseCube(t); return true; })
      .catch(function () { return false; });   /* fail-safe: no clause, no error text */
    return inflight[name];
  }
  function parseCube(t) {
    var L = t.trim().split(/\r?\n/), H = L[0].split(','), out = new Array(L.length - 1);
    for (var i = 1; i < L.length; i++) {
      var c = L[i].split(','), o = {};
      for (var j = 0; j < H.length; j++) { var v = c[j]; o[H[j]] = /^-?\d+$/.test(v) ? +v : v; }
      out[i - 1] = o;
    }
    return out;
  }

  /* ── THE ANCHOR CONTRACT. */
  var ENTRY_IDS = [
    'e-dc-only', 'e-filed-two', 'e-matter-case', 'e-usao-only',
    'e-out-terminated', 'e-out-count', 'e-out-changed', 'e-out-doj', 'e-out-limits',
    'e-doj-identity',
    'e-doj-3b', 'e-doj-t4', 'e-doj-t5-cases', 'e-pending-entry-date', 'e-two-crim',
    'e-provisional', 'e-not-final', 'e-revision',
    'e-cat-overlap', 'e-ag-overlap', 'e-zero-months', 'e-ratio', 'e-selection',
    'e-cl-imputed', 'e-cl-court', 'e-cl-record-type', 'e-cl-disposition',
    /* the FAQ block, authored in the page. One id each: they used to share id="faq" */
    'e-faq-source', 'e-faq-why', 'e-faq-how-to-use', 'e-faq-how-not-to-use',
    'e-faq-cleaning', 'e-faq-provisional', 'e-faq-categories', 'e-faq-usao',
    'e-faq-topline', 'e-faq-reproduce'
  ];
  var RETIRED = [];   /* ids that once existed. Never remove one from this list. */

  /* ── runtime guard: an entry that needs a cube column that is not there ── */
  function columnPresent(col) {
    var r = rows('civil_cube')[0];
    return !!(r && Object.prototype.hasOwnProperty.call(r, col));
  }
  /* ── THE GUARD, and why it is answered the way it is ──────────────────────
     A gated entry must not render when the series it describes does not exist. On a dashboard the page had already loaded the cube, so the guard was free.  On a standalone page with lazy fetching the cube is never loaded until an entry is opened, so the guard would have answered "absent" forever and the entry could never have appeared. Found by running it, not by reading it.

     The question is only "does this cube have this column", so it is answered by a RANGE request for the first kilobyte, which is the header line. That is the same capability Case Look-Up already depends on for its Parquets. If the host ignores the Range header it returns the whole file instead, which is 0.56 MiB and still correct, so this degrades to slow rather than to wrong. If the    request fails outright the column is treated as ABSENT, which is the
     conservative direction: no claim about data we cannot see. */
  var PROBED = {};
  function probeHeader(name) {
    if (PROBED[name]) return PROBED[name];
    PROBED[name] = fetch(CUBE_BASE + name + '_national.csv', { headers: { Range: 'bytes=0-1023' } })
      .then(function (r) { if (!r.ok && r.status !== 206) throw new Error(r.status); return r.text(); })
      .then(function (t) { return t.split(/\r?\n/)[0].split(','); })
      .catch(function () { return []; });
    return PROBED[name];
  }
  function entryLive(e) {
    if (!e.needsColumn) return true;
    if (pendingCube()) return pendingHas(e.needsColumn);   /* cube already in hand */
    return null;                                           /* unknown: resolved by the probe */
  }

  /* ── render: the page, not a panel ───────────────────────────────────────── */
  var MOUNT = null, FILTER = null, XB = null;

  function mountPage(el, opts) {
    opts = opts || {};
    MOUNT = el; el.className = 'doc-page';

    // If page supplies HTML copy in #doc-copy-html, use it; otherwise build from JS copy structures.
    var pageCopy = (typeof document !== 'undefined') ? document.getElementById('doc-copy-html') : null;
    if (pageCopy) {
      // clone the supplied HTML into the mount point
      el.innerHTML = pageCopy.innerHTML;
      /* and take the source out of the document. It is the copy's source, not a second
         rendering of it: left in place every entry and every published id is on the page
         twice, and an id that appears twice resolves to whichever came first. */
      if (pageCopy.parentNode) pageCopy.parentNode.removeChild(pageCopy);
      // ensure the surface filter and controls exist even when page copy is provided
      if (!el.querySelector('.doc-filter')) {
        var bar = document.createElement('div');
        bar.className = 'doc-filter';
        bar.setAttribute('role', 'group');
        bar.setAttribute('aria-label', HEAD.filterLbl);
        var chips = [['', HEAD.filterAll]].concat(Object.keys(SURFACES).map(function (k) { return [k, SURFACES[k]]; }));
        bar.innerHTML = '<span class="doc-filter-lbl">' + esc(HEAD.filterLbl) + '</span>' +
          chips.map(function (c) { return '<button type="button" class="doc-chip" data-s="' + c[0] + '" aria-pressed="false">' + esc(c[1]) + '</button>'; }).join('');
        // insert the filter bar at the top of the mounted copy (after doc-head if present)
        var head = el.querySelector('.doc-head');
        if (head && head.parentNode) head.parentNode.insertBefore(bar, head.nextSibling);
        else el.insertBefore(bar, el.firstChild);
      }
      if (!el.querySelector('.doc-filter-note')) {
        var note = document.createElement('p'); note.className = 'doc-filter-note'; note.setAttribute('role', 'status');
        var after = el.querySelector('.doc-filter');
        if (after && after.parentNode) after.parentNode.insertBefore(note, after.nextSibling);
        else el.appendChild(note);
      }
      if (!el.querySelector('.doc-expand')) {
        XB = document.createElement('button'); XB.type = 'button'; XB.className = 'doc-expand'; XB.textContent = HEAD.expand;
        XB.setAttribute('aria-expanded', 'false');
        el.appendChild(XB);
      }
      if (!el.querySelector('.doc-stamp')) {
        var stampEl = document.createElement('p');
        stampEl.className = 'doc-stamp';
        stampEl.innerHTML = '<b>' + esc(HEAD.stamp) + stampDate() + '.</b> ' + esc(HEAD.stamp2);
        el.appendChild(stampEl);
      }
      // Immediately render placeholders in the cloned HTML so quoted figures
      // and in-page tables appear without requiring the user to open each entry.
      try {
        // Render the whole mount (for any head-level figures) and each entry.
        // An entry that is still waiting on a cube is NOT settled: its placeholders
        // are left alone here and filled by rerender() once the cube lands.
        renderHtmlEntry(el);
        [].slice.call(el.querySelectorAll('details.doc-entry')).forEach(function(d){
          renderHtmlEntry(d, !(ENTRY_CUBES[d.id] || []).length);
        });
      } catch (e) { /* fail safe: don't break the page if something unexpected */ }
    } else {
      el.innerHTML = '';
      var head = document.createElement('div');
      head.className = 'doc-head';
      head.innerHTML =
        '<p class="doc-stand">' + esc(HEAD.stand) + '</p>' +
        '<p class="doc-stand">' + esc(HEAD.scope) + '</p>';
      el.appendChild(head);

      /* the surface filter. Six chips plus "every dashboard". Client side, hides
         nothing a citation points at: a hash always wins (see applyHash). */
      var bar = document.createElement('div');
      bar.className = 'doc-filter';
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', HEAD.filterLbl);
      var chips = [['', HEAD.filterAll]].concat(Object.keys(SURFACES).map(function (k) { return [k, SURFACES[k]]; }));
      bar.innerHTML = '<span class="doc-filter-lbl">' + esc(HEAD.filterLbl) + '</span>' +
        chips.map(function (c) {
          return '<button type="button" class="doc-chip" data-s="' + c[0] + '" aria-pressed="false">' + esc(c[1]) + '</button>';
        }).join('');
      el.appendChild(bar);

      XB = document.createElement('button');
      XB.type = 'button'; XB.className = 'doc-expand'; XB.textContent = HEAD.expand;
      XB.setAttribute('aria-expanded', 'false');
      el.appendChild(XB);

      var body = document.createElement('div');
      body.className = 'doc-body';
      GROUPS.forEach(function (g) {
        var live = g.entries.filter(function (e) { return entryLive(e) !== false; });
        if (!live.length) return;
        var sec = document.createElement('section');
        sec.className = 'doc-grpsec'; sec.dataset.g = g.id;
        var h = document.createElement('h2'); h.className = 'doc-grp'; h.textContent = g.title;
        sec.appendChild(h);
        live.forEach(function (e) {
          var d = entryEl(e);
          if (entryLive(e) === null) { d.dataset.gated = e.needsColumn; d.hidden = true; }
          sec.appendChild(d);
        });
        body.appendChild(sec);
      });
      el.appendChild(body);

      var st = document.createElement('p');
      st.className = 'doc-stamp';
      st.innerHTML = '<b>' + esc(HEAD.stamp) + stampDate() + '.</b> ' + esc(HEAD.stamp2);
      el.appendChild(st);
    }

    XB = el.querySelector('.doc-expand') || XB;
    XB.addEventListener('click', function () {
      var opening = XB.getAttribute('aria-expanded') !== 'true';
      visibleEntries().forEach(function (d) { d.open = opening; if (opening) hydrate(d); });
      XB.setAttribute('aria-expanded', opening ? 'true' : 'false');
      XB.textContent = opening ? HEAD.collapse : HEAD.expand;
      ping();
    });
    var bar = el.querySelector('.doc-filter');
    if (bar) {
      bar.addEventListener('click', function (ev) {
        var b = ev.target.closest ? ev.target.closest('.doc-chip') : null;
        if (!b) return;
        setFilter(b.dataset.s || null);
      });
    }
    var note = el.querySelector('.doc-filter-note');
    if (note) {
      note.addEventListener('click', function (ev) {
        if (ev.target.tagName === 'BUTTON') setFilter(null);
      });
    }
    el.addEventListener('toggle', function (ev) {
      var d = ev.target;
      if (d && d.classList && d.classList.contains('doc-entry') && d.open) hydrate(d);
      ping();
    }, true);

    resolveGated().then(function () { setFilter(FILTER); applyHash(); });
    setFilter(opts.from && SURFACES[opts.from] ? opts.from : null);
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return el;
  }

  /* one probe per cube, then every gated entry is either revealed or removed.
     Removed, not left hidden: a hidden entry is still in the anchor namespace and
     a citation to it would resolve to something invisible. */
  function resolveGated() {
    var gated = [].slice.call(MOUNT.querySelectorAll('details.doc-entry[data-gated]'));
    if (!gated.length) return Promise.resolve();
    return probeHeader('civil_pending_cube').then(function (cols) {
      gated.forEach(function (d) {
        if (cols.indexOf(d.dataset.gated) >= 0) { d.hidden = false; delete d.dataset.gated; }
        else { d.parentNode.removeChild(d); }
      });
      ping();
    });
  }

  function visibleEntries() {
    return [].slice.call(MOUNT.querySelectorAll('details.doc-entry')).filter(function (d) {
      return d.style.display !== 'none' && !d.hidden;
    });
  }

  function setFilter(surface) {
    FILTER = surface || null;
    var all = [].slice.call(MOUNT.querySelectorAll('details.doc-entry')).filter(function (d) { return !d.hidden; });
    var shown = 0;
    all.forEach(function (d) {
      // Entries explicitly marked static (data-static="1") remain visible
      var isStatic = !!(d.getAttribute && d.getAttribute('data-static') === '1');
      var on = isStatic || !FILTER || (d.dataset.surfaces || '').split(' ').indexOf(FILTER) >= 0;
      d.style.display = on ? '' : 'none';
      if (on) shown++;
    });
    [].slice.call(MOUNT.querySelectorAll('.doc-grpsec')).forEach(function (sec) {
      // Keep any explicitly marked FAQ/static groups visible regardless of filter.
      if (sec.classList && sec.classList.contains('doc-faq')) { sec.style.display = ''; return; }
      var any = [].slice.call(sec.querySelectorAll('details.doc-entry')).some(function (d) { return d.style.display !== 'none' && !d.hidden; });
      sec.style.display = any ? '' : 'none';
    });
    [].slice.call(MOUNT.querySelectorAll('.doc-chip')).forEach(function (b) {
      b.setAttribute('aria-pressed', (b.dataset.s || null) === FILTER ? 'true' : 'false');
      b.classList.toggle('on', (b.dataset.s || null) === FILTER);
    });
    var note = MOUNT.querySelector('.doc-filter-note');
    if (FILTER) {
      note.textContent = HEAD.filterCount(shown, all.length, SURFACES[FILTER]) + ' ';
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'doc-linkish';
      b.textContent = HEAD.filterClear + all.length + '.';
      note.appendChild(b);
    } else { note.textContent = ''; }
    ping();
  }

  /* a citation always wins over a filter, and a retired one is answered rather
     than scrolled to nothing */
  function applyHash() {
    var id = (location.hash || '').replace(/^#/, '');
    if (!id) return;
    if (RETIRED.indexOf(id) >= 0) { retiredNotice(id); return; }
    var d = MOUNT.querySelector('#' + id.replace(/[^a-zA-Z0-9_-]/g, ''));
    if (!d) { if (/^e-/.test(id)) retiredNotice(id); return; }
    if (FILTER && (d.dataset.surfaces || '').split(' ').indexOf(FILTER) < 0) setFilter(null);
    d.open = true; hydrate(d);
    var sum = d.querySelector('summary');
    if (sum) { try { sum.focus(); } catch (x) {} }
    ping();
  }
  function retiredNotice(id) {
    var n = MOUNT.querySelector('.doc-retired') || document.createElement('p');
    n.className = 'doc-retired'; n.setAttribute('role', 'status');
    n.textContent = HEAD.retired(id);
    if (!n.parentNode) MOUNT.insertBefore(n, MOUNT.firstChild);
    ping();
  }

  /* ── lazy figures: nothing is fetched until an entry that needs one is opened ── */
  function rerender(d) {
    var e = entryById(d.id), b = d.querySelector('.doc-ebody');
    if (e && b) { b.innerHTML = entryBody(e); return; }
    // If the entry was authored as HTML in the page, process its placeholders.
    if (d) renderHtmlEntry(d, true);
  }
  function hydrate(d) {
    if (d.dataset.hydrated === '1' || d.dataset.hydrating === '1') return;
    var cubes = ENTRY_CUBES[d.id] || [];
    if (!cubes.length) { d.dataset.hydrated = '1'; return; }
    var need = cubes.filter(function (n) { return !has(n); });
    /* the cube may already be in hand, fetched for another entry, so an entry with
       no outstanding need still re-renders once: its clauses were built empty. */
    if (!need.length) { d.dataset.hydrated = '1'; rerender(d); ping(); return; }
    d.dataset.hydrating = '1';
    var b = d.querySelector('.doc-ebody');
    var ld = document.createElement('p');
    ld.className = 'doc-loading'; ld.setAttribute('role', 'status'); ld.textContent = HEAD.figLoading;
    b.appendChild(ld);
    Promise.all(need.map(fetchCube)).then(function () {
      d.dataset.hydrating = ''; d.dataset.hydrated = '1';
      if (ld.parentNode) ld.parentNode.removeChild(ld);   /* the wait is over either way */
      rerender(d);                            /* clauses appear, or stay absent */
      ping();
    });
  }
  function entryById(id) {
    var f = null;
    GROUPS.forEach(function (g) { g.entries.forEach(function (e) { if (e.id === id) f = e; }); });
    return f;
  }

  /* Render an entry that was provided as static HTML in the page.
     `settled` says every cube this entry needs is in hand (or has failed), so a
     placeholder that still cannot be filled never will be and is removed. Called
     without it - at mount, before any cube is fetched - nothing is removed: the
     placeholder waits for rerender(), which is the only thing that can fill it. */
  function renderHtmlEntry(d, settled) {
    if (!d) return;
    var b = d.querySelector('.doc-ebody') || d;
    // tables: placeholders for table kinds
    var tables = [].slice.call(b.querySelectorAll('[data-table]'));
    tables.forEach(function (tb) {
      var kind = tb.dataset.table;
      var html = table(kind);
      if (!html) { if (settled) { tb.parentNode && tb.parentNode.removeChild(tb); } return; }
      /* in .doc-tblwrap, as the GROUPS path and reading.css both have it: the wrapper
         is the horizontal scroll container, and without it a seven-column table
         scrolls the whole page sideways at 390. */
      var ent = tb.closest ? tb.closest('details.doc-entry') : null;
      var sum = ent && ent.querySelector('summary');
      tb.innerHTML = wrapTable(html, (sum ? sum.textContent.trim() : kind) + ', table, scrollable sideways');
    });

    // clauses: elements that should only appear when all keys are available
    var clauses = [].slice.call(b.querySelectorAll('[data-clause-keys]'));
    clauses.forEach(function (cl) {
      var keys = (cl.dataset.clauseKeys || '').split(/\s*,\s*|\s+/).filter(function (x) { return !!x; });
      var ok = true, vals = {};
      keys.forEach(function (k) { var f = figure(k); if (!f) ok = false; else vals[k] = f; });
      if (!ok) { if (settled) { cl.parentNode && cl.parentNode.removeChild(cl); } return; }
      [].slice.call(cl.querySelectorAll('[data-fig]')).forEach(function (sp) {
        var key = sp.dataset.fig;
        if (!key || !vals[key]) return;
        sp.innerHTML = esc(vals[key].v);
        sp.classList.add('doc-fig'); if (vals[key].quoted) sp.classList.add('doc-q');
      });
    });
    // standalone figures
    [].slice.call(b.querySelectorAll('[data-fig]')).forEach(function (sp) {
      if (sp.closest('[data-clause-keys]')) return; // already handled
      var key = sp.dataset.fig;
      if (!key) return;
      var f = figure(key);
      if (!f) { sp.style.display = 'none'; return; }
      sp.innerHTML = esc(f.v); sp.classList.add('doc-fig'); if (f.quoted) sp.classList.add('doc-q');
    });
  }

  function stampDate() {
    var p = REVISED.split('-');
    return p[1] + '-' + p[2] + '-' + p[0];
  }

  function entryBody(e) {
    var html = '<p class="doc-applies">' + esc(HEAD.applies) +
      esc(e.surfaces.map(function (k) { return SURFACES[k]; }).join(' \u00b7 ')) + '</p>';
    e.body.forEach(function (blk) {
      if (typeof blk === 'string') {
        var r = renderText(blk);
        if (r.html.trim()) html += '<p>' + r.html + '</p>';
      } else if (blk.table) {
        html += wrapTable(table(blk.table), e.title + ', table, scrollable sideways');
      } else if (blk.src) {
        html += '<p class="doc-src">' + esc(blk.src) + '</p>';
      }
    });
    return html;
  }

  function entryEl(e) {
    var d = document.createElement('details');
    d.className = 'doc-entry'; d.id = e.id;
    d.dataset.surfaces = e.surfaces.join(' ');
    var s = document.createElement('summary');
    s.className = 'doc-esum'; s.id = e.id + '-sum';
    s.textContent = e.title;
    d.appendChild(s);
    var b = document.createElement('div');
    b.className = 'doc-ebody';
    b.innerHTML = entryBody(e);
    d.appendChild(b);
    return d;
  }

  function ping() { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }

  /* ── entry points: a plain link, on every surface ─────────────────────────
     An earlier design needed a scroll, a focus move and a transient "it moved" line,
     because the notes were elsewhere on the same page and a Framer auto-height
     iframe cannot scroll itself. A standalone page needs none of it: the browser
     navigates and resolves the fragment. That machinery is deleted, not carried. */
  var PAGE = 'reading-the-data.html';
  function href(entryId, base) {
    return (base || '') + PAGE + (entryId ? '#' + entryId : '');
  }

  window.LIONS_DOC = {
    REVISED: REVISED, PROSE_SHA: PROSE_SHA, COPY_SHA: COPY_SHA,
    HEAD: HEAD, GROUPS: GROUPS, SURFACES: SURFACES,
    QUOTED: QUOTED, LIVE: LIVE,
    ENTRY_IDS: ENTRY_IDS, RETIRED: RETIRED, ENTRY_CUBES: ENTRY_CUBES, PAGE: PAGE,
    supply: function (n, r) { DATA[n] = r; },
    setBase: function (b) { CUBE_BASE = b; },
    mountPage: mountPage, setFilter: setFilter, href: href, _probe: probeHeader,
    figure: figure, _table: table, _civFlow: civFlowTable, _caRange: caRange,
    _pending: pendingRows, _pendingAt: pendingAt, _pendingHas: pendingHas, DOJ_T5: DOJ_T5,
    _has: has
  };
})();
