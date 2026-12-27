// Armado de líneas de venta a partir de un producto del catálogo.
// Es lógica pura (sin pantalla) para poder probarla automáticamente.

import { importeGramos, importePieza } from "./calculos.js";

/**
 * @typedef {Object} Producto
 * @property {string} id
 * @property {string} codigo
 * @property {string} nombre
 * @property {number} precioCentavos  precio por kilo (si granel) o por pieza
 * @property {"kilo"|"pieza"} unidad
 */

/**
 * @typedef {Object} Linea
 * @property {string} productoId
 * @property {string} codigo
 * @property {string} nombre
 * @property {"kilo"|"pieza"} unidad
 * @property {number} cantidad      gramos (si kilo) o número de piezas
 * @property {number} precioCentavos
 * @property {number} importeCentavos
 */

/**
 * Crea una línea de venta a granel (por peso).
 * @param {Producto} producto
 * @param {number} gramos
 * @returns {Linea}
 */
export function crearLineaGranel(producto, gramos) {
  const g = Math.max(0, Number(gramos) || 0);
  return {
    productoId: producto.id,
    codigo: producto.codigo,
    nombre: producto.nombre,
    unidad: "kilo",
    cantidad: g,
    precioCentavos: producto.precioCentavos,
    importeCentavos: importeGramos(producto.precioCentavos, g),
  };
}

/**
 * Crea una línea de venta por pieza.
 * @param {Producto} producto
 * @param {number} piezas
 * @returns {Linea}
 */
export function crearLineaPieza(producto, piezas) {
  const c = Math.max(0, Math.trunc(Number(piezas) || 0));
  return {
    productoId: producto.id,
    codigo: producto.codigo,
    nombre: producto.nombre,
    unidad: "pieza",
    cantidad: c,
    precioCentavos: producto.precioCentavos,
    importeCentavos: importePieza(producto.precioCentavos, c),
  };
}

/**
 * Crea una línea según la unidad del producto.
 * @param {Producto} producto
 * @param {number} cantidad  gramos o piezas según la unidad del producto
 * @returns {Linea}
 */
export function crearLinea(producto, cantidad) {
  return producto.unidad === "pieza"
    ? crearLineaPieza(producto, cantidad)
    : crearLineaGranel(producto, cantidad);
}

/**
 * Busca productos por nombre o código (sin distinguir mayúsculas/acentos).
 * @param {Producto[]} catalogo
 * @param {string} texto
 * @returns {Producto[]}
 */
export function buscarProductos(catalogo, texto) {
  if (!Array.isArray(catalogo)) return [];
  const q = normalizar(texto);
  if (q === "") return catalogo;
  return catalogo.filter(
    (p) => normalizar(p.nombre).includes(q) || normalizar(p.codigo).includes(q)
  );
}

/** Quita acentos, pasa a minúsculas y recorta espacios (para búsquedas tolerantes). */
export function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}
