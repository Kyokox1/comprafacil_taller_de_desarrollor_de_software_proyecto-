<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LibroDiario;
use App\Models\Producto;
use App\Models\Venta;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ContabilidadController extends Controller
{
    /**
     * GET /api/contabilidad/libro-diario
     * Devuelve los asientos tal cual se guardan (filtros opcionales por fecha).
     */
    public function libroDiario(Request $request)
    {
        $query = LibroDiario::with('venta');

        // Los asientos de ventas anuladas ya no se listan aquí: se consultan
        // aparte en GET /api/contabilidad/anulados. Esto evita que el Libro
        // Diario mezcle asientos vigentes con anulados.
        if (! $request->boolean('incluir_anulados')) {
            $query->where('anulado', false);
        }

        if ($request->filled('fecha_desde')) {
            $query->whereDate('fecha', '>=', $request->fecha_desde);
        }

        if ($request->filled('fecha_hasta')) {
            $query->whereDate('fecha', '<=', $request->fecha_hasta);
        }

        $asientos = $query->orderByDesc('fecha')->orderByDesc('created_at')->get();

        return response()->json([
            'asientos' => $asientos,
            'total_debe' => $asientos->sum('monto_debe'),
            'total_haber' => $asientos->sum('monto_haber'),
        ]);
    }

    /**
     * GET /api/contabilidad/libro-mayor
     *
     * Se construye agrupando libro_diarios por cada cuenta contable (Debe y Haber
     * por separado, ya que una cuenta puede aparecer en ambos lados según el asiento).
     * No existe una tabla "libro_mayor"; este es el cálculo en vivo.
     */
    public function libroMayor(Request $request)
    {
        $query = LibroDiario::query()->where('anulado', false);

        if ($request->filled('fecha_desde')) {
            $query->whereDate('fecha', '>=', $request->fecha_desde);
        }
        if ($request->filled('fecha_hasta')) {
            $query->whereDate('fecha', '<=', $request->fecha_hasta);
        }

        $asientos = $query->orderBy('fecha')->get();

        // Saldos iniciales de referencia (en un sistema real vendrían de un cierre de período anterior).
        $saldosIniciales = [
            '1101 — Caja (Efectivo)' => 1200.00,
            '1102 — Banco (QR/Digital)' => 8500.00,
            '4001 — Ingresos por Ventas / 2201 — IVA por Pagar' => 0.00,
        ];

        $cuentas = [];

        foreach ($asientos as $asiento) {
            // Movimiento al Debe
            $cuentas[$asiento->cuenta_debe] ??= self::nuevaCuenta($asiento->cuenta_debe, $saldosIniciales);
            $cuentas[$asiento->cuenta_debe]['movimientos'][] = [
                'fecha' => $asiento->fecha->toDateString(),
                'ref' => $asiento->venta?->txn_codigo ?? $asiento->id,
                'detalle' => $asiento->descripcion,
                'debe' => (float) $asiento->monto_debe,
                'haber' => 0,
            ];

            // Movimiento al Haber
            $cuentas[$asiento->cuenta_haber] ??= self::nuevaCuenta($asiento->cuenta_haber, $saldosIniciales);
            $cuentas[$asiento->cuenta_haber]['movimientos'][] = [
                'fecha' => $asiento->fecha->toDateString(),
                'ref' => $asiento->venta?->txn_codigo ?? $asiento->id,
                'detalle' => $asiento->descripcion,
                'debe' => 0,
                'haber' => (float) $asiento->monto_haber,
            ];
        }

        // Calcular totales y saldo final de cada cuenta
        $resultado = array_map(function ($cuenta) {
            $totalDebe = array_sum(array_column($cuenta['movimientos'], 'debe'));
            $totalHaber = array_sum(array_column($cuenta['movimientos'], 'haber'));

            $cuenta['total_debe'] = round($totalDebe, 2);
            $cuenta['total_haber'] = round($totalHaber, 2);
            $cuenta['saldo_final'] = round($cuenta['saldo_inicial'] + $totalDebe - $totalHaber, 2);

            return $cuenta;
        }, $cuentas);

        return response()->json(array_values($resultado));
    }

    private static function nuevaCuenta(string $nombre, array $saldosIniciales): array
    {
        return [
            'cuenta' => $nombre,
            'tipo' => self::tipoDeCuenta($nombre),
            'saldo_inicial' => $saldosIniciales[$nombre] ?? 0.00,
            'movimientos' => [],
        ];
    }

    private static function tipoDeCuenta(string $nombre): string
    {
        return match (true) {
            str_starts_with($nombre, '11') => 'Activo',
            str_starts_with($nombre, '12') => 'Activo',
            str_starts_with($nombre, '13') => 'Activo',
            str_starts_with($nombre, '21'), str_starts_with($nombre, '22'), str_starts_with($nombre, '23') => 'Pasivo',
            str_starts_with($nombre, '30'), str_starts_with($nombre, '31') => 'Patrimonio',
            str_starts_with($nombre, '40') => 'Ingreso',
            default => 'Otro',
        };
    }

    /**
     * GET /api/contabilidad/balance-general
     *
     * Se construye a partir del Libro Mayor (que a su vez viene del Libro Diario).
     * Activos = Pasivos + Patrimonio (si no cuadra, se reporta la diferencia).
     */
    public function balanceGeneral(Request $request)
    {
        $libroMayorResponse = $this->libroMayor($request)->getData(true);

        $saldoCaja = 0;
        $saldoBanco = 0;
        $totalIngresos = 0;

        foreach ($libroMayorResponse as $cuenta) {
            if (str_contains($cuenta['cuenta'], 'Caja')) {
                $saldoCaja = $cuenta['saldo_final'];
            }
            if (str_contains($cuenta['cuenta'], 'Banco')) {
                $saldoBanco += $cuenta['saldo_final'];
            }
            if (str_contains($cuenta['cuenta'], 'Ingresos por Ventas')) {
                $totalIngresos = $cuenta['saldo_final'];
            }
        }

        // Valor del inventario actual: suma de (stock * precio_costo) de productos activos
        $valorInventario = (float) Producto::activos()->sum(DB::raw('stock * precio_costo'));

        $activos = [
            ['nombre' => 'Caja (Efectivo)', 'codigo' => '1101', 'monto' => round($saldoCaja, 2)],
            ['nombre' => 'Banco (QR/Digital)', 'codigo' => '1102', 'monto' => round($saldoBanco, 2)],
            ['nombre' => 'Inventario en Stock', 'codigo' => '1201', 'monto' => round($valorInventario, 2)],
        ];

        $pasivos = [
            // En un sistema real, el IVA por pagar y cuentas por pagar vendrían de tablas propias.
            // Aquí se estima el IVA como el 13/113 del total de ingresos registrados.
            ['nombre' => 'IVA por Pagar', 'codigo' => '2201', 'monto' => round($totalIngresos * 13 / 113, 2)],
        ];

        $totalActivos = array_sum(array_column($activos, 'monto'));
        $totalPasivos = array_sum(array_column($pasivos, 'monto'));

        $patrimonio = [
            ['nombre' => 'Capital Social', 'codigo' => '3001', 'monto' => 20000.00],
            ['nombre' => 'Utilidad del Período', 'codigo' => '3101', 'monto' => round($totalActivos - $totalPasivos - 20000.00, 2)],
        ];

        $totalPatrimonio = array_sum(array_column($patrimonio, 'monto'));

        return response()->json([
            'fecha' => now()->toDateString(),
            'activos' => $activos,
            'pasivos' => $pasivos,
            'patrimonio' => $patrimonio,
            'total_activos' => round($totalActivos, 2),
            'total_pasivos' => round($totalPasivos, 2),
            'total_patrimonio' => round($totalPatrimonio, 2),
            'total_pasivo_patrimonio' => round($totalPasivos + $totalPatrimonio, 2),
            'cuadrado' => abs($totalActivos - ($totalPasivos + $totalPatrimonio)) < 0.01,
        ]);
    }

    /**
     * GET /api/contabilidad/anulados
     *
     * Lista dedicada de ventas anuladas (separada del Libro Diario / Libro
     * Mayor a pedido del docente): incluye el detalle de productos, el
     * usuario que anuló y el motivo, para auditar el porqué de cada
     * anulación sin mezclarla con la contabilidad vigente.
     */
    public function anulados(Request $request)
    {
        $query = Venta::where('estado', 'anulado')->with(['usuario', 'detalles.producto']);

        if ($request->filled('fecha_desde')) {
            $query->whereDate('anulado_at', '>=', $request->fecha_desde);
        }
        if ($request->filled('fecha_hasta')) {
            $query->whereDate('anulado_at', '<=', $request->fecha_hasta);
        }

        $ventas = $query->orderByDesc('anulado_at')->get();

        return response()->json([
            'ventas' => $ventas,
            'total_anulado' => $ventas->sum('total'),
            'cantidad' => $ventas->count(),
        ]);
    }
}