<?php

namespace Tests\Unit;

use App\Models\Producto;
use App\Models\Usuario;
use App\Services\VentaService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

/**
 * Pruebas unitarias / caja blanca de VentaService::crear() y VentaService::anular().
 * Corresponde a la Tabla 3 (Resultados de Pruebas Unitarias y Caja Blanca) de la Guía 8.
 *
 * IMPORTANTE: estas pruebas requieren una base de datos PostgreSQL real para
 * ejecutarse (ver phpunit.xml → DB_CONNECTION=pgsql), porque
 * VentaService::generarTxnCodigo() usa SUBSTRING(... FROM 'TXN-(\d+)'),
 * una función específica de PostgreSQL que no existe en SQLite.
 */
class VentaServiceTest extends TestCase
{
    use RefreshDatabase;

    private VentaService $service;
    private Usuario $usuario;

    protected function setUp(): void
    {
        parent::setUp();

        $this->service = new VentaService();
        $this->usuario = Usuario::factory()->create();
    }

    #[Test]
    public function crea_una_venta_valida_y_descuenta_stock_correctamente(): void
    {
        $producto = Producto::factory()->conStock(10)->create([
            'precio_venta' => 20,
        ]);

        $venta = $this->service->crear(
            items: [['producto_id' => $producto->id, 'cantidad' => 3]],
            metodoPago: 'efectivo',
            montoRecibido: 100,
            usuarioId: $this->usuario->id,
        );

        $this->assertEquals('completado', $venta->estado);
        $this->assertEquals(60, (float) $venta->subtotal);
        $this->assertEqualsWithDelta(67.8, (float) $venta->total, 0.01);
        $this->assertEquals(7, $producto->refresh()->stock);

        $this->assertDatabaseHas('mov_inventarios', [
            'producto_id' => $producto->id,
            'tipo' => 'venta',
            'cantidad' => -3,
        ]);

        $this->assertDatabaseHas('libro_diarios', [
            'venta_id' => $venta->id,
            'anulado' => false,
        ]);
    }

    #[Test]
    public function rechaza_la_venta_si_la_cantidad_solicitada_supera_el_stock_disponible(): void
    {
        $producto = Producto::factory()->conStock(5)->create();

        try {
            $this->service->crear(
                items: [['producto_id' => $producto->id, 'cantidad' => 6]],
                metodoPago: 'efectivo',
                montoRecibido: 1000,
                usuarioId: $this->usuario->id,
            );

            $this->fail('Se esperaba una ValidationException por stock insuficiente.');
        } catch (ValidationException $e) {
            $this->assertEquals(5, $producto->refresh()->stock);
        }
    }

    #[Test]
    public function rechaza_la_venta_de_un_producto_dado_de_baja(): void
    {
        $producto = Producto::factory()->deBaja()->create();

        $this->expectException(ValidationException::class);

        $this->service->crear(
            items: [['producto_id' => $producto->id, 'cantidad' => 1]],
            metodoPago: 'qr',
            montoRecibido: null,
            usuarioId: $this->usuario->id,
        );
    }

    #[Test]
    public function calcula_el_cambio_correctamente_cuando_el_pago_es_en_efectivo(): void
    {
        $producto = Producto::factory()->conStock(10)->create([
            'precio_venta' => 10,
        ]);

        $venta = $this->service->crear(
            items: [['producto_id' => $producto->id, 'cantidad' => 1]],
            metodoPago: 'efectivo',
            montoRecibido: 20,
            usuarioId: $this->usuario->id,
        );

        $this->assertEqualsWithDelta(8.7, (float) $venta->cambio, 0.01);
    }

    #[Test]
    public function no_calcula_cambio_cuando_el_metodo_de_pago_no_es_efectivo(): void
    {
        $producto = Producto::factory()->conStock(10)->create([
            'precio_venta' => 10,
        ]);

        $venta = $this->service->crear(
            items: [['producto_id' => $producto->id, 'cantidad' => 1]],
            metodoPago: 'tarjeta',
            montoRecibido: null,
            usuarioId: $this->usuario->id,
        );

        $this->assertNull($venta->cambio);
    }

    #[Test]
    public function anular_repone_el_stock_y_genera_el_asiento_contable_reverso(): void
    {
        $producto = Producto::factory()->conStock(10)->create([
            'precio_venta' => 15,
        ]);

        $venta = $this->service->crear(
            items: [['producto_id' => $producto->id, 'cantidad' => 4]],
            metodoPago: 'efectivo',
            montoRecibido: 100,
            usuarioId: $this->usuario->id,
        );

        $this->assertEquals(6, $producto->refresh()->stock);

        $ventaAnulada = $this->service->anular(
            venta: $venta,
            motivo: 'devolucion_producto',
            detalleMotivo: 'Cliente devolvió el producto',
            usuarioId: $this->usuario->id,
        );

        $this->assertEquals('anulado', $ventaAnulada->estado);
        $this->assertEquals(10, $producto->refresh()->stock);

        $this->assertDatabaseHas('mov_inventarios', [
            'producto_id' => $producto->id,
            'tipo' => 'devolucion',
            'cantidad' => 4,
        ]);

        $this->assertDatabaseHas('libro_diarios', [
            'venta_id' => $venta->id,
            'anulado' => true,
        ]);
    }

    #[Test]
    public function no_permite_anular_dos_veces_la_misma_venta(): void
    {
        $producto = Producto::factory()->conStock(10)->create();

        $venta = $this->service->crear(
            items: [['producto_id' => $producto->id, 'cantidad' => 1]],
            metodoPago: 'efectivo',
            montoRecibido: 100,
            usuarioId: $this->usuario->id,
        );

        $this->service->anular(
            $venta,
            'otro',
            null,
            $this->usuario->id
        );

        $this->expectException(ValidationException::class);

        $this->service->anular(
            $venta->refresh(),
            'otro',
            null,
            $this->usuario->id
        );
    }
}