/* ================= viewer (deck + flipbook) ================= */
var V = { open: false, type: null, ch: 0, key: null, i: 0, images: [], title: "", sub: "", labels: [], mark: null };

function closeViewer() {
  V.open = false;
  viewer.classList.remove("open");
  viewer.innerHTML = "";
  viewer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  var h = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (h[0] === "ch" && (h[2] === "deck" || h[2] === "book")) { location.hash = "#/ch/" + h[1]; return; }
  if (h[0] === "book") { location.hash = "#/"; return; }
  route();
}

function openDeck(chId, key) {
  var ch = CH[chId]; if (!ch) return;
  var d = ch.decks.filter(function (x) { return x.key === key; })[0]; if (!d) return;
  var imgs = []; for (var n = 1; n <= d.count; n++) imgs.push(deckImg(d.key, n));
  V = { open: true, type: "deck", ch: chId, key: key, i: 0, images: imgs, title: d.title, sub: d.src, labels: [], mark: d.count - 1, zoom: 1 };
  renderViewer();
}

function openMemo(chId) {
  var u = MEMO.units[chId] || { page: 1 };
  var imgs = []; for (var n = 1; n <= MEMO.pages; n++) imgs.push(memoImg(n));
  V = { open: true, type: "deck", ch: 0, key: "memo", i: Math.max(0, u.page - 1), images: imgs, title: MEMO.title, sub: MEMO.src, labels: [], mark: null, zoom: 1 };
  renderViewer();
}

function openSheet(which, page) {
  var S = SHEETS[which]; if (!S) return;
  var imgs = []; for (var n = 1; n <= S.pages; n++) imgs.push(sheetImg(S.key, n));
  V = { open: true, type: "deck", ch: 0, key: "sheet", i: Math.max(0, Math.min((page || 1) - 1, S.pages - 1)), images: imgs, title: S.title, sub: S.src, labels: [], mark: null, zoom: 1 };
  renderViewer();
}

function openProject() {
  V = { open: true, type: "deck", ch: 0, key: "project", i: 0, images: [PROJECT.img], title: PROJECT.title, sub: PROJECT.src, labels: [], mark: null, zoom: 1 };
  renderViewer();
}

function openImages(title, sub, images, start) {
  V = { open: true, type: "deck", ch: 0, key: "map", i: Math.max(0, Math.min(start || 0, images.length - 1)), images: images, title: title, sub: sub, labels: [], mark: null, zoom: 1, fitWidth: true };
  renderViewer();
}

function openBook(chId) {
  var from, to, title, sub;
  if (chId === 0) { from = 1; to = SITE.pages; title = "الكتاب كامل — " + SITE.bookTitle; sub = SITE.pages + " صفحة"; }
  else { var ch = CH[chId]; from = ch.book.from; to = ch.book.to; title = "صفحات الكتاب — الفصل " + chId; sub = "الكتاب " + ch.book.printed; }
  var imgs = [], labels = [];
  for (var p = from; p <= to; p++) { imgs.push(bookImg(p)); labels.push(printedPage(p)); }
  V = { open: true, type: "book", ch: chId, key: null, i: 0, images: imgs, title: title, sub: sub, labels: labels, mark: chId ? imgs.length - 1 : null, zoom: 1 };
  if (chId) { var c = chP(chId); if (c.book && c.book < imgs.length - 1) V.i = c.book; }
  renderViewer();
}

function bookCounter() {
  var lab = V.labels[V.i] || "";
  var book = lab.replace("ص ", "");
  if (!book || lab === "غلاف الفصل") return "الصفحة " + (V.i + 1) + " من " + V.images.length;
  return "<b>صفحة الكتاب " + book + "</b> <span>· " + (V.i + 1) + " من " + V.images.length + " في الفصل</span>";
}

