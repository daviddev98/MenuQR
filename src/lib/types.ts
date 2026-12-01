export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  password?: string; // Solo para validación en modo demo local
  avatar_url?: string;
  created_at: string;
}

export interface DietaryTag {
  id: number;
  code: string;
  label: string;
  color: string;
}

export interface Restaurant {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description: string;
  cuisine_type: string;
  logo_url: string;
  cover_url: string;
  primary_color: string;
  currency_code: string;
  currency_symbol: string;
  phone: string;
  whatsapp: string;
  address: string;
  opening_hours: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuCategory {
  id: string;
  restaurant_id: string;
  name: string;
  description: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
  is_featured: boolean;
  prep_time_minutes: number | null;
  sort_order: number;
  tag_codes: string[];
  created_at: string;
  updated_at: string;
}

export interface QrConfig {
  id: string;
  restaurant_id: string;
  label: string;
  table_number: string;
  fg_color: string;
  bg_color: string;
  include_frame: boolean;
  frame_text: string;
  scan_count: number;
  updated_at: string;
}

export interface DemoStoreState {
  users: UserProfile[];
  currentUserId: string | null;
  activeRestaurantId: string | null;
  restaurants: Restaurant[];
  categories: MenuCategory[];
  items: MenuItem[];
  qrConfigs: QrConfig[];
}

export const CURRENCY_OPTIONS = [
  { code: "HNL", symbol: "L", label: "Lempira Hondureño (L)" },
  { code: "USD", symbol: "$", label: "Dólar Estadounidense ($)" },
  { code: "MXN", symbol: "MX$", label: "Peso Mexicano (MX$)" },
  { code: "GTQ", symbol: "Q", label: "Quetzal Guatemalteco (Q)" },
  { code: "CRC", symbol: "₡", label: "Colón Costarricense (₡)" },
  { code: "EUR", symbol: "€", label: "Euro (€)" },
] as const;

export const BRAND_COLOR_PRESETS = [
  { name: "Terracota", hex: "#EA580C" },
  { name: "Esmeralda", hex: "#0F766E" },
  { name: "Vino", hex: "#9F1239" },
  { name: "Ámbar", hex: "#B45309" },
  { name: "Índigo", hex: "#3730A3" },
  { name: "Carbón", hex: "#1C1917" },
] as const;

export const DIETARY_TAGS: DietaryTag[] = [
  { id: 1, code: "vegetarian", label: "Vegetariano", color: "#16A34A" },
  { id: 2, code: "vegan", label: "Vegano", color: "#15803D" },
  { id: 3, code: "spicy", label: "Picante", color: "#DC2626" },
  { id: 4, code: "gluten_free", label: "Sin Gluten", color: "#D97706" },
  { id: 5, code: "chef_pick", label: "Recomendado", color: "#7C3AED" },
  { id: 6, code: "dairy_free", label: "Sin Lácteos", color: "#0284C7" },
];
