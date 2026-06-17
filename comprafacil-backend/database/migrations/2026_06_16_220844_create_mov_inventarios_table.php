<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mov_inventarios', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('producto_id')->references('id')->on('productos')->onDelete('restrict');
            $table->foreignUuid('usuario_id')->references('id')->on('usuarios')->onDelete('restrict');
            $table->enum('tipo', ['entrada', 'venta', 'ajuste', 'devolucion']);
            $table->integer('cantidad');
            $table->integer('stock_antes');
            $table->integer('stock_despues');
            $table->string('referencia', 50)->nullable();
            $table->string('nota', 255)->nullable();
            $table->timestamp('fecha')->useCurrent();
            $table->timestamps();

            $table->index('producto_id');
            $table->index('tipo');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mov_inventarios');
    }
};