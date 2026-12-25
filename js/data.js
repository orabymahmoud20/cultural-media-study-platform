const SITE = {
  title: "منصة مذاكرة — الوسائط الثقافية للأطفال",
  course: "الوسائط الثقافية للأطفال في العصر الرقمي",
  bookTitle: "الوسائط الثقافية للأطفال",
  pages: 113
};

const CHAPTERS = [1, 2, 3, 4].map(function (i) { return CH[i]; });

var ASSET_V = "?v=3";
function infoImg(ch, n) { return "assets/infographic/ch" + ch + "/p" + String(n).padStart(3, "0") + ".webp" + ASSET_V; }
function deckImg(key, n) { return "assets/deck/" + key + "/p" + String(n).padStart(3, "0") + ".webp" + ASSET_V; }
function bookImg(n) { return "assets/book/p" + String(n).padStart(3, "0") + ".webp" + ASSET_V; }
function bookCount(ch) { return ch.book.to - ch.book.from + 1; }
function printedPage(pdfPage) { var p = pdfPage - 6; return p >= 0 ? "ص " + p : "غلاف"; }

/* ===== PDF mode ===== */
var BOOK_PDF = { file: "book", pages: 113 };
var INFO_PAGES = { 1: 4, 2: 6, 3: 4, 4: 4 };
var INFO_PDF = {
  1: { file: "ch1-info", pages: 4 },
  2: { file: "ch2-info", pages: 6 },
  3: { file: "ch3-info", pages: 4 },
  4: { file: "ch4-info", pages: 4 }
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
