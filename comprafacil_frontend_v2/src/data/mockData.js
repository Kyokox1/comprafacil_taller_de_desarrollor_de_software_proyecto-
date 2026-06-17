// ─── AUTH ────────────────────────────────────────────────────────────────────
export const mockUser = {
  id: 'u-001',
  name: 'María García',
  email: 'maria.garcia@comprafacil.bo',
  role: 'admin',
  avatar: null,
}

// ─── DASHBOARD KPIs ──────────────────────────────────────────────────────────
export const dashboardKPIs = {
  todaySales: 4285.50,
  monthlySales: 124940.00,
  lowStockAlerts: 18,
  topProduct: 'Leche Entera Fresca',
  salesGrowth: 12.4,
  transactionsToday: 347,
}

export const salesChartData = [
  { day: 'Lun', sales: 3200 },
  { day: 'Mar', sales: 4100 },
  { day: 'Mié', sales: 3800 },
  { day: 'Jue', sales: 4900 },
  { day: 'Vie', sales: 5200 },
  { day: 'Sáb', sales: 6100 },
  { day: 'Dom', sales: 4285 },
]

export const categoryData = [
  { name: 'Lácteos', value: 28 },
  { name: 'Bebidas', value: 22 },
  { name: 'Panadería', value: 18 },
  { name: 'Verduras', value: 15 },
  { name: 'Carnes', value: 17 },
]

export const recentTransactions = [
  { id: 'TXN-2041', customer: 'Cliente General', amount: 85.50, items: 7, time: '14:32', status: 'completado' },
  { id: 'TXN-2040', customer: 'Ana Quispe', amount: 234.00, items: 15, time: '14:18', status: 'completado' },
  { id: 'TXN-2039', customer: 'Carlos Mamani', amount: 47.80, items: 4, time: '14:05', status: 'completado' },
  { id: 'TXN-2038', customer: 'Cliente General', amount: 156.30, items: 11, time: '13:52', status: 'anulado' },
  { id: 'TXN-2037', customer: 'Rosa Flores', amount: 92.00, items: 6, time: '13:40', status: 'completado' },
]

// ─── PRODUCTS ────────────────────────────────────────────────────────────────
export const products = [
  { id: 'P-001', sku: 'LAC-001', name: 'Leche Entera PIL 1L', category: 'Lácteos', price: 7.50, cost: 5.20, stock: 145, minStock: 30, status: 'activo', barcode: '7791234560001' },
  { id: 'P-002', sku: 'PAN-012', name: 'Pan Integral Artesanal', category: 'Panadería', price: 12.00, cost: 7.80, stock: 8, minStock: 15, status: 'activo', barcode: '7791234560002' },
  { id: 'P-003', sku: 'BEB-023', name: 'Agua Mineral 500ml', category: 'Bebidas', price: 3.50, cost: 1.80, stock: 320, minStock: 50, status: 'activo', barcode: '7791234560003' },
  { id: 'P-004', sku: 'VEG-007', name: 'Tomates Roma (kg)', category: 'Verduras', price: 8.00, cost: 4.50, stock: 0, minStock: 20, status: 'agotado', barcode: '7791234560004' },
  { id: 'P-005', sku: 'LAC-002', name: 'Yogur Natural 200g', category: 'Lácteos', price: 5.50, cost: 3.40, stock: 67, minStock: 25, status: 'activo', barcode: '7791234560005' },
  { id: 'P-006', sku: 'CAR-001', name: 'Pollo Entero (kg)', category: 'Carnes', price: 22.00, cost: 15.00, stock: 12, minStock: 20, status: 'activo', barcode: '7791234560006' },
  { id: 'P-007', sku: 'BEB-031', name: 'Refresco Cola 2L', category: 'Bebidas', price: 9.00, cost: 5.50, stock: 88, minStock: 30, status: 'activo', barcode: '7791234560007' },
  { id: 'P-008', sku: 'LIM-001', name: 'Detergente Líquido 1L', category: 'Limpieza', price: 14.50, cost: 9.00, stock: 3, minStock: 15, status: 'activo', barcode: '7791234560008' },
]