function renderViewer() {
  if (V.ch) viewer.setAttribute("data-ch", V.ch); else viewer.removeAttribute("data-ch");
  document.body.style.overflow = "hidden";
  viewer.classList.add("open");
  viewer.setAttribute("aria-hidden", "false");
  var isBook = V.type === "book";
  var tabs = "";
  if (V.type === "deck" && V.ch) {
    tabs = CH[V.ch].decks.map(function (d) {
      return '<a class="vbtn" style="' + (d.key === V.key ? "background:var(--acc);border-color:var(--acc);color:#08120f" : "") + '" href="#/ch/' + V.ch + '/deck/' + d.key + '">' + d.title + '</a>';
    }).join("");
  }
  var counter = isBook ? bookCounter() : ((V.key === "memo" || V.key === "sheet" || V.key === "map") ? ("صفحة " + (V.i + 1) + " من " + V.images.length) : ("شريحة " + (V.i + 1) + " من " + V.images.length));

  viewer.innerHTML =
    '<div class="vhead"><div><div class="vt">' + V.title + '</div><div class="vs">' + V.sub + '</div></div>' +
    '<div class="spacer"></div>' + tabs +
    '<button class="vbtn" id="v-thumb">الصور المصغرة</button>' +
    '<button class="vbtn" id="v-close">إغلاق ✕</button></div>' +
    '<div class="vstage" id="v-stage">' +
    '<button class="arrow prev" id="v-prev" title="السابق">›</button>' +
    '<div class="page-wrap" id="page-wrap"><img id="v-img" src="' + V.images[V.i] + '" alt=""></div>' +
    '<button class="arrow next" id="v-next" title="التالي">‹</button>' +
    '</div>' +
    '<div class="vfoot">' +
    '<button class="vbtn" id="v-prevb">→ السابق</button>' +
    '<span class="counter" id="v-counter">' + counter + '</span>' +
    '<button class="vbtn" id="v-nextb">التالي ←</button>' +
    '<span class="vsep"></span>' +
    '<input type="number" id="v-page" class="vnum" min="1" max="' + V.images.length + '" value="' + (V.i + 1) + '">' +
    '<span class="small" id="v-pagetotal">من ' + V.images.length + '</span>' +
    '<button class="vbtn" id="v-goto">اذهب</button>' +
    '<span class="vsep"></span>' +
    '<button class="vbtn" id="v-zoomout" title="تصغير">− تصغير</button>' +
    '<button class="vbtn" id="v-zoomfit">ملاءمة</button>' +
    '<button class="vbtn" id="v-zoomin" title="تكبير">+ تكبير</button>' +
    '<span class="small" id="v-zoomval">100%</span>' +
    '<input type="range" id="v-range" min="0" max="' + (V.images.length - 1) + '" value="' + V.i + '">' +
    '</div>' +
    '<div class="thumbs-bar" id="v-thumbs" style="display:none"></div>';

  document.getElementById("v-close").onclick = function () { closeViewer(); };
  document.getElementById("v-prev").onclick = function () { move(-1); };
  document.getElementById("v-next").onclick = function () { move(1); };
  document.getElementById("v-range").oninput = function () { jump(+this.value); };
  document.getElementById("v-prevb").onclick = function () { move(-1); };
  document.getElementById("v-nextb").onclick = function () { move(1); };
  document.getElementById("v-goto").onclick = function () { var n = parseInt(document.getElementById("v-page").value, 10); if (n) jump(Math.min(Math.max(1, n), V.images.length) - 1); };
  document.getElementById("v-page").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); var n = parseInt(this.value, 10); if (n) jump(Math.min(Math.max(1, n), V.images.length) - 1); } });
  document.getElementById("v-zoomin").onclick = function () { setZoom(V.zoom + 0.25); };
  document.getElementById("v-zoomout").onclick = function () { setZoom(V.zoom - 0.25); };
  document.getElementById("v-zoomfit").onclick = function () { setZoom(1); };
  var thumbs = document.getElementById("v-thumbs");
  thumbs.innerHTML = V.images.map(function (src, i) {
    return '<img loading="lazy" src="' + src + '" data-thumb="' + i + '" class="' + (i === V.i ? "on" : "") + '">';
  }).join("");
  thumbs.onclick = function (e) { var t = e.target.getAttribute("data-thumb"); if (t != null) jump(+t); };
  document.getElementById("v-thumb").onclick = function () { thumbs.style.display = thumbs.style.display === "none" ? "flex" : "none"; };
  if (V.fitWidth) { var stg = document.getElementById("v-stage"); if (stg) stg.classList.add("tall"); }
  var img = document.getElementById("v-img");
  img.onload = applyFit;
  if (img.complete) applyFit();
}

