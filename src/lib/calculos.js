// Lógica de cálculo del punto de venta.
//
// DECISIÓN CLAVE: todo el dinero se maneja internamente en CENTAVOS ENTEROS.
// Nunca se suman ni multiplican pesos con decimales (0.1 + 0.2 en una
// computadora NO da 0.3). Al trabajar con enteros, las cuentas de la tienda
// son exactas y predecibles. Solo al mostrar en pantalla se convierte a pesos.
//
// Este archivo no toca el navegador ni la pantalla: solo son cuentas.
// Por eso se puede probar automáticamente con "npm test".

/**
 * Convierte pesos (con o sin decimales) a centavos enteros.
 * Acepta número (42.5) o texto ("42.5", "42,5", "$42.50").
 * Redondea al centavo más cercano para evitar fracciones imposibles de cobrar.
 * @param {number|string} pesos
 * @returns {number} centavos enteros (>= 0)
 */
export function pesosACentavos(pesos) {
  let n;
  if (typeof pesos === "string") {
    // Quitar símbolo de peso, espacios, y aceptar coma decimal.
    const limpio = pesos.replace(/\$/g, "").replace(/\s/g, "").replace(",", ".");
    n = Number(limpio);
  } else {
    n = Number(pesos);
  }
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n * 100);
}

/**
 * Convierte centavos enteros a pesos (número con decimales), para cálculos
 * intermedios o pruebas. Para mostrar en pantalla, usar formatearMXN.
 * @param {number} centavos
 * @returns {number}
 */
export function centavosAPesos(centavos) {
  return Math.round(centavos) / 100;
}

/**
 * Importe de una venta por peso (a granel).
 * Fórmula: precio por kilo × gramos ÷ 1000, redondeado al centavo.
 * Ejemplo del negocio: 350 g de queso a $120/kg = $42.00.
 * @param {number} precioPorKiloCentavos  precio de 1 kg, en centavos (12000 = $120.00)
 * @param {number} gramos  cantidad vendida en gramos (350 = 350 g)
 * @returns {number} importe en centavos enteros
 */
export function importeGramos(precioPorKiloCentavos, gramos) {
  const pk = Math.max(0, Number(precioPorKiloCentavos) || 0);
  const g = Math.max(0, Number(gramos) || 0);
  // Redondeo "medio hacia arriba": el medio centavo favorece a nadie en
  // particular pero es consistente y fácil de explicar.
  return Math.round((pk * g) / 1000);
}

/**
 * Importe de una venta por pieza.
 * Fórmula: precio por pieza × cantidad.
 * @param {number} precioPiezaCentavos  precio de 1 pieza, en centavos
 * @param {number} cantidad  número de piezas (entero >= 0)
 * @returns {number} importe en centavos enteros
 */
export function importePieza(precioPiezaCentavos, cantidad) {
  const pp = Math.max(0, Number(precioPiezaCentavos) || 0);
  const c = Math.max(0, Math.trunc(Number(cantidad) || 0));
  return pp * c;
}

/**
 * Suma el total del carrito.
 * @param {Array<{importeCentavos:number}>} lineas
 * @returns {number} total en centavos enteros
 */
export function totalCarrito(lineas) {
  if (!Array.isArray(lineas)) return 0;
  return lineas.reduce((suma, l) => suma + (Number(l && l.importeCentavos) || 0), 0);
}

/**
 * Calcula el cambio a devolver.
 * Ejemplo: total $42.00, pagó con $100.00 => cambio $58.00.
 * Puede ser negativo: eso significa que el pago NO alcanza.
 * @param {number} totalCentavos
 * @param {number} pagoCentavos
 * @returns {number} cambio en centavos (negativo si el pago no alcanza)
 */
export function cambio(totalCentavos, pagoCentavos) {
  return (Number(pagoCentavos) || 0) - (Number(totalCentavos) || 0);
}

/**
 * ¿El pago alcanza para cubrir el total?
 * @param {number} totalCentavos
 * @param {number} pagoCentavos
 * @returns {boolean}
 */
export function pagoSuficiente(totalCentavos, pagoCentavos) {
  return (Number(pagoCentavos) || 0) >= (Number(totalCentavos) || 0);
}

/**
 * Total vendido en una fecha dada (para el historial "total del día").
 * @param {Array<{fechaISO:string, totalCentavos:number}>} ventas
 * @param {string} fechaYYYYMMDD  fecha local en formato "AAAA-MM-DD"
 * @returns {number} total del día en centavos enteros
 */
export function totalDelDia(ventas, fechaYYYYMMDD) {
  if (!Array.isArray(ventas)) return 0;
  return ventas
    .filter((v) => v && typeof v.fechaISO === "string" && v.fechaISO.slice(0, 10) === fechaYYYYMMDD)
    .reduce((suma, v) => suma + (Number(v.totalCentavos) || 0), 0);
}

/**
 * Formatea centavos como pesos mexicanos para mostrar en pantalla.
 * Ejemplo: 4200 => "$42.00", 123450 => "$1,234.50".
 * @param {number} centavos
 * @returns {string}
 */
export function formatearMXN(centavos) {
  const c = Math.round(Number(centavos) || 0);
  const negativo = c < 0;
  const abs = Math.abs(c);
  const pesos = Math.trunc(abs / 100);
  const resto = abs % 100;
  const pesosConComas = pesos.toLocaleString("en-US"); // separador de miles con coma
  const decimales = String(resto).padStart(2, "0");
  return (negativo ? "-$" : "$") + pesosConComas + "." + decimales;
}
