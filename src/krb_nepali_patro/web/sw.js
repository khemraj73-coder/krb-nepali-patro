/* SPDX-License-Identifier: MIT */
"use strict";
const CACHE = "krb-nepali-patro-v7";
const FILES = ["./", "./index.html", "./styles.css", "./app.js", "./js/state.js", "./js/meta.js", "./js/util.js", "./js/i18n.js", "./js/calendar.js", "./js/events.js", "./js/reminders.js", "./js/ui.js", "./js/planner.js", "./js/art.js", "./js/share.js", "./js/astro.js", "./js/panchang.js", "./js/parva.js", "./manifest.webmanifest", "./favicon.ico", "./favicon-16.png", "./favicon-32.png", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png", "./data/bs_calendar.json"];
self.addEventListener("install", event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(caches.match(event.request).then(hit => hit || fetch(event.request).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(event.request, copy)); }
    return response;
  }).catch(() => caches.match("./index.html"))));
});
