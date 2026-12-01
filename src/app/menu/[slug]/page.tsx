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
  Sparkles,
  Star,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { DIETARY_TAGS, type MenuItem } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

function PublicMenuContent() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const { hydrated, getPublicMenuBySlug, recordQrScan, currentUser } = useApp();

  const slug = typeof params?.slug === "string" ? params.slug : "";
  const tableNumber = searchParams.get("mesa");

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const scanRecordedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hydrated || !slug) return;
    if (scanRecordedRef.current !== slug) {
      scanRecordedRef.current = slug;
      recordQrScan(slug);
    }
  }, [hydrated, slug, recordQrScan]);

  const menuData = useMemo(
    () => (hydrated && slug ? getPublicMenuBySlug(slug) : null),
    [hydrated, slug, getPublicMenuBySlug]
  );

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
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="flex flex-col items-center gap-3">
          <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center animate-pulse">
            <QrCode className="size-5" />
          </div>
          <p className="text-sm text-muted-foreground">Cargando menú digital...</p>
        </div>
      </div>
    );
  }

  if (!menuData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-stone-50 space-y-4">
        <div className="size-14 rounded-2xl bg-stone-200 text-stone-600 flex items-center justify-center">
          <UtensilsCrossed className="size-7" />
        </div>
        <div className="space-y-1 max-w-sm">
          <h1 className="text-xl font-bold">Menú no encontrado</h1>
          <p className="text-sm text-muted-foreground">
            No encontramos un restaurante registrado con el enlace{" "}
            <code className="font-mono">/menu/{slug}</code>.
          </p>
        </div>
        <Button asChild>
          <Link href={currentUser ? "/dashboard" : "/login"}>
            <ArrowLeft className="size-4" />
            Volver a MenuQR Studio
          </Link>
        </Button>
      </div>
    );
  }

  const { restaurant, categories, items } = menuData;

  if (!restaurant.is_active) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-stone-50 space-y-4">
        <div
          className="size-14 rounded-2xl text-white flex items-center justify-center"
          style={{ backgroundColor: restaurant.primary_color }}
        >
          <Clock className="size-7" />
        </div>
        <div className="space-y-1 max-w-sm">
          <h1 className="text-xl font-bold">{restaurant.name}</h1>
          <p className="text-sm text-muted-foreground">
            Este menú digital se encuentra pausado temporalmente. Vuelve a intentarlo
            pronto.
          </p>
        </div>
        {currentUser && (
          <Button variant="outline" asChild>
            <Link href="/dashboard/configuracion">Activar desde Configuración</Link>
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
    <div className="min-h-screen bg-stone-50 text-stone-900 pb-16">
      {/* Cabecera / Hero del restaurante */}
      <header className="relative bg-stone-950 text-white overflow-hidden">
        <div className="relative h-56 sm:h-64 w-full">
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
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/55 to-black/25" />

          {/* Barra superior flotante */}
          <div className="absolute top-4 left-4 right-4 max-w-3xl mx-auto flex items-center justify-between">
            {currentUser ? (
              <Button
                size="sm"
                variant="secondary"
                className="bg-black/45 text-white hover:bg-black/65 border border-white/15 backdrop-blur-sm"
                asChild
              >
                <Link href="/dashboard">
                  <ArrowLeft className="size-3.5" />
                  Panel admin
                </Link>
              </Button>
            ) : (
              <Badge className="bg-black/45 text-white border border-white/15 backdrop-blur-sm">
                <QrCode className="size-3" /> Menú Digital
              </Badge>
            )}

            {tableNumber && (
              <Badge
                style={{ backgroundColor: restaurant.primary_color }}
                className="text-white border-0 shadow-md px-3 py-1"
              >
                Mesa {tableNumber}
              </Badge>
            )}
          </div>
        </div>

        {/* Info del restaurante */}
        <div className="max-w-3xl mx-auto px-4 pb-6 -mt-16 relative z-10 space-y-4">
          <div className="flex items-end gap-4">
            <div
              className="size-16 sm:size-20 rounded-2xl border-2 border-white/80 shadow-lg flex items-center justify-center font-bold text-xl shrink-0 overflow-hidden"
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
            <div className="min-w-0 pb-0.5">
              <Badge
                style={{ backgroundColor: restaurant.primary_color }}
                className="text-white border-0 mb-1.5 text-[11px]"
              >
                {restaurant.cuisine_type || "Restaurante"}
              </Badge>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
                {restaurant.name}
              </h1>
            </div>
          </div>

          {restaurant.description && (
            <p className="text-sm text-stone-300 leading-relaxed max-w-2xl">
              {restaurant.description}
            </p>
          )}

          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-stone-300">
            {restaurant.opening_hours && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 text-stone-400" />
                {restaurant.opening_hours}
              </span>
            )}
            {restaurant.address && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-stone-400" />
                {restaurant.address}
              </span>
            )}
            {restaurant.phone && (
              <a
                href={`tel:${restaurant.phone}`}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <Phone className="size-3.5 text-stone-400" />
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

      {/* Controles sticky: Búsqueda + Categorías */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-2xs">
        <div className="max-w-3xl mx-auto px-4 py-3 space-y-3">
          <div className="relative">
            <Search className="size-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Buscar en el menú..."
              className="pl-9 pr-9 bg-stone-50 border-stone-200"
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

          {/* Pills de categorías */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border"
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
              Todo el menú
            </button>
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border"
                  style={
                    active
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
                  {cat.name}
                </button>
              );
            })}
          </div>

          {/* Filtros dietéticos */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {DIETARY_TAGS.map((tag) => {
              const active = selectedTags.includes(tag.code);
              return (
                <button
                  key={tag.code}
                  type="button"
                  onClick={() => toggleTagFilter(tag.code)}
                  className="px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap border transition-all cursor-pointer"
                  style={
                    active
                      ? {
                          backgroundColor: tag.color,
                          borderColor: tag.color,
                          color: "#FFFFFF",
                        }
                      : {
                          backgroundColor: "#FFFFFF",
                          borderColor: "#E7E5E4",
                          color: "#57534E",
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
                className="text-[11px] text-stone-500 hover:text-stone-900 underline px-1.5 whitespace-nowrap cursor-pointer"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Contenido del menú */}
      <main className="max-w-3xl mx-auto px-4 pt-6 space-y-8">
        {/* Recomendados de la casa */}
        {showFeaturedSection && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles
                className="size-4"
                style={{ color: restaurant.primary_color }}
              />
              <h2 className="font-bold text-base tracking-tight">
                Recomendados de la casa
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {featuredItems.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="group text-left rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-2xs hover:shadow-md transition-all flex cursor-pointer"
                >
                  <div className="w-24 sm:w-28 bg-stone-100 shrink-0 relative overflow-hidden">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="size-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="size-full flex items-center justify-center text-stone-300">
                        <UtensilsCrossed className="size-6" />
                      </div>
                    )}
                  </div>
                  <div className="p-3 flex-1 min-w-0 flex flex-col justify-between gap-1.5">
                    <div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-amber-600">
                        <Star className="size-2.5 fill-amber-500" /> Destacado
                      </span>
                      <h3 className="font-semibold text-sm leading-snug line-clamp-1 mt-0.5">
                        {item.name}
                      </h3>
                      <p className="text-xs text-stone-500 line-clamp-2 mt-0.5">
                        {item.description}
                      </p>
                    </div>
                    <p
                      className="font-mono font-bold text-sm"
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

        {/* Listado por categorías */}
        {groupedCategories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center space-y-2">
            <UtensilsCrossed className="size-8 mx-auto text-stone-400" />
            <p className="font-semibold text-sm">
              No encontramos platillos con esos filtros
            </p>
            <p className="text-xs text-stone-500">
              Prueba limpiando la búsqueda o las etiquetas seleccionadas.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedTags([]);
                setSearchQuery("");
              }}
            >
              Ver todo el menú
            </Button>
          </div>
        ) : (
          groupedCategories.map(({ category, items: catItems }) => (
            <section key={category.id} className="space-y-3">
              <div className="border-b border-stone-200 pb-2">
                <h2 className="text-lg font-bold tracking-tight">
                  {category.name}
                </h2>
                {category.description && (
                  <p className="text-xs text-stone-500 mt-0.5">
                    {category.description}
                  </p>
                )}
              </div>

              <div className="grid gap-3">
                {catItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className={`group text-left w-full rounded-2xl border border-stone-200 bg-white p-3.5 shadow-2xs hover:shadow-sm transition-all flex gap-3.5 cursor-pointer ${
                      !item.is_available ? "opacity-60" : ""
                    }`}
                  >
                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-sm sm:text-base leading-snug">
                            {item.name}
                          </h3>
                          {!item.is_available && (
                            <Badge variant="secondary" className="text-[10px]">
                              Agotado hoy
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span
                          className="font-mono font-bold text-sm sm:text-base"
                          style={{ color: restaurant.primary_color }}
                        >
                          {formatPrice(item.price, restaurant.currency_symbol)}
                        </span>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.prep_time_minutes && (
                            <span className="text-[11px] text-stone-400 inline-flex items-center gap-1 mr-1">
                              <Clock className="size-3" /> {item.prep_time_minutes} min
                            </span>
                          )}
                          {item.tag_codes.slice(0, 3).map((code) => {
                            const tag = DIETARY_TAGS.find(
                              (t) => t.code === code
                            );
                            if (!tag) return null;
                            return (
                              <span
                                key={code}
                                className="rounded-full px-2 py-0.5 text-[10px] font-medium"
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

                    <div className="size-24 sm:size-28 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="size-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="size-full flex items-center justify-center text-stone-300">
                          <UtensilsCrossed className="size-6" />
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

      {/* Footer */}
      <footer className="max-w-3xl mx-auto px-4 mt-12 pt-6 border-t border-stone-200 text-center space-y-1 text-xs text-stone-400">
        <p className="font-medium text-stone-600">{restaurant.name}</p>
        <p>Precios expresados en {restaurant.currency_code} ({restaurant.currency_symbol})</p>
        <p className="pt-1">
          Carta digital impulsada por{" "}
          <Link href="/login" className="text-stone-600 hover:underline font-medium">
            MenuQR Studio
          </Link>
        </p>
      </footer>

      {/* Modal de detalle del platillo */}
      <Dialog
        open={Boolean(selectedItem)}
        onOpenChange={(open) => !open && setSelectedItem(null)}
      >
        <DialogContent className="p-0 overflow-hidden sm:max-w-md gap-0">
          {selectedItem && (
            <>
              <div className="relative h-56 bg-stone-100">
                {selectedItem.image_url ? (
                  <img
                    src={selectedItem.image_url}
                    alt={selectedItem.name}
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="size-full flex items-center justify-center text-stone-300">
                    <UtensilsCrossed className="size-12" />
                  </div>
                )}
                {!selectedItem.is_available && (
                  <Badge
                    variant="destructive"
                    className="absolute bottom-3 left-3"
                  >
                    Agotado temporalmente
                  </Badge>
                )}
              </div>

              <div className="p-5 space-y-4">
                <DialogHeader className="text-left">
                  <div className="flex items-start justify-between gap-3">
                    <DialogTitle className="text-xl leading-snug">
                      {selectedItem.name}
                    </DialogTitle>
                    <span
                      className="font-mono font-bold text-lg shrink-0"
                      style={{ color: restaurant.primary_color }}
                    >
                      {formatPrice(
                        selectedItem.price,
                        restaurant.currency_symbol
                      )}
                    </span>
                  </div>
                  <DialogDescription className="text-sm text-stone-600 leading-relaxed pt-1">
                    {selectedItem.description || "Preparado al momento."}
                  </DialogDescription>
                </DialogHeader>

                <div className="flex flex-wrap items-center gap-2">
                  {selectedItem.prep_time_minutes && (
                    <Badge variant="outline" className="gap-1">
                      <Clock className="size-3" />
                      Tiempo aprox. {selectedItem.prep_time_minutes} min
                    </Badge>
                  )}
                  {selectedItem.tag_codes.map((code) => {
                    const tag = DIETARY_TAGS.find((t) => t.code === code);
                    if (!tag) return null;
                    return (
                      <span
                        key={code}
                        className="rounded-full px-2.5 py-0.5 text-xs font-medium border"
                        style={{
                          color: tag.color,
                          borderColor: `${tag.color}40`,
                          backgroundColor: `${tag.color}12`,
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
        <div className="min-h-screen flex items-center justify-center bg-stone-50">
          <p className="text-sm text-muted-foreground">Cargando carta...</p>
        </div>
      }
    >
      <PublicMenuContent />
    </Suspense>
  );
}
