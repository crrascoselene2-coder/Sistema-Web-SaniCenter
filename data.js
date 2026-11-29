// Base de Datos Ficticia Inicial basada en el Modelo Conceptual y Casos de Uso de SaniCenter (Modelio UML)
window.SANICENTER_SEED = {
  tipoCambioDia: 3.75,
  margenImportacionPct: 35,
  correlativos: {
    cotizacion: 421,
    boleta: 4895,
    pedido: 894,
    deuda: 315,
    ingreso: 148,
    incidencia: 22
  },
  clientes: [
    {
      id: "CLI-01",
      documento: "20608491231",
      nombre: "Constructora Los Andes S.A.C.",
      telefono: "+51 987 654 321",
      tipo: "Corporativo",
      lineaCredito: 15000.00,
      deudaActual: 3653.40
    },
    {
      id: "CLI-02",
      documento: "20547812390",
      nombre: "Inmobiliaria & Acabados San Isidro S.A.",
      telefono: "+51 994 112 800",
      tipo: "Corporativo",
      lineaCredito: 22000.00,
      deudaActual: 5420.00
    },
    {
      id: "CLI-03",
      documento: "45892104",
      nombre: "Arq. Valeria Cáceres Mendoza",
      telefono: "+51 945 301 229",
      tipo: "Profesional",
      lineaCredito: 6000.00,
      deudaActual: 840.00
    },
    {
      id: "CLI-04",
      documento: "20610049821",
      nombre: "Consorcio Residencial Miraflores S.R.L.",
      telefono: "+51 981 774 510",
      tipo: "Corporativo",
      lineaCredito: 18000.00,
      deudaActual: 0.00
    },
    {
      id: "CLI-05",
      documento: "71204983",
      nombre: "Luis Alberto Huamán Rojas",
      telefono: "+51 976 883 102",
      tipo: "Particular",
      lineaCredito: 2500.00,
      deudaActual: 0.00
    }
  ],
  proveedores: [
    {
      id: "PROV-01",
      documento: "TAX-99201488",
      razonSocial: "Foshan Ceramic Export Co., Ltd.",
      origen: "Extranjero",
      pais: "China",
      moneda: "USD",
      contacto: "export@foshanceramic.cn"
    },
    {
      id: "PROV-02",
      documento: "20518940211",
      razonSocial: "Cerámica Lima S.A. - CELIMA",
      origen: "Nacional",
      pais: "Perú",
      moneda: "PEN",
      contacto: "ventascorporativas@celima.com.pe"
    },
    {
      id: "PROV-03",
      documento: "TAX-77410290",
      razonSocial: "Porcelanosa Valencia Grupo Industrial",
      origen: "Extranjero",
      pais: "España",
      moneda: "USD",
      contacto: "latam@porcelanosa-group.es"
    },
    {
      id: "PROV-04",
      documento: "20100192834",
      razonSocial: "Química Suiza / Chema Aditivos S.A.C.",
      origen: "Nacional",
      pais: "Perú",
      moneda: "PEN",
      contacto: "pedidos@chema.com.pe"
    }
  ],
  productos: [
    {
      codigo: "POR-CAL-60",
      descripcion: "Porcelanato Marmolado Calacatta 60x60 cm",
      categoria: "Porcelanato",
      color: "Blanco Veta Gris",
      lote: "L-409",
      m2PorCaja: 1.44,
      precioVentaM2: 61.67,
      precioVentaCaja: 88.80,
      stockDisponible: 120,
      stockMinimo: 30,
      esAccesorio: false
    },
    {
      codigo: "CER-MAD-20",
      descripcion: "Cerámico Maderado Roble Nórdico 20x120 cm",
      categoria: "Cerámico",
      color: "Roble Miel",
      lote: "L-215",
      m2PorCaja: 1.44,
      precioVentaM2: 65.83,
      precioVentaCaja: 94.80,
      stockDisponible: 75,
      stockMinimo: 25,
      esAccesorio: false
    },
    {
      codigo: "POR-CON-80",
      descripcion: "Porcelanato Cemento Urbano Rectificado 80x80 cm",
      categoria: "Porcelanato",
      color: "Gris Grafito",
      lote: "L-512",
      m2PorCaja: 1.92,
      precioVentaM2: 72.50,
      precioVentaCaja: 139.20,
      stockDisponible: 64,
      stockMinimo: 20,
      esAccesorio: false
    },
    {
      codigo: "CER-BLN-30",
      descripcion: "Revestimiento Pared Blanco Satinado 30x60 cm",
      categoria: "Revestimiento",
      color: "Blanco Puro",
      lote: "L-118",
      m2PorCaja: 1.80,
      precioVentaM2: 38.00,
      precioVentaCaja: 68.40,
      stockDisponible: 14,
      stockMinimo: 20,
      esAccesorio: false
    },
    {
      codigo: "CEN-MET-08",
      descripcion: "Listelo Decorativo Metálico Inox 8x60 cm (Caja x 6)",
      categoria: "Decorativo",
      color: "Acero Mate",
      lote: "L-102",
      m2PorCaja: 1.00,
      precioVentaM2: 132.00,
      precioVentaCaja: 132.00,
      stockDisponible: 18,
      stockMinimo: 15,
      esAccesorio: false
    },
    {
      codigo: "ACC-PEG-25",
      descripcion: "Pegamento Blanco Flexible Porcelanato 25 kg",
      categoria: "Accesorio",
      color: "Blanco",
      lote: "L-811",
      m2PorCaja: 5.00,
      precioVentaM2: 5.00,
      precioVentaCaja: 25.00,
      stockDisponible: 86,
      stockMinimo: 25,
      esAccesorio: true
    },
    {
      codigo: "ACC-FRA-01",
      descripcion: "Fragua Porcelana Antihongos 1 kg",
      categoria: "Accesorio",
      color: "Marfil",
      lote: "L-904",
      m2PorCaja: 1.00,
      precioVentaM2: 18.00,
      precioVentaCaja: 18.00,
      stockDisponible: 84,
      stockMinimo: 20,
      esAccesorio: true
    },
    {
      codigo: "ACC-CRU-02",
      descripcion: "Crucetas Espaciadoras Plásticas 2 mm (Bolsa x 200)",
      categoria: "Accesorio",
      color: "Blanco",
      lote: "L-301",
      m2PorCaja: 1.00,
      precioVentaM2: 15.00,
      precioVentaCaja: 15.00,
      stockDisponible: 110,
      stockMinimo: 30,
      esAccesorio: true
    }
  ],
  cotizaciones: [
    {
      numero: "COT-2026-0418",
      fecha: "2026-11-29 16:40",
      clienteId: "CLI-01",
      clienteNombre: "Constructora Los Andes S.A.C.",
      clienteDoc: "20608491231",
      vendedor: "Carlos Mendoza",
      modalidadPago: "Crédito",
      estado: "Facturada",
      disenoPersonalizado: {
        largo: 6.0,
        ancho: 7.0,
        areaNeta: 42.0,
        estilo: "Marmolado Calacatta + Listelo Inox",
        boceto: "Boceto #B-19"
      },
      items: [
        { codigo: "POR-CAL-60", descripcion: "Porcelanato Marmolado Calacatta 60x60 cm", color: "Blanco Veta Gris", lote: "L-409", areaSolicitada: 28.0, areaConDesperdicio: 30.8, cajas: 22, precioUnitario: 88.80, subtotal: 1953.60 },
        { codigo: "CER-MAD-20", descripcion: "Cerámico Maderado Roble Nórdico 20x120 cm", color: "Roble Miel", lote: "L-215", areaSolicitada: 14.0, areaConDesperdicio: 15.4, cajas: 11, precioUnitario: 94.80, subtotal: 1042.80 },
        { codigo: "CEN-MET-08", descripcion: "Listelo Decorativo Metálico Inox 8x60 cm", color: "Acero Mate", lote: "L-102", areaSolicitada: 1.8, areaConDesperdicio: 2.0, cajas: 2, precioUnitario: 132.00, subtotal: 264.00 },
        { codigo: "ACC-PEG-25", descripcion: "Pegamento Blanco Flexible Porcelanato 25 kg", color: "Blanco", lote: "L-811", areaSolicitada: 40.0, areaConDesperdicio: 44.0, cajas: 9, precioUnitario: 25.00, subtotal: 225.00 }
      ],
      total: 3485.40
    },
    {
      numero: "COT-2026-0419",
      fecha: "2026-11-29 17:15",
      clienteId: "CLI-02",
      clienteNombre: "Inmobiliaria & Acabados San Isidro S.A.",
      clienteDoc: "20547812390",
      vendedor: "Carlos Mendoza",
      modalidadPago: "Crédito",
      estado: "Vigente",
      disenoPersonalizado: {
        largo: 8.5,
        ancho: 6.0,
        areaNeta: 51.0,
        estilo: "Cemento Urbano Minimalista Loft",
        boceto: "Boceto #B-24"
      },
      items: [
        { codigo: "POR-CON-80", descripcion: "Porcelanato Cemento Urbano Rectificado 80x80 cm", color: "Gris Grafito", lote: "L-512", areaSolicitada: 51.0, areaConDesperdicio: 56.1, cajas: 30, precioUnitario: 139.20, subtotal: 4176.00 },
        { codigo: "ACC-PEG-25", descripcion: "Pegamento Blanco Flexible Porcelanato 25 kg", color: "Blanco", lote: "L-811", areaSolicitada: 51.0, areaConDesperdicio: 56.1, cajas: 12, precioUnitario: 25.00, subtotal: 300.00 }
      ],
      total: 4476.00
    },
    {
      numero: "COT-2026-0420",
      fecha: "2026-11-29 17:45",
      clienteId: "CLI-03",
      clienteNombre: "Arq. Valeria Cáceres Mendoza",
      clienteDoc: "45892104",
      vendedor: "Carlos Mendoza",
      modalidadPago: "Contado",
      estado: "Vigente",
      disenoPersonalizado: null,
      items: [
        { codigo: "POR-CAL-60", descripcion: "Porcelanato Marmolado Calacatta 60x60 cm", color: "Blanco Veta Gris", lote: "L-409", areaSolicitada: 18.0, areaConDesperdicio: 19.8, cajas: 14, precioUnitario: 88.80, subtotal: 1243.20 },
        { codigo: "ACC-FRA-01", descripcion: "Fragua Porcelana Antihongos 1 kg", color: "Marfil", lote: "L-904", areaSolicitada: 4.0, areaConDesperdicio: 4.0, cajas: 4, precioUnitario: 18.00, subtotal: 72.00 }
      ],
      total: 1315.20
    },
    {
      numero: "COT-2026-0415",
      fecha: "2026-11-28 11:20",
      clienteId: "CLI-05",
      clienteNombre: "Luis Alberto Huamán Rojas",
      clienteDoc: "71204983",
      vendedor: "Carlos Mendoza",
      modalidadPago: "Contado",
      estado: "Cancelada",
      motivoCancelacion: "Cliente posterga inicio de obra / remodelación",
      fechaCancelacion: "2026-11-28 11:35",
      disenoPersonalizado: null,
      items: [
        { codigo: "CER-MAD-20", descripcion: "Cerámico Maderado Roble Nórdico 20x120 cm", color: "Roble Miel", lote: "L-215", areaSolicitada: 22.0, areaConDesperdicio: 24.2, cajas: 17, precioUnitario: 94.80, subtotal: 1611.60 }
      ],
      total: 1611.60
    }
  ],
  cancelaciones: [
    { id: "CAN-01", cotizacionNumero: "COT-2026-0415", cliente: "Luis Alberto Huamán Rojas", fecha: "2026-11-28 11:35", motivo: "Cliente posterga inicio de obra / remodelación", monto: 1611.60, vendedor: "Carlos Mendoza" },
    { id: "CAN-02", cotizacionNumero: "COT-2026-0409", cliente: "Constructora Villa Sol S.A.C.", fecha: "2026-11-26 15:10", motivo: "Comparación de precio en proyectos > 100 m²", monto: 8420.00, vendedor: "Carlos Mendoza" },
    { id: "CAN-03", cotizacionNumero: "COT-2026-0402", cliente: "María Fernanda Salas", fecha: "2026-11-24 10:05", motivo: "Pedido de formato especial a importación", monto: 2190.00, vendedor: "Carlos Mendoza" },
    { id: "CAN-04", cotizacionNumero: "COT-2026-0398", cliente: "Jorge Luis Alvarado", fecha: "2026-11-21 16:50", motivo: "Cliente posterga inicio de obra / remodelación", monto: 1340.00, vendedor: "Carlos Mendoza" }
  ],
  ventas: [
    {
      numeroVenta: "VEN-2026-0891",
      serieBoleta: "B001",
      numeroBoleta: "004892",
      boletaCompleta: "B001-004892",
      cotizacionOrigen: "COT-2026-0418",
      pedidoNumero: "PED-2026-0891",
      fechaEmision: "2026-11-29 17:05",
      clienteId: "CLI-01",
      clienteNombre: "Constructora Los Andes S.A.C.",
      clienteDoc: "20608491231",
      modalidadPago: "Crédito",
      montoBase: 3485.40,
      montoAccesorios: 168.00,
      total: 3653.40,
      jefeVentas: "Laura Salvatierra"
    },
    {
      numeroVenta: "VEN-2026-0890",
      serieBoleta: "B001",
      numeroBoleta: "004891",
      boletaCompleta: "B001-004891",
      cotizacionOrigen: "COT-2026-0412",
      pedidoNumero: "PED-2026-0890",
      fechaEmision: "2026-11-29 12:30",
      clienteId: "CLI-04",
      clienteNombre: "Consorcio Residencial Miraflores S.R.L.",
      clienteDoc: "20610049821",
      modalidadPago: "Contado",
      montoBase: 2784.00,
      montoAccesorios: 0.00,
      total: 2784.00,
      jefeVentas: "Laura Salvatierra"
    }
  ],
  pedidos: [
    {
      numero: "PED-2026-0891",
      boletaCompleta: "B001-004892",
      cotizacionOrigen: "COT-2026-0418",
      fecha: "2026-11-29 17:05",
      clienteId: "CLI-01",
      clienteNombre: "Constructora Los Andes S.A.C.",
      modalidadPago: "Crédito",
      estadoPreparacion: "En Alistado",
      responsableAlmacen: "Jorge Quispe",
      fechaDespacho: null,
      items: [
        { codigo: "POR-CAL-60", descripcion: "Porcelanato Marmolado Calacatta 60x60 cm", color: "Blanco Veta Gris", lote: "L-409", cantidad: 22, cantidadPreparada: 22, verificadoCajas: true, verificadoColor: true, origen: "Cotización", precioUnitario: 88.80, subtotal: 1953.60 },
        { codigo: "CER-MAD-20", descripcion: "Cerámico Maderado Roble Nórdico 20x120 cm", color: "Roble Miel", lote: "L-215", cantidad: 11, cantidadPreparada: 11, verificadoCajas: true, verificadoColor: true, origen: "Cotización", precioUnitario: 94.80, subtotal: 1042.80 },
        { codigo: "CEN-MET-08", descripcion: "Listelo Decorativo Metálico Inox 8x60 cm", color: "Acero Mate", lote: "L-102", cantidad: 2, cantidadPreparada: 2, verificadoCajas: true, verificadoColor: true, origen: "Cotización", precioUnitario: 132.00, subtotal: 264.00 },
        { codigo: "ACC-PEG-25", descripcion: "Pegamento Blanco Flexible Porcelanato 25 kg", color: "Blanco", lote: "L-811", cantidad: 9, cantidadPreparada: 9, verificadoCajas: true, verificadoColor: true, origen: "Cotización", precioUnitario: 25.00, subtotal: 225.00 },
        { codigo: "ACC-FRA-01", descripcion: "Fragua Porcelana Antihongos 1 kg", color: "Marfil", lote: "L-904", cantidad: 6, cantidadPreparada: 6, verificadoCajas: true, verificadoColor: false, origen: "Anexo Alistado", precioUnitario: 18.00, subtotal: 108.00 },
        { codigo: "ACC-CRU-02", descripcion: "Crucetas Espaciadoras Plásticas 2 mm", color: "Blanco", lote: "L-301", cantidad: 4, cantidadPreparada: 4, verificadoCajas: true, verificadoColor: true, origen: "Anexo Alistado", precioUnitario: 15.00, subtotal: 60.00 }
      ]
    },
    {
      numero: "PED-2026-0890",
      boletaCompleta: "B001-004891",
      cotizacionOrigen: "COT-2026-0412",
      fecha: "2026-11-29 12:30",
      clienteId: "CLI-04",
      clienteNombre: "Consorcio Residencial Miraflores S.R.L.",
      modalidadPago: "Contado",
      estadoPreparacion: "Despachado",
      responsableAlmacen: "Jorge Quispe",
      fechaDespacho: "2026-11-29 13:10",
      items: [
        { codigo: "POR-CON-80", descripcion: "Porcelanato Cemento Urbano Rectificado 80x80 cm", color: "Gris Grafito", lote: "L-512", cantidad: 20, cantidadPreparada: 20, verificadoCajas: true, verificadoColor: true, origen: "Cotización", precioUnitario: 139.20, subtotal: 2784.00 }
      ]
    }
  ],
  deudas: [
    {
      id: "DEU-2026-0312",
      boletaCompleta: "B001-004892",
      pedidoNumero: "PED-2026-0891",
      clienteId: "CLI-01",
      clienteNombre: "Constructora Los Andes S.A.C.",
      fecha: "2026-11-29",
      vencimiento: "2026-12-29",
      importeBase: 3485.40,
      importeAccesorios: 168.00,
      importeTotal: 3653.40,
      saldo: 3653.40,
      estado: "Pendiente"
    },
    {
      id: "DEU-2026-0308",
      boletaCompleta: "B001-004850",
      pedidoNumero: "PED-2026-0850",
      clienteId: "CLI-02",
      clienteNombre: "Inmobiliaria & Acabados San Isidro S.A.",
      fecha: "2026-11-18",
      vencimiento: "2026-12-18",
      importeBase: 5120.00,
      importeAccesorios: 300.00,
      importeTotal: 5420.00,
      saldo: 5420.00,
      estado: "Pendiente"
    },
    {
      id: "DEU-2026-0301",
      boletaCompleta: "B001-004819",
      pedidoNumero: "PED-2026-0819",
      clienteId: "CLI-03",
      clienteNombre: "Arq. Valeria Cáceres Mendoza",
      fecha: "2026-11-10",
      vencimiento: "2026-12-10",
      importeBase: 1840.00,
      importeAccesorios: 0.00,
      importeTotal: 1840.00,
      saldo: 840.00,
      estado: "Parcial"
    }
  ],
  ingresos: [
    {
      numero: "ING-2026-0145",
      fecha: "2026-11-29 09:15",
      proveedorId: "PROV-01",
      proveedorNombre: "Foshan Ceramic Export Co., Ltd. (China)",
      codigoProducto: "POR-CAL-60",
      productoDescripcion: "Porcelanato Marmolado Calacatta 60x60 cm",
      lote: "L-409",
      cantidadCajas: 180,
      moneda: "USD",
      costoUnitarioOrig: 12.18,
      tipoCambio: 3.75,
      costoUnitarioPEN: 45.68,
      nuevoPrecioVentaM2: 61.67,
      nuevoPrecioVentaCaja: 88.80
    },
    {
      numero: "ING-2026-0146",
      fecha: "2026-11-29 11:00",
      proveedorId: "PROV-02",
      proveedorNombre: "Cerámica Lima S.A. - CELIMA (Perú)",
      codigoProducto: "CER-MAD-20",
      productoDescripcion: "Cerámico Maderado Roble Nórdico 20x120 cm",
      lote: "L-215",
      cantidadCajas: 90,
      moneda: "PEN",
      costoUnitarioOrig: 48.70,
      tipoCambio: 1.00,
      costoUnitarioPEN: 48.70,
      nuevoPrecioVentaM2: 65.83,
      nuevoPrecioVentaCaja: 94.80
    }
  ],
  incidencias: [
    {
      id: "INC-2026-019",
      fecha: "2026-11-27",
      pedidoNumero: "PED-2026-0840",
      boletaCompleta: "B001-004810",
      cliente: "Constructora Los Andes S.A.C.",
      tipo: "Reposición de 1 caja por rotura en descarga",
      responsable: "Jorge Quispe (Almacén Central)",
      accionCorrectiva: "Orden de Regularización #REG-019 emitida y entregada",
      estado: "Resuelta"
    },
    {
      id: "INC-2026-021",
      fecha: "2026-11-29",
      pedidoNumero: "PED-2026-0882",
      boletaCompleta: "B001-004879",
      cliente: "Inmobiliaria & Acabados San Isidro S.A.",
      tipo: "Verificación preventiva de tono L-512 solicitada en obra",
      responsable: "Jorge Quispe (Almacén Central)",
      accionCorrectiva: "Certificado de lote L-512 validado con guía de despacho",
      estado: "En Seguimiento"
    }
  ]
};
