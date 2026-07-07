<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProductoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $productoId = $this->route('producto');

        return [
            'categoria_id' => ['sometimes', 'required', 'uuid', 'exists:categorias,id'],
            'proveedor_id' => ['nullable', 'uuid', 'exists:proveedores,id'],
            'nombre' => ['sometimes', 'required', 'string', 'max:150'],
            'sku' => ['sometimes', 'required', 'string', 'max:20', Rule::unique('productos', 'sku')->ignore($productoId)],
            'barcode' => ['nullable', 'string', 'max:20', Rule::unique('productos', 'barcode')->ignore($productoId)],
            'lote' => ['nullable', 'string', 'max:50'],
            'precio_venta' => ['sometimes', 'required', 'numeric', 'gt:0'],
            'precio_costo' => ['sometimes', 'required', 'numeric', 'gt:0'],
            'stock' => ['sometimes', 'required', 'integer', 'min:0'],
            'stock_minimo' => ['sometimes', 'required', 'integer', 'min:0'],
        ];
    }
}