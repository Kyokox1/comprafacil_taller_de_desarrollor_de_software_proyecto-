<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('libro_diarios', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('venta_id')->nullable()->references('id')->on('ventas')->onDelete('set null');
            $table->string('descripcion', 255);
            $table->string('cuenta_debe', 100);
            $table->decimal('monto_debe', 10, 2);
            $table->string('cuenta_haber', 100);
            $table->decimal('monto_haber', 10, 2);
            $table->enum('metodo_pago', ['efectivo', 'qr', 'tarjeta']);
            $table->boolean('anulado')->default(false);
            $table->date('fecha')->useCurrent();
            $table->timestamps();

            $table->index('fecha');
            $table->index('venta_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('libro_diarios');
    }
};