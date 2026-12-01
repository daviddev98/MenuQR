-- =============================================================================
-- 01_schema.sql
-- Esquema normalizado (3FN) para Generador y Editor de Menús Digitales con QR
-- Base de datos: PostgreSQL (Supabase)
-- =============================================================================

-- Extensión para generación de UUIDs (generalmente habilitada por defecto en Supabase)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- 1. TABLA: profiles
-- Extiende auth.users de Supabase para almacenar datos del dueño/administrador
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.profiles IS 'Perfiles de usuarios administradores vinculados 1:1 con auth.users de Supabase.';

-- =============================================================================
-- 2. TABLA: restaurants
-- Relación 1:N con profiles (un usuario puede administrar múltiples restaurantes)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.restaurants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
    slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
    description TEXT,
    cuisine_type TEXT,
    logo_url TEXT,
    cover_url TEXT,
    primary_color TEXT NOT NULL DEFAULT '#EA580C' CHECK (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
    currency_code CHAR(3) NOT NULL DEFAULT 'HNL',
    currency_symbol TEXT NOT NULL DEFAULT 'L',
    phone TEXT,
    whatsapp TEXT,
    address TEXT,
    opening_hours TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.restaurants IS 'Restaurantes configurados por cada usuario. El campo slug se utiliza en la URL pública del código QR (/menu/[slug]).';

-- =============================================================================
-- 3. TABLA: menu_categories
-- Categorías del menú pertenecientes a un restaurante (Entradas, Platos Fuertes, etc.)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.menu_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (char_length(trim(name)) >= 1),
    description TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_menu_categories_restaurant_name UNIQUE (restaurant_id, name),
    -- Clave única compuesta para reforzar integridad referencial desde menu_items
    CONSTRAINT uq_menu_categories_id_restaurant UNIQUE (id, restaurant_id)
);

COMMENT ON TABLE public.menu_categories IS 'Categorías de menú por restaurante ordenables mediante sort_order.';

-- =============================================================================
-- 4. TABLA: menu_items
-- Platillos y bebidas del menú. La FK compuesta garantiza que un platillo
-- solo pertenezca a una categoría del mismo restaurante.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
    category_id UUID NOT NULL,
    name TEXT NOT NULL CHECK (char_length(trim(name)) >= 1),
    description TEXT,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    image_url TEXT,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    prep_time_minutes INTEGER CHECK (prep_time_minutes IS NULL OR prep_time_minutes > 0),
    sort_order INTEGER NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_menu_items_category_same_restaurant
        FOREIGN KEY (category_id, restaurant_id)
        REFERENCES public.menu_categories(id, restaurant_id)
        ON DELETE CASCADE
);

COMMENT ON TABLE public.menu_items IS 'Platillos y productos del menú digital con precio, disponibilidad, imagen y orden.';

-- =============================================================================
-- 5. TABLA: dietary_tags y tabla puente menu_item_tags (Relación M:N)
-- Permite asignar etiquetas dietéticas/informativas normalizadas a cada platillo
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.dietary_tags (
    id SMALLSERIAL PRIMARY KEY,
    code TEXT NOT NULL UNIQUE CHECK (code ~ '^[a-z0-9_]+$'),
    label TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#16A34A' CHECK (color ~ '^#[0-9A-Fa-f]{6}$')
);

COMMENT ON TABLE public.dietary_tags IS 'Catálogo normalizado de etiquetas dietéticas y descriptivas (Vegetariano, Picante, Sin Gluten, etc.).';

CREATE TABLE IF NOT EXISTS public.menu_item_tags (
    menu_item_id UUID NOT NULL REFERENCES public.menu_items(id) ON DELETE CASCADE,
    tag_id SMALLINT NOT NULL REFERENCES public.dietary_tags(id) ON DELETE CASCADE,
    PRIMARY KEY (menu_item_id, tag_id)
);

COMMENT ON TABLE public.menu_item_tags IS 'Tabla puente M:N entre platillos (menu_items) y etiquetas (dietary_tags).';

