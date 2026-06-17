<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Producto;
use App\Models\Venta;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * GET /api/dashboard/kpis
     */
    public function kpis()
    {
        $ventasHoy = Venta::where('estado', 'completado')->whereDate('fecha_venta', today());
        $ventasMes = Venta::where('estado', 'completado')->whereMonth('fecha_venta', now()->month)->whereYear('fecha_venta', now()->year);

        $ayer = Venta::where('estado', 'completado')->whereDate('fecha_venta', today()->subDay())->sum('total');
        $hoy = $ventasHoy->clone()->sum('total');

        $crecimiento = $ayer > 0 ? round((($hoy - $ayer) / $ayer) * 100, 1) : 0;

        return response()->json([
            'ventas_hoy' => round($hoy, 2),
            'ventas_mes' => round($ventasMes->sum('total'), 2),
            'transacciones_hoy' => $ventasHoy->clone()->count(),
            'alertas_stock' => Producto::activos()->stockBajo()->count(),
            'crecimiento_vs_ayer' => $crecimiento,
        ]);
    }

    /**
     * GET /api/dashboard/ventas-semana
     * Ventas de los últimos 7 días, para el gráfico de área.
     */
    public function ventasSemana()
    {
        $dias = collect(range(6, 0))->map(function ($i) {
            $fecha = today()->subDays($i);
            $total = Venta::where('estado', 'completado')->whereDate('fecha_venta', $fecha)->sum('total');

            return [
                'day' => ucfirst($fecha->locale('es')->isoFormat('ddd')),
                'fecha' => $fecha->toDateString(),
                'sales' => round($total, 2),
            ];
        });

        return response()->json($dias);
    }

    /**
     * GET /api/dashboard/ventas-por-categoria
     * Para el gráfico de torta.
     */
    public function ventasPorCategoria()
    {
        $datos = DB::table('detalle_ventas')
            ->join('productos', 'detalle_ventas.producto_id', '=', 'productos.id')
            ->join('categorias', 'productos.categoria_id', '=', 'categorias.id')
            ->join('ventas', 'detalle_ventas.venta_id', '=', 'ventas.id')
            ->where('ventas.estado', 'completado')
            ->whereMonth('ventas.fecha_venta', now()->month)
            ->select('categorias.nombre', DB::raw('SUM(detalle_ventas.subtotal_detalle) as total'))
            ->groupBy('categorias.nombre')
            ->get();

        $totalGeneral = $datos->sum('total');

        $resultado = $datos->map(fn ($d) => [
            'name' => $d->nombre,
            'value' => $totalGeneral > 0 ? round(($d->total / $totalGeneral) * 100, 1) : 0,
        ]);

        return response()->json($resultado);
    }
}