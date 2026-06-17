<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class MovInventario extends Model
{
    use HasUuids;

    protected $table = 'mov_inventarios';

    protected $fillable = [
        'producto_id',
        'usuario_id',
        'tipo',
        'cantidad',
        'stock_antes',
        'stock_despues',
        'referencia',
        'nota',
        'fecha',
    ];

    protected function casts(): array
    {
        return [
            'cantidad' => 'integer',
            'stock_antes' => 'integer',
            'stock_despues' => 'integer',
            'fecha' => 'datetime',
        ];
    }

    // ─── Relaciones ─────────────────────────────────────────────────────
    public function producto()
    {
        return $this->belongsTo(Producto::class, 'producto_id');
    }

    public function usuario()
    {
        return $this->belongsTo(Usuario::class, 'usuario_id');
    }
}