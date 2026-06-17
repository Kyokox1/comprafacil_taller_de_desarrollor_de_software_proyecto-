<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class LibroDiario extends Model
{
    use HasUuids;

    protected $table = 'libro_diarios';

    protected $fillable = [
        'venta_id',
        'descripcion',
        'cuenta_debe',
        'monto_debe',
        'cuenta_haber',
        'monto_haber',
        'metodo_pago',
        'anulado',
        'fecha',
    ];

    protected function casts(): array
    {
        return [
            'monto_debe' => 'decimal:2',
            'monto_haber' => 'decimal:2',
            'anulado' => 'boolean',
            'fecha' => 'date',
        ];
    }

    // ─── Relaciones ─────────────────────────────────────────────────────
    public function venta()
    {
        return $this->belongsTo(Venta::class, 'venta_id');
    }
}