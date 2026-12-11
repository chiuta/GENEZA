/* Service worker GENEZA — SPDX-License-Identifier: Apache-2.0
   Cache „mai întâi din cache, reîmprospătat în fundal” pentru cele două pagini și pachetele de limbă. */
const V = "geneza-709ad9c5ccfd";
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(["viata3d.html", "jocul-vietii.html"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("geneza-") && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => { if (res.ok && /\.(html|js)$/.test(u.pathname)) c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  })));
});
