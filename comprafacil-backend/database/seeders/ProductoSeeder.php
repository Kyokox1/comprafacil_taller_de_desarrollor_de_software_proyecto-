<?php

namespace Database\Seeders;

use App\Models\Categoria;
use App\Models\MovInventario;
use App\Models\Producto;
use App\Models\Usuario;
use Illuminate\Database\Seeder;

class ProductoSeeder extends Seeder
{
    public function run(): void
    {
        $admin = Usuario::where('rol', 'admin')->first();

        $productos = [
            ['sku' => 'LAC-001', 'barcode' => '7791234560001', 'categoria' => 'Lácteos',   'nombre' => 'Leche Entera PIL 1L',       'precio_venta' => 7.50,  'precio_costo' => 5.20,  'stock' => 145, 'stock_minimo' => 30],
            ['sku' => 'PAN-012', 'barcode' => '7791234560002', 'categoria' => 'Panadería', 'nombre' => 'Pan Integral Artesanal',     'precio_venta' => 12.00, 'precio_costo' => 7.80,  'stock' => 8,   'stock_minimo' => 15],
            ['sku' => 'BEB-023', 'barcode' => '7791234560003', 'categoria' => 'Bebidas',   'nombre' => 'Agua Mineral 500ml',         'precio_venta' => 3.50,  'precio_costo' => 1.80,  'stock' => 320, 'stock_minimo' => 50],
            ['sku' => 'VEG-007', 'barcode' => '7791234560004', 'categoria' => 'Verduras',  'nombre' => 'Tomates Roma (kg)',          'precio_venta' => 8.00,  'precio_costo' => 4.50,  'stock' => 0,   'stock_minimo' => 20],
            ['sku' => 'LAC-002', 'barcode' => '7791234560005', 'categoria' => 'Lácteos',   'nombre' => 'Yogur Natural 200g',         'precio_venta' => 5.50,  'precio_costo' => 3.40,  'stock' => 67,  'stock_minimo' => 25],
            ['sku' => 'CAR-001', 'barcode' => '7791234560006', 'categoria' => 'Carnes',    'nombre' => 'Pollo Entero (kg)',          'precio_venta' => 22.00, 'precio_costo' => 15.00, 'stock' => 12,  'stock_minimo' => 20],
            ['sku' => 'BEB-031', 'barcode' => '7791234560007', 'categoria' => 'Bebidas',   'nombre' => 'Refresco Cola 2L',           'precio_venta' => 9.00,  'precio_costo' => 5.50,  'stock' => 88,  'stock_minimo' => 30],
            ['sku' => 'LIM-001', 'barcode' => '7791234560008', 'categoria' => 'Limpieza',  'nombre' => 'Detergente Líquido 1L',      'precio_venta' => 14.50, 'precio_costo' => 9.00,  'stock' => 3,   'stock_minimo' => 15],
            ['sku' => 'GRA-004', 'barcode' => '7791234560009', 'categoria' => 'Granos',    'nombre' => 'Arroz Doña Pepa 1kg',        'precio_venta' => 9.50,  'precio_costo' => 6.20,  'stock' => 22,  'stock_minimo' => 40],
            ['sku' => 'ACE-002', 'barcode' => '7791234560010', 'categoria' => 'Aceites',   'nombre' => 'Aceite Fino 1L',             'precio_venta' => 16.00, 'precio_costo' => 11.50, 'stock' => 15,  'stock_minimo' => 25],
        ];

        foreach ($productos as $p) {
            $categoria = Categoria::where('nombre', $p['categoria'])->first();

            $producto = Producto::create([
                'categoria_id' => $categoria->id,
                'nombre' => $p['nombre'],
                'sku' => $p['sku'],
                'barcode' => $p['barcode'],
                'precio_venta' => $p['precio_venta'],
                'precio_costo' => $p['precio_costo'],
                'stock' => $p['stock'],
                'stock_minimo' => $p['stock_minimo'],
                'estado' => 'activo',
            ]);

            // Registrar el movimiento de inventario inicial (carga inicial de stock)
            if ($producto->stock > 0) {
                MovInventario::create([
                    'producto_id' => $producto->id,
                    'usuario_id' => $admin->id,
                    'tipo' => 'entrada',
                    'cantidad' => $producto->stock,
                    'stock_antes' => 0,
                    'stock_despues' => $producto->stock,
                    'referencia' => 'Carga inicial',
                    'nota' => 'Stock inicial de seeder',
                    'fecha' => now()->subDays(15),
                ]);
            }
        }
    }
}