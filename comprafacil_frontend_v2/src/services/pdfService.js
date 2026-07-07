import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

// ─── Utilidades comunes ───────────────────────────────────────────────────────

const VERDE = [0, 108, 73]       // #006c49 — color primario CompraFacil
const VERDE_CLARO = [209, 250, 229]
const GRIS = [60, 74, 66]
const GRIS_CLARO = [240, 244, 255]

function encabezado(doc, titulo, subtitulo = '') {
  const ancho = doc.internal.pageSize.getWidth()

  // Barra verde superior
  doc.setFillColor(...VERDE)
  doc.rect(0, 0, ancho, 22, 'F')

  // Logo / nombre
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.text('CompraFacil ERP', 14, 10)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text('Sistema de Ventas e Inventario · Potosí, Bolivia', 14, 17)

  // Fecha de generación (esquina derecha)
  const fecha = new Date().toLocaleString('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  doc.text(`Generado: ${fecha}`, ancho - 14, 17, { align: 'right' })

  // Título del reporte
  doc.setTextColor(...GRIS)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text(titulo, 14, 34)

  if (subtitulo) {
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100, 120, 110)
    doc.text(subtitulo, 14, 41)
  }

  return subtitulo ? 48 : 42
}

function piePagina(doc) {
  const paginas = doc.internal.getNumberOfPages()
  for (let i = 1; i <= paginas; i++) {
    doc.setPage(i)
    const ancho = doc.internal.pageSize.getWidth()
    const alto = doc.internal.pageSize.getHeight()
    doc.setDrawColor(...VERDE)
    doc.setLineWidth(0.5)
    doc.line(14, alto - 12, ancho - 14, alto - 12)
    doc.setFontSize(8)
    doc.setTextColor(150)
    doc.text('CompraFacil ERP — Documento generado automáticamente', 14, alto - 7)
    doc.text(`Página ${i} de ${paginas}`, ancho - 14, alto - 7, { align: 'right' })
  }
}

