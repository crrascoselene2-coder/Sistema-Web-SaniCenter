# SaniCenter — Sistema Web de Gestión de Pedidos, Control de Stock, Comprobantes y Créditos

Sistema web interactivo desarrollado a partir del modelado de negocio y de sistema en **Modelio UML (`SANICENTER11.zip`)** para la empresa **SaniCenter** (comercialización de cerámicos, porcelanatos, revestimientos y accesorios complementarios).

## Objetivos del Negocio (ON) Cubiertos

1. **ON1:** Reducir en un 90% las cotizaciones perdidas y quiebres de stock en ventas mediante verificación en tiempo real para finales de 2027.
2. **ON2:** Eliminar en un 100% los errores de alistado, entregas incompletas, cambios de color y omisiones de créditos en accesorios para finales de 2027.
3. **ON3:** Alcanzar un 100% de exactitud entre el inventario de almacén, las ventas y el costeo de mercadería importada para finales de 2027.

---

## Módulos y Casos de Uso del Sistema (CUS) Implementados

### 1. Módulo de Cotizaciones y Gestión de Pedidos (Actor: Vendedor)
- **CUS: Registrar Pedido / Cotización** — Cálculo automático de área en $\text{m}^2 + 10\%$ de margen de desperdicio redondeado hacia arriba por caja completa según el rendimiento ($\text{m}^2/\text{caja}$) de cada producto.
- **CUS: Consultar Cliente** (`«include»`) y **Mantener Cliente** (`«extend»`) — Búsqueda instantánea por DNI/RUC, validación de línea de crédito disponible y registro de nuevos clientes.
- **CUS: Consultar Catálogo y Stock Disponible** (`«include»`) — Visualización de stock real disponible, lote y tono en tiempo real.
- **CUS: Elaborar Diseño Personalizado** (`«extend»`) — Cálculo automático de área neta ($\text{Largo} \times \text{Ancho}$) y vinculación de estilo/boceto a la cotización.
- **CUS: Registrar Cancelación de Cotización** (`«extend»`) — Tipificación obligatoria del motivo de rechazo para análisis gerencial y opción de reactivación.

### 2. Módulo de Caja, Emisión de Comprobantes, Accesorios y Créditos (Actor: Jefe de Ventas)
- **CUS: Buscar Cotización** (`«include»`) y **Registrar Venta y Emitir Comprobante** — Revalidación atómica del stock real en almacén antes de emitir la **Boleta de Venta (`Serie B001`)**, rebaja inmediata de stock y generación de la orden de pedido.
- **CUS: Agregar Accesorios Complementarios a Pedido** (`«include» Buscar Pedido`) — Incorporación de pegamento, fraguas o crucetas solicitadas durante el alistado dentro del **mismo pedido y comprobante unificado**.
- **CUS: Registrar Deuda a Crédito** (`«extend»`) — Acumulación automática tanto del monto inicial de la boleta como de los accesorios complementarios en la cuenta por cobrar (`Registro de Deuda`) del cliente.

### 3. Módulo de Alistado y Verificación de Despacho (Actor: Almacenero)
- **CUS: Alistar y Verificar Despacho de Pedido** (`«include» Buscar Pedido`) — Checklist interactivo ítem por ítem que exige confirmar la coincidencia de `cantidadPreparada == cantidad` y el código de **Color / Tono / Lote** contra la Boleta de Venta antes de habilitar el despacho al vehículo.

### 4. Módulo de Recepción de Mercadería y Costeo USD → PEN (Actor: Almacenero)
- **CUS: Registrar Ingreso de Mercadería** y **Calcular Precio de Venta con Tipo de Cambio** (`«extend»`) — Conversión automática de costos de importación en dólares (`USD`) a soles (`PEN`) con el tipo de cambio vigente del día y recálculo del precio de venta según margen comercial.

### 5. Módulo de Catálogo de Productos y Proveedores (Actor: Almacenero)
- **CUS: Mantener Productos y Catálogo** — Gestión de modelos de porcelanatos, cerámicos y accesorios con $\text{m}^2/\text{caja}$, lote, tono y stock mínimo.
- **CUS: Mantener Proveedores** — Gestión de proveedores nacionales (`PEN`) y extranjeros (`USD`).

### 6. Módulo Gerencial: Reportes e Incidencias (Actor: Gerente / Cliente)
- **CUS: Generar Reportes de Ventas, Stock y Cancelaciones** — Indicadores de cumplimiento de ON1, ON2 y ON3, tabla de conciliación de inventario vs boletas emitidas, análisis de motivos de cancelación y exportación a CSV.
- **CUS: Gestionar Quejas e Incidencias de Pedidos** — Registro de reclamos vinculados a pedido/boleta y emisión de órdenes de regularización auditables.

---

## Ejecución Local

```bash
python -m http.server 8090
```

Luego abrir `http://localhost:8090` en el navegador.
