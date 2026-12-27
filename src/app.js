// Lógica de la interfaz de la Tiendita.
// Junta la lógica pura (calculos, venta, exportar) con el guardado local
// (almacen) y la pantalla. Todo corre en el navegador, sin internet.

import {
  formatearMXN,
  pesosACentavos,
  totalCarrito,
  cambio,
  pagoSuficiente,
  totalDelDia,
} from "./lib/calculos.js";
import { crearLinea, buscarProductos } from "./lib/venta.js";
import { ventasACSV } from "./lib/exportar.js";
import * as almacen from "./lib/almacen.js";

const APP_VERSION = "1.0.0";

// --- Estado en memoria ------------------------------------------------------
let carrito = []; // líneas de la venta en curso
let esAdmin = true; // modo admin (puede editar) o vendedor (solo vende)
let vistaActual = "vender";

// --- Atajos de DOM ----------------------------------------------------------
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

// ===========================================================================
// ARRANQUE
// ===========================================================================
function iniciar() {
  $("#version-app").textContent = APP_VERSION;
  registrarServiceWorker();
  mostrarEstadoConexion();
  window.addEventListener("online", mostrarEstadoConexion);
  window.addEventListener("offline", mostrarEstadoConexion);

  const ajustes = almacen.obtenerAjustes();
  if (ajustes.pinAdmin) {
    pedirPin();
  } else {
    abrirApp(true);
  }

  conectarEventos();
}

function registrarServiceWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(() => {
        /* Sin service worker la app sigue funcionando, solo que no cachea offline. */
      });
    });
  }
}

function mostrarEstadoConexion() {
  const el = $("#estado-conexion");
  if (!el) return;
  el.textContent = navigator.onLine
    ? "Con internet (opcional). La app funciona igual sin él."
    : "Sin internet — la app funciona normal.";
}

// ===========================================================================
// CANDADO (PIN)
// ===========================================================================
function pedirPin() {
  const c = $("#candado");
  c.classList.remove("oculto");
  c.setAttribute("aria-hidden", "false");
  $("#app").style.display = "none";
  setTimeout(() => $("#candado-pin").focus(), 100);
}

function abrirApp(admin) {
  esAdmin = admin;
  $("#candado").classList.add("oculto");
  $("#candado").setAttribute("aria-hidden", "true");
  $("#app").style.display = "flex";
  aplicarRol();
  cambiarVista("vender");
  renderTodo();
}

function aplicarRol() {
  // En modo vendedor se ocultan las pestañas de administración (editar precios, ajustes).
  $$('.nav-btn[data-admin="1"]').forEach((b) => b.classList.toggle("oculto", !esAdmin));
}

function intentarEntrar(comoVendedor) {
  const ajustes = almacen.obtenerAjustes();
  if (comoVendedor) {
    abrirApp(false);
    return;
  }
  const pin = $("#candado-pin").value;
  if (pin === ajustes.pinAdmin) {
    $("#candado-error").textContent = "";
    $("#candado-pin").value = "";
    abrirApp(true);
  } else {
    $("#candado-error").textContent = "PIN incorrecto. Intenta de nuevo.";
    $("#candado-pin").value = "";
    $("#candado-pin").focus();
  }
}

// ===========================================================================
// NAVEGACIÓN
// ===========================================================================
function cambiarVista(vista) {
  vistaActual = vista;
  $$(".vista").forEach((v) => v.classList.add("oculto"));
  $(`#vista-${vista}`).classList.remove("oculto");
  $$(".nav-btn").forEach((b) => b.classList.toggle("activo", b.dataset.vista === vista));
  if (vista === "catalogo") renderCatalogo();
  if (vista === "historial") renderHistorial();
  window.scrollTo(0, 0);
}

// ===========================================================================
// VISTA VENDER
// ===========================================================================
function renderTodo() {
  renderProductos();
  renderCarrito();
  renderTotalDia();
}

function renderProductos(filtro = "") {
  const rejilla = $("#rejilla-productos");
  const productos = buscarProductos(almacen.obtenerCatalogo(), filtro);
  rejilla.innerHTML = "";
  if (productos.length === 0) {
    rejilla.innerHTML =
      '<p class="aviso-vacio">No hay productos. Agrega algunos en Catálogo o carga el ejemplo en Ajustes.</p>';
    return;
  }
  for (const p of productos) {
    const tarjeta = document.createElement("button");
    tarjeta.className = "producto";
    tarjeta.innerHTML = `
      <div>
        <div class="producto-nombre">${escapar(p.nombre)}</div>
        <div class="producto-codigo">${escapar(p.codigo)}</div>
      </div>
      <div class="producto-precio">${formatearMXN(p.precioCentavos)}
        <span class="producto-unidad">/ ${p.unidad === "pieza" ? "pieza" : "kilo"}</span>
      </div>`;
    tarjeta.addEventListener("click", () => abrirModalCantidad(p));
    rejilla.appendChild(tarjeta);
  }
}

