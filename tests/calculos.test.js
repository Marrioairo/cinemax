// Pruebas automáticas de la lógica de cobro.
// Se corren con: npm test   (usa el motor de pruebas incluido en Node, sin instalar nada).
//
// Estas pruebas comprueban NÚMEROS reales, no texto. Si alguien rompe una
// fórmula, aquí truena antes de que la mamá de Mario cobre de más o de menos.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  pesosACentavos,
  centavosAPesos,
  importeGramos,
  importePieza,
  totalCarrito,
  cambio,
  pagoSuficiente,
  totalDelDia,
  formatearMXN,
} from "../src/lib/calculos.js";

// --- CASO DE ACEPTACIÓN DEL NEGOCIO -----------------------------------------
// 350 g de queso a $120/kg = $42.00, pagó con $100, cambio $58.00.
test("caso del negocio: 350 g de queso a $120/kg cobra $42.00", () => {
  const precioKilo = pesosACentavos(120); // 12000 centavos
  const importe = importeGramos(precioKilo, 350);
  assert.equal(importe, 4200); // $42.00 exacto
  assert.equal(formatearMXN(importe), "$42.00");
});

test("caso del negocio: cambio de $100 sobre $42.00 es $58.00", () => {
  const total = 4200;
  const pago = pesosACentavos(100); // 10000
  assert.equal(cambio(total, pago), 5800);
  assert.equal(formatearMXN(cambio(total, pago)), "$58.00");
  assert.equal(pagoSuficiente(total, pago), true);
});

// --- CONVERSIÓN PESOS <-> CENTAVOS ------------------------------------------
test("pesosACentavos acepta número, texto, coma decimal y símbolo $", () => {
  assert.equal(pesosACentavos(120), 12000);
  assert.equal(pesosACentavos(42.5), 4250);
  assert.equal(pesosACentavos("42.50"), 4250);
  assert.equal(pesosACentavos("42,50"), 4250); // coma decimal (teclado latino)
  assert.equal(pesosACentavos("$120.00"), 12000);
  assert.equal(pesosACentavos("  75 "), 7500);
});

test("pesosACentavos rechaza basura y negativos devolviendo 0", () => {
  assert.equal(pesosACentavos("abc"), 0);
  assert.equal(pesosACentavos(""), 0);
  assert.equal(pesosACentavos(-10), 0);
  assert.equal(pesosACentavos(NaN), 0);
});

test("centavosAPesos convierte de vuelta", () => {
  assert.equal(centavosAPesos(4200), 42);
  assert.equal(centavosAPesos(5), 0.05);
});

// --- VENTA POR GRAMOS (a granel) --------------------------------------------
test("importeGramos con los atajos de 100 a 1000 g a $120/kg", () => {
  const pk = 12000;
  assert.equal(importeGramos(pk, 100), 1200); // $12.00
  assert.equal(importeGramos(pk, 250), 3000); // $30.00
  assert.equal(importeGramos(pk, 500), 6000); // $60.00
  assert.equal(importeGramos(pk, 1000), 12000); // $120.00 (1 kg)
});

test("importeGramos redondea al centavo (medio hacia arriba)", () => {
  // $99.90/kg × 125 g = 1248.75 centavos -> 1249 -> $12.49
  assert.equal(importeGramos(9990, 125), 1249);
  // $85.50/kg × 333 g = 28468.65/1000 = 2846.865 ... verifiquemos exacto:
  // 8550 * 333 = 2,847,150 ; /1000 = 2847.15 -> 2847 -> $28.47
  assert.equal(importeGramos(8550, 333), 2847);
  // Caso de medio centavo exacto: $1.00/kg × 1500 g = 1500/1000... no.
  // Buscamos un .5 exacto: 1500 centavos/kg × 7 g = 10500/1000 = 10.5 -> 11 (sube)
  assert.equal(importeGramos(1500, 7), 11);
});

test("importeGramos con precio o gramos inválidos no truena", () => {
  assert.equal(importeGramos(0, 350), 0);
  assert.equal(importeGramos(12000, 0), 0);
  assert.equal(importeGramos(-5, 350), 0);
  assert.equal(importeGramos(12000, -350), 0);
  assert.equal(importeGramos("abc", 350), 0);
});

// --- VENTA POR PIEZA --------------------------------------------------------
test("importePieza multiplica precio por cantidad entera", () => {
  assert.equal(importePieza(1500, 3), 4500); // 3 piezas a $15.00 = $45.00
  assert.equal(importePieza(2550, 1), 2550); // 1 pieza a $25.50
  assert.equal(importePieza(1000, 0), 0);
});

test("importePieza trunca cantidades fraccionarias (no se venden medias piezas)", () => {
  assert.equal(importePieza(1000, 2.9), 2000); // 2 piezas
  assert.equal(importePieza(1000, -3), 0);
});

// --- CARRITO Y TOTAL --------------------------------------------------------
test("totalCarrito suma varias líneas (granel + pieza)", () => {
  const carrito = [
    { importeCentavos: 4200 }, // queso 350 g
    { importeCentavos: 4500 }, // 3 piezas de jabón
    { importeCentavos: 1249 }, // otro granel
  ];
  assert.equal(totalCarrito(carrito), 9949); // $99.49
  assert.equal(formatearMXN(totalCarrito(carrito)), "$99.49");
});

test("totalCarrito con carrito vacío o inválido da 0", () => {
  assert.equal(totalCarrito([]), 0);
  assert.equal(totalCarrito(null), 0);
  assert.equal(totalCarrito([{}, { importeCentavos: "x" }]), 0);
});

// --- CAMBIO -----------------------------------------------------------------
test("cambio es negativo cuando el pago no alcanza", () => {
  assert.equal(cambio(5000, 3000), -2000); // falta $20.00
  assert.equal(pagoSuficiente(5000, 3000), false);
  assert.equal(formatearMXN(-2000), "-$20.00");
});

test("cambio exacto es 0 y el pago sí alcanza", () => {
  assert.equal(cambio(4200, 4200), 0);
  assert.equal(pagoSuficiente(4200, 4200), true);
});

// --- TOTAL DEL DÍA (historial) ----------------------------------------------
test("totalDelDia suma solo las ventas de la fecha pedida", () => {
  const ventas = [
    { fechaISO: "2026-12-27T09:15:00", totalCentavos: 4200 },
    { fechaISO: "2026-12-27T13:40:00", totalCentavos: 5800 },
    { fechaISO: "2026-12-26T18:00:00", totalCentavos: 9999 }, // otro día
  ];
  assert.equal(totalDelDia(ventas, "2026-12-27"), 10000); // $100.00
  assert.equal(totalDelDia(ventas, "2026-12-26"), 9999);
  assert.equal(totalDelDia(ventas, "2026-12-25"), 0); // sin ventas
});

test("totalDelDia con datos inválidos no truena", () => {
  assert.equal(totalDelDia(null, "2026-12-27"), 0);
  assert.equal(totalDelDia([{ fechaISO: 5, totalCentavos: 10 }], "2026-12-27"), 0);
});

// --- FORMATO DE PESOS -------------------------------------------------------
test("formatearMXN muestra 2 decimales y separador de miles", () => {
  assert.equal(formatearMXN(0), "$0.00");
  assert.equal(formatearMXN(5), "$0.05");
  assert.equal(formatearMXN(4200), "$42.00");
  assert.equal(formatearMXN(123450), "$1,234.50");
  assert.equal(formatearMXN(100000000), "$1,000,000.00");
});
