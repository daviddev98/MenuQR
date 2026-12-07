# MenuQR

Frontend en **Next.js (App Router + TypeScript + Tailwind CSS + shadcn/ui)** para el generador y editor de menús digitales con código QR.

## Módulos

- `/login` — Inicio de sesión y registro.
- `/dashboard` — Panel principal con sidebar multi-restaurante.
- `/dashboard/menu` — Editor de categorías y platillos.
- `/dashboard/qr` — Generador y descarga de código QR (tarjeta PNG, PNG y SVG).
- `/dashboard/configuracion` y `/dashboard/restaurantes` — Gestión de múltiples restaurantes.
- `/menu/[slug]` — Carta pública interactiva.

## Backend

El API en C# + PostgreSQL se encuentra en el repositorio `MenuQR-API` (`NEXT_PUBLIC_API_URL=http://localhost:5050` en `.env.example`).

Para usar PostgreSQL desde el frontend, copia `.env.example` como `.env.local` y asegúrate de tener el API ejecutándose en `http://localhost:5050`. El API utiliza los scripts de `MenuQR-API/Database` y contiene los restaurantes `la-brasa-catracha` y `cafe-altura-masa`.

En una base nueva, registra primero el usuario desde `/login`, ejecuta `MenuQR-API/Database/03_seed_and_test_queries.sql` y luego usa **Restablecer demo** para recargar los datos desde el API. En modo API ese botón ya no carga `mock-data.ts`; vuelve a consultar PostgreSQL.

## Cómo ejecutar

```bash
npm install
npm run dev
```

Disponible en `http://localhost:3000`.
