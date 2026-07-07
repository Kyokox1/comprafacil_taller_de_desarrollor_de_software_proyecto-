<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Usuario extends Authenticatable
{
    use HasApiTokens, HasFactory, HasUuids, Notifiable;

    protected $table = 'usuarios';

    protected $fillable = [
        'nombre',
        'email',
        'password',
        'rol',
        'activo',
        'sucursal',
        'last_login',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'activo' => 'boolean',
            'last_login' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // ─── Relaciones ─────────────────────────────────────────────────────
    public function ventas()
    {
        return $this->hasMany(Venta::class, 'usuario_id');
    }

    public function movimientosInventario()
    {
        return $this->hasMany(MovInventario::class, 'usuario_id');
    }

    public function auditorias()
    {
        return $this->hasMany(Auditoria::class, 'usuario_id');
    }

    // ─── Helpers de Rol ─────────────────────────────────────────────────
    public function esAdmin(): bool
    {
        return $this->rol === 'admin';
    }

    public function esSupervisor(): bool
    {
        return $this->rol === 'supervisor';
    }
}