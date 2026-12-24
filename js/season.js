/* Сезонне оформлення на канікули: зима (новорічне), весна, літо, осінь.
   Вантажиться з common.js лише в дні канікул. Дати - в data.js (vacations), стилі - в season.css.
   Що додаємо: гірлянда під шапкою, прикраса на логотипі, гілка в кутку синьої картки, сніг/пелюстки в ній,
   привітання на головній, пейзаж з ліцеєм над підвалом.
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

  /* ---------- пейзаж над підвалом, 1440x190, головне - в середніх 480, щоб було видно й на телефоні ---------- */
  function scene() {
    var C = {
      winter: { far: "#C9D9EE", mid: "#E2ECF8", near: "#FFFFFF", crown: "#2E7F66", crown2: "#24685A", trunk: "#6B4A32" },
      spring: { far: "#CFE6CF", mid: "#A9D3A4", near: "#7DBB7C", crown: "#F7B9CF", crown2: "#FBD5E2", trunk: "#7A5A48" },
      summer: { far: "#CFE3B4", mid: "#A6CB7C", near: "#79AE57", crown: "#4F9A55", crown2: "#6DB36A", trunk: "#7A5A48" },
      autumn: { far: "#F0DDB0", mid: "#E5C37B", near: "#CFA050", crown: "#E08A2E", crown2: "#F2B632", trunk: "#6B4A32" }
    }[kind], r = rnd(11);
    function fir(x, y, h) {
      var w = h * 0.52, tier = function (t, b, k) { return "M" + f(x) + " " + f(y - h * t) + "L" + f(x - w * k) + " " + f(y - h * b) + "H" + f(x + w * k) + "z"; };
      return '<rect x="' + f(x - h * 0.05) + '" y="' + f(y - h * 0.14) + '" width="' + f(h * 0.1) + '" height="' + f(h * 0.16) + '" fill="' + C.trunk + '"/>' +
        '<path d="' + tier(0.72, 0.12, 0.5) + tier(0.9, 0.38, 0.4) + tier(1, 0.62, 0.28) + '" fill="' + C.crown + '"/>' +
        (kind === "winter" ? '<path d="' + tier(1, 0.83, 0.13) + "M" + f(x - w * 0.36) + " " + f(y - h * 0.42) + "l" + f(w * 0.2) + " " + f(-h * 0.1) + "q" + f(w * 0.05) + " " + f(h * 0.08) + " " + f(w * 0.02) + " " + f(h * 0.1) + "zM" + f(x + w * 0.46) + " " + f(y - h * 0.16) + "l" + f(-w * 0.24) + " " + f(-h * 0.12) + "q" + f(-w * 0.03) + " " + f(h * 0.08) + " 0 " + f(h * 0.12) + 'z" fill="#fff"/>' : "");
    }
    function tree(x, y, h) {
      var q = h * 0.27;
      return '<path d="M' + f(x) + " " + y + "V" + f(y - h * 0.5) + "M" + f(x) + " " + f(y - h * 0.34) + "l" + f(q * 0.6) + " " + f(-q * 0.6) + '" stroke="' + C.trunk + '" stroke-width="' + f(h * 0.075) + '" stroke-linecap="round" fill="none"/>' +
        [[-0.72, -0.54, 1, 0], [0.74, -0.52, 0.96, 0], [0, -0.74, 1.12, 1], [-0.2, -0.5, 0.8, 1]].map(function (c) {
          return '<circle cx="' + f(x + c[0] * q) + '" cy="' + f(y + c[1] * h) + '" r="' + f(q * c[2]) + '" fill="' + (c[3] ? C.crown2 : C.crown) + '"/>';
        }).join("");
    }
    /* ліцей: три поверхи, вхід посередині, прапор */
    function school(x, y) {
      var lit = kind === "winter" ? "#FFD666" : "#9CC3F0", s = "";
      for (var fl = 0; fl < 3; fl++) for (var i = 0; i < 14; i++) if (fl < 2 || (i !== 6 && i !== 7)) s += '<rect x="' + (x + 9 + i * 16.200) .toFixed(1) + '" y="' + (y - 68 + fl * 21) + '" width="10" height="12" rx="1.500" fill="' + (kind === "winter" && r() < 0.3 ? "#8FA8CC" : lit) + '"/>';
      return '<rect x="' + x + '" y="' + (y - 76) + '" width="236" height="80" rx="3" fill="#F7F4EC"/><rect x="' + (x - 4) + '" y="' + (y - 82) + '" width="244" height="8" rx="2" fill="#1F3A78"/>' + s +
        '<rect x="' + (x + 100) + '" y="' + (y - 30) + '" width="36" height="34" fill="#1F3A78"/><rect x="' + (x + 105) + '" y="' + (y - 18) + '" width="12" height="22" fill="' + lit + '"/><rect x="' + (x + 119) + '" y="' + (y - 18) + '" width="12" height="22" fill="' + lit + '"/>' +
        '<text x="' + (x + 118) + '" y="' + (y - 21.5) + '" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="700" font-size="7" fill="#F6B800">№2</text>' +
        '<path d="M' + (x + 118) + " " + (y - 82) + 'v-34" stroke="#8A94A8" stroke-width="2"/><path d="M' + (x + 119) + " " + (y - 116) + 'h22v7h-22z" fill="#2F7BE8"/><path d="M' + (x + 119) + " " + (y - 109) + 'h22v7h-22z" fill="#F6B800"/>' +
        (kind === "winter" ? '<path d="M' + (x - 6) + " " + (y - 80) + "q2-8 14-7 10-5 24-1 16-5 34 0 18-4 34 0 12-3 24-1 14-4 30 0 18-5 34 0 14-4 26 0 16-3 22 1 12-1 12 8-6 5-12 0-8 6-16 0-10 5-20 0-12 6-24 0-10 5-22 0-14 6-26 0-12 5-24 0-12 6-26 0-12 5-22 0-12 5-22 0-10 6-20 0-8 4-16 0z\" fill=\"#fff\"/>" : "");
    }
    var plants = kind === "winter" ? fir : tree, back = "", front = "", x;
    [40, 118, 205, 292, 378, 452, 512, 930, 1000, 1086, 1170, 1262, 1346, 1412].forEach(function (px, i) { if (kind === "winter" && px === 930) return; back += plants(px, 128 + (i * 7) % 12, 58 + r() * 34); });
    if (kind === "winter") {
      /* ялинка з вогниками і сніговик */
      var ex = 905, ey = 166;
      front = fir(ex, ey, 112).replace(/<path d="[^"]*" fill="#fff"\/>/, "") + '<path d="M876 146q28 12 58-2M884 118q22 10 44-2M892 90q13 7 27-1" stroke="#F6D77A" stroke-width="2.200" fill="none"/>' +
        '<g class="sz-tw">' + [[881, 149, 0], [900, 151, 1], [921, 149, 2], [890, 122, 2], [908, 123, 0], [920, 119, 1], [899, 94, 1], [911, 93, 2]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.800" fill="' + ["#E5484D", "#F6B800", "#5AA0FF"][p[2]] + '"/>'; }).join("") + "</g>" +
        '<path d="M905 38l4.700 9.600 10.600 1.500-7.700 7.400 1.900 10.500-9.500-5-9.500 5 1.900-10.500-7.700-7.400 10.600-1.500z" fill="#F6B800"/>' +
        '<g transform="translate(538 170)"><ellipse cy="1" rx="30" ry="5" fill="#C9D9EE"/><circle cy="-19" r="20" fill="#fff" stroke="#C9D9EE" stroke-width="1.500"/><circle cy="-49" r="14" fill="#fff" stroke="#C9D9EE" stroke-width="1.500"/><path d="M-17-26l-16-12M17-26l15-14" stroke="#6B4A32" stroke-width="2.600" stroke-linecap="round"/>' +
        '<path d="M-12-39q12 7 24 0l1 6q-13 7-26 0z" fill="#E5484D"/><path d="M7-36l6 14-7 2-5-14z" fill="#C2343A"/><circle cx="-5" cy="-52" r="1.700" fill="#14274E"/><circle cx="5" cy="-52" r="1.700" fill="#14274E"/><path d="M0-48l13 3-13 2z" fill="#F08A24"/><rect x="-14" y="-65" width="28" height="4" rx="2" fill="#14274E"/><rect x="-9" y="-80" width="18" height="16" rx="2" fill="#14274E"/><rect x="-9" y="-69" width="18" height="4" fill="#F6B800"/><circle cy="-22" r="1.800" fill="#14274E"/><circle cy="-14" r="1.800" fill="#14274E"/></g>';
    } else if (kind === "spring") {
      for (x = 14; x < 1440; x += 26) {
        var ty = 176 - r() * 12, tc = ["#E5484D", "#F6B800", "#F48FB1", "#FFFFFF"][Math.floor(r() * 4)];
        front += '<path d="M' + x + " " + f(ty + 16) + "V" + f(ty) + '" stroke="#3F8B4E" stroke-width="2.200"/>' + leaf(x, ty + 14, 13, -62, "#4F9A55") + '<path d="M' + (x - 6) + " " + f(ty - 11) + "l3.500 4 2.500-6 2.500 6 3.500-4c1.500 8-1 13-6 13s-7.500-5-6-13z\" fill=\"" + tc + '"/>';
      }
    } else if (kind === "summer") {
      [34, 92, 160, 238, 300, 372, 440, 500, 556, 892, 946, 1010, 1074, 1150, 1216, 1290, 1352, 1412].forEach(function (sx, i) {
        var sy = 142 + (i * 11) % 16;
        front += '<path d="M' + sx + " 192V" + sy + '" stroke="#3F8B4E" stroke-width="3.400"/>' + leaf(sx, sy + 26, 18, -28, "#4F9A55") + leaf(sx, sy + 32, 18, 208, "#3F8B4E") + sunflower(sx, sy, 17 + i % 3 * 2);
      });
    } else {
      for (x = 10; x < 1440; x += 21) front += leaf(x, 168 + r() * 18, 13 + r() * 6, r() * 360, ["#E08A2E", "#F2B632", "#D9542B", "#B5522A"][Math.floor(r() * 4)], "rgba(80,35,10,.3)");
      front += [[532, 172, 22], [566, 176, 15], [900, 174, 19]].map(function (p) {
        return '<g transform="translate(' + p[0] + " " + p[1] + ")\"><g fill=\"#E9822B\"><ellipse cx=\"" + -p[2] * 0.55 + '" cy="' + -p[2] * 0.6 + '" rx="' + p[2] * 0.6 + '" ry="' + p[2] * 0.7 + '"/><ellipse cx="' + p[2] * 0.55 + '" cy="' + -p[2] * 0.6 + '" rx="' + p[2] * 0.6 + '" ry="' + p[2] * 0.7 + '"/></g><ellipse cy="' + -p[2] * 0.6 + '" rx="' + p[2] * 0.55 + '" ry="' + p[2] * 0.76 + '" fill="#F39B45"/><path d="M0 ' + -p[2] * 1.3 + "q2-7 8-8" + '" stroke="#5E7A3A" stroke-width="3.600" fill="none" stroke-linecap="round"/></g>';
      }).join("");
    }
    return '<div class="sz-scene" aria-hidden="true">' + svg("", "0 0 1440 190",
      '<path d="M0 118C180 70 380 84 600 106S1080 62 1440 112V190H0z" fill="' + C.far + '"/>' + back +
      '<path d="M0 140C240 112 460 130 720 130s480-22 720 6v54H0z" fill="' + C.mid + '"/>' + school(602, 138) +
      '<path d="M0 158C260 138 520 150 760 148s460-14 680 8v34H0z" fill="' + C.near + '"/>' + front, 'preserveAspectRatio="xMidYMax slice"') + "</div>";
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
    if (foot) foot.insertAdjacentHTML("beforebegin", scene());
    hero();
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
