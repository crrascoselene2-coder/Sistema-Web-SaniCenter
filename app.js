// Lógica de Negocio Interactiva — Sistema Web SaniCenter
const STORAGE_KEY = "SANICENTER_DB_V1";

let db = loadDB();
let currentDraftItems = [
  {
    codigo: "POR-CAL-60",
    descripcion: "Porcelanato Marmolado Calacatta 60x60 cm",
    color: "Blanco Veta Gris",
    lote: "L-409",
    areaSolicitada: 28.0,
    areaConDesperdicio: 30.8,
    cajas: 22,
    precioUnitario: 88.80,
    subtotal: 1953.60
  },
  {
    codigo: "CER-MAD-20",
    descripcion: "Cerámico Maderado Roble Nórdico 20x120 cm",
    color: "Roble Miel",
    lote: "L-215",
    areaSolicitada: 14.0,
    areaConDesperdicio: 15.4,
    cajas: 11,
    precioUnitario: 94.80,
    subtotal: 1042.80
  }
];
let currentDraftCustomDesign = null;

function loadDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn(e);
  }
  const cloned = JSON.parse(JSON.stringify(window.SANICENTER_SEED));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cloned));
  return cloned;
}

function saveDB() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  updateSidebarBadges();
}

function resetSeedData() {
  db = JSON.parse(JSON.stringify(window.SANICENTER_SEED));
  saveDB();
  initAllViews();
  showToast("Datos ficticios de SaniCenter restaurados correctamente.");
}

function showToast(msg, isError = false) {
  const container = document.getElementById("toast-container");
  const el = document.createElement("div");
  el.className = "toast" + (isError ? " error" : "");
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}