function setZoom(z) {
  V.zoom = Math.min(6, Math.max(1, Math.round(z * 100) / 100));
  applyFit();
}

function applyFit() {
  var st = document.getElementById("v-stage"), img = document.getElementById("v-img"), wrap = document.getElementById("page-wrap");
  if (!st || !img || !wrap || !img.naturalWidth) return;
  var pad = 8;
  var sw = st.clientWidth - pad * 2, sh = st.clientHeight - pad * 2;
  var ar = img.naturalWidth / img.naturalHeight;
  var w, h;
  if (V.fitWidth) { w = sw; h = w / ar; }
  else { w = Math.min(sw, sh * ar); h = w / ar; }
  w = Math.floor(w * V.zoom); h = Math.floor(h * V.zoom);
  wrap.style.width = w + "px"; wrap.style.height = h + "px";
  img.style.width = "100%"; img.style.height = "100%";
  var zoomed = V.zoom > 1.001 || (V.fitWidth && h > st.clientHeight);
  st.style.overflowY = zoomed ? "auto" : "hidden";
  st.style.overflowX = "hidden";
  st.style.alignItems = zoomed ? "flex-start" : "center";
  var fit = document.getElementById("v-zoomfit");
  if (fit) fit.textContent = zoomed ? Math.round(V.zoom * 100) + "%" : "ملاءمة";
  var zv = document.getElementById("v-zoomval");
  if (zv) zv.textContent = Math.round(V.zoom * 100) + "%";
  st.classList.toggle("zoomed", zoomed);
}

function panBy(dx, dy) {
  var st = document.getElementById("v-stage"); if (!st) return;
  st.scrollLeft += dx; st.scrollTop += dy;
}

window.addEventListener("resize", function () { if (V.open && V.type !== "pdf") applyFit(); });

function updateViewer() {
  var img = document.getElementById("v-img"); if (!img) return;
  img.onload = applyFit;
  img.src = V.images[V.i];
  document.getElementById("v-range").value = V.i;
  var pi = document.getElementById("v-page"); if (pi) pi.value = V.i + 1;
  document.getElementById("v-counter").innerHTML = V.type === "book"
    ? bookCounter()
    : ((V.key === "memo" || V.key === "sheet" || V.key === "map") ? ("صفحة " + (V.i + 1) + " من " + V.images.length) : ("شريحة " + (V.i + 1) + " من " + V.images.length));
  var th = document.getElementById("v-thumbs");
  if (th) { for (var i = 0; i < th.children.length; i++) { th.children[i].className = (i === V.i ? "on" : ""); } }
  if (V.type === "book" && V.ch) {
    var c = chP(V.ch);
    if ((c.book || 0) < V.i) { c.book = V.i; saveP(); }
  }
  if (V.type === "deck" && V.ch && V.i === V.mark) { chP(V.ch).decks[V.key] = true; saveP(); }
}

