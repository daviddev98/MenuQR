"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  QrCode,
  Search,
  Star,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { menuQrApi, type PublicMenuApiResponse } from "@/lib/api/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { DIETARY_TAGS, type MenuItem } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

function PublicMenuContent() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const {
    hydrated,
    dataMode,
    getPublicMenuBySlug,
    recordQrScan,
    currentUser,
  } = useApp();

  const slug = typeof params?.slug === "string" ? params.slug : "";
  const tableNumber = searchParams.get("mesa");

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [apiMenuData, setApiMenuData] = useState<PublicMenuApiResponse | null>(
    null
  );

  const scanRecordedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hydrated || !slug) return;
    if (scanRecordedRef.current !== slug) {
      scanRecordedRef.current = slug;
      recordQrScan(slug);
    }
  }, [hydrated, slug, recordQrScan]);

  useEffect(() => {
    if (dataMode !== "api" || !hydrated || !slug) return;
    void menuQrApi.publicMenu.getBySlug(slug).then(setApiMenuData).catch(() => {
      setApiMenuData(null);
    });
  }, [dataMode, hydrated, slug]);

  useEffect(() => {
    if (dataMode !== "api" || !hydrated || !slug) return;
    void menuQrApi.publicMenu.recordScan(slug, tableNumber ?? undefined);
  }, [dataMode, hydrated, slug, tableNumber]);

  const demoMenuData = useMemo(
    () => (hydrated && slug ? getPublicMenuBySlug(slug) : null),
    [hydrated, slug, getPublicMenuBySlug]
  );
  const menuData = dataMode === "api" ? apiMenuData : demoMenuData;

  const filteredItems = useMemo(() => {
    if (!menuData) return [];
    const q = searchQuery.trim().toLowerCase();
    return menuData.items.filter((item) => {
      if (selectedCategory !== "all" && item.category_id !== selectedCategory) {
        return false;
      }
      if (
        selectedTags.length > 0 &&
        !selectedTags.every((t) => item.tag_codes.includes(t))
      ) {
        return false;
      }
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [menuData, selectedCategory, selectedTags, searchQuery]);

  function toggleTagFilter(code: string) {
    setSelectedTags((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  }

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="size-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center animate-pulse">
          <QrCode className="size-4" />
        </div>
      </div>
    );
  }

  if (!menuData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-background space-y-4">
        <UtensilsCrossed className="size-8 text-muted-foreground" />
        <h1 className="text-lg font-semibold">Menú no encontrado</h1>
        <Button size="sm" asChild>
          <Link href={currentUser ? "/dashboard" : "/login"}>
            <ArrowLeft className="size-4" />
            Volver
          </Link>
        </Button>
      </div>
    );
  }

  const { restaurant, categories, items } = menuData;

  if (!restaurant.is_active) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-background space-y-3">
        <h1 className="text-lg font-semibold">{restaurant.name}</h1>
        <p className="text-sm text-muted-foreground">Menú no disponible</p>
        {currentUser && (
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/configuracion">Configuración</Link>
          </Button>
        )}
      </div>
    );
  }

  const featuredItems = items.filter((i) => i.is_featured && i.is_available);
  const showFeaturedSection =
    selectedCategory === "all" &&
    selectedTags.length === 0 &&
    !searchQuery.trim() &&
    featuredItems.length > 0;

  const groupedCategories = categories
    .map((cat) => ({
      category: cat,
      items: filteredItems.filter((item) => item.category_id === cat.id),
    }))
    .filter((group) => group.items.length > 0);

  const initials = restaurant.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  const cleanWhatsapp = restaurant.whatsapp.replace(/[^\d]/g, "");

  return (
      <div className="min-h-screen bg-background text-foreground pb-14">
      <header className="relative bg-stone-950 text-white overflow-hidden">
        <div className="relative h-48 sm:h-56 w-full">
          {restaurant.cover_url ? (
            <img
              src={restaurant.cover_url}
              alt={restaurant.name}
              className="size-full object-cover opacity-75"
            />
          ) : (
            <div
              className="size-full"
              style={{
                background: `linear-gradient(135deg, ${restaurant.primary_color}, #1c1917)`,
              }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/50 to-black/20" />

          <div className="absolute top-4 left-4 right-4 max-w-2xl mx-auto flex items-center justify-between">
            {currentUser ? (
              <Button
                size="sm"
                variant="secondary"
                className="bg-black/45 text-white hover:bg-black/65 border border-white/15 backdrop-blur-sm h-8"
                asChild
              >
                <Link href="/dashboard">
                  <ArrowLeft className="size-3.5" />
                  Panel
                </Link>
              </Button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <ThemeToggle />
              {tableNumber && (
                <Badge
                  style={{ backgroundColor: restaurant.primary_color }}
                  className="text-white border-0"
                >
                  Mesa {tableNumber}
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-2xl mx-auto px-4 pb-5 -mt-12 relative z-10 space-y-3">
          <div className="flex items-end gap-3.5">
            <div
              className="size-14 rounded-2xl border-2 border-white/80 shadow-md flex items-center justify-center font-bold text-base shrink-0 overflow-hidden"
              style={{ backgroundColor: restaurant.primary_color }}
            >
              {restaurant.logo_url ? (
                <img
                  src={restaurant.logo_url}
                  alt={restaurant.name}
                  className="size-full object-cover bg-white"
                />
              ) : (
                initials || "QR"
              )}
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight leading-tight">
                {restaurant.name}
              </h1>
              {restaurant.cuisine_type && (
                <p className="text-xs text-white/70 mt-0.5">
                  {restaurant.cuisine_type}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-white/70">
            {restaurant.opening_hours && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 text-white/50" />
                {restaurant.opening_hours}
              </span>
            )}
            {restaurant.address && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-white/50" />
                {restaurant.address}
              </span>
            )}
            {restaurant.phone && (
              <a
                href={`tel:${restaurant.phone}`}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <Phone className="size-3.5 text-white/50" />
                {restaurant.phone}
              </a>
            )}
            {cleanWhatsapp && (
              <a
                href={`https://wa.me/${cleanWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
              >
                <MessageCircle className="size-3.5" />
                WhatsApp
              </a>
            )}
          </div>
        </div>
      </header>

      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-3 space-y-2.5">
          <div className="relative">
            <Search className="size-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Buscar..."
              className="pl-9 pr-9 bg-muted border-border h-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer border"
              style={
                selectedCategory === "all"
                  ? {
                      backgroundColor: restaurant.primary_color,
                      borderColor: restaurant.primary_color,
                      color: "#FFFFFF",
                    }
                  : {
                      backgroundColor: "#FFFFFF",
                      borderColor: "#E7E5E4",
                      color: "#44403C",
                    }
              }
            >
              Todos
            </button>
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className="px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer border"
                  style={
                    active
                      ? {
                          backgroundColor: restaurant.primary_color,
                          borderColor: restaurant.primary_color,
                          color: "#FFFFFF",
                        }
                      : {
                          backgroundColor: "var(--background)",
                          borderColor: "var(--border)",
                          color: "var(--foreground)",
                        }
                  }
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {DIETARY_TAGS.map((tag) => {
              const active = selectedTags.includes(tag.code);
              return (
                <button
                  key={tag.code}
                  type="button"
                  onClick={() => toggleTagFilter(tag.code)}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap border transition-all cursor-pointer"
                  style={
                    active
                      ? {
                          backgroundColor: tag.color,
                          borderColor: tag.color,
                          color: "#FFFFFF",
                        }
                      : {
                          backgroundColor: "var(--background)",
                          borderColor: "var(--border)",
                          color: "var(--muted-foreground)",
                        }
                  }
                >
                  {tag.label}
                </button>
              );
            })}
            {selectedTags.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedTags([])}
                className="text-[11px] text-muted-foreground hover:text-foreground underline px-1 whitespace-nowrap cursor-pointer"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 pt-6 space-y-8">
        {showFeaturedSection && (
          <section className="space-y-3">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
              Destacados
            </h2>

            <div className="grid sm:grid-cols-2 gap-3">
              {featuredItems.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="group text-left rounded-xl border border-border bg-card overflow-hidden hover:shadow-sm transition-all flex cursor-pointer"
                >
                  <div className="w-24 bg-muted shrink-0 overflow-hidden">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="size-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="size-full flex items-center justify-center text-muted-foreground">
                        <UtensilsCrossed className="size-5" />
                      </div>
                    )}
                  </div>
                  <div className="p-3 flex-1 min-w-0 flex flex-col justify-between gap-1">
                    <div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-600">
                        <Star className="size-2.5 fill-amber-500" /> Top
                      </span>
                      <h3 className="font-medium text-sm leading-snug line-clamp-1">
                        {item.name}
                      </h3>
                    </div>
                    <p
                      className="font-mono font-semibold text-sm"
                      style={{ color: restaurant.primary_color }}
                    >
                      {formatPrice(item.price, restaurant.currency_symbol)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {groupedCategories.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center space-y-3">
           <Search className="size-8 mx-auto text-muted-foreground" />

           <h2 className="font-semibold text-base">
            No se encontraron resultados
           </h2>

            <p className="text-sm text-muted-foreground max-w-sm-auto">
              {searchQuery.trim()
                ? `No encontramos resultados para "${searchQuery}". Intenta con otro nombre o palabra.`
                : "No hay platillos que coincidan los filtros seleccionados. Prueba cambiarlos para ver mas opciones."}
            </p>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedTags([]);
                setSearchQuery("");
              }}
            >
              Ver todos los platillos
            </Button>
          </div>
        ) : (
          groupedCategories.map(({ category, items: catItems }) => (
            <section key={category.id} className="space-y-3">
              <h2 className="text-base font-semibold tracking-tight pb-1 border-b border-border">
                {category.name}
              </h2>

              <div className="grid gap-2.5">
                {catItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className={`group text-left w-full rounded-xl border border-border bg-card p-3 hover:shadow-xs transition-all flex gap-3 cursor-pointer ${
                      !item.is_available ? "opacity-55" : ""
                    }`}
                  >
                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-medium text-sm leading-snug">
                            {item.name}
                          </h3>
                          {!item.is_available && (
                            <Badge variant="secondary" className="text-[10px]">
                              Agotado
                            </Badge>
                          )}
                        </div>
                        {item.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="font-mono font-semibold text-sm"
                          style={{ color: restaurant.primary_color }}
                        >
                          {formatPrice(item.price, restaurant.currency_symbol)}
                        </span>

                        <div className="flex flex-wrap items-center gap-1">
                          {item.tag_codes.slice(0, 3).map((code) => {
                            const tag = DIETARY_TAGS.find(
                              (t) => t.code === code
                            );
                            if (!tag) return null;
                            return (
                              <span
                                key={code}
                                className="rounded-full px-1.5 py-0.5 text-[10px] font-medium"
                                style={{
                                  color: tag.color,
                                  backgroundColor: `${tag.color}14`,
                                }}
                              >
                                {tag.label}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="size-20 sm:size-24 rounded-lg overflow-hidden bg-muted shrink-0">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="size-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="size-full flex items-center justify-center text-muted-foreground">
                          <UtensilsCrossed className="size-5" />
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          ))
        )}
      </main>

      <Dialog
        open={Boolean(selectedItem)}
        onOpenChange={(open) => !open && setSelectedItem(null)}
      >
        <DialogContent className="p-0 overflow-hidden sm:max-w-md gap-0">
          {selectedItem && (
            <>
              <div className="relative h-52 bg-muted">
                {selectedItem.image_url ? (
                  <img
                    src={selectedItem.image_url}
                    alt={selectedItem.name}
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="size-full flex items-center justify-center text-muted-foreground">
                    <UtensilsCrossed className="size-10" />
                  </div>
                )}
                {!selectedItem.is_available && (
                  <Badge
                    variant="destructive"
                    className="absolute bottom-3 left-3"
                  >
                    Agotado
                  </Badge>
                )}
              </div>

              <div className="p-5 space-y-3">
                <DialogHeader className="text-left">
                  <div className="flex items-start justify-between gap-3">
                    <DialogTitle className="text-lg leading-snug">
                      {selectedItem.name}
                    </DialogTitle>
                    <span
                      className="font-mono font-bold text-base shrink-0"
                      style={{ color: restaurant.primary_color }}
                    >
                      {formatPrice(
                        selectedItem.price,
                        restaurant.currency_symbol
                      )}
                    </span>
                  </div>
                </DialogHeader>

                {selectedItem.description && (
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {selectedItem.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {selectedItem.prep_time_minutes && (
                    <Badge variant="outline" className="gap-1 font-normal">
                      <Clock className="size-3" />
                      {selectedItem.prep_time_minutes} min
                    </Badge>
                  )}
                  {selectedItem.tag_codes.map((code) => {
                    const tag = DIETARY_TAGS.find((t) => t.code === code);
                    if (!tag) return null;
                    return (
                      <span
                        key={code}
                        className="rounded-full px-2 py-0.5 text-xs font-medium"
                        style={{
                          color: tag.color,
                          backgroundColor: `${tag.color}14`,
                        }}
                      >
                        {tag.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function PublicMenuPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background" />
      }
    >
      <PublicMenuContent />
    </Suspense>
  );
}
