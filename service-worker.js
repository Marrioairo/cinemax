// Service worker: hace que la app funcione SIN INTERNET.
// Guarda ("cachea") los archivos de la app la primera vez que se abre con
// internet. Después, abre siempre desde esa copia, haya o no conexión.
//
// Cuando se publique una versión nueva, sube el número de CACHE y los
// navegadores descargarán los archivos nuevos la próxima vez que haya internet.

const CACHE = "tiendita-v1.0.0";

const ARCHIVOS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./src/estilos.css",
  "./src/app.js",
  "./src/lib/calculos.js",
  "./src/lib/venta.js",
  "./src/lib/exportar.js",
  "./src/lib/almacen.js",
  "./datos/catalogo-ejemplo.json",
  "./iconos/icono.svg",
  "./iconos/icono-192.png",
  "./iconos/icono-512.png",
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(CACHE).then((cache) =>
      // addAll falla si un archivo no existe; usamos un intento tolerante.
      Promise.allSettled(ARCHIVOS.map((a) => cache.add(a)))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((c) => c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (evento) => {
  const req = evento.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // solo archivos propios

  evento.respondWith(
    caches.match(req).then((guardado) => {
      if (guardado) return guardado;
      return fetch(req)
        .then((resp) => {
          // Guardar una copia para la próxima vez (offline).
          if (resp && resp.ok) {
            const copia = resp.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copia));
          }
          return resp;
        })
        .catch(() =>
          // Sin conexión y sin copia: si es una navegación, mostrar la app.
          req.mode === "navigate" ? caches.match("./index.html") : Response.error()
        );
    })
  );
});
