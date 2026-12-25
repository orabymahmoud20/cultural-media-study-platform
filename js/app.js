/* ================= progress ================= */
var LS = "cmc_progress_v1";
var P = { ch: {} };
try { var raw = localStorage.getItem(LS); if (raw) { P = JSON.parse(raw) || { ch: {} }; } } catch (e) { P = { ch: {} }; }
if (!P.ch) P.ch = {};
function saveP() { try { localStorage.setItem(LS, JSON.stringify(P)); } catch (e) {} }
function chP(id) { P.ch[id] = P.ch[id] || {}; P.ch[id].decks = P.ch[id].decks || {}; return P.ch[id]; }
function hasDecks(ch) { return !!(ch.decks && ch.decks.length); }
function stepState(id) {
  var c = chP(id), ch = CH[id];
  return {
    summary: !!c.summary,
    decks: hasDecks(ch) ? ch.decks.every(function (d) { return !!c.decks[d.key]; }) : true,
    book: (c.book || 0) >= bookCount(ch) - 1,
    quiz: bankDone(id)
  };
}
function stepKeys(ch) { return hasDecks(ch) ? ["summary", "decks", "book", "quiz"] : ["summary", "book", "quiz"]; }
function pct(id) {
  var s = stepState(id), ks = stepKeys(CH[id]), n = 0;
  ks.forEach(function (k) { if (s[k]) n++; });
  return Math.round(n / ks.length * 100);
}

var app = document.getElementById("app");
var viewer = document.getElementById("viewer");

var CH_COLOR = { 1: "#12695c", 2: "#3d5a8a", 3: "#7b4a6a", 4: "#9a5a2e" };
var CH_SOFT = { 1: "#e6f0ed", 2: "#e8edf6", 3: "#f4eaf0", 4: "#f8eee5" };

var ICON = {
  summary: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h16M4 12h11M4 18h7"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M19 18v3H6.5A2.5 2.5 0 0 1 4 18.5"/></svg>',
  quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 1 1 3.4 2.5c-.6.2-.9.7-.9 1.3v.4"/><circle cx="12" cy="17" r=".9" fill="currentColor" stroke="none"/></svg>',
  slides: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 4l13 8-13 8z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>'
};

function setCh(id) {
  if (id) document.body.setAttribute("data-ch", id); else document.body.removeAttribute("data-ch");
}

/* ================= home ================= */
function salawatBand() {
  var phrase = 'صلى الله على النبي محمد';
  var one = '';
  for (var i = 0; i < 12; i++) one += '<span class="mq-item">' + phrase + '<i class="mq-sep">\u2022</i></span>';
  return '<div class="mq" role="marquee" aria-label="صلى الله على النبي محمد">' +
    '<div class="mq-track"><span class="mq-grp">' + one + '</span>' +
    '<span class="mq-grp" aria-hidden="true">' + one + '</span></div></div>';
}

function viewHome() {
  setCh(null);
  document.title = SITE.title;
  var cards = CHAPTERS.map(function (ch) {
    var p = pct(ch.id), st = stepState(ch.id);
    var done = p === 100 ? "خلصت ✓" : (p > 0 ? p + "% خلصت" : "لسه ما بدأتش");
    return '<div class="chcard" style="--c:' + CH_COLOR[ch.id] + '">' +
      '<div class="cn">' + ch.id + '</div>' +
      '<div class="cinfo"><h3>' + ch.title + '</h3><div class="cmeta">الكتاب ص ' + ch.book.printed + (bankTotal(ch.id) ? ' · ' + bankTotal(ch.id) + ' سؤال' : '') + '</div></div>' +
      '<div class="cprog"><div class="bar"><i style="width:' + p + '%"></i></div><span>' + done + '</span></div>' +
      '<div class="cgo"><a class="btn btn-sm" href="#/ch/' + ch.id + '">' + ICON.arrow + 'افتح الفصل</a></div>' +
      '</div>';
  }).join("");

  app.innerHTML =
    '<section class="hero"><div class="eyebrow">منصة مذاكرة المادة</div>' +
    '<h1>' + SITE.course + '</h1>' +
    '<p>كل فصل في مكان واحد: ملخص من صفحات الكتاب، صفحات الكتاب بتتقلب، وأسئلة على كل فصل بإجاباتها وأرقام صفحاتها.</p>' +
    '<div class="acts"><a class="btn btn-primary btn-lg" href="#/path">' + ICON.play + 'ابدأ المذاكرة</a>' +
    '<a class="btn btn-ghost btn-lg" href="#/files">' + ICON.pdf + 'الملفات</a></div>' +
    '<div class="stats"><span><b>4</b> فصول</span><span><b>' + SITE.pages + '</b> صفحة كتاب</span>' +
      (bankAllTotal() ? '<span><b>' + bankAllTotal() + '</b> سؤال</span>' : '') +
      (essayAllTotal() ? '<span><b>' + essayAllTotal() + '</b> مقالي</span>' : '') + '</div>' +
    '</section>' +
    salawatBand() +
    '<section class="sec"><div class="sec-head"><h2>الفصول</h2><span class="hint">بالترتيب اللي في الكتاب</span></div><div class="cards">' + cards + '</div></section>' +
    '<section class="sec"><div class="sec-head"><h2>مراجعة سريعة</h2><span class="hint">الكتاب كله في صفحة</span></div><div class="cards">' +
    '<div class="chcard" style="--c:#9a6a1f"><div class="cn">' + ICON.summary + '</div>' +
    '<div class="cinfo"><h3>' + FULL_SUMMARY.title + '</h3><div class="cmeta">الفصول الأربعة في ملخص واحد</div></div>' +
    '<div class="cgo"><a class="btn btn-sm" href="#/all">' + ICON.arrow + 'افتح</a></div></div>' +
    '<div class="chcard" style="--c:#a4342a"><div class="cn">' + ICON.quiz + '</div>' +
    '<div class="cinfo"><h3>' + EXAM_MAP.title + '</h3><div class="cmeta">إيه اللي داخل وإيه اللي مش داخل</div></div>' +
    '<div class="cgo"><a class="btn btn-sm" href="#/exam-map">' + ICON.arrow + 'افتح</a></div></div>' +
    '</div></section>' +
    '<section class="sec"><div class="sec-head"><h2>الكتاب</h2><span class="hint">' + SITE.pages + ' صفحة</span></div>' +
    '<div class="deckrow"><img class="thumb" loading="lazy" src="' + bookImg(7) + '" alt="">' +
    '<div class="dinfo"><b>الكتاب كامل — ' + SITE.bookTitle + '</b><span>' + SITE.pages + ' صفحة · من الغلاف للمراجع</span></div>' +
    '<div class="dacts"><a class="btn btn-primary btn-sm" href="#/book">' + ICON.play + 'قلّب الكتاب</a>' +
    '<button class="btn btn-ghost btn-sm" data-pdfopen="book" data-pdfpages="' + BOOK_PDF.pages + '" data-pdfpage="1" data-pdftitle="الكتاب — PDF">' + ICON.pdf + 'PDF</button></div></div></section>';
}

