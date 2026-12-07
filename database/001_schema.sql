CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE SCHEMA IF NOT EXISTS menuqr;

CREATE TABLE IF NOT EXISTS menuqr.users (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	full_name varchar(120) NOT NULL CHECK (char_length(btrim(full_name)) >= 2),
	email varchar(255) NOT NULL UNIQUE,
	password_hash varchar(255) NOT NULL,
	avatar_url text,
	created_at timestamptz NOT NULL DEFAULT now(),
	CONSTRAINT users_email_lowercase CHECK (email = lower(email))
);

CREATE TABLE IF NOT EXISTS menuqr.restaurants (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	owner_id uuid NOT NULL REFERENCES menuqr.users(id) ON DELETE CASCADE,
	name varchar(120) NOT NULL CHECK (char_length(btrim(name)) >= 2),
	slug varchar(140) NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
	description text NOT NULL DEFAULT '',
	cuisine_type varchar(100) NOT NULL DEFAULT '',
	logo_url text,
	cover_url text,
	primary_color varchar(7) NOT NULL DEFAULT '#EA580C' CHECK (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
	currency_code char(3) NOT NULL DEFAULT 'HNL' CHECK (currency_code ~ '^[A-Z]{3}$'),
	currency_symbol varchar(5) NOT NULL DEFAULT 'L',
	phone varchar(30) NOT NULL DEFAULT '',
	whatsapp varchar(30) NOT NULL DEFAULT '',
	address varchar(240) NOT NULL DEFAULT '',
	opening_hours varchar(160) NOT NULL DEFAULT '',
	is_active boolean NOT NULL DEFAULT true,
	created_at timestamptz NOT NULL DEFAULT now(),
	updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS menuqr.categories (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	restaurant_id uuid NOT NULL REFERENCES menuqr.restaurants(id) ON DELETE CASCADE,
	name varchar(100) NOT NULL,
	description text NOT NULL DEFAULT '',
	sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
	is_active boolean NOT NULL DEFAULT true,
	created_at timestamptz NOT NULL DEFAULT now(),
	updated_at timestamptz NOT NULL DEFAULT now(),
	CONSTRAINT categories_restaurant_name_unique UNIQUE (restaurant_id, name)
);

CREATE TABLE IF NOT EXISTS menuqr.menu_items (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	restaurant_id uuid NOT NULL REFERENCES menuqr.restaurants(id) ON DELETE CASCADE,
	category_id uuid NOT NULL REFERENCES menuqr.categories(id) ON DELETE RESTRICT,
	name varchar(140) NOT NULL,
	description text NOT NULL DEFAULT '',
	price numeric(12,2) NOT NULL CHECK (price >= 0),
	image_url text,
	is_available boolean NOT NULL DEFAULT true,
	is_featured boolean NOT NULL DEFAULT false,
	prep_time_minutes smallint CHECK (prep_time_minutes IS NULL OR prep_time_minutes BETWEEN 0 AND 1440),
	sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
	tag_codes text[] NOT NULL DEFAULT '{}',
	created_at timestamptz NOT NULL DEFAULT now(),
	updated_at timestamptz NOT NULL DEFAULT now(),
	CONSTRAINT menu_items_restaurant_name_unique UNIQUE (restaurant_id, name)
);

CREATE TABLE IF NOT EXISTS menuqr.qr_configs (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	restaurant_id uuid NOT NULL REFERENCES menuqr.restaurants(id) ON DELETE CASCADE,
	label varchar(80) NOT NULL DEFAULT 'Mesa',
	table_number varchar(20) NOT NULL,
	fg_color varchar(7) NOT NULL DEFAULT '#000000' CHECK (fg_color ~ '^#[0-9A-Fa-f]{6}$'),
	bg_color varchar(7) NOT NULL DEFAULT '#FFFFFF' CHECK (bg_color ~ '^#[0-9A-Fa-f]{6}$'),
	include_frame boolean NOT NULL DEFAULT true,
	frame_text varchar(120) NOT NULL DEFAULT 'Escanea para ver nuestro menú',
	scan_count bigint NOT NULL DEFAULT 0 CHECK (scan_count >= 0),
	updated_at timestamptz NOT NULL DEFAULT now(),
	CONSTRAINT qr_configs_restaurant_table_unique UNIQUE (restaurant_id, table_number)
);

CREATE TABLE IF NOT EXISTS menuqr.qr_scans (
	id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	restaurant_id uuid NOT NULL REFERENCES menuqr.restaurants(id) ON DELETE CASCADE,
	qr_config_id uuid REFERENCES menuqr.qr_configs(id) ON DELETE SET NULL,
	table_number varchar(20),
	scanned_at timestamptz NOT NULL DEFAULT now(),
	user_agent text,
	CONSTRAINT qr_scans_table_number_not_empty CHECK (table_number IS NULL OR char_length(btrim(table_number)) > 0)
);

CREATE INDEX IF NOT EXISTS idx_restaurants_owner_id ON menuqr.restaurants(owner_id);
CREATE INDEX IF NOT EXISTS idx_categories_restaurant_order ON menuqr.categories(restaurant_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_menu_items_restaurant_available ON menuqr.menu_items(restaurant_id, is_available, sort_order);
CREATE INDEX IF NOT EXISTS idx_menu_items_category_order ON menuqr.menu_items(category_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_qr_scans_restaurant_date ON menuqr.qr_scans(restaurant_id, scanned_at DESC);
CREATE INDEX IF NOT EXISTS idx_qr_scans_qr_config ON menuqr.qr_scans(qr_config_id);
