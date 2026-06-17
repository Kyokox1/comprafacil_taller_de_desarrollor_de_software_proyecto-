<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Auditoria extends Model
{
    use HasUuids;

    protected $table = 'auditorias';

    protected $fillable = [
        'usuario_id',
        'accion',
        'modulo',
        'detalle',
        'ip_address',
        'nivel',
        'timestamp',
    ];

    protected function casts(): array
    {
        return [
            'timestamp' => 'datetime',
        ];
    }

    // ─── Relaciones ─────────────────────────────────────────────────────
    public function usuario()
    {
        return $this->belongsTo(Usuario::class, 'usuario_id');
    }

    // ─── Helper estático para registrar logs fácilmente ────────────────
    public static function registrar(string $accion, string $modulo, string $detalle, string $nivel = 'info'): self
    {
        return self::create([
            'usuario_id' => auth()->id(),
            'accion' => $accion,
            'modulo' => $modulo,
            'detalle' => $detalle,
            'ip_address' => request()->ip(),
            'nivel' => $nivel,
            'timestamp' => now(),
        ]);
    }
}