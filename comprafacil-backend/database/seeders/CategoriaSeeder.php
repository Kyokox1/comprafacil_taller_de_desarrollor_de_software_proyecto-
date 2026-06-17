<?php

namespace Database\Seeders;

use App\Models\Categoria;
use Illuminate\Database\Seeder;

class CategoriaSeeder extends Seeder
{
    public function run(): void
    {
        $categorias = [
            ['nombre' => 'Lácteos',   'descripcion' => 'Leche, yogures, quesos y derivados'],
            ['nombre' => 'Panadería', 'descripcion' => 'Pan y productos de repostería'],
            ['nombre' => 'Bebidas',   'descripcion' => 'Aguas, refrescos y jugos'],
            ['nombre' => 'Verduras',  'descripcion' => 'Verduras y hortalizas frescas'],
            ['nombre' => 'Carnes',    'descripcion' => 'Carnes rojas, pollo y embutidos'],
            ['nombre' => 'Limpieza',  'descripcion' => 'Productos de limpieza del hogar'],
            ['nombre' => 'Granos',    'descripcion' => 'Arroz, fideos, legumbres'],
            ['nombre' => 'Aceites',   'descripcion' => 'Aceites y grasas comestibles'],
        ];

        foreach ($categorias as $c) {
            Categoria::create($c);
        }
    }
}