function move(d) {
  var next = V.i + d;
  if (next < 0 || next >= V.images.length) return;
  if (V.type === "book") {
    var wrap = document.getElementById("page-wrap");
    var cur = document.getElementById("v-img");
    var layer = document.createElement("div");
    layer.className = "flip-layer " + (d > 0 ? "next" : "prev");
    var im = document.createElement("img"); im.src = cur.src;
    im.style.width = "100%"; im.style.height = "100%";
    layer.appendChild(im); wrap.appendChild(layer);
    setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 470);
  }
  V.i = next;
  updateViewer();
}
function jump(i) { if (i === V.i) return; V.i = i; updateViewer(); }

/* keyboard + swipe */
document.addEventListener("keydown", function (e) {
  if (PV.open) {
    var tag = (document.activeElement || {}).tagName;
    if (tag === "INPUT" || tag === "SELECT") return;
    if (e.key === "Escape") { closePdf(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); pdfGo(PV.page + 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); pdfGo(PV.page - 1); }
    return;
  }
  if (!V.open) return;
  if (e.key === "Escape") { closeViewer(); }
  else if (e.key === "ArrowLeft" || e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); move(1); }
  else if (e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); move(-1); }
});
var tx = 0, ty = 0, pinch0 = 0, pinchZ = 1, pan0 = null, moved = false;
function touchDist(t) {
  var dx = t[0].clientX - t[1].clientX, dy = t[0].clientY - t[1].clientY;
  return Math.sqrt(dx * dx + dy * dy) || 1;
}
document.addEventListener("touchstart", function (e) {
  if (!V.open) return;
  if (e.touches.length === 2) { pinch0 = touchDist(e.touches); pinchZ = V.zoom; pan0 = null; return; }
  tx = e.touches[0].clientX; ty = e.touches[0].clientY;
  moved = false;
  if (V.zoom > 1.001) pan0 = { x: tx, y: ty };
}, { passive: true });
document.addEventListener("touchmove", function (e) {
  if (!V.open) return;
  if (e.touches.length === 2) {
    if (e.cancelable) e.preventDefault();
    if (!pinch0) { pinch0 = touchDist(e.touches); pinchZ = V.zoom; }
    setZoom(pinchZ * touchDist(e.touches) / pinch0);
    moved = true;
    return;
  }
  if (pan0 && V.zoom > 1.001) {
    if (e.cancelable) e.preventDefault();
    panBy(pan0.x - e.touches[0].clientX, pan0.y - e.touches[0].clientY);
    pan0 = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    moved = true;
  }
}, { passive: false });
document.addEventListener("touchend", function (e) {
  if (!V.open) return;
  if (e.touches.length === 0) { pinch0 = 0; pan0 = null; }
  if (moved) { moved = false; return; }
  var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (V.zoom > 1.001) return;
  if (Math.abs(dx) < 45 || Math.abs(dy) > Math.abs(dx)) return;
  move(dx < 0 ? 1 : -1);
}, { passive: true });

/* mouse drag to pan when zoomed */
document.addEventListener("mousedown", function (e) {
  if (!V.open || V.zoom <= 1.001) return;
  var st = document.getElementById("v-stage");
  if (!st || !st.contains(e.target)) return;
  var sx = e.clientX, sy = e.clientY;
  function mv(ev) { panBy(sx - ev.clientX, sy - ev.clientY); sx = ev.clientX; sy = ev.clientY; }
  function up() { document.removeEventListener("mousemove", mv); document.removeEventListener("mouseup", up); }
  document.addEventListener("mousemove", mv); document.addEventListener("mouseup", up);
});

/* ================= PDF mode (native viewer in our chrome) ================= */
var PV = { open: false, file: null, pages: 0, page: 1, zoom: "page-width", title: "", note: "", idx: null, loading: false, results: [], ri: 0 };

var PDF_NOTE = "وضع PDF: للبحث وتحديد النص والتكبير — والتقليب بحركة الصفحة موجود في وضع الصور. التنقل هنا بيعيد تحميل الملف، فأسهم العارض نفسه أسرع للقراءة المتصلة. لو المتصفح مش عارض الملف جوه الصفحة، اضغط «فتح في تاب جديد».";

