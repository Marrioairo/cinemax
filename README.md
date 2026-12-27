# 🧀 Tiendita — Punto de venta a granel y queso

Sistema sencillo para cobrar en una tienda de productos a granel y queso.
Hecho para la mamá de Mario: **botones grandes, en español, pensado para el
celular** y para una persona no técnica.

- ✅ **Funciona sin internet** (una vez abierta la primera vez).
- ✅ **Compatible con cualquier sistema**: Android, iPhone, Windows, Mac, Linux
  (solo necesita un navegador).
- ✅ Se instala en la pantalla de inicio como una app.
- ✅ **No cuesta nada** y no guarda datos ni contraseñas en internet.

Enlace cuando esté publicado: **https://marrioairo.github.io/cinemax/**
*(se activa al seguir los pasos de "Publicar en internet" más abajo).*

---

## ¿Qué hace?

- **Vender sin escáner:** tocas el producto, eliges gramos (atajos 100–1000 g o
  peso libre) o piezas (con + / −), se arma el carrito y ves el **total grande**.
- **Cobrar:** escribes con cuánto pagó el cliente y la app te dice el **cambio**.
- **Catálogo:** agrega, edita y borra productos con **tu propio código**, nombre,
  precio y unidad (kilo o pieza). Busca por nombre o código.
- **Historial:** ventas del día, **total del día** y **exportar a CSV** (se abre
  en Excel o Google Sheets).
- **Respaldo:** descarga una copia de todo, o pásala a otro aparato.
- **PIN opcional:** un candado sencillo para que no cualquiera cambie precios.

> Ejemplo probado: **350 g de queso a $120/kg = $42.00**; pagó con $100 →
> **cambio $58.00**. (Esto lo revisa una prueba automática, ver "Pruebas".)

---

## 📱 Probarlo en tu celular (lo más rápido)

**Opción 1 — Ya publicado (recomendado):** abre
`https://marrioairo.github.io/cinemax/` en el navegador del celular. Luego:

- **Android (Chrome):** menú ⋮ → **"Agregar a la pantalla principal"**.
- **iPhone (Safari):** botón **Compartir** → **"Agregar a inicio"**.

Ya quedó como app. Ábrela, entra a **Ajustes → "Cargar ejemplo"** para ver
productos de prueba, y haz una venta.

**Opción 2 — Probar en tu computadora antes de publicar:**

```bash
npm run serve
```

Abre `http://localhost:8080`. (Necesitas tener Node instalado; nada más.)

---

## 🌐 Publicar en internet (gratis, una sola vez)

La app se publica sola con **GitHub Pages**. Pasos (una vez):

1. En GitHub, entra al repositorio → **Settings** → **Pages**.
2. En **"Build and deployment" → Source**, elige **"GitHub Actions"**.
3. Cuando los cambios lleguen a la rama principal (`master`), se publica solo.
   También puedes publicar a mano: pestaña **Actions** → *"Publicar en GitHub
   Pages"* → **Run workflow**.
4. En 1–2 minutos estará en **https://marrioairo.github.io/cinemax/**.

No hay que pagar nada ni instalar servidores. Para entender por qué se eligió
esto (y qué otras opciones había), lee
[`docs/comparacion-alojamiento.md`](docs/comparacion-alojamiento.md).

---

## 🧪 Pruebas

La lógica de cobro (gramos × precio, cambio, total del día, exportar CSV) tiene
**pruebas automáticas** con números reales. Para correrlas:

```bash
npm test
```

No instala nada: usa el motor de pruebas incluido en Node. Las mismas pruebas
corren solas en cada cambio (ver `.github/workflows/pruebas.yml`).

---

## 🗂️ Estructura del proyecto

```
index.html              La app
manifest.webmanifest    Hace la app instalable
service-worker.js       Hace que funcione sin internet
src/estilos.css         Diseño (botones grandes, celular primero)
src/app.js              La interfaz
src/lib/calculos.js     Cuentas de dinero (en centavos, exactas)   ← probado
src/lib/venta.js        Armar ventas y buscar productos             ← probado
src/lib/exportar.js     Exportar historial a CSV                    ← probado
src/lib/almacen.js      Guardar en el dispositivo + respaldo
tests/                  Pruebas automáticas
datos/catalogo-ejemplo.json   Productos de muestra (NO precios reales)
docs/                   Comparación de alojamiento y decisiones
servidor-local.js       Servidor para probar en tu compu
.env.example            Variables para el futuro (nube); la app NO las necesita
```

---

## 🔒 Seguridad y datos

- **No se suben datos del negocio ni contraseñas a internet.** Todo vive en el
  aparato donde se usa.
- El **PIN** es un candado local (no una cuenta de internet). Protege que no
  cualquiera edite precios. Para un celular personal de la dueña, es suficiente.
- **Haz respaldos de vez en cuando** (Ajustes → "Descargar respaldo"). Si se
  pierde o se formatea el celular **sin respaldo**, se pierden los datos de ese
  aparato.
- El `.env` real **nunca** se sube al repositorio (ya está en `.gitignore`).

---

## ❓ Preguntas comunes

- **¿Se ve lo mismo en el celular y en la computadora?** No automáticamente:
  cada aparato guarda lo suyo. Para igualarlos, descarga el respaldo en uno y
  restáuralo en el otro. (Si algún día necesitan dos cajas cobrando a la vez con
  datos compartidos en vivo, se puede activar la nube — ver
  [`docs/decisiones-arquitectura.md`](docs/decisiones-arquitectura.md).)
- **¿Y si se va el internet?** Sigue vendiendo normal. La app no lo necesita.
- **¿Puedo cambiar los productos y precios?** Sí, en la pestaña **Catálogo**.
  Los de ejemplo son solo de prueba; bórralos y pon los reales.

---

Licencia: MIT.
