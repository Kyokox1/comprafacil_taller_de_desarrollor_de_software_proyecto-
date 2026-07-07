<?php

namespace Tests\Feature;

use App\Models\Auditoria;
use App\Models\Usuario;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Cierra la brecha de cobertura encontrada en la Guía 8 (Tabla 3): el set de
 * pruebas original no cubría el nivel de severidad 'error' de
 * Auditoria::registrar(). Se usa un test Feature (no Unit puro) porque el
 * método depende de request()->ip() y auth()->id(), que requieren un
 * contexto de aplicación/HTTP simulado.
 */
class AuditoriaRegistrarTest extends TestCase
{
    use RefreshDatabase;

    /** @test */
    public function registra_un_evento_de_nivel_info_por_defecto()
    {
        $usuario = Usuario::factory()->create();
        $this->actingAs($usuario);

        $log = Auditoria::registrar('LOGIN', 'Auth', 'Inicio de sesión exitoso');

        $this->assertEquals('info', $log->nivel);
        $this->assertEquals($usuario->id, $log->usuario_id);
        $this->assertDatabaseHas('auditorias', [
            'accion' => 'LOGIN',
            'modulo' => 'Auth',
            'nivel' => 'info',
        ]);
    }

    /** @test */
    public function registra_un_evento_de_nivel_warning()
    {
        $usuario = Usuario::factory()->create();
        $this->actingAs($usuario);

        $log = Auditoria::registrar('LOW_STOCK_ALERT', 'Inventario', '5 productos bajo el stock mínimo', 'warning');

        $this->assertEquals('warning', $log->nivel);
    }

    /** @test */
    public function registra_un_evento_de_nivel_error_al_anular_una_venta()
    {
        $usuario = Usuario::factory()->create();
        $this->actingAs($usuario);

        $log = Auditoria::registrar('SALE_VOID', 'POS', 'Venta TXN-2050 anulada — Error en cobro', 'error');

        $this->assertEquals('error', $log->nivel);
        $this->assertDatabaseHas('auditorias', [
            'accion' => 'SALE_VOID',
            'nivel' => 'error',
        ]);
    }

    /** @test */
    public function registra_el_evento_sin_usuario_autenticado_usando_usuario_id_nulo()
    {
        // Caso límite: no hay usuario autenticado en el contexto (p. ej. un job en segundo plano)
        $log = Auditoria::registrar('SYSTEM_BACKUP', 'Sistema', 'Respaldo automático completado');

        $this->assertNull($log->usuario_id);
    }
}
