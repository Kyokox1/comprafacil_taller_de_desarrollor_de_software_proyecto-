<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Categoria;
use Illuminate\Http\Request;

class CategoriaController extends Controller
{
    /**
     * GET /api/categorias
     */
    public function index()
    {
        $categorias = Categoria::orderBy('nombre')->get();

        return response()->json($categorias);
    }

    /**
     * POST /api/categorias
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:80', 'unique:categorias,nombre'],
            'descripcion' => ['nullable', 'string', 'max:255'],
        ]);

        $categoria = Categoria::create($validated);

        return response()->json($categoria, 201);
    }

    /**
     * GET /api/categorias/{categoria}
     */
    public function show(Categoria $categoria)
    {
        return response()->json($categoria->load('productos'));
    }

    /**
     * PUT /api/categorias/{categoria}
     */
    public function update(Request $request, Categoria $categoria)
    {
        $validated = $request->validate([
            'nombre' => ['sometimes', 'required', 'string', 'max:80', 'unique:categorias,nombre,' . $categoria->id],
            'descripcion' => ['nullable', 'string', 'max:255'],
        ]);

        $categoria->update($validated);

        return response()->json($categoria);
    }

    /**
     * DELETE /api/categorias/{categoria}
     * Solo se permite si no tiene productos asociados (protegido por FK RESTRICT también).
     */
    public function destroy(Categoria $categoria)
    {
        if ($categoria->productos()->exists()) {
            return response()->json([
                'message' => 'No se puede eliminar la categoría porque tiene productos asociados.',
            ], 422);
        }

        $categoria->delete();

        return response()->json(['message' => 'Categoría eliminada correctamente.']);
    }
}