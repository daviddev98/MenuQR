# Base de datos MenuQR

Scripts PostgreSQL para la plataforma de menús digitales interactivos con código QR.

## Requisitos

- PostgreSQL 14 o superior.
- `psql` disponible en el PATH o una herramienta como pgAdmin.
- Una base de datos vacía, por ejemplo `menuqr_db`.

Estos scripts no modifican el API en C# ni dependen de él para crear el esquema.

## Instalación desde cero

Desde la carpeta raíz del proyecto:

```powershell
createdb -U postgres menuqr_db
psql -U postgres -d menuqr_db -f database/001_schema.sql
psql -U postgres -d menuqr_db -f database/002_seed.sql
psql -U postgres -d menuqr_db -f database/003_logic.sql
```

Con una conexión remota se puede agregar `-h HOST -p PUERTO` a cada comando.

`002_seed.sql` está pensado para una base de pruebas: elimina los datos del esquema `menuqr` y los vuelve a insertar. No se debe ejecutar en producción.

## Restauración

Para reconstruir el esquema en una base existente de pruebas:

```powershell
psql -U postgres -d menuqr_db -f database/001_schema.sql
psql -U postgres -d menuqr_db -f database/002_seed.sql
psql -U postgres -d menuqr_db -f database/003_logic.sql
```

Los scripts de esquema y lógica son idempotentes. El seed reemplaza los datos de prueba para garantizar resultados reproducibles.

## Validación de la instalación

```sql
SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_schema = 'menuqr'
ORDER BY table_name;

SELECT 'users' AS table_name, count(*) FROM menuqr.users
UNION ALL SELECT 'restaurants', count(*) FROM menuqr.restaurants
UNION ALL SELECT 'categories', count(*) FROM menuqr.categories
UNION ALL SELECT 'menu_items', count(*) FROM menuqr.menu_items
UNION ALL SELECT 'qr_configs', count(*) FROM menuqr.qr_configs
UNION ALL SELECT 'qr_scans', count(*) FROM menuqr.qr_scans;

SELECT * FROM menuqr.v_restaurant_dashboard LIMIT 5;
SELECT * FROM menuqr.v_qr_scan_report ORDER BY scans_last_30_days DESC LIMIT 10;
SELECT * FROM menuqr.v_menu_price_report ORDER BY average_price DESC LIMIT 10;
```

Para probar la función y el trigger de escaneos:

```sql
SELECT menuqr.register_qr_scan(
	(SELECT id FROM menuqr.qr_configs ORDER BY updated_at LIMIT 1),
	'manual validation'
);
```

## Requisitos cubiertos

### 1. Claves, relaciones y validaciones en la base de datos — COMPLETADO

`001_schema.sql` define:

- Claves primarias para todas las tablas.
- Claves foráneas entre usuarios, restaurantes, categorías, platillos, QR y escaneos.
- `ON DELETE CASCADE`, `RESTRICT` y `SET NULL` según la dependencia de los datos.
- Campos obligatorios con `NOT NULL`.
- Valores únicos para email, slug, nombres por restaurante y mesa por restaurante.
- Valores por defecto para fechas, estados, precios auxiliares y configuración QR.
- Rangos con `CHECK` para precios, colores hexadecimales, tiempos, órdenes y contadores.
- Índices para búsquedas por propietario, restaurante, categoría y fecha de escaneo.

### 2. Datos de prueba — COMPLETADO

`002_seed.sql` genera datos relacionados y reproducibles:

- 20 usuarios.
- 20 restaurantes.
- 40 categorías.
- 100 platillos.
- 60 configuraciones QR.
- 240 escaneos.

Por tanto, las tablas principales superan el mínimo de 20 registros.

### 3. Lógica en la base de datos — COMPLETADO

`003_logic.sql` contiene más de tres elementos:

- Triggers para actualizar automáticamente `updated_at`.
- Trigger para incrementar `scan_count` al insertar un escaneo.
- Función `menuqr.register_qr_scan(...)` para registrar escaneos de forma segura.
- Vista `v_public_menu` para consultar el menú público disponible.
- Vista `v_restaurant_dashboard` para totales del dashboard.
- Vistas adicionales para reportes de escaneos, precios, disponibilidad y totales por propietario.

### 4. Consultas con varias tablas y agrupaciones — COMPLETADO

Las vistas `v_restaurant_dashboard`, `v_qr_scan_report`, `v_menu_price_report`, `v_availability_report` y `v_owner_restaurant_totals` combinan dos o más tablas y utilizan `GROUP BY`, `COUNT`, `SUM`, `AVG`, `MIN`, `MAX` o filtros agregados.

### 5. Reportes útiles — COMPLETADO

Se incluyen al menos estos reportes listos para consumir desde una herramienta SQL o desde el API posteriormente:

- `menuqr.v_qr_scan_report`: escaneos por restaurante y mesa, total del último mes y último acceso.
- `menuqr.v_menu_price_report`: cantidad de platillos y precios mínimo, máximo y promedio por categoría.
- `menuqr.v_availability_report`: disponibilidad porcentual de platillos por restaurante.
- `menuqr.v_restaurant_dashboard`: resumen operativo de categorías, platillos, QR y escaneos.

### 6. CRUD desde la aplicación — NO DECLARADO COMO COMPLETADO

El frontend actual tiene operaciones CRUD en modo demo y el cliente HTTP contiene rutas CRUD, pero no se modificó el API en C# ni se conectaron estos scripts a endpoints nuevos. Para declarar este requisito completamente terminado, el API debe apuntar a estas tablas y probar altas, consultas, modificaciones y eliminaciones.

## Decisiones de eficiencia

- Se agregaron índices en las columnas usadas por relaciones, filtros y reportes.
- Los reportes usan agregaciones en la base de datos en lugar de cargar todos los registros en el frontend.
- Los triggers evitan que la aplicación tenga que mantener manualmente `updated_at` y `scan_count`.
- Las vistas limitan los campos de salida y centralizan consultas repetidas.
- Los conteos usan `FILTER` y `NULLIF` para evitar divisiones inválidas y calcular disponibilidad correctamente.
