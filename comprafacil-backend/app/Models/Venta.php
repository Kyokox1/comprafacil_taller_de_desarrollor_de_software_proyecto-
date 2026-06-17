<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Venta extends Model
{
    use HasUuids;

    protected $table = 'ventas';

    protected $fillable = [
        'usuario_id',
        'fecha_venta',
        'subtotal',
        'iva',
        'total',
        'metodo_pago',
        'estado',
        'txn_codigo',
        'monto_recibido',
        'cambio',
        'motivo_anulacion',
        'anulado_at',
    ];

    protected function casts(): array
    {
        return [
            'fecha_venta' => 'datetime',
            'subtotal' => 'decimal:2',
            'iva' => 'decimal:2',
            'total' => 'decimal:2',
            'monto_recibido' => 'decimal:2',
            'cambio' => 'decimal:2',
            'anulado_at' => 'datetime',
        ];
    }

    // ─── Relaciones ─────────────────────────────────────────────────────
    public function usuario()
    {
        return $this->belongsTo(Usuario::class, 'usuario_id');
    }

    public function detalles()
    {
        return $this->hasMany(DetalleVenta::class, 'venta_id');
    }

    public function asientoContable()
    {
        return $this->hasOne(LibroDiario::class, 'venta_id');
    }

    // ─── Helpers ────────────────────────────────────────────────────────
    public function estaAnulada(): bool
    {
        return $this->estado === 'anulado';
    }

    public function cuentaDebito(): string
    {
        return match ($this->metodo_pago) {
            'efectivo' => '1101 — Caja (Efectivo)',
            'qr', 'tarjeta' => '1102 — Banco (QR/Digital)',
            default => '1101 — Caja (Efectivo)',
        };
    }
}