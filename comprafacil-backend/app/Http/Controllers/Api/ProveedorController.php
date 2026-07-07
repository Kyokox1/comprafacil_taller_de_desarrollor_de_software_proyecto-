<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Auditoria;
use App\Models\Proveedor;
use Illuminate\Http\Request;

class ProveedorController extends Controller
{
    /**
     * GET /api/proveedores
     * Filtros opcionales: ?search=&activo=true
     */
    public function index(Request $request)
    {
        $query = Proveedor::query();

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nombre', 'ILIKE', "%{$search}%")
                  ->orWhere('contacto', 'ILIKE', "%{$search}%");
            });
        }

        if ($request->has('activo')) {
            $query->where('activo', $request->boolean('activo'));
        }

        $proveedores = $query->orderBy('nombre')->paginate($request->get('per_page', 50));

        return response()->json($proveedores);
    }

    /**
     * POST /api/proveedores
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:150'],
            'contacto' => ['nullable', 'string', 'max:100'],
            'telefono' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:150'],
            'direccion' => ['nullable', 'string', 'max:255'],
        ]);

        $proveedor = Proveedor::create([...$validated, 'activo' => true]);

        Auditoria::registrar('SUPPLIER_CREATE', 'Proveedores', "Proveedor creado: {$proveedor->nombre}");

        return response()->json($proveedor, 201);
    }

    /**
     * GET /api/proveedores/{proveedor}
     */
    public function show(Proveedor $proveedor)
    {
        return response()->json($proveedor->load('productos'));
    }

    /**
     * PUT /api/proveedores/{proveedor}
     */
    public function update(Request $request, Proveedor $proveedor)
    {
        $validated = $request->validate([
            'nombre' => ['sometimes', 'required', 'string', 'max:150'],
            'contacto' => ['nullable', 'string', 'max:100'],
            'telefono' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:150'],
            'direccion' => ['nullable', 'string', 'max:255'],
            'activo' => ['sometimes', 'boolean'],
        ]);

        $proveedor->update($validated);

        Auditoria::registrar('SUPPLIER_UPDATE', 'Proveedores', "Proveedor actualizado: {$proveedor->nombre}");

        return response()->json($proveedor);
    }
}
