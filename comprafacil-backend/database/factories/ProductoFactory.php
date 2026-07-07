<?php

namespace Database\Factories;

use App\Models\Categoria;
use App\Models\Producto;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Producto>
 */
class ProductoFactory extends Factory
{
    protected $model = Producto::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'categoria_id' => Categoria::factory(),
            'nombre' => fake()->unique()->words(2, true),
            'sku' => fake()->unique()->bothify('SKU-####'),
            'barcode' => fake()->unique()->ean13(),
            'precio_venta' => fake()->randomFloat(2, 5, 100),
            'precio_costo' => fake()->randomFloat(2, 2, 60),
            'stock' => 10,
            'stock_minimo' => 3,
            'estado' => 'activo',
        ];
    }

    public function conStock(int $stock): static
    {
        return $this->state(fn () => ['stock' => $stock]);
    }

    public function stockBajo(): static
    {
        return $this->state(fn () => ['stock' => 2, 'stock_minimo' => 5]);
    }

    public function agotado(): static
    {
        return $this->state(fn () => ['stock' => 0]);
    }

    public function deBaja(): static
    {
        return $this->state(fn () => ['estado' => 'baja']);
    }
}
