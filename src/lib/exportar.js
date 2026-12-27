// Exportación del historial de ventas a CSV (abre en Excel / Google Sheets).
// Lógica pura y probable automáticamente.

import { centavosAPesos } from "./calculos.js";

/**
 * Escapa un valor para CSV: si tiene coma, comillas o salto de línea,
 * lo encierra en comillas y duplica las comillas internas.
 * @param {*} valor
 * @returns {string}
 */
export function campoCSV(valor) {
  const s = String(valor ?? "");
  if (/[",\n\r]/.test(s)) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

/**
 * Convierte una lista de ventas a texto CSV, una fila por línea vendida.
 * Columnas: Fecha, Hora, Codigo, Producto, Unidad, Cantidad, PrecioUnitario, Importe, TotalVenta, PagoCon, Cambio
 * @param {Array} ventas
 * @returns {string}
 */
export function ventasACSV(ventas) {
  const encabezado = [
    "Fecha",
    "Hora",
    "Codigo",
    "Producto",
    "Unidad",
    "Cantidad",
    "PrecioUnitario",
    "Importe",
    "TotalVenta",
    "PagoCon",
    "Cambio",
  ];
  const filas = [encabezado.map(campoCSV).join(",")];

  if (!Array.isArray(ventas)) return filas.join("\n");

  for (const venta of ventas) {
    if (!venta || !Array.isArray(venta.lineas)) continue;
    const fechaISO = String(venta.fechaISO || "");
    const fecha = fechaISO.slice(0, 10);
    const hora = fechaISO.slice(11, 19);
    for (const l of venta.lineas) {
      const cantidadTexto = l.unidad === "kilo" ? `${l.cantidad} g` : `${l.cantidad} pz`;
      filas.push(
        [
          fecha,
          hora,
          l.codigo,
          l.nombre,
          l.unidad,
          cantidadTexto,
          centavosAPesos(l.precioCentavos).toFixed(2),
          centavosAPesos(l.importeCentavos).toFixed(2),
          centavosAPesos(venta.totalCentavos).toFixed(2),
          centavosAPesos(venta.pagoCentavos).toFixed(2),
          centavosAPesos(venta.cambioCentavos).toFixed(2),
        ]
          .map(campoCSV)
          .join(",")
      );
    }
  }
  return filas.join("\n");
}
