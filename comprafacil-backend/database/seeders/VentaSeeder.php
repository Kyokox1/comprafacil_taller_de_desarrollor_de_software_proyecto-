<?php

namespace Database\Seeders;

use App\Models\Producto;
use App\Models\Usuario;
use App\Services\VentaService;
use Illuminate\Database\Seeder;

class VentaSeeder extends Seeder
{
    public function run(): void
    {
        $cajera = Usuario::where('email', 'maria.garcia@comprafacil.bo')->first();
        $servicio = app(VentaService::class);

        $leche = Producto::where('sku', 'LAC-001')->first();
        $pan = Producto::where('sku', 'PAN-012')->first();
        $agua = Producto::where('sku', 'BEB-023')->first();
        $pollo = Producto::where('sku', 'CAR-001')->first();

        // Venta 1 — efectivo, completada (replica TXN-2041 del mockData)
        $venta1 = $servicio->crear(
            items: [
                ['producto_id' => $leche->id, 'cantidad' => 2],
                ['producto_id' => $agua->id, 'cantidad' => 3],
            ],
            metodoPago: 'efectivo',
            montoRecibido: 100.00,
            usuarioId: $cajera->id,
        );

        // Venta 2 — QR, completada (replica TXN-2040)
        $venta2 = $servicio->crear(
            items: [
                ['producto_id' => $pollo->id, 'cantidad' => 1],
                ['producto_id' => $pan->id, 'cantidad' => 2],
            ],
            metodoPago: 'qr',
            montoRecibido: null,
            usuarioId: $cajera->id,
        );

        // Venta 3 — efectivo, completada (replica TXN-2039)
        $servicio->crear(
            items: [
                ['producto_id' => $agua->id, 'cantidad' => 5],
            ],
            metodoPago: 'efectivo',
            montoRecibido: 50.00,
            usuarioId: $cajera->id,
        );

        // Venta 4 — se anula a propósito (replica el caso TXN-2038 anulado del mockData)
        $venta4 = $servicio->crear(
            items: [
                ['producto_id' => $leche->id, 'cantidad' => 3],
            ],
            metodoPago: 'efectivo',
            montoRecibido: 50.00,
            usuarioId: $cajera->id,
        );

        $servicio->anular(
            venta: $venta4,
            motivo: 'producto_defectuoso',
            detalleMotivo: 'Cliente reportó envase dañado',
            usuarioId: $cajera->id,
        );
    }
}