function fmtMoney(n) {
  return "S/ " + Number(n || 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function nowStr() {
  const d = new Date();
  const pad = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// =========================================================================
// NAVEGACIÓN Y CAMBIO DE ROL (ACTORES DEL SISTEMA)
// =========================================================================
const MODULE_META = {
  "mod-cotizaciones": {
    title: "Gestión de Cotizaciones y Pedidos en Tienda",
    subtitle: "CUS: Registrar Pedido • Consultar/Mantener Cliente • Consultar Catálogo y Stock • Diseño Personalizado • Cancelación",
    role: "Vendedor"
  },
  "mod-caja": {
    title: "Emisión de Comprobantes, Accesorios Complementarios y Créditos",
    subtitle: "CUS: Registrar Venta y Emitir Comprobante • Buscar Cotización • Agregar Accesorios a Pedido • Registrar Deuda a Crédito",
    role: "Jefe de Ventas"
  },
  "mod-despacho": {
    title: "Alistado y Verificación de Despacho contra Boleta de Venta",
    subtitle: "CUS: Alistar y Verificar Despacho de Pedido • Buscar Pedido • Actualizar Estado de Preparación",
    role: "Almacenero"
  },
  "mod-recepcion": {
    title: "Recepción de Mercadería y Costeo con Tipo de Cambio (USD → PEN)",
    subtitle: "CUS: Registrar Ingreso de Mercadería • «extend» Calcular Precio de Venta con Tipo de Cambio",
    role: "Almacenero"
  },
  "mod-catalogo": {
    title: "Maestro de Catálogo de Productos (m²/Caja) y Cartera de Proveedores",
    subtitle: "CUS: Mantener Productos y Catálogo • Mantener Proveedores Nacionales y Extranjeros",
    role: "Almacenero"
  },
  "mod-gerencia": {
    title: "Reportes Gerenciales, Auditoría de Stock y Quejas / Incidencias",
    subtitle: "CUS: Generar Reportes de Ventas, Stock y Cancelaciones • Gestionar Quejas e Incidencias de Pedidos",
    role: "Gerente"
  }
};

const ROLE_INFO = {
  "Vendedor": {
    tag: "ROL ACTIVO: VENDEDOR",
    user: "Carlos Mendoza (Sala de Ventas)",
    obj: "ON1: Reducir 90% cotizaciones perdidas y quiebres de stock en tiempo real.",
    defaultModule: "mod-cotizaciones"
  },
  "Jefe de Ventas": {
    tag: "ROL ACTIVO: JEFE DE VENTAS",
    user: "Laura Salvatierra (Caja y Créditos)",
    obj: "ON2: Eliminar 100% omisiones de créditos en accesorios y emitir boleta única.",
    defaultModule: "mod-caja"
  },
  "Almacenero": {
    tag: "ROL ACTIVO: ALMACENERO",
    user: "Jorge Quispe (Almacén Central)",
    obj: "ON2 & ON3: 100% exactitud en alistado de cajas/tono y costeo de importación USD.",
    defaultModule: "mod-despacho"
  },
  "Gerente": {
    tag: "ROL ACTIVO: GERENTE GENERAL",
    user: "Ing. Roberto Paredes (Gerencia)",
    obj: "Auditoría integral de conciliación de inventario, ventas, créditos y cancelaciones.",
    defaultModule: "mod-gerencia"
  }
};

function switchModule(modId, syncRole = true) {
  document.querySelectorAll(".module-view").forEach((el) => el.classList.remove("active"));
  const target = document.getElementById(modId);
  if (target) target.classList.add("active");

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-module") === modId);
  });

  const meta = MODULE_META[modId];
  if (meta) {
    document.getElementById("topbar-title").textContent = meta.title;
    document.getElementById("topbar-subtitle").textContent = meta.subtitle;
    if (syncRole) {
      document.getElementById("role-selector").value = meta.role;
      updateRoleCard(meta.role);
    }
  }
  initAllViews();
}

function onRoleChange(roleName) {
  updateRoleCard(roleName);
  const info = ROLE_INFO[roleName];
  if (info) switchModule(info.defaultModule, false);
  showToast(`Vista cambiada al Actor: ${roleName}`);
}

function updateRoleCard(roleName) {
  const info = ROLE_INFO[roleName];
  if (!info) return;
  document.getElementById("active-role-tag").textContent = info.tag;
  document.getElementById("active-role-user").textContent = info.user;
  document.getElementById("active-role-obj").textContent = info.obj;
}

function updateSidebarBadges() {
  const cotVig = db.cotizaciones.filter((c) => c.estado === "Vigente").length;
  const deuPend = db.deudas.filter((d) => d.saldo > 0).length;
  const pedPend = db.pedidos.filter((p) => p.estadoPreparacion !== "Despachado").length;
  document.getElementById("nav-badge-cot").textContent = cotVig;
  document.getElementById("nav-badge-deu").textContent = deuPend;
  document.getElementById("nav-badge-ped").textContent = pedPend;
  document.getElementById("nav-badge-cat").textContent = db.productos.length;
  document.getElementById("nav-badge-tc").textContent = "S/" + Number(db.tipoCambioDia).toFixed(2);
}

// =========================================================================
// MÓDULO 1: COTIZACIONES Y PEDIDOS (VENDEDOR)
// =========================================================================
function renderModule1() {
  // Clients dropdown
  const cliSel = document.getElementById("cot-client-select");
  const prevCli = cliSel.value || db.clientes[0]?.id;
  cliSel.innerHTML = db.clientes
    .map((c) => `<option value="${c.id}">${c.documento} — ${c.nombre}</option>`)
    .join("");
  if (prevCli && db.clientes.some((c) => c.id === prevCli)) cliSel.value = prevCli;
  onSelectQuotationClient();

  // Products dropdown
  const prodSel = document.getElementById("cot-prod-select");
  const prevProd = prodSel.value || db.productos[0]?.codigo;
  prodSel.innerHTML = db.productos
    .map(
      (p) =>
        `<option value="${p.codigo}">[${p.codigo}] ${p.descripcion} • Lote ${p.lote} (${p.color}) • Stock: ${p.stockDisponible} cj • ${fmtMoney(p.precioVentaCaja)}/cj</option>`
    )
    .join("");
  if (prevProd && db.productos.some((p) => p.codigo === prevProd)) prodSel.value = prevProd;

  updateQuotationCalcPreview();
  renderDraftQuotationTable();
  renderQuotationsList();
  calcCustomDesignArea();
}

function onSelectQuotationClient() {
  const cliId = document.getElementById("cot-client-select").value;
  const cli = db.clientes.find((c) => c.id === cliId) || db.clientes[0];
  if (!cli) return;
  document.getElementById("cot-client-doc").value = cli.documento;
  document.getElementById("cot-client-phone").value = cli.telefono;
  document.getElementById("client-type-badge").textContent = `Cliente ${cli.tipo} Activo`;

  const disp = Math.max(0, cli.lineaCredito - cli.deudaActual);
  document.getElementById("kpi-cot-credito").textContent = fmtMoney(disp);
  document.getElementById("kpi-cot-credito-sub").textContent = `Línea: ${fmtMoney(cli.lineaCredito)} • Deuda: ${fmtMoney(cli.deudaActual)}`;
}

function updateQuotationCalcPreview() {
  const cod = document.getElementById("cot-prod-select").value;
  const prod = db.productos.find((p) => p.codigo === cod) || db.productos[0];
  if (!prod) return;

  const val = Math.max(0.1, parseFloat(document.getElementById("cot-area-input").value) || 1);
  const banner = document.getElementById("cot-calc-preview");
  const label = document.getElementById("cot-qty-label");

  let areaConDesp = val;
  let cajas = 1;
  if (prod.esAccesorio) {
    label.textContent = "Cantidad Requerida (Bolsas / Und.)";
    cajas = Math.ceil(val);
    areaConDesp = cajas;
    banner.innerHTML = `
      <span>Accesorio: <strong>${cajas} unidades/bolsas</strong> × ${fmtMoney(prod.precioVentaCaja)} = <strong>${fmtMoney(cajas * prod.precioVentaCaja)}</strong></span>
      <span class="badge ${prod.stockDisponible >= cajas ? "badge-success" : "badge-danger"}">
        ${prod.stockDisponible >= cajas ? `Stock Real: ${prod.stockDisponible} disp.` : `Stock Insuficiente (${prod.stockDisponible} disp.)`}
      </span>`;
  } else {
    label.textContent = "Área Neta Requerida (m²)";
    areaConDesp = +(val * 1.10).toFixed(2);
    cajas = Math.ceil(areaConDesp / prod.m2PorCaja);
    const sub = cajas * prod.precioVentaCaja;
    banner.innerHTML = `
      <span>Cálculo (+10% desp.): ${val.toFixed(2)} m² → <strong>${areaConDesp.toFixed(2)} m²</strong> ÷ ${prod.m2PorCaja} m²/caja = <strong>${cajas} cajas completas</strong> (${fmtMoney(sub)})</span>
      <span class="badge ${prod.stockDisponible >= cajas ? "badge-success" : "badge-danger"}">
        ${prod.stockDisponible >= cajas ? `Stock Real: ${prod.stockDisponible} cajas disp.` : `Alerta: Solo ${prod.stockDisponible} cajas en stock`}
      </span>`;
  }
}

function addItemToCurrentQuotation() {
  const cod = document.getElementById("cot-prod-select").value;
  const prod = db.productos.find((p) => p.codigo === cod);
  if (!prod) return;
  const val = parseFloat(document.getElementById("cot-area-input").value) || 0;
  if (val <= 0) {
    showToast("Ingrese un área o cantidad válida mayor a 0.", true);
    return;
  }

  let areaConDesp = val;
  let cajas = Math.ceil(val);
  if (!prod.esAccesorio) {
    areaConDesp = +(val * 1.10).toFixed(2);
    cajas = Math.ceil(areaConDesp / prod.m2PorCaja);
  }

  const existing = currentDraftItems.find((i) => i.codigo === prod.codigo);
  if (existing) {
    existing.areaSolicitada = +(existing.areaSolicitada + val).toFixed(2);
    existing.areaConDesperdicio = prod.esAccesorio
      ? existing.areaSolicitada
      : +(existing.areaSolicitada * 1.10).toFixed(2);
    existing.cajas = prod.esAccesorio
      ? Math.ceil(existing.areaSolicitada)
      : Math.ceil(existing.areaConDesperdicio / prod.m2PorCaja);
    existing.subtotal = +(existing.cajas * prod.precioVentaCaja).toFixed(2);
  } else {
    currentDraftItems.push({
      codigo: prod.codigo,
      descripcion: prod.descripcion,
      color: prod.color,
      lote: prod.lote,
      areaSolicitada: val,
      areaConDesperdicio: areaConDesp,
      cajas,
      precioUnitario: prod.precioVentaCaja,
      subtotal: +(cajas * prod.precioVentaCaja).toFixed(2)
    });
  }

  renderDraftQuotationTable();
  showToast(`Agregado: ${cajas} cajas/und. de ${prod.descripcion}`);
}

function removeDraftItem(idx) {
  currentDraftItems.splice(idx, 1);
  renderDraftQuotationTable();
}

function renderDraftQuotationTable() {
  const tbody = document.getElementById("cot-draft-tbody");
  if (currentDraftItems.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--sc-text-muted);">Agregue productos del catálogo para calcular la cotización.</td></tr>`;
  } else {
    tbody.innerHTML = currentDraftItems
      .map((item, idx) => {
        const prod = db.productos.find((p) => p.codigo === item.codigo);
        const stock = prod ? prod.stockDisponible : 0;
        const ok = stock >= item.cajas;
        return `
          <tr>
            <td><strong>${item.codigo}</strong> • ${item.descripcion}</td>
            <td>${item.color} • <span class="badge badge-info">${item.lote}</span></td>
            <td><span class="badge ${ok ? "badge-success" : "badge-warning"}">${stock} disp.</span></td>
            <td>${prod?.esAccesorio ? "Accesorio" : `${item.areaConDesperdicio.toFixed(2)} m²`}</td>
            <td><strong style="color:var(--sc-brand-primary);">${item.cajas} cajas</strong></td>
            <td><strong>${fmtMoney(item.subtotal)}</strong></td>
            <td><button class="btn btn-danger btn-sm" onclick="removeDraftItem(${idx})">✕</button></td>
          </tr>`;
      })
      .join("");
  }

  const total = currentDraftItems.reduce((acc, i) => acc + i.subtotal, 0);
  const totalArea = currentDraftItems.reduce((acc, i) => acc + (i.areaConDesperdicio || 0), 0);
  const totalBoxes = currentDraftItems.reduce((acc, i) => acc + i.cajas, 0);

  document.getElementById("cot-draft-total-label").textContent = `TOTAL: ${fmtMoney(total)}`;
  document.getElementById("kpi-cot-total").textContent = fmtMoney(total);
  document.getElementById("kpi-cot-area").textContent = `${totalArea.toFixed(2)} m² (${totalBoxes} Cajas)`;
  document.getElementById("kpi-cot-vigentes").textContent = `${db.cotizaciones.filter((c) => c.estado === "Vigente").length} Vigentes`;
}

function calcCustomDesignArea() {
  const largo = parseFloat(document.getElementById("dis-largo").value) || 0;
  const ancho = parseFloat(document.getElementById("dis-ancho").value) || 0;
  const neta = Math.max(0, +(largo * ancho).toFixed(2));
  const desp = +(neta * 1.10).toFixed(2);
  document.getElementById("dis-area-neta").textContent = `${neta.toFixed(2)} m²`;
  document.getElementById("dis-area-desp").textContent = `${desp.toFixed(2)} m²`;
  return { largo, ancho, areaNeta: neta, areaDesp: desp };
}

function applyCustomDesignToQuotation() {
  const { largo, ancho, areaNeta } = calcCustomDesignArea();
  if (largo <= 0 || ancho <= 0) {
    showToast("Regla de Negocio: Las medidas de largo y ancho deben ser mayores a 0.", true);
    return;
  }
  const estilo = document.getElementById("dis-estilo").value.trim() || "Diseño Personalizado";
  const boceto = document.getElementById("dis-boceto").value.trim() || "Boceto #B-25";

  currentDraftCustomDesign = { largo, ancho, areaNeta, estilo, boceto };
  document.getElementById("cot-area-input").value = areaNeta;
  updateQuotationCalcPreview();
  showToast(`Diseño Personalizado (${areaNeta.toFixed(2)} m² • ${boceto}) vinculado a la cotización.`);
}