function openPdf(o) {
  if (V.open) { V.open = false; }
  PV = { open: true, file: o.file, pages: o.pages, page: Math.min(Math.max(1, o.page || 1), o.pages), zoom: "page-width", title: o.title || "PDF", note: o.note || "", idx: null, loading: false, results: [], ri: 0 };
  renderPdf();
}

function renderPdf() {
  document.body.style.overflow = "hidden";
  viewer.classList.add("open");
  viewer.setAttribute("aria-hidden", "false");
  viewer.innerHTML =
    '<div class="vhead"><div><div class="vt">' + PV.title + '</div><div class="vs">' + pdfPath(PV.file) + '</div></div>' +
    '<div class="spacer"></div>' +
    '<a class="vbtn" id="pdf-new" target="_blank" rel="noopener" href="' + pdfURL(PV.file, PV.page, PV.zoom) + '">فتح في تاب جديد ↗</a>' +
    '<a class="vbtn" download href="' + pdfPath(PV.file) + '">حفظ الملف</a>' +
    '<button class="vbtn" id="v-close">إغلاق ✕</button></div>' +
    '<div class="pdfnote">' + PDF_NOTE + '</div>' +
    '<div class="pdftools">' +
      '<button class="vbtn" data-pdfnav="-1">→ السابق</button>' +
      '<span class="pcounter" id="pdfcounter">صفحة ' + PV.page + ' من ' + PV.pages + '</span>' +
      '<button class="vbtn" data-pdfnav="1">التالي ←</button>' +
      '<span class="psep"></span>' +
      '<input id="pdfpage" class="pinput" type="number" min="1" max="' + PV.pages + '" value="' + PV.page + '">' +
      '<button class="vbtn" data-pdfgo="1">اذهب</button>' +
      '<select id="pdfzoom" class="pinput">' +
        '<option value="page-width">عرض الصفحة</option>' +
        '<option value="page-fit">الصفحة كاملة</option>' +
        '<option value="125">تكبير 125%</option>' +
        '<option value="150">تكبير 150%</option>' +
        '<option value="200">تكبير 200%</option>' +
      '</select>' +
      '<span class="psep"></span>' +
      '<input id="pdfq" class="pinput psearch" type="search" placeholder="ابحث في الملف (عربي أو إنجليزي)…">' +
      '<button class="vbtn" data-pdfsearch="1">بحث</button>' +
    '</div>' +
    '<div class="sres" id="pdfres"></div>' +
    '<div class="pdfwrap"><iframe id="pdframe" title="PDF"></iframe><div class="pdfload" id="pdfload">جاري فتح الصفحة…</div></div>';

  document.getElementById("v-close").onclick = function () { closePdf(); };
  var frame = document.getElementById("pdframe");
  frame.onload = function () { var l = document.getElementById("pdfload"); if (l) l.style.display = "none"; };
  document.getElementById("pdfzoom").onchange = function () { PV.zoom = this.value; pdfGo(PV.page); };
  document.getElementById("pdfq").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); doPdfSearch(); } });
  document.getElementById("pdfpage").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); var n = parseInt(this.value, 10); if (n) pdfGo(n); } });
  pdfGo(PV.page, true);
}

function pdfGo(page, first) {
  page = Math.min(Math.max(1, page), PV.pages);
  PV.page = page;
  var c = document.getElementById("pdfcounter"); if (c) c.textContent = "صفحة " + page + " من " + PV.pages;
  var pi = document.getElementById("pdfpage"); if (pi) pi.value = page;
  var nl = document.getElementById("pdf-new"); if (nl) nl.href = pdfURL(PV.file, page, PV.zoom);
  var f = document.getElementById("pdframe");
  if (f) {
    var l = document.getElementById("pdfload");
    if (l) l.style.display = "flex";
    f.src = pdfPath(PV.file) + "?p=" + page + "&z=" + PV.zoom + "#page=" + page + "&zoom=" + PV.zoom;
  }
}

