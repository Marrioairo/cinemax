// Guardado de datos EN EL PROPIO DISPOSITIVO (sin internet, sin servidor).
// Usa localStorage del navegador: los datos se quedan en el teléfono o la
// computadora donde se usó la app. Por eso funciona aunque no haya internet.
//
// Para pasar los datos a otro aparato o hacer respaldo, se usa exportar/
// importar el archivo de respaldo (JSON). Eso lo maneja la pantalla de Ajustes.

const CLAVE_CATALOGO = "tiendita.catalogo";
const CLAVE_VENTAS = "tiendita.ventas";
const CLAVE_AJUSTES = "tiendita.ajustes";
export const VERSION_DATOS = 1;

function leer(clave, porDefecto) {
  try {
    const crudo = localStorage.getItem(clave);
    if (crudo === null) return porDefecto;
    return JSON.parse(crudo);
  } catch {
    return porDefecto;
  }
}

function guardar(clave, valor) {
  localStorage.setItem(clave, JSON.stringify(valor));
}

// Genera un id único simple sin depender de librerías externas.
export function nuevoId() {
  if (globalThis.crypto && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

// --- CATÁLOGO ---------------------------------------------------------------

export function obtenerCatalogo() {
  const c = leer(CLAVE_CATALOGO, []);
  return Array.isArray(c) ? c : [];
}

export function guardarCatalogo(catalogo) {
  guardar(CLAVE_CATALOGO, catalogo);
}

export function agregarProducto({ codigo, nombre, precioCentavos, unidad }) {
  const catalogo = obtenerCatalogo();
  const producto = {
    id: nuevoId(),
    codigo: String(codigo || "").trim(),
    nombre: String(nombre || "").trim(),
    precioCentavos: Math.max(0, Math.round(Number(precioCentavos) || 0)),
    unidad: unidad === "pieza" ? "pieza" : "kilo",
  };
  catalogo.push(producto);
  guardarCatalogo(catalogo);
  return producto;
}

export function editarProducto(id, cambios) {
  const catalogo = obtenerCatalogo();
  const i = catalogo.findIndex((p) => p.id === id);
  if (i === -1) return null;
  const p = catalogo[i];
  catalogo[i] = {
    ...p,
    codigo: cambios.codigo !== undefined ? String(cambios.codigo).trim() : p.codigo,
    nombre: cambios.nombre !== undefined ? String(cambios.nombre).trim() : p.nombre,
    precioCentavos:
      cambios.precioCentavos !== undefined
        ? Math.max(0, Math.round(Number(cambios.precioCentavos) || 0))
        : p.precioCentavos,
    unidad: cambios.unidad !== undefined ? (cambios.unidad === "pieza" ? "pieza" : "kilo") : p.unidad,
  };
  guardarCatalogo(catalogo);
  return catalogo[i];
}

export function borrarProducto(id) {
  guardarCatalogo(obtenerCatalogo().filter((p) => p.id !== id));
}

// --- VENTAS -----------------------------------------------------------------

export function obtenerVentas() {
  const v = leer(CLAVE_VENTAS, []);
  return Array.isArray(v) ? v : [];
}

export function guardarVenta(venta) {
  const ventas = obtenerVentas();
  const registro = {
    id: nuevoId(),
    fechaISO: venta.fechaISO || fechaLocalISO(),
    lineas: venta.lineas || [],
    totalCentavos: venta.totalCentavos || 0,
    pagoCentavos: venta.pagoCentavos || 0,
    cambioCentavos: venta.cambioCentavos || 0,
  };
  ventas.push(registro);
  guardar(CLAVE_VENTAS, ventas);
  return registro;
}

export function borrarVenta(id) {
  guardar(CLAVE_VENTAS, obtenerVentas().filter((v) => v.id !== id));
}

// --- AJUSTES ----------------------------------------------------------------

export function obtenerAjustes() {
  const a = leer(CLAVE_AJUSTES, {});
  return { pinAdmin: null, ...a };
}

export function guardarAjustes(ajustes) {
  guardar(CLAVE_AJUSTES, { ...obtenerAjustes(), ...ajustes });
}

// --- RESPALDO (exportar / importar todo) ------------------------------------

export function exportarRespaldo() {
  return {
    tipo: "respaldo-tiendita",
    version: VERSION_DATOS,
    fecha: fechaLocalISO(),
    catalogo: obtenerCatalogo(),
    ventas: obtenerVentas(),
  };
}

/**
 * Importa un respaldo. Por defecto REEMPLAZA todo. Devuelve un resumen.
 * @param {object} datos  objeto del respaldo
 * @param {{combinar?: boolean}} opciones
 */
export function importarRespaldo(datos, opciones = {}) {
  if (!datos || datos.tipo !== "respaldo-tiendita") {
    throw new Error("El archivo no es un respaldo válido de la tiendita.");
  }
  const catalogo = Array.isArray(datos.catalogo) ? datos.catalogo : [];
  const ventas = Array.isArray(datos.ventas) ? datos.ventas : [];
  if (opciones.combinar) {
    const catActual = obtenerCatalogo();
    const idsActuales = new Set(catActual.map((p) => p.id));
    const ventActual = obtenerVentas();
    const idsVentas = new Set(ventActual.map((v) => v.id));
    guardarCatalogo(catActual.concat(catalogo.filter((p) => !idsActuales.has(p.id))));
    guardar(CLAVE_VENTAS, ventActual.concat(ventas.filter((v) => !idsVentas.has(v.id))));
  } else {
    guardarCatalogo(catalogo);
    guardar(CLAVE_VENTAS, ventas);
  }
  return { productos: catalogo.length, ventas: ventas.length };
}

export function borrarTodo() {
  localStorage.removeItem(CLAVE_CATALOGO);
  localStorage.removeItem(CLAVE_VENTAS);
}

// --- UTILIDAD DE FECHA ------------------------------------------------------

/**
 * Fecha y hora LOCAL del dispositivo en formato "AAAA-MM-DDTHH:MM:SS".
 * Se usa la fecha local (no UTC) para que "el total del día" coincida con el
 * día real de la tienda.
 */
export function fechaLocalISO(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return (
    `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` +
    `T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
  );
}

export function hoyLocal(d = new Date()) {
  return fechaLocalISO(d).slice(0, 10);
}
