# Guía de Base de Datos en Supabase

Esta carpeta contiene los scripts SQL listos para ejecutar en **Supabase** (PostgreSQL) para soportar el Generador y Editor de Menús Digitales con QR.

---

## 1. Modelo Relacional (3FN)

El esquema está normalizado en Tercera Forma Normal (3FN) y diseñado para arquitectura **multi-restaurante por usuario**:

- `auth.users` *(tabla nativa de Supabase)* ──(1:1)──▶ `public.profiles`
- `public.profiles` ──(1:N)──▶ `public.restaurants`
- `public.restaurants` ──(1:N)──▶ `public.menu_categories`
- `public.menu_categories` ──(1:N)──▶ `public.menu_items` *(con FK compuesta `(category_id, restaurant_id)` para impedir mezclar categorías entre restaurantes)*
- `public.menu_items` ◀──(M:N)──▶ `public.dietary_tags` *(a través de la tabla puente `public.menu_item_tags`)*
- `public.restaurants` ──(1:N)──▶ `public.qr_configs` *(personalización de QR y contador de escaneos)*

### Decisiones clave de Administración de BD
1. **Integridad referencial estricta**: todas las relaciones tienen `ON DELETE CASCADE` para evitar registros huérfanos, y `menu_items` incluye una clave foránea compuesta `(category_id, restaurant_id)` contra `menu_categories(id, restaurant_id)`.
2. **Restricciones de dominio (`CHECK`)**: precios no negativos (`price >= 0`), formato válido de `slug` para URLs públicas y validación hexadecimal de colores (`#RRGGBB`).
3. **Índices estratégicos**: índices en todas las claves foráneas, índices compuestos `(restaurant_id, sort_order)` para ordenamiento y un **índice parcial** en `restaurants(slug) WHERE is_active = TRUE` para optimizar la carga pública al escanear un QR.
4. **Row Level Security (RLS)**: cada usuario autenticado solo puede crear, editar o eliminar sus propios restaurantes y menús (`auth.uid() = owner_id`), mientras que el rol `anon` solo puede leer restaurantes y categorías activas.
5. **Conteo seguro de escaneos**: la función RPC `public.increment_qr_scan(p_restaurant_slug)` usa `SECURITY DEFINER` para permitir incrementar `scan_count` desde la vista pública sin exponer permisos `UPDATE` al público.

---

## 2. Orden de Ejecución en Supabase

1. Ingresa a tu proyecto en [Supabase Dashboard](https://supabase.com/dashboard).
2. Ve al menú lateral izquierdo y abre **SQL Editor**.
3. Crea una nueva consulta (**New query**) y ejecuta los scripts en este orden exacto:

| Paso | Archivo | Descripción |
| :--- | :--- | :--- |
| 1 | `01_schema.sql` | Crea tablas, restricciones, índices, triggers (`updated_at`, `handle_new_user`), función RPC y catálogo `dietary_tags`. |
| 2 | `02_rls_policies.sql` | Habilita RLS en todas las tablas y crea las políticas de acceso por propietario y lectura pública. |
| 3 | `03_seed_demo.sql` *(opcional)* | Inserta 2 restaurantes de ejemplo con categorías, platillos, etiquetas y QR. Requiere crear un usuario en **Authentication → Users** y pegar su UUID en `v_owner_id`. |

---

## 3. Cómo conectar el proyecto Next.js a Supabase después del demo

Actualmente la aplicación inicia en **Modo Demo interactivo** usando datos de prueba guardados en `localStorage` (para que puedas probar Login, múltiples restaurantes, edición de menú, QR y menú público inmediatamente).

Cuando quieras activar Supabase real:

1. Copia `.env.example` a `.env.local` en la raíz del proyecto:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key-publica
   NEXT_PUBLIC_DATA_MODE=supabase
   ```
2. Reinicia el servidor de desarrollo (`npm run dev`).
3. El cliente configurado en `src/lib/supabase/client.ts` y la capa de repositorio en `src/lib/data/` ya incluyen la estructura y consultas preparadas para trabajar contra las tablas definidas en `01_schema.sql`.
