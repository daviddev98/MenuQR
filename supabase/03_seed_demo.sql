-- =============================================================================
-- 03_seed_demo.sql
-- Script opcional de datos de prueba para Supabase
--
-- INSTRUCCIONES IMPORTANTES:
-- 1. Primero crea un usuario en Supabase Dashboard -> Authentication -> Users.
-- 2. Copia el UUID del usuario creado y reemplaza el valor de v_owner_id abajo.
-- 3. Ejecuta este script en Supabase SQL Editor.
-- =============================================================================

DO $$
DECLARE
    -- REEMPLAZA ESTE UUID CON EL ID DE TU USUARIO EN auth.users
    v_owner_id UUID := '00000000-0000-0000-0000-000000000000';

    v_rest_brasa UUID;
    v_rest_cafe UUID;

    v_cat_entradas UUID;
    v_cat_fuertes UUID;
    v_cat_bebidas UUID;
    v_cat_cafe UUID;
    v_cat_panaderia UUID;

    v_item_1 UUID;
    v_item_2 UUID;
    v_item_3 UUID;
    v_item_4 UUID;
    v_item_5 UUID;

    v_tag_spicy SMALLINT;
    v_tag_veg SMALLINT;
    v_tag_gf SMALLINT;
    v_tag_chef SMALLINT;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = v_owner_id) THEN
        RAISE EXCEPTION 'El UUID % no existe en public.profiles. Crea primero el usuario en Supabase Auth y reemplaza v_owner_id.', v_owner_id;
    END IF;

    SELECT id INTO v_tag_spicy FROM public.dietary_tags WHERE code = 'spicy';
    SELECT id INTO v_tag_veg FROM public.dietary_tags WHERE code = 'vegetarian';
    SELECT id INTO v_tag_gf FROM public.dietary_tags WHERE code = 'gluten_free';
    SELECT id INTO v_tag_chef FROM public.dietary_tags WHERE code = 'chef_pick';

    -- -------------------------------------------------------------------------
    -- Restaurante 1: La Brasa Catracha
    -- -------------------------------------------------------------------------
    INSERT INTO public.restaurants (
        owner_id, name, slug, description, cuisine_type,
        primary_color, currency_code, currency_symbol,
        phone, whatsapp, address, opening_hours, is_active
    ) VALUES (
        v_owner_id,
        'La Brasa Catracha',
        'la-brasa-catracha',
        'Parrilla contemporánea con ingredientes locales, carnes al carbón y sabores auténticos.',
        'Parrilla & Cocina Hondureña',
        '#EA580C',
        'HNL',
        'L',
        '+504 2234-8910',
        '+504 9988-1122',
        'Blvd. Morazán, Tegucigalpa',
        'Lun - Dom: 11:30 AM - 10:00 PM',
        TRUE
    ) RETURNING id INTO v_rest_brasa;

    INSERT INTO public.menu_categories (restaurant_id, name, description, sort_order)
    VALUES (v_rest_brasa, 'Entradas para Compartir', 'Para abrir el apetito al centro de la mesa', 1)
    RETURNING id INTO v_cat_entradas;

    INSERT INTO public.menu_categories (restaurant_id, name, description, sort_order)
    VALUES (v_rest_brasa, 'Cortes a la Brasa', 'Preparados al carbón con guarniciones de la casa', 2)
    RETURNING id INTO v_cat_fuertes;

    INSERT INTO public.menu_categories (restaurant_id, name, description, sort_order)
    VALUES (v_rest_brasa, 'Bebidas Artesanales', 'Refrescos naturales y bebidas de temporada', 3)
    RETURNING id INTO v_cat_bebidas;

    INSERT INTO public.menu_items (restaurant_id, category_id, name, description, price, is_available, is_featured, prep_time_minutes, sort_order)
    VALUES (
        v_rest_brasa, v_cat_entradas,
        'Anafre de Frijoles y Quesillo Fundido',
        'Frijoles rojos volteados con quesillo artesanal gratinado, chorizo ahumado y totopos crujientes.',
        195.00, TRUE, TRUE, 12, 1
    ) RETURNING id INTO v_item_1;

    INSERT INTO public.menu_items (restaurant_id, category_id, name, description, price, is_available, is_featured, prep_time_minutes, sort_order)
    VALUES (
        v_rest_brasa, v_cat_entradas,
        'Guacamole Tatemado al Molcajete',
        'Aguacate Hass machacado al momento con jalapeño asado, cilantro fresco y limón.',
        165.00, TRUE, FALSE, 8, 2
    ) RETURNING id INTO v_item_2;

    INSERT INTO public.menu_items (restaurant_id, category_id, name, description, price, is_available, is_featured, prep_time_minutes, sort_order)
    VALUES (
        v_rest_brasa, v_cat_fuertes,
        'Puyazo Importado 12 oz',
        'Corte jugoso sellado a la parrilla, acompañado de chimichurri casero, tajadas verdes y chismol.',
        485.00, TRUE, TRUE, 22, 1
    ) RETURNING id INTO v_item_3;

    INSERT INTO public.menu_items (restaurant_id, category_id, name, description, price, is_available, is_featured, prep_time_minutes, sort_order)
    VALUES (
        v_rest_brasa, v_cat_bebidas,
        'Limonada de Hierbabuena y Jengibre',
        'Refrescante infusión natural con limón persa y toque ligero de jengibre.',
        85.00, TRUE, FALSE, 5, 1
    ) RETURNING id INTO v_item_4;

    INSERT INTO public.menu_item_tags (menu_item_id, tag_id) VALUES
        (v_item_1, v_tag_chef),
        (v_item_2, v_tag_veg),
        (v_item_2, v_tag_spicy),
        (v_item_2, v_tag_gf),
        (v_item_3, v_tag_chef),
        (v_item_3, v_tag_gf),
        (v_item_4, v_tag_veg),
        (v_item_4, v_tag_gf);

    INSERT INTO public.qr_configs (restaurant_id, label, fg_color, bg_color, include_frame, frame_text, scan_count)
    VALUES (v_rest_brasa, 'Menú Principal', '#111827', '#FFFFFF', TRUE, 'Escanea para ver el menú de La Brasa Catracha', 142);

    -- -------------------------------------------------------------------------
    -- Restaurante 2: Café Altura & Masa (multi-restaurante por usuario)
    -- -------------------------------------------------------------------------
    INSERT INTO public.restaurants (
        owner_id, name, slug, description, cuisine_type,
        primary_color, currency_code, currency_symbol,
        phone, whatsapp, address, opening_hours, is_active
    ) VALUES (
        v_owner_id,
        'Café Altura & Masa',
        'cafe-altura-masa',
        'Café de especialidad de Marcala y panadería artesanal de masa madre horneada cada mañana.',
        'Café de Especialidad & Panadería',
        '#0F766E',
        'HNL',
        'L',
        '+504 2239-4411',
        '+504 9876-5432',
        'Col. Palmira, Tegucigalpa',
        'Lun - Sáb: 7:00 AM - 7:30 PM',
        TRUE
    ) RETURNING id INTO v_rest_cafe;

    INSERT INTO public.menu_categories (restaurant_id, name, description, sort_order)
    VALUES (v_rest_cafe, 'Café de Especialidad', 'Granos de altura tostados semanalmente', 1)
    RETURNING id INTO v_cat_cafe;

    INSERT INTO public.menu_categories (restaurant_id, name, description, sort_order)
    VALUES (v_rest_cafe, 'Panadería Artesanal', 'Horneado diario con fermentación lenta', 2)
    RETURNING id INTO v_cat_panaderia;

    INSERT INTO public.menu_items (restaurant_id, category_id, name, description, price, is_available, is_featured, prep_time_minutes, sort_order)
    VALUES (
        v_rest_cafe, v_cat_cafe,
        'Latte de Cardamomo y Miel',
        'Doble espresso de Marcala con leche vaporizada, cardamomo molido y miel orgánica.',
        115.00, TRUE, TRUE, 5, 1
    ) RETURNING id INTO v_item_5;

    INSERT INTO public.menu_items (restaurant_id, category_id, name, description, price, is_available, is_featured, prep_time_minutes, sort_order)
    VALUES (
        v_rest_cafe, v_cat_panaderia,
        'Croissant de Almendras Tostadas',
        'Hojaldre francés con mantequilla artesanal relleno de crema frangipane.',
        110.00, TRUE, TRUE, 4, 1
    );

    INSERT INTO public.menu_item_tags (menu_item_id, tag_id) VALUES
        (v_item_5, v_tag_veg),
        (v_item_5, v_tag_chef);

    INSERT INTO public.qr_configs (restaurant_id, label, fg_color, bg_color, include_frame, frame_text, scan_count)
    VALUES (v_rest_cafe, 'Barra y Mesas', '#0F766E', '#FFFFFF', TRUE, 'Escanea para ordenar tu café', 89);

END $$;
