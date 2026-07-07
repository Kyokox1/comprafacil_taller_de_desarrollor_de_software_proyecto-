<?php

use App\Http\Controllers\Api\AuditoriaController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoriaController;
use App\Http\Controllers\Api\ContabilidadController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\MovimientoInventarioController;
use App\Http\Controllers\Api\ProductoController;
use App\Http\Controllers\Api\ProveedorController;
use App\Http\Controllers\Api\UsuarioController;
use App\Http\Controllers\Api\VentaController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Rutas Públicas (sin autenticación)
|--------------------------------------------------------------------------
*/
Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/register', [AuthController::class, 'register']); // proteger luego con rol admin
});

/*
|--------------------------------------------------------------------------
| Rutas Protegidas (requieren token Sanctum)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {

    // ─── Auth ───────────────────────────────────────────────────────────
    Route::prefix('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });

    // ─── Categorías ─────────────────────────────────────────────────────
    Route::apiResource('categorias', CategoriaController::class);

    // ─── Productos ──────────────────────────────────────────────────────
    Route::get('/productos/alertas', [ProductoController::class, 'alertas']);
    Route::patch('/productos/{producto}/dar-de-baja', [ProductoController::class, 'darDeBaja']);
    Route::patch('/productos/{producto}/reactivar', [ProductoController::class, 'reactivar']);
    Route::apiResource('productos', ProductoController::class)->except(['destroy']);

    // ─── Proveedores ────────────────────────────────────────────────────
    Route::apiResource('proveedores', ProveedorController::class)->only(['index', 'store', 'show', 'update']);

    // ─── Movimientos de Inventario (historial de entradas/salidas) ──────
    Route::get('/movimientos', [MovimientoInventarioController::class, 'index']);

    // ─── Ventas (Punto de Venta) ────────────────────────────────────────
    Route::get('/ventas/recientes', [VentaController::class, 'recientes']);
    Route::patch('/ventas/{venta}/anular', [VentaController::class, 'anular']);
    Route::apiResource('ventas', VentaController::class)->only(['index', 'store', 'show']);

    // ─── Contabilidad (calculados desde libro_diarios) ────────────────
    Route::prefix('contabilidad')->group(function () {
        Route::get('/libro-diario', [ContabilidadController::class, 'libroDiario']);
        Route::get('/libro-mayor', [ContabilidadController::class, 'libroMayor']);
        Route::get('/balance-general', [ContabilidadController::class, 'balanceGeneral']);
        Route::get('/anulados', [ContabilidadController::class, 'anulados']);
    });

    // ─── Auditoría ──────────────────────────────────────────────────────
    Route::get('/auditoria/resumen', [AuditoriaController::class, 'resumen']);
    Route::get('/auditoria', [AuditoriaController::class, 'index']);

    // ─── Usuarios ───────────────────────────────────────────────────────
    Route::patch('/usuarios/{usuario}/desactivar', [UsuarioController::class, 'desactivar']);
    Route::patch('/usuarios/{usuario}/reactivar', [UsuarioController::class, 'reactivar']);
    Route::apiResource('usuarios', UsuarioController::class)->only(['index', 'show', 'update']);

    // ─── Dashboard ──────────────────────────────────────────────────────
    Route::prefix('dashboard')->group(function () {
        Route::get('/kpis', [DashboardController::class, 'kpis']);
        Route::get('/ventas-semana', [DashboardController::class, 'ventasSemana']);
        Route::get('/ventas-por-categoria', [DashboardController::class, 'ventasPorCategoria']);
    });

});