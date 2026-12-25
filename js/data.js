const SITE = {
  title: "منصة مذاكرة — الوسائط الثقافية للأطفال",
  course: "الوسائط الثقافية للأطفال في العصر الرقمي",
  bookTitle: "الوسائط الثقافية للأطفال",
  pages: 113
};

const CHAPTERS = [1, 2, 3, 4].map(function (i) { return CH[i]; });

function infoImg(ch, n) { return "assets/infographic/ch" + ch + "/p" + String(n).padStart(3, "0") + ".webp"; }
function deckImg(key, n) { return "assets/deck/" + key + "/p" + String(n).padStart(3, "0") + ".webp"; }
function bookImg(n) { return "assets/book/p" + String(n).padStart(3, "0") + ".webp"; }
function bookCount(ch) { return ch.book.to - ch.book.from + 1; }
function printedPage(pdfPage) { var p = pdfPage - 6; return p >= 0 ? "ص " + p : "غلاف"; }

/* ===== PDF mode ===== */
var BOOK_PDF = { file: "book", pages: 113 };
var INFO_PAGES = { 1: 2, 2: 7, 3: 5, 4: 6 };
var INFO_PDF = {
  1: { file: "ch1-info", pages: 2 },
  2: { file: "ch2-info", pages: 7 },
  3: { file: "ch3-info", pages: 5 },
  4: { file: "ch4-info", pages: 6 }
};
var EXAM_MAP = {
  title: "خريطة الامتحان",
  sub: "إيه اللي داخل وإيه اللي مش داخل — الفصول الأربعة",
  img: "assets/img/exam-map.png",
  pdf: { file: "exam-map", pages: 1 }
};
var FULL_SUMMARY = {
  title: "ملخص كامل للكتاب",
  sub: "الفصول الأربعة في ملخص واحد — كل نقطة جانبها رقم صفحتها"
};

var DECK_PDF = {
  c4a: { file: "ch4-deck", pages: 20, start: 1 }
};
function pdfPath(file) { return "assets/pdf/" + file + ".pdf"; }
function pdfURL(file, page, zoom) { return pdfPath(file) + "#page=" + page + "&zoom=" + (zoom || "page-width"); }
function pdfIndexPath(file) { return "assets/search/" + file + ".js"; }

/* stubs for viewer code paths that this course does not use */
var MEMO = { units: {}, pages: 0, title: "", src: "" };
var SHEETS = {};
var PROJECT = { title: "", src: "", img: "" };
var EXTRAS = [];
