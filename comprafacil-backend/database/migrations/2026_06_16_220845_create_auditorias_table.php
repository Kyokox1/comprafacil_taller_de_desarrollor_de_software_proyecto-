<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('auditorias', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('usuario_id')->references('id')->on('usuarios')->onDelete('restrict');
            $table->string('accion', 50);
            $table->string('modulo', 50);
            $table->text('detalle');
            $table->string('ip_address', 45);
            $table->enum('nivel', ['info', 'warning', 'error'])->default('info');
            $table->timestamp('timestamp')->useCurrent();
            $table->timestamps();

            $table->index('usuario_id');
            $table->index('modulo');
            $table->index('nivel');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('auditorias');
    }
};