function closePdf() {
  PV.open = false;
  viewer.classList.remove("open");
  viewer.innerHTML = "";
  viewer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function normAr(s) {
  return (s || "")
    .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\u061C\u0640\u064B-\u0652\u0670\u06D6-\u06ED]/g, "")
    .replace(/أل/g, "لأ").replace(/إل/g, "لإ").replace(/آل/g, "لآ")
    .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .toLowerCase()
    .replace(/\s+/g, " ").trim();
}

function loadPdfIndex(cb) {
  if (PV.idx) { cb(); return; }
  var old = document.getElementById("pdf-idx");
  if (old) old.parentNode.removeChild(old);
  var s = document.createElement("script");
  s.id = "pdf-idx";
  s.src = pdfIndexPath(PV.file);
  s.onload = function () { PV.idx = window.SIDX || []; cb(); };
  s.onerror = function () { PV.idx = []; cb(); };
  document.body.appendChild(s);
}

function doPdfSearch() {
  var q = document.getElementById("pdfq").value;
  var res = document.getElementById("pdfres");
  if (!q.trim()) { res.innerHTML = ""; return; }
  res.innerHTML = '<span class="small" style="color:#8d99a3">بيدور…</span>';
  loadPdfIndex(function () {
    var terms = normAr(q).split(" ").filter(Boolean);
    if (!terms.length) { res.innerHTML = ""; return; }
    var hits = [], emptyPages = 0;
    for (var i = 0; i < PV.idx.length; i++) {
      var txt = normAr(PV.idx[i]);
      if (!txt) { emptyPages++; continue; }
      var all = true;
      for (var t = 0; t < terms.length; t++) { if (txt.indexOf(terms[t]) === -1) { all = false; break; } }
      if (all) hits.push(i + 1);
    }
    PV.results = hits; PV.ri = 0;
    if (!hits.length) {
      res.innerHTML = '<span class="sno">مفيش نتائج لـ«' + q + '»' + (emptyPages === PV.idx.length ? ' — الملف ده شرائح مصوّرة بدون نص قابل للبحث' : '') + '</span>';
      return;
    }
    res.innerHTML = '<span class="scount">' + hits.length + ' صفحة فيها «' + q + '»:</span> ' +
      hits.slice(0, 14).map(function (p) {
        return '<button class="schip" data-gopage="' + p + '">ص ' + p + '</button>';
      }).join(" ") + (hits.length > 14 ? ' <span class="small">…و' + (hits.length - 14) + ' غيرها</span>' : '');
    pdfGo(hits[0]);
    var btns = res.querySelectorAll("[data-gopage]");
    for (var k = 0; k < btns.length; k++) {
      btns[k].onclick = (function (b) { return function () { pdfGo(parseInt(b.getAttribute("data-gopage"), 10)); }; })(btns[k]);
    }
  });
}

/* ================= routing ================= */
function setNav(k) {
  var links = document.querySelectorAll(".nav a");
  for (var i = 0; i < links.length; i++) {
    var t = links[i].getAttribute("data-nav");
    links[i].className = (t === k || (k === "ch" && t === "home")) ? "on" : "";
  }
}

