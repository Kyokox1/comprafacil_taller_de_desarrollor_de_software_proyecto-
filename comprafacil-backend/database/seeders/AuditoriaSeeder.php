<?php

namespace Database\Seeders;

use App\Models\Auditoria;
use App\Models\Usuario;
use Illuminate\Database\Seeder;

class AuditoriaSeeder extends Seeder
{
    public function run(): void
    {
        $maria = Usuario::where('email', 'maria.garcia@comprafacil.bo')->first();
        $rosa = Usuario::where('email', 'rosa.flores@comprafacil.bo')->first();

        $logs = [
            ['usuario' => $maria, 'accion' => 'LOGIN', 'modulo' => 'Auth', 'detalle' => 'Inicio de sesión exitoso', 'nivel' => 'info', 'horasAtras' => 1],
            ['usuario' => $rosa,  'accion' => 'STOCK_ADJUST', 'modulo' => 'Inventario', 'detalle' => 'Ajuste de merma: Tomates Roma -5kg', 'nivel' => 'warning', 'horasAtras' => 6],
            ['usuario' => $maria, 'accion' => 'LOW_STOCK_ALERT', 'modulo' => 'Inventario', 'detalle' => '5 productos bajo el stock mínimo', 'nivel' => 'warning', 'horasAtras' => 12],
        ];

        foreach ($logs as $l) {
            Auditoria::create([
                'usuario_id' => $l['usuario']->id,
                'accion' => $l['accion'],
                'modulo' => $l['modulo'],
                'detalle' => $l['detalle'],
                'ip_address' => '192.168.1.' . rand(10, 20),
                'nivel' => $l['nivel'],
                'timestamp' => now()->subHours($l['horasAtras']),
            ]);
        }
    }
}