<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProductoRequest;
use App\Http\Requests\UpdateProductoRequest;
use App\Models\Auditoria;
use App\Models\MovInventario;
use App\Models\Producto;
use Illuminate\Http\Request;

class ProductoController extends Controller
{
    /**
     * GET /api/productos
     * Filtros opcionales: ?search=&categoria_id=&estado=&stock_bajo=true
     */
    public function index(Request $request)
    {
        $query = Producto::with(['categoria', 'proveedor']);

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nombre', 'ILIKE', "%{$search}%")
                  ->orWhere('sku', 'ILIKE', "%{$search}%")
                  ->orWhere('barcode', 'ILIKE', "%{$search}%");
            });
        }

        if ($request->filled('categoria_id')) {
            $query->where('categoria_id', $request->categoria_id);
        }

        if ($request->filled('estado')) {
            $query->where('estado', $request->estado);
        }

        if ($request->boolean('stock_bajo')) {
            $query->stockBajo();
        }

        $productos = $query->orderBy('nombre')->paginate($request->get('per_page', 20));

        return response()->json($productos);
    }

    /**
     * POST /api/productos
     */
    public function store(StoreProductoRequest $request)
    {
        $producto = Producto::create([
            ...$request->validated(),
            'estado' => 'activo',
        ]);

        // Si se creó con stock inicial > 0, registrar el movimiento de entrada
        if ($producto->stock > 0) {
            MovInventario::create([
                'producto_id' => $producto->id,
                'usuario_id' => auth()->id(),
                'tipo' => 'entrada',
                'cantidad' => $producto->stock,
                'stock_antes' => 0,
                'stock_despues' => $producto->stock,
                'referencia' => 'Carga inicial',
                'nota' => 'Stock inicial al crear el producto',
                'fecha' => now(),
            ]);
        }

        Auditoria::registrar('PRODUCT_CREATE', 'Productos', "Producto creado: {$producto->nombre} (SKU: {$producto->sku})");

        return response()->json($producto->load(['categoria', 'proveedor']), 201);
    }

    /**
     * GET /api/productos/{producto}
     */
    public function show(Producto $producto)
    {
        return response()->json($producto->load(['categoria', 'proveedor']));
    }

    /**
     * PUT /api/productos/{producto}
     */
    public function update(UpdateProductoRequest $request, Producto $producto)
    {
        $stockAnterior = $producto->stock;
        $cambios = $request->validated();

        $producto->update($cambios);

        // Si el stock cambió manualmente desde edición, registrar el ajuste
        if (array_key_exists('stock', $cambios) && $cambios['stock'] != $stockAnterior) {
            MovInventario::create([
                'producto_id' => $producto->id,
                'usuario_id' => auth()->id(),
                'tipo' => 'ajuste',
                'cantidad' => $cambios['stock'] - $stockAnterior,
                'stock_antes' => $stockAnterior,
                'stock_despues' => $cambios['stock'],
                'referencia' => 'Edición manual',
                'nota' => 'Ajuste de stock desde edición de producto',
                'fecha' => now(),
            ]);
        }

        Auditoria::registrar('PRODUCT_EDIT', 'Productos', "Producto actualizado: {$producto->nombre}", 'warning');

        return response()->json($producto->load(['categoria', 'proveedor']));
    }

    /**
     * PATCH /api/productos/{producto}/dar-de-baja
     * NO se elimina el producto físicamente; solo se marca como "baja".
     */
    public function darDeBaja(Request $request, Producto $producto)
    {
        $validated = $request->validate([
            'motivo' => ['required', 'string', 'max:255'],
        ]);

        if ($producto->estado === 'baja') {
            return response()->json(['message' => 'El producto ya se encuentra dado de baja.'], 422);
        }

        $producto->update(['estado' => 'baja']);

        Auditoria::registrar(
            'PRODUCT_BAJA',
            'Productos',
            "Producto dado de baja: {$producto->nombre} — Motivo: {$validated['motivo']}",
            'warning'
        );

        return response()->json([
            'message' => 'Producto dado de baja correctamente.',
            'producto' => $producto,
        ]);
    }

    /**
     * PATCH /api/productos/{producto}/reactivar
     */
    public function reactivar(Producto $producto)
    {
        $producto->update(['estado' => 'activo']);

        Auditoria::registrar('PRODUCT_REACTIVATE', 'Productos', "Producto reactivado: {$producto->nombre}");

        return response()->json([
            'message' => 'Producto reactivado correctamente.',
            'producto' => $producto,
        ]);
    }

    /**
     * GET /api/productos/alertas
     * Lista de productos con stock bajo o agotado (para la página de Alertas).
     */
    public function alertas()
    {
        $productos = Producto::with(['categoria', 'proveedor'])
            ->activos()
            ->stockBajo()
            ->orderBy('stock')
            ->get();

        return response()->json($productos);
    }
}