function saveNewQuotation() {
  if (currentDraftItems.length === 0) {
    showToast("Agregue al menos un producto antes de emitir la cotización.", true);
    return;
  }
  const cliId = document.getElementById("cot-client-select").value;
  const cli = db.clientes.find((c) => c.id === cliId);
  const modalidad = document.getElementById("cot-payment-mode").value;
  const total = currentDraftItems.reduce((acc, i) => acc + i.subtotal, 0);

  db.correlativos.cotizacion += 1;
  const numero = `COT-2026-0${db.correlativos.cotizacion}`;
  const nueva = {
    numero,
    fecha: nowStr(),
    clienteId: cli.id,
    clienteNombre: cli.nombre,
    clienteDoc: cli.documento,
    vendedor: "Carlos Mendoza",
    modalidadPago: modalidad,
    estado: "Vigente",
    disenoPersonalizado: currentDraftCustomDesign,
    items: JSON.parse(JSON.stringify(currentDraftItems)),
    total: +total.toFixed(2)
  };

  db.cotizaciones.unshift(nueva);
  currentDraftCustomDesign = null;
  saveDB();
  renderModule1();
  showToast(`Cotización ${numero} emitida por ${fmtMoney(total)} y enviada a Caja.`);
}

function renderQuotationsList() {
  const q = (document.getElementById("filter-cot-input")?.value || "").toLowerCase();
  const tbody = document.getElementById("cot-history-tbody");
  const filtered = db.cotizaciones.filter(
    (c) => c.numero.toLowerCase().includes(q) || c.clienteNombre.toLowerCase().includes(q) || c.clienteDoc.includes(q)
  );

  tbody.innerHTML = filtered
    .map((c) => {
      const badgeClass =
        c.estado === "Vigente" ? "badge-info" : c.estado === "Facturada" ? "badge-success" : "badge-danger";
      const disStr = c.disenoPersonalizado
        ? `<span class="badge badge-brand">${c.disenoPersonalizado.areaNeta} m² • ${c.disenoPersonalizado.boceto}</span>`
        : `<span style="color:var(--sc-text-muted);">Estándar</span>`;
      const actionBtns =
        c.estado === "Vigente"
          ? `<button class="btn btn-primary btn-sm" onclick="irAFacturarCotizacion('${c.numero}')">Ir a Caja →</button>`
          : c.estado === "Cancelada"
          ? `<button class="btn btn-secondary btn-sm" onclick="reactivarCotizacion('${c.numero}')">↺ Reactivar</button>`
          : `<span class="badge badge-success">✓ Boleta Emitida</span>`;
      return `
        <tr>
          <td><strong>${c.numero}</strong></td>
          <td>${c.fecha}</td>
          <td>${c.clienteNombre}<br/><small style="color:var(--sc-text-secondary);">${c.clienteDoc}</small></td>
          <td>${disStr}</td>
          <td>${c.modalidadPago}</td>
          <td><strong>${fmtMoney(c.total)}</strong></td>
          <td><span class="badge ${badgeClass}">${c.estado}</span></td>
          <td>${actionBtns}</td>
        </tr>`;
    })
    .join("");

  // Populate cancellation select
  const canSel = document.getElementById("can-cot-select");
  const vigentes = db.cotizaciones.filter((c) => c.estado === "Vigente");
  canSel.innerHTML = vigentes.length
    ? vigentes.map((c) => `<option value="${c.numero}">${c.numero} — ${c.clienteNombre} (${fmtMoney(c.total)})</option>`).join("")
    : `<option value="">No hay cotizaciones vigentes</option>`;
}

function cancelSelectedQuotation() {
  const num = document.getElementById("can-cot-select").value;
  const motivo = document.getElementById("can-motivo-select").value;
  if (!num) {
    showToast("Seleccione una cotización vigente.", true);
    return;
  }
  if (!motivo) {
    showToast("Regla de Negocio: Es obligatorio tipificar el motivo de cancelación.", true);
    return;
  }
  const cot = db.cotizaciones.find((c) => c.numero === num);
  if (!cot) return;
  cot.estado = "Cancelada";
  cot.motivoCancelacion = motivo;
  cot.fechaCancelacion = nowStr();

  db.cancelaciones.unshift({
    id: `CAN-0${db.cancelaciones.length + 1}`,
    cotizacionNumero: cot.numero,
    cliente: cot.clienteNombre,
    fecha: cot.fechaCancelacion,
    motivo,
    monto: cot.total,
    vendedor: cot.vendedor
  });

  saveDB();
  renderModule1();
  showToast(`Cotización ${num} marcada como Cancelada con motivo registrado.`);
}

function reactivarCotizacion(num) {
  const cot = db.cotizaciones.find((c) => c.numero === num);
  if (!cot) return;
  cot.estado = "Vigente";
  saveDB();
  renderModule1();
  showToast(`Cotización ${num} reactivada como Vigente.`);
}

function irAFacturarCotizacion(num) {
  switchModule("mod-caja");
  const sel = document.getElementById("caja-cot-select");
  sel.value = num;
  onSelectCajaQuotation();
}

// =========================================================================
// MÓDULO 2: CAJA, COMPROBANTES, ACCESORIOS Y CRÉDITOS (JEFE DE VENTAS)
// =========================================================================
function renderModule2() {
  const vigentes = db.cotizaciones.filter((c) => c.estado === "Vigente");
  const cotSel = document.getElementById("caja-cot-select");
  const prev = cotSel.value;
  cotSel.innerHTML = vigentes.length
    ? vigentes.map((c) => `<option value="${c.numero}">${c.numero} — ${c.clienteNombre} (${fmtMoney(c.total)} • ${c.modalidadPago})</option>`).join("")
    : `<option value="">-- No hay cotizaciones pendientes de facturar --</option>`;
  if (prev && vigentes.some((c) => c.numero === prev)) cotSel.value = prev;
  onSelectCajaQuotation();

  // Active orders for accessory annexation
  const pedSel = document.getElementById("acc-pedido-select");
  const prevPed = pedSel.value;
  pedSel.innerHTML = db.pedidos
    .map((p) => `<option value="${p.numero}">${p.numero} (Boleta ${p.boletaCompleta}) — ${p.clienteNombre} [${p.estadoPreparacion}]</option>`)
    .join("");
  if (prevPed && db.pedidos.some((p) => p.numero === prevPed)) pedSel.value = prevPed;

  const accSel = document.getElementById("acc-prod-select");
  accSel.innerHTML = db.productos
    .filter((p) => p.esAccesorio)
    .map((p) => `<option value="${p.codigo}">${p.descripcion} (${p.color} • Stock: ${p.stockDisponible}) — ${fmtMoney(p.precioVentaCaja)}</option>`)
    .join("");

  renderSelectedOrderForAccessory();
  renderVentasHistory();
  renderDeudasCards();

  // KPIs
  const totalFact = db.ventas.reduce((a, v) => a + v.total, 0);
  const totalAcc = db.ventas.reduce((a, v) => a + (v.montoAccesorios || 0), 0);
  const totalDeu = db.deudas.reduce((a, d) => a + d.saldo, 0);
  document.getElementById("kpi-caja-boletas").textContent = `${db.ventas.length} Boletas`;
  document.getElementById("kpi-caja-facturado").textContent = fmtMoney(totalFact);
  document.getElementById("kpi-caja-accesorios").textContent = "+ " + fmtMoney(totalAcc);
  document.getElementById("kpi-caja-deuda").textContent = fmtMoney(totalDeu);
}

