<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('productos', function (Blueprint $table) {
            // nullOnDelete: si se elimina un proveedor, el producto no se borra,
            // simplemente queda sin proveedor asignado.
            $table->foreignUuid('proveedor_id')->nullable()
                ->after('categoria_id')
                ->constrained('proveedores')
                ->nullOnDelete();

            // El número de lote suele asociarse al proveedor que entregó ese lote.
            $table->string('lote', 50)->nullable()->after('barcode');

            $table->index('proveedor_id');
            $table->index('lote');
        });
    }

    public function down(): void
    {
        Schema::table('productos', function (Blueprint $table) {
            $table->dropForeign(['proveedor_id']);
            $table->dropIndex(['proveedor_id']);
            $table->dropIndex(['lote']);
            $table->dropColumn(['proveedor_id', 'lote']);
        });
    }
};
