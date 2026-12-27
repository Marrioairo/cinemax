# Decisiones de arquitectura (ADR)

Fecha: 27 de diciembre de 2026 · Estado: aceptado para la versión 1.0

Este documento explica **por qué** el sistema está hecho así, para que a futuro
(Mario u otra persona) se entienda y se pueda cambiar con cuidado.

---

## ADR-1: PWA offline-first, sin servidor obligatorio

**Contexto.** La mamá de Mario necesita cobrar en una tiendita a granel y de
queso, desde cualquier aparato, de forma simple, barata y segura. El usuario pidió
expresamente que **funcione sin internet** y sea **compatible con cualquier
sistema**.

**Decisión.** Construir una **PWA** (aplicación web instalable) de **puro
front-end** (HTML + CSS + JavaScript), que guarda los datos **en el propio
dispositivo** con `localStorage` y usa un **service worker** para funcionar sin
internet. Se publica gratis en **GitHub Pages**.

**Por qué:**
- Una PWA corre en **cualquier navegador** (Android, iPhone, Windows, Mac, Linux):
  cumple "compatible con cualquier sistema" sin escribir varias apps.
- El service worker + `localStorage` dan **funcionamiento sin internet de verdad**:
  la venta nunca se detiene por falta de red.
- Sin servidor que mantener = **$0 y casi cero mantenimiento**.

**Consecuencias / qué se pierde.**
- Los datos **no se sincronizan solos** entre aparatos. Se mitiga con
  **respaldo/restauración** (archivo JSON) y con el catálogo semilla en el repo.
- El "login" es un **PIN local**, no autenticación en servidor (ver ADR-4).

---

## ADR-2: El dinero se maneja en CENTAVOS ENTEROS

**Contexto.** Las computadoras no suman decimales con exactitud
(`0.1 + 0.2 ≠ 0.3`). En un cobro, un centavo mal redondeado repetido es dinero
real perdido o cobrado de más.

**Decisión.** Toda la lógica de dinero (`src/lib/calculos.js`) trabaja con
**enteros en centavos**. Solo al **mostrar** se convierte a pesos
(`formatearMXN`). La venta a granel usa
`importe = redondear(precioPorKiloCentavos × gramos ÷ 1000)`.

**Por qué:** exactitud y resultados predecibles y fáciles de explicar.

**Consecuencias.** Hay que convertir pesos↔centavos en los bordes (entrada y
pantalla). Esto está centralizado en `pesosACentavos` / `centavosAPesos` y
**cubierto por pruebas automáticas** (`tests/calculos.test.js`), incluyendo el
caso del negocio (350 g a $120/kg = $42.00; cambio de $100 = $58.00).

---

## ADR-3: Sin framework ni paso de compilación

**Decisión.** No usar React/Vue ni empaquetadores. Archivos estáticos servidos
tal cual, con **módulos ES** nativos del navegador.

**Por qué:**
- Máxima compatibilidad y **cero dependencias que instalar o que se rompan**.
- Mario puede abrir cualquier archivo y entender qué hace.
- Las pruebas corren con el motor **incluido en Node** (`node --test`), sin
  instalar nada.

**Consecuencias.** Para proyectos grandes un framework ayudaría; para esta app el
tamaño es chico y la simplicidad gana.

---

## ADR-4: "Login" = PIN local (con honestidad sobre su alcance)

**Contexto.** Se pidió "usuario y contraseña simples" y roles (admin edita
precios; vendedor solo vende). Pero sin servidor **no existe** una contraseña que
se verifique en la nube.

**Decisión.** Un **PIN opcional** que bloquea la app al abrir (candado local), y
un **modo vendedor** que oculta editar catálogo y ajustes. Se guarda en el
dispositivo.

**Por qué:** cubre el caso real ("que no cualquiera entre y cambie precios") sin
la complejidad ni el costo de un servidor de cuentas.

**Consecuencias / límite honesto.** No protege contra alguien con conocimientos
técnicos y acceso físico al aparato (los datos están en el navegador). Para una
tiendita en el teléfono de la dueña es suficiente. **Login real en la nube llega
con ADR-5 si algún día se necesita.**

---

## ADR-5: Camino de crecimiento — sincronización en la nube (futuro, opcional)

**Decisión (preparada, no activada).** Si en el futuro se necesitan **dos puntos
de cobro con datos compartidos en vivo** y login real, se agrega **Supabase**
(base de datos + autenticación) como una capa de sincronización, **sin rehacer la
app**: la lógica de cálculo y la interfaz no cambian; solo `src/lib/almacen.js`
gana una función de "subir/bajar" cambios cuando hay internet.

**Por qué así:** la app ya separa la **lógica** (pura, probada) del **guardado**
(`almacen.js`). Cambiar dónde se guarda no toca el resto.

**Cuidados antes de activarlo** (ver `comparacion-alojamiento.md`):
- Nunca poner llaves/contraseñas en el repo: van en variables de entorno
  (`.env.example` muestra cuáles, sin valores reales).
- El plan gratis de Supabase **se pausa tras ~7 días sin uso** y **no trae
  respaldos automáticos**: confirmar límites en la fuente oficial y decidir con
  Mario antes de depender de él.
- Hospedaje: seguir en GitHub Pages o Cloudflare Pages (Vercel gratis es solo uso
  no comercial).

---

## Mapa del código

```
index.html              La app (pantallas: Vender, Catálogo, Historial, Ajustes)
manifest.webmanifest    Hace la app instalable
service-worker.js       Hace que funcione sin internet (cachea los archivos)
src/estilos.css         Diseño (botones grandes, celular primero)
src/app.js              Une todo con la pantalla
src/lib/calculos.js     Cuentas de dinero (centavos) — PROBADO
src/lib/venta.js        Armar líneas de venta y buscar productos — PROBADO
src/lib/exportar.js     Historial a CSV (Excel) — PROBADO
src/lib/almacen.js      Guardar en el dispositivo (localStorage) + respaldo
tests/                  Pruebas automáticas (npm test)
datos/catalogo-ejemplo.json   Productos de muestra (NO precios reales)
```
