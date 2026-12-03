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

export const menuQrApi = {
  auth: {
    register: (fullName: string, email: string, password: string) =>
      request<AuthApiResponse>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ fullName, email, password }),
      }),
    login: (email: string, password: string) =>
      request<AuthApiResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    me: () => request<UserProfile>("/api/auth/me"),
  },

  restaurants: {
    list: () => request<Restaurant[]>("/api/restaurants"),
    create: (body: Record<string, unknown>) =>
      request<Restaurant>("/api/restaurants", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    update: (restaurantId: string, body: Record<string, unknown>) =>
      request<Restaurant>(`/api/restaurants/${restaurantId}`, {
        method: "PUT",
        body: JSON.stringify(body),
      }),
    remove: (restaurantId: string) =>
      request<void>(`/api/restaurants/${restaurantId}`, {
        method: "DELETE",
      }),
  },

  categories: {
    list: (restaurantId: string) =>
      request<MenuCategory[]>(`/api/restaurants/${restaurantId}/categories`),
    create: (
      restaurantId: string,
      body: { name: string; description?: string; isActive?: boolean }
    ) =>
      request<MenuCategory>(`/api/restaurants/${restaurantId}/categories`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    update: (
      restaurantId: string,
      categoryId: string,
      body: { name: string; description?: string; isActive: boolean }
    ) =>
      request<MenuCategory>(
        `/api/restaurants/${restaurantId}/categories/${categoryId}`,
        {
          method: "PUT",
          body: JSON.stringify(body),
        }
      ),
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
      request<MenuItem[]>(`/api/restaurants/${restaurantId}/items`),
    create: (restaurantId: string, body: Record<string, unknown>) =>
      request<MenuItem>(`/api/restaurants/${restaurantId}/items`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    update: (
      restaurantId: string,
      itemId: string,
      body: Record<string, unknown>
    ) =>
      request<MenuItem>(`/api/restaurants/${restaurantId}/items/${itemId}`, {
        method: "PUT",
        body: JSON.stringify(body),
      }),
    toggleFlags: (
      restaurantId: string,
      itemId: string,
      body: { isAvailable?: boolean; isFeatured?: boolean }
    ) =>
      request<MenuItem>(
        `/api/restaurants/${restaurantId}/items/${itemId}/flags`,
        {
          method: "PATCH",
          body: JSON.stringify(body),
        }
      ),
    remove: (restaurantId: string, itemId: string) =>
      request<void>(`/api/restaurants/${restaurantId}/items/${itemId}`, {
        method: "DELETE",
      }),
  },

  qr: {
    get: (restaurantId: string) =>
      request<QrConfig>(`/api/restaurants/${restaurantId}/qr`),
    update: (restaurantId: string, body: Record<string, unknown>) =>
      request<QrConfig>(`/api/restaurants/${restaurantId}/qr`, {
        method: "PUT",
        body: JSON.stringify(body),
      }),
  },

  publicMenu: {
    getBySlug: (slug: string) =>
      request<PublicMenuApiResponse>(`/api/public/menus/${slug}`),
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
