<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Auditoria;
use App\Models\Usuario;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UsuarioController extends Controller
{
    /**
     * GET /api/usuarios
     */
    public function index(Request $request)
    {
        $query = Usuario::query();

        if ($request->filled('rol')) {
            $query->where('rol', $request->rol);
        }

        if ($request->filled('activo')) {
            $query->where('activo', $request->boolean('activo'));
        }

        $usuarios = $query->orderBy('nombre')->get();

        return response()->json($usuarios);
    }

    /**
     * GET /api/usuarios/{usuario}
     */
    public function show(Usuario $usuario)
    {
        return response()->json($usuario);
    }

    /**
     * PUT /api/usuarios/{usuario}
     */
    public function update(Request $request, Usuario $usuario)
    {
        $validated = $request->validate([
            'nombre' => ['sometimes', 'required', 'string', 'max:100'],
            'email' => ['sometimes', 'required', 'email', Rule::unique('usuarios', 'email')->ignore($usuario->id)],
            'rol' => ['sometimes', 'required', 'in:admin,supervisor,cajero,inventario'],
            'sucursal' => ['nullable', 'string', 'max:50'],
        ]);

        $usuario->update($validated);

        Auditoria::registrar('USER_EDIT', 'Usuarios', "Usuario actualizado: {$usuario->email}", 'warning');

        return response()->json($usuario);
    }

    /**
     * PATCH /api/usuarios/{usuario}/desactivar
     * Igual que con productos: no se elimina, se desactiva.
     */
    public function desactivar(Usuario $usuario)
    {
        if ($usuario->id === auth()->id()) {
            return response()->json(['message' => 'No puedes desactivar tu propio usuario.'], 422);
        }

        $usuario->update(['activo' => false]);

        Auditoria::registrar('USER_DEACTIVATE', 'Usuarios', "Usuario desactivado: {$usuario->email}", 'warning');

        return response()->json(['message' => 'Usuario desactivado correctamente.', 'usuario' => $usuario]);
    }

    /**
     * PATCH /api/usuarios/{usuario}/reactivar
     */
    public function reactivar(Usuario $usuario)
    {
        $usuario->update(['activo' => true]);

        Auditoria::registrar('USER_REACTIVATE', 'Usuarios', "Usuario reactivado: {$usuario->email}");

        return response()->json(['message' => 'Usuario reactivado correctamente.', 'usuario' => $usuario]);
    }
}