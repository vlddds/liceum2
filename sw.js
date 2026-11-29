/* Сайт як застосунок: працює без інтернету для сторінок, які вже відкривали.
   Сторінки - спершу з мережі (щоб завжди свіжі), без мережі - з кешу.
   Стилі, скрипти, картинки, шрифти - одразу з кешу, а в фоні оновлюємо.
   Змінили цей файл суттєво - підніміть VERSION, старий кеш видалиться сам. */
var VERSION = "l2-v1";
var CORE = ["/", "/schedule.html", "/menu.html", "/calendar.html"];
var FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* /about.html, /about і /about/ - одна й та сама сторінка */
function pageKey(url) {
  var u = new URL(url), p = u.pathname.replace(/index\.html$/, "").replace(/\.html$/, "");
  return u.origin + (p || "/");
}

var OFFLINE = '<!doctype html><html lang="uk"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>Немає інтернету · Ліцей №2</title><body style="margin:0;font-family:system-ui,sans-serif;background:#14274E;color:#fff;display:grid;place-items:center;min-height:100vh;text-align:center;padding:24px">' +
  '<div><h1 style="font-size:24px">Немає інтернету</h1><p style="opacity:.8;max-width:320px">Ця сторінка ще не збережена на телефоні. Розклад і меню, які ви вже відкривали, працюють і без мережі.</p>' +
  '<p><a href="/schedule.html" style="color:#F6B800">Розклад уроків</a> · <a href="/menu.html" style="color:#F6B800">Меню їдальні</a></p></div></body></html>';

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url), same = url.origin === self.location.origin;

  if (req.mode === "navigate" && same) {
    e.respondWith(fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(pageKey(req.url), copy); }); }
      return res;
    }).catch(function () {
      return caches.open(VERSION).then(function (c) {
        return c.match(pageKey(req.url)).then(function (hit) {
          return hit || new Response(OFFLINE, { headers: { "Content-Type": "text/html; charset=utf-8" } });
        });
      });
    }));
    return;
  }

  if (same || FONT_HOSTS.indexOf(url.hostname) > -1) {
    e.respondWith(caches.open(VERSION).then(function (c) {
      return c.match(req).then(function (hit) {
        var net = fetch(req).then(function (res) {
          if (res.ok || res.type === "opaque") {
            c.put(req, res.clone());
            /* та сама адреса з іншою ?v= - стара версія файлу більше не потрібна */
            if (same && url.search) c.keys().then(function (ks) {
              ks.forEach(function (k) { var ku = new URL(k.url); if (ku.pathname === url.pathname && ku.search !== url.search) c.delete(k); });
            });
          }
          return res;
        }).catch(function () { return hit; });
        return hit || net;
      });
    }));
  }
});
