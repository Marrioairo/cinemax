// Servidor web MUY sencillo para PROBAR la app en tu computadora.
// No se usa en producción (en internet la publica GitHub Pages).
//
// Uso:   npm run serve      y luego abre http://localhost:8080
//
// Solo usa cosas incluidas en Node, sin instalar nada.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const RAIZ = process.cwd();
const PUERTO = process.env.PUERTO || 8080;

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

const servidor = createServer(async (req, res) => {
  try {
    let ruta = decodeURIComponent(new URL(req.url, `http://${req.headers.host}`).pathname);
    if (ruta === "/") ruta = "/index.html";
    // Evitar salir de la carpeta del proyecto.
    const archivo = normalize(join(RAIZ, ruta));
    if (!archivo.startsWith(RAIZ)) {
      res.writeHead(403).end("Prohibido");
      return;
    }
    const contenido = await readFile(archivo);
    res.writeHead(200, { "Content-Type": TIPOS[extname(archivo)] || "application/octet-stream" });
    res.end(contenido);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("No encontrado");
  }
});

servidor.listen(PUERTO, () => {
  console.log(`Tiendita en prueba: http://localhost:${PUERTO}`);
});
