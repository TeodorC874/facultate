// Aplicația pornește din telefon; dacă este internet, copia se împrospătează pentru deschiderea următoare.
const DEPOZIT = "facultate";
const FISIERE = ["./", "lectii.bin", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", ev => ev.waitUntil(
  caches.open(DEPOZIT).then(d => d.addAll(FISIERE.map(f => new Request(f, { cache: "no-cache" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", ev => ev.waitUntil(self.clients.claim()));
self.addEventListener("fetch", ev => {
  const { request } = ev;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  const depozit = caches.open(DEPOZIT);
  const nou = depozit.then(async d => {
    const r = await fetch(request.url, { cache: "no-cache" });
    if (r.ok) await d.put(request.url, r.clone());
    return r;
  });
  ev.waitUntil(nou.catch(() => {}));
  ev.respondWith(depozit.then(async d => await d.match(request.url) ?? nou));
});
