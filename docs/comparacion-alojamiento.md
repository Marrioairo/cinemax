# Comparación: ¿cómo entran al sistema desde cualquier lugar?

**Pregunta:** ¿Cuál es la forma más simple, barata y segura de que la mamá de
Mario y quien ayude en la tienda entren solos al sistema desde cualquier
computadora o celular?

**Fecha de verificación de precios:** 27 de diciembre de 2026.

---

## ⚠️ Honestidad sobre las fuentes (léelo)

Este reporte se arma dentro de un entorno con **internet restringido**: solo
deja entrar a ciertos sitios. Por eso **no se pudieron abrir directamente** las
páginas oficiales de precios de **Supabase, Vercel, Netlify ni Tailscale**. Lo
que aparece de esos servicios viene de **búsquedas web** (páginas que resumen o
citan lo oficial), no de la página oficial abierta en vivo.

- Lo de **GitHub Pages** y **Cloudflare Pages** sí sale de su documentación
  oficial (a través de la búsqueda) y es más confiable.
- Todo lo demás está marcado como **"sin confirmar en fuente oficial"**.

**Lo bueno:** la opción recomendada **no cuesta nada y no depende de ninguno de
esos servicios de pago**, así que la duda de precios no afecta la decisión. Si
Mario quiere, puede pedir que se habiliten esos sitios para confirmar número por
número antes de pagar algo (y la regla es: **no se paga nada sin que Mario lo
apruebe**).

---

## Las 4 opciones comparadas

| Criterio | **A. PWA local (recomendada)** | B. PWA + nube con login (Supabase) | C. Servidor en casa + Tailscale | D. App nativa Android |
|---|---|---|---|---|
| **Costo al mes (MXN)** | **$0** | **$0** mientras alcance el plan gratis; luego ~$25 USD/mes | Luz + hardware (ver abajo) | $0 de servidor, pero mucho tiempo de Mario |
| **Entrar desde cualquier aparato** | Sí, con el enlace fijo (cada aparato guarda sus datos) | Sí, y **con los mismos datos** en todos | Sí, pero solo dentro de la red Tailscale | Solo Android |
| **Compatible con cualquier sistema** | ✅ Android, iPhone, Windows, Mac, Linux (cualquier navegador) | ✅ igual | ⚠️ depende del acceso remoto | ❌ solo Android |
| **Funciona sin internet** | ✅ **Siempre** (después de abrirla una vez) | ⚠️ Vende offline, pero sincroniza solo con internet | ❌ si se cae la luz/internet de casa, no hay sistema | ✅ si se programa offline |
| **Datos iguales en 2 aparatos a la vez** | ❌ No automático (se pasan con respaldo) | ✅ Sí, automático | ✅ Sí (mientras el servidor esté prendido) | Depende |
| **Seguridad / login** | PIN local (candado del aparato) | Login real usuario/contraseña en la nube | Login + red privada | Login local |
| **Respaldos** | Manual: botón "Descargar respaldo" (JSON) + CSV | Automáticos solo en plan de pago | A cargo de Mario | A cargo de Mario |
| **Si pierden el celular** | Se pierde lo de ESE aparato si no había respaldo | Los datos están en la nube: se recuperan | Datos en el servidor de casa | Se pierde lo del aparato |
| **Mantenimiento de Mario** | Casi nulo | Bajo (vigilar límites del plan gratis) | **Alto** (cuidar la máquina, luz, actualizaciones) | **Alto** (publicar y actualizar la app) |
| **Uso comercial permitido en plan gratis** | ✅ Sí (GitHub Pages / Cloudflare Pages) | ✅ Supabase sí; ⚠️ Vercel **no** y Tailscale **no** | ⚠️ Tailscale gratis es **solo uso no comercial** | n/a |

---

## Detalle y "qué se pierde" con cada una

### A. PWA local — **RECOMENDADA** ✅
Una página web instalable que **guarda todo en el propio aparato** y funciona
sin internet. Se publica **gratis en GitHub Pages** con un enlace fijo
(`https://marrioairo.github.io/cinemax/`). La mamá lo guarda en la pantalla de
inicio y lo abre como una app normal.

- **Costo:** $0. GitHub Pages es gratis en repositorios públicos.
  *(Fuente oficial GitHub, vía búsqueda, 2026-12-27: ~100 GB de tráfico al mes
  —tope "suave"—, sitio de hasta 1 GB. Para una tiendita eso es enorme: jamás se
  toca.)*
- **Funciona sin internet:** sí, siempre, una vez abierta la primera vez.
- **Compatible con todo:** cualquier navegador moderno (Android, iPhone, PC, Mac).
- **Qué se pierde:** los datos **no se sincronizan solos** entre dos aparatos. Si
  usan el celular de la mamá Y una computadora al mismo tiempo, cada uno lleva su
  propio catálogo e historial. Se pasan los datos con el botón **"Descargar
  respaldo"** en un aparato y **"Restaurar respaldo"** en el otro. Para una tienda
  con **un solo punto de cobro** (lo normal en una tiendita), esto no es problema.

