"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { INITIAL_DEMO_STATE } from "@/lib/mock-data";
import {
  getDataMode,
  getStoredToken,
  menuQrApi,
  setStoredToken,
} from "@/lib/api/client";
import type {
  DemoStoreState,
  MenuCategory,
  MenuItem,
  QrConfig,
  Restaurant,
  UserProfile,
} from "@/lib/types";
import { slugify } from "@/lib/utils";

const STORAGE_KEY = "menuqr_studio_demo_v2";

type Listener = () => void;
const listeners = new Set<Listener>();
let clientStateCache: DemoStoreState | null = null;
let storageEventBound = false;

function readStateFromStorage(): DemoStoreState {
  if (typeof window === "undefined") return INITIAL_DEMO_STATE;
  if (clientStateCache) return clientStateCache;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoStoreState;
      if (
        parsed &&
        Array.isArray(parsed.restaurants) &&
        Array.isArray(parsed.users)
      ) {
        clientStateCache = parsed;
        return clientStateCache;
      }
    }
  } catch {
  }
  clientStateCache = INITIAL_DEMO_STATE;
  return clientStateCache;
}

function updateDemoStore(updater: (prev: DemoStoreState) => DemoStoreState) {
  const prev = readStateFromStorage();
  const next = updater(prev);
  clientStateCache = next;
  if (typeof window !== "undefined" && getDataMode() === "demo") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
    }
  }
  listeners.forEach((listener) => listener());
}

function subscribeToDemoStore(listener: Listener): () => void {
  listeners.add(listener);
  if (typeof window !== "undefined" && !storageEventBound) {
    storageEventBound = true;
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY) {
        clientStateCache = null;
        listeners.forEach((l) => l());
      }
    });
  }
  return () => {
    listeners.delete(listener);
  };
}

function getServerSnapshot(): DemoStoreState {
  return INITIAL_DEMO_STATE;
}

const emptySubscribe = () => () => {};

function setState(
  updater: DemoStoreState | ((prev: DemoStoreState) => DemoStoreState)
) {
  updateDemoStore((prev) =>
    typeof updater === "function" ? updater(prev) : updater
  );
}

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

interface AppContextValue {
  hydrated: boolean;
  dataMode: "demo" | "api";
  currentUser: UserProfile | null;
  userRestaurants: Restaurant[];
  activeRestaurant: Restaurant | null;
  activeCategories: MenuCategory[];
  activeItems: MenuItem[];
  activeQrConfig: QrConfig | null;
  allRestaurants: Restaurant[];
  login: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  register: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  selectRestaurant: (restaurantId: string) => void;
  createRestaurant: (
    data: Pick<
      Restaurant,
      | "name"
      | "cuisine_type"
      | "description"
      | "primary_color"
      | "currency_code"
      | "currency_symbol"
    > &
      Partial<
        Pick<
          Restaurant,
          | "slug"
          | "phone"
          | "whatsapp"
          | "address"
          | "opening_hours"
          | "logo_url"
          | "cover_url"
        >
      >
  ) => Restaurant;
  updateRestaurant: (
    restaurantId: string,
    patch: Partial<Omit<Restaurant, "id" | "owner_id" | "created_at">>
  ) => { ok: boolean; error?: string };
  deleteRestaurant: (restaurantId: string) => void;
  createCategory: (
    restaurantId: string,
    data: { name: string; description: string; is_active?: boolean }
  ) => MenuCategory;
  updateCategory: (
    categoryId: string,
    patch: Partial<
      Pick<MenuCategory, "name" | "description" | "is_active" | "sort_order">
    >
  ) => void;
  deleteCategory: (categoryId: string) => void;
  moveCategory: (categoryId: string, direction: "up" | "down") => void;
  createMenuItem: (
    data: Omit<MenuItem, "id" | "created_at" | "updated_at" | "sort_order">
  ) => MenuItem;
  updateMenuItem: (
    itemId: string,
    patch: Partial<Omit<MenuItem, "id" | "restaurant_id" | "created_at">>
  ) => void;
  deleteMenuItem: (itemId: string) => void;
  updateQrConfig: (
    restaurantId: string,
    patch: Partial<
      Pick<
        QrConfig,
        | "label"
        | "table_number"
        | "fg_color"
        | "bg_color"
        | "include_frame"
        | "frame_text"
      >
    >
  ) => void;
  recordQrScan: (slug: string) => void;
  getPublicMenuBySlug: (slug: string) => {
    restaurant: Restaurant;
    categories: MenuCategory[];
    items: MenuItem[];
  } | null;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const dataMode = getDataMode();
  const state = useSyncExternalStore(
    subscribeToDemoStore,
    readStateFromStorage,
    getServerSnapshot
  );
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const loadApiState = useCallback(async (user: UserProfile) => {
    const restaurants = await menuQrApi.restaurants.list();
    const relatedData = await Promise.all(
      restaurants.map(async (restaurant) => {
        const [categories, items, qrConfig] = await Promise.all([
          menuQrApi.categories.list(restaurant.id),
          menuQrApi.items.list(restaurant.id),
          menuQrApi.qr.get(restaurant.id),
        ]);
        return { categories, items, qrConfig };
      })
    );

    setState((prev) => ({
      ...prev,
      users: [user],
      currentUserId: user.id,
      activeRestaurantId: restaurants[0]?.id ?? null,
      restaurants,
      categories: relatedData.flatMap((data) => data.categories),
      items: relatedData.flatMap((data) => data.items),
      qrConfigs: relatedData.map((data) => data.qrConfig),
    }));
  }, []);