function renderCarrito() {
  const ul = $("#carrito");
  ul.innerHTML = "";
  $("#carrito-vacio").classList.toggle("oculto", carrito.length > 0);
  carrito.forEach((l, i) => {
    const li = document.createElement("li");
    li.className = "renglon";
    const detalle = l.unidad === "kilo" ? `${l.cantidad} g · ${formatearMXN(l.precioCentavos)}/kg` : `${l.cantidad} pz · ${formatearMXN(l.precioCentavos)} c/u`;
    li.innerHTML = `
      <div class="renglon-info">
        <div class="renglon-nombre">${escapar(l.nombre)}</div>
        <div class="renglon-detalle">${detalle}</div>
      </div>
      <span class="renglon-importe">${formatearMXN(l.importeCentavos)}</span>
      <button class="renglon-quitar" aria-label="Quitar">✕</button>`;
    li.querySelector(".renglon-quitar").addEventListener("click", () => {
      carrito.splice(i, 1);
      renderCarrito();
    });
    ul.appendChild(li);
  });
  const total = totalCarrito(carrito);
  $("#total-carrito").textContent = formatearMXN(total);
  $("#btn-cobrar").disabled = carrito.length === 0;
}

function renderTotalDia() {
  const total = totalDelDia(almacen.obtenerVentas(), almacen.hoyLocal());
  $("#total-dia").textContent = "Hoy: " + formatearMXN(total);
}

// --- Modal de cantidad (granel o pieza) ------------------------------------
function abrirModalCantidad(producto) {
  if (producto.unidad === "pieza") {
    modalPieza(producto);
  } else {
    modalGranel(producto);
  }
}

function modalGranel(producto) {
  let gramos = 0;
  const atajos = [100, 200, 250, 500, 750, 1000];
  const html = `
    <h2>${escapar(producto.nombre)}</h2>
    <p class="nota">${formatearMXN(producto.precioCentavos)} por kilo</p>
    <div class="atajos">
      ${atajos.map((g) => `<button class="atajo" data-g="${g}">${g} g</button>`).join("")}
    </div>
    <div class="campo">
      <label for="gramos-libre">O escribe los gramos:</label>
      <input id="gramos-libre" type="number" inputmode="numeric" min="0" step="10" placeholder="Ej. 350" />
    </div>
    <div class="importe-vivo" id="importe-vivo">$0.00</div>
    <button class="btn btn-grande btn-principal" id="agregar-granel" disabled>Agregar</button>`;
  abrirModal(html);

  const input = $("#gramos-libre");
  const vivo = $("#importe-vivo");
  const btn = $("#agregar-granel");
  const actualizar = (g) => {
    gramos = Math.max(0, Number(g) || 0);
    const linea = crearLinea(producto, gramos);
    vivo.textContent = formatearMXN(linea.importeCentavos);
    btn.disabled = gramos <= 0;
  };
  $$("#modal .atajo").forEach((a) =>
    a.addEventListener("click", () => {
      input.value = a.dataset.g;
      actualizar(a.dataset.g);
    })
  );
  input.addEventListener("input", () => actualizar(input.value));
  btn.addEventListener("click", () => {
    if (gramos <= 0) return;
    carrito.push(crearLinea(producto, gramos));
    cerrarModal();
    renderCarrito();
    avisar(`${producto.nombre} agregado`);
  });
  setTimeout(() => input.focus(), 100);
}

function modalPieza(producto) {
  let piezas = 1;
  const html = `
    <h2>${escapar(producto.nombre)}</h2>
    <p class="nota">${formatearMXN(producto.precioCentavos)} por pieza</p>
    <div class="contador">
      <button id="menos" aria-label="Menos">−</button>
      <span class="valor" id="valor-piezas">1</span>
      <button id="mas" aria-label="Más">+</button>
    </div>
    <div class="importe-vivo" id="importe-vivo">${formatearMXN(producto.precioCentavos)}</div>
    <button class="btn btn-grande btn-principal" id="agregar-pieza">Agregar</button>`;
  abrirModal(html);

  const actualizar = () => {
    $("#valor-piezas").textContent = piezas;
    $("#importe-vivo").textContent = formatearMXN(crearLinea(producto, piezas).importeCentavos);
  };
  $("#menos").addEventListener("click", () => {
    piezas = Math.max(1, piezas - 1);
    actualizar();
  });
  $("#mas").addEventListener("click", () => {
    piezas += 1;
    actualizar();
  });
  $("#agregar-pieza").addEventListener("click", () => {
    carrito.push(crearLinea(producto, piezas));
    cerrarModal();
    renderCarrito();
    avisar(`${producto.nombre} agregado`);
  });
}

