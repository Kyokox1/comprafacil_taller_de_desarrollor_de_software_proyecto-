<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ventas', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('usuario_id')->references('id')->on('usuarios')->onDelete('restrict');
            $table->timestamp('fecha_venta')->useCurrent();
            $table->decimal('subtotal', 10, 2);
            $table->decimal('iva', 10, 2);
            $table->decimal('total', 10, 2);
            $table->enum('metodo_pago', ['efectivo', 'qr', 'tarjeta']);
            $table->enum('estado', ['completado', 'anulado'])->default('completado');
            $table->string('txn_codigo', 20)->unique();
            $table->decimal('monto_recibido', 10, 2)->nullable();
            $table->decimal('cambio', 10, 2)->nullable();
            $table->string('motivo_anulacion', 255)->nullable();
            $table->timestamp('anulado_at')->nullable();
            $table->timestamps();

            $table->index('estado');
            $table->index('fecha_venta');
            $table->index('txn_codigo');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ventas');
    }
};