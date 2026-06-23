<?php

namespace App\Services;

use App\Models\DetalleVenta;
use App\Models\LibroDiario;
use App\Models\MovInventario;
use App\Models\Producto;
use App\Models\Venta;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class VentaService
{
    /** IVA fijo del sistema (13%), igual que en el frontend (POSPage.jsx) */
    const TASA_IVA = 0.13;

    /**
     * Mapea el método de pago a la cuenta contable que se debita.
     * Mismo criterio usado en el mockData del frontend (1101 Caja / 1102 Banco).
     */
    public static function cuentaDebito(string $metodoPago): string
    {
        return match ($metodoPago) {
            'efectivo' => '1101 — Caja (Efectivo)',
            'qr' => '1102 — Banco (QR/Digital)',
            'tarjeta' => '1102 — Banco (Tarjeta)',
            default => '1101 — Caja (Efectivo)',
        };
    }

    /**
     * Genera el siguiente código visible de transacción: TXN-2041, TXN-2042...
     *
     * Se ordena por el número extraído del propio código (no por created_at),
     * porque varias ventas creadas en la misma transacción/seeder pueden
     * compartir el mismo timestamp y producir códigos duplicados.
     */
    public static function generarTxnCodigo(): string
    {
        $ultimoNumero = Venta::query()
            ->selectRaw("MAX(CAST(SUBSTRING(txn_codigo FROM 'TXN-(\\d+)') AS INTEGER)) as max_num")
            ->value('max_num');

        $siguiente = $ultimoNumero ? $ultimoNumero + 1 : 2041;

        return "TXN-{$siguiente}";
    }

    /**
     * Crea una venta completa: detalle, descuento de stock, movimiento de
     * inventario y asiento contable — todo en una sola transacción.
     *
     * @param  array  $items  [['producto_id' => uuid, 'cantidad' => int], ...]
     */
    public function crear(array $items, string $metodoPago, ?float $montoRecibido, string $usuarioId): Venta
    {
        return DB::transaction(function () use ($items, $metodoPago, $montoRecibido, $usuarioId) {

            // 1) Bloquear y validar productos (lockForUpdate evita condiciones de carrera)
            $productos = Producto::whereIn('id', collect($items)->pluck('producto_id'))
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $subtotal = 0;
            $lineas = [];

            foreach ($items as $item) {
                $producto = $productos->get($item['producto_id']);

                if (! $producto) {
                    throw ValidationException::withMessages(['items' => "Producto no encontrado: {$item['producto_id']}"]);
                }

                if ($producto->estado !== 'activo') {
                    throw ValidationException::withMessages(['items' => "El producto '{$producto->nombre}' está dado de baja y no puede venderse."]);
                }

                if ($producto->stock < $item['cantidad']) {
                    throw ValidationException::withMessages(['items' => "Stock insuficiente para '{$producto->nombre}'. Disponible: {$producto->stock}."]);
                }

                $subtotalLinea = $producto->precio_venta * $item['cantidad'];
                $subtotal += $subtotalLinea;

                $lineas[] = [
                    'producto' => $producto,
                    'cantidad' => $item['cantidad'],
                    'precio_unitario' => $producto->precio_venta,
                    'subtotal_detalle' => $subtotalLinea,
                ];
            }

            $iva = round($subtotal * self::TASA_IVA, 2);
            $total = round($subtotal + $iva, 2);
            $cambio = $metodoPago === 'efectivo' && $montoRecibido ? round($montoRecibido - $total, 2) : null;

            // 2) Crear la venta (cabecera)
            $venta = Venta::create([
                'usuario_id' => $usuarioId,
                'fecha_venta' => now(),
                'subtotal' => $subtotal,
                'iva' => $iva,
                'total' => $total,
                'metodo_pago' => $metodoPago,
                'estado' => 'completado',
                'txn_codigo' => self::generarTxnCodigo(),
                'monto_recibido' => $montoRecibido,
                'cambio' => $cambio,
            ]);

            // 3) Crear detalle, descontar stock y registrar movimiento de inventario
            foreach ($lineas as $linea) {
                /** @var Producto $producto */
                $producto = $linea['producto'];
                $stockAntes = $producto->stock;
                $stockDespues = $stockAntes - $linea['cantidad'];

                DetalleVenta::create([
                    'venta_id' => $venta->id,
                    'producto_id' => $producto->id,
                    'cantidad' => $linea['cantidad'],
                    'precio_unitario' => $linea['precio_unitario'],
                    'subtotal_detalle' => $linea['subtotal_detalle'],
                ]);

                $producto->update(['stock' => $stockDespues]);

                MovInventario::create([
                    'producto_id' => $producto->id,
                    'usuario_id' => $usuarioId,
                    'tipo' => 'venta',
                    'cantidad' => -$linea['cantidad'],
                    'stock_antes' => $stockAntes,
                    'stock_despues' => $stockDespues,
                    'referencia' => $venta->txn_codigo,
                    'nota' => "Venta {$venta->txn_codigo}",
                    'fecha' => now(),
                ]);
            }

            // 4) Asiento contable — Debe: Caja/Banco | Haber: Ingresos + IVA
            LibroDiario::create([
                'venta_id' => $venta->id,
                'descripcion' => "Venta al contado — {$venta->txn_codigo}",
                'cuenta_debe' => self::cuentaDebito($metodoPago),
                'monto_debe' => $total,
                'cuenta_haber' => '4001 — Ingresos por Ventas / 2201 — IVA por Pagar',
                'monto_haber' => $total,
                'metodo_pago' => $metodoPago,
                'anulado' => false,
                'fecha' => now()->toDateString(),
            ]);

            return $venta->load(['detalles.producto', 'usuario', 'asientoContable']);
        });
    }

    /**
     * Anula una venta: repone stock, registra devolución de inventario
     * y crea el asiento contable reverso.
     */
    public function anular(Venta $venta, string $motivo, ?string $detalleMotivo, string $usuarioId): Venta
    {
        return DB::transaction(function () use ($venta, $motivo, $detalleMotivo, $usuarioId) {

            if ($venta->estado === 'anulado') {
                throw ValidationException::withMessages(['venta' => 'Esta venta ya fue anulada previamente.']);
            }

            // 1) Reponer stock y registrar movimiento de devolución por cada línea
            foreach ($venta->detalles as $detalle) {
                $producto = Producto::lockForUpdate()->find($detalle->producto_id);

                if ($producto) {
                    $stockAntes = $producto->stock;
                    $stockDespues = $stockAntes + $detalle->cantidad;

                    $producto->update(['stock' => $stockDespues]);

                    MovInventario::create([
                        'producto_id' => $producto->id,
                        'usuario_id' => $usuarioId,
                        'tipo' => 'devolucion',
                        'cantidad' => $detalle->cantidad,
                        'stock_antes' => $stockAntes,
                        'stock_despues' => $stockDespues,
                        'referencia' => $venta->txn_codigo,
                        'nota' => "Anulación venta {$venta->txn_codigo} — " . self::motivoLabel($motivo),
                        'fecha' => now(),
                    ]);
                }
            }

            // 2) Marcar la venta como anulada
            $motivoTexto = self::motivoLabel($motivo) . ($detalleMotivo ? " — {$detalleMotivo}" : '');
            $venta->update([
                'estado' => 'anulado',
                'motivo_anulacion' => $motivoTexto,
                'anulado_at' => now(),
            ]);

            // 3) Asiento contable reverso (invierte Debe y Haber del asiento original)
            LibroDiario::create([
                'venta_id' => $venta->id,
                'descripcion' => "ANULACIÓN — Devolución {$venta->txn_codigo}",
                'cuenta_debe' => '4001 — Ingresos por Ventas / 2201 — IVA por Pagar',
                'monto_debe' => $venta->total,
                'cuenta_haber' => self::cuentaDebito($venta->metodo_pago),
                'monto_haber' => $venta->total,
                'metodo_pago' => $venta->metodo_pago,
                'anulado' => true,
                'fecha' => now()->toDateString(),
            ]);

            return $venta->load(['detalles.producto', 'usuario', 'asientoContable']);
        });
    }

    private static function motivoLabel(string $motivo): string
    {
        return match ($motivo) {
            'devolucion_producto' => 'Devolución de producto',
            'error_cobro' => 'Error en cobro',
            'producto_defectuoso' => 'Producto defectuoso',
            'cambio_producto' => 'Cambio de producto',
            default => 'Otro motivo',
        };
    }
}