function onSelectCajaQuotation() {
  const num = document.getElementById("caja-cot-select").value;
  const preview = document.getElementById("caja-cot-preview");
  const cot = db.cotizaciones.find((c) => c.numero === num);
  if (!cot) {
    preview.innerHTML = `<div class="banner banner-info">Seleccione o emita una cotización vigente en el Módulo 1 para facturarla en Caja.</div>`;
    return;
  }
  document.getElementById("caja-modalidad").value = cot.modalidadPago;

  // Real-time stock check
  let stockOk = true;
  const checksHtml = cot.items
    .map((item) => {
      const prod = db.productos.find((p) => p.codigo === item.codigo);
      const disp = prod ? prod.stockDisponible : 0;
      const ok = disp >= item.cajas;
      if (!ok) stockOk = false;
      return `<span class="badge ${ok ? "badge-success" : "badge-danger"}">${item.codigo}: ${item.cajas} req. / ${disp} en almacén</span>`;
    })
    .join(" ");

  preview.innerHTML = `
    <div class="banner ${stockOk ? "banner-brand" : "banner-danger"}" style="margin-top:0;">
      <div>
        <strong>Revalidación en Tiempo Real (${cot.numero}):</strong> Cliente <strong>${cot.clienteNombre}</strong> • Total: <strong>${fmtMoney(cot.total)}</strong>
        <div style="margin-top:6px; display:flex; gap:6px; flex-wrap:wrap;">${checksHtml}</div>
      </div>
      <span class="badge ${stockOk ? "badge-success" : "badge-danger"}">
        ${stockOk ? "✓ Stock Real Verificado para Emitir Boleta" : "⚠ Quiebre de Stock Detectado (Bloqueado)"}
      </span>
    </div>`;
}

function emitirBoletaDesdeCotizacion() {
  const num = document.getElementById("caja-cot-select").value;
  const cot = db.cotizaciones.find((c) => c.numero === num);
  if (!cot) {
    showToast("No hay cotización seleccionada para emitir comprobante.", true);
    return;
  }

  // Revalidate stock in real time
  for (const item of cot.items) {
    const prod = db.productos.find((p) => p.codigo === item.codigo);
    if (!prod || prod.stockDisponible < item.cajas) {
      showToast(`Bloqueo por Regla de Negocio: Stock insuficiente para ${item.descripcion} (${prod ? prod.stockDisponible : 0} disponibles vs ${item.cajas} solicitadas).`, true);
      return;
    }
  }

  // Atomic stock deduction
  for (const item of cot.items) {
    const prod = db.productos.find((p) => p.codigo === item.codigo);
    prod.stockDisponible -= item.cajas;
  }

  const modalidad = document.getElementById("caja-modalidad").value;
  db.correlativos.boleta += 1;
  db.correlativos.pedido += 1;
  const numBoleta = String(db.correlativos.boleta).padStart(6, "0");
  const boletaCompleta = `B001-${numBoleta}`;
  const pedidoNumero = `PED-2026-0${db.correlativos.pedido}`;

  cot.estado = "Facturada";

  const nuevaVenta = {
    numeroVenta: `VEN-2026-0${db.correlativos.pedido}`,
    serieBoleta: "B001",
    numeroBoleta: numBoleta,
    boletaCompleta,
    cotizacionOrigen: cot.numero,
    pedidoNumero,
    fechaEmision: nowStr(),
    clienteId: cot.clienteId,
    clienteNombre: cot.clienteNombre,
    clienteDoc: cot.clienteDoc,
    modalidadPago: modalidad,
    montoBase: cot.total,
    montoAccesorios: 0.0,
    total: cot.total,
    jefeVentas: "Laura Salvatierra"
  };
  db.ventas.unshift(nuevaVenta);

  const nuevoPedido = {
    numero: pedidoNumero,
    boletaCompleta,
    cotizacionOrigen: cot.numero,
    fecha: nuevaVenta.fechaEmision,
    clienteId: cot.clienteId,
    clienteNombre: cot.clienteNombre,
    modalidadPago: modalidad,
    estadoPreparacion: "En Almacén",
    responsableAlmacen: "Jorge Quispe",
    fechaDespacho: null,
    items: cot.items.map((i) => ({
      codigo: i.codigo,
      descripcion: i.descripcion,
      color: i.color,
      lote: i.lote,
      cantidad: i.cajas,
      cantidadPreparada: i.cajas,
      verificadoCajas: false,
      verificadoColor: false,
      origen: "Cotización",
      precioUnitario: i.precioUnitario,
      subtotal: i.subtotal
    }))
  };
  db.pedidos.unshift(nuevoPedido);

  // If Crédito -> CUS: Registrar Deuda a Crédito
  if (modalidad === "Crédito") {
    db.correlativos.deuda += 1;
    const nuevaDeuda = {
      id: `DEU-2026-0${db.correlativos.deuda}`,
      boletaCompleta,
      pedidoNumero,
      clienteId: cot.clienteId,
      clienteNombre: cot.clienteNombre,
      fecha: nowStr().slice(0, 10),
      vencimiento: "2026-12-30",
      importeBase: cot.total,
      importeAccesorios: 0.0,
      importeTotal: cot.total,
      saldo: cot.total,
      estado: "Pendiente"
    };
    db.deudas.unshift(nuevaDeuda);
    const cli = db.clientes.find((c) => c.id === cot.clienteId);
    if (cli) cli.deudaActual = +(cli.deudaActual + cot.total).toFixed(2);
  }

  saveDB();
  renderModule2();
  verComprobanteModal(boletaCompleta);
  showToast(`Boleta ${boletaCompleta} emitida, stock rebajado y Pedido ${pedidoNumero} enviado a Almacén.`);
}

function renderSelectedOrderForAccessory() {
  const pedNum = document.getElementById("acc-pedido-select").value;
  const ped = db.pedidos.find((p) => p.numero === pedNum) || db.pedidos[0];
  const tbody = document.getElementById("caja-order-items-tbody");
  if (!ped) {
    tbody.innerHTML = `<tr><td colspan="5">No hay pedidos activos.</td></tr>`;
    return;
  }

  tbody.innerHTML = ped.items
    .map(
      (i) => `
      <tr>
        <td>
          <span class="badge ${i.origen === "Cotización" ? "badge-info" : "badge-brand"}">${i.origen}</span>
          <strong>${i.descripcion}</strong>
        </td>
        <td>${i.color} • ${i.lote}</td>
        <td><span class="badge badge-success">Rebajado y Reservado</span></td>
        <td><strong>${i.cantidad} und/cj</strong></td>
        <td><strong>${fmtMoney(i.subtotal)}</strong></td>
      </tr>`
    )
    .join("");
}

function anexarAccesorioAPedido() {
  const pedNum = document.getElementById("acc-pedido-select").value;
  const ped = db.pedidos.find((p) => p.numero === pedNum);
  const accCod = document.getElementById("acc-prod-select").value;
  const prod = db.productos.find((p) => p.codigo === accCod);
  const qty = parseInt(document.getElementById("acc-qty-input").value, 10) || 0;

  if (!ped || !prod || qty <= 0) {
    showToast("Seleccione un pedido, un accesorio y una cantidad válida.", true);
    return;
  }
  if (prod.stockDisponible < qty) {
    showToast(`Stock insuficiente del accesorio ${prod.descripcion} (${prod.stockDisponible} disponibles).`, true);
    return;
  }

  // Deduct stock immediately
  prod.stockDisponible -= qty;
  const importeAnexo = +(qty * prod.precioVentaCaja).toFixed(2);

  ped.items.push({
    codigo: prod.codigo,
    descripcion: prod.descripcion,
    color: prod.color,
    lote: prod.lote,
    cantidad: qty,
    cantidadPreparada: qty,
    verificadoCajas: false,
    verificadoColor: false,
    origen: "Anexo Alistado",
    precioUnitario: prod.precioVentaCaja,
    subtotal: importeAnexo
  });

  // Update unified Boleta de Venta
  const venta = db.ventas.find((v) => v.pedidoNumero === ped.numero);
  if (venta) {
    venta.montoAccesorios = +((venta.montoAccesorios || 0) + importeAnexo).toFixed(2);
    venta.total = +(venta.montoBase + venta.montoAccesorios).toFixed(2);
  }

  // CUS: Registrar Deuda a Crédito («extend» de Agregar Accesorios)
  if (ped.modalidadPago === "Crédito") {
    const deuda = db.deudas.find((d) => d.pedidoNumero === ped.numero);
    if (deuda) {
      deuda.importeAccesorios = +((deuda.importeAccesorios || 0) + importeAnexo).toFixed(2);
      deuda.importeTotal = +(deuda.importeBase + deuda.importeAccesorios).toFixed(2);
      deuda.saldo = +(deuda.saldo + importeAnexo).toFixed(2);
      deuda.estado = "Pendiente";
    }
    const cli = db.clientes.find((c) => c.id === ped.clienteId);
    if (cli) cli.deudaActual = +(cli.deudaActual + importeAnexo).toFixed(2);
  }

  saveDB();
  renderModule2();
  showToast(
    `Accesorio anexado a ${ped.numero} y Boleta ${ped.boletaCompleta} (+${fmtMoney(importeAnexo)})${
      ped.modalidadPago === "Crédito" ? " y acumulado en Cuenta por Cobrar." : "."
    }`
  );
}

