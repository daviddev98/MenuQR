-- =============================================================================
-- 02_rls_policies.sql
-- Políticas de Row Level Security (RLS) para Supabase
-- Garantiza aislamiento multitenant (cada usuario solo gestiona sus restaurantes)
-- y lectura pública segura únicamente de menús activos.
-- =============================================================================

-- 1. Habilitar RLS en todas las tablas del esquema public
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dietary_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_item_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qr_configs ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- POLÍTICAS: profiles
-- =============================================================================
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
    ON public.profiles
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- =============================================================================
-- POLÍTICAS: restaurants
-- =============================================================================
-- Lectura pública para clientes que escanean el QR (solo restaurantes activos)
DROP POLICY IF EXISTS "restaurants_select_public_active" ON public.restaurants;
CREATE POLICY "restaurants_select_public_active"
    ON public.restaurants
    FOR SELECT
    TO anon, authenticated
    USING (is_active = TRUE);

-- El dueño siempre puede ver todos sus restaurantes (activos o inactivos)
DROP POLICY IF EXISTS "restaurants_select_owner" ON public.restaurants;
CREATE POLICY "restaurants_select_owner"
    ON public.restaurants
    FOR SELECT
    TO authenticated
    USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS "restaurants_insert_owner" ON public.restaurants;
CREATE POLICY "restaurants_insert_owner"
    ON public.restaurants
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "restaurants_update_owner" ON public.restaurants;
CREATE POLICY "restaurants_update_owner"
    ON public.restaurants
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = owner_id)
    WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "restaurants_delete_owner" ON public.restaurants;
CREATE POLICY "restaurants_delete_owner"
    ON public.restaurants
    FOR DELETE
    TO authenticated
    USING (auth.uid() = owner_id);

-- =============================================================================
-- POLÍTICAS: menu_categories
-- =============================================================================
-- Lectura pública de categorías activas de restaurantes activos
DROP POLICY IF EXISTS "menu_categories_select_public" ON public.menu_categories;
CREATE POLICY "menu_categories_select_public"
    ON public.menu_categories
    FOR SELECT
    TO anon, authenticated
    USING (
        is_active = TRUE
        AND EXISTS (
            SELECT 1
            FROM public.restaurants r
            WHERE r.id = menu_categories.restaurant_id
              AND r.is_active = TRUE
        )
    );

-- CRUD completo solo para el propietario del restaurante
DROP POLICY IF EXISTS "menu_categories_all_owner" ON public.menu_categories;
CREATE POLICY "menu_categories_all_owner"
    ON public.menu_categories
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1
            FROM public.restaurants r
            WHERE r.id = menu_categories.restaurant_id
              AND r.owner_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1
            FROM public.restaurants r
            WHERE r.id = menu_categories.restaurant_id
              AND r.owner_id = auth.uid()
        )
    );

-- =============================================================================
-- POLÍTICAS: menu_items
-- =============================================================================
-- Lectura pública de platillos pertenecientes a categorías y restaurantes activos
DROP POLICY IF EXISTS "menu_items_select_public" ON public.menu_items;
CREATE POLICY "menu_items_select_public"
    ON public.menu_items
    FOR SELECT
    TO anon, authenticated
    USING (
        EXISTS (
            SELECT 1
            FROM public.restaurants r
            JOIN public.menu_categories mc
              ON mc.id = menu_items.category_id
             AND mc.restaurant_id = r.id
            WHERE r.id = menu_items.restaurant_id
              AND r.is_active = TRUE
              AND mc.is_active = TRUE
        )
    );

-- CRUD completo solo para el propietario del restaurante
DROP POLICY IF EXISTS "menu_items_all_owner" ON public.menu_items;
CREATE POLICY "menu_items_all_owner"
    ON public.menu_items
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1
            FROM public.restaurants r
            WHERE r.id = menu_items.restaurant_id
              AND r.owner_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1
            FROM public.restaurants r
            WHERE r.id = menu_items.restaurant_id
              AND r.owner_id = auth.uid()
        )
    );

-- =============================================================================
-- POLÍTICAS: dietary_tags (catálogo de solo lectura para usuarios/clientes)
-- =============================================================================
DROP POLICY IF EXISTS "dietary_tags_select_all" ON public.dietary_tags;
CREATE POLICY "dietary_tags_select_all"
    ON public.dietary_tags
    FOR SELECT
    TO anon, authenticated
    USING (TRUE);

-- =============================================================================
-- POLÍTICAS: menu_item_tags
-- =============================================================================
DROP POLICY IF EXISTS "menu_item_tags_select_public" ON public.menu_item_tags;
CREATE POLICY "menu_item_tags_select_public"
    ON public.menu_item_tags
    FOR SELECT
    TO anon, authenticated
    USING (
        EXISTS (
            SELECT 1
            FROM public.menu_items mi
            JOIN public.restaurants r ON r.id = mi.restaurant_id
            WHERE mi.id = menu_item_tags.menu_item_id
              AND r.is_active = TRUE
        )
    );

DROP POLICY IF EXISTS "menu_item_tags_all_owner" ON public.menu_item_tags;
CREATE POLICY "menu_item_tags_all_owner"
    ON public.menu_item_tags
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1
            FROM public.menu_items mi
            JOIN public.restaurants r ON r.id = mi.restaurant_id
            WHERE mi.id = menu_item_tags.menu_item_id
              AND r.owner_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1
            FROM public.menu_items mi
            JOIN public.restaurants r ON r.id = mi.restaurant_id
            WHERE mi.id = menu_item_tags.menu_item_id
              AND r.owner_id = auth.uid()
        )
    );

-- =============================================================================
-- POLÍTICAS: qr_configs
-- =============================================================================
-- Solo el propietario gestiona sus configuraciones QR; los clientes usan RPC increment_qr_scan()
DROP POLICY IF EXISTS "qr_configs_all_owner" ON public.qr_configs;
CREATE POLICY "qr_configs_all_owner"
    ON public.qr_configs
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1
            FROM public.restaurants r
            WHERE r.id = qr_configs.restaurant_id
              AND r.owner_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1
            FROM public.restaurants r
            WHERE r.id = qr_configs.restaurant_id
              AND r.owner_id = auth.uid()
        )
    );
