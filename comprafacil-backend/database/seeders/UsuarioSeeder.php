<?php

namespace Database\Seeders;

use App\Models\Usuario;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UsuarioSeeder extends Seeder
{
    public function run(): void
    {
        $usuarios = [
            ['nombre' => 'María García',   'email' => 'maria.garcia@comprafacil.bo',  'rol' => 'admin',       'sucursal' => 'Central'],
            ['nombre' => 'Juan Mamani',    'email' => 'juan.mamani@comprafacil.bo',   'rol' => 'cajero',      'sucursal' => 'Central'],
            ['nombre' => 'Rosa Flores',    'email' => 'rosa.flores@comprafacil.bo',   'rol' => 'inventario',  'sucursal' => 'Norte'],
            ['nombre' => 'Carlos Quispe',  'email' => 'carlos.quispe@comprafacil.bo', 'rol' => 'cajero',      'sucursal' => 'Central', 'activo' => false],
            ['nombre' => 'Ana Condori',    'email' => 'ana.condori@comprafacil.bo',   'rol' => 'supervisor',  'sucursal' => 'Sur'],
        ];

        foreach ($usuarios as $u) {
            Usuario::create([
                'nombre' => $u['nombre'],
                'email' => $u['email'],
                'password' => Hash::make('demo1234'),
                'rol' => $u['rol'],
                'sucursal' => $u['sucursal'],
                'activo' => $u['activo'] ?? true,
                'last_login' => now()->subHours(rand(1, 48)),
            ]);
        }
    }
}