// --- Modal de cobro --------------------------------------------------------
function abrirModalCobro() {
  const total = totalCarrito(carrito);
  const html = `
    <h2>Cobrar</h2>
    <div class="total-fila"><span>Total a pagar</span><span class="total-grande">${formatearMXN(total)}</span></div>
    <div class="atajos">
      <button class="atajo" data-c="${total}">Exacto</button>
      ${[5000, 10000, 20000, 50000].map((c) => `<button class="atajo" data-c="${c}">${formatearMXN(c)}</button>`).join("")}
    </div>
    <div class="campo">
      <label for="pago-con">Pagó con:</label>
      <input id="pago-con" type="number" inputmode="decimal" min="0" step="0.5" placeholder="Ej. 100" />
    </div>
    <div class="cambio-vivo" id="cambio-vivo">Cambio: $0.00</div>
    <button class="btn btn-grande btn-principal" id="confirmar-venta" disabled>Confirmar venta</button>`;
  abrirModal(html);

  const input = $("#pago-con");
  const vivo = $("#cambio-vivo");
  const btn = $("#confirmar-venta");
  const actualizar = () => {
    const pago = pesosACentavos(input.value);
    const c = cambio(total, pago);
    if (input.value === "" ) {
      vivo.textContent = "Cambio: $0.00";
      vivo.className = "cambio-vivo";
      btn.disabled = true;
      return;
    }
    if (pagoSuficiente(total, pago)) {
      vivo.textContent = "Cambio: " + formatearMXN(c);
      vivo.className = "cambio-vivo cambio-ok";
      btn.disabled = false;
    } else {
      vivo.textContent = "Falta: " + formatearMXN(-c);
      vivo.className = "cambio-vivo cambio-falta";
      btn.disabled = true;
    }
  };
  $$("#modal .atajo").forEach((a) =>
    a.addEventListener("click", () => {
      input.value = (Number(a.dataset.c) / 100).toString();
      actualizar();
    })
  );
  input.addEventListener("input", actualizar);
  btn.addEventListener("click", () => {
    const pago = pesosACentavos(input.value);
    if (!pagoSuficiente(total, pago)) return;
    try {
      almacen.guardarVenta({
        lineas: carrito.slice(),
        totalCentavos: total,
        pagoCentavos: pago,
        cambioCentavos: cambio(total, pago),
      });
    } catch {
      // Si el aparato no deja guardar (ej. modo privado o memoria llena),
      // avisamos en vez de perder la venta sin decir nada.
      avisar("No se pudo guardar la venta en este aparato. Revisa el espacio o el modo privado.");
      return;
    }
    carrito = [];
    cerrarModal();
    renderCarrito();
    renderTotalDia();
    avisar("Venta registrada ✓");
  });
  setTimeout(() => input.focus(), 100);
}

// ===========================================================================
// VISTA CATÁLOGO
// ===========================================================================
function renderCatalogo(filtro = "") {
  const ul = $("#lista-catalogo");
  const catalogo = buscarProductos(almacen.obtenerCatalogo(), filtro);
  ul.innerHTML = "";
  $("#catalogo-vacio").classList.toggle("oculto", almacen.obtenerCatalogo().length > 0);
  for (const p of catalogo) {
    const li = document.createElement("li");
    li.className = "item-catalogo";
    li.innerHTML = `
      <div class="renglon-info">
        <div class="renglon-nombre">${escapar(p.nombre)}</div>
        <div class="renglon-detalle">${escapar(p.codigo)} · ${formatearMXN(p.precioCentavos)} / ${p.unidad === "pieza" ? "pieza" : "kilo"}</div>
      </div>
      <div class="acciones">
        <button class="btn editar">Editar</button>
        <button class="btn btn-peligro borrar" aria-label="Borrar">🗑</button>
      </div>`;
    li.querySelector(".editar").addEventListener("click", () => modalProducto(p));
    li.querySelector(".borrar").addEventListener("click", () => {
      if (confirm(`¿Borrar "${p.nombre}" del catálogo?`)) {
        almacen.borrarProducto(p.id);
        renderCatalogo($("#buscar-catalogo").value);
        renderProductos($("#buscar").value);
      }
    });
    ul.appendChild(li);
  }
}