export const categories = ['Todos', 'Lácteos', 'Panadería', 'Bebidas', 'Verduras', 'Carnes', 'Limpieza']

// ─── INVENTORY ───────────────────────────────────────────────────────────────
export const inventoryMovements = [
  { id: 'INV-501', product: 'Leche Entera PIL 1L', type: 'entrada', qty: 100, before: 45, after: 145, user: 'M. García', date: '2026-05-12 08:15', note: 'Recepción proveedor PIL' },
  { id: 'INV-500', product: 'Pan Integral Artesanal', type: 'venta', qty: 12, before: 20, after: 8, user: 'Sistema POS', date: '2026-05-12 07:50', note: 'Venta TXN-2035' },
  { id: 'INV-499', product: 'Agua Mineral 500ml', type: 'entrada', qty: 200, before: 120, after: 320, user: 'J. Mamani', date: '2026-05-11 16:30', note: 'Recepción proveedor' },
  { id: 'INV-498', product: 'Tomates Roma (kg)', type: 'ajuste', qty: -5, before: 5, after: 0, user: 'M. García', date: '2026-05-11 14:00', note: 'Merma por vencimiento' },
  { id: 'INV-497', product: 'Pollo Entero (kg)', type: 'venta', qty: 8, before: 20, after: 12, user: 'Sistema POS', date: '2026-05-11 13:20', note: 'Venta TXN-2030' },
  { id: 'INV-496', product: 'Detergente Líquido 1L', type: 'venta', qty: 4, before: 7, after: 3, user: 'Sistema POS', date: '2026-05-11 11:45', note: 'Venta TXN-2028' },
]

// ─── REPLENISHMENT ALERTS ────────────────────────────────────────────────────
export const replenishmentAlerts = [
  { id: 'P-002', name: 'Pan Integral Artesanal', sku: 'PAN-012', category: 'Panadería', stock: 8, minStock: 15, reorderQty: 50, supplier: 'Panadería El Buen Gusto', urgency: 'critico' },
  { id: 'P-006', name: 'Pollo Entero (kg)', sku: 'CAR-001', category: 'Carnes', stock: 12, minStock: 20, reorderQty: 40, supplier: 'Frigorífico Boliviano', urgency: 'alto' },
  { id: 'P-008', name: 'Detergente Líquido 1L', sku: 'LIM-001', category: 'Limpieza', stock: 3, minStock: 15, reorderQty: 30, supplier: 'Distribuidora Nacional', urgency: 'critico' },
  { id: 'P-009', name: 'Arroz Doña Pepa 1kg', sku: 'GRA-004', category: 'Granos', stock: 22, minStock: 40, reorderQty: 100, supplier: 'Agroindust. Bolivia', urgency: 'medio' },
  { id: 'P-010', name: 'Aceite Fino 1L', sku: 'ACE-002', category: 'Aceites', stock: 15, minStock: 25, reorderQty: 60, supplier: 'Fino SA', urgency: 'medio' },
]

// ─── USERS ───────────────────────────────────────────────────────────────────
export const users = [
  { id: 'U-001', name: 'María García', email: 'maria.garcia@comprafacil.bo', role: 'admin', status: 'activo', lastLogin: '2026-05-12 14:30', branch: 'Central' },
  { id: 'U-002', name: 'Juan Mamani', email: 'juan.mamani@comprafacil.bo', role: 'cajero', status: 'activo', lastLogin: '2026-05-12 08:00', branch: 'Central' },
  { id: 'U-003', name: 'Rosa Flores', email: 'rosa.flores@comprafacil.bo', role: 'inventario', status: 'activo', lastLogin: '2026-05-11 17:45', branch: 'Norte' },
  { id: 'U-004', name: 'Carlos Quispe', email: 'carlos.quispe@comprafacil.bo', role: 'cajero', status: 'inactivo', lastLogin: '2026-04-28 12:15', branch: 'Central' },
  { id: 'U-005', name: 'Ana Condori', email: 'ana.condori@comprafacil.bo', role: 'supervisor', status: 'activo', lastLogin: '2026-05-12 09:20', branch: 'Sur' },
]

