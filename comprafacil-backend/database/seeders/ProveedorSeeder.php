<?php

namespace Database\Seeders;

use App\Models\Proveedor;
use Illuminate\Database\Seeder;

class ProveedorSeeder extends Seeder
{
    public function run(): void
    {
        $proveedores = [
            ['nombre' => 'Distribuidora PIL Andina', 'contacto' => 'Marco Villca', 'telefono' => '71234567', 'email' => 'ventas@pilandina.bo'],
            ['nombre' => 'Embol S.A.', 'contacto' => 'Fátima Rojas', 'telefono' => '72345678', 'email' => 'pedidos@embol.bo'],
            ['nombre' => 'Panificadora El Trigal', 'contacto' => 'Julio Mendoza', 'telefono' => '73456789', 'email' => null],
            ['nombre' => 'Distribuidora La Potosina', 'contacto' => 'Carla Aguilar', 'telefono' => '74567890', 'email' => 'contacto@lapotosina.bo'],
        ];

        foreach ($proveedores as $p) {
            Proveedor::firstOrCreate(['nombre' => $p['nombre']], [...$p, 'activo' => true]);
        }
    }
}
