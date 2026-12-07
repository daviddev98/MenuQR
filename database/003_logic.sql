CREATE OR REPLACE FUNCTION menuqr.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
	NEW.updated_at = now();
	RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_restaurants_updated_at ON menuqr.restaurants;
CREATE TRIGGER trg_restaurants_updated_at
BEFORE UPDATE ON menuqr.restaurants
FOR EACH ROW EXECUTE FUNCTION menuqr.set_updated_at();

DROP TRIGGER IF EXISTS trg_categories_updated_at ON menuqr.categories;
CREATE TRIGGER trg_categories_updated_at
BEFORE UPDATE ON menuqr.categories
FOR EACH ROW EXECUTE FUNCTION menuqr.set_updated_at();

DROP TRIGGER IF EXISTS trg_menu_items_updated_at ON menuqr.menu_items;
CREATE TRIGGER trg_menu_items_updated_at
BEFORE UPDATE ON menuqr.menu_items
FOR EACH ROW EXECUTE FUNCTION menuqr.set_updated_at();

CREATE OR REPLACE FUNCTION menuqr.increment_qr_scan_count()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
	IF NEW.qr_config_id IS NOT NULL THEN
		UPDATE menuqr.qr_configs
		SET scan_count = scan_count + 1,
			updated_at = now()
		WHERE id = NEW.qr_config_id;
	END IF;
	RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_qr_scans_increment_count ON menuqr.qr_scans;
CREATE TRIGGER trg_qr_scans_increment_count
AFTER INSERT ON menuqr.qr_scans
FOR EACH ROW EXECUTE FUNCTION menuqr.increment_qr_scan_count();

CREATE OR REPLACE FUNCTION menuqr.register_qr_scan(
	p_qr_config_id uuid,
	p_user_agent text DEFAULT NULL
)
RETURNS bigint
LANGUAGE plpgsql
AS $$
DECLARE
	v_restaurant_id uuid;
	v_table_number varchar(20);
	v_scan_count bigint;
BEGIN
	SELECT restaurant_id, table_number
	INTO v_restaurant_id, v_table_number
	FROM menuqr.qr_configs
	WHERE id = p_qr_config_id;

	IF v_restaurant_id IS NULL THEN
		RAISE EXCEPTION 'No existe la configuración QR %', p_qr_config_id;
	END IF;

	INSERT INTO menuqr.qr_scans (restaurant_id, qr_config_id, table_number, user_agent)
	VALUES (v_restaurant_id, p_qr_config_id, v_table_number, p_user_agent);

	SELECT scan_count INTO v_scan_count
	FROM menuqr.qr_configs
	WHERE id = p_qr_config_id;

	RETURN v_scan_count;
END;
$$;

CREATE OR REPLACE VIEW menuqr.v_public_menu AS
SELECT
	r.slug,
	r.name AS restaurant_name,
	r.is_active AS restaurant_is_active,
	c.id AS category_id,
	c.name AS category_name,
	c.sort_order AS category_order,
	i.id AS item_id,
	i.name AS item_name,
	i.description AS item_description,
	i.price,
	i.is_available,
	i.is_featured,
	i.sort_order AS item_order
FROM menuqr.restaurants r
JOIN menuqr.categories c ON c.restaurant_id = r.id AND c.is_active
JOIN menuqr.menu_items i ON i.category_id = c.id AND i.is_available;

CREATE OR REPLACE VIEW menuqr.v_restaurant_dashboard AS
SELECT
	r.id AS restaurant_id,
	r.name AS restaurant_name,
	u.full_name AS owner_name,
	count(DISTINCT c.id) AS category_count,
	count(DISTINCT i.id) AS item_count,
	count(DISTINCT i.id) FILTER (WHERE i.is_available) AS available_item_count,
	count(DISTINCT q.id) AS qr_count,
	coalesce(sum(q.scan_count), 0) AS total_scans
FROM menuqr.restaurants r
JOIN menuqr.users u ON u.id = r.owner_id
LEFT JOIN menuqr.categories c ON c.restaurant_id = r.id
LEFT JOIN menuqr.menu_items i ON i.restaurant_id = r.id
LEFT JOIN menuqr.qr_configs q ON q.restaurant_id = r.id
GROUP BY r.id, r.name, u.full_name;

CREATE OR REPLACE VIEW menuqr.v_qr_scan_report AS
SELECT
	r.name AS restaurant_name,
	q.table_number,
	count(s.id) AS scans_last_30_days,
	max(s.scanned_at) AS last_scan_at
FROM menuqr.restaurants r
JOIN menuqr.qr_configs q ON q.restaurant_id = r.id
LEFT JOIN menuqr.qr_scans s
	ON s.qr_config_id = q.id
	AND s.scanned_at >= now() - interval '30 days'
GROUP BY r.name, q.table_number;

CREATE OR REPLACE VIEW menuqr.v_menu_price_report AS
SELECT
	r.name AS restaurant_name,
	c.name AS category_name,
	count(i.id) AS item_count,
	round(avg(i.price), 2) AS average_price,
	min(i.price) AS minimum_price,
	max(i.price) AS maximum_price
FROM menuqr.restaurants r
JOIN menuqr.categories c ON c.restaurant_id = r.id
JOIN menuqr.menu_items i ON i.category_id = c.id
GROUP BY r.name, c.name;

CREATE OR REPLACE VIEW menuqr.v_availability_report AS
SELECT
	r.name AS restaurant_name,
	count(i.id) AS total_items,
	count(i.id) FILTER (WHERE i.is_available) AS available_items,
	count(i.id) FILTER (WHERE NOT i.is_available) AS unavailable_items,
	round(100.0 * count(i.id) FILTER (WHERE i.is_available) / NULLIF(count(i.id), 0), 2) AS availability_percentage
FROM menuqr.restaurants r
JOIN menuqr.menu_items i ON i.restaurant_id = r.id
GROUP BY r.name;

CREATE OR REPLACE VIEW menuqr.v_owner_restaurant_totals AS
SELECT
	u.email,
	u.full_name,
	count(r.id) AS restaurant_count,
	count(r.id) FILTER (WHERE r.is_active) AS active_restaurant_count,
	coalesce(sum(q.scan_count), 0) AS total_scans
FROM menuqr.users u
LEFT JOIN menuqr.restaurants r ON r.owner_id = u.id
LEFT JOIN menuqr.qr_configs q ON q.restaurant_id = r.id
GROUP BY u.id, u.email, u.full_name;
