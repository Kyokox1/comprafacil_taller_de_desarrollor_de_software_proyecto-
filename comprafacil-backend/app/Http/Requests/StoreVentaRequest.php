<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreVentaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'metodo_pago' => ['required', 'in:efectivo,qr,tarjeta'],
            'monto_recibido' => ['nullable', 'numeric', 'min:0'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.producto_id' => ['required', 'uuid', 'exists:productos,id'],
            'items.*.cantidad' => ['required', 'integer', 'min:1'],
        ];
    }

    public function messages(): array
    {
        return [
            'items.required' => 'El carrito no puede estar vacío.',
            'items.min' => 'Debe incluir al menos un producto en la venta.',
            'items.*.producto_id.exists' => 'Uno de los productos seleccionados no existe.',
            'items.*.cantidad.min' => 'La cantidad debe ser al menos 1.',
            'metodo_pago.in' => 'El método de pago debe ser efectivo, qr o tarjeta.',
        ];
    }
}