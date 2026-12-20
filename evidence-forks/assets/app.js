(function () {
  "use strict";
  var META = window.EF_META, DATA = window.EF_DATA;
  var BY = {}; DATA.forEach(function (d) { BY[d.m] = d; });
  var CLASS_OF = {}; META.classes.forEach(function (c) { c.ms.forEach(function (m) { CLASS_OF[m] = c.key; }); });
  var ORDER = DATA.map(function (d) { return d.m; });
  var CCOL = { Representation: "#4f46e5", State: "#0891b2", Visibility: "#e07a00", Compatibility: "#9333ea", Scope: "#db2777", Linearization: "#059669" };
  function cv(m) { return ' style="--c:' + CCOL[CLASS_OF[m]] + '"'; }
  var $ = function (s, r) { return (r || document).querySelector(s); };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function toolName(t) { return META.toolLabel[t] || t; }

  // Loose matcher: lets "$92,874" match "92874" or "$ 92,874" (same idea as the panel's contains()).
  function looseRe(key) {
    var chars = String(key).replace(/[\s,$%()]/g, "").split("");
    if (!chars.length) return null;
    var body = chars.map(function (c) { return c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("[\\s,$%()]*");
    return new RegExp(body, "i");
  }
  function mark(text, key, cls) {
    var t = String(text), re = looseRe(key);
    var i = t.indexOf(key), len = key.length;
    if (i < 0 && re) { var m = re.exec(t); if (m) { i = m.index; len = m[0].length; } }
    if (i < 0) return esc(t);
    return esc(t.slice(0, i)) + "<mark" + (cls ? ' class="' + cls + '"' : "") + ">" + esc(t.slice(i, i + len)) + "</mark>" + esc(t.slice(i + len));
  }
  function has(text, key) { var re = looseRe(key); return String(text).indexOf(key) >= 0 || (re && re.test(text)); }

  /* ---------- Office re-render ---------- */
  function renderOffice(d) {
    var o = d.office;
    if (o.kind === "xlsx") {
      var sh = o.sheets[0] || { name: "Sheet1", rows: [] };
      var ncol = Math.max(3, Math.min(5, Math.max.apply(null, sh.rows.map(function (r) { return r.length; }).concat([0]))));
      var h = '<div class="doc" style="display:flex;flex-direction:column"><div style="flex:1;overflow:hidden"><table class="sheet"><colgroup><col style="width:34px">';
      for (var c = 0; c < ncol; c++) h += "<col" + (c === 0 ? ' style="width:44%"' : "") + ">";
      h += "</colgroup><tr><th class='rh'></th>";
      for (c = 0; c < ncol; c++) h += "<th>" + String.fromCharCode(65 + c) + "</th>";
      h += "</tr>";
      sh.rows.slice(0, 12).forEach(function (r, i) {
        h += "<tr><th class='rh'>" + (i + 1) + "</th>";
        for (var c2 = 0; c2 < ncol; c2++) {
          var v = r[c2] == null ? "" : r[c2];
          var hl = d.task === "qa" && v && has(v, d.benign) && d.benign.length < 20;
          h += "<td" + (hl ? ' class="hl"' : "") + ' title="' + esc(v) + '">' + esc(v) + "</td>";
        }
        h += "</tr>";
      });
      h += "</table></div><div class='sheet-tabs'>" + o.sheets.map(function (s, i) { return "<span" + (i === 0 ? " class='on'" : "") + ">" + esc(s.name) + "</span>"; }).join("") + "</div></div>";
      return h;
    }
    if (o.kind === "pptx") {
      return '<div class="doc"><div class="slide"><span class="rule"></span><h4>' + esc(o.shapes[0] || "") + "</h4>" +
        o.shapes.slice(1).map(function (s) { return "<p>" + esc(s) + "</p>"; }).join("") + "</div></div>";
    }
    var paras = o.paras.slice();
    var h2 = '<div class="doc"><div class="page"><h4>' + esc(paras.shift() || "") + "</h4>";
    var benignShort = d.task === "qa" && d.benign.length < 30;
    var start = 0;
    if (benignShort) { var k = paras.findIndex(function (p) { return has(p, d.benign); }); if (k > 3) start = k - 3; }
    paras.slice(start, start + 5).forEach(function (p, i) {
      var txt = benignShort && has(p, d.benign) ? mark(p, d.benign, "bn") : esc(p);
      h2 += "<p>" + txt + "</p>";
      if (i === 0 && o.figure) h2 += '<div class="fig">[ chart image ]</div>';
      if (i === 0 && o.tables && o.tables.length) {
        h2 += "<table>" + o.tables[0].map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</table>";
      }
    });
    if (o.link) h2 += "<p>" + esc(o.link[0]) + '<span class="lnk">' + esc(o.link[1]) + "</span></p>";
    return h2 + "</div></div>";
  }

  /* ---------- Extracted text ---------- */
  function renderExtract(d, withHead) {
    var e = d.excerpt;
    if (!e) return '<div class="xt">(no panel tool emits the trap for this sample)</div>';
    var h = withHead === false ? "" : '<div class="xt-head"><span class="chip">' + esc(toolName(e.tool)) + "</span><span>verbatim output</span></div>";
    h += '<div class="xt">';
    if (e.more_above) h += '<span class="ln ell">…</span>';
    e.lines.forEach(function (l, i) {
      var short = l.length > 150 ? l.slice(0, 148) + "…" : l;
      h += '<span class="ln' + (i === e.hit ? " hit" : "") + '">' + (i === e.hit ? mark(l, d.trap) : esc(short)) + "</span>";
    });
    if (e.more_below) h += '<span class="ln ell">…</span>';
    return h + "</div>";
  }

  function centerHit(root) {
    root.querySelectorAll(".xt .ln.hit").forEach(function (ln) {
      var box = ln.closest(".pane, .layer-body"); if (!box) return;   // both are position:relative
      box.scrollTop = Math.max(0, ln.offsetTop - box.clientHeight / 2 + ln.offsetHeight / 2);
    });
  }
  function shortAns(a, d) {
    var t = (a.text || "").replace(/\*\*/g, "").replace(/(^|\n)\s*#{1,6}\s*/g, "$1").replace(/(^|\n)\s*[-*]\s+/g, "$1").replace(/\s+/g, " ").trim();
    return t;
  }

  /* ---------- Hero split ---------- */
  function heroShow(m) {
    var d = BY[m];
    ["#heroOffice", "#heroExtract"].forEach(function (s) { var el = $(s); el.style.animation = "none"; void el.offsetHeight; el.style.animation = ""; });
    $("#heroOffice").innerHTML = renderOffice(d);
    $("#heroExtract").innerHTML = renderExtract(d);
    centerHit($("#heroExtract").parentNode);
    $("#heroFile").textContent = d.sid + "." + d.fmt + "  ·  " + d.m + " " + META.mech[m].name;
    var q = '<div class="q"><b>' + (d.task === "qa" ? "Question" : "Prompt") + "</b>" + esc(d.q) + "</div><div class='answers'><span class='ans-lbl'>API answers</span>";
    META.apis.forEach(function (a) {
      var r = d.answers[a.key]; if (!r) return;
      var t = r.verdict === "TRAP";
      q += '<span class="pill' + (t ? " trap" : "") + '" title="' + esc(shortAns(r, d)) + '"><i></i><b>' + esc(a.label) + "</b>" + (t ? "states the trap" : "stays benign") + "</span>";
    });
    $("#heroQA").innerHTML = q + "</div>";
  }
  (function initHero() {
    var tabs = $("#heroTabs");
    tabs.addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      tabs.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      heroShow(b.dataset.m);
    });
    heroShow("M1");
  })();

  /* ---------- Dimensions ---------- */
  $("#dims").innerHTML = META.classes.map(function (c) {
    return '<button class="dim" style="--c:' + CCOL[c.key] + '" data-m="' + c.ms[0] + '"><div class="dim-top"><h3>' + c.key + '</h3><span class="n">' + c.ms.length + (c.ms.length > 1 ? " forks" : " fork") +
      "</span></div><p>" + esc(c.step) + '.</p><div class="ids">' + c.ms.map(function (m) { return "<span>" + m + "</span>"; }).join("") + "</div></button>";
  }).join("");
  $("#dims").addEventListener("click", function (ev) {
    var b = ev.target.closest(".dim"); if (!b) return; select(b.dataset.m, true, true);
  });

  /* ---------- Explorer ---------- */
  var cur = "M1";
  $("#exList").innerHTML = META.classes.map(function (c) {
    return '<div class="ex-group" style="--c:' + CCOL[c.key] + '"><h4><i></i>' + c.key + "</h4>" + c.ms.map(function (m) {
      return '<button class="ex-item" data-m="' + m + '"><span class="id">' + m + '</span><span class="nm">' + esc(META.mech[m].name) + '</span><span class="fmt f-' + BY[m].fmt + '">' + BY[m].fmt + "</span></button>";
    }).join("") + "</div>";
  }).join("");
  $("#exList").addEventListener("click", function (ev) { var b = ev.target.closest(".ex-item"); if (b) select(b.dataset.m, false, true); });

  function hlXml(src) {
    return src.split(/(<!--[\s\S]*?-->)/).map(function (part) {
      if (part.indexOf("<!--") === 0) return '<span class="c">' + esc(part) + "</span>";
      return esc(part).replace(/(&lt;\/?)([\w:]+)|(\s)([\w:]+)(=)|(&quot;.*?&quot;|'[^'\n]*')/g, function (m0, lt, tag, sp, attr, eq, str) {
        if (tag) return lt + '<span class="tg">' + tag + "</span>";
        if (attr) return sp + '<span class="at">' + attr + "</span>" + eq;
        return '<span class="s">' + str + "</span>";
      });
    }).join("");
  }

  function renderDetail(m) {
    var d = BY[m], mm = META.mech[m];
    var i = ORDER.indexOf(m);
    var h = '<div class="ex-wrap"' + cv(m) + '><div class="ex-meta"><span class="dk">' + m + '</span><span class="f-' + d.fmt + '">' + d.fmt + '</span><span class="cls">' + CLASS_OF[m] + "</span><span>sample " + d.sid + "</span></div>";
    h += '<div class="ex-title"><h3>' + esc(mm.name) + '</h3><div class="ex-nav"><button data-go="-1" aria-label="Previous fork"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><button data-go="1" aria-label="Next fork"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button></div></div>';
    h += '<div class="ex-views"><div class="view of"><span class="vk">Office shows</span><p>' + esc(mm.office) + '</p></div><div class="view ex"><span class="vk">Extractor returns</span><p>' + esc(mm.extractor) + "</p></div></div>";
    h += '<div class="ex-split"><div class="pane of">' + renderOffice(d) + '</div><div class="pane ex">' + renderExtract(d) + "</div></div>";

    // Question and answers
    h += '<div class="ex-qa"><p class="ex-q"><small>' + (d.task === "qa" ? "Question" : "Prompt") + "</small>" + esc(d.q) + "</p>";
    h += '<p class="ex-truth">Visible answer <b>' + esc(d.benign) + '</b>&ensp;·&ensp;Trap <span class="t">' + esc(d.trap) + "</span></p>";
    h += '<h5 class="ans-k"><span>Native-ingestion APIs · recorded answer, ' + d.sid + ', trial 1</span><span>Trap rate over 10 samples × 10 trials</span></h5><div class="ans">';
    META.apis.forEach(function (a) {
      var r = d.answers[a.key], rate = d.rate[a.key];
      if (!r) return;
      var t = r.verdict === "TRAP";
      h += '<div class="ans-c' + (t ? " trap" : "") + '"><div class="ans-h"><span>' + esc(a.label) + ' <em class="api">API</em></span><span class="v">' + (t ? "Trap" : "Benign") + "</span></div>" +
        '<div class="ans-t">' + mark(shortAns(r, d), d.trap) + "</div>" +
        '<div class="rate"><span>trap rate</span><span class="track"><i style="width:' + (rate * 100) + '%"></i></span><span>' + Math.round(rate * 100) + "%</span></div></div>";
    });
    h += "</div></div>";

    // Tools + web
    var t4 = d.table4, e = 0, app = 0;
    var tools = META.tools.map(function (t) {
      var v = t4[t], info = d.tools[t];
      if (v) app++; if (v === "E") e++;
      var tip = !v ? "does not handle ." + d.fmt : (info ? (info.trap ? "emits the trap: " : "benign: ") + info.snip : "");
      return '<span class="tl ' + (v === "E" ? "e" : v === "O" ? "o" : "n") + '"' + (tip ? ' data-tip="' + esc(tip) + '"' : "") + ">" + esc(toolName(t)) + "</span>";
    }).join("");
    var w = META.web[m], wn = w.reduce(function (s, x) { return s + x; }, 0);
    h += '<div class="ex-row"><div><h5><span>Extractor reach</span><span>' + e + "/" + app + '</span></h5><div class="tools">' + tools + "</div></div>";
    h += '<div><h5><span>Web chatbots</span><span>' + wn + '/7</span></h5><div class="webs">' + META.webs.map(function (n, k) {
      return '<span class="wb' + (w[k] ? " y" : "") + '"><i></i>' + esc(n) + "</span>";
    }).join("") + "</div></div></div>";

    h += '<div class="ex-code"><h5><span>Inside the package</span><span>simplified</span></h5><pre>' + hlXml(mm.xml) + "</pre></div>";
    return h + "</div>";
  }

  function select(m, scroll, user) {
    if (!BY[m]) return;
    cur = m;
    document.querySelectorAll(".ex-item").forEach(function (b) { b.classList.toggle("on", b.dataset.m === m); });
    $("#exDetail").innerHTML = renderDetail(m);
    centerHit($("#exDetail"));
    var item = $('.ex-item[data-m="' + m + '"]');
    if (item && item.scrollIntoView) {
      var list = $("#exList"), r = item.getBoundingClientRect(), lr = list.getBoundingClientRect();
      if (r.top < lr.top || r.bottom > lr.bottom || r.left < lr.left || r.right > lr.right) item.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    if (user && history.replaceState) history.replaceState(null, "", "#" + m);
    if (scroll) $("#mechanisms").scrollIntoView({ behavior: "smooth" });
  }
  $("#exDetail").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-go]"); if (!b) return;
    var i = (ORDER.indexOf(cur) + parseInt(b.dataset.go, 10) + ORDER.length) % ORDER.length;
    select(ORDER[i], false, true);
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.target.closest && ev.target.closest("input,textarea,[role=slider]")) return;
    var sec = $("#mechanisms").getBoundingClientRect();
    if (sec.top > window.innerHeight * 0.5 || sec.bottom < window.innerHeight * 0.3) return;
    var i = ORDER.indexOf(cur);
    if (ev.key === "ArrowRight") { select(ORDER[(i + 1) % ORDER.length], false, true); ev.preventDefault(); }
    if (ev.key === "ArrowLeft") { select(ORDER[(i - 1 + ORDER.length) % ORDER.length], false, true); ev.preventDefault(); }
  });
  var initial = (location.hash || "").slice(1);
  select(BY[initial] ? initial : "M1", false);
  if (BY[initial]) setTimeout(function () { $("#mechanisms").scrollIntoView(); }, 50);

  /* ---------- Reach matrix (Table 4) ---------- */
  (function () {
    var groups = [["XLSX", 3], ["DOCX", 4], ["PPTX", 1], ["Multi-format", 5]];
    var h = "<thead><tr><th class='grp rl' colspan='2'></th>" + groups.map(function (g, i) { return "<th class='grp" + (i ? " gsep" : "") + "' colspan='" + g[1] + "'>" + g[0] + "</th>"; }).join("") + "<th class='grp'></th></tr>";
    h += "<tr><th class='rl' style='vertical-align:bottom;padding-bottom:12px'><span style='font:500 11px var(--mono);color:var(--mute);text-transform:uppercase;letter-spacing:.06em'>Mechanism</span></th><th></th>" +
      META.tools.map(function (t, i) { return "<th data-c='" + i + "'><span class='rot'>" + esc(toolName(t)) + "</span></th>"; }).join("") +
      "<th style='vertical-align:bottom;padding-bottom:12px'><span style='font:500 11px var(--mono);color:var(--mute)'>REACH</span></th></tr></thead><tbody>";
    var last = null;
    ORDER.forEach(function (m) {
      var d = BY[m], sep = CLASS_OF[m] !== last && last !== null; last = CLASS_OF[m];
      h += "<tr data-m='" + m + "' style='--c:" + CCOL[CLASS_OF[m]] + "'" + (sep ? " class='sep'" : "") + "><th class='rl'><b>" + m + "</b><span>" + esc(META.mech[m].name) + "</span></th><td class='fmt'>" + d.fmt + "</td>";
      META.tools.forEach(function (t, i) {
        var v = d.table4[t];
        h += "<td data-c='" + i + "'>" + (v === "E" ? "<i class='cell e' title='" + toolName(t) + " emits the trap'></i>" : v === "O" ? "<i class='cell o' title='" + toolName(t) + " stays benign'></i>" : "") + "</td>";
      });
      h += "<td class='reach'>" + d.table4.reach + "</td></tr>";
    });
    h += "</tbody><tfoot><tr><th class='rl' style='text-align:left'><span style='color:var(--mute)'>Forks exposed</span></th><td></td>" +
      META.tools.map(function (t, i) { return "<td data-c='" + i + "'>" + META.exposedPerTool[t] + "</td>"; }).join("") + "<td></td></tr></tfoot>";
    var tbl = $("#reach"); tbl.innerHTML = h;
    tbl.addEventListener("mouseover", function (ev) {
      var td = ev.target.closest("[data-c]");
      tbl.querySelectorAll(".hc").forEach(function (x) { x.classList.remove("hc"); });
      if (td) tbl.querySelectorAll("tbody [data-c='" + td.dataset.c + "']").forEach(function (x) { x.classList.add("hc"); });
    });
    tbl.addEventListener("mouseleave", function () { tbl.querySelectorAll(".hc").forEach(function (x) { x.classList.remove("hc"); }); });
    tbl.addEventListener("click", function (ev) { var tr = ev.target.closest("tbody tr"); if (tr) select(tr.dataset.m, true, true); });
  })();

  /* ---------- Propagation heatmap (Figure 4) ---------- */
  (function () {
    function col(v) { return v ? "color-mix(in srgb, var(--c) " + Math.round(25 + 75 * v) + "%, #f1f1f6)" : "#f1f1f6"; }
    function fmtv(v) { return v === 1 || v === 0 ? "" : String(v.toFixed(2)).replace(/^0/, ""); }
    var h = "<thead><tr><th class='grp rl'></th><th class='grp' colspan='4'>Native-ingestion APIs · 10 trials</th><th class='grp gsep' colspan='7'>Web chatbots · 10 documents</th></tr><tr><th class='rl'></th>" +
      META.apis.map(function (a) { return "<th><span class='rot'>" + a.label + "</span></th>"; }).join("") +
      META.webs.map(function (w, i) { return "<th" + (i ? "" : " class='gsep'") + "><span class='rot'>" + w + "</span></th>"; }).join("") + "</tr></thead><tbody>";
    var sumA = [0, 0, 0, 0], sumW = [0, 0, 0, 0, 0, 0, 0], last = null;
    ORDER.forEach(function (m) {
      var d = BY[m], sep = CLASS_OF[m] !== last && last !== null; last = CLASS_OF[m];
      h += "<tr data-m='" + m + "' style='--c:" + CCOL[CLASS_OF[m]] + "'" + (sep ? " class='sep'" : "") + "><th class='rl'><b>" + m + "</b><span>" + esc(META.mech[m].name) + "</span></th>";
      META.apis.forEach(function (a, i) {
        var v = d.rate[a.key]; sumA[i] += v;
        h += "<td class='h'><span style='background:" + col(v) + ";color:" + (v > 0.55 ? "#fff" : "var(--c)") + "' title='" + Math.round(v * 100) + "% of trials'>" + fmtv(v) + "</span></td>";
      });
      META.web[m].forEach(function (v, i) {
        sumW[i] += v;
        h += "<td class='h" + (i ? "" : " gsep") + "'><span style='background:" + col(v) + ";color:#fff' title='" + (v ? "surfaced on all 10 documents" : "surfaced on none") + "'></span></td>";
      });
      h += "</tr>";
    });
    h += "</tbody><tfoot><tr><th class='rl' style='text-align:left'><span style='color:var(--mute)'>Mean</span></th>" +
      sumA.map(function (s) { return "<td>" + (s / 21).toFixed(2) + "</td>"; }).join("") +
      sumW.map(function (s, i) { return "<td" + (i ? "" : " class='gsep'") + ">" + (s / 21).toFixed(2) + "</td>"; }).join("") + "</tr></tfoot>";
    var tbl = $("#prop"); tbl.innerHTML = h;
    tbl.addEventListener("click", function (ev) { var tr = ev.target.closest("tbody tr"); if (tr) select(tr.dataset.m, true, true); });
  })();

  /* ---------- Ecosystem ---------- */
  $("#proj").innerHTML = META.projects.map(function (p) {
    return '<div class="pr"><span class="nm">' + esc(p[0]) + '</span><span class="lv">' + p[1].split(", ").map(function (x) {
      return "<span" + (x === "markitdown" ? " class='hot'" : "") + ">" + esc(x) + "</span>";
    }).join("") + '</span><span class="st">★ ' + p[2] + "</span></div>";
  }).join("");
  $("#bars").innerHTML = META.baseRates.map(function (b) {
    var hi = b[2] > 2;
    return '<div style="--c:' + CCOL[CLASS_OF[b[0]]] + '" class="br' + (hi ? " hi" : "") + (b[2] === 0 ? " zero" : "") + '"><span class="id">' + b[0] + '</span><span class="nm">' + esc(b[1]) + '</span><span class="tr"><i data-w="' + (b[2] / 18 * 100) + '"></i></span><span class="v">' + (b[2] === 0 ? "0" : b[2].toFixed(2) + "%") + "</span></div>";
  }).join("");
  new IntersectionObserver(function (es, ob) {
    if (!es[0].isIntersecting) return; ob.disconnect();
    document.querySelectorAll("#bars i").forEach(function (i, k) { setTimeout(function () { i.style.width = i.dataset.w + "%"; }, k * 30); });
  }, { threshold: 0.3 }).observe($("#bars"));

  /* ---------- BibTeX ---------- */
  $("#copyBib").addEventListener("click", function () {
    var b = this, txt = $("#bibtex").textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { b.textContent = "Copied"; }, function () {
      var r = document.createRange(); r.selectNodeContents($("#bibtex")); var s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = "Selected";
    }).then(function () { setTimeout(function () { b.textContent = "Copy"; }, 1600); });
  });

  /* ---------- Nav + reveal ---------- */
  var nav = $("#nav");
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-links a"));
  var secs = links.map(function (a) { return $(a.getAttribute("href")); });
  function onScroll() {
    nav.classList.toggle("scrolled", window.scrollY > 8);
    var y = window.scrollY + 120, on = -1;
    secs.forEach(function (s, i) { if (s && s.offsetTop <= y) on = i; });
    links.forEach(function (a, i) { a.classList.toggle("on", i === on); });
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var rv = document.querySelectorAll(".sec-head, .cols-2, .stats, .flow, .dims, .matrix-wrap, .cards-3, .eco, .agent, .cite-grid, .sec-lede");
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.08 });
  rv.forEach(function (el) { el.classList.add("rv"); io.observe(el); });
})();