> Alternativa de hospedaje gratis sin restricción comercial: **Cloudflare Pages**
> (ancho de banda ilimitado, 500 compilaciones/mes, *fuente oficial vía búsqueda*).
> GitHub Pages es más simple porque el código ya vive en GitHub.

### B. PWA + nube con login (Supabase) — buena para varios aparatos a la vez
Lo mismo de arriba, pero además guarda en una base de datos en la nube para que
**el celular y la computadora vean exactamente lo mismo** y haya login real.

- **Costo:** $0 en el plan gratis… con límites. *(Sin confirmar en fuente
  oficial; cifras de búsqueda 2026-12-27):* ~500 MB de base de datos, 50,000
  usuarios, **pero el proyecto gratis se "pausa" tras ~7 días sin actividad** y
  **no trae respaldos automáticos**. El plan de pago (Pro) ronda **$25 USD/mes**.
- **Riesgos que el negocio sí podría tocar:**
  - La **pausa por inactividad** (si cierran por vacaciones una semana, hay que
    entrar al panel y reactivar — algo técnico para la mamá).
  - **Sin respaldos automáticos** en gratis: habría que exportar a mano igual.
- **Qué se pierde si se descarta:** la sincronización automática entre aparatos y
  el login en la nube. (Se puede **agregar después** sin rehacer la app — ver el
  documento de arquitectura.)
- **Ojo con Vercel:** su plan gratis (Hobby) es **solo uso personal/no comercial**
  *(fuente: documentación de Vercel vía búsqueda; no se pudo abrir la página
  oficial)*. Una tienda es uso comercial → **no conviene Vercel gratis**. Por eso,
  si algún día se va a la nube, el hospedaje sigue siendo GitHub/Cloudflare y solo
  Supabase pone la base de datos.

### C. Servidor en casa + Tailscale — control total, pero frágil
Una mini PC o laptop vieja prendida en casa, con acceso remoto por Tailscale.

- **Costo:** el hardware + la luz. Una **mini PC nueva en México ronda los
  $2,000–$5,000 MXN** *(estimación, NO verificada en tienda oficial; hay que
  cotizar en Mercado Libre/Amazon México)*; una laptop vieja que ya tengan, $0.
  Luz: una mini PC encendida todo el día consume poco, pero suma.
- **Tailscale gratis (Personal):** 6 usuarios, dispositivos ilimitados, gratis
  *(fuente: docs de Tailscale vía búsqueda, 2026-12-27)*, **pero solo para uso no
  comercial**. Una tienda es comercial → quedaría en zona gris.
- **Qué se pierde / por qué se descarta:** si **se va la luz o el internet de la
  casa, la tienda se queda sin sistema**. Y alguien (Mario) tiene que cuidar esa
  máquina: actualizaciones, que no se apague, respaldos. Es el que **más
  mantenimiento** pide. Choca con el pedido de "lo más simple".

### D. App nativa Android — descartada
- **Qué se pierde / por qué se descarta:** solo serviría en Android (no iPhone ni
  PC), hay que **publicarla y actualizarla** (más trabajo para Mario), y no da
  ninguna ventaja frente a la PWA para este negocio. La PWA ya se "instala" en la
  pantalla de inicio y se ve como app.

---

## 🏆 Recomendación única

**Opción A: PWA local, publicada gratis en GitHub Pages.**

**Por qué:**
1. **Es lo que pediste:** funciona **sin internet** y es **compatible con
   cualquier sistema** (es justo lo que mejor hace una PWA).
2. **Cuesta $0 y no toca ningún límite de pago**, así que no hay sorpresas de
   cobro ni cuentas que vigilar.
3. **Lo más simple para la mamá:** un enlace fijo, se instala como app, y a vender.
4. **Lo más simple para Mario:** sin servidor que cuidar, sin plan que se pause.
5. **Seguridad razonable:** PIN para abrir y respaldo descargable. Nada de
   contraseñas ni datos del negocio en internet.

**Única cosa que NO hace sola** y hay que tener clara: no sincroniza en vivo
entre dos aparatos. Mientras la tienda cobre desde **un** aparato (con respaldos
de vez en cuando), es la mejor opción. **El día que de verdad necesiten dos
puntos de cobro con datos compartidos en vivo**, se enciende la sincronización
con Supabase (plan gratis para empezar) **sin rehacer la app** — así está
preparada a propósito.

---

## Fuentes
- GitHub Pages (límites): https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- Cloudflare Pages (límites): https://developers.cloudflare.com/pages/platform/limits
- Vercel Hobby / uso justo: https://vercel.com/docs/limits/fair-use-guidelines  *(no se pudo abrir desde este entorno)*
- Supabase precios: https://supabase.com/pricing  *(no se pudo abrir desde este entorno)*
- Netlify precios (ahora por créditos): https://www.netlify.com/pricing/  *(no se pudo abrir desde este entorno)*
- Tailscale precios: https://tailscale.com/pricing  *(no se pudo abrir desde este entorno)*

*Las páginas marcadas "no se pudo abrir" se resumieron desde resultados de
búsqueda del 27 de diciembre de 2026. Confírmalas en la fuente oficial antes de
contratar o pagar cualquier servicio.*