function modalProducto(producto = null) {
  const esNuevo = !producto;
  const html = `
    <h2>${esNuevo ? "Nuevo producto" : "Editar producto"}</h2>
    <div class="campo">
      <label for="f-nombre">Nombre</label>
      <input id="f-nombre" type="text" value="${esNuevo ? "" : escaparAttr(producto.nombre)}" placeholder="Ej. Queso Oaxaca" />
    </div>
    <div class="campo">
      <label for="f-codigo">Código (tuyo, como quieras)</label>
      <input id="f-codigo" type="text" value="${esNuevo ? "" : escaparAttr(producto.codigo)}" placeholder="Ej. QUE" />
    </div>
    <div class="campo">
      <label for="f-precio">Precio (en pesos)</label>
      <input id="f-precio" type="number" inputmode="decimal" min="0" step="0.5" value="${esNuevo ? "" : (producto.precioCentavos / 100)}" placeholder="Ej. 120" />
    </div>
    <div class="campo">
      <label for="f-unidad">Se vende por</label>
      <select id="f-unidad">
        <option value="kilo" ${!esNuevo && producto.unidad === "kilo" ? "selected" : ""}>Kilo (a granel)</option>
        <option value="pieza" ${!esNuevo && producto.unidad === "pieza" ? "selected" : ""}>Pieza</option>
      </select>
    </div>
    <button class="btn btn-grande btn-principal" id="guardar-producto">Guardar</button>`;
  abrirModal(html);
  $("#guardar-producto").addEventListener("click", () => {
    const nombre = $("#f-nombre").value.trim();
    const codigo = $("#f-codigo").value.trim();
    const precioCentavos = pesosACentavos($("#f-precio").value);
    const unidad = $("#f-unidad").value;
    if (nombre === "") {
      avisar("Escribe un nombre");
      return;
    }
    if (esNuevo) {
      almacen.agregarProducto({ nombre, codigo, precioCentavos, unidad });
    } else {
      almacen.editarProducto(producto.id, { nombre, codigo, precioCentavos, unidad });
    }
    cerrarModal();
    renderCatalogo($("#buscar-catalogo").value);
    renderProductos($("#buscar").value);
    avisar(esNuevo ? "Producto agregado" : "Producto actualizado");
  });
  setTimeout(() => $("#f-nombre").focus(), 100);
}

// ===========================================================================
// VISTA HISTORIAL
// ===========================================================================
function renderHistorial() {
  const campo = $("#fecha-historial");
  if (!campo.value) campo.value = almacen.hoyLocal();
  const fecha = campo.value;
  const ventas = almacen.obtenerVentas().filter((v) => (v.fechaISO || "").slice(0, 10) === fecha);
  ventas.sort((a, b) => (b.fechaISO || "").localeCompare(a.fechaISO || ""));

  $("#total-historial").textContent = formatearMXN(totalDelDia(almacen.obtenerVentas(), fecha));

  const ul = $("#lista-ventas");
  ul.innerHTML = "";
  $("#historial-vacio").classList.toggle("oculto", ventas.length > 0);
  for (const v of ventas) {
    const li = document.createElement("li");
    li.className = "item-venta";
    const hora = (v.fechaISO || "").slice(11, 16);
    const resumen = (v.lineas || [])
      .map((l) => `${escapar(l.nombre)} (${l.unidad === "kilo" ? l.cantidad + " g" : l.cantidad + " pz"})`)
      .join(", ");
    li.innerHTML = `
      <div class="item-venta-cab"><span>${hora}</span><span>${formatearMXN(v.totalCentavos)}</span></div>
      <div class="item-venta-lineas">${resumen || "—"}</div>`;
    ul.appendChild(li);
  }
}

function exportarCSV() {
  const fecha = $("#fecha-historial").value || almacen.hoyLocal();
  const ventas = almacen.obtenerVentas().filter((v) => (v.fechaISO || "").slice(0, 10) === fecha);
  if (ventas.length === 0) {
    avisar("No hay ventas ese día para exportar");
    return;
  }
  const csv = ventasACSV(ventas);
  // BOM para que Excel abra bien los acentos.
  descargar("\uFEFF" + csv, `ventas-${fecha}.csv`, "text/csv;charset=utf-8");
  avisar("CSV descargado");
}

// ===========================================================================
// VISTA AJUSTES
// ===========================================================================
function descargarRespaldo() {
  const datos = almacen.exportarRespaldo();
  descargar(JSON.stringify(datos, null, 2), `respaldo-tiendita-${almacen.hoyLocal()}.json`, "application/json");
  avisar("Respaldo descargado");
}

