/* Rumbo instalable. Siempre pide primero la versión publicada; la copia guardada solo se usa sin internet.
   Guarda únicamente las páginas e íconos de la app: los datos de los negocios van a Apps Script y no pasan por aquí. */
const CACHE = "rumbo-1";
const ARCHIVOS = ["./", "manual.html", "manifest.webmanifest", "iconos/icono-192.png", "iconos/icono-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  // En lalagunatp.github.io puede haber otros sitios: solo se borran cachés de Rumbo.
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("rumbo-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // Se guarda sin parámetros: ?modo y ?codigo abren la misma página y los códigos no quedan en el caché.
  const clave = url.origin + url.pathname;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(clave, copia)).catch(() => {})); }
    return r;
  }).catch(async () => (await caches.match(clave)) || Response.error()));
});
