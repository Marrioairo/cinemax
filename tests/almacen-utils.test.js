// Pruebas de utilidades de almacen que NO dependen del navegador
// (fechas locales e ids). El guardado en sí (localStorage) se prueba a mano
// en el navegador y con la prueba end-to-end.

import { test } from "node:test";
import assert from "node:assert/strict";
import { fechaLocalISO, hoyLocal, nuevoId } from "../src/lib/almacen.js";

test("fechaLocalISO usa la fecha/hora LOCAL con formato AAAA-MM-DDTHH:MM:SS", () => {
  // Se construye con componentes locales, así que no depende de la zona horaria.
  const d = new Date(2026, 11, 27, 9, 5, 3); // 27 dic 2026, 09:05:03 local
  assert.equal(fechaLocalISO(d), "2026-12-27T09:05:03");
});

test("fechaLocalISO rellena con ceros meses, días y horas de un dígito", () => {
  const d = new Date(2026, 0, 2, 3, 4, 5); // 2 ene 2026, 03:04:05
  assert.equal(fechaLocalISO(d), "2026-01-02T03:04:05");
});

test("hoyLocal devuelve solo la parte de la fecha (AAAA-MM-DD)", () => {
  const d = new Date(2026, 11, 27, 23, 59, 59);
  assert.equal(hoyLocal(d), "2026-12-27");
});

test("nuevoId genera identificadores distintos y no vacíos", () => {
  const a = nuevoId();
  const b = nuevoId();
  assert.ok(typeof a === "string" && a.length > 0);
  assert.notEqual(a, b);
});
