/* Сезонне оформлення на канікули: зима (новорічне), весна, літо, осінь.
   Вантажиться з common.js лише в дні канікул. Дати - в data.js (vacations), стилі - в season.css.
   Що додаємо: гірлянда під шапкою, прикраса на логотипі, гілка в кутку синьої картки, сніг/пелюстки в ній,
   привітання на головній, у підвалі - гірлянда, сніг і персонажі (взимку Дід Мороз, сніговики, олень, ялинка).
   Усе намальовано кодом (svg + canvas), картинок немає. Читачам екрана не заважає, у контрастній темі й на друку сховане.
   Вимкнути можна кнопкою в підвалі, вибір запам'ятовується в цьому браузері. */
(function () {
  "use strict";

  var L = window.L2, S = window.L2SEASON;
  if (!L || !S) return;
  var $ = L.$, root = document.documentElement, kind = S.season, KEY = "l2-season-off";
  var MONTHS = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];

  /* однакові "випадкові" числа при кожному відкритті, щоб малюнок не стрибав */
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function f(n) { return Math.round(n * 10) / 10; }
  function svg(cls, box, body, more) { return '<svg class="' + cls + '" viewBox="' + box + '" ' + (more || "") + ' aria-hidden="true" focusable="false">' + body + "</svg>"; }
  function each(n, fn) { var s = ""; for (var i = 0; i < n; i++) s += fn(i); return s; }

  /* ---------- дрібні деталі ---------- */
  function flower(x, y, r, petal, core) {
    return '<g transform="translate(' + f(x) + " " + f(y) + ')">' + each(5, function (i) {
      return '<ellipse cy="' + f(-r * 0.62) + '" rx="' + f(r * 0.42) + '" ry="' + f(r * 0.55) + '" fill="' + petal + '" transform="rotate(' + i * 72 + ')"/>';
    }) + '<circle r="' + f(r * 0.26) + '" fill="' + core + '"/></g>';
  }
  function leaf(x, y, len, rot, color, vein) {
    var w = len * 0.3;
    return '<g transform="translate(' + f(x) + " " + f(y) + ") rotate(" + f(rot) + ')"><path d="M0 0C' + f(len * 0.25) + " " + f(-w) + " " + f(len * 0.7) + " " + f(-w) + " " + f(len) + " 0C" + f(len * 0.7) + " " + f(w) + " " + f(len * 0.25) + " " + f(w) + ' 0 0z" fill="' + color + '"/>' +
      (vein ? '<path d="M0 0H' + f(len * 0.82) + '" stroke="' + vein + '" stroke-width="' + f(Math.max(0.8, len * 0.035)) + '" stroke-linecap="round"/>' : "") + "</g>";
  }
  function berries(x, y, r) {
    return [[0, 0], [1.7, 0.5], [-1.6, 0.7], [0.3, 1.8], [-1.1, 2.4], [1.6, 2.3], [0.3, 3.5]].map(function (p) {
      var cx = x + p[0] * r, cy = y + p[1] * r;
      return '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r) + '" fill="#D8343A"/><circle cx="' + f(cx - r * 0.3) + '" cy="' + f(cy - r * 0.3) + '" r="' + f(r * 0.26) + '" fill="#FF9C97"/>';
    }).join("");
  }
  function sunflower(x, y, r) {
    return '<g transform="translate(' + x + " " + y + ')">' + each(12, function (i) {
      return '<ellipse cy="' + f(-r * 0.72) + '" rx="' + f(r * 0.2) + '" ry="' + f(r * 0.38) + '" fill="' + (i % 2 ? "#F6B800" : "#FFCB2E") + '" transform="rotate(' + i * 30 + ')"/>';
    }) + '<circle r="' + f(r * 0.46) + '" fill="#6B3F1D"/><circle r="' + f(r * 0.26) + '" fill="#8A5528"/></g>';
  }

  /* ---------- гірлянда під шапкою ----------
     плитка 160x44: провислий дріт, на ньому 5 прикрас. шари A і B світяться по черзі */
  function garland() {
    var at = [16, 48, 80, 112, 144], y = function (x) { var t = x / 160; return 3 + 36 * t * (1 - t); };
    var wire = { winter: "#2A6B57", spring: "#5FA56A", summer: "#C9A24A", autumn: "#8A6A45" }[kind];
    function item(i) {
      var x = at[i], h = y(x);
      if (kind === "winter") {
        var c = ["#F6B800", "#E5484D", "#2F7BE8", "#2FA36B", "#F6B800"][i];
        return '<g transform="rotate(' + [8, 4, 0, -4, -8][i] + " " + x + " " + f(h) + ')"><rect x="' + (x - 2.6) + '" y="' + f(h - 1) + '" width="5.2" height="5" rx="1.4" fill="#24435F"/>' +
          '<circle cx="' + x + '" cy="' + f(h + 11) + '" r="10" fill="' + c + '" opacity=".16"/>' +
          '<path d="M' + x + " " + f(h + 20) + "c-4.6-3-6.2-7-5.6-10.6.5-3 2.6-5.4 5.6-5.4s5.1 2.4 5.6 5.4c.6 3.6-1 7.6-5.6 10.6z\" fill=\"" + c + '"/><ellipse cx="' + f(x - 1.9) + '" cy="' + f(h + 8) + '" rx="1.2" ry="2.4" fill="#fff" opacity=".65"/></g>';
      }
      if (kind === "spring") return leaf(x, h, 13, 60, "#6DB878") + leaf(x, h, 13, 120, "#8CCB8F") + (i % 2 ? "" : flower(x, h + 2, 9, i === 2 ? "#F7A8C4" : "#FBD0DF", "#F6B800"));
      if (kind === "summer") {
        var p = ["#F6B800", "#2F7BE8", "#F6B800", "#2F7BE8", "#F6B800"][i];
        return '<path d="M' + (x - 11) + " " + f(y(x - 11)) + "L" + (x + 11) + " " + f(y(x + 11)) + "L" + x + " " + f(h + 21) + 'z" fill="' + p + '"/>';
      }
      return i % 2 ? berries(x, h + 3, 2.6) : leaf(x, h, 19, 62, ["#E08A2E", "", "#D9542B", "", "#F2B632"][i], "rgba(90,40,10,.35)") + leaf(x, h, 15, 118, ["#F2B632", "", "#E08A2E", "", "#C9632B"][i], "rgba(90,40,10,.3)");
    }
    function layer(cls, body) {
      var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 44">' + body + "</svg>";
      return '<i class="' + cls + '" style="background-image:url(&quot;data:image/svg+xml,' + encodeURIComponent(s).replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29") + '&quot;)"></i>';
    }
    return '<div class="sz-gar" aria-hidden="true">' +
      layer("w", '<path d="M0 3Q80 21 160 3" fill="none" stroke="' + wire + '" stroke-width="2"/><circle cx="0" cy="3" r="2.4" fill="' + wire + '"/><circle cx="160" cy="3" r="2.4" fill="' + wire + '"/>') +
      layer("a", item(0) + item(2) + item(4)) + layer("b", item(1) + item(3)) + "</div>";
  }

  /* ---------- прикраса на логотипі (координати - як у svg логотипа, 64x64) ---------- */
  function hat() {
    if (kind === "winter") return '<path d="M17 3C18-9 27-19 38-18c10 1 15 10 18 20-6-5-10-5-10 1z" fill="#E5484D"/><path d="M38-18c10 1 15 10 18 20-5-4-8.600-5-9.600-2.500C46-8 43-14 38-18z" fill="#C2343A"/>' +
      '<rect x="13" y="-1" width="38" height="10" rx="5" fill="#fff" stroke="#C9D6EA" stroke-width="1.400"/><circle cx="56" cy="5" r="5" fill="#fff" stroke="#C9D6EA" stroke-width="1.400"/>';
    if (kind === "spring") return leaf(32, 6, 17, -28, "#5FA56A") + leaf(32, 6, 17, 208, "#7DC088") + flower(32, 3, 13, "#F7A8C4", "#F6B800");
    if (kind === "summer") return '<ellipse cx="32" cy="4" rx="26" ry="6" fill="#E9C66B"/><path d="M17 3c0-13 6-18 15-18s15 5 15 18z" fill="#F3D88A"/><path d="M16.700 2.500c.1-2.600.3-4.600.8-6.500h29c.5 1.900.7 3.900.8 6.500-9 2.200-21.600 2.200-30.600 0z" fill="#2F7BE8"/>';
    return leaf(32, 8, 23, -62, "#E08A2E", "rgba(90,40,10,.4)") + leaf(32, 8, 20, -118, "#D9542B", "rgba(90,40,10,.4)") + berries(32, 4, 3.2);
  }

  /* ---------- гілка в правому верхньому кутку синьої картки, 300x230 ---------- */
  function firBranch(x, y, ang, len, r) {
    var dark = "", light = "", stem = "M" + x + " " + y, n = Math.round(len / 4.2), a = ang * Math.PI / 180, px = x, py = y;
    for (var i = 1; i <= n; i++) {
      var t = i / n, b = a - Math.sin(t * 2.2) * 0.12;            /* гілка трохи прогинається */
      px += Math.cos(b) * len / n; py += Math.sin(b) * len / n;
      stem += "L" + f(px) + " " + f(py);
      [-1, 1].forEach(function (side) {
        var l = (25 - 14 * t) * (0.85 + r() * 0.3), na = b + side * (0.95 - t * 0.35 + r() * 0.16);
        var d = "M" + f(px) + " " + f(py) + "l" + f(Math.cos(na) * l) + " " + f(Math.sin(na) * l);
        if ((i + (side > 0 ? 1 : 0)) % 2) dark += d; else light += d;
      });
    }
    return '<path d="' + stem + '" stroke="#6B4A32" stroke-width="3.200"/><path d="' + dark + '" stroke="#1F7A5A" stroke-width="2.600"/><path d="' + light + '" stroke="#43B287" stroke-width="2.200"/>';
  }
  function bauble(x, y, top, r, c, dark) {
    return '<path d="M' + x + " " + top + "V" + (y - r - 4) + '" stroke="#F6D77A" stroke-width="1.200"/><rect x="' + (x - 3.5) + '" y="' + (y - r - 5) + '" width="7" height="6" rx="1.500" fill="#F6D77A"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/><path d="M' + (x - r) + " " + y + "a" + r + " " + r + " 0 0 0 " + 2 * r + " 0c-" + f(r * 0.6) + " " + f(r * 0.5) + "-" + f(r * 1.4) + " " + f(r * 0.5) + "-" + 2 * r + ' 0z" fill="' + dark + '"/>' +
      '<ellipse cx="' + f(x - r * 0.36) + '" cy="' + f(y - r * 0.42) + '" rx="' + f(r * 0.2) + '" ry="' + f(r * 0.3) + '" fill="#fff" opacity=".6" transform="rotate(35 ' + f(x - r * 0.36) + " " + f(y - r * 0.42) + ')"/>';
  }
  function corner() {
    var r = rnd(7), b = "";
    if (kind === "winter") {
      b = '<g fill="none" stroke-linecap="round">' + firBranch(306, -4, 172, 210, r) + firBranch(306, -6, 106, 165, r) + firBranch(308, -8, 141, 185, r) + "</g>" +
        '<g class="sz-sway">' + bauble(150, 88, 24, 15, "#E5484D", "#C2343A") + bauble(222, 128, 60, 18, "#F6B800", "#D99C00") + bauble(272, 172, 96, 13, "#2F7BE8", "#1F5FC0") + "</g>";
    } else if (kind === "spring") {
      b = '<g fill="none" stroke="#7A5A48" stroke-linecap="round"><path d="M306 14C250 22 190 20 104 52" stroke-width="5"/><path d="M232 21c-24 22-40 40-52 74" stroke-width="3.200"/><path d="M306 40c-22 34-34 66-38 128" stroke-width="4"/><path d="M280 92c-18 6-28 16-38 32" stroke-width="2.600"/></g>' +
        [[128, 42, 20, 200], [160, 32, 22, 60], [206, 24, 22, 110], [196, 66, 20, 150], [184, 92, 20, 60], [272, 130, 22, 30], [268, 166, 20, 110], [254, 104, 18, 190], [288, 70, 20, 60]].map(function (p) { return leaf(p[0], p[1], p[2], p[3], r() > 0.5 ? "#6DB878" : "#93D09A"); }).join("") +
        [[104, 52, 15], [142, 37, 18], [178, 30, 14], [216, 40, 17], [180, 95, 15], [204, 62, 12], [246, 18, 19], [284, 62, 17], [242, 124, 13], [270, 118, 18], [267, 168, 16], [290, 24, 15]].map(function (p, i) { return flower(p[0], p[1], p[2], ["#FBD0DF", "#F7A8C4", "#FFF1F6"][i % 3], "#F6B800"); }).join("");
    } else if (kind === "summer") {
      b = '<g class="sz-spin" stroke="#F6B800" stroke-width="7" stroke-linecap="round">' + each(20, function (i) {
        var a = i * 18 * Math.PI / 180, l = i % 2 ? 128 : 142;
        return '<path d="M' + f(300 + Math.cos(a) * 104) + " " + f(Math.sin(a) * 104) + "L" + f(300 + Math.cos(a) * l) + " " + f(Math.sin(a) * l) + '"/>';
      }) + '</g><circle cx="300" cy="0" r="88" fill="#F6B800"/><circle cx="300" cy="0" r="70" fill="#FFCB2E"/>' +
        '<g fill="#fff"><g opacity=".95"><circle cx="196" cy="98" r="17"/><circle cx="220" cy="86" r="24"/><circle cx="248" cy="96" r="19"/><rect x="180" y="96" width="87" height="20" rx="10"/></g><g opacity=".4"><circle cx="108" cy="48" r="10"/><circle cx="123" cy="41" r="14"/><circle cx="139" cy="48" r="11"/><rect x="98" y="46" width="52" height="13" rx="6.500"/></g></g>';
    } else {
      b = '<g fill="none" stroke="#9A7350" stroke-linecap="round"><path d="M306 10C246 26 190 16 110 44" stroke-width="5"/><path d="M306 34c-24 36-34 66-36 126" stroke-width="4"/><path d="M226 20c-14 22-26 36-44 56" stroke-width="3"/></g>' +
        [[112, 44, 38, 165], [126, 38, 34, 70], [158, 28, 40, 115], [184, 22, 34, 35], [184, 74, 40, 130], [196, 58, 34, 60], [232, 18, 42, 80], [262, 20, 38, 130], [286, 56, 38, 170], [276, 96, 42, 40], [272, 118, 38, 150], [270, 158, 42, 95], [294, 30, 40, 70]].map(function (p, i) {
          return leaf(p[0], p[1], p[2], p[3], ["#E08A2E", "#F2B632", "#D9542B", "#C9632B", "#F6B800"][i % 5], "rgba(80,35,10,.35)");
        }).join("") + berries(212, 58, 5.6) + berries(250, 92, 5);
    }
    return svg("sz-corner", "0 0 300 230", b);
  }

  /* ---------- персонажі внизу підвалу, полотно 1440x230 ----------
     кожен малюється від точки під ногами (0,0) угору; головні стоять у середніх 460, щоб було видно й на телефоні */
  function at(x, y, k, body, cls) { return '<g transform="translate(' + x + " " + y + ") scale(" + k + ')">' + (cls ? '<g class="' + cls + '">' + body + "</g>" : body) + "</g>"; }
  function shade(rx) { return '<ellipse cy="1" rx="' + rx + '" ry="' + f(rx * 0.13) + '" fill="#14274E" opacity=".13"/>'; }
  function eyes(y, d, r) { return '<circle cx="' + -d + '" cy="' + y + '" r="' + r + '" fill="#14274E"/><circle cx="' + d + '" cy="' + y + '" r="' + r + '" fill="#14274E"/><circle cx="' + f(-d + r * 0.35) + '" cy="' + f(y - r * 0.35) + '" r="' + f(r * 0.35) + '" fill="#fff"/><circle cx="' + f(d + r * 0.35) + '" cy="' + f(y - r * 0.35) + '" r="' + f(r * 0.35) + '" fill="#fff"/>'; }
  function cheeks(y, d, r) { return '<g fill="#F2858A" opacity=".55"><circle cx="' + -d + '" cy="' + y + '" r="' + r + '"/><circle cx="' + d + '" cy="' + y + '" r="' + r + '"/></g>'; }

  function moroz() {
    return shade(96) +
      /* мішок з подарунками */
      '<rect x="66" y="-88" width="26" height="30" rx="3" fill="#2F7BE8" transform="rotate(-10 79 -73)"/><path d="M77-90l5 30" stroke="#FFD666" stroke-width="5" transform="rotate(-2 79 -73)"/><rect x="92" y="-82" width="22" height="26" rx="3" fill="#2FA36B" transform="rotate(12 103 -69)"/>' +
      '<path d="M62-62C44-40 42-6 60 0h52c20-6 18-40 0-62-14 6-36 6-50 0z" fill="#B9793C"/><path d="M98-59c10 18 12 42 0 59h14c20-6 18-40 0-62-4 2-9 3-14 3z" fill="#9A6230"/><path d="M61-62q26 9 52 0" stroke="#FFD666" stroke-width="6" stroke-linecap="round" fill="none"/>' +
      /* посох */
      '<path d="M-68 2V-138" stroke="#D9A441" stroke-width="5" stroke-linecap="round"/><path d="M-68-168l5.500 11 12 1.700-8.700 8.500 2 12-10.800-5.700-10.800 5.700 2-12-8.700-8.500 12-1.700z" fill="#FFD666"/>' +
      /* валянки, шуба */
      '<path d="M-36-10h30v6q0 5-5 5h-26q-7 0-7-5 0-6 8-6zM36-10H6v6q0 5 5 5h26q7 0 7-5 0-6-8-6z" fill="#55637E"/>' +
      '<path d="M-26-106C-42-80-52-44-54-14Q0 4 54-14C52-44 42-80 26-106z" fill="#DE3B41"/><path d="M26-106C42-80 52-44 54-14 44-10 34-7.500 24-6 32-40 28-80 14-106z" fill="#BF2C33"/>' +
      '<path d="M0-96V-6" stroke="#fff" stroke-width="13"/><path d="M-52-15Q0 2 52-15" stroke="#fff" stroke-width="15" stroke-linecap="round" fill="none"/>' +
      '<path d="M-44-54Q0-42 44-54" stroke="#F6B800" stroke-width="9" fill="none"/><rect x="-8" y="-55" width="16" height="13" rx="3" fill="#FFE08A" stroke="#D99C00" stroke-width="2"/>' +
      /* рука з посохом і рука, що махає */
      '<path d="M-28-94Q-54-88-64-68" stroke="#DE3B41" stroke-width="23" stroke-linecap="round" fill="none"/><path d="M-58-78l-13 12" stroke="#fff" stroke-width="24"/><circle cx="-69" cy="-58" r="11.500" fill="#2E7F66"/>' +
      '<g class="sz-wave"><path d="M27-94Q58-90 76-108" stroke="#CC3239" stroke-width="23" stroke-linecap="round" fill="none"/><path d="M72-103l11-12" stroke="#fff" stroke-width="24"/><circle cx="90" cy="-122" r="12" fill="#2E7F66"/><path d="M83-128l-4-9" stroke="#2E7F66" stroke-width="8" stroke-linecap="round"/></g>' +
      /* обличчя, борода, шапка */
      '<circle cy="-126" r="24" fill="#F9CFAF"/>' + cheeks(-119, 14, 5) +
      '<path d="M-26-126c-8 32 6 62 26 70 20-8 34-38 26-70-4 11-13 12-26 12s-22-1-26-12z" fill="#fff"/><path d="M-10-84q3 12 10 18 7-6 10-18M-16-98q2 8 6 13M16-98q-2 8-6 13" stroke="#D5E0F0" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M0-112c-6-6-17-5-22 3 8 5 18 4 22-3 4 7 14 8 22 3-5-8-16-9-22-3z" fill="#fff" stroke="#D5E0F0" stroke-width="1.500"/><ellipse cy="-117" rx="5" ry="4.200" fill="#EE9C86"/>' + eyes(-126, 9, 2.600) +
      '<path d="M-14-133q5-4 9-1M14-133q-5-4-9-1" stroke="#fff" stroke-width="3.500" stroke-linecap="round" fill="none"/>' +
      '<path d="M-25-138C-24-172 8-184 34-166c10 7 13 16 12 26-7-9-14-12-21-9v11z" fill="#DE3B41"/><path d="M10-174c14-2 32 6 36 34-7-9-14-12-21-9 0-10-5-19-15-25z" fill="#BF2C33"/><path d="M-26-139Q0-148 26-139" stroke="#fff" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="46" cy="-134" r="8.500" fill="#fff"/>';
  }
  function snowman(o) {
    return shade(44) + '<circle cy="-30" r="33" fill="#fff"/><path d="M12-61a33 33 0 0 1-22 63 40 40 0 0 0 22-63z" fill="#DCE7F5"/><circle cy="-76" r="23" fill="#fff"/><path d="M8-98a23 23 0 0 1-13 45 30 30 0 0 0 13-45z" fill="#E6EEF9"/>' +
      '<path d="M-28-42l-24-' + (o.up ? 26 : 8) + "m8 " + (o.up ? 9 : 3) + "l-10 1" + '" stroke="#7A5236" stroke-width="3.500" stroke-linecap="round" fill="none"/><path d="M28-42l24-18m-8 6l3-10" stroke="#7A5236" stroke-width="3.500" stroke-linecap="round" fill="none"/>' +
      '<g fill="#14274E"><circle cy="-40" r="2.800"/><circle cy="-27" r="2.800"/><circle cy="-14" r="2.800"/></g>' + eyes(-81, 8, 3) + cheeks(-73, 13, 3.800) +
      '<path d="M-7-68q7 6 14 0" stroke="#14274E" stroke-width="2.200" stroke-linecap="round" fill="none"/><path d="M-1-78l21 4.500-20 3.500q-4-4-1-8z" fill="#F08A24"/>' +
      '<path d="M-20-61q20 12 40 0l2 8q-22 13-44 0z" fill="' + o.scarf + '"/><path d="M9-53l11 22-10 4-9-23z" fill="' + o.scarf2 + '"/>' +
      (o.hat === "top" ? '<rect x="-24" y="-101" width="48" height="6" rx="3" fill="#24385F"/><path d="M-15-126h30l2 26h-34z" fill="#24385F"/><path d="M-16.500-106h33v6h-33z" fill="#F6B800"/>'
        : o.hat === "bucket" ? '<g transform="rotate(-9 0 -98)"><path d="M-19-97l5-26h28l5 26z" fill="#6E8FC4"/><path d="M8-123h6l5 26h-8z" fill="#5877AB"/><ellipse cy="-97" rx="20" ry="4" fill="#8FADDB"/></g>'
          : '<path d="M-22-92c0-32 44-32 44 0z" fill="' + o.cap + '"/><path d="M-10-113v20M0-116v22M10-113v20" stroke="#fff" stroke-width="2.500" opacity=".45"/><path d="M-22-93Q0-101 22-93" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none"/><circle cy="-119" r="8" fill="#fff"/>');
  }
  function deer() {
    return shade(40) + '<g stroke="#8A5A36" stroke-width="5" stroke-linecap="round" fill="none"><path d="M-13-116q-13-10-13-32m0 16l-12-8m13-2l7-9M13-116q13-10 13-32m0 16l12-8m-13-2l-7-9"/></g>' +
      '<path d="M-26 0c-9-32-2-62 26-62s35 30 26 62z" fill="#B47645"/><path d="M-13 0c-5-24 0-42 13-42s18 18 13 42z" fill="#EBCBA4"/><path d="M-24 1a10 9 0 0 1 20 0zM4 1a10 9 0 0 1 20 0z" fill="#6B4226"/>' +
      '<path d="M-22-98q-22-10-24 4 8 12 25 6zM22-98q22-10 24 4-8 12-25 6z" fill="#A2683B"/><path d="M-25-93q-10-4-13 0M25-93q10-4 13 0" stroke="#EBCBA4" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<path d="M0-120c18 0 26 12 25 28-1 20-12 32-25 32s-24-12-25-32c-1-16 7-28 25-28z" fill="#C18451"/><ellipse cy="-73" rx="17" ry="13" fill="#EBCBA4"/>' + eyes(-93, 11, 3.400) + cheeks(-82, 18, 4) +
      '<ellipse cy="-79" rx="7.500" ry="6" fill="#E5484D"/><ellipse cx="-2" cy="-81" rx="2.300" ry="1.600" fill="#fff" opacity=".8"/><path d="M-6-67q6 5 12 0" stroke="#6B4226" stroke-width="2.200" stroke-linecap="round" fill="none"/>' +
      '<path d="M-23-61q23 13 46 0l1 9q-24 13-48 0z" fill="#2FA36B"/><path d="M-13-53l-9 23 10 3 8-23z" fill="#23875A"/>';
  }
  function gift(x, y, w, h, c, r) {
    return '<rect x="' + x + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" rx="3" fill="' + c + '"/><rect x="' + (x - 3) + '" y="' + (y - h - 7) + '" width="' + (w + 6) + '" height="10" rx="3" fill="' + c + '"/><rect x="' + (x - 3) + '" y="' + (y - h + 1) + '" width="' + (w + 6) + '" height="2.500" fill="#000" opacity=".14"/>' +
      '<rect x="' + (x + w / 2 - 4) + '" y="' + (y - h - 7) + '" width="8" height="' + (h + 7) + '" fill="' + r + '"/><path d="M' + (x + w / 2) + " " + (y - h - 7) + "c-5-14-19-15-18-5 1 6 12 6 18 5 6 1 17 1 18-5 1-10-13-9-18 5z\" fill=\"none\" stroke=\"" + r + '" stroke-width="4"/>';
  }
  function pine(h, c, snow) {
    function tier(t, b, k) { var w = h * k; return "M0 " + f(-h * t) + "Q" + f(-w * 0.35) + " " + f(-h * (b + 0.1)) + " " + f(-w) + " " + f(-h * b) + "Q0 " + f(-h * (b - 0.07)) + " " + f(w) + " " + f(-h * b) + "Q" + f(w * 0.35) + " " + f(-h * (b + 0.1)) + " 0 " + f(-h * t) + "z"; }
    function cap(t, b, k) { var w = h * k; return "M0 " + f(-h * t) + "Q" + f(-w * 0.3) + " " + f(-h * (b + 0.1)) + " " + f(-w * 0.62) + " " + f(-h * (b + 0.045)) + "q" + f(w * 0.2) + " " + f(h * 0.05) + " " + f(w * 0.36) + " 0q" + f(w * 0.13) + " " + f(h * 0.05) + " " + f(w * 0.28) + " 0q" + f(w * 0.2) + " " + f(h * 0.05) + " " + f(w * 0.6) + " 0Q" + f(w * 0.3) + " " + f(-h * (b + 0.1)) + " 0 " + f(-h * t) + "z"; }
    var T = [[0.62, 0.1, 0.36], [0.8, 0.32, 0.29], [0.93, 0.53, 0.22], [1, 0.73, 0.14]];
    return '<rect x="' + f(-h * 0.045) + '" y="' + f(-h * 0.12) + '" width="' + f(h * 0.09) + '" height="' + f(h * 0.13) + '" fill="#6B4A32"/>' +
      T.map(function (t, i) { return '<path d="' + tier(t[0], t[1], t[2]) + '" fill="' + c[i % 2] + '"/>' + (snow && i !== 0 ? '<path d="' + cap(t[0] * 1, t[1] + 0.1, t[2] * 0.62) + '" fill="#fff" opacity="' + snow + '"/>' : ""); }).join("");
  }
  function elka() {
    var h = 178, dots = [[-48, -28, 0], [-22, -22, 1], [8, -21, 2], [38, -26, 3], [-32, -64, 2], [-6, -58, 3], [22, -62, 0], [-22, -100, 1], [4, -96, 0], [24, -101, 2], [-9, -134, 3], [10, -136, 1]];
    return shade(66) + pine(h, ["#1F7A5A", "#2B9069"], 0) +
      '<g fill="none" stroke="#FFE08A" stroke-width="3" stroke-linecap="round"><path d="M-50-38Q4-22 48-44M-38-78Q4-62 38-82M-26-113Q4-100 24-116"/></g><g class="sz-tw">' +
      dots.map(function (d) { return '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="6" fill="' + ["#E5484D", "#F6B800", "#5AA0FF", "#FF8FB0"][d[2]] + '"/>'; }).join("") + "</g>" +
      '<path d="M0-201l6.500 13.200 14.500 2.100-10.500 10.200 2.500 14.500-13-6.900-13 6.900 2.500-14.500-10.500-10.200 14.500-2.100z" fill="#FFD666"/>';
  }
  function bunny(fur, inner) {
    return shade(30) + '<g><ellipse cx="-10" cy="-87" rx="7.500" ry="24" fill="' + fur + '" transform="rotate(-8 -10 -87)"/><ellipse cx="-10" cy="-86" rx="3.500" ry="17" fill="' + inner + '" transform="rotate(-8 -10 -86)"/><ellipse cx="12" cy="-86" rx="7.500" ry="24" fill="' + fur + '" transform="rotate(14 12 -86)"/><ellipse cx="12" cy="-85" rx="3.500" ry="17" fill="' + inner + '" transform="rotate(14 12 -85)"/></g>' +
      '<ellipse cy="-20" rx="24" ry="22" fill="' + fur + '"/><ellipse cy="-15" rx="13" ry="15" fill="#fff" opacity=".7"/><ellipse cx="-12" cy="-3" rx="11" ry="6" fill="' + fur + '"/><ellipse cx="12" cy="-3" rx="11" ry="6" fill="' + fur + '"/><circle cy="-52" r="21" fill="' + fur + '"/>' + eyes(-55, 8, 3) + cheeks(-47, 13, 4) + '<ellipse cy="-49" rx="3" ry="2.200" fill="#E8788F"/><path d="M-5-44q5 4 10 0" stroke="#7A4B55" stroke-width="1.800" fill="none" stroke-linecap="round"/>';
  }
  function hedgehog() {
    var sp = "", i, a;
    for (i = 0; i <= 15; i++) { a = Math.PI + i * Math.PI / 15 * 0.93; sp += "L" + f(Math.cos(a) * (i % 2 ? 46 : 37) - 4) + " " + f(Math.sin(a) * (i % 2 ? 52 : 42) - 4); }
    return shade(50) + '<path d="M-44 0' + sp + 'L36 0z" fill="#6B4A32"/><path d="M14-34c16 2 30 14 38 24q3 5-3 7L30 0H8z" fill="#E9C9A0"/><circle cx="53" cy="-9" r="4.500" fill="#2B1D14"/><circle cx="32" cy="-20" r="3" fill="#14274E"/><circle cx="33" cy="-21" r="1" fill="#fff"/><circle cx="24" cy="-9" r="4.500" fill="#F2858A" opacity=".5"/><path d="M36-6q5 3 9 0" stroke="#6B4A32" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<g fill="#D9B287"><ellipse cx="-20" cy="0" rx="8" ry="4"/><ellipse cx="18" cy="0" rx="8" ry="4"/></g><circle cx="-14" cy="-54" r="10" fill="#D8343A"/><path d="M-14-63q1-6 6-7" stroke="#5E3B20" stroke-width="2.500" fill="none"/>' + leaf(-13, -65, 12, -10, "#6DB878") + leaf(4, -48, 22, -40, "#F2B632", "rgba(80,35,10,.35)");
  }
  function pumpkin() {
    return shade(38) + '<g fill="#DB7424"><ellipse cx="-20" cy="-21" rx="18" ry="21"/><ellipse cx="20" cy="-21" rx="18" ry="21"/></g><g fill="#EE8A30"><ellipse cx="-10" cy="-22" rx="15" ry="22"/><ellipse cx="10" cy="-22" rx="15" ry="22"/></g><ellipse cy="-22" rx="10" ry="23" fill="#F7A048"/><path d="M0-43q1-11 10-13" stroke="#5E7A3A" stroke-width="6" fill="none" stroke-linecap="round"/>';
  }
  function mushroom() { return '<path d="M-8 0q3-14 0-26h16q-3 12 0 26z" fill="#F7EBD8"/><path d="M-25-22c0-30 50-30 50 0q-25 8-50 0z" fill="#D8343A"/><g fill="#fff"><circle cx="-12" cy="-30" r="3.600"/><circle cx="4" cy="-37" r="4"/><circle cx="14" cy="-27" r="3"/></g>'; }
  function tulip(h, c, d) {
    return '<path d="M0 2V' + -h + '" stroke="#4F9A55" stroke-width="4"/>' + leaf(0, -2, h * 0.62, -66, "#5FB06A") + leaf(0, -2, h * 0.56, -118, "#4F9A55") + '<path d="M-12 ' + (-h - 22) + "l7 8 5-12 5 12 7-8c4 17-1 27-12 27s-16-10-12-27z\" fill=\"" + c + '"/><path d="M0 ' + (-h - 26) + "l5 12 7-8c4 17-1 27-12 27z\" fill=\"" + d + '"/>';
  }
  function butterfly(a, b) { return '<g class="sz-flap"><ellipse cx="-10" cy="-7" rx="10" ry="8" fill="' + a + '" transform="rotate(25 -10 -7)"/><ellipse cx="10" cy="-7" rx="10" ry="8" fill="' + a + '" transform="rotate(-25 10 -7)"/><ellipse cx="-7" cy="6" rx="7" ry="6" fill="' + b + '"/><ellipse cx="7" cy="6" rx="7" ry="6" fill="' + b + '"/></g><path d="M0-9V9M0-9l-4-7M0-9l4-7" stroke="#F2F6FF" stroke-width="2.400" stroke-linecap="round"/>'; }
  function bee() { return '<ellipse cx="-3" cy="-11" rx="6" ry="9" fill="#fff" opacity=".75" transform="rotate(-18 -3 -11)"/><ellipse cx="6" cy="-11" rx="6" ry="9" fill="#fff" opacity=".55" transform="rotate(18 6 -11)"/><ellipse rx="14" ry="9.500" fill="#FFCB2E"/><path d="M-4-9V9M3-9.300V9.300" stroke="#3A2A12" stroke-width="4"/><circle cx="10" cy="-2" r="1.700" fill="#3A2A12"/>'; }
  function bigSunflower(h, r) { return '<path d="M0 4V' + -h + '" stroke="#3F8B4E" stroke-width="6"/>' + leaf(0, -h * 0.3, 34, -26, "#4F9A55", "#3F8B4E") + leaf(0, -h * 0.42, 34, 206, "#5FB06A", "#3F8B4E") + sunflower(0, -h, r); }
  function melon() { return shade(44) + '<path d="M-46-40a46 40 0 0 0 92 0z" fill="#2E8B57"/><path d="M-40-40a40 34 0 0 0 80 0z" fill="#EAF7DF"/><path d="M-36-40a36 30 0 0 0 72 0z" fill="#F0535B"/><g fill="#3A1D1D"><ellipse cx="-18" cy="-32" rx="2" ry="3.400"/><ellipse cy="-28" rx="2" ry="3.400"/><ellipse cx="18" cy="-32" rx="2" ry="3.400"/><ellipse cx="-9" cy="-20" rx="2" ry="3.400"/><ellipse cx="9" cy="-20" rx="2" ry="3.400"/></g>'; }
  function ball() { return shade(26) + '<circle cy="-28" r="28" fill="#fff"/><path d="M0-56a28 28 0 0 0-24 14Q-10-34 0-28zM24-14A28 28 0 0 0 28-30Q12-34 0-28zM-26-18a28 28 0 0 0 20 17Q-6-16 0-28z" fill="#2F7BE8"/><path d="M0-56a28 28 0 0 1 27 20Q12-38 0-28zM22-11A28 28 0 0 1-2 0Q-4-14 0-28z" fill="#F6B800"/><circle cy="-28" r="4" fill="#E5484D"/>'; }
  function umbrella() { return shade(46) + '<g transform="rotate(-24 0 -40)"><path d="M0-96V-8q0 10 9 10t9-9" stroke="#7A5236" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-56-52c0-60 112-60 112 0q-9-9-18.700 0-9.300-9-18.600 0-9.400-9-18.700 0-9.300-9-18.600 0-9.400-9-18.700 0-9.300-9-18.700 0z" fill="#2F7BE8"/><path d="M-18.700-52Q-18-82 0-97 18-82 18.700-52q-9.400-9-18.700 0-9.300-9-18.700 0z" fill="#F6B800"/></g>'; }

  function scene() {
    var r = rnd(5), G = { winter: ["#C9DAF0", "#FFFFFF"], spring: ["#5C9F63", "#7CC07F"], summer: ["#4F8F47", "#74B25C"], autumn: ["#A8763A", "#CF9A4C"] }[kind], s = "", i, x;
    if (kind === "winter") {
      /* далекі ялинки - темні, під колір підвалу */
      [44, 150, 205, 392, 452, 1010, 1120, 1185, 1392].forEach(function (px, k) { s += at(px, 196, 1, pine(74 + (k * 23) % 48, ["#1B4664", "#205272"], 0.5)); });
      s += ground();
      s += at(96, 212, 0.92, snowman({ hat: "bucket", scarf: "#2FA36B", scarf2: "#23875A" })) + at(262, 214, 1, snowman({ hat: "cap", cap: "#2F7BE8", scarf: "#F6B800", scarf2: "#D99C00", up: true })) + at(338, 218, 0.62, snowman({ hat: "cap", cap: "#E5484D", scarf: "#2F7BE8", scarf2: "#1F5FC0" })) +
        at(546, 214, 1.08, snowman({ hat: "top", scarf: "#E5484D", scarf2: "#C2343A", up: true })) + at(468, 219, 0.6, snowman({ hat: "cap", cap: "#F6B800", scarf: "#2FA36B", scarf2: "#23875A" })) +
        at(692, 216, 1, moroz()) + at(884, 212, 0.98, elka()) + gift(822, 220, 34, 26, "#E5484D", "#FFE08A") + gift(908, 222, 42, 32, "#2F7BE8", "#fff") + gift(866, 224, 28, 20, "#F6B800", "#E5484D") +
        at(1064, 214, 1.05, deer()) + gift(1118, 219, 36, 28, "#2FA36B", "#FFE08A") + at(1262, 214, 1.02, snowman({ hat: "bucket", scarf: "#F08A24", scarf2: "#D07015", up: true })) + at(1338, 219, 0.62, snowman({ hat: "top", scarf: "#FF8FB0", scarf2: "#E46F93" }));
    } else {
      s = ground();
      if (kind === "spring") {
        for (i = 0, x = 18; x < 1440; x += 33 + r() * 16, i++) if (Math.abs(x - 610) > 44 && Math.abs(x - 838) > 44 && Math.abs(x - 250) > 40 && Math.abs(x - 1160) > 40) s += at(f(x), 212 + i % 3 * 4, f(0.75 + r() * 0.45), tulip(40 + r() * 22, ["#E5484D", "#F6B800", "#F48FB1", "#FFFFFF", "#B98AF0"][i % 5], ["#C2343A", "#D99C00", "#E46F93", "#DDE6F4", "#9A6BD6"][i % 5]));
        s += at(610, 216, 1.15, bunny("#E9DDD0", "#F5B9C6")) + at(838, 216, 1.05, bunny("#C9A98C", "#F5B9C6")) + at(250, 216, 1, bunny("#C9CED9", "#F5B9C6")) + at(1160, 216, 1.1, bunny("#E9DDD0", "#F5B9C6")) +
          at(712, 84, 1.3, butterfly("#F7A8C4", "#FBD0DF"), "sz-fly") + at(930, 60, 1, butterfly("#5AA0FF", "#A9CCFF"), "sz-fly") + at(500, 52, 1, butterfly("#FFCB2E", "#FFE08A"), "sz-fly") + at(330, 70, 1.1, butterfly("#5AA0FF", "#A9CCFF"), "sz-fly") + at(1080, 80, 1.2, butterfly("#F7A8C4", "#FBD0DF"), "sz-fly");
      } else if (kind === "summer") {
        [30, 104, 170, 240, 316, 392, 466, 530, 912, 968, 1044, 1118, 1190, 1262, 1336, 1410].forEach(function (px, k) { s += at(px, 218, 1, bigSunflower(84 + (k * 37) % 62, 27 + k % 3 * 4)); });
        s += at(642, 214, 1.15, melon()) + at(752, 216, 1.1, ball()) + at(840, 216, 1, hedgehog()) + at(600, 78, 1.1, bee(), "sz-fly") + at(716, 54, 1.2, butterfly("#5AA0FF", "#A9CCFF"), "sz-fly") + at(850, 82, 1, bee(), "sz-fly") + at(350, 40, 1, bee(), "sz-fly") + at(1090, 44, 1.1, butterfly("#F7A8C4", "#FBD0DF"), "sz-fly");
      } else {
        for (i = 0, x = 12; x < 1440; x += 24 + r() * 12, i++) s += leaf(f(x), 206 + r() * 20, 20 + r() * 9, r() * 360, ["#E08A2E", "#F2B632", "#D9542B", "#B5522A"][i % 4], "rgba(80,35,10,.3)");
        s += at(590, 214, 1.2, pumpkin()) + at(530, 219, 0.75, pumpkin()) + at(712, 216, 1.2, hedgehog()) + at(812, 216, 1, mushroom()) + at(842, 219, 0.7, mushroom()) + at(910, 214, 1.1, umbrella()) +
          at(110, 216, 1, pumpkin()) + at(250, 216, 1, hedgehog()) + at(350, 218, 0.95, mushroom()) + at(420, 218, 0.7, pumpkin()) + at(1080, 216, 1.1, pumpkin()) + at(1200, 216, 1.05, hedgehog()) + at(1300, 218, 1, mushroom()) + at(1375, 218, 0.8, pumpkin());
      }
    }
    function ground() { return '<path d="M0 196C160 176 320 190 480 194S800 178 960 190s320 8 480-4v44H0z" fill="' + G[0] + '"/><path d="M0 208C200 194 380 206 560 204s340-10 520 0 260 6 360-4v30H0z" fill="' + G[1] + '"/>'; }
    return '<div class="sz-scene" aria-hidden="true">' + svg("", "0 0 1440 230", s, 'preserveAspectRatio="xMidYMax slice"') + "</div>";
  }

  /* ---------- сніг, пелюстки, пушинки, листя в синій картці ---------- */
  function fall(cv, box) {
    var ctx = cv.getContext("2d"), w = 0, h = 0, list = [], raf = 0, seen = true, last = 0;
    var DRAW = {
      winter: function (p) {
        if (p.s < 3.4) { ctx.beginPath(); ctx.arc(0, 0, p.s, 0, 6.3); ctx.fill(); return; }
        ctx.beginPath();
        for (var i = 0; i < 6; i++) {
          var a = i * Math.PI / 3, l = p.s * 1.9, c = Math.cos(a), s = Math.sin(a);
          ctx.moveTo(0, 0); ctx.lineTo(c * l, s * l);
          [-1, 1].forEach(function (k) { ctx.moveTo(c * l * 0.6, s * l * 0.6); ctx.lineTo(c * l * 0.6 + Math.cos(a + k * 0.9) * l * 0.32, s * l * 0.6 + Math.sin(a + k * 0.9) * l * 0.32); });
        }
        ctx.lineWidth = 1.2; ctx.stroke();
      },
      spring: function (p) { ctx.scale(1, 0.45 + 0.4 * Math.abs(Math.sin(p.r * 1.3))); ctx.beginPath(); ctx.moveTo(-p.s * 1.6, 0); ctx.quadraticCurveTo(0, -p.s * 1.7, p.s * 1.6, 0); ctx.quadraticCurveTo(0, p.s * 1.7, -p.s * 1.6, 0); ctx.fill(); },
      summer: function (p) { ctx.beginPath(); ctx.arc(0, 0, p.s * 0.55, 0, 6.3); ctx.fill(); ctx.globalAlpha *= 0.22; ctx.beginPath(); ctx.arc(0, 0, p.s * 1.7, 0, 6.3); ctx.fill(); },
      autumn: function (p) { var l = p.s * 2.4; ctx.scale(1, 0.4 + 0.5 * Math.abs(Math.sin(p.r * 1.1))); ctx.beginPath(); ctx.moveTo(-l, 0); ctx.quadraticCurveTo(0, -l * 0.95, l, 0); ctx.quadraticCurveTo(0, l * 0.95, -l, 0); ctx.fill(); }
    }[kind];
    var COLORS = { winter: ["#fff"], spring: ["#FBD0DF", "#F7A8C4", "#fff"], summer: ["#FFD666", "#fff"], autumn: ["#E08A2E", "#F2B632", "#D9542B"] }[kind];
    var up = kind === "summer" ? -1 : 1;
    function make(anyY) {
      var s = kind === "winter" ? 1 + Math.random() * 3 : 2.4 + Math.random() * 2.4;
      return { x: Math.random() * w, y: anyY ? Math.random() * h : (up > 0 ? -12 : h + 12), s: s, v: (kind === "winter" ? 10 + s * 7 : kind === "summer" ? 6 + s * 2 : 16 + s * 5) * up,
        r: Math.random() * 6, w: (Math.random() - 0.5) * 1.6, d: Math.random() * 6, a: 0.35 + Math.random() * 0.45, c: COLORS[Math.floor(Math.random() * COLORS.length)] };
    }
    function size() {
      var k = Math.min(window.devicePixelRatio || 1, 2), nw = box.clientWidth, nh = box.clientHeight;
      if (!nw || !nh || (nw === w && nh === h)) return;
      w = nw; h = nh; cv.width = w * k; cv.height = h * k; ctx.setTransform(k, 0, 0, k, 0, 0);
      var n = Math.round(Math.min(kind === "winter" ? 70 : 26, w * h / (kind === "winter" ? 6500 : 15000)));
      list = []; for (var i = 0; i < n; i++) list.push(make(true));
      paint(0);
    }
    function paint(dt) {
      ctx.clearRect(0, 0, w, h);
      list.forEach(function (p, i) {
        p.y += p.v * dt; p.d += dt; p.r += p.w * dt; p.x += Math.sin(p.d * 0.8) * 10 * dt;
        if (p.y > h + 14 || p.y < -14) p = list[i] = make(false);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = p.a; ctx.fillStyle = ctx.strokeStyle = p.c; DRAW(p); ctx.restore();
      });
    }
    function loop(t) {
      raf = 0;
      if (!cv.isConnected || !seen || document.hidden) { last = 0; return; }
      if (!last || t - last >= 30) { paint(last ? Math.min(0.06, (t - last) / 1000) : 0); last = t; }   /* ~30 кадрів, телефону легше */
      raf = requestAnimationFrame(loop);
    }
    function go() { if (!raf && !L.reduce) raf = requestAnimationFrame(loop); }
    size();
    if ("ResizeObserver" in window) new ResizeObserver(size).observe(box); else window.addEventListener("resize", size);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) go(); }).observe(box);
    document.addEventListener("visibilitychange", go);
    go();
  }

  /* ---------- вмикаємо / прибираємо ---------- */
  function greeting() {
    if (kind === "winter") {
      var n = new Date(), y = n.getMonth() > 5 ? n.getFullYear() + 1 : n.getFullYear();
      return n.getMonth() > 5 ? "З прийдешнім " + y + " роком!" : "З Новим " + y + " роком!";
    }
    var name = { spring: "Весняні канікули", summer: "Літні канікули", autumn: "Осінні канікули" }[kind];
    return S.to ? name + " до " + S.to.getDate() + " " + MONTHS[S.to.getMonth()] : name;
  }
  function hero() {
    var box = $(".h-hero-main") || $(".t-hero .hero-bg");
    if (!box || $(".sz-sky", box)) return;
    var sky = document.createElement("div");
    sky.className = "sz-sky"; sky.setAttribute("aria-hidden", "true");
    sky.innerHTML = "<canvas></canvas>" + corner() + (kind === "winter" ? svg("sz-drift", "0 0 600 34", '<path d="M0 22C60 4 120 8 190 18s120-8 190-6 90 14 140 4 60-8 80-4v22H0z" fill="#fff"/>', 'preserveAspectRatio="none"') : "");
    var num = $(".num,.h-hero-num", box);               /* над великою цифрою, але під текстом */
    box.insertBefore(sky, num ? num.nextSibling : box.firstChild);
    fall($("canvas", sky), sky);
  }
  function on() {
    root.classList.add("sz", "sz-" + kind);
    var header = $(".site-header"), mark = $("#logo svg.mark"), foot = $(".site-foot"), badges = $(".h-badges");
    if (header) header.insertAdjacentHTML("beforeend", garland());
    if (mark) mark.insertAdjacentHTML("beforeend", '<g class="sz-hat">' + hat() + "</g>");
    if (badges) badges.insertAdjacentHTML("beforeend", '<span class="h-badge sz-hi">' + L.esc(greeting()) + "</span>");
    hero();
    if (foot) {
      foot.insertAdjacentHTML("afterbegin", '<div class="sz-sky sz-fsky" aria-hidden="true"><canvas></canvas></div>' + garland());
      foot.insertAdjacentHTML("beforeend", scene());
      fall($(".sz-fsky canvas", foot), $(".sz-fsky", foot));
    }
  }
  function off() {
    root.classList.remove("sz", "sz-" + kind);
    L.$$(".sz-gar,.sz-hat,.sz-hi,.sz-scene,.sz-sky").forEach(function (el) { el.parentNode.removeChild(el); });
  }

  var isOff = false;
  try { isOff = !S.preview && localStorage.getItem(KEY) === "1"; } catch (e) {}
  if (!isOff) on();

  /* сторінки, які перемальовують себе після завантаження (меню, тести), лишаються святковими */
  if ($("#main") && "MutationObserver" in window) new MutationObserver(function () { if (!isOff) hero(); }).observe($("#main"), { childList: true });

  var links = $(".foot-links");
  if (links) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "foot-print";
    var label = function () { b.textContent = isOff ? "Увімкнути сезонне оформлення" : "Вимкнути сезонне оформлення"; };
    label();
    b.addEventListener("click", function () {
      isOff = !isOff; if (isOff) off(); else on(); label();
      try { if (isOff) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch (e) {}
    });
    links.appendChild(b);
  }
})();
