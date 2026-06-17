<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('productos', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('categoria_id')->references('id')->on('categorias')->onDelete('restrict');
            $table->string('nombre', 150);
            $table->string('sku', 20)->unique();
            $table->string('barcode', 20)->nullable()->unique();
            $table->decimal('precio_venta', 10, 2);
            $table->decimal('precio_costo', 10, 2);
            $table->integer('stock')->default(0);
            $table->integer('stock_minimo')->default(0);
            $table->enum('estado', ['activo', 'baja'])->default('activo');
            $table->timestamps();

            $table->index('estado');
            $table->index('sku');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('productos');
    }
};