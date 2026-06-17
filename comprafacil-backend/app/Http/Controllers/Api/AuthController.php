<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\Auditoria;
use App\Models\Usuario;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * POST /api/auth/login
     */
    public function login(LoginRequest $request)
    {
        $usuario = Usuario::where('email', $request->email)->first();

        if (! $usuario || ! Hash::check($request->password, $usuario->password)) {
            return response()->json([
                'message' => 'Las credenciales proporcionadas son incorrectas.',
            ], 401);
        }

        if (! $usuario->activo) {
            return response()->json([
                'message' => 'Este usuario se encuentra inactivo. Contacte al administrador.',
            ], 403);
        }

        $usuario->update(['last_login' => now()]);

        $token = $usuario->createToken('comprafacil-token')->plainTextToken;

        Auditoria::create([
            'usuario_id' => $usuario->id,
            'accion' => 'LOGIN',
            'modulo' => 'Auth',
            'detalle' => "Inicio de sesión exitoso: {$usuario->email}",
            'ip_address' => $request->ip(),
            'nivel' => 'info',
            'timestamp' => now(),
        ]);

        return response()->json([
            'message' => 'Sesión iniciada correctamente.',
            'usuario' => $usuario,
            'token' => $token,
        ]);
    }

    /**
     * POST /api/auth/register
     * Nota: en producción, proteger esta ruta con middleware de rol "admin".
     */
    public function register(RegisterRequest $request)
    {
        $usuario = Usuario::create([
            'nombre' => $request->nombre,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'rol' => $request->rol,
            'sucursal' => $request->sucursal,
            'activo' => true,
        ]);

        Auditoria::create([
            'usuario_id' => auth()->id() ?? $usuario->id,
            'accion' => 'USER_CREATE',
            'modulo' => 'Usuarios',
            'detalle' => "Usuario creado: {$usuario->email} ({$usuario->rol})",
            'ip_address' => $request->ip(),
            'nivel' => 'info',
            'timestamp' => now(),
        ]);

        return response()->json([
            'message' => 'Usuario registrado correctamente.',
            'usuario' => $usuario,
        ], 201);
    }

    /**
     * POST /api/auth/logout
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Sesión cerrada correctamente.',
        ]);
    }

    /**
     * GET /api/auth/me
     */
    public function me(Request $request)
    {
        return response()->json($request->user());
    }
}