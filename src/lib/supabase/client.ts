import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { MenuCategory, MenuItem, QrConfig, Restaurant } from "@/lib/types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const configuredMode = process.env.NEXT_PUBLIC_DATA_MODE ?? "demo";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      !supabaseUrl.includes("tu-proyecto") &&
      !supabaseAnonKey.includes("tu-clave")
  );
}

export function getDataMode(): "demo" | "supabase" {
  if (configuredMode === "supabase" && isSupabaseConfigured()) {
    return "supabase";
  }
  return "demo";
}

let browserClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!browserClient) {
    browserClient = createClient(supabaseUrl, supabaseAnonKey);
  }
  return browserClient;
}

/**
 * Capa de acceso a datos lista para Supabase (esquema definido en /supabase/01_schema.sql).
 * En modo demo la aplicación usa localStorage; al activar NEXT_PUBLIC_DATA_MODE=supabase
 * puedes consumir directamente estos métodos tipados.
 */
export const supabaseRepository = {
  async fetchOwnerRestaurants(ownerId: string): Promise<Restaurant[]> {
    const client = getSupabaseClient();
    if (!client) return [];
    const { data, error } = await client
      .from("restaurants")
      .select("*")
      .eq("owner_id", ownerId)
      .order("created_at", { ascending: true });
    if (error) throw error;
    return (data ?? []) as Restaurant[];
  },

  async fetchPublicMenuBySlug(slug: string): Promise<{
    restaurant: Restaurant;
    categories: MenuCategory[];
    items: MenuItem[];
  } | null> {
    const client = getSupabaseClient();
    if (!client) return null;

    const { data: restaurant, error: restError } = await client
      .from("restaurants")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .single();

    if (restError || !restaurant) return null;

    const [{ data: categories }, { data: rawItems }] = await Promise.all([
      client
        .from("menu_categories")
        .select("*")
        .eq("restaurant_id", restaurant.id)
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      client
        .from("menu_items")
        .select("*, menu_item_tags(dietary_tags(code))")
        .eq("restaurant_id", restaurant.id)
        .order("sort_order", { ascending: true }),
    ]);

    const items: MenuItem[] = (rawItems ?? []).map((row) => {
      const tagRows =
        (row.menu_item_tags as Array<{ dietary_tags?: { code: string } }> | null) ??
        [];
      return {
        ...(row as unknown as MenuItem),
        price: Number(row.price),
        tag_codes: tagRows
          .map((t) => t.dietary_tags?.code)
          .filter((c): c is string => Boolean(c)),
      };
    });

    return {
      restaurant: restaurant as Restaurant,
      categories: (categories ?? []) as MenuCategory[],
      items,
    };
  },

  async upsertQrConfig(config: Partial<QrConfig> & { restaurant_id: string }) {
    const client = getSupabaseClient();
    if (!client) return null;
    const { data, error } = await client
      .from("qr_configs")
      .upsert(config)
      .select()
      .single();
    if (error) throw error;
    return data as QrConfig;
  },

  async incrementQrScan(slug: string): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    await client.rpc("increment_qr_scan", { p_restaurant_slug: slug });
  },
};
