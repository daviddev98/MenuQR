BEGIN;

TRUNCATE TABLE menuqr.qr_scans, menuqr.qr_configs, menuqr.menu_items,
	menuqr.categories, menuqr.restaurants, menuqr.users CASCADE;

INSERT INTO menuqr.users (id, full_name, email, password_hash)
SELECT
	md5('user-' || g)::uuid,
	'Usuario Demo ' || lpad(g::text, 2, '0'),
	'demo' || lpad(g::text, 2, '0') || '@menuqr.local',
	'$2b$12$menuqr.demo.password.hash.not.for.production'
FROM generate_series(1, 20) AS g;

INSERT INTO menuqr.restaurants (
	id, owner_id, name, slug, description, cuisine_type,
	primary_color, currency_code, currency_symbol, address, opening_hours
)
SELECT
	md5('restaurant-' || g)::uuid,
	md5('user-' || g)::uuid,
	'Restaurante Demo ' || lpad(g::text, 2, '0'),
	'restaurante-demo-' || lpad(g::text, 2, '0'),
	'Restaurante de prueba para validar el catálogo MenuQR.',
	CASE WHEN g % 2 = 0 THEN 'Cafetería' ELSE 'Cocina local' END,
	CASE WHEN g % 2 = 0 THEN '#0F766E' ELSE '#EA580C' END,
	'HNL', 'L', 'Dirección de prueba ' || g,
	'Lun - Dom: 08:00 - 22:00'
FROM generate_series(1, 20) AS g;

INSERT INTO menuqr.categories (id, restaurant_id, name, description, sort_order)
SELECT
	md5('category-' || r || '-' || c)::uuid,
	md5('restaurant-' || r)::uuid,
	CASE WHEN c = 1 THEN 'Entradas' ELSE 'Platos principales' END,
	'Categoría de prueba ' || c,
	c
FROM generate_series(1, 20) AS r
CROSS JOIN generate_series(1, 2) AS c;

INSERT INTO menuqr.menu_items (
	id, restaurant_id, category_id, name, description, price,
	is_available, is_featured, prep_time_minutes, sort_order, tag_codes
)
SELECT
	md5('item-' || r || '-' || i)::uuid,
	md5('restaurant-' || r)::uuid,
	md5('category-' || r || '-' || CASE WHEN i <= 3 THEN 1 ELSE 2 END)::uuid,
	'Platillo ' || lpad(r::text, 2, '0') || '-' || i,
	'Descripción de prueba del platillo ' || i,
	(75 + (i * 15) + r)::numeric(12,2),
	true,
	i = 1,
	10 + i,
	i,
	CASE WHEN i % 2 = 0 THEN ARRAY['vegetarian'] ELSE ARRAY['chef_pick'] END
FROM generate_series(1, 20) AS r
CROSS JOIN generate_series(1, 5) AS i;

INSERT INTO menuqr.qr_configs (
	id, restaurant_id, label, table_number, frame_text
)
SELECT
	md5('qr-' || r || '-' || t)::uuid,
	md5('restaurant-' || r)::uuid,
	'Mesa',
	t::text,
	'Escanea para ver el menú'
FROM generate_series(1, 20) AS r
CROSS JOIN generate_series(1, 3) AS t;

INSERT INTO menuqr.qr_scans (restaurant_id, qr_config_id, table_number, scanned_at, user_agent)
SELECT
	md5('restaurant-' || r)::uuid,
	md5('qr-' || r || '-' || t)::uuid,
	t::text,
	now() - (s || ' hours')::interval,
	'MenuQR seed browser'
FROM generate_series(1, 20) AS r
CROSS JOIN generate_series(1, 3) AS t
CROSS JOIN generate_series(1, 4) AS s;

UPDATE menuqr.qr_configs q
SET scan_count = counts.total_scans,
	updated_at = now()
FROM (
	SELECT qr_config_id, count(*) AS total_scans
	FROM menuqr.qr_scans
	WHERE qr_config_id IS NOT NULL
	GROUP BY qr_config_id
) AS counts
WHERE q.id = counts.qr_config_id;

COMMIT;