  useEffect(() => {
    if (dataMode !== "api" || !hydrated || !getStoredToken()) return;
    void menuQrApi.auth.me().then(loadApiState).catch(() => {
      setStoredToken(null);
    });
  }, [dataMode, hydrated, loadApiState]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const userRestaurants = useMemo(() => {
    if (!currentUser) return [];
    return state.restaurants.filter((r) => r.owner_id === currentUser.id);
  }, [state.restaurants, currentUser]);

  const activeRestaurant = useMemo(() => {
    if (!userRestaurants.length) return null;
    return (
      userRestaurants.find((r) => r.id === state.activeRestaurantId) ??
      userRestaurants[0]
    );
  }, [userRestaurants, state.activeRestaurantId]);

  const activeCategories = useMemo(() => {
    if (!activeRestaurant) return [];
    return state.categories
      .filter((c) => c.restaurant_id === activeRestaurant.id)
      .sort((a, b) => a.sort_order - b.sort_order);
  }, [state.categories, activeRestaurant]);

  const activeItems = useMemo(() => {
    if (!activeRestaurant) return [];
    return state.items
      .filter((i) => i.restaurant_id === activeRestaurant.id)
      .sort((a, b) => a.sort_order - b.sort_order);
  }, [state.items, activeRestaurant]);

  const activeQrConfig = useMemo(() => {
    if (!activeRestaurant) return null;
    return (
      state.qrConfigs.find((q) => q.restaurant_id === activeRestaurant.id) ?? null
    );
  }, [state.qrConfigs, activeRestaurant]);

  const login = useCallback(
    async (email: string, password: string) => {
      if (dataMode === "api") {
        try {
          const response = await menuQrApi.auth.login(email, password);
          setStoredToken(response.accessToken);
          await loadApiState(response.user);
          return { ok: true };
        } catch (error) {
          return {
            ok: false,
            error: error instanceof Error ? error.message : "No se pudo iniciar sesión.",
          };
        }
      }
      const normalized = email.trim().toLowerCase();
      const found = state.users.find(
        (u) => u.email.toLowerCase() === normalized
      );
      if (!found) {
        return { ok: false, error: "Cuenta no encontrada." };
      }
      if (found.password && found.password !== password) {
        return { ok: false, error: "Contraseña incorrecta." };
      }
      const firstRest = state.restaurants.find((r) => r.owner_id === found.id);
      setState((prev) => ({
        ...prev,
        currentUserId: found.id,
        activeRestaurantId: firstRest?.id ?? null,
      }));
      return { ok: true };
    },
    [dataMode, loadApiState, state.users, state.restaurants]
  );

  const register = useCallback(
    async (fullName: string, email: string, password: string) => {
      if (dataMode === "api") {
        try {
          const response = await menuQrApi.auth.register(fullName, email, password);
          setStoredToken(response.accessToken);
          await loadApiState(response.user);
          return { ok: true };
        } catch (error) {
          return {
            ok: false,
            error: error instanceof Error ? error.message : "No se pudo crear la cuenta.",
          };
        }
      }
      const normalized = email.trim().toLowerCase();
      if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: "Ese correo ya está registrado." };
      }
      const now = new Date().toISOString();
      const newUser: UserProfile = {
        id: generateId("u"),
        full_name: fullName.trim() || "Administrador",
        email: normalized,
        password,
        avatar_url: "",
        created_at: now,
      };
      const restId = generateId("r");
      const baseSlug = slugify(fullName || "mi-restaurante") || "mi-restaurante";
      const uniqueSlug = `${baseSlug}-${restId.slice(-4)}`;
      const starterRestaurant: Restaurant = {
        id: restId,
        owner_id: newUser.id,
        name: `Restaurante de ${newUser.full_name.split(" ")[0]}`,
        slug: uniqueSlug,
        description: "",
        cuisine_type: "Cocina Contemporánea",
        logo_url: "",
        cover_url:
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80",
        primary_color: "#EA580C",
        currency_code: "HNL",
        currency_symbol: "L",
        phone: "",
        whatsapp: "",
        address: "",
        opening_hours: "Lun - Dom: 11:00 AM - 9:00 PM",
        is_active: true,
        created_at: now,
        updated_at: now,
      };
      const starterCatId = generateId("cat");
      const starterCategory: MenuCategory = {
        id: starterCatId,
        restaurant_id: restId,
        name: "Especialidades",
        description: "",
        sort_order: 1,
        is_active: true,
        created_at: now,
        updated_at: now,
      };
      const starterQr: QrConfig = {
        id: generateId("qr"),
        restaurant_id: restId,
        label: "Menú Principal",
        table_number: "",
        fg_color: "#1C1917",
        bg_color: "#FFFFFF",
        include_frame: true,
        frame_text: "Escanea para ver nuestro menú",
        scan_count: 0,
        updated_at: now,
      };

      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        currentUserId: newUser.id,
        activeRestaurantId: restId,
        restaurants: [...prev.restaurants, starterRestaurant],
        categories: [...prev.categories, starterCategory],
        qrConfigs: [...prev.qrConfigs, starterQr],
      }));
      return { ok: true };
    },
    [dataMode, loadApiState, state.users]
  );

  const logout = useCallback(() => {
    if (dataMode === "api") setStoredToken(null);
    setState((prev) => ({ ...prev, currentUserId: null }));
  }, [dataMode]);

  const selectRestaurant = useCallback((restaurantId: string) => {
    setState((prev) => ({ ...prev, activeRestaurantId: restaurantId }));
  }, []);

  const createRestaurant: AppContextValue["createRestaurant"] = useCallback(
    (data) => {
      if (dataMode === "api") {
        void menuQrApi.restaurants
          .create({
            name: data.name,
            slug: data.slug,
            description: data.description,
            cuisineType: data.cuisine_type,
            logoUrl: data.logo_url,
            coverUrl: data.cover_url,
            primaryColor: data.primary_color,
            currencyCode: data.currency_code,
            currencySymbol: data.currency_symbol,
            phone: data.phone,
            whatsapp: data.whatsapp,
            address: data.address,
            openingHours: data.opening_hours,
          })
          .then((created) => {
            setState((prev) => ({
              ...prev,
              restaurants: [...prev.restaurants, created],
              activeRestaurantId: created.id,
            }));
          })
          .catch(() => undefined);
      }
      const now = new Date().toISOString();
      const id = generateId("r");
      const rawSlug = slugify(data.slug || data.name) || "restaurante";
      let uniqueSlug = rawSlug;
      let counter = 2;
      while (state.restaurants.some((r) => r.slug === uniqueSlug)) {
        uniqueSlug = `${rawSlug}-${counter++}`;
      }
      const ownerId = state.currentUserId ?? INITIAL_DEMO_STATE.users[0].id;
      const created: Restaurant = {
        id,
        owner_id: ownerId,
        name: data.name.trim(),
        slug: uniqueSlug,
        description: data.description.trim(),
        cuisine_type: data.cuisine_type.trim() || "Restaurante",
        logo_url: data.logo_url?.trim() ?? "",
        cover_url:
          data.cover_url?.trim() ||
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80",
        primary_color: data.primary_color || "#EA580C",
        currency_code: data.currency_code || "HNL",
        currency_symbol: data.currency_symbol || "L",
        phone: data.phone?.trim() ?? "",
        whatsapp: data.whatsapp?.trim() ?? "",
        address: data.address?.trim() ?? "",
        opening_hours: data.opening_hours?.trim() || "Lun - Dom: 11:00 AM - 10:00 PM",
        is_active: true,
        created_at: now,
        updated_at: now,
      };
      const defaultCategory: MenuCategory = {
        id: generateId("cat"),
        restaurant_id: id,
        name: "Platos Principales",
        description: "",
        sort_order: 1,
        is_active: true,
        created_at: now,
        updated_at: now,
      };
      const defaultQr: QrConfig = {
        id: generateId("qr"),
        restaurant_id: id,
        label: "Menú Principal",
        table_number: "",
        fg_color: "#1C1917",
        bg_color: "#FFFFFF",
        include_frame: true,
        frame_text: `Escanea para ver el menú de ${created.name}`,
        scan_count: 0,
        updated_at: now,
      };

      setState((prev) => ({
        ...prev,
        restaurants: [...prev.restaurants, created],
        categories: [...prev.categories, defaultCategory],
        qrConfigs: [...prev.qrConfigs, defaultQr],
        activeRestaurantId: id,
      }));
      return created;
    },
    [dataMode, state.currentUserId, state.restaurants]
  );

  const updateRestaurant: AppContextValue["updateRestaurant"] = useCallback(
    (restaurantId, patch) => {
      if (patch.slug !== undefined) {
        const cleaned = slugify(patch.slug);
        if (!cleaned) {
          return { ok: false, error: "El enlace no puede estar vacío." };
        }

      if (dataMode === "api") {
        const current = state.restaurants.find((r) => r.id === restaurantId);
        if (current) {
          void menuQrApi.restaurants.update(restaurantId, {
            name: patch.name ?? current.name,
            slug: patch.slug ?? current.slug,
            description: patch.description ?? current.description,
            cuisineType: patch.cuisine_type ?? current.cuisine_type,
            logoUrl: patch.logo_url ?? current.logo_url,
            coverUrl: patch.cover_url ?? current.cover_url,
            primaryColor: patch.primary_color ?? current.primary_color,
            currencyCode: patch.currency_code ?? current.currency_code,
            currencySymbol: patch.currency_symbol ?? current.currency_symbol,
            phone: patch.phone ?? current.phone,
            whatsapp: patch.whatsapp ?? current.whatsapp,
            address: patch.address ?? current.address,
            openingHours: patch.opening_hours ?? current.opening_hours,
            isActive: patch.is_active ?? current.is_active,
          }).catch(() => undefined);
        }
      }
        const duplicate = state.restaurants.some(
          (r) => r.id !== restaurantId && r.slug === cleaned
        );
        if (duplicate) {
          return { ok: false, error: "Ese enlace ya está en uso." };
        }
        patch = { ...patch, slug: cleaned };
      }

      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        restaurants: prev.restaurants.map((r) =>
          r.id === restaurantId ? { ...r, ...patch, updated_at: now } : r
        ),
      }));
      return { ok: true };
    },
    [dataMode, state.restaurants]
  );

  const deleteRestaurant = useCallback((restaurantId: string) => {
    if (dataMode === "api") {
      void menuQrApi.restaurants.remove(restaurantId).catch(() => undefined);
    }
    setState((prev) => {
      const remaining = prev.restaurants.filter((r) => r.id !== restaurantId);
      const userRemaining = remaining.filter(
        (r) => r.owner_id === prev.currentUserId
      );
      return {
        ...prev,
        restaurants: remaining,
        categories: prev.categories.filter(
          (c) => c.restaurant_id !== restaurantId
        ),
        items: prev.items.filter((i) => i.restaurant_id !== restaurantId),
        qrConfigs: prev.qrConfigs.filter(
          (q) => q.restaurant_id !== restaurantId
        ),
        activeRestaurantId:
          prev.activeRestaurantId === restaurantId
            ? userRemaining[0]?.id ?? null
            : prev.activeRestaurantId,
      };
    });
  }, [dataMode]);

  const createCategory: AppContextValue["createCategory"] = useCallback(
    (restaurantId, data) => {
      if (dataMode === "api") {
        void menuQrApi.categories.create(restaurantId, {
          name: data.name,
          description: data.description,
          isActive: data.is_active ?? true,
        }).catch(() => undefined);
      }
      const now = new Date().toISOString();
      const existing = state.categories.filter(
        (c) => c.restaurant_id === restaurantId
      );
      const maxOrder = existing.reduce(
        (acc, c) => Math.max(acc, c.sort_order),
        0
      );
      const created: MenuCategory = {
        id: generateId("cat"),
        restaurant_id: restaurantId,
        name: data.name.trim(),
        description: data.description.trim(),
        sort_order: maxOrder + 1,
        is_active: data.is_active ?? true,
        created_at: now,
        updated_at: now,
      };
      setState((prev) => ({
        ...prev,
        categories: [...prev.categories, created],
      }));
      return created;
    },
    [dataMode, state.categories]
  );

  const updateCategory: AppContextValue["updateCategory"] = useCallback(
    (categoryId, patch) => {
      if (dataMode === "api") {
        const current = state.categories.find((category) => category.id === categoryId);
        if (current) {
          void menuQrApi.categories.update(current.restaurant_id, categoryId, {
            name: patch.name ?? current.name,
            description: patch.description ?? current.description,
            isActive: patch.is_active ?? current.is_active,
          }).catch(() => undefined);
        }
      }
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        categories: prev.categories.map((c) =>
          c.id === categoryId ? { ...c, ...patch, updated_at: now } : c
        ),
      }));
    },
    [dataMode, state.categories]
  );

  const deleteCategory = useCallback((categoryId: string) => {
    if (dataMode === "api") {
      const current = state.categories.find((category) => category.id === categoryId);
      if (current) void menuQrApi.categories.remove(current.restaurant_id, categoryId).catch(() => undefined);
    }
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== categoryId),
      items: prev.items.filter((i) => i.category_id !== categoryId),
    }));
  }, [dataMode, state.categories]);

  const moveCategory = useCallback(
    (categoryId: string, direction: "up" | "down") => {
      setState((prev) => {
        const target = prev.categories.find((c) => c.id === categoryId);
        if (!target) return prev;
        const siblings = prev.categories
          .filter((c) => c.restaurant_id === target.restaurant_id)
          .sort((a, b) => a.sort_order - b.sort_order);
        const idx = siblings.findIndex((c) => c.id === categoryId);
        const swapIdx = direction === "up" ? idx - 1 : idx + 1;
        if (swapIdx < 0 || swapIdx >= siblings.length) return prev;

        const reordered = [...siblings];
        const [moved] = reordered.splice(idx, 1);
        reordered.splice(swapIdx, 0, moved);

        const orderMap = new Map(
          reordered.map((cat, index) => [cat.id, index + 1])
        );
        return {
          ...prev,
          categories: prev.categories.map((c) =>
            orderMap.has(c.id) ? { ...c, sort_order: orderMap.get(c.id)! } : c
          ),
        };
      });
      if (dataMode === "api") {
        const current = state.categories.find((category) => category.id === categoryId);
        if (current) {
          void menuQrApi.categories.reorder(current.restaurant_id, categoryId, direction).catch(() => undefined);
        }
      }
    },
    [dataMode, state.categories]
  );

  const createMenuItem: AppContextValue["createMenuItem"] = useCallback(
    (data) => {
      if (dataMode === "api") {
        void menuQrApi.items.create(data.restaurant_id, {
          categoryId: data.category_id,
          name: data.name,
          description: data.description,
          price: data.price,
          imageUrl: data.image_url,
          isAvailable: data.is_available,
          isFeatured: data.is_featured,
          prepTimeMinutes: data.prep_time_minutes,
          tagCodes: data.tag_codes,
        }).catch(() => undefined);
      }
      const now = new Date().toISOString();
      const existing = state.items.filter(
        (i) => i.category_id === data.category_id
      );
      const maxOrder = existing.reduce(
        (acc, i) => Math.max(acc, i.sort_order),
        0
      );
      const created: MenuItem = {
        ...data,
        id: generateId("item"),
        name: data.name.trim(),
        description: data.description.trim(),
        price: Math.max(0, Number(data.price) || 0),
        sort_order: maxOrder + 1,
        created_at: now,
        updated_at: now,
      };
      setState((prev) => ({
        ...prev,
        items: [...prev.items, created],
      }));
      return created;
    },
    [dataMode, state.items]
  );

  const updateMenuItem: AppContextValue["updateMenuItem"] = useCallback(
    (itemId, patch) => {
      if (dataMode === "api") {
        const current = state.items.find((item) => item.id === itemId);
        if (current) {
          void menuQrApi.items.update(current.restaurant_id, itemId, {
            categoryId: patch.category_id ?? current.category_id,
            name: patch.name ?? current.name,
            description: patch.description ?? current.description,
            price: patch.price ?? current.price,
            imageUrl: patch.image_url ?? current.image_url,
            isAvailable: patch.is_available ?? current.is_available,
            isFeatured: patch.is_featured ?? current.is_featured,
            prepTimeMinutes: patch.prep_time_minutes ?? current.prep_time_minutes,
            tagCodes: patch.tag_codes ?? current.tag_codes,
          }).catch(() => undefined);
        }
      }
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        items: prev.items.map((i) =>
          i.id === itemId
            ? {
                ...i,
                ...patch,
                price:
                  patch.price !== undefined
                    ? Math.max(0, Number(patch.price) || 0)
                    : i.price,
                updated_at: now,
              }
            : i
        ),
      }));
    },
    [dataMode, state.items]
  );

  const deleteMenuItem = useCallback((itemId: string) => {
    if (dataMode === "api") {
      const current = state.items.find((item) => item.id === itemId);
      if (current) void menuQrApi.items.remove(current.restaurant_id, itemId).catch(() => undefined);
    }
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== itemId),
    }));
  }, [dataMode, state.items]);

  const updateQrConfig: AppContextValue["updateQrConfig"] = useCallback(
    (restaurantId, patch) => {
      if (dataMode === "api") {
        const current = state.qrConfigs.find((config) => config.restaurant_id === restaurantId);
        if (current) {
          void menuQrApi.qr.update(restaurantId, {
            label: patch.label ?? current.label,
            tableNumber: patch.table_number ?? current.table_number,
            fgColor: patch.fg_color ?? current.fg_color,
            bgColor: patch.bg_color ?? current.bg_color,
            includeFrame: patch.include_frame ?? current.include_frame,
            frameText: patch.frame_text ?? current.frame_text,
          }).catch(() => undefined);
        }
      }
      const now = new Date().toISOString();
      setState((prev) => {
        const exists = prev.qrConfigs.some(
          (q) => q.restaurant_id === restaurantId
        );
        if (exists) {
          return {
            ...prev,
            qrConfigs: prev.qrConfigs.map((q) =>
              q.restaurant_id === restaurantId
                ? { ...q, ...patch, updated_at: now }
                : q
            ),
          };
        }
        const created: QrConfig = {
          id: generateId("qr"),
          restaurant_id: restaurantId,
          label: patch.label ?? "Menú Principal",
          table_number: patch.table_number ?? "",
          fg_color: patch.fg_color ?? "#1C1917",
          bg_color: patch.bg_color ?? "#FFFFFF",
          include_frame: patch.include_frame ?? true,
          frame_text: patch.frame_text ?? "Escanea para ver nuestro menú",
          scan_count: 0,
          updated_at: now,
        };
        return { ...prev, qrConfigs: [...prev.qrConfigs, created] };
      });
    },
    [dataMode, state.qrConfigs]
  );

  const recordQrScan = useCallback((slug: string) => {
    setState((prev) => {
      const rest = prev.restaurants.find((r) => r.slug === slug);
      if (!rest) return prev;
      return {
        ...prev,
        qrConfigs: prev.qrConfigs.map((q) =>
          q.restaurant_id === rest.id
            ? { ...q, scan_count: q.scan_count + 1 }
            : q
        ),
      };
    });
  }, []);

  const getPublicMenuBySlug = useCallback(
    (slug: string) => {
      const restaurant = state.restaurants.find((r) => r.slug === slug);
      if (!restaurant) return null;
      const categories = state.categories
        .filter((c) => c.restaurant_id === restaurant.id && c.is_active)
        .sort((a, b) => a.sort_order - b.sort_order);
      const activeCatIds = new Set(categories.map((c) => c.id));
      const items = state.items
        .filter(
          (i) =>
            i.restaurant_id === restaurant.id && activeCatIds.has(i.category_id)
        )
        .sort((a, b) => a.sort_order - b.sort_order);
      return { restaurant, categories, items };
    },
    [state.restaurants, state.categories, state.items]
  );

  const resetDemoData = useCallback(() => {
    if (dataMode === "api") {
      if (currentUser) void loadApiState(currentUser);
      return;
    }
    setState({
      ...INITIAL_DEMO_STATE,
      currentUserId: INITIAL_DEMO_STATE.users[0].id,
    });
  }, [currentUser, dataMode, loadApiState]);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      dataMode: getDataMode(),
      currentUser,
      userRestaurants,
      activeRestaurant,
      activeCategories,
      activeItems,
      activeQrConfig,
      allRestaurants: state.restaurants,
      login,
      register,
      logout,
      selectRestaurant,
      createRestaurant,
      updateRestaurant,
      deleteRestaurant,
      createCategory,
      updateCategory,
      deleteCategory,
      moveCategory,
      createMenuItem,
      updateMenuItem,
      deleteMenuItem,
      updateQrConfig,
      recordQrScan,
      getPublicMenuBySlug,
      resetDemoData,
    }),
    [
      hydrated,
      currentUser,
      userRestaurants,
      activeRestaurant,
      activeCategories,
      activeItems,
      activeQrConfig,
      state.restaurants,
      login,
      register,
      logout,
      selectRestaurant,
      createRestaurant,
      updateRestaurant,
      deleteRestaurant,
      createCategory,
      updateCategory,
      deleteCategory,
      moveCategory,
      createMenuItem,
      updateMenuItem,
      deleteMenuItem,
      updateQrConfig,
      recordQrScan,
      getPublicMenuBySlug,
      resetDemoData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp debe usarse dentro de un <AppProvider>");
  }
  return ctx;
}
