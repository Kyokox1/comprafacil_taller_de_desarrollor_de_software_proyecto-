<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Orden de ejecución respetando las dependencias de llaves foráneas:
     * 1) Usuarios y Categorías no dependen de nada.
     * 2) Productos depende de Categorías.
     * 3) Ventas depende de Usuarios y Productos (y genera Detalle/MovInventario/LibroDiario).
     * 4) Auditoría depende de Usuarios.
     */
    public function run(): void
    {
        $this->call([
            UsuarioSeeder::class,
            CategoriaSeeder::class,
            ProveedorSeeder::class,
            ProductoSeeder::class,
            VentaSeeder::class,
            AuditoriaSeeder::class,
        ]);

        $this->command->info('✅ Base de datos poblada con datos de CompraFacil.');
    }
}