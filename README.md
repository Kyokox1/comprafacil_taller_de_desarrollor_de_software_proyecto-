# CompraFácil ERP

Sistema web para la gestión de compras, inventario y ventas desarrollado como proyecto académico.

---

# Tecnologías utilizadas

## Backend

- PHP 8.3
- Laravel 13
- Laravel Sanctum
- PostgreSQL
- Composer

## Frontend

- React 18
- Vite
- Axios
- React Router DOM
- Recharts
- jsPDF
- jsPDF AutoTable

---

# Requisitos

Antes de ejecutar el proyecto se debe tener instalado:

- PHP 8.3 o superior
- Composer
- Node.js 20 o superior
- npm
- PostgreSQL 14 o superior
- Git (opcional)

---

# Estructura del proyecto

```
Proyecto/
│
├── comprafacil-backend/
│      Backend Laravel
│
└── comprafacil_frontend_v2/
       Frontend React + Vite
```

---

# Instalación

## Opción 1: Desde el archivo comprimido

Descomprima el archivo ZIP en cualquier ubicación.

## Opción 2: Desde GitHub

```bash
git clone https://github.com/Kyokox1/comprafacil_taller_de_desarrollor_de_software_proyecto-.git
```

---

# Configuración del Backend

Entrar a la carpeta

```bash
cd Proyecto/comprafacil-backend
```

Instalar dependencias

```bash
composer install
```

Copiar el archivo de configuración

Windows

```bash
copy .env.example .env
```

Linux / Mac

```bash
cp .env.example .env
```

Generar la llave de Laravel

```bash
php artisan key:generate
```

---

# Crear la Base de Datos PostgreSQL

Ingresar al cliente de PostgreSQL

```bash
psql -U postgres
```

Crear la base de datos

```sql
CREATE DATABASE comprafacil;
```

Salir de PostgreSQL

```sql
\q
```

---

# Configurar el archivo .env

Modificar los siguientes parámetros:

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=comprafacil
DB_USERNAME=postgres
DB_PASSWORD=TU_CONTRASEÑA
```

---

# Ejecutar Migraciones

```bash
php artisan migrate --seed
```

---

# Ejecutar el Backend

```bash
php artisan serve
```

Servidor:

```
http://127.0.0.1:8000
```

---

# Configuración del Frontend

Entrar a la carpeta

```bash
cd ../comprafacil_frontend_v2
```

Instalar dependencias

```bash
npm install
```

Si existe un archivo `.env`, configurar la URL del backend:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

---

# Ejecutar el Frontend

```bash
npm run dev
```

Generalmente estará disponible en

```
http://localhost:5173
```

---

# Flujo de ejecución

1. Iniciar PostgreSQL.
2. Ejecutar el Backend.

```bash
php artisan serve
```

3. Ejecutar el Frontend.

```bash
npm run dev
```

4. Abrir

```
http://localhost:5173
```

---

# Comandos útiles

Instalar dependencias PHP

```bash
composer install
```

Actualizar dependencias

```bash
composer update
```

Instalar dependencias Node

```bash
npm install
```

Compilar para producción

```bash
npm run build
```

Limpiar caché Laravel

```bash
php artisan optimize:clear
```

Ver rutas

```bash
php artisan route:list
```

Ejecutar migraciones

```bash
php artisan migrate
```

Reiniciar migraciones

```bash
php artisan migrate:fresh
```

---

# Credenciales

Las credenciales dependen de los datos registrados mediante migraciones o seeders.

En caso de utilizar seeders, ejecutar:

```bash
php artisan migrate --seed
```

---

# Solución de problemas

## Error de Composer

```bash
composer install
```

---

## Error de Node Modules

Eliminar la carpeta

```
node_modules
```

y ejecutar nuevamente

```bash
npm install
```

---

## Error de APP_KEY

```bash
php artisan key:generate
```

---

## Error de permisos

Ejecutar

```bash
php artisan optimize:clear
```

---

## Error de conexión a PostgreSQL

Verificar:

- PostgreSQL iniciado.
- Usuario y contraseña correctos.
- Base de datos creada.
- Puerto 5432 disponible.

---

# Autor

**Kevin Bejarano Ruiz**
