# MenuQR Studio — Generador y Editor de Menús Digitales con QR

Aplicación web construida con **Next.js (App Router + TypeScript)**, **Tailwind CSS**, **shadcn/ui** y diseñada para backend en **Supabase (PostgreSQL + Auth + RLS)**.

## Funcionalidades incluidas en el demo

1. **Login y Registro (`/login`)**:
   - Inicio de sesión con credenciales de prueba (`admin@menuqr.demo` / `demo1234`) y creación de nuevas cuentas demo.
2. **Main con Sidebar (`/dashboard`)**:
   - Selector **multi-restaurante** en el sidebar para administrar varios restaurantes por usuario.
   - Resumen con métricas de platillos, categorías, restaurantes y escaneos QR.
3. **Editor de Menú (`/dashboard/menu`)**:
   - CRUD completo de categorías (con ordenamiento y visibilidad) y platillos (precio, foto, tiempo de preparación, etiquetas dietéticas, disponibilidad y destacados).
4. **Generador de Código QR (`/dashboard/qr`)**:
   - Generación en tiempo real del QR apuntando a `/menu/[slug]` (con soporte opcional por mesa `?mesa=5`).
   - Descarga como **Tarjeta QR lista para compartir/imprimir (PNG)**, **Solo QR (PNG)** y **Vector (SVG)**.
5. **Configuraciones de Restaurante (`/dashboard/configuracion` y `/dashboard/restaurantes`)**:
   - Gestión de múltiples restaurantes, slug público, color de marca, moneda, portada, logotipo, horarios y contacto.
6. **Vista Pública del Menú (`/menu/[slug]`)**:
   - Carta móvil interactiva con búsqueda, pestañas por categoría, filtros dietéticos y detalle de platillo.

## Scripts de Base de Datos (Supabase)

Consulta la carpeta `supabase/`:
- `supabase/01_schema.sql`: Esquema normalizado (3FN), restricciones, índices, triggers y función RPC de escaneos.
- `supabase/02_rls_policies.sql`: Políticas Row Level Security (RLS) multi-tenant y lectura pública segura.
- `supabase/03_seed_demo.sql`: Datos semilla opcionales para probar en Supabase.
- `supabase/GUIA_SUPABASE.md`: Guía paso a paso para ejecutar los scripts y conectar `.env.local`.

## Cómo ejecutar localmente

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.
