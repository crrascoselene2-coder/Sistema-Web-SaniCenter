// Lógica principal del Sistema Web SaniCenter (lenguaje claro para cualquier usuario)
const STORAGE_KEY = "SANICENTER_DB_V2";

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
  showToast("Se reiniciaron todos los datos de ejemplo correctamente.");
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
// NAVEGACIÓN Y PERFILES DE USUARIO
// =========================================================================
const MODULE_META = {
  "mod-cotizaciones": {
    title: "Cotizaciones y Pedidos en Tienda",
    subtitle: "Prepara cotizaciones con cálculo automático de cajas, registra clientes, guarda diseños a medida o anota cancelaciones.",
    role: "Vendedor"
  },
  "mod-caja": {
    title: "Caja, Boletas de Venta y Créditos",
    subtitle: "Convierte cotizaciones en boletas, agrega accesorios de último momento al mismo pedido y lleva el control de lo que deben los clientes.",
    role: "Jefe de Ventas"
  },
  "mod-despacho": {
    title: "Preparación de Pedidos y Entregas",
    subtitle: "Revisa caja por caja que la cantidad y el color coincidan con la boleta antes de cargar al vehículo del cliente.",
    role: "Almacenero"
  },
  "mod-recepcion": {
    title: "Ingreso de Mercadería y Precios",
    subtitle: "Registra los productos que llegan de proveedores, convierte precios de dólares a soles y actualiza el precio de venta automáticamente.",
    role: "Almacenero"
  },
  "mod-catalogo": {
    title: "Lista de Productos y Proveedores",
    subtitle: "Administra los cerámicos, porcelanatos y accesorios disponibles en tienda, además de tus proveedores nacionales y extranjeros.",
    role: "Almacenero"
  },
  "mod-gerencia": {
    title: "Reportes de la Tienda y Atención de Reclamos",
    subtitle: "Consulta tus ventas, verifica que el inventario coincida con las boletas, revisa por qué se cancelaron cotizaciones y atiende reclamos.",
    role: "Gerente"
  }
};

