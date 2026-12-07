import type {
  DietaryTag,
  MenuCategory,
  MenuItem,
  QrConfig,
  Restaurant,
  UserProfile,
} from "@/lib/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:5050";

export function getDataMode(): "demo" | "api" {
  return process.env.NEXT_PUBLIC_DATA_MODE === "api" ? "api" : "demo";
}

const TOKEN_STORAGE_KEY = "menuqr_jwt_token";

type ApiUser = {
  id: string;
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  createdAt: string;
};

type ApiRestaurant = {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  description: string;
  cuisineType: string;
  logoUrl: string;
  coverUrl: string;
  primaryColor: string;
  currencyCode: string;
  currencySymbol: string;
  phone: string;
  whatsapp: string;
  address: string;
  openingHours: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

type ApiCategory = {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

type ApiItem = {
  id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
  isFeatured: boolean;
  prepTimeMinutes: number | null;
  sortOrder: number;
  tagCodes: string[];
  createdAt: string;
  updatedAt: string;
};

type ApiQrConfig = {
  id: string;
  restaurantId: string;
  label: string;
  tableNumber: string;
  fgColor: string;
  bgColor: string;
  includeFrame: boolean;
  frameText: string;
  scanCount: number;
  updatedAt: string;
};

const mapUser = (user: ApiUser): UserProfile => ({
  id: user.id,
  full_name: user.fullName,
  email: user.email,
  avatar_url: user.avatarUrl ?? "",
  created_at: user.createdAt,
});

const mapRestaurant = (restaurant: ApiRestaurant): Restaurant => ({
  id: restaurant.id,
  owner_id: restaurant.ownerId,
  name: restaurant.name,
  slug: restaurant.slug,
  description: restaurant.description,
  cuisine_type: restaurant.cuisineType,
  logo_url: restaurant.logoUrl,
  cover_url: restaurant.coverUrl,
  primary_color: restaurant.primaryColor,
  currency_code: restaurant.currencyCode,
  currency_symbol: restaurant.currencySymbol,
  phone: restaurant.phone,
  whatsapp: restaurant.whatsapp,
  address: restaurant.address,
  opening_hours: restaurant.openingHours,
  is_active: restaurant.isActive,
  created_at: restaurant.createdAt,
  updated_at: restaurant.updatedAt,
});

const mapCategory = (category: ApiCategory): MenuCategory => ({
  id: category.id,
  restaurant_id: category.restaurantId,
  name: category.name,
  description: category.description,
  sort_order: category.sortOrder,
  is_active: category.isActive,
  created_at: category.createdAt,
  updated_at: category.updatedAt,
});

const mapItem = (item: ApiItem): MenuItem => ({
  id: item.id,
  restaurant_id: item.restaurantId,
  category_id: item.categoryId,
  name: item.name,
  description: item.description,
  price: item.price,
  image_url: item.imageUrl,
  is_available: item.isAvailable,
  is_featured: item.isFeatured,
  prep_time_minutes: item.prepTimeMinutes,
  sort_order: item.sortOrder,
  tag_codes: item.tagCodes,
  created_at: item.createdAt,
  updated_at: item.updatedAt,
});

const mapQrConfig = (config: ApiQrConfig): QrConfig => ({
  id: config.id,
  restaurant_id: config.restaurantId,
  label: config.label,
  table_number: config.tableNumber,
  fg_color: config.fgColor,
  bg_color: config.bgColor,
  include_frame: config.includeFrame,
  frame_text: config.frameText,
  scan_count: config.scanCount,
  updated_at: config.updatedAt,
});

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      payload?.detail ?? payload?.title ?? `Error HTTP ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}

export interface AuthApiResponse {
  accessToken: string;
  expiresAt: string;
  user: UserProfile;
}

export interface PublicMenuApiResponse {
  restaurant: Restaurant;
  categories: MenuCategory[];
  items: MenuItem[];
  availableTags: DietaryTag[];
}

type RawAuthApiResponse = Omit<AuthApiResponse, "user"> & { user: ApiUser };
type RawPublicMenuApiResponse = Omit<
  PublicMenuApiResponse,
  "restaurant" | "categories" | "items"
> & {
  restaurant: ApiRestaurant;
  categories: ApiCategory[];
  items: ApiItem[];
};

export const menuQrApi = {
  auth: {
    register: (fullName: string, email: string, password: string) =>
      request<RawAuthApiResponse>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ fullName, email, password }),
      }).then((response) => ({ ...response, user: mapUser(response.user) })),
    login: (email: string, password: string) =>
      request<RawAuthApiResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }).then((response) => ({ ...response, user: mapUser(response.user) })),
    me: () => request<ApiUser>("/api/auth/me").then(mapUser),
  },

  restaurants: {
    list: () => request<ApiRestaurant[]>("/api/restaurants").then((items) => items.map(mapRestaurant)),
    create: (body: Record<string, unknown>) =>
      request<ApiRestaurant>("/api/restaurants", {
        method: "POST",
        body: JSON.stringify(body),
      }).then(mapRestaurant),
    update: (restaurantId: string, body: Record<string, unknown>) =>
      request<ApiRestaurant>(`/api/restaurants/${restaurantId}`, {
        method: "PUT",
        body: JSON.stringify(body),
      }).then(mapRestaurant),
    remove: (restaurantId: string) =>
      request<void>(`/api/restaurants/${restaurantId}`, {
        method: "DELETE",
      }),
  },

  categories: {
    list: (restaurantId: string) =>
      request<ApiCategory[]>(`/api/restaurants/${restaurantId}/categories`).then((items) => items.map(mapCategory)),
    create: (
      restaurantId: string,
      body: { name: string; description?: string; isActive?: boolean }
    ) =>
      request<ApiCategory>(`/api/restaurants/${restaurantId}/categories`, {
        method: "POST",
        body: JSON.stringify(body),
      }).then(mapCategory),
    update: (
      restaurantId: string,
      categoryId: string,
      body: { name: string; description?: string; isActive: boolean }
    ) =>
      request<ApiCategory>(
        `/api/restaurants/${restaurantId}/categories/${categoryId}`,
        {
          method: "PUT",
          body: JSON.stringify(body),
        }
      ).then(mapCategory),
    reorder: (
      restaurantId: string,
      categoryId: string,
      direction: "up" | "down"
    ) =>
      request<void>(
        `/api/restaurants/${restaurantId}/categories/${categoryId}/reorder`,
        {
          method: "PATCH",
          body: JSON.stringify({ direction }),
        }
      ),
    remove: (restaurantId: string, categoryId: string) =>
      request<void>(
        `/api/restaurants/${restaurantId}/categories/${categoryId}`,
        { method: "DELETE" }
      ),
  },

  items: {
    list: (restaurantId: string) =>
      request<ApiItem[]>(`/api/restaurants/${restaurantId}/items`).then((items) => items.map(mapItem)),
    create: (restaurantId: string, body: Record<string, unknown>) =>
      request<ApiItem>(`/api/restaurants/${restaurantId}/items`, {
        method: "POST",
        body: JSON.stringify(body),
      }).then(mapItem),
    update: (
      restaurantId: string,
      itemId: string,
      body: Record<string, unknown>
    ) =>
      request<ApiItem>(`/api/restaurants/${restaurantId}/items/${itemId}`, {
        method: "PUT",
        body: JSON.stringify(body),
      }).then(mapItem),
    toggleFlags: (
      restaurantId: string,
      itemId: string,
      body: { isAvailable?: boolean; isFeatured?: boolean }
    ) =>
      request<ApiItem>(
        `/api/restaurants/${restaurantId}/items/${itemId}/flags`,
        {
          method: "PATCH",
          body: JSON.stringify(body),
        }
      ).then(mapItem),
    remove: (restaurantId: string, itemId: string) =>
      request<void>(`/api/restaurants/${restaurantId}/items/${itemId}`, {
        method: "DELETE",
      }),
  },

  qr: {
    get: (restaurantId: string) =>
      request<ApiQrConfig>(`/api/restaurants/${restaurantId}/qr`).then(mapQrConfig),
    update: (restaurantId: string, body: Record<string, unknown>) =>
      request<ApiQrConfig>(`/api/restaurants/${restaurantId}/qr`, {
        method: "PUT",
        body: JSON.stringify(body),
      }).then(mapQrConfig),
  },

  publicMenu: {
    getBySlug: (slug: string) =>
      request<RawPublicMenuApiResponse>(`/api/public/menus/${slug}`).then((menu) => ({
        restaurant: mapRestaurant(menu.restaurant),
        categories: menu.categories.map(mapCategory),
        items: menu.items.map(mapItem),
        availableTags: menu.availableTags,
      })),
    recordScan: (slug: string, tableNumber?: string) =>
      request<{ slug: string; scanCount: number }>(
        `/api/public/menus/${slug}/scan`,
        {
          method: "POST",
          body: JSON.stringify({ tableNumber }),
        }
      ),
  },
};