function importarRespaldoArchivo(archivo) {
  const lector = new FileReader();
  lector.onload = () => {
    try {
      const datos = JSON.parse(lector.result);
      const combinar = confirm(
        "¿Combinar con lo que ya hay?\n\nAceptar = combinar (no borra lo actual).\nCancelar = reemplazar todo con el respaldo."
      );
      const r = almacen.importarRespaldo(datos, { combinar });
      renderTodo();
      avisar(`Restaurado: ${r.productos} productos, ${r.ventas} ventas`);
    } catch (e) {
      avisar("Archivo inválido: " + e.message);
    }
  };
  lector.readAsText(archivo);
}

async function cargarEjemplo() {
  try {
    const resp = await fetch("./datos/catalogo-ejemplo.json");
    const productos = await resp.json();
    for (const p of productos) {
      almacen.agregarProducto({
        nombre: p.nombre,
        codigo: p.codigo,
        precioCentavos: pesosACentavos(p.precio),
        unidad: p.unidad,
      });
    }
    renderTodo();
    renderCatalogo();
    avisar(`${productos.length} productos de ejemplo cargados`);
  } catch {
    avisar("No se pudo cargar el ejemplo");
  }
}

function guardarPin() {
  const pin = $("#nuevo-pin").value.trim();
  almacen.guardarAjustes({ pinAdmin: pin === "" ? null : pin });
  $("#nuevo-pin").value = "";
  avisar(pin === "" ? "PIN quitado" : "PIN guardado");
}

function borrarTodo() {
  if (!confirm("¿Seguro que quieres borrar TODO el catálogo y el historial de este aparato? No se puede deshacer.")) return;
  if (!confirm("Última confirmación: esto borra todo. ¿Continuar?")) return;
  almacen.borrarTodo();
  carrito = [];
  renderTodo();
  renderCatalogo();
  avisar("Todo borrado");
}

// ===========================================================================
// MODAL Y AVISOS (utilidades de pantalla)
// ===========================================================================
function abrirModal(html) {
  $("#modal-contenido").innerHTML = html;
  $("#modal").classList.remove("oculto");
}
function cerrarModal() {
  $("#modal").classList.add("oculto");
  $("#modal-contenido").innerHTML = "";
}
let avisoTimer = null;
function avisar(texto) {
  const el = $("#aviso");
  el.textContent = texto;
  el.classList.remove("oculto");
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => el.classList.add("oculto"), 2200);
}

function escapar(texto) {
  const div = document.createElement("div");
  div.textContent = String(texto ?? "");
  return div.innerHTML;
}
function escaparAttr(texto) {
  return String(texto ?? "").replace(/"/g, "&quot;");
}

function descargar(contenido, nombre, tipo) {
  const blob = new Blob([contenido], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ===========================================================================
// CONEXIÓN DE EVENTOS
// ===========================================================================
function conectarEventos() {
  $("#candado-entrar").addEventListener("click", () => intentarEntrar(false));
  $("#candado-pin").addEventListener("keydown", (e) => { if (e.key === "Enter") intentarEntrar(false); });
  $("#candado-vendedor").addEventListener("click", () => intentarEntrar(true));

  $$(".nav-btn").forEach((b) => b.addEventListener("click", () => cambiarVista(b.dataset.vista)));

  $("#buscar").addEventListener("input", (e) => renderProductos(e.target.value));
  $("#btn-cobrar").addEventListener("click", abrirModalCobro);

  $("#btn-nuevo-producto").addEventListener("click", () => modalProducto(null));
  $("#buscar-catalogo").addEventListener("input", (e) => renderCatalogo(e.target.value));

  $("#fecha-historial").addEventListener("change", renderHistorial);
  $("#btn-exportar").addEventListener("click", exportarCSV);

  $("#btn-respaldo").addEventListener("click", descargarRespaldo);
  $("#btn-importar").addEventListener("click", () => $("#archivo-importar").click());
  $("#archivo-importar").addEventListener("change", (e) => {
    if (e.target.files[0]) importarRespaldoArchivo(e.target.files[0]);
    e.target.value = "";
  });
  $("#btn-ejemplo").addEventListener("click", cargarEjemplo);
  $("#btn-guardar-pin").addEventListener("click", guardarPin);
  $("#btn-borrar-todo").addEventListener("click", borrarTodo);

  $("#modal-cerrar").addEventListener("click", cerrarModal);
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") cerrarModal(); });
}

iniciar();
