// Pruebas de la exportación a CSV del historial de ventas.

import { test } from "node:test";
import assert from "node:assert/strict";
import { campoCSV, ventasACSV } from "../src/lib/exportar.js";

test("campoCSV encierra en comillas cuando hay coma, comillas o salto de línea", () => {
  assert.equal(campoCSV("Queso"), "Queso");
  assert.equal(campoCSV("Queso, Oaxaca"), '"Queso, Oaxaca"');
  assert.equal(campoCSV('Dijo "hola"'), '"Dijo ""hola"""');
  assert.equal(campoCSV("linea1\nlinea2"), '"linea1\nlinea2"');
  assert.equal(campoCSV(null), "");
});

test("ventasACSV genera encabezado aunque no haya ventas", () => {
  const csv = ventasACSV([]);
  const lineas = csv.split("\n");
  assert.equal(lineas.length, 1);
  assert.ok(lineas[0].startsWith("Fecha,Hora,Codigo,Producto,Unidad,Cantidad"));
});

test("ventasACSV escribe una fila por línea vendida con importes en pesos", () => {
  const ventas = [
    {
      fechaISO: "2026-12-27T09:15:30",
      totalCentavos: 8700,
      pagoCentavos: 10000,
      cambioCentavos: 1300,
      lineas: [
        { codigo: "QUE", nombre: "Queso Oaxaca", unidad: "kilo", cantidad: 350, precioCentavos: 12000, importeCentavos: 4200 },
        { codigo: "JAB01", nombre: "Jabón de pasta", unidad: "pieza", cantidad: 3, precioCentavos: 1500, importeCentavos: 4500 },
      ],
    },
  ];
  const csv = ventasACSV(ventas);
  const lineas = csv.split("\n");
  assert.equal(lineas.length, 3); // encabezado + 2 líneas
  // Primera línea de venta: queso a granel
  assert.equal(
    lineas[1],
    "2026-12-27,09:15:30,QUE,Queso Oaxaca,kilo,350 g,120.00,42.00,87.00,100.00,13.00"
  );
  // Segunda: jabón por pieza
  assert.equal(
    lineas[2],
    "2026-12-27,09:15:30,JAB01,Jabón de pasta,pieza,3 pz,15.00,45.00,87.00,100.00,13.00"
  );
});

test("ventasACSV ignora ventas malformadas sin truncar las buenas", () => {
  const ventas = [
    null,
    { fechaISO: "2026-12-27T10:00:00", totalCentavos: 100, pagoCentavos: 100, cambioCentavos: 0 }, // sin lineas
    {
      fechaISO: "2026-12-27T11:00:00",
      totalCentavos: 100,
      pagoCentavos: 100,
      cambioCentavos: 0,
      lineas: [{ codigo: "X", nombre: "Prueba", unidad: "pieza", cantidad: 1, precioCentavos: 100, importeCentavos: 100 }],
    },
  ];
  const csv = ventasACSV(ventas);
  assert.equal(csv.split("\n").length, 2); // encabezado + 1 fila válida
});
