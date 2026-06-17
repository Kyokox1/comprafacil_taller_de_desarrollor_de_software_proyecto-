<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Auditoria;
use Illuminate\Http\Request;

class AuditoriaController extends Controller
{
    /**
     * GET /api/auditoria
     * Filtros opcionales: ?search=&nivel=&modulo=&usuario_id=
     */
    public function index(Request $request)
    {
        $query = Auditoria::with('usuario');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('accion', 'ILIKE', "%{$search}%")
                  ->orWhere('detalle', 'ILIKE', "%{$search}%");
            });
        }

        if ($request->filled('nivel')) {
            $query->where('nivel', $request->nivel);
        }

        if ($request->filled('modulo')) {
            $query->where('modulo', $request->modulo);
        }

        $logs = $query->orderByDesc('timestamp')->paginate($request->get('per_page', 30));

        return response()->json($logs);
    }

    /**
     * GET /api/auditoria/resumen
     * Conteos para las tarjetas KPI de la página de Auditoría.
     */
    public function resumen()
    {
        return response()->json([
            'total_eventos' => Auditoria::whereDate('timestamp', today())->count(),
            'alertas' => Auditoria::where('nivel', 'warning')->whereDate('timestamp', today())->count(),
            'errores' => Auditoria::where('nivel', 'error')->whereDate('timestamp', today())->count(),
        ]);
    }
}