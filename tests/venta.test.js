// Pruebas del armado de líneas de venta y la búsqueda del catálogo.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  crearLineaGranel,
  crearLineaPieza,
  crearLinea,
  buscarProductos,
  normalizar,
} from "../src/lib/venta.js";

const QUESO = { id: "p1", codigo: "QUE", nombre: "Queso Oaxaca", precioCentavos: 12000, unidad: "kilo" };
const JABON = { id: "p2", codigo: "JAB01", nombre: "Jabón de pasta", precioCentavos: 1500, unidad: "pieza" };
const FRIJOL = { id: "p3", codigo: "FRI", nombre: "Frijol negro", precioCentavos: 3500, unidad: "kilo" };

test("crearLineaGranel calcula el importe del queso (350 g a $120/kg)", () => {
  const linea = crearLineaGranel(QUESO, 350);
  assert.equal(linea.importeCentavos, 4200);
  assert.equal(linea.unidad, "kilo");
  assert.equal(linea.cantidad, 350);
  assert.equal(linea.nombre, "Queso Oaxaca");
  assert.equal(linea.productoId, "p1");
});

test("crearLineaPieza multiplica piezas por precio", () => {
  const linea = crearLineaPieza(JABON, 3);
  assert.equal(linea.importeCentavos, 4500);
  assert.equal(linea.unidad, "pieza");
  assert.equal(linea.cantidad, 3);
});

test("crearLinea elige la fórmula según la unidad del producto", () => {
  assert.equal(crearLinea(QUESO, 500).importeCentavos, 6000); // granel
  assert.equal(crearLinea(JABON, 2).importeCentavos, 3000); // pieza
});

test("buscarProductos encuentra por nombre, código y tolera acentos/mayúsculas", () => {
  const catalogo = [QUESO, JABON, FRIJOL];
  assert.deepEqual(buscarProductos(catalogo, "queso").map((p) => p.id), ["p1"]);
  assert.deepEqual(buscarProductos(catalogo, "QUE").map((p) => p.id), ["p1"]);
  assert.deepEqual(buscarProductos(catalogo, "jabon").map((p) => p.id), ["p2"]); // sin acento busca "Jabón"
  assert.deepEqual(buscarProductos(catalogo, "fri").map((p) => p.id), ["p3"]);
});

test("buscarProductos con texto vacío devuelve todo el catálogo", () => {
  const catalogo = [QUESO, JABON, FRIJOL];
  assert.equal(buscarProductos(catalogo, "").length, 3);
  assert.equal(buscarProductos(catalogo, "   ").length, 3);
});

test("buscarProductos sin coincidencias devuelve lista vacía", () => {
  assert.deepEqual(buscarProductos([QUESO], "refresco"), []);
});

test("normalizar quita acentos y pasa a minúsculas", () => {
  assert.equal(normalizar("JABÓN"), "jabon");
  assert.equal(normalizar("  Café con Leche "), "cafe con leche");
});
