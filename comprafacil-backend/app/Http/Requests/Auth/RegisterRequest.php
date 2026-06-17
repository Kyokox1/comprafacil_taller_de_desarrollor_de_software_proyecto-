<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Solo un admin autenticado puede crear nuevos usuarios.
        // Si no hay nadie autenticado todavía (primer usuario del sistema),
        // se permite igual — ver nota en el controlador.
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:150', 'unique:usuarios,email'],
            'password' => ['required', 'confirmed', Password::min(6)],
            'rol' => ['required', 'in:admin,supervisor,cajero,inventario'],
            'sucursal' => ['nullable', 'string', 'max:50'],
        ];
    }

    public function messages(): array
    {
        return [
            'nombre.required' => 'El nombre es obligatorio.',
            'email.unique' => 'Ya existe un usuario registrado con ese correo.',
            'password.confirmed' => 'La confirmación de contraseña no coincide.',
            'rol.in' => 'El rol debe ser admin, supervisor, cajero o inventario.',
        ];
    }
}