-- =============================================================================
-- 6. TABLA: qr_configs
-- Configuración visual del código QR y métricas básicas de escaneo por restaurante
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.qr_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
    label TEXT NOT NULL DEFAULT 'Menú Principal',
    table_number TEXT,
    fg_color TEXT NOT NULL DEFAULT '#111827' CHECK (fg_color ~ '^#[0-9A-Fa-f]{6}$'),
    bg_color TEXT NOT NULL DEFAULT '#FFFFFF' CHECK (bg_color ~ '^#[0-9A-Fa-f]{6}$'),
    include_frame BOOLEAN NOT NULL DEFAULT TRUE,
    frame_text TEXT NOT NULL DEFAULT 'Escanea para ver nuestro menú',
    scan_count BIGINT NOT NULL DEFAULT 0 CHECK (scan_count >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.qr_configs IS 'Configuraciones personalizadas de códigos QR y contador de escaneos por restaurante.';

-- =============================================================================
-- 7. ÍNDICES DE RENDIMIENTO
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_restaurants_owner_id
    ON public.restaurants (owner_id);

-- Índice parcial para acelerar la búsqueda pública de restaurantes activos por slug
CREATE INDEX IF NOT EXISTS idx_restaurants_slug_active
    ON public.restaurants (slug)
    WHERE is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_menu_categories_restaurant_order
    ON public.menu_categories (restaurant_id, sort_order);

CREATE INDEX IF NOT EXISTS idx_menu_items_restaurant_id
    ON public.menu_items (restaurant_id);

CREATE INDEX IF NOT EXISTS idx_menu_items_category_order
    ON public.menu_items (category_id, sort_order);

CREATE INDEX IF NOT EXISTS idx_menu_items_available_by_restaurant
    ON public.menu_items (restaurant_id, is_available)
    WHERE is_available = TRUE;

CREATE INDEX IF NOT EXISTS idx_menu_item_tags_tag_id
    ON public.menu_item_tags (tag_id);

CREATE INDEX IF NOT EXISTS idx_qr_configs_restaurant_id
    ON public.qr_configs (restaurant_id);

-- =============================================================================
-- 8. FUNCIONES Y TRIGGERS DE SOPORTE
-- =============================================================================

-- Función genérica para mantener actualizado updated_at en cada UPDATE
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_restaurants_updated_at ON public.restaurants;
CREATE TRIGGER trg_restaurants_updated_at
    BEFORE UPDATE ON public.restaurants
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_menu_categories_updated_at ON public.menu_categories;
CREATE TRIGGER trg_menu_categories_updated_at
    BEFORE UPDATE ON public.menu_categories
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_menu_items_updated_at ON public.menu_items;
CREATE TRIGGER trg_menu_items_updated_at
    BEFORE UPDATE ON public.menu_items
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_qr_configs_updated_at ON public.qr_configs;
CREATE TRIGGER trg_qr_configs_updated_at
    BEFORE UPDATE ON public.qr_configs
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Sincronización automática: al registrarse un usuario en Supabase Auth, crea su perfil
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
        NEW.email
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Función RPC segura para incrementar contador de escaneos desde la vista pública (/menu/[slug])
CREATE OR REPLACE FUNCTION public.increment_qr_scan(p_restaurant_slug TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    UPDATE public.qr_configs qc
    SET scan_count = qc.scan_count + 1
    FROM public.restaurants r
    WHERE qc.restaurant_id = r.id
      AND r.slug = p_restaurant_slug
      AND r.is_active = TRUE;
END;
$$;

GRANT EXECUTE ON FUNCTION public.increment_qr_scan(TEXT) TO anon, authenticated;

-- =============================================================================
-- 9. CATÁLOGO BASE DE ETIQUETAS DIETÉTICAS
-- =============================================================================
INSERT INTO public.dietary_tags (code, label, color)
VALUES
    ('vegetarian', 'Vegetariano', '#16A34A'),
    ('vegan', 'Vegano', '#15803D'),
    ('spicy', 'Picante', '#DC2626'),
    ('gluten_free', 'Sin Gluten', '#D97706'),
    ('chef_pick', 'Recomendado', '#7C3AED'),
    ('dairy_free', 'Sin Lácteos', '#0284C7')
ON CONFLICT (code) DO NOTHING;