function renderVentasHistory() {
  const tbody = document.getElementById("caja-ventas-tbody");
  tbody.innerHTML = db.ventas
    .map(
      (v) => `
      <tr>
        <td><strong>${v.boletaCompleta}</strong></td>
        <td><span class="badge badge-info">${v.pedidoNumero}</span></td>
        <td>${v.fechaEmision}</td>
        <td>${v.clienteNombre}</td>
        <td><span class="badge ${v.modalidadPago === "Crédito" ? "badge-warning" : "badge-success"}">${v.modalidadPago}</span></td>
        <td>Base: ${fmtMoney(v.montoBase)}<br/><small style="color:var(--sc-brand-primary);">+ Acc: ${fmtMoney(v.montoAccesorios)}</small></td>
        <td><strong>${fmtMoney(v.total)}</strong></td>
        <td><button class="btn btn-secondary btn-sm" onclick="verComprobanteModal('${v.boletaCompleta}')">🧾 Ver Boleta</button></td>
      </tr>`
    )
    .join("");
}

function renderDeudasCards() {
  const container = document.getElementById("deudas-cards-container");
  container.innerHTML = db.deudas
    .map(
      (d) => `
      <div class="summary-list">
        <div class="summary-row">
          <strong>${d.id} • Boleta ${d.boletaCompleta}</strong>
          <span class="badge ${d.saldo > 0 ? "badge-warning" : "badge-success"}">${d.estado}</span>
        </div>
        <div class="summary-row">
          <span>Cliente Deudor:</span>
          <strong>${d.clienteNombre}</strong>
        </div>
        <div class="summary-row">
          <span>Importe Base (Cotización):</span>
          <span>${fmtMoney(d.importeBase)}</span>
        </div>
        <div class="summary-row">
          <span>+ Accesorios Anexados en Alistado:</span>
          <strong style="color:var(--sc-brand-primary);">${fmtMoney(d.importeAccesorios)}</strong>
        </div>
        <div class="summary-row highlight">
          <span>Saldo Pendiente por Cobrar:</span>
          <span>${fmtMoney(d.saldo)}</span>
        </div>
        ${
          d.saldo > 0
            ? `<button class="btn btn-secondary btn-sm" style="margin-top:6px;" onclick="amortizarDeuda('${d.id}')">💳 Registrar Abono / Cancelar Deuda</button>`
            : ""
        }
      </div>`
    )
    .join("");
}

function amortizarDeuda(deudaId) {
  const d = db.deudas.find((x) => x.id === deudaId);
  if (!d || d.saldo <= 0) return;
  const cli = db.clientes.find((c) => c.id === d.clienteId);
  if (cli) cli.deudaActual = Math.max(0, +(cli.deudaActual - d.saldo).toFixed(2));
  d.saldo = 0;
  d.estado = "Cancelada";
  saveDB();
  renderModule2();
  showToast(`Deuda ${d.id} (${d.boletaCompleta}) pagada y línea de crédito liberada.`);
}

function verComprobanteModal(boletaCompleta) {
  const v = db.ventas.find((x) => x.boletaCompleta === boletaCompleta);
  const p = db.pedidos.find((x) => x.boletaCompleta === boletaCompleta);
  if (!v || !p) return;

  document.getElementById("boleta-modal-title").textContent = `BOLETA DE VENTA ELECTRÓNICA ${v.boletaCompleta}`;
  const rowsHtml = p.items
    .map(
      (i) => `
      <tr>
        <td>${i.codigo} — ${i.descripcion} <small>(${i.origen})</small></td>
        <td>${i.color} / ${i.lote}</td>
        <td>${i.cantidad}</td>
        <td>${fmtMoney(i.precioUnitario)}</td>
        <td><strong>${fmtMoney(i.subtotal)}</strong></td>
      </tr>`
    )
    .join("");

  document.getElementById("boleta-modal-body").innerHTML = `
    <div class="summary-list" style="margin-bottom:14px;">
      <div class="summary-row"><span>Empresa Emisora:</span><strong>SANICENTER S.A.C. (RUC: 20601122334)</strong></div>
      <div class="summary-row"><span>Serie y Número:</span><strong>${v.boletaCompleta} (Pedido ${v.pedidoNumero})</strong></div>
      <div class="summary-row"><span>Fecha de Emisión:</span><span>${v.fechaEmision}</span></div>
      <div class="summary-row"><span>Cliente:</span><strong>${v.clienteNombre} (${v.clienteDoc})</strong></div>
      <div class="summary-row"><span>Modalidad de Pago:</span><span class="badge badge-info">${v.modalidadPago}</span></div>
    </div>
    <div class="table-container" style="margin-bottom:12px;">
      <table>
        <thead>
          <tr><th>Descripción</th><th>Color / Lote</th><th>Cant.</th><th>P. Unit</th><th>Importe</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
    <div class="summary-list">
      <div class="summary-row"><span>Monto Inicial Cotizado:</span><span>${fmtMoney(v.montoBase)}</span></div>
      <div class="summary-row"><span>+ Accesorios Complementarios Anexados:</span><span>${fmtMoney(v.montoAccesorios)}</span></div>
      <div class="summary-row highlight"><span>IMPORTE TOTAL DEL COMPROBANTE:</span><span>${fmtMoney(v.total)}</span></div>
    </div>`;

  document.getElementById("modal-boleta").classList.add("open");
}

// =========================================================================
// MÓDULO 3: ALISTADO Y VERIFICACIÓN DE DESPACHO (ALMACENERO)
// =========================================================================
function renderModule3() {
  const sel = document.getElementById("desp-pedido-select");
  const prev = sel.value;
  sel.innerHTML = db.pedidos
    .map((p) => `<option value="${p.numero}">${p.numero} • Boleta ${p.boletaCompleta} — ${p.clienteNombre} [${p.estadoPreparacion}]</option>`)
    .join("");
  if (prev && db.pedidos.some((p) => p.numero === prev)) sel.value = prev;

  renderDispatchChecklist();

  const pend = db.pedidos.filter((p) => p.estadoPreparacion !== "Despachado").length;
  const desp = db.pedidos.filter((p) => p.estadoPreparacion === "Despachado").length;
  document.getElementById("kpi-desp-pendientes").textContent = `${pend} En Almacén / Alistado`;
  document.getElementById("kpi-desp-completados").textContent = `${desp} Despachados`;
}