/* ================= files ================= */
function fileRow(icon, title, sub, actions) {
  return '<div class="frow"><div class="ficon">' + icon + '</div><div class="finfo"><b>' + title + '</b><span>' + sub + '</span></div><div class="facts">' + actions + '</div></div>';
}
function viewFiles() {
  setCh(null);
  document.title = "الملفات — " + SITE.course;
  var bookRow = fileRow(ICON.book, "الكتاب — " + SITE.bookTitle, SITE.pages + " صفحة · من الغلاف للمراجع",
    '<a class="btn btn-ghost btn-sm" href="#/book">' + ICON.play + 'تقليب</a>' +
    '<button class="btn btn-primary btn-sm" data-pdfopen="book" data-pdfpages="' + BOOK_PDF.pages + '" data-pdfpage="1" data-pdftitle="الكتاب — PDF">' + ICON.pdf + 'PDF</button>');

  var groups = CHAPTERS.map(function (ch) {
    var rows = fileRow(ICON.book, "صفحات الكتاب — الفصل " + ch.id, "ص " + ch.book.printed + " · " + bookCount(ch) + " صفحة",
      '<a class="btn btn-ghost btn-sm" href="#/ch/' + ch.id + '/book">' + ICON.play + 'تقليب</a>' +
      '<button class="btn btn-ghost btn-sm" data-pdfopen="book" data-pdfpages="' + BOOK_PDF.pages + '" data-pdfpage="' + ch.book.from + '" data-pdftitle="الكتاب — الفصل ' + ch.id + '">' + ICON.pdf + 'PDF</button>');
    rows += fileRow(ICON.summary, "ملخص الفصل " + ch.id, ch.title,
      '<a class="btn btn-ghost btn-sm" href="#/ch/' + ch.id + '">' + ICON.play + 'افتح</a>');
    if (INFO_PAGES[ch.id]) {
      var ip = INFO_PDF[ch.id];
      rows += fileRow(ICON.summary, "إنفوجرافيك الفصل " + ch.id, INFO_PAGES[ch.id] + " صفحات بالحجم الكامل",
        '<button class="btn btn-ghost btn-sm" data-info="' + ch.id + '">' + ICON.play + 'افتح</button>' +
        (ip ? '<button class="btn btn-ghost btn-sm" data-pdfopen="' + ip.file + '" data-pdfpages="' + ip.pages + '" data-pdfpage="1" data-pdftitle="إنفوجرافيك الفصل ' + ch.id + ' — PDF A3">' + ICON.pdf + 'PDF A3</button>' : ''));
    }
    (ch.decks || []).forEach(function (d) {
      var dp = DECK_PDF[d.key] || { file: "", pages: d.count, start: 1 };
      rows += fileRow(ICON.slides, d.title, (d.src || "") + " · " + d.count + " شريحة",
        '<a class="btn btn-ghost btn-sm" href="#/ch/' + ch.id + '/deck/' + d.key + '">' + ICON.play + 'شاهد</a>' +
        '<button class="btn btn-ghost btn-sm" data-pdfopen="' + dp.file + '" data-pdfpages="' + dp.pages + '" data-pdfpage="1" data-pdftitle="' + d.title.replace(/"/g, "&quot;") + '">' + ICON.pdf + 'PDF</button>');
    });
    rows += fileRow(ICON.quiz, "أسئلة الفصل " + ch.id, bankTotal(ch.id) + " سؤال · " + essayCount(ch.id) + " مقالي",
      '<a class="btn btn-ghost btn-sm" href="#/ch/' + ch.id + '/quiz/tf">' + ICON.play + 'ابدأ</a>');
    return '<div class="filegroup" style="--c:' + CH_COLOR[ch.id] + ';--acc:' + CH_COLOR[ch.id] + ';--acc-soft:' + CH_SOFT[ch.id] + '"><div class="ghead"><span class="dot"></span><h3>الفصل ' + ch.id + ' — ' + ch.title + '</h3><span class="gsub">' + bookCount(ch) + ' صفحة</span></div>' + rows + '</div>';
  }).join("");

  var reviewRows = fileRow(ICON.summary, FULL_SUMMARY.title, FULL_SUMMARY.sub,
      '<a class="btn btn-primary btn-sm" href="#/all">' + ICON.play + 'افتح</a>') +
    fileRow(ICON.pdf, EXAM_MAP.title, "إنفوجراف — إيه اللي داخل وإيه اللي مش داخل",
      '<a class="btn btn-ghost btn-sm" href="#/exam-map">' + ICON.play + 'افتح</a>' +
      '<button class="btn btn-ghost btn-sm" data-pdfopen="' + EXAM_MAP.pdf.file + '" data-pdfpages="' + EXAM_MAP.pdf.pages + '" data-pdfpage="1" data-pdftitle="خريطة الامتحان — PDF">' + ICON.pdf + 'PDF</button>');

  app.innerHTML =
    '<div class="chhero"><div class="crumb"><a href="#/">الفصول</a> / الملفات</div><h1>كل ملفات المادة</h1><div class="en" style="text-align:right">Book · Chapters</div></div>' +
    '<div class="filegroup"><div class="ghead"><span class="dot" style="background:var(--acc)"></span><h3>مراجعة</h3></div>' + reviewRows + '</div>' +
    '<div class="filegroup"><div class="ghead"><span class="dot" style="background:var(--acc)"></span><h3>الكتاب</h3></div>' + bookRow + '</div>' +
    groups;
}

/* ================= study path ================= */
function viewPath() {
  setCh(null);
  document.title = "خطة المذاكرة — " + SITE.course;
  var names = { summary: "الملخص", decks: "البرزنتيشن", book: "صفحات الكتاب", quiz: "الأسئلة" };
  app.innerHTML =
    '<div class="chhero"><div class="crumb"><a href="#/">الفصول</a> / خطة المذاكرة</div><h1>خطة المذاكرة</h1>' +
    '<div class="hrow"><div class="hm">امشي على الفصول بالترتيب. جوه كل فصل: الملخص ← صفحات الكتاب ← الأسئلة. علامة ✓ بتفضل محفوظة.</div></div></div>' +
    CHAPTERS.map(function (ch) {
      var st = stepState(ch.id);
      return '<div class="pathch" style="--c:' + CH_COLOR[ch.id] + '"><div class="ph"><h3>' + ch.id + '. ' + ch.title + '</h3><span class="pct">' + pct(ch.id) + '%</span><a class="btn btn-ghost btn-sm" href="#/ch/' + ch.id + '">افتح</a></div>' +
        '<div class="psteps">' + stepKeys(ch).map(function (k) { return '<div class="pstep ' + (st[k] ? "on" : "") + '">' + (st[k] ? "✓ " : "") + names[k] + '</div>'; }).join("") + '</div></div>';
    }).join("");
}

/* ================= chapter ================= */
function deckPanel(ch, badge) {
  if (!hasDecks(ch)) return "";
  var rows = ch.decks.map(function (d) {
    var dp = DECK_PDF[d.key] || { file: "", pages: d.count, start: 1 };
    return '<div class="deckrow"><img class="thumb" loading="lazy" src="' + deckImg(d.key, 1) + '" alt="">' +
      '<div class="dinfo"><b>' + d.title + (chP(ch.id).decks[d.key] ? ' <span class="pref">تم ✓</span>' : '') + '</b><span>' + d.count + ' شريحة · ' + (d.src || "") + '</span></div>' +
      '<div class="dacts"><a class="btn btn-primary btn-sm" href="#/ch/' + ch.id + '/deck/' + d.key + '">' + ICON.play + 'شاهد</a>' +
      '<button class="btn btn-ghost btn-sm" data-pdfopen="' + dp.file + '" data-pdfpages="' + dp.pages + '" data-pdfpage="' + (dp.start || 1) + '" data-pdftitle="' + d.title.replace(/"/g, "&quot;") + '">' + ICON.pdf + 'PDF</button></div></div>';
  }).join("");
  var total = ch.decks.reduce(function (a, d) { return a + d.count; }, 0);
  return '<section class="panel" id="deck"><h2><span class="badge">' + badge + '</span> البرزنتيشن</h2>' +
    '<div class="sub">' + ch.decks.length + ' ملف — ' + total + ' شريحة. بتتقلب بحركة الشريحة، وفي وضع PDF للبحث.</div>' +
    rows + '<div class="note">شريحة كاملة العرض على الموبايل، بتكبر بصباعين وبتحرك بالسحب وهي مكبّرة.</div></section>';
}

function infoCard(ch) {
  var n = INFO_PAGES[ch.id] || 0;
  if (!n) return "";
  var pdf = INFO_PDF[ch.id] || null;
  var chips = "";
  for (var i = 1; i <= n; i++) chips += '<button data-info="' + ch.id + '" data-infopage="' + i + '" aria-label="صفحة ' + i + '">' + i + '</button>';
  return '<div class="memocard"><div class="mico">' + ICON.summary + '</div>' +
    '<div class="minfo"><b>إنفوجرافيك الفصل ' + ch.id + '</b>' +
    '<span>' + n + ' صفحات بالحجم الكامل — دوس على رقم الصفحة تفتحها على طول، أو افتحها كلها وتقلّب بينها.</span>' +
    '<div class="infopages">' + chips + '</div></div>' +
    '<div class="macts">' +
    '<button class="btn btn-primary btn-sm" data-info="' + ch.id + '">' + ICON.play + 'افتح الإنفوجرافيك</button>' +
    (pdf ? '<button class="btn btn-ghost btn-sm" data-pdfopen="' + pdf.file + '" data-pdfpages="' + pdf.pages + '" data-pdfpage="1" data-pdftitle="إنفوجرافيك الفصل ' + ch.id + ' — PDF A3">' + ICON.pdf + 'PDF A3</button>' : '') +
    '</div></div>';
}

function viewChapter(id) {
  var ch = CH[id]; if (!ch) { location.hash = "#/"; return; }
  setCh(id);
  document.title = ch.title;
  var st = stepState(id), p = pct(id);
  var order = stepKeys(ch), badge = 0;
  var badgeOf = {};
  order.forEach(function (k) { badgeOf[k] = ++badge; });

  var big = function (key, label, target, icon, done, sub) {
    return '<button class="bigstep ' + (done ? "done" : "") + '" data-scroll="' + target + '">' + icon + label + '<span class="st">' + (done ? "تم ✓" : sub) + '</span></button>';
  };
  var slideCount = hasDecks(ch) ? ch.decks.reduce(function (a, d) { return a + d.count; }, 0) : 0;

  app.innerHTML =
    '<div class="chhero"><div class="crumb"><a href="#/">الفصول</a> / الفصل ' + ch.id + '</div>' +
    '<h1>' + ch.title + '</h1>' +
    '<div class="hrow"><span class="hm">الكتاب ص ' + ch.book.printed + (slideCount ? ' · ' + slideCount + ' شريحة' : '') + (bankTotal(ch.id) ? ' · ' + bankTotal(ch.id) + ' سؤال' : '') + (essayCount(ch.id) ? ' · ' + essayCount(ch.id) + ' مقالي' : '') + '</span>' +
    '<div class="hbar"><i style="width:' + p + '%"></i></div><span class="hpct">' + p + '%</span></div></div>' +

    '<div class="bigsteps n' + order.length + '">' +
      big("summary", "الملخص", "sum", ICON.summary, st.summary, "ملخص الفصل") +
      (hasDecks(ch) ? big("decks", "البرزنتيشن", "deck", ICON.slides, st.decks, slideCount + " شريحة") : "") +
      big("book", "صفحات الكتاب", "book", ICON.book, st.book, bookCount(ch) + " صفحة") +
      big("quiz", "الأسئلة", "quiz", ICON.quiz, st.quiz, bankTotal(ch.id) + " سؤال") +
    '</div>' +

    '<section class="panel" id="sum"><h2><span class="badge">' + badgeOf.summary + '</span> الملخص</h2>' +
    '<div class="sub">ملخص الفصل من صفحاته، وكل نقطة جانبها رقم صفحتها.</div>' +
    renderSummary(id) +
    (ch.note ? '<div class="note"><strong>ملاحظة:</strong> ' + ch.note + '</div>' : '') +
    (hasSummary(id) ? '<div style="margin-top:16px"><button class="btn ' + (st.summary ? "btn-ghost" : "btn-primary") + '" data-done="summary" data-ch="' + id + '">' + (st.summary ? "✓ اتقرا" : "خلصت الملخص") + '</button></div>' : '') +
    infoCard(ch) +
    '</section>' +

    deckPanel(ch, badgeOf.decks) +

    '<section class="panel" id="book"><h2><span class="badge">' + badgeOf.book + '</span> صفحات الكتاب</h2>' +
    '<div class="sub">' + bookCount(ch) + ' صفحة (الكتاب ص ' + ch.book.printed + ') — تقليب بحركة الصفحة، أو PDF للبحث.</div>' +
    '<div class="deckrow"><img class="thumb" loading="lazy" src="' + bookImg(ch.book.from) + '" alt="" style="width:62px;height:90px;object-fit:cover">' +
    '<div class="dinfo"><b>الكتاب — الفصل ' + ch.id + '</b><span>' + (chP(id).book > 0 ? 'وصلت للصفحة ' + (chP(id).book + 1) + ' من ' + bookCount(ch) : 'لسه ما فتحتش صفحات الفصل') + '</span></div>' +
    '<div class="dacts"><a class="btn btn-primary btn-sm" href="#/ch/' + id + '/book">' + ICON.play + 'قلّب الصفحات</a>' +
    '<button class="btn btn-ghost btn-sm" data-pdfopen="book" data-pdfpages="' + BOOK_PDF.pages + '" data-pdfpage="' + ch.book.from + '" data-pdftitle="الكتاب — الفصل ' + ch.id + '">' + ICON.pdf + 'PDF</button></div></div>' +
    '<div class="note">وضع PDF للبحث وتحديد النص والتكبير — والتقليب بحركة الصفحة في وضع الصور.</div></section>' +

    '<section class="panel" id="quiz"><h2><span class="badge">' + badgeOf.quiz + '</span> أسئلة الفصل</h2>' +
    '<div class="sub">' + (bankTotal(id) ? bankData(id, "tf").length + ' صح/خطأ + ' + bankData(id, "mcq").length + ' اختيار من متعدد' + (essayCount(id) ? ' + ' + essayCount(id) + ' مقالي' : '') + '. إجابتك بتتصحح فورًا.' : 'الأسئلة بتتجهّز.') + '</div>' +
    bankRows(id) + '</section>';
}

/* ================= full book summary ================= */
function viewFullSummary() {
  setCh(null);
  document.title = FULL_SUMMARY.title + " — " + SITE.course;
  app.innerHTML =
    '<div class="chhero"><div class="crumb"><a href="#/">الفصول</a> / ' + FULL_SUMMARY.title + '</div>' +
    '<h1>' + FULL_SUMMARY.title + '</h1><div class="en" style="text-align:right">All four chapters</div>' +
    '<div class="hrow"><span class="hm">' + FULL_SUMMARY.sub + '</span></div></div>' +
    '<section class="panel"><h2>الملخص</h2>' +
    '<div class="sub">الفصول الأربعة بترتيب الكتاب، وكل نقطة جانبها رقم صفحة الكتاب.</div>' +
    renderSummary("all") + '</section>' +
    '<section class="panel"><h2>خريطة الامتحان</h2>' +
    '<div class="sub">إيه اللي داخل وإيه اللي مش داخل.</div>' +
    '<div class="deckrow"><img class="thumb" loading="lazy" src="' + EXAM_MAP.img + '" alt="" style="width:62px;height:90px;object-fit:cover;object-position:top">' +
    '<div class="dinfo"><b>' + EXAM_MAP.title + '</b><span>' + EXAM_MAP.sub + '</span></div>' +
    '<div class="dacts"><a class="btn btn-primary btn-sm" href="#/exam-map">' + ICON.play + 'افتح</a></div></div></section>';
}

/* ================= exam map ================= */
function viewExamMap() {
  setCh(null);
  document.title = EXAM_MAP.title + " — " + SITE.course;
  app.innerHTML =
    '<div class="chhero"><div class="crumb"><a href="#/">الفصول</a> / ' + EXAM_MAP.title + '</div>' +
    '<h1>' + EXAM_MAP.title + '</h1><div class="en" style="text-align:right">Exam scope map</div>' +
    '<div class="hrow"><span class="hm">' + EXAM_MAP.sub + '</span></div></div>' +
    '<div class="sheetacts">' +
    '<button class="btn btn-primary" data-mapopen="1">' + ICON.play + 'افتح بالتكبير</button>' +
    '<button class="btn btn-ghost" data-pdfopen="' + EXAM_MAP.pdf.file + '" data-pdfpages="' + EXAM_MAP.pdf.pages + '" data-pdfpage="1" data-pdftitle="خريطة الامتحان — PDF">' + ICON.pdf + 'PDF</button>' +
    '<a class="btn btn-ghost" download href="' + pdfPath(EXAM_MAP.pdf.file) + '">' + ICON.pdf + 'تحميل A3</a>' +
    '</div>' +
    '<figure class="mapfig" data-mapopen="1"><img loading="lazy" src="' + EXAM_MAP.img + '" alt="خريطة الامتحان"><figcaption>اضغط على الصورة تكبر</figcaption></figure>' +
    '<div class="note">الخريطة طويلة: في وضع التكبير بتكبر بصباعين وبتتحرك بالسحب، وفي وضع PDF بتكبر وتتحرك زي أي ملف.</div>';
}

/* ================= question bank ================= */
var BA = {};
function bankOf(id) { BA[id] = BA[id] || { tf: {}, mcq: {} }; return BA[id]; }
function bankData(id, k) { return (window.BANK && BANK[id] && BANK[id][k]) || []; }
function bankTotal(id) { return bankData(id, "tf").length + bankData(id, "mcq").length; }
function bankAllTotal() { var n = 0; for (var i = 1; i <= CHAPTERS.length; i++) n += bankTotal(i); return n; }
function essayCount(id) { return (window.ESSAY || []).filter(function (x) { return x.ch === id; }).length; }
function essayAllTotal() { return (window.ESSAY || []).length; }
function correctOf(q) { return (q.a === true) ? 1 : (q.a === false) ? 0 : q.a; }
function bankScoreOf(id, k) {
  var a = bankOf(id)[k], d = bankData(id, k), r = 0;
  d.forEach(function (q, i) { if (a[i] !== undefined && a[i] === correctOf(q)) r++; });
  return r;
}
function bankBest(id, k) { var c = chP(id); c.bank = c.bank || {}; return c.bank[k] || 0; }
function bankSave(id, k) {
  var s = bankScoreOf(id, k), c = chP(id); c.bank = c.bank || {};
  if (s > (c.bank[k] || 0)) { c.bank[k] = s; saveP(); }
}
function bankDone(id) {
  var t = bankData(id, "tf").length, m = bankData(id, "mcq").length;
  if (!t && !m) return false;
  return bankBest(id, "tf") >= Math.ceil(t * 0.8) && bankBest(id, "mcq") >= Math.ceil(m * 0.8);
}

function bankRows(id) {
  var tf = bankData(id, "tf").length, mcq = bankData(id, "mcq").length, es = essayCount(id);
  function row(href, label, sub, best, icon) {
    return '<a class="qrow" href="' + href + '"><span class="qic">' + icon + '</span>' +
      '<div class="qinfo"><b>' + label + '</b><span>' + sub + '</span></div>' +
      '<span class="qsc2">' + best + '</span><span class="qgo">←</span></a>';
  }
  if (!tf && !mcq && !es) {
    return '<div class="qcard"><div class="qtext">أسئلة الفصل بتتجهّز.</div><div class="small">أول ما تخلص، هتلاقي هنا ٢٥ صح/خطأ و٢٥ اختيار من متعدد، كل سؤال بإجابته وسبب الإجابة ورقم صفحة الكتاب.</div></div>';
  }
  return row("#/ch/" + id + "/quiz/tf", "صح / خطأ", tf + " عبارة من صفحات الفصل", bankBest(id, "tf") ? bankBest(id, "tf") + " / " + tf : "لسه ما بدأتش", "✓✗") +
    row("#/ch/" + id + "/quiz/mcq", "اختيار من متعدد", mcq + " سؤال بأربع اختيارات", bankBest(id, "mcq") ? bankBest(id, "mcq") + " / " + mcq : "لسه ما بدأتش", "أبج") +
    (es ? row("#/ch/" + id + "/quiz/essay", "أسئلة مقالية", es + " سؤال بإجاباتها النموذجية", "—", "✎") : "");
}

var BT = { id: null, tab: "tf", wrongOnly: false };

function viewBank(id, tab) {
  var ch = CH[id]; if (!ch) { location.hash = "#/"; return; }
  setCh(id); BT.id = id; BT.tab = tab || "tf"; BT.wrongOnly = false;
  document.title = "أسئلة الفصل " + id + " — " + ch.title;
  var tabs = [["tf", "صح / خطأ", bankData(id, "tf").length], ["mcq", "اختيار من متعدد", bankData(id, "mcq").length], ["essay", id === 2 ? "المقالي — الفصل الثاني (أول خمس وسائط)" : "مقالي", essayCount(id)]];
  if (!essayCount(id)) tabs = tabs.slice(0, 2);
  app.innerHTML =
    '<div class="chhero"><div class="crumb"><a href="#/">الفصول</a> / <a href="#/ch/' + id + '">الفصل ' + id + '</a> / الأسئلة</div>' +
    '<h1>أسئلة الفصل ' + id + '</h1><div class="en">' + ch.title + '</div>' +
    '<div class="hrow"><span class="hm">' + bankTotal(id) + ' سؤال اختيار وصح/خطأ' + (essayCount(id) ? ' · ' + essayCount(id) + ' مقالي' : '') + ' · الكتاب ص ' + ch.book.printed + '</span></div></div>' +
    '<div class="qtabs">' + tabs.map(function (t) {
      return '<button class="qtab ' + (BT.tab === t[0] ? "on" : "") + '" data-btab="' + t[0] + '">' + t[1] + '<i>' + t[2] + '</i></button>';
    }).join("") + '</div>' +
    '<div id="qpanel"></div>';
  renderQPanel();
  window.scrollTo(0, 0);
}

function renderQPanel() {
  var p = document.getElementById("qpanel"); if (!p) return;
  var id = BT.id, tab = BT.tab;
  if (tab === "essay") { p.innerHTML = essayPanel(id); return; }
  var d = bankData(id, tab), a = bankOf(id)[tab], right = 0, wrong = 0;
  if (!d.length) {
    p.innerHTML = '<div class="qcard"><div class="qtext">الأسئلة بتتجهّز.</div><div class="small">أول ما تخلص، هتلاقي هنا ' + (tab === "tf" ? "٢٥ عبارة صح/خطأ" : "٢٥ سؤال اختيار من متعدد") + ' بإجاباتها وأرقام صفحاتها.</div></div>';
    return;
  }
  d.forEach(function (q, i) {
    var v = a[i]; if (v === undefined) return;
    if (v === correctOf(q)) right++; else wrong++;
  });
  var left = d.length - right - wrong;
  var h = '<div class="qscore"><div class="qsc-n"><b id="q-right">' + right + '</b> صح</div>' +
    '<div class="qsc-n bad"><b id="q-wrong">' + wrong + '</b> غلط</div>' +
    '<div class="qsc-n"><b id="q-left">' + left + '</b> فاضل</div>' +
    '<div class="qbar2"><i id="q-bar" style="width:' + Math.round((right + wrong) / d.length * 100) + '%"></i></div>' +
    '<div class="qsc-acts"><button class="btn btn-ghost btn-sm" id="q-wrongbtn" data-bwrong="1" ' + (wrong > 0 ? '' : 'style="display:none"') + '>' +
    (BT.wrongOnly ? "اعرض الكل" : "راجع اللي غلطت فيه") + '</button>' +
    '<button class="btn btn-ghost btn-sm" data-breset="1">أعد من الأول</button></div></div>';

  h += d.map(function (q, i) {
    var v = a[i], answered = (v !== undefined), corr = correctOf(q);
    if (BT.wrongOnly && !(answered && v !== corr)) return "";
    var opts = (tab === "tf") ? [["صح", 1], ["خطأ", 0]] : q.o.map(function (o, j) { return [o, j]; });
    var optsHTML = opts.map(function (o) {
      var cls = "qopt";
      if (answered) { if (o[1] === corr) cls += " ok"; else if (o[1] === v) cls += " bad"; }
      return '<button class="' + cls + '" data-bans="' + o[1] + '" data-bqi="' + i + '" ' + (answered ? "disabled" : "") + '>' + o[0] + '</button>';
    }).join("");
    var corrText = (tab === "tf") ? (corr === 1 ? "صح" : "خطأ") : q.o[corr];
    return '<div class="qcard"><div class="qhead"><span class="qnum">' + (i + 1) + '</span>' + (q.p ? '<span class="qref">' + q.p + '</span>' : '') + '</div>' +
      '<div class="qtext">' + (tab === "tf" ? q.s : q.q) + '</div>' +
      '<div class="qopts ' + (tab === "tf" ? "two" : "four") + '">' + optsHTML + '</div>' +
      (answered ? '<div class="qexp ' + (v === corr ? "good" : "bad") + '"><b>' + (v === corr ? "صح. " : "الإجابة الصح: " + corrText + ". ") + '</b>' + (q.w || q.why || "") + '</div>' : '') +
      '</div>';
  }).join("");
  p.innerHTML = h;
}

function updateScoreBar() {
  var d = bankData(BT.id, BT.tab), a = bankOf(BT.id)[BT.tab], right = 0, wrong = 0;
  d.forEach(function (q, i) { var v = a[i]; if (v === undefined) return; if (v === correctOf(q)) right++; else wrong++; });
  var el;
  el = document.getElementById("q-right"); if (el) el.textContent = right;
  el = document.getElementById("q-wrong"); if (el) el.textContent = wrong;
  el = document.getElementById("q-left"); if (el) el.textContent = d.length - right - wrong;
  el = document.getElementById("q-bar"); if (el) el.style.width = Math.round((right + wrong) / d.length * 100) + "%";
  el = document.getElementById("q-wrongbtn");
  if (el) {
    el.style.display = wrong > 0 ? "" : "none";
    if (!BT.wrongOnly) el.textContent = "راجع اللي غلطت فيه";
  }
}

function essayPanel(id) {
  var es = (window.ESSAY || []).filter(function (x) { return x.ch === id; });
  if (!es.length) return '<div class="qcard"><div class="qtext">مفيش أسئلة مقالية للفصل ده.</div><div class="small">الأسئلة المقالية اتعملت للفصل التاني.</div></div>';
  return '<div class="sub">الأسئلة المقالية للفصل ' + id + ' بإجاباتها النموذجية، والمرجع في الكتاب جانب كل إجابة.</div>' +
    es.map(function (x, i) {
      return '<div class="qcard"><div class="qhead"><span class="qnum">' + (i + 1) + '</span>' + (x.p ? '<span class="qref">' + x.p + '</span>' : '') + '</div>' +
        '<div class="qtext">' + x.q + '</div>' +
        '<details class="ans"><summary>شوف الإجابة النموذجية</summary><ul>' + x.a.map(function (l) { return '<li>' + l + '</li>'; }).join("") + '</ul></details></div>';
    }).join("");
}

/* ================= chapter summaries ================= */
function sumLead(x) {
  var i = x.indexOf(":");
  if (i >= 3 && i <= 45) return "<b>" + x.slice(0, i + 1) + "</b>" + x.slice(i + 1);
  return x;
}
function hasSummary(id) {
  return !!((window.SUMMARIES || {})[id] || (CH[id] && CH[id].summary));
}
function renderSummary(id) {
  var S = (window.SUMMARIES || {})[id];
  if (!S) {
    var c = CH[id];
    if (!c.summary) {
      return '<div class="qcard"><div class="qtext">ملخص الفصل بيتجهّز.</div><div class="small">أول ما يخلص، هتلاقي هنا ملخص الفصل كامل بعناوينه ونقطه الفرعية، وكل نقطة جانبها رقم صفحة الكتاب.</div></div>';
    }
    return '<div class="reading"><p>' + c.summary.intro + '</p></div><ul class="points">' +
      c.summary.points.map(function (x) { return '<li>' + x.t + (x.p ? ' <span class="qref">' + x.p + '</span>' : '') + '</li>'; }).join("") + '</ul>' +
      (c.summary.takeaway ? '<div class="takeaway">' + c.summary.takeaway + '</div>' : '');
  }
  var blocks = S.blocks || [];
  var heads = [];
  blocks.forEach(function (b, i) { if (b.t === "h" || b.t === "h2") heads.push({ i: i, b: b }); });

  var h = "";
  if (heads.length > 2) {
    h += '<nav class="toc" aria-label="محتويات الملخص"><b>محتويات الملخص</b><div class="toclist">' +
      heads.map(function (x) {
        return '<button class="toclink' + (x.b.t === "h2" ? " l2" : "") + '" data-scroll="sum-' + x.i + '">' +
          (x.b.t === "h" ? '<span class="tocn">' + x.b.n + '</span>' : '<span class="tocd">•</span>') + x.b.x + '</button>';
      }).join("") + '</div></nav>';
  }

  var open = false;
  var closeList = function () { if (open) { h += "</ul>"; open = false; } };
  var SUBS = "margin:8px 0 0;padding-inline-start:26px;list-style:circle;font-size:15.5px;line-height:1.85";
  blocks.forEach(function (b, i) {
    if (b.t === "h") {
      closeList();
      h += '<h3 id="sum-' + i + '" class="sumh"><span class="sumn">' + b.n + '</span><span>' + b.x + '</span></h3>';
    } else if (b.t === "h2") {
      closeList();
      h += '<h4 id="sum-' + i + '" class="sumh2">' + b.x + '</h4>';
    } else if (b.t === "p") {
      closeList();
      h += '<p>' + b.x + '</p>';
    } else {
      if (!open) { h += '<ul class="points">'; open = true; }
      h += '<li>' + (b.n ? "<b>" + b.n + ".</b> " : "") + sumLead(b.x);
      if (b.subs && b.subs.length) {
        h += '<ul style="' + SUBS + '">' + b.subs.map(function (sub) {
          return '<li style="margin-bottom:7px">' + (sub.n ? "<b>" + sub.n + ".</b> " : "") + sumLead(sub.x) + '</li>';
        }).join("") + '</ul>';
      }
      h += '</li>';
    }
  });
  closeList();
  h += '<div class="sumtop"><button class="btn btn-ghost btn-sm" data-scroll="sum">↑ لفوق</button></div>';
  return '<div class="sumwrap">' + h + '</div>';
}

/* ================= bank events ================= */
document.addEventListener("click", function (e) {
  var t = e.target.closest ? e.target.closest("[data-bans],[data-breset],[data-bwrong],[data-btab]") : null;
  if (!t) return;
  if (t.hasAttribute("data-btab")) { viewBank(BT.id, t.getAttribute("data-btab")); return; }
  if (t.hasAttribute("data-breset")) {
    bankOf(BT.id)[BT.tab] = {}; BT.wrongOnly = false; renderQPanel(); return;
  }
  if (t.hasAttribute("data-bwrong")) { BT.wrongOnly = !BT.wrongOnly; renderQPanel(); return; }
  if (t.hasAttribute("data-bans")) {
    var i = parseInt(t.getAttribute("data-bqi"), 10), v = parseInt(t.getAttribute("data-bans"), 10);
    var tab = BT.tab, a = bankOf(BT.id)[tab];
    if (a[i] !== undefined) return;
    a[i] = v; bankSave(BT.id, tab);
    var q = bankData(BT.id, tab)[i], corr = correctOf(q);
    var card = t.closest(".qcard");
    if (card) {
      var btns = card.querySelectorAll(".qopt");
      for (var b = 0; b < btns.length; b++) {
        btns[b].disabled = true;
        var bv = parseInt(btns[b].getAttribute("data-bans"), 10);
        if (bv === corr) btns[b].className = "qopt ok";
        else if (bv === v) btns[b].className = "qopt bad";
      }
      var corrText = (tab === "tf") ? (corr === 1 ? "صح" : "خطأ") : q.o[corr];
      var exp = document.createElement("div");
      exp.className = "qexp " + (v === corr ? "good" : "bad");
      exp.innerHTML = "<b>" + (v === corr ? "صح. " : "الإجابة الصح: " + corrText + ". ") + "</b>" + (q.w || q.why || "");
      card.appendChild(exp);
    }
    updateScoreBar();
    return;
  }
});

document.addEventListener("click", function (e) {
  var inf = e.target.closest ? e.target.closest("[data-info]") : null;
  if (inf) {
    var cid = parseInt(inf.getAttribute("data-info"), 10), n = INFO_PAGES[cid] || 0;
    if (!n) return;
    var imgs = [];
    for (var i = 1; i <= n; i++) imgs.push(infoImg(cid, i));
    var start = parseInt(inf.getAttribute("data-infopage") || "1", 10) - 1;
    openImages("إنفوجرافيك الفصل " + cid, n + " صفحات — " + (CH[cid] ? CH[cid].title : ""), imgs, start);
    return;
  }
  var t = e.target.closest ? e.target.closest("[data-mapopen]") : null;
  if (!t) return;
  e.preventDefault();
  openImages(EXAM_MAP.title, EXAM_MAP.sub, [EXAM_MAP.img], 0);
});

/* stubs for viewer.js routes this course does not use */
function viewDrSahar() { location.hash = "#/"; }
function viewSheet() { location.hash = "#/"; }
