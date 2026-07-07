<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MovInventario;
use Illuminate\Http\Request;

class MovimientoInventarioController extends Controller
{
    /**
     * GET /api/movimientos
     * Historial real de movimientos de inventario (entrada, venta, ajuste,
     * devolución). Filtros opcionales: ?tipo=&producto_id=&fecha_desde=&fecha_hasta=&search=
     */
    public function index(Request $request)
    {
        $query = MovInventario::with(['producto', 'usuario']);

        if ($request->filled('tipo')) {
            $query->where('tipo', $request->tipo);
        }

        if ($request->filled('producto_id')) {
            $query->where('producto_id', $request->producto_id);
        }

        if ($request->filled('fecha_desde')) {
            $query->whereDate('fecha', '>=', $request->fecha_desde);
        }

        if ($request->filled('fecha_hasta')) {
            $query->whereDate('fecha', '<=', $request->fecha_hasta);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->whereHas('producto', function ($q) use ($search) {
                $q->where('nombre', 'ILIKE', "%{$search}%")
                  ->orWhere('sku', 'ILIKE', "%{$search}%");
            });
        }

        $movimientos = $query->orderByDesc('fecha')->paginate($request->get('per_page', 50));

        return response()->json($movimientos);
    }
}