function renderDispatchChecklist() {
  const num = document.getElementById("desp-pedido-select").value;
  const ped = db.pedidos.find((p) => p.numero === num) || db.pedidos[0];
  const tbody = document.getElementById("desp-checklist-tbody");
  const banner = document.getElementById("desp-status-banner");
  const btn = document.getElementById("btn-confirm-dispatch");

  if (!ped) return;

  const totalItems = ped.items.length;
  const verifiedItems = ped.items.filter(
    (i) => i.verificadoCajas && i.verificadoColor && Number(i.cantidadPreparada) === Number(i.cantidad)
  ).length;
  document.getElementById("kpi-desp-check").textContent = `${verifiedItems} / ${totalItems} Ítems OK`;

  const allOk = verifiedItems === totalItems;
  const isDespachado = ped.estadoPreparacion === "Despachado";

  if (isDespachado) {
    banner.className = "banner banner-brand";
    banner.innerHTML = `<span>✓ Pedido <strong>${ped.numero}</strong> verificado sin diferencias y despachado al vehículo del cliente el <strong>${ped.fechaDespacho}</strong> por ${ped.responsableAlmacen}.</span><span class="badge badge-success">ESTADO: DESPACHADO</span>`;
    btn.disabled = true;
  } else if (allOk) {
    banner.className = "banner banner-brand";
    banner.innerHTML = `<span>✓ Todos los ítems (${totalItems}/${totalItems}) coinciden en cantidad de cajas y código de color/lote contra la Boleta <strong>${ped.boletaCompleta}</strong>. Listo para cargar al vehículo.</span><span class="badge badge-success">VERIFICACIÓN COMPLETA</span>`;
    btn.disabled = false;
  } else {
    banner.className = "banner banner-warning";
    banner.innerHTML = `<span>⚠ Regla de Negocio: Ningún pedido puede cargarse al vehículo sin verificar cantidad exacta de cajas y coincidencia de color/lote en el 100% de ítems (${verifiedItems}/${totalItems} verificados).</span><span class="badge badge-warning">ESTADO: ${ped.estadoPreparacion.toUpperCase()}</span>`;
    btn.disabled = true;
  }

  tbody.innerHTML = ped.items
    .map((item, idx) => {
      const itemOk = item.verificadoCajas && item.verificadoColor && Number(item.cantidadPreparada) === Number(item.cantidad);
      return `
        <tr>
          <td><strong>${item.codigo}</strong> • ${item.descripcion}</td>
          <td><span class="badge ${item.origen === "Cotización" ? "badge-info" : "badge-brand"}">${item.origen}</span></td>
          <td><strong>${item.color}</strong> • Lote <span class="badge badge-info">${item.lote}</span></td>
          <td><strong>${item.cantidad} cajas/und</strong></td>
          <td>
            <input type="number" class="form-control" style="width:90px;" value="${item.cantidadPreparada}" min="0" max="${item.cantidad + 5}"
              ${isDespachado ? "disabled" : ""}
              onchange="updateItemPreparedQty('${ped.numero}', ${idx}, this.value)" />
          </td>
          <td>
            <label class="check-label">
              <input type="checkbox" ${item.verificadoCajas ? "checked" : ""} ${isDespachado ? "disabled" : ""}
                onchange="toggleDispatchCheck('${ped.numero}', ${idx}, 'verificadoCajas', this.checked)" />
              <span>Cajas Exactas</span>
            </label>
          </td>
          <td>
            <label class="check-label">
              <input type="checkbox" ${item.verificadoColor ? "checked" : ""} ${isDespachado ? "disabled" : ""}
                onchange="toggleDispatchCheck('${ped.numero}', ${idx}, 'verificadoColor', this.checked)" />
              <span>Tono ${item.lote} OK</span>
            </label>
          </td>
          <td>
            <span class="badge ${itemOk ? "badge-success" : "badge-warning"}">
              ${itemOk ? "✓ Verificado OK" : "Pendiente Validar"}
            </span>
          </td>
        </tr>`;
    })
    .join("");
}

function updateItemPreparedQty(pedNum, idx, val) {
  const ped = db.pedidos.find((p) => p.numero === pedNum);
  if (!ped) return;
  ped.items[idx].cantidadPreparada = parseInt(val, 10) || 0;
  if (ped.estadoPreparacion === "En Almacén") ped.estadoPreparacion = "En Alistado";
  saveDB();
  renderDispatchChecklist();
}

function toggleDispatchCheck(pedNum, idx, field, checked) {
  const ped = db.pedidos.find((p) => p.numero === pedNum);
  if (!ped) return;
  ped.items[idx][field] = checked;
  if (ped.estadoPreparacion === "En Almacén") ped.estadoPreparacion = "En Alistado";
  saveDB();
  renderDispatchChecklist();
}

function verifyAllDispatchItems() {
  const num = document.getElementById("desp-pedido-select").value;
  const ped = db.pedidos.find((p) => p.numero === num);
  if (!ped || ped.estadoPreparacion === "Despachado") return;
  ped.items.forEach((i) => {
    i.cantidadPreparada = i.cantidad;
    i.verificadoCajas = true;
    i.verificadoColor = true;
  });
  ped.estadoPreparacion = "En Alistado";
  saveDB();
  renderDispatchChecklist();
  showToast(`Todos los ítems de ${ped.numero} fueron verificados en cajas y tono/lote.`);
}

function confirmarDespachoPedido() {
  const num = document.getElementById("desp-pedido-select").value;
  const ped = db.pedidos.find((p) => p.numero === num);
  if (!ped) return;
  const allOk = ped.items.every(
    (i) => i.verificadoCajas && i.verificadoColor && Number(i.cantidadPreparada) === Number(i.cantidad)
  );
  if (!allOk) {
    showToast("Error: No se puede despachar mientras existan diferencias de cajas o color sin verificar.", true);
    return;
  }
  ped.estadoPreparacion = "Despachado";
  ped.fechaDespacho = nowStr();
  saveDB();
  renderModule3();
  showToast(`Pedido ${ped.numero} (Boleta ${ped.boletaCompleta}) cargado al vehículo y marcado como DESPACHADO.`);
}

// =========================================================================
// MÓDULO 4: RECEPCIÓN DE MERCADERÍA Y COSTEO USD → PEN (ALMACENERO)
// =========================================================================
function renderModule4() {
  const provSel = document.getElementById("ing-prov-select");
  provSel.innerHTML = db.proveedores
    .map((p) => `<option value="${p.id}">${p.documento} — ${p.razonSocial} (${p.origen} • ${p.moneda})</option>`)
    .join("");

  const prodSel = document.getElementById("ing-prod-select");
  prodSel.innerHTML = db.productos
    .map((p) => `<option value="${p.codigo}">[${p.codigo}] ${p.descripcion} (${p.m2PorCaja} m²/cj)</option>`)
    .join("");

  document.getElementById("ing-tc").value = db.tipoCambioDia;
  document.getElementById("ing-margen").value = db.margenImportacionPct;

  onChangeIngresoProveedor();
  renderIngresosHistory();

  document.getElementById("kpi-rec-tc").textContent = `S/ ${Number(db.tipoCambioDia).toFixed(2)} / USD`;
  document.getElementById("kpi-rec-margen").textContent = `+ ${db.margenImportacionPct}%`;
  document.getElementById("kpi-rec-lotes").textContent = `${db.ingresos.length} Recepciones`;
}

function onChangeIngresoProveedor() {
  const provId = document.getElementById("ing-prov-select").value;
  const prov = db.proveedores.find((p) => p.id === provId);
  if (prov) {
    document.getElementById("ing-moneda").value = prov.moneda;
  }
  updateIngresoCalcPreview();
}

function updateIngresoCalcPreview() {
  const prodCod = document.getElementById("ing-prod-select").value;
  const prod = db.productos.find((p) => p.codigo === prodCod) || db.productos[0];
  const moneda = document.getElementById("ing-moneda").value;
  const costo = Math.max(0.01, parseFloat(document.getElementById("ing-costo").value) || 1);
  const tc = Math.max(0.01, parseFloat(document.getElementById("ing-tc").value) || 3.75);
  const margen = Math.max(1, parseFloat(document.getElementById("ing-margen").value) || 35);
  const cajas = Math.max(1, parseInt(document.getElementById("ing-cajas").value, 10) || 1);

  const costoPEN = moneda === "USD" ? +(costo * tc).toFixed(2) : +costo.toFixed(2);
  const nuevoPrecioM2 = +(costoPEN * (1 + margen / 100)).toFixed(2);
  const nuevoPrecioCaja = prod.esAccesorio ? nuevoPrecioM2 : +(nuevoPrecioM2 * prod.m2PorCaja).toFixed(2);

  const banner = document.getElementById("ing-calc-banner");
  if (moneda === "USD") {
    banner.innerHTML = `
      <span><strong>«extend» Conversión USD → PEN:</strong> Costo $ ${costo.toFixed(2)} × T.C. S/ ${tc.toFixed(2)} = <strong>S/ ${costoPEN.toFixed(2)}/m²</strong> → Con +${margen}% margen: <strong>${fmtMoney(nuevoPrecioM2)}/m² (${fmtMoney(nuevoPrecioCaja)}/caja)</strong></span>
      <span class="badge badge-brand">+${cajas} cajas al stock</span>`;
  } else {
    banner.innerHTML = `
      <span><strong>Compra Nacional (PEN):</strong> Costo S/ ${costoPEN.toFixed(2)} → Con +${margen}% margen: <strong>${fmtMoney(nuevoPrecioM2)}/m² (${fmtMoney(nuevoPrecioCaja)}/caja)</strong></span>
      <span class="badge badge-success">+${cajas} cajas al stock</span>`;
  }
}

function registrarIngresoMercaderia() {
  const provId = document.getElementById("ing-prov-select").value;
  const prov = db.proveedores.find((p) => p.id === provId);
  const prodCod = document.getElementById("ing-prod-select").value;
  const prod = db.productos.find((p) => p.codigo === prodCod);
  const lote = document.getElementById("ing-lote").value.trim() || "L-500";
  const cajas = parseInt(document.getElementById("ing-cajas").value, 10) || 0;
  const moneda = document.getElementById("ing-moneda").value;
  const costo = parseFloat(document.getElementById("ing-costo").value) || 0;
  const tc = parseFloat(document.getElementById("ing-tc").value) || 0;
  const margen = parseFloat(document.getElementById("ing-margen").value) || 35;

  if (!prov || !prod || cajas <= 0 || costo <= 0) {
    showToast("Verifique proveedor, producto, cantidad de cajas y costo unitario.", true);
    return;
  }
  if (moneda === "USD" && tc <= 0) {
    showToast("Regla de Negocio: El tipo de cambio del día debe ser mayor a cero para importaciones.", true);
    return;
  }

  db.tipoCambioDia = tc;
  db.margenImportacionPct = margen;
  const costoPEN = moneda === "USD" ? +(costo * tc).toFixed(2) : +costo.toFixed(2);
  const nuevoPrecioM2 = +(costoPEN * (1 + margen / 100)).toFixed(2);
  const nuevoPrecioCaja = prod.esAccesorio ? nuevoPrecioM2 : +(nuevoPrecioM2 * prod.m2PorCaja).toFixed(2);

  // Update product stock and price in catalog immediately
  prod.stockDisponible += cajas;
  prod.lote = lote;
  prod.precioVentaM2 = nuevoPrecioM2;
  prod.precioVentaCaja = nuevoPrecioCaja;

  db.correlativos.ingreso += 1;
  const numIng = `ING-2026-0${db.correlativos.ingreso}`;
  db.ingresos.unshift({
    numero: numIng,
    fecha: nowStr(),
    proveedorId: prov.id,
    proveedorNombre: `${prov.razonSocial} (${prov.pais})`,
    codigoProducto: prod.codigo,
    productoDescripcion: prod.descripcion,
    lote,
    cantidadCajas: cajas,
    moneda,
    costoUnitarioOrig: costo,
    tipoCambio: moneda === "USD" ? tc : 1.0,
    costoUnitarioPEN: costoPEN,
    nuevoPrecioVentaM2: nuevoPrecioM2,
    nuevoPrecioVentaCaja: nuevoPrecioCaja
  });

  saveDB();
  renderModule4();
  showToast(`Ingreso ${numIng} registrado: +${cajas} cajas a ${prod.codigo} y precio actualizado a ${fmtMoney(nuevoPrecioCaja)}/caja.`);
}

function renderIngresosHistory() {
  const tbody = document.getElementById("ing-history-tbody");
  tbody.innerHTML = db.ingresos
    .map(
      (i) => `
      <tr>
        <td><strong>${i.numero}</strong><br/><small style="color:var(--sc-text-secondary);">${i.fecha}</small></td>
        <td>${i.proveedorNombre}</td>
        <td><strong>${i.codigoProducto}</strong> • Lote ${i.lote}<br/><small>${i.productoDescripcion}</small></td>
        <td><span class="badge badge-success">+${i.cantidadCajas} cj</span></td>
        <td>${i.moneda === "USD" ? `$ ${i.costoUnitarioOrig.toFixed(2)} (T.C. ${i.tipoCambio})` : fmtMoney(i.costoUnitarioOrig)}<br/><small>Conv: ${fmtMoney(i.costoUnitarioPEN)}</small></td>
        <td><strong>${fmtMoney(i.nuevoPrecioVentaCaja)} / caja</strong><br/><small>${fmtMoney(i.nuevoPrecioVentaM2)} / m²</small></td>
      </tr>`
    )
    .join("");
}

// =========================================================================
// MÓDULO 5: CATÁLOGO DE PRODUCTOS Y PROVEEDORES (ALMACENERO)
// =========================================================================
function renderModule5() {
  const pTbody = document.getElementById("cat-productos-tbody");
  pTbody.innerHTML = db.productos
    .map((p) => {
      const crit = p.stockDisponible <= p.stockMinimo;
      return `
        <tr>
          <td><strong>${p.codigo}</strong></td>
          <td>${p.descripcion}</td>
          <td>${p.color} • <span class="badge badge-info">${p.lote}</span></td>
          <td>${p.esAccesorio ? "Unidad / Bolsa" : `${p.m2PorCaja} m² / caja`}</td>
          <td><strong>${fmtMoney(p.precioVentaCaja)}</strong></td>
          <td><strong>${p.stockDisponible}</strong> <small>(Mín: ${p.stockMinimo})</small></td>
          <td><span class="badge ${crit ? "badge-warning" : "badge-success"}">${crit ? "Stock Crítico" : "Disponible"}</span></td>
        </tr>`;
    })
    .join("");

  const prTbody = document.getElementById("cat-proveedores-tbody");
  prTbody.innerHTML = db.proveedores
    .map(
      (pr) => `
      <tr>
        <td><strong>${pr.documento}</strong></td>
        <td>${pr.razonSocial}</td>
        <td><span class="badge ${pr.origen === "Extranjero" ? "badge-info" : "badge-brand"}">${pr.origen} (${pr.pais})</span></td>
        <td><strong>${pr.moneda}</strong></td>
      </tr>`
    )
    .join("");
}

// =========================================================================
// MÓDULO 6: REPORTES GERENCIALES E INCIDENCIAS (GERENTE / CLIENTE)
// =========================================================================
function renderModule6() {
  const totalVentas = db.ventas.reduce((a, v) => a + v.total, 0);
  const ventasContado = db.ventas.filter((v) => v.modalidadPago === "Contado").reduce((a, v) => a + v.total, 0);
  const ventasCredito = db.ventas.filter((v) => v.modalidadPago === "Crédito").reduce((a, v) => a + v.total, 0);
  document.getElementById("kpi-ger-ventas").textContent = fmtMoney(totalVentas);
  document.getElementById("kpi-ger-ventas-sub").textContent = `Contado: ${fmtMoney(ventasContado)} • Crédito: ${fmtMoney(ventasCredito)}`;

  // 1. Conciliación Stock vs Boletas
  const concTbody = document.getElementById("ger-conciliacion-tbody");
  concTbody.innerHTML = db.productos
    .map((p) => {
      const salidasBoleta = db.pedidos.reduce((acc, ped) => {
        const match = ped.items.filter((i) => i.codigo === p.codigo).reduce((s, i) => s + i.cantidad, 0);
        return acc + match;
      }, 0);
      return `
        <tr>
          <td><strong>${p.codigo}</strong> • ${p.descripcion}</td>
          <td><span class="badge badge-info">${p.lote}</span></td>
          <td>${salidasBoleta} cajas/und.</td>
          <td><strong>${p.stockDisponible} cajas/und.</strong></td>
          <td>${fmtMoney(p.precioVentaCaja)}</td>
          <td><span class="badge badge-success">✓ 100% Conciliado</span></td>
        </tr>`;
    })
    .join("");

  // 2. Motivos de Cancelación
  document.getElementById("ger-can-count").textContent = `${db.cancelaciones.length} Registros`;
  const counts = {};
  for (const c of db.cancelaciones) {
    counts[c.motivo] = (counts[c.motivo] || 0) + 1;
  }
  const totalCan = Math.max(1, db.cancelaciones.length);
  const canList = document.getElementById("ger-cancelaciones-list");
  canList.innerHTML = Object.entries(counts)
    .map(([motivo, cnt]) => {
      const pct = Math.round((cnt / totalCan) * 100);
      return `
        <div class="summary-list">
          <div class="summary-row">
            <strong>${motivo}</strong>
            <span class="badge badge-info">${cnt} cotiz. (${pct}%)</span>
          </div>
        </div>`;
    })
    .join("");

  // 3. Quejas e Incidencias
  const incPedSel = document.getElementById("inc-pedido-select");
  incPedSel.innerHTML = db.pedidos
    .map((p) => `<option value="${p.numero}">${p.numero} • Boleta ${p.boletaCompleta} (${p.clienteNombre})</option>`)
    .join("");

  const incTbody = document.getElementById("ger-incidencias-tbody");
  incTbody.innerHTML = db.incidencias
    .map(
      (inc) => `
      <tr>
        <td><strong>${inc.id}</strong></td>
        <td>${inc.fecha}</td>
        <td><strong>${inc.pedidoNumero}</strong><br/><small>${inc.boletaCompleta}</small></td>
        <td>${inc.cliente}</td>
        <td>${inc.tipo}</td>
        <td>${inc.accionCorrectiva}</td>
        <td><span class="badge ${inc.estado === "Resuelta" ? "badge-success" : "badge-warning"}">${inc.estado}</span></td>
        <td>
          ${
            inc.estado !== "Resuelta"
              ? `<button class="btn btn-primary btn-sm" onclick="resolverIncidencia('${inc.id}')">✓ Cerrar Incidencia</button>`
              : `<span style="color:var(--sc-text-muted); font-size:11px;">Cerrada</span>`
          }
        </td>
      </tr>`
    )
    .join("");
}

function registrarIncidenciaPedido() {
  const pedNum = document.getElementById("inc-pedido-select").value;
  const ped = db.pedidos.find((p) => p.numero === pedNum);
  const tipo = document.getElementById("inc-tipo-input").value.trim();
  const accion = document.getElementById("inc-accion-input").value.trim();

  if (!ped || !tipo || !accion) {
    showToast("Complete el motivo del reclamo y la orden de regularización vinculada al pedido.", true);
    return;
  }

  db.correlativos.incidencia += 1;
  const id = `INC-2026-0${db.correlativos.incidencia}`;
  db.incidencias.unshift({
    id,
    fecha: nowStr().slice(0, 10),
    pedidoNumero: ped.numero,
    boletaCompleta: ped.boletaCompleta,
    cliente: ped.clienteNombre,
    tipo,
    responsable: "Jorge Quispe (Almacén Central)",
    accionCorrectiva: accion,
    estado: "En Seguimiento"
  });

  document.getElementById("inc-tipo-input").value = "";
  document.getElementById("inc-accion-input").value = "";
  saveDB();
  renderModule6();
  showToast(`Incidencia ${id} registrada y vinculada al Pedido ${ped.numero}.`);
}

function resolverIncidencia(id) {
  const inc = db.incidencias.find((x) => x.id === id);
  if (!inc) return;
  inc.estado = "Resuelta";
  saveDB();
  renderModule6();
  showToast(`Incidencia ${id} marcada como Resuelta con trazabilidad completa.`);
}

function exportGerenciaCSV() {
  const rows = [
    ["Codigo", "Producto", "Color", "Lote", "StockDisponible", "PrecioVentaCajaPEN"]
  ];
  db.productos.forEach((p) => {
    rows.push([p.codigo, `"${p.descripcion}"`, `"${p.color}"`, p.lote, p.stockDisponible, p.precioVentaCaja]);
  });
  const csv = rows.map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Reporte_Conciliacion_Stock_SaniCenter.csv";
  a.click();
  URL.revokeObjectURL(url);
  showToast("Reporte Gerencial de Stock y Conciliación exportado en CSV.");
}

// =========================================================================
// MODALES DE MANTENIMIENTO (CLIENTES, PRODUCTOS, PROVEEDORES)
// =========================================================================
function openClientModal() {
  document.getElementById("modal-client").classList.add("open");
}
function openProductModal() {
  document.getElementById("modal-product").classList.add("open");
}
function openSupplierModal() {
  document.getElementById("modal-supplier").classList.add("open");
}
function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

function guardarNuevoCliente() {
  const doc = document.getElementById("mcli-doc").value.trim();
  const nombre = document.getElementById("mcli-nombre").value.trim();
  const tel = document.getElementById("mcli-tel").value.trim() || "+51 999 000 111";
  const credito = parseFloat(document.getElementById("mcli-credito").value) || 0;

  if (!doc || !nombre) {
    showToast("Ingrese DNI/RUC y Nombre o Razón Social.", true);
    return;
  }
  if (db.clientes.some((c) => c.documento === doc)) {
    showToast("Advertencia de duplicidad: El DNI/RUC ya se encuentra registrado.", true);
    return;
  }

  const nuevo = {
    id: `CLI-0${db.clientes.length + 1}`,
    documento: doc,
    nombre,
    telefono: tel,
    tipo: doc.length === 11 ? "Corporativo" : "Particular",
    lineaCredito: credito,
    deudaActual: 0
  };
  db.clientes.unshift(nuevo);
  saveDB();
  closeModal("modal-client");
  renderModule1();
  document.getElementById("cot-client-select").value = nuevo.id;
  onSelectQuotationClient();
  showToast(`Cliente ${nombre} registrado exitosamente.`);
}

function guardarNuevoProducto() {
  const codigo = document.getElementById("mprod-cod").value.trim().toUpperCase();
  const descripcion = document.getElementById("mprod-desc").value.trim();
  const color = document.getElementById("mprod-color").value.trim() || "Blanco";
  const lote = document.getElementById("mprod-lote").value.trim() || "L-700";
  const m2PorCaja = parseFloat(document.getElementById("mprod-m2").value) || 1.44;
  const precioVentaCaja = parseFloat(document.getElementById("mprod-precio").value) || 85;
  const stockDisponible = parseInt(document.getElementById("mprod-stock").value, 10) || 0;
  const esAccesorio = document.getElementById("mprod-tipo").value === "true";

  if (!codigo || !descripcion || m2PorCaja <= 0) {
    showToast("Complete código, descripción y m² por caja del producto.", true);
    return;
  }
  if (db.productos.some((p) => p.codigo === codigo)) {
    showToast("El código de producto ya existe en el catálogo.", true);
    return;
  }

  db.productos.push({
    codigo,
    descripcion,
    categoria: esAccesorio ? "Accesorio" : "Porcelanato",
    color,
    lote,
    m2PorCaja,
    precioVentaM2: +(precioVentaCaja / m2PorCaja).toFixed(2),
    precioVentaCaja,
    stockDisponible,
    stockMinimo: 20,
    esAccesorio
  });

  saveDB();
  closeModal("modal-product");
  initAllViews();
  showToast(`Producto ${codigo} registrado en el catálogo de SaniCenter.`);
}

function guardarNuevoProveedor() {
  const documento = document.getElementById("mprov-doc").value.trim();
  const razonSocial = document.getElementById("mprov-razon").value.trim();
  const origen = document.getElementById("mprov-origen").value;
  const pais = document.getElementById("mprov-pais").value.trim() || "Perú";

  if (!documento || !razonSocial) {
    showToast("Complete el RUC/Tax ID y Razón Social del proveedor.", true);
    return;
  }

  db.proveedores.push({
    id: `PROV-0${db.proveedores.length + 1}`,
    documento,
    razonSocial,
    origen,
    pais,
    moneda: origen === "Extranjero" ? "USD" : "PEN",
    contacto: "contacto@proveedor.com"
  });

  saveDB();
  closeModal("modal-supplier");
  initAllViews();
  showToast(`Proveedor ${razonSocial} (${origen}) registrado.`);
}

function initAllViews() {
  updateSidebarBadges();
  renderModule1();
  renderModule2();
  renderModule3();
  renderModule4();
  renderModule5();
  renderModule6();
}

window.addEventListener("DOMContentLoaded", () => {
  initAllViews();
});
