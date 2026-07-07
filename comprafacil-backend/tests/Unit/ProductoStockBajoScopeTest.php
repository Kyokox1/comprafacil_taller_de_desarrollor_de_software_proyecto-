<?php

namespace Tests\Unit;

use App\Models\Producto;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Pruebas de valores límite para Producto::scopeStockBajo(), usado por
 * /api/productos/alertas y AlertsPage.jsx. Corresponde a la Tabla 3 y a la
 * técnica de Análisis de Valores Límite descrita en la sección 6 de la Guía 8.
 */
class ProductoStockBajoScopeTest extends TestCase
{
    use RefreshDatabase;

    /** @test */
    public function incluye_el_producto_cuando_el_stock_es_exactamente_igual_al_minimo()
    {
        $producto = Producto::factory()->create(['stock' => 5, 'stock_minimo' => 5]);

        $resultado = Producto::stockBajo()->pluck('id');

        $this->assertTrue($resultado->contains($producto->id));
    }

    /** @test */
    public function incluye_el_producto_cuando_el_stock_es_menor_al_minimo()
    {
        $producto = Producto::factory()->create(['stock' => 2, 'stock_minimo' => 5]);

        $resultado = Producto::stockBajo()->pluck('id');

        $this->assertTrue($resultado->contains($producto->id));
    }

    /** @test */
    public function no_incluye_el_producto_cuando_el_stock_es_mayor_al_minimo_por_una_unidad()
    {
        $producto = Producto::factory()->create(['stock' => 6, 'stock_minimo' => 5]);

        $resultado = Producto::stockBajo()->pluck('id');

        $this->assertFalse($resultado->contains($producto->id));
    }

    /** @test */
    public function incluye_productos_agotados_stock_cero()
    {
        $producto = Producto::factory()->agotado()->create(['stock_minimo' => 3]);

        $resultado = Producto::stockBajo()->pluck('id');

        $this->assertTrue($resultado->contains($producto->id));
    }
}
