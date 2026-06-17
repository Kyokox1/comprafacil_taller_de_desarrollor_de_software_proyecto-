<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AnularVentaRequest;
use App\Http\Requests\StoreVentaRequest;
use App\Models\Auditoria;
use App\Models\Venta;
use App\Services\VentaService;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class VentaController extends Controller
{
    public function __construct(protected VentaService $ventaService)
    {
    }

    /**
     * GET /api/ventas
     * Filtros opcionales: ?estado=&fecha_desde=&fecha_hasta=&metodo_pago=
     */
    public function index(Request $request)
    {
        $query = Venta::with(['usuario', 'detalles.producto']);

        if ($request->filled('estado')) {
            $query->where('estado', $request->estado);
        }

        if ($request->filled('metodo_pago')) {
            $query->where('metodo_pago', $request->metodo_pago);
        }

        if ($request->filled('fecha_desde')) {
            $query->whereDate('fecha_venta', '>=', $request->fecha_desde);
        }

        if ($request->filled('fecha_hasta')) {
            $query->whereDate('fecha_venta', '<=', $request->fecha_hasta);
        }

        $ventas = $query->orderByDesc('fecha_venta')->paginate($request->get('per_page', 20));

        return response()->json($ventas);
    }

    /**
     * POST /api/ventas
     * Body esperado:
     * {
     *   "metodo_pago": "efectivo",
     *   "monto_recibido": 100.00,
     *   "items": [{ "producto_id": "uuid", "cantidad": 2 }, ...]
     * }
     */
    public function store(StoreVentaRequest $request)
    {
        try {
            $venta = $this->ventaService->crear(
                items: $request->items,
                metodoPago: $request->metodo_pago,
                montoRecibido: $request->monto_recibido,
                usuarioId: $request->user()->id,
            );
        } catch (ValidationException $e) {
            return response()->json(['message' => $e->getMessage(), 'errors' => $e->errors()], 422);
        }

        Auditoria::registrar(
            'SALE_COMPLETE',
            'POS',
            "Venta {$venta->txn_codigo} por Bs {$venta->total} ({$venta->metodo_pago})"
        );

        return response()->json([
            'message' => 'Venta registrada correctamente.',
            'venta' => $venta,
        ], 201);
    }

    /**
     * GET /api/ventas/{venta}
     */
    public function show(Venta $venta)
    {
        return response()->json($venta->load(['usuario', 'detalles.producto', 'asientoContable']));
    }

    /**
     * PATCH /api/ventas/{venta}/anular
     * Body esperado:
     * { "motivo": "devolucion_producto", "detalle_motivo": "Cliente trajo el producto sin abrir" }
     */
    public function anular(AnularVentaRequest $request, Venta $venta)
    {
        try {
            $venta = $this->ventaService->anular(
                venta: $venta,
                motivo: $request->motivo,
                detalleMotivo: $request->detalle_motivo,
                usuarioId: $request->user()->id,
            );
        } catch (ValidationException $e) {
            return response()->json(['message' => $e->getMessage(), 'errors' => $e->errors()], 422);
        }

        Auditoria::registrar(
            'SALE_VOID',
            'POS',
            "Venta {$venta->txn_codigo} anulada — {$venta->motivo_anulacion}",
            'error'
        );

        return response()->json([
            'message' => 'Venta anulada correctamente. Se repuso el stock y se generó el asiento reverso.',
            'venta' => $venta,
        ]);
    }

    /**
     * GET /api/ventas/recientes
     * Para el Dashboard: últimas N transacciones.
     */
    public function recientes(Request $request)
    {
        $ventas = Venta::with('usuario')
            ->orderByDesc('fecha_venta')
            ->limit($request->get('limit', 5))
            ->get();

        return response()->json($ventas);
    }
}