function route(keepScroll) {
  var h = location.hash.replace(/^#\/?/, "");
  var parts = h.split("/").filter(Boolean);
  V.open = false; PV.open = false; viewer.classList.remove("open"); viewer.innerHTML = ""; document.body.style.overflow = "";
  if (parts[0] === "dr-sahar") { viewDrSahar(); setNav("dr"); window.scrollTo(0, 0); return; }
  if (parts[0] === "summary" || parts[0] === "yara") {
    viewSheet(parts[0]);
    setNav(parts[0] === "summary" ? "summary" : "yara");
    window.scrollTo(0, 0);
    if (parts[1]) { openSheet(parts[0], parseInt(parts[1], 10) || 1); }
    return;
  }
  if (parts[0] === "path") { viewPath(); setNav("path"); window.scrollTo(0, 0); return; }
  if (parts[0] === "files") { viewFiles(); setNav("files"); window.scrollTo(0, 0); return; }
  if (parts[0] === "book") { viewHome(); setNav("home"); openBook(0); return; }
  if (parts[0] === "ch") {
    var id = parseInt(parts[1], 10);
    if (parts[2] === "quiz") { viewBank(id, parts[3]); setNav("ch"); window.scrollTo(0, 0); return; }
    if (parts[2] === "answer") { viewAnswer(id, parts[3]); setNav("ch"); return; }
    viewChapter(id); setNav("ch");
    if (parts[2] === "deck") { openDeck(id, parts[3]); return; }
    if (parts[2] === "book") { openBook(id); return; }
    window.scrollTo(0, 0);
    return;
  }
  if (parts.length && history.replaceState) {
    history.replaceState(null, "", location.pathname + location.search + "#/");
  }
  viewHome(); setNav("home"); window.scrollTo(0, 0);
}

/* ================= delegated events ================= */
document.addEventListener("click", function (e) {
  var sc = e.target.closest ? e.target.closest("[data-scroll]") : null;
  if (sc) { var el = document.getElementById(sc.getAttribute("data-scroll")); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
  var sh = e.target.closest ? e.target.closest("[data-sheetopen]") : null;
  if (sh) {
    e.preventDefault();
    var sp = sh.getAttribute("data-sheetopen").split(":");
    openSheet(sp[0], parseInt(sp[1], 10) || 1);
    return;
  }
  var mo = e.target.closest ? e.target.closest("[data-memoopen]") : null;
  if (mo) { e.preventDefault(); openMemo(parseInt(mo.getAttribute("data-memoopen"), 10) || 0); return; }
  var pd = e.target.closest ? e.target.closest("[data-pdfopen],[data-pdfnav],[data-pdfgo],[data-pdfsearch]") : null;
  if (pd) {
    if (pd.hasAttribute("data-pdfnav")) { pdfGo(PV.page + parseInt(pd.getAttribute("data-pdfnav"), 10)); return; }
    if (pd.hasAttribute("data-pdfgo")) { var n = parseInt(document.getElementById("pdfpage").value, 10); if (n) pdfGo(n); return; }
    if (pd.hasAttribute("data-pdfsearch")) { doPdfSearch(); return; }
    if (pd.hasAttribute("data-pdfopen")) {
      openPdf({
        file: pd.getAttribute("data-pdfopen"),
        pages: parseInt(pd.getAttribute("data-pdfpages"), 10) || 1,
        page: parseInt(pd.getAttribute("data-pdfpage"), 10) || 1,
        title: pd.getAttribute("data-pdftitle") || "PDF"
      });
      return;
    }
  }
  var t = e.target.closest ? e.target.closest("[data-done],[data-opt],[data-quiz],[data-open]") : null;
  if (!t) return;
  if (t.hasAttribute("data-done")) {
    var id = parseInt(t.getAttribute("data-ch"), 10);
    chP(id).summary = true; saveP();
    t.className = "btn btn-ghost"; t.textContent = "✓ اتقرا";
    var pill = document.querySelector('.pill');
    if (pill) pill.classList.add("done");
    return;
  }
  if (t.hasAttribute("data-opt")) { if (QS.checked) return; QS.sel = parseInt(t.getAttribute("data-opt"), 10); renderQuizBody(CH[QS.id]); return; }
  if (t.hasAttribute("data-quiz")) { quizAction(t.getAttribute("data-quiz"), CH[QS.id]); return; }
  if (t.getAttribute("data-open") === "project") { openProject(); return; }
});

window.addEventListener("hashchange", function () { route(); });
route();

