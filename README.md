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

## Cómo ejecutar

```bash
npm install
npm run dev
```

Disponible en `http://localhost:3000`.
