<?php

namespace Database\Factories;

use App\Models\Usuario;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

/**
 * @extends Factory<Usuario>
 */
class UsuarioFactory extends Factory
{
    protected $model = Usuario::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'nombre' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'password' => Hash::make('demo1234'),
            'rol' => 'cajero',
            'activo' => true,
            'sucursal' => 'Central',
            'last_login' => null,
        ];
    }

    public function admin(): static
    {
        return $this->state(fn () => ['rol' => 'admin']);
    }

    public function supervisor(): static
    {
        return $this->state(fn () => ['rol' => 'supervisor']);
    }

    public function inventario(): static
    {
        return $this->state(fn () => ['rol' => 'inventario']);
    }

    public function inactivo(): static
    {
        return $this->state(fn () => ['activo' => false]);
    }
}