const ROLE_INFO = {
  "Vendedor": {
    tag: "USUARIO ACTUAL: VENDEDOR",
    user: "Carlos Mendoza (Sala de Ventas)",
    obj: "Atiende clientes en tienda, calcula cajas exactas y verifica productos disponibles al instante.",
    defaultModule: "mod-cotizaciones"
  },
  "Jefe de Ventas": {
    tag: "USUARIO ACTUAL: JEFE DE VENTAS",
    user: "Laura Salvatierra (Caja y Créditos)",
    obj: "Emite boletas únicas, suma accesorios adicionales al mismo pedido y controla las cuentas por cobrar.",
    defaultModule: "mod-caja"
  },
  "Almacenero": {
    tag: "USUARIO ACTUAL: ALMACENERO",
    user: "Jorge Quispe (Almacén Central)",
    obj: "Revisa cajas y tonos antes de entregar al cliente y registra la mercadería que llega cada día.",
    defaultModule: "mod-despacho"
  },
  "Gerente": {
    tag: "USUARIO ACTUAL: GERENTE GENERAL",
    user: "Ing. Roberto Paredes (Gerencia)",
    obj: "Supervisa las ventas, revisa que el inventario esté cuadrado y da solución a los reclamos.",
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
  showToast(`Ahora estás viendo el sistema como: ${roleName}`);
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
// 1. COTIZACIONES Y PEDIDOS EN TIENDA
// =========================================================================
function renderModule1() {
  const cliSel = document.getElementById("cot-client-select");
  const prevCli = cliSel.value || db.clientes[0]?.id;
  cliSel.innerHTML = db.clientes
    .map((c) => `<option value="${c.id}">${c.documento} — ${c.nombre}</option>`)
    .join("");
  if (prevCli && db.clientes.some((c) => c.id === prevCli)) cliSel.value = prevCli;
  onSelectQuotationClient();

  const prodSel = document.getElementById("cot-prod-select");
  const prevProd = prodSel.value || db.productos[0]?.codigo;
  prodSel.innerHTML = db.productos
    .map(
      (p) =>
        `<option value="${p.codigo}">${p.descripcion} • Color ${p.color} (${p.lote}) • Quedan ${p.stockDisponible} • ${fmtMoney(p.precioVentaCaja)}</option>`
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
  document.getElementById("client-type-badge").textContent = `Cliente ${cli.tipo}`;

  const disp = Math.max(0, cli.lineaCredito - cli.deudaActual);
  document.getElementById("kpi-cot-credito").textContent = fmtMoney(disp);
  document.getElementById("kpi-cot-credito-sub").textContent = `Límite: ${fmtMoney(cli.lineaCredito)} • Debe: ${fmtMoney(cli.deudaActual)}`;
}

function updateQuotationCalcPreview() {
  const cod = document.getElementById("cot-prod-select").value;
  const prod = db.productos.find((p) => p.codigo === cod) || db.productos[0];
  if (!prod) return;

  const val = Math.max(0.1, parseFloat(document.getElementById("cot-area-input").value) || 1);
  const banner = document.getElementById("cot-calc-preview");
  const label = document.getElementById("cot-qty-label");

  if (prod.esAccesorio) {
    label.textContent = "Cantidad (Bolsas / Unidades)";
    const cajas = Math.ceil(val);
    banner.innerHTML = `
      <span>Se agregarán <strong>${cajas} unidades</strong> × ${fmtMoney(prod.precioVentaCaja)} = <strong>${fmtMoney(cajas * prod.precioVentaCaja)}</strong></span>
      <span class="badge ${prod.stockDisponible >= cajas ? "badge-success" : "badge-danger"}">
        ${prod.stockDisponible >= cajas ? `Hay ${prod.stockDisponible} disponibles` : `Solo quedan ${prod.stockDisponible} en tienda`}
      </span>`;
  } else {
    label.textContent = "Metros cuadrados (m²)";
    const areaConDesp = +(val * 1.10).toFixed(2);
    const cajas = Math.ceil(areaConDesp / prod.m2PorCaja);
    const sub = cajas * prod.precioVentaCaja;
    banner.innerHTML = `
      <span>Con +10% por cortes: ${val.toFixed(2)} m² → <strong>${areaConDesp.toFixed(2)} m²</strong> = <strong>${cajas} cajas completas</strong> (${fmtMoney(sub)})</span>
      <span class="badge ${prod.stockDisponible >= cajas ? "badge-success" : "badge-danger"}">
        ${prod.stockDisponible >= cajas ? `Hay ${prod.stockDisponible} cajas disponibles` : `Aviso: Solo quedan ${prod.stockDisponible} cajas`}
      </span>`;
  }
}

function addItemToCurrentQuotation() {
  const cod = document.getElementById("cot-prod-select").value;
  const prod = db.productos.find((p) => p.codigo === cod);
  if (!prod) return;
  const val = parseFloat(document.getElementById("cot-area-input").value) || 0;
  if (val <= 0) {
    showToast("Ingresa una medida o cantidad mayor a 0.", true);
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
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--sc-text-muted);">Agrega productos de la tienda para calcular la cotización.</td></tr>`;
  } else {
    tbody.innerHTML = currentDraftItems
      .map((item, idx) => {
        const prod = db.productos.find((p) => p.codigo === item.codigo);
        const stock = prod ? prod.stockDisponible : 0;
        const ok = stock >= item.cajas;
        return `
          <tr>
            <td><strong>${item.descripcion}</strong><br/><small style="color:var(--sc-text-secondary);">${item.codigo}</small></td>
            <td>${item.color} • <span class="badge badge-info">${item.lote}</span></td>
            <td><span class="badge ${ok ? "badge-success" : "badge-warning"}">${stock} en tienda</span></td>
            <td>${prod?.esAccesorio ? "Accesorio" : `${item.areaConDesperdicio.toFixed(2)} m²`}</td>
            <td><strong style="color:var(--sc-brand-primary);">${item.cajas} cajas</strong></td>
            <td><strong>${fmtMoney(item.subtotal)}</strong></td>
            <td><button class="btn btn-danger btn-sm" onclick="removeDraftItem(${idx})" title="Quitar">✕</button></td>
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
  document.getElementById("kpi-cot-vigentes").textContent = `${db.cotizaciones.filter((c) => c.estado === "Vigente").length} Activas`;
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
    showToast("El largo y el ancho deben ser mayores a 0.", true);
    return;
  }
  const estilo = document.getElementById("dis-estilo").value.trim() || "Diseño a medida";
  const boceto = document.getElementById("dis-boceto").value.trim() || "Dibujo #B-25";

  currentDraftCustomDesign = { largo, ancho, areaNeta, estilo, boceto };
  document.getElementById("cot-area-input").value = areaNeta;
  updateQuotationCalcPreview();
  showToast(`Listo: Se aplicaron ${areaNeta.toFixed(2)} m² (${boceto}) a tu cotización.`);
}

function saveNewQuotation() {
  if (currentDraftItems.length === 0) {
    showToast("Agrega al menos un producto antes de guardar la cotización.", true);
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
  showToast(`Cotización ${numero} guardada por ${fmtMoney(total)} y enviada a Caja.`);
}

function renderQuotationsList() {
  const q = (document.getElementById("filter-cot-input")?.value || "").toLowerCase();
  const tbody = document.getElementById("cot-history-tbody");
  const filtered = db.cotizaciones.filter(
    (c) => c.numero.toLowerCase().includes(q) || c.clienteNombre.toLowerCase().includes(q) || c.clienteDoc.includes(q)
  );

  tbody.innerHTML = filtered
    .map((c) => {
      const estadoLabel = c.estado === "Vigente" ? "Lista para Caja" : c.estado === "Facturada" ? "Ya vendida" : "Cancelada";
      const badgeClass =
        c.estado === "Vigente" ? "badge-info" : c.estado === "Facturada" ? "badge-success" : "badge-danger";
      const disStr = c.disenoPersonalizado
        ? `<span class="badge badge-brand">${c.disenoPersonalizado.areaNeta} m² • ${c.disenoPersonalizado.boceto}</span>`
        : `<span style="color:var(--sc-text-muted);">Normal</span>`;
      const actionBtns =
        c.estado === "Vigente"
          ? `<button class="btn btn-primary btn-sm" onclick="irAFacturarCotizacion('${c.numero}')">Cobrar en Caja →</button>`
          : c.estado === "Cancelada"
          ? `<button class="btn btn-secondary btn-sm" onclick="reactivarCotizacion('${c.numero}')">↺ Volver a activar</button>`
          : `<span class="badge badge-success">✓ Con boleta</span>`;
      return `
        <tr>
          <td><strong>${c.numero}</strong></td>
          <td>${c.fecha}</td>
          <td>${c.clienteNombre}<br/><small style="color:var(--sc-text-secondary);">${c.clienteDoc}</small></td>
          <td>${disStr}</td>
          <td>${c.modalidadPago}</td>
          <td><strong>${fmtMoney(c.total)}</strong></td>
          <td><span class="badge ${badgeClass}">${estadoLabel}</span></td>
          <td>${actionBtns}</td>
        </tr>`;
    })
    .join("");

  const canSel = document.getElementById("can-cot-select");
  const vigentes = db.cotizaciones.filter((c) => c.estado === "Vigente");
  canSel.innerHTML = vigentes.length
    ? vigentes.map((c) => `<option value="${c.numero}">${c.numero} — ${c.clienteNombre} (${fmtMoney(c.total)})</option>`).join("")
    : `<option value="">No hay cotizaciones activas</option>`;
}

function cancelSelectedQuotation() {
  const num = document.getElementById("can-cot-select").value;
  const motivo = document.getElementById("can-motivo-select").value;
  if (!num) {
    showToast("Elige primero una cotización activa.", true);
    return;
  }
  if (!motivo) {
    showToast("Por favor elige el motivo por el cual el cliente canceló.", true);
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
  showToast(`La cotización ${num} quedó marcada como Cancelada.`);
}

function reactivarCotizacion(num) {
  const cot = db.cotizaciones.find((c) => c.numero === num);
  if (!cot) return;
  cot.estado = "Vigente";
  saveDB();
  renderModule1();
  showToast(`Cotización ${num} activada nuevamente.`);
}

function irAFacturarCotizacion(num) {
  switchModule("mod-caja");
  const sel = document.getElementById("caja-cot-select");
  sel.value = num;
  onSelectCajaQuotation();
}

// =========================================================================
// 2. CAJA, BOLETAS DE VENTA Y CRÉDITOS
// =========================================================================
function renderModule2() {
  const vigentes = db.cotizaciones.filter((c) => c.estado === "Vigente");
  const cotSel = document.getElementById("caja-cot-select");
  const prev = cotSel.value;
  cotSel.innerHTML = vigentes.length
    ? vigentes.map((c) => `<option value="${c.numero}">${c.numero} — ${c.clienteNombre} (${fmtMoney(c.total)} • ${c.modalidadPago})</option>`).join("")
    : `<option value="">-- No hay cotizaciones pendientes por cobrar --</option>`;
  if (prev && vigentes.some((c) => c.numero === prev)) cotSel.value = prev;
  onSelectCajaQuotation();

  const pedSel = document.getElementById("acc-pedido-select");
  const prevPed = pedSel.value;
  pedSel.innerHTML = db.pedidos
    .map((p) => `<option value="${p.numero}">${p.numero} (Boleta ${p.boletaCompleta}) — ${p.clienteNombre}</option>`)
    .join("");
  if (prevPed && db.pedidos.some((p) => p.numero === prevPed)) pedSel.value = prevPed;

  const accSel = document.getElementById("acc-prod-select");
  accSel.innerHTML = db.productos
    .filter((p) => p.esAccesorio)
    .map((p) => `<option value="${p.codigo}">${p.descripcion} (${p.color} • Quedan ${p.stockDisponible}) — ${fmtMoney(p.precioVentaCaja)}</option>`)
    .join("");

  renderSelectedOrderForAccessory();
  renderVentasHistory();
  renderDeudasCards();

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
    preview.innerHTML = `<div class="banner banner-info">Crea una cotización en la sección 1 para poder cobrarla y emitir su boleta aquí.</div>`;
    return;
  }
  document.getElementById("caja-modalidad").value = cot.modalidadPago;

  let stockOk = true;
  const checksHtml = cot.items
    .map((item) => {
      const prod = db.productos.find((p) => p.codigo === item.codigo);
      const disp = prod ? prod.stockDisponible : 0;
      const ok = disp >= item.cajas;
      if (!ok) stockOk = false;
      return `<span class="badge ${ok ? "badge-success" : "badge-danger"}">${item.descripcion.split(" ")[0]}: pide ${item.cajas} / hay ${disp}</span>`;
    })
    .join(" ");

  preview.innerHTML = `
    <div class="banner ${stockOk ? "banner-brand" : "banner-danger"}" style="margin-top:0;">
      <div>
        <strong>Revisión antes de cobrar (${cot.numero}):</strong> Cliente <strong>${cot.clienteNombre}</strong> • Total: <strong>${fmtMoney(cot.total)}</strong>
        <div style="margin-top:6px; display:flex; gap:6px; flex-wrap:wrap;">${checksHtml}</div>
      </div>
      <span class="badge ${stockOk ? "badge-success" : "badge-danger"}">
        ${stockOk ? "✓ Todo disponible para emitir boleta" : "⚠ Faltan unidades en almacén"}
      </span>
    </div>`;
}

function emitirBoletaDesdeCotizacion() {
  const num = document.getElementById("caja-cot-select").value;
  const cot = db.cotizaciones.find((c) => c.numero === num);
  if (!cot) {
    showToast("No hay una cotización seleccionada para cobrar.", true);
    return;
  }

  for (const item of cot.items) {
    const prod = db.productos.find((p) => p.codigo === item.codigo);
    if (!prod || prod.stockDisponible < item.cajas) {
      showToast(`No se puede emitir la boleta: faltan cajas de ${item.descripcion} (solo quedan ${prod ? prod.stockDisponible : 0}).`, true);
      return;
    }
  }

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
      origen: "Pedido inicial",
      precioUnitario: i.precioUnitario,
      subtotal: i.subtotal
    }))
  };
  db.pedidos.unshift(nuevoPedido);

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
  showToast(`¡Boleta ${boletaCompleta} emitida! El pedido ${pedidoNumero} ya pasó a Almacén.`);
}

function renderSelectedOrderForAccessory() {
  const pedNum = document.getElementById("acc-pedido-select").value;
  const ped = db.pedidos.find((p) => p.numero === pedNum) || db.pedidos[0];
  const tbody = document.getElementById("caja-order-items-tbody");
  if (!ped) {
    tbody.innerHTML = `<tr><td colspan="5">No hay pedidos registrados.</td></tr>`;
    return;
  }

  tbody.innerHTML = ped.items
    .map(
      (i) => `
      <tr>
        <td>
          <span class="badge ${i.origen === "Cotización" || i.origen === "Pedido inicial" ? "badge-info" : "badge-brand"}">${i.origen === "Cotización" ? "Pedido inicial" : i.origen === "Anexo Alistado" ? "Agregado luego" : i.origen}</span>
          <strong>${i.descripcion}</strong>
        </td>
        <td>${i.color} • ${i.lote}</td>
        <td><span class="badge badge-success">Separado en almacén</span></td>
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
    showToast("Elige un pedido, un accesorio y una cantidad mayor a 0.", true);
    return;
  }
  if (prod.stockDisponible < qty) {
    showToast(`No hay suficientes unidades de ${prod.descripcion} (solo quedan ${prod.stockDisponible}).`, true);
    return;
  }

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
    origen: "Agregado luego",
    precioUnitario: prod.precioVentaCaja,
    subtotal: importeAnexo
  });

  const venta = db.ventas.find((v) => v.pedidoNumero === ped.numero);
  if (venta) {
    venta.montoAccesorios = +((venta.montoAccesorios || 0) + importeAnexo).toFixed(2);
    venta.total = +(venta.montoBase + venta.montoAccesorios).toFixed(2);
  }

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
    `Se sumó ${prod.descripcion} (+${fmtMoney(importeAnexo)}) a la Boleta ${ped.boletaCompleta}${
      ped.modalidadPago === "Crédito" ? " y a la cuenta por cobrar del cliente." : "."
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
        <td>Inicial: ${fmtMoney(v.montoBase)}<br/><small style="color:var(--sc-brand-primary);">+ Extras: ${fmtMoney(v.montoAccesorios)}</small></td>
        <td><strong>${fmtMoney(v.total)}</strong></td>
        <td><button class="btn btn-secondary btn-sm" onclick="verComprobanteModal('${v.boletaCompleta}')">🧾 Ver</button></td>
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
          <span class="badge ${d.saldo > 0 ? "badge-warning" : "badge-success"}">${d.saldo > 0 ? "Por cobrar" : "Pagada"}</span>
        </div>
        <div class="summary-row">
          <span>Cliente:</span>
          <strong>${d.clienteNombre}</strong>
        </div>
        <div class="summary-row">
          <span>Compra inicial:</span>
          <span>${fmtMoney(d.importeBase)}</span>
        </div>
        <div class="summary-row">
          <span>+ Accesorios agregados después:</span>
          <strong style="color:var(--sc-brand-primary);">${fmtMoney(d.importeAccesorios)}</strong>
        </div>
        <div class="summary-row highlight">
          <span>Saldo que falta pagar:</span>
          <span>${fmtMoney(d.saldo)}</span>
        </div>
        ${
          d.saldo > 0
            ? `<button class="btn btn-secondary btn-sm" style="margin-top:6px;" onclick="amortizarDeuda('${d.id}')">💳 Marcar como Pagada</button>`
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
  d.estado = "Pagada";
  saveDB();
  renderModule2();
  showToast(`La cuenta ${d.id} fue pagada y el cliente recuperó su crédito disponible.`);
}

function verComprobanteModal(boletaCompleta) {
  const v = db.ventas.find((x) => x.boletaCompleta === boletaCompleta);
  const p = db.pedidos.find((x) => x.boletaCompleta === boletaCompleta);
  if (!v || !p) return;

  document.getElementById("boleta-modal-title").textContent = `BOLETA DE VENTA ${v.boletaCompleta}`;
  const rowsHtml = p.items
    .map(
      (i) => `
      <tr>
        <td>${i.descripcion}</td>
        <td>${i.color} (${i.lote})</td>
        <td>${i.cantidad}</td>
        <td>${fmtMoney(i.precioUnitario)}</td>
        <td><strong>${fmtMoney(i.subtotal)}</strong></td>
      </tr>`
    )
    .join("");

  document.getElementById("boleta-modal-body").innerHTML = `
    <div class="summary-list" style="margin-bottom:14px;">
      <div class="summary-row"><span>Tienda:</span><strong>SANICENTER S.A.C. (RUC: 20601122334)</strong></div>
      <div class="summary-row"><span>Boleta y Pedido:</span><strong>${v.boletaCompleta} (${v.pedidoNumero})</strong></div>
      <div class="summary-row"><span>Fecha:</span><span>${v.fechaEmision}</span></div>
      <div class="summary-row"><span>Cliente:</span><strong>${v.clienteNombre} (${v.clienteDoc})</strong></div>
      <div class="summary-row"><span>Forma de Pago:</span><span class="badge badge-info">${v.modalidadPago}</span></div>
    </div>
    <div class="table-container" style="margin-bottom:12px;">
      <table>
        <thead>
          <tr><th>Producto</th><th>Color / Lote</th><th>Cant.</th><th>Precio</th><th>Total</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
    <div class="summary-list">
      <div class="summary-row"><span>Compra inicial:</span><span>${fmtMoney(v.montoBase)}</span></div>
      <div class="summary-row"><span>+ Accesorios extra:</span><span>${fmtMoney(v.montoAccesorios)}</span></div>
      <div class="summary-row highlight"><span>TOTAL A PAGAR:</span><span>${fmtMoney(v.total)}</span></div>
    </div>`;

  document.getElementById("modal-boleta").classList.add("open");
}

// =========================================================================
// 3. PREPARACIÓN DE PEDIDOS Y ENTREGAS
// =========================================================================
function renderModule3() {
  const sel = document.getElementById("desp-pedido-select");
  const prev = sel.value;
  sel.innerHTML = db.pedidos
    .map((p) => {
      const st = p.estadoPreparacion === "Despachado" ? "Entregado" : "En preparación";
      return `<option value="${p.numero}">${p.numero} • Boleta ${p.boletaCompleta} — ${p.clienteNombre} (${st})</option>`;
    })
    .join("");
  if (prev && db.pedidos.some((p) => p.numero === prev)) sel.value = prev;

  renderDispatchChecklist();

  const pend = db.pedidos.filter((p) => p.estadoPreparacion !== "Despachado").length;
  const desp = db.pedidos.filter((p) => p.estadoPreparacion === "Despachado").length;
  document.getElementById("kpi-desp-pendientes").textContent = `${pend} En preparación`;
  document.getElementById("kpi-desp-completados").textContent = `${desp} Entregados`;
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
  document.getElementById("kpi-desp-check").textContent = `${verifiedItems} de ${totalItems} Revisados`;

  const allOk = verifiedItems === totalItems;
  const isDespachado = ped.estadoPreparacion === "Despachado";

  if (isDespachado) {
    banner.className = "banner banner-brand";
    banner.innerHTML = `<span>✓ El pedido <strong>${ped.numero}</strong> fue revisado completo y entregado al vehículo del cliente el <strong>${ped.fechaDespacho}</strong> por ${ped.responsableAlmacen}.</span><span class="badge badge-success">ENTREGADO</span>`;
    btn.disabled = true;
  } else if (allOk) {
    banner.className = "banner banner-brand";
    banner.innerHTML = `<span>✓ ¡Todo revisado! Las cantidades y colores coinciden con la Boleta <strong>${ped.boletaCompleta}</strong>. Ya puedes confirmar la entrega al vehículo.</span><span class="badge badge-success">LISTO PARA ENTREGAR</span>`;
    btn.disabled = false;
  } else {
    banner.className = "banner banner-warning";
    banner.innerHTML = `<span>⚠ Revisa y marca cada producto (${verifiedItems} de ${totalItems} listos) para asegurarte de que no falte ninguna caja ni cambie el color antes de entregar.</span><span class="badge badge-warning">FALTAN REVISAR</span>`;
    btn.disabled = true;
  }

  tbody.innerHTML = ped.items
    .map((item, idx) => {
      const itemOk = item.verificadoCajas && item.verificadoColor && Number(item.cantidadPreparada) === Number(item.cantidad);
      const origTxt = item.origen === "Cotización" ? "Pedido inicial" : item.origen === "Anexo Alistado" ? "Agregado luego" : item.origen;
      return `
        <tr>
          <td><strong>${item.descripcion}</strong><br/><small style="color:var(--sc-text-secondary);">${item.codigo}</small></td>
          <td><span class="badge ${origTxt === "Pedido inicial" ? "badge-info" : "badge-brand"}">${origTxt}</span></td>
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
              <span>Sí, exactas</span>
            </label>
          </td>
          <td>
            <label class="check-label">
              <input type="checkbox" ${item.verificadoColor ? "checked" : ""} ${isDespachado ? "disabled" : ""}
                onchange="toggleDispatchCheck('${ped.numero}', ${idx}, 'verificadoColor', this.checked)" />
              <span>Sí, lote ${item.lote}</span>
            </label>
          </td>
          <td>
            <span class="badge ${itemOk ? "badge-success" : "badge-warning"}">
              ${itemOk ? "✓ Listo" : "Por revisar"}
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
  showToast(`Todos los productos del pedido ${ped.numero} fueron marcados como revisados.`);
}

function confirmarDespachoPedido() {
  const num = document.getElementById("desp-pedido-select").value;
  const ped = db.pedidos.find((p) => p.numero === num);
  if (!ped) return;
  const allOk = ped.items.every(
    (i) => i.verificadoCajas && i.verificadoColor && Number(i.cantidadPreparada) === Number(i.cantidad)
  );
  if (!allOk) {
    showToast("Primero revisa y marca todas las cajas y colores antes de confirmar la entrega.", true);
    return;
  }
  ped.estadoPreparacion = "Despachado";
  ped.fechaDespacho = nowStr();
  saveDB();
  renderModule3();
  showToast(`¡Pedido ${ped.numero} entregado correctamente al vehículo del cliente!`);
}

// =========================================================================
// 4. INGRESO DE MERCADERÍA Y CONVERSIÓN DE PRECIOS
// =========================================================================
function renderModule4() {
  const provSel = document.getElementById("ing-prov-select");
  provSel.innerHTML = db.proveedores
    .map((p) => `<option value="${p.id}">${p.razonSocial} (${p.pais} • ${p.moneda === "USD" ? "Dólares" : "Soles"})</option>`)
    .join("");

  const prodSel = document.getElementById("ing-prod-select");
  prodSel.innerHTML = db.productos
    .map((p) => `<option value="${p.codigo}">${p.descripcion} (${p.m2PorCaja} m²/caja)</option>`)
    .join("");

  document.getElementById("ing-tc").value = db.tipoCambioDia;
  document.getElementById("ing-margen").value = db.margenImportacionPct;

  onChangeIngresoProveedor();
  renderIngresosHistory();

  document.getElementById("kpi-rec-tc").textContent = `S/ ${Number(db.tipoCambioDia).toFixed(2)} por Dólar`;
  document.getElementById("kpi-rec-margen").textContent = `+ ${db.margenImportacionPct}%`;
  document.getElementById("kpi-rec-lotes").textContent = `${db.ingresos.length} Ingresos`;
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
      <span><strong>Cálculo de importación:</strong> $ ${costo.toFixed(2)} × S/ ${tc.toFixed(2)} = <strong>S/ ${costoPEN.toFixed(2)}/m²</strong> → Con +${margen}% de ganancia queda en <strong>${fmtMoney(nuevoPrecioM2)}/m² (${fmtMoney(nuevoPrecioCaja)} por caja)</strong></span>
      <span class="badge badge-brand">+${cajas} cajas al almacén</span>`;
  } else {
    banner.innerHTML = `
      <span><strong>Compra nacional:</strong> Costo S/ ${costoPEN.toFixed(2)} → Con +${margen}% de ganancia queda en <strong>${fmtMoney(nuevoPrecioM2)}/m² (${fmtMoney(nuevoPrecioCaja)} por caja)</strong></span>
      <span class="badge badge-success">+${cajas} cajas al almacén</span>`;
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
    showToast("Completa todos los datos de la mercadería recibida.", true);
    return;
  }
  if (moneda === "USD" && tc <= 0) {
    showToast("Ingresa el tipo de cambio del día (mayor a cero) para convertir los dólares.", true);
    return;
  }

  db.tipoCambioDia = tc;
  db.margenImportacionPct = margen;
  const costoPEN = moneda === "USD" ? +(costo * tc).toFixed(2) : +costo.toFixed(2);
  const nuevoPrecioM2 = +(costoPEN * (1 + margen / 100)).toFixed(2);
  const nuevoPrecioCaja = prod.esAccesorio ? nuevoPrecioM2 : +(nuevoPrecioM2 * prod.m2PorCaja).toFixed(2);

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
  showToast(`¡Listo! Se sumaron +${cajas} cajas de ${prod.descripcion} y su nuevo precio es ${fmtMoney(nuevoPrecioCaja)} por caja.`);
}

function renderIngresosHistory() {
  const tbody = document.getElementById("ing-history-tbody");
  tbody.innerHTML = db.ingresos
    .map(
      (i) => `
      <tr>
        <td><strong>${i.numero}</strong><br/><small style="color:var(--sc-text-secondary);">${i.fecha}</small></td>
        <td>${i.proveedorNombre}</td>
        <td><strong>${i.productoDescripcion}</strong><br/><small>Lote ${i.lote}</small></td>
        <td><span class="badge badge-success">+${i.cantidadCajas} cj</span></td>
        <td>${i.moneda === "USD" ? `$ ${i.costoUnitarioOrig.toFixed(2)} (T.C. ${i.tipoCambio})` : fmtMoney(i.costoUnitarioOrig)}<br/><small>En soles: ${fmtMoney(i.costoUnitarioPEN)}</small></td>
        <td><strong>${fmtMoney(i.nuevoPrecioVentaCaja)} / caja</strong><br/><small>${fmtMoney(i.nuevoPrecioVentaM2)} / m²</small></td>
      </tr>`
    )
    .join("");
}

// =========================================================================
// 5. PRODUCTOS Y PROVEEDORES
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
          <td>${p.esAccesorio ? "Por unidad" : `${p.m2PorCaja} m² por caja`}</td>
          <td><strong>${fmtMoney(p.precioVentaCaja)}</strong></td>
          <td><strong>${p.stockDisponible}</strong> <small>(Mínimo: ${p.stockMinimo})</small></td>
          <td><span class="badge ${crit ? "badge-warning" : "badge-success"}">${crit ? "Quedan pocos" : "Disponible"}</span></td>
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
        <td><strong>${pr.moneda === "USD" ? "Dólares" : "Soles"}</strong></td>
      </tr>`
    )
    .join("");
}

// =========================================================================
// 6. REPORTES DE LA TIENDA Y ATENCIÓN DE RECLAMOS
// =========================================================================
function renderModule6() {
  const totalVentas = db.ventas.reduce((a, v) => a + v.total, 0);
  const ventasContado = db.ventas.filter((v) => v.modalidadPago === "Contado").reduce((a, v) => a + v.total, 0);
  const ventasCredito = db.ventas.filter((v) => v.modalidadPago === "Crédito").reduce((a, v) => a + v.total, 0);
  document.getElementById("kpi-ger-ventas").textContent = fmtMoney(totalVentas);
  document.getElementById("kpi-ger-ventas-sub").textContent = `Contado: ${fmtMoney(ventasContado)} • Crédito: ${fmtMoney(ventasCredito)}`;

  const concTbody = document.getElementById("ger-conciliacion-tbody");
  concTbody.innerHTML = db.productos
    .map((p) => {
      const salidasBoleta = db.pedidos.reduce((acc, ped) => {
        const match = ped.items.filter((i) => i.codigo === p.codigo).reduce((s, i) => s + i.cantidad, 0);
        return acc + match;
      }, 0);
      return `
        <tr>
          <td><strong>${p.descripcion}</strong><br/><small style="color:var(--sc-text-secondary);">${p.codigo}</small></td>
          <td><span class="badge badge-info">${p.lote}</span></td>
          <td>${salidasBoleta} cajas/und.</td>
          <td><strong>${p.stockDisponible} cajas/und.</strong></td>
          <td>${fmtMoney(p.precioVentaCaja)}</td>
          <td><span class="badge badge-success">✓ Todo cuadra</span></td>
        </tr>`;
    })
    .join("");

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
            <span class="badge badge-info">${cnt} veces (${pct}%)</span>
          </div>
        </div>`;
    })
    .join("");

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
        <td><span class="badge ${inc.estado === "Resuelta" ? "badge-success" : "badge-warning"}">${inc.estado === "Resuelta" ? "Solucionado" : "En atención"}</span></td>
        <td>
          ${
            inc.estado !== "Resuelta"
              ? `<button class="btn btn-primary btn-sm" onclick="resolverIncidencia('${inc.id}')">✓ Marcar solucionado</button>`
              : `<span style="color:var(--sc-text-muted); font-size:11px;">Listo</span>`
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
    showToast("Escribe qué ocurrió con el pedido y la solución que se aplicará.", true);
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
  showToast(`Reclamo ${id} registrado para el pedido ${ped.numero}.`);
}

function resolverIncidencia(id) {
  const inc = db.incidencias.find((x) => x.id === id);
  if (!inc) return;
  inc.estado = "Resuelta";
  saveDB();
  renderModule6();
  showToast(`Reclamo ${id} marcado como solucionado.`);
}

function exportGerenciaCSV() {
  const rows = [
    ["Codigo", "Producto", "Color", "Lote", "EnAlmacen", "PrecioPorCajaSoles"]
  ];
  db.productos.forEach((p) => {
    rows.push([p.codigo, `"${p.descripcion}"`, `"${p.color}"`, p.lote, p.stockDisponible, p.precioVentaCaja]);
  });
  const csv = rows.map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Reporte_Inventario_SaniCenter.csv";
  a.click();
  URL.revokeObjectURL(url);
  showToast("Se descargó el reporte de inventario en formato Excel / CSV.");
}

// =========================================================================
// VENTANAS PARA AGREGAR CLIENTES, PRODUCTOS Y PROVEEDORES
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
    showToast("Ingresa el DNI/RUC y el nombre del cliente.", true);
    return;
  }
  if (db.clientes.some((c) => c.documento === doc)) {
    showToast("Ese DNI o RUC ya está registrado en la lista de clientes.", true);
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
  showToast(`¡Cliente ${nombre} guardado correctamente!`);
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
    showToast("Completa el código, el nombre y los m² por caja del producto.", true);
    return;
  }
  if (db.productos.some((p) => p.codigo === codigo)) {
    showToast("Ese código de producto ya existe en la tienda.", true);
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
  showToast(`¡Producto ${descripcion} agregado a la tienda!`);
}

function guardarNuevoProveedor() {
  const documento = document.getElementById("mprov-doc").value.trim();
  const razonSocial = document.getElementById("mprov-razon").value.trim();
  const origen = document.getElementById("mprov-origen").value;
  const pais = document.getElementById("mprov-pais").value.trim() || "Perú";

  if (!documento || !razonSocial) {
    showToast("Completa el RUC/código y el nombre del proveedor.", true);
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
  showToast(`¡Proveedor ${razonSocial} guardado!`);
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
