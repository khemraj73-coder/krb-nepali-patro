/* SPDX-License-Identifier: MIT */
"use strict";
const CACHE = "krb-nepali-patro-v11";
const FILES = ["./", "./index.html", "./styles.css", "./app.js", "./js/state.js", "./js/meta.js", "./js/util.js", "./js/i18n.js", "./js/calendar.js", "./js/events.js", "./js/reminders.js", "./js/ui.js", "./js/planner.js", "./js/art.js", "./js/share.js", "./js/astro.js", "./js/panchang.js", "./js/parva.js", "./js/update.js", "./js/crypto.js", "./js/widgets.js", "./js/info_center.js", "./manifest.webmanifest", "./favicon.ico", "./favicon-16.png", "./favicon-32.png", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png", "./data/bs_calendar.json"];
self.addEventListener("install", event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => {
    const net = fetch(req).then(response => {
      if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(req, copy)); }
      return response;
    }).catch(() => hit || caches.match("./index.html"));
    if (hit) { event.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