export const roles = [
  { id: 'admin', label: 'Administrador', color: 'bg-purple-100 text-purple-800' },
  { id: 'supervisor', label: 'Supervisor', color: 'bg-blue-100 text-blue-800' },
  { id: 'cajero', label: 'Cajero', color: 'bg-green-100 text-green-800' },
  { id: 'inventario', label: 'Inventario', color: 'bg-amber-100 text-amber-800' },
]

// ─── REPORTS ─────────────────────────────────────────────────────────────────
export const reportKPIs = {
  monthRevenue: 128450.00,
  totalTransactions: 8422,
  avgTicket: 15.25,
  stockRotation: 4.8,
  returnRate: 1104,
}

export const monthlyRevenueData = [
  { month: 'Ene', revenue: 98000, cost: 62000 },
  { month: 'Feb', revenue: 105000, cost: 67000 },
  { month: 'Mar', revenue: 112000, cost: 71000 },
  { month: 'Abr', revenue: 118500, cost: 74000 },
  { month: 'May', revenue: 128450, cost: 80000 },
]

export const topProducts = [
  { name: 'Leche Entera PIL 1L', units: 1820, revenue: 13650 },
  { name: 'Agua Mineral 500ml', units: 2100, revenue: 7350 },
  { name: 'Pan Integral Artesanal', units: 940, revenue: 11280 },
  { name: 'Refresco Cola 2L', units: 760, revenue: 6840 },
  { name: 'Yogur Natural 200g', units: 1240, revenue: 6820 },
]

// ─── AUDIT LOGS ──────────────────────────────────────────────────────────────
export const auditLogs = [
  { id: 'LOG-901', user: 'María García', action: 'LOGIN', module: 'Auth', detail: 'Inicio de sesión exitoso', ip: '192.168.1.10', timestamp: '2026-05-12 14:30:22', level: 'info' },
  { id: 'LOG-900', user: 'Juan Mamani', action: 'SALE_COMPLETE', module: 'POS', detail: 'Venta TXN-2041 por Bs 85.50', ip: '192.168.1.12', timestamp: '2026-05-12 14:32:05', level: 'info' },
  { id: 'LOG-899', user: 'María García', action: 'PRODUCT_EDIT', module: 'Productos', detail: 'Precio actualizado: Leche PIL 1L (Bs 7.00 → Bs 7.50)', ip: '192.168.1.10', timestamp: '2026-05-12 13:15:44', level: 'warning' },
  { id: 'LOG-898', user: 'Rosa Flores', action: 'STOCK_ADJUST', module: 'Inventario', detail: 'Ajuste merma: Tomates Roma -5kg', ip: '192.168.1.15', timestamp: '2026-05-11 14:02:30', level: 'warning' },
  { id: 'LOG-897', user: 'Carlos Quispe', action: 'SALE_VOID', module: 'POS', detail: 'Venta TXN-2038 anulada por M. García', ip: '192.168.1.12', timestamp: '2026-05-11 13:52:10', level: 'error' },
  { id: 'LOG-896', user: 'Sistema', action: 'LOW_STOCK_ALERT', module: 'Inventario', detail: '5 productos bajo stock mínimo', ip: 'sistema', timestamp: '2026-05-11 08:00:00', level: 'warning' },
]

// ─── POS ─────────────────────────────────────────────────────────────────────
export const posProducts = [
  { id: 'P-001', name: 'Leche Entera PIL 1L', price: 7.50, category: 'Lácteos', barcode: '7791234560001', emoji: '🥛' },
  { id: 'P-003', name: 'Agua Mineral 500ml', price: 3.50, category: 'Bebidas', barcode: '7791234560003', emoji: '💧' },
  { id: 'P-002', name: 'Pan Integral', price: 12.00, category: 'Panadería', barcode: '7791234560002', emoji: '🍞' },
  { id: 'P-007', name: 'Refresco Cola 2L', price: 9.00, category: 'Bebidas', barcode: '7791234560007', emoji: '🥤' },
  { id: 'P-005', name: 'Yogur Natural 200g', price: 5.50, category: 'Lácteos', barcode: '7791234560005', emoji: '🍶' },
  { id: 'P-006', name: 'Pollo Entero (kg)', price: 22.00, category: 'Carnes', barcode: '7791234560006', emoji: '🍗' },
  { id: 'P-004', name: 'Tomates Roma (kg)', price: 8.00, category: 'Verduras', barcode: '7791234560004', emoji: '🍅' },
  { id: 'P-008', name: 'Detergente 1L', price: 14.50, category: 'Limpieza', barcode: '7791234560008', emoji: '🧴' },
]

// ─── CONTABILIDAD ─────────────────────────────────────────────────────────────
export const libroDiario = [
  {
    id: 'LD-001', fecha: '2026-05-12', txnId: 'TXN-2041',
    descripcion: 'Venta al contado — Cliente General',
    debe: [{ cuenta: '1101 — Caja (Efectivo)', monto: 85.50 }],
    haber: [
      { cuenta: '4001 — Ingresos por Ventas', monto: 73.89 },
      { cuenta: '2201 — IVA por Pagar (13%)', monto: 11.61 },
    ],
    metodoPago: 'efectivo', total: 85.50,
  },
  {
    id: 'LD-002', fecha: '2026-05-12', txnId: 'TXN-2040',
    descripcion: 'Venta al contado — Ana Quispe',
    debe: [{ cuenta: '1102 — Banco (QR/Digital)', monto: 234.00 }],
    haber: [
      { cuenta: '4001 — Ingresos por Ventas', monto: 207.08 },
      { cuenta: '2201 — IVA por Pagar (13%)', monto: 26.92 },
    ],
    metodoPago: 'qr', total: 234.00,
  },
  {
    id: 'LD-003', fecha: '2026-05-12', txnId: 'TXN-2039',
    descripcion: 'Venta al contado — Carlos Mamani',
    debe: [{ cuenta: '1101 — Caja (Efectivo)', monto: 47.80 }],
    haber: [
      { cuenta: '4001 — Ingresos por Ventas', monto: 42.30 },
      { cuenta: '2201 — IVA por Pagar (13%)', monto: 5.50 },
    ],
    metodoPago: 'efectivo', total: 47.80,
  },
  {
    id: 'LD-004', fecha: '2026-05-11', txnId: 'TXN-2038',
    descripcion: 'ANULACIÓN — Devolución Cliente General',
    debe: [
      { cuenta: '4001 — Ingresos por Ventas', monto: 138.32 },
      { cuenta: '2201 — IVA por Pagar (13%)', monto: 17.98 },
    ],
    haber: [{ cuenta: '1101 — Caja (Efectivo)', monto: 156.30 }],
    metodoPago: 'efectivo', total: -156.30, anulado: true,
  },
  {
    id: 'LD-005', fecha: '2026-05-11', txnId: 'TXN-2037',
    descripcion: 'Venta al contado — Rosa Flores',
    debe: [{ cuenta: '1102 — Banco (QR/Digital)', monto: 92.00 }],
    haber: [
      { cuenta: '4001 — Ingresos por Ventas', monto: 81.42 },
      { cuenta: '2201 — IVA por Pagar (13%)', monto: 10.58 },
    ],
    metodoPago: 'qr', total: 92.00,
  },
]

export const libroMayor = [
  {
    cuenta: '1101 — Caja (Efectivo)', tipo: 'Activo',
    movimientos: [
      { fecha: '2026-05-12', ref: 'TXN-2041', detalle: 'Venta efectivo', debe: 85.50, haber: 0 },
      { fecha: '2026-05-12', ref: 'TXN-2039', detalle: 'Venta efectivo', debe: 47.80, haber: 0 },
      { fecha: '2026-05-11', ref: 'TXN-2038', detalle: 'Anulación/Devolución', debe: 0, haber: 156.30 },
    ],
    saldoInicial: 1200.00,
  },
  {
    cuenta: '1102 — Banco (QR/Digital)', tipo: 'Activo',
    movimientos: [
      { fecha: '2026-05-12', ref: 'TXN-2040', detalle: 'Venta QR — Ana Quispe', debe: 234.00, haber: 0 },
      { fecha: '2026-05-11', ref: 'TXN-2037', detalle: 'Venta QR — Rosa Flores', debe: 92.00, haber: 0 },
    ],
    saldoInicial: 8500.00,
  },
  {
    cuenta: '4001 — Ingresos por Ventas', tipo: 'Ingreso',
    movimientos: [
      { fecha: '2026-05-12', ref: 'TXN-2041', detalle: 'Venta efectivo', debe: 0, haber: 73.89 },
      { fecha: '2026-05-12', ref: 'TXN-2040', detalle: 'Venta QR', debe: 0, haber: 207.08 },
      { fecha: '2026-05-12', ref: 'TXN-2039', detalle: 'Venta efectivo', debe: 0, haber: 42.30 },
      { fecha: '2026-05-11', ref: 'TXN-2038', detalle: 'Anulación — reverso', debe: 138.32, haber: 0 },
      { fecha: '2026-05-11', ref: 'TXN-2037', detalle: 'Venta QR', debe: 0, haber: 81.42 },
    ],
    saldoInicial: 0,
  },
  {
    cuenta: '2201 — IVA por Pagar (13%)', tipo: 'Pasivo',
    movimientos: [
      { fecha: '2026-05-12', ref: 'TXN-2041', detalle: 'IVA venta', debe: 0, haber: 11.61 },
      { fecha: '2026-05-12', ref: 'TXN-2040', detalle: 'IVA venta', debe: 0, haber: 26.92 },
      { fecha: '2026-05-12', ref: 'TXN-2039', detalle: 'IVA venta', debe: 0, haber: 5.50 },
      { fecha: '2026-05-11', ref: 'TXN-2038', detalle: 'Anulación — reverso', debe: 17.98, haber: 0 },
      { fecha: '2026-05-11', ref: 'TXN-2037', detalle: 'IVA venta', debe: 0, haber: 10.58 },
    ],
    saldoInicial: 0,
  },
]

export const balanceGeneral = {
  fecha: '2026-05-12',
  activos: [
    { nombre: 'Caja (Efectivo)', codigo: '1101', monto: 1177.00 },
    { nombre: 'Banco (QR/Digital)', codigo: '1102', monto: 8826.00 },
    { nombre: 'Inventario en Stock', codigo: '1201', monto: 42380.00 },
    { nombre: 'Cuentas por Cobrar', codigo: '1301', monto: 3200.00 },
  ],
  pasivos: [
    { nombre: 'IVA por Pagar', codigo: '2201', monto: 54.61 },
    { nombre: 'Cuentas por Pagar (Proveedores)', codigo: '2101', monto: 12400.00 },
    { nombre: 'Préstamo Bancario', codigo: '2301', monto: 15000.00 },
  ],
  patrimonio: [
    { nombre: 'Capital Social', codigo: '3001', monto: 20000.00 },
    { nombre: 'Utilidad del Período', codigo: '3101', monto: 8128.39 },
  ],
}