const fmt = (n) => `Bs ${parseFloat(n || 0).toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

// ─── LIBRO DIARIO ─────────────────────────────────────────────────────────────
export function generarPdfLibroDiario(data) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  let y = encabezado(doc, 'Libro Diario', `Total Débitos: ${fmt(data.total_debe)}  ·  Total Créditos: ${fmt(data.total_haber)}`)

  const asientos = data.asientos || []

  if (asientos.length === 0) {
    doc.setFontSize(11)
    doc.setTextColor(150)
    doc.text('No hay asientos registrados.', 14, y + 10)
  } else {
    autoTable(doc, {
      startY: y,
      head: [['ID', 'Fecha', 'TXN', 'Descripción', 'Cuenta Debe', 'Monto Debe', 'Cuenta Haber', 'Monto Haber', 'Método', 'Estado']],
      body: asientos.map(a => [
        a.id.slice(0, 8) + '...',
        a.fecha,
        a.venta?.txn_codigo || '—',
        a.descripcion,
        a.cuenta_debe,
        fmt(a.monto_debe),
        a.cuenta_haber,
        fmt(a.monto_haber),
        a.metodo_pago,
        a.anulado ? 'ANULADO' : 'Vigente',
      ]),
      headStyles: { fillColor: VERDE, textColor: 255, fontSize: 8, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8, textColor: GRIS },
      alternateRowStyles: { fillColor: GRIS_CLARO },
      columnStyles: {
        0: { cellWidth: 20 },
        1: { cellWidth: 22 },
        2: { cellWidth: 22 },
        3: { cellWidth: 45 },
        5: { halign: 'right' },
        7: { halign: 'right' },
        9: { fontStyle: 'bold' },
      },
      didParseCell: (data) => {
        if (data.column.index === 9 && data.cell.raw === 'ANULADO') {
          data.cell.styles.textColor = [186, 26, 26]
          data.cell.styles.fontStyle = 'bold'
        }
      },
      margin: { left: 14, right: 14 },
    })

    // Fila de totales
    const finalY = doc.lastAutoTable.finalY + 4
    doc.setFillColor(...VERDE_CLARO)
    doc.roundedRect(14, finalY, doc.internal.pageSize.getWidth() - 28, 10, 2, 2, 'F')
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(...VERDE)
    doc.text(`Total Débitos: ${fmt(data.total_debe)}`, 20, finalY + 6.5)
    doc.text(`Total Créditos: ${fmt(data.total_haber)}`, 120, finalY + 6.5)
    const cuadrado = Math.abs((data.total_debe || 0) - (data.total_haber || 0)) < 0.01
    doc.text(cuadrado ? '✓ Balance cuadrado' : '✗ Descuadrado', 220, finalY + 6.5)
  }

  piePagina(doc)
  doc.save(`LibroDiario_${new Date().toISOString().slice(0, 10)}.pdf`)
}

// ─── ANULADOS (ventas anuladas, tabla separada del Libro Diario) ──────────────
export function generarPdfAnulados(data) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  let y = encabezado(doc, 'Ventas Anuladas', `${data.cantidad || 0} ventas · Monto total anulado: ${fmt(data.total_anulado)}`)

  const ventas = data.ventas || []

  if (ventas.length === 0) {
    doc.setFontSize(11)
    doc.setTextColor(150)
    doc.text('No hay ventas anuladas registradas.', 14, y + 10)
  } else {
    autoTable(doc, {
      startY: y,
      head: [['TXN', 'Fecha Anulación', 'Motivo', 'Usuario', 'Método de Pago', 'Total', 'Productos']],
      body: ventas.map(v => [
        v.txn_codigo,
        v.anulado_at ? new Date(v.anulado_at).toLocaleString('es-BO') : '—',
        v.motivo_anulacion || '—',
        v.usuario?.nombre || '—',
        v.metodo_pago,
        fmt(v.total),
        (v.detalles || []).map(d => `${d.cantidad}x ${d.producto?.nombre || 'Producto'}`).join(', '),
      ]),
      headStyles: { fillColor: [186, 26, 26], textColor: 255, fontSize: 8, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8, textColor: GRIS },
      alternateRowStyles: { fillColor: [255, 240, 240] },
      columnStyles: {
        5: { halign: 'right', fontStyle: 'bold' },
        6: { cellWidth: 70 },
      },
      margin: { left: 14, right: 14 },
    })

    const finalY = doc.lastAutoTable.finalY + 4
    doc.setFillColor(255, 218, 214)
    doc.roundedRect(14, finalY, doc.internal.pageSize.getWidth() - 28, 10, 2, 2, 'F')
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(186, 26, 26)
    doc.text(`Total anulado: ${fmt(data.total_anulado)}  ·  ${data.cantidad || 0} ventas`, 20, finalY + 6.5)
  }

  piePagina(doc)
  doc.save(`VentasAnuladas_${new Date().toISOString().slice(0, 10)}.pdf`)
}

// ─── LIBRO MAYOR ──────────────────────────────────────────────────────────────
export function generarPdfLibroMayor(cuentas) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  let y = encabezado(doc, 'Libro Mayor', `${cuentas.length} cuentas contables · ${new Date().toLocaleDateString('es-BO')}`)

  cuentas.forEach((cuenta, idx) => {
    if (idx > 0) y += 6

    // Encabezado de cuenta
    doc.setFillColor(...VERDE)
    doc.roundedRect(14, y, doc.internal.pageSize.getWidth() - 28, 9, 1.5, 1.5, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.text(cuenta.cuenta, 18, y + 6)
    doc.text(`Tipo: ${cuenta.tipo}  ·  Saldo inicial: ${fmt(cuenta.saldo_inicial)}`, doc.internal.pageSize.getWidth() - 18, y + 6, { align: 'right' })
    y += 11

    autoTable(doc, {
      startY: y,
      head: [['Fecha', 'Referencia', 'Detalle', 'Debe', 'Haber']],
      body: cuenta.movimientos.map(m => [
        m.fecha,
        m.ref,
        m.detalle,
        m.debe > 0 ? fmt(m.debe) : '—',
        m.haber > 0 ? fmt(m.haber) : '—',
      ]),
      foot: [[
        { content: 'TOTALES DEL PERÍODO', colSpan: 3, styles: { fontStyle: 'bold', fillColor: VERDE_CLARO, textColor: GRIS } },
        { content: fmt(cuenta.total_debe), styles: { fontStyle: 'bold', halign: 'right', fillColor: VERDE_CLARO, textColor: VERDE } },
        { content: fmt(cuenta.total_haber), styles: { fontStyle: 'bold', halign: 'right', fillColor: VERDE_CLARO, textColor: VERDE } },
      ]],
      headStyles: { fillColor: [40, 80, 60], textColor: 255, fontSize: 8, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8, textColor: GRIS },
      alternateRowStyles: { fillColor: [248, 252, 250] },
      footStyles: { fontSize: 8 },
      columnStyles: {
        3: { halign: 'right' },
        4: { halign: 'right' },
      },
      margin: { left: 14, right: 14 },
    })

    // Fila de saldo final
    const finalY = doc.lastAutoTable.finalY
    doc.setFillColor(...VERDE)
    doc.rect(14, finalY, doc.internal.pageSize.getWidth() - 28, 8, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.text('Saldo Final:', 18, finalY + 5.5)
    doc.text(fmt(cuenta.saldo_final), doc.internal.pageSize.getWidth() - 18, finalY + 5.5, { align: 'right' })

    y = finalY + 10
    if (y > 240) { doc.addPage(); y = 20 }
  })

  piePagina(doc)
  doc.save(`LibroMayor_${new Date().toISOString().slice(0, 10)}.pdf`)
}

// ─── BALANCE GENERAL ──────────────────────────────────────────────────────────
export function generarPdfBalanceGeneral(data) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const ancho = doc.internal.pageSize.getWidth()
  let y = encabezado(doc, 'Balance General', `Al ${data.fecha}`)

  // Estado del balance
  const cuadrado = data.cuadrado
  doc.setFillColor(...(cuadrado ? VERDE_CLARO : [255, 218, 214]))
  doc.roundedRect(14, y, ancho - 28, 10, 2, 2, 'F')
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...(cuadrado ? VERDE : [186, 26, 26]))
  doc.text(
    cuadrado ? '✓ Balance cuadrado — Activos = Pasivos + Patrimonio' : '✗ Balance descuadrado — revisar asientos',
    ancho / 2, y + 6.5, { align: 'center' }
  )
  y += 16

  const seccion = (titulo, items, total, colorFill) => {
    doc.setFillColor(...colorFill)
    doc.roundedRect(14, y, ancho - 28, 8, 1.5, 1.5, 'F')
    doc.setTextColor(...GRIS)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text(titulo, 18, y + 5.5)
    y += 10

    autoTable(doc, {
      startY: y,
      head: [['Código', 'Cuenta', 'Monto (Bs)']],
      body: items.map(i => [i.codigo, i.nombre, fmt(i.monto)]),
      foot: [[
        { content: `TOTAL ${titulo.toUpperCase()}`, colSpan: 2, styles: { fontStyle: 'bold', fillColor: colorFill, textColor: GRIS } },
        { content: fmt(total), styles: { fontStyle: 'bold', halign: 'right', fillColor: colorFill, textColor: VERDE } },
      ]],
      headStyles: { fillColor: VERDE, textColor: 255, fontSize: 9, fontStyle: 'bold' },
      bodyStyles: { fontSize: 9, textColor: GRIS },
      alternateRowStyles: { fillColor: GRIS_CLARO },
      footStyles: { fontSize: 9 },
      columnStyles: { 2: { halign: 'right' } },
      margin: { left: 14, right: 14 },
    })
    y = doc.lastAutoTable.finalY + 8
  }

  seccion('Activos', data.activos, data.total_activos, [230, 255, 242])
  seccion('Pasivos', data.pasivos, data.total_pasivos, [255, 235, 235])
  seccion('Patrimonio', data.patrimonio, data.total_patrimonio, [232, 240, 255])

  // Ecuación final
  doc.setFillColor(...VERDE)
  doc.roundedRect(14, y, ancho - 28, 14, 2, 2, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text(`Activos: ${fmt(data.total_activos)}`, 22, y + 6)
  doc.text(`=`, ancho / 2, y + 6, { align: 'center' })
  doc.text(`Pasivo + Patrimonio: ${fmt(data.total_pasivo_patrimonio)}`, ancho - 22, y + 6, { align: 'right' })
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.text('Activos = Pasivos + Patrimonio', ancho / 2, y + 11, { align: 'center' })

  piePagina(doc)
  doc.save(`BalanceGeneral_${new Date().toISOString().slice(0, 10)}.pdf`)
}

// ─── REPORTE DE VENTAS (usado en ReportsPage → "Reporte de Ventas") ───────────
export function generarPdfReporteVentas(ventas) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const totalVentas = ventas.reduce((acc, v) => acc + parseFloat(v.total || 0), 0)
  let y = encabezado(doc, 'Reporte de Ventas', `${ventas.length} ventas · Total: ${fmt(totalVentas)}`)

  if (ventas.length === 0) {
    doc.setFontSize(11)
    doc.setTextColor(150)
    doc.text('No hay ventas registradas en el período.', 14, y + 10)
  } else {
    autoTable(doc, {
      startY: y,
      head: [['TXN', 'Fecha', 'Cajero', 'Método de Pago', 'Subtotal', 'IVA', 'Total', 'Estado']],
      body: ventas.map(v => [
        v.txn_codigo,
        v.fecha_venta ? new Date(v.fecha_venta).toLocaleString('es-BO') : '—',
        v.usuario?.nombre || '—',
        v.metodo_pago,
        fmt(v.subtotal),
        fmt(v.iva),
        fmt(v.total),
        v.estado === 'anulado' ? 'Anulada' : 'Completada',
      ]),
      headStyles: { fillColor: VERDE, textColor: 255, fontSize: 8, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8, textColor: GRIS },
      alternateRowStyles: { fillColor: GRIS_CLARO },
      columnStyles: { 4: { halign: 'right' }, 5: { halign: 'right' }, 6: { halign: 'right', fontStyle: 'bold' } },
      didParseCell: (data) => {
        if (data.column.index === 7 && data.cell.raw === 'Anulada') {
          data.cell.styles.textColor = [186, 26, 26]
          data.cell.styles.fontStyle = 'bold'
        }
      },
      margin: { left: 14, right: 14 },
    })

    const finalY = doc.lastAutoTable.finalY + 4
    doc.setFillColor(...VERDE_CLARO)
    doc.roundedRect(14, finalY, doc.internal.pageSize.getWidth() - 28, 10, 2, 2, 'F')
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(...VERDE)
    doc.text(`Total del período: ${fmt(totalVentas)}  ·  ${ventas.length} ventas`, 20, finalY + 6.5)
  }

  piePagina(doc)
  doc.save(`ReporteVentas_${new Date().toISOString().slice(0, 10)}.pdf`)
}

// ─── REPORTE DE INVENTARIO (usado en ReportsPage → "Inventario") ──────────────
export function generarPdfReporteInventario(productos) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const valorTotal = productos.reduce((acc, p) => acc + (p.stock * parseFloat(p.precio_costo || 0)), 0)
  let y = encabezado(doc, 'Reporte de Inventario', `${productos.length} productos · Valor en stock: ${fmt(valorTotal)}`)

  autoTable(doc, {
    startY: y,
    head: [['SKU', 'Producto', 'Categoría', 'Proveedor', 'Lote', 'Stock', 'Stock Mín.', 'Precio Costo', 'Valor en Stock', 'Estado']],
    body: productos.map(p => [
      p.sku,
      p.nombre,
      p.categoria?.nombre || '—',
      p.proveedor?.nombre || '—',
      p.lote || '—',
      p.stock,
      p.stock_minimo,
      fmt(p.precio_costo),
      fmt(p.stock * parseFloat(p.precio_costo || 0)),
      p.estado === 'activo' ? (p.stock <= p.stock_minimo ? 'Stock Bajo' : 'OK') : 'Baja',
    ]),
    headStyles: { fillColor: VERDE, textColor: 255, fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8, textColor: GRIS },
    alternateRowStyles: { fillColor: GRIS_CLARO },
    columnStyles: { 7: { halign: 'right' }, 8: { halign: 'right' } },
    didParseCell: (data) => {
      if (data.column.index === 9 && (data.cell.raw === 'Stock Bajo' || data.cell.raw === 'Baja')) {
        data.cell.styles.textColor = data.cell.raw === 'Baja' ? [150, 150, 150] : [186, 26, 26]
        data.cell.styles.fontStyle = 'bold'
      }
    },
    margin: { left: 14, right: 14 },
  })

  const finalY = doc.lastAutoTable.finalY + 4
  doc.setFillColor(...VERDE_CLARO)
  doc.roundedRect(14, finalY, doc.internal.pageSize.getWidth() - 28, 10, 2, 2, 'F')
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...VERDE)
  doc.text(`Valor total del inventario: ${fmt(valorTotal)}  ·  ${productos.length} productos`, 20, finalY + 6.5)

  piePagina(doc)
  doc.save(`ReporteInventario_${new Date().toISOString().slice(0, 10)}.pdf`)
}

// ─── REPORTE DE MOVIMIENTOS (usado en ReportsPage → "Movimientos") ────────────
export function generarPdfReporteMovimientos(movimientos) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  let y = encabezado(doc, 'Reporte de Movimientos de Inventario', `${movimientos.length} movimientos registrados`)

  const tipoLabel = { entrada: 'Entrada', venta: 'Venta', ajuste: 'Ajuste', devolucion: 'Devolución' }

  if (movimientos.length === 0) {
    doc.setFontSize(11)
    doc.setTextColor(150)
    doc.text('No hay movimientos registrados en el período.', 14, y + 10)
  } else {
    autoTable(doc, {
      startY: y,
      head: [['Fecha', 'Producto', 'Tipo', 'Cantidad', 'Stock Antes', 'Stock Después', 'Usuario', 'Referencia']],
      body: movimientos.map(m => [
        m.fecha ? new Date(m.fecha).toLocaleString('es-BO') : '—',
        m.producto?.nombre || '—',
        tipoLabel[m.tipo] || m.tipo,
        m.cantidad > 0 ? `+${m.cantidad}` : m.cantidad,
        m.stock_antes,
        m.stock_despues,
        m.usuario?.nombre || '—',
        m.referencia || '—',
      ]),
      headStyles: { fillColor: VERDE, textColor: 255, fontSize: 8, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8, textColor: GRIS },
      alternateRowStyles: { fillColor: GRIS_CLARO },
      columnStyles: { 3: { halign: 'right', fontStyle: 'bold' } },
      didParseCell: (data) => {
        if (data.column.index === 3) {
          const raw = String(data.cell.raw)
          data.cell.styles.textColor = raw.startsWith('-') ? [186, 26, 26] : [0, 108, 73]
        }
      },
      margin: { left: 14, right: 14 },
    })
  }

  piePagina(doc)
  doc.save(`ReporteMovimientos_${new Date().toISOString().slice(0, 10)}.pdf`)
}

// ─── REPORTE DE CONTABILIDAD (resumen combinado: Libro Diario + Balance) ──────
export function generarPdfReporteContabilidad(libroDiarioData, balanceData) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const ancho = doc.internal.pageSize.getWidth()
  let y = encabezado(doc, 'Reporte de Contabilidad', `Resumen del período · ${new Date().toLocaleDateString('es-BO')}`)

  // Resumen de Libro Diario
  doc.setFillColor(...VERDE_CLARO)
  doc.roundedRect(14, y, ancho - 28, 8, 1.5, 1.5, 'F')
  doc.setTextColor(...GRIS)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('Libro Diario (asientos vigentes)', 18, y + 5.5)
  y += 12

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text(`Total Débitos: ${fmt(libroDiarioData.total_debe)}`, 18, y)
  doc.text(`Total Créditos: ${fmt(libroDiarioData.total_haber)}`, ancho / 2, y)
  const cuadradoDiario = Math.abs((libroDiarioData.total_debe || 0) - (libroDiarioData.total_haber || 0)) < 0.01
  doc.text(cuadradoDiario ? '✓ Cuadrado' : '✗ Descuadrado', ancho - 18, y, { align: 'right' })
  doc.text(`Cantidad de asientos vigentes: ${(libroDiarioData.asientos || []).length}`, 18, y + 6)
  y += 18

  // Resumen de Balance General
  doc.setFillColor(...VERDE_CLARO)
  doc.roundedRect(14, y, ancho - 28, 8, 1.5, 1.5, 'F')
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...GRIS)
  doc.text(`Balance General (al ${balanceData.fecha})`, 18, y + 5.5)
  y += 12

  autoTable(doc, {
    startY: y,
    head: [['Sección', 'Total (Bs)']],
    body: [
      ['Total Activos', fmt(balanceData.total_activos)],
      ['Total Pasivos', fmt(balanceData.total_pasivos)],
      ['Total Patrimonio', fmt(balanceData.total_patrimonio)],
      ['Pasivo + Patrimonio', fmt(balanceData.total_pasivo_patrimonio)],
    ],
    headStyles: { fillColor: VERDE, textColor: 255, fontSize: 9, fontStyle: 'bold' },
    bodyStyles: { fontSize: 9, textColor: GRIS },
    alternateRowStyles: { fillColor: GRIS_CLARO },
    columnStyles: { 1: { halign: 'right', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 },
  })

  y = doc.lastAutoTable.finalY + 8
  doc.setFillColor(...(balanceData.cuadrado ? VERDE_CLARO : [255, 218, 214]))
  doc.roundedRect(14, y, ancho - 28, 10, 2, 2, 'F')
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...(balanceData.cuadrado ? VERDE : [186, 26, 26]))
  doc.text(
    balanceData.cuadrado ? '✓ Balance cuadrado — Activos = Pasivos + Patrimonio' : '✗ Balance descuadrado — revisar asientos',
    ancho / 2, y + 6.5, { align: 'center' }
  )

  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(120)
  doc.text('Nota: las ventas anuladas no forman parte de este reporte; ver el reporte de "Ventas Anuladas" por separado.', 14, y + 20)

  piePagina(doc)
  doc.save(`ReporteContabilidad_${new Date().toISOString().slice(0, 10)}.pdf`)
}
