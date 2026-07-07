<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreProductoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'categoria_id' => ['required', 'uuid', 'exists:categorias,id'],
            'proveedor_id' => ['nullable', 'uuid', 'exists:proveedores,id'],
            'nombre' => ['required', 'string', 'max:150'],
            'sku' => ['required', 'string', 'max:20', 'unique:productos,sku'],
            'barcode' => ['nullable', 'string', 'max:20', 'unique:productos,barcode'],
            'lote' => ['nullable', 'string', 'max:50'],
            'precio_venta' => ['required', 'numeric', 'gt:0'],
            'precio_costo' => ['required', 'numeric', 'gt:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'stock_minimo' => ['required', 'integer', 'min:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'categoria_id.exists' => 'La categoría seleccionada no existe.',
            'proveedor_id.exists' => 'El proveedor seleccionado no existe.',
            'sku.unique' => 'Ya existe un producto con ese SKU.',
            'barcode.unique' => 'Ya existe un producto con ese código de barras.',
            'precio_venta.gt' => 'El precio de venta debe ser mayor a 0.',
            'precio_costo.gt' => 'El precio de costo debe ser mayor a 0.',
        ];
    }
}