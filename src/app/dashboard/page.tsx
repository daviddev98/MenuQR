"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Database,
  ExternalLink,
  FolderKanban,
  Plus,
  QrCode,
  ScanLine,
  Settings,
  Sparkles,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { CreateRestaurantDialog } from "@/components/dashboard/create-restaurant-dialog";
import { useApp } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";

export default function DashboardOverviewPage() {
  const {
    currentUser,
    userRestaurants,
    activeRestaurant,
    activeCategories,
    activeItems,
    activeQrConfig,
    selectRestaurant,
  } = useApp();

  const [createOpen, setCreateOpen] = useState(false);

  const availableCount = activeItems.filter((i) => i.is_available).length;
  const featuredItems = activeItems.filter((i) => i.is_featured).slice(0, 4);

  if (!activeRestaurant) {
    return (
      <div className="py-16 flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4">
        <div className="size-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
          <Store className="size-7" />
        </div>
        <h2 className="text-xl font-bold">Crea tu primer restaurante</h2>
        <p className="text-sm text-muted-foreground">
          Aún no tienes restaurantes configurados en esta cuenta. Crea uno para comenzar
          a diseñar tu menú digital y generar tu código QR.
        </p>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" />
          Crear restaurante
        </Button>
        <CreateRestaurantDialog open={createOpen} onOpenChange={setCreateOpen} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Banner de bienvenida */}
      <div className="rounded-2xl border bg-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              style={{ backgroundColor: activeRestaurant.primary_color }}
              className="text-white border-0"
            >
              {activeRestaurant.cuisine_type || "Restaurante"}
            </Badge>
            <Badge variant="outline" className="font-mono text-[11px]">
              /menu/{activeRestaurant.slug}
            </Badge>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            Hola, {currentUser?.full_name.split(" ")[0]} — {activeRestaurant.name}
          </h2>
          <p className="text-sm text-muted-foreground max-w-2xl">
            {activeRestaurant.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button variant="outline" asChild>
            <Link href={`/menu/${activeRestaurant.slug}`} target="_blank">
              Ver carta pública
              <ExternalLink className="size-4" />
            </Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/menu">
              <UtensilsCrossed className="size-4" />
              Editar menú
            </Link>
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="py-5 gap-3">
          <CardHeader className="flex flex-row items-center justify-between pb-0">
            <CardDescription className="font-medium">
              Platillos activos
            </CardDescription>
            <div className="size-8 rounded-lg bg-orange-500/10 text-orange-600 flex items-center justify-center">
              <UtensilsCrossed className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {availableCount}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                / {activeItems.length}
              </span>
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {activeItems.length - availableCount} pausados temporalmente
            </p>
          </CardContent>
        </Card>

        <Card className="py-5 gap-3">
          <CardHeader className="flex flex-row items-center justify-between pb-0">
            <CardDescription className="font-medium">Categorías</CardDescription>
            <div className="size-8 rounded-lg bg-teal-500/10 text-teal-600 flex items-center justify-center">
              <FolderKanban className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{activeCategories.length}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {activeCategories.filter((c) => c.is_active).length} visibles en la carta
            </p>
          </CardContent>
        </Card>

        <Card className="py-5 gap-3">
          <CardHeader className="flex flex-row items-center justify-between pb-0">
            <CardDescription className="font-medium">
              Escaneos del QR
            </CardDescription>
            <div className="size-8 rounded-lg bg-violet-500/10 text-violet-600 flex items-center justify-center">
              <ScanLine className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {activeQrConfig?.scan_count ?? 0}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Incrementa al abrir el menú QR
            </p>
          </CardContent>
        </Card>

        <Card className="py-5 gap-3">
          <CardHeader className="flex flex-row items-center justify-between pb-0">
            <CardDescription className="font-medium">
              Mis restaurantes
            </CardDescription>
            <div className="size-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Store className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{userRestaurants.length}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Multi-restaurante en tu cuenta
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Accesos rápidos + destacados */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Platillos destacados del restaurante actual */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="size-4 text-primary" />
                Platillos destacados
              </CardTitle>
              <CardDescription>
                Los productos recomendados que aparecen primero en el menú digital
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/menu">
                Ver todos <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {featuredItems.length === 0 ? (
              <div className="rounded-xl border border-dashed p-6 text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                  Aún no has marcado platillos como destacados en este restaurante.
                </p>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/dashboard/menu">Ir al Editor de Menú</Link>
                </Button>
              </div>
            ) : (
              featuredItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3.5 rounded-xl border p-3 hover:bg-muted/40 transition-colors"
                >
                  <div className="size-14 rounded-lg overflow-hidden bg-muted shrink-0">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="size-full flex items-center justify-center text-muted-foreground">
                        <UtensilsCrossed className="size-5" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm truncate">{item.name}</p>
                      {!item.is_available && (
                        <Badge variant="secondary" className="text-[10px]">
                          Agotado
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                      {item.description}
                    </p>
                  </div>
                  <span className="font-mono font-semibold text-sm shrink-0">
                    {formatPrice(item.price, activeRestaurant.currency_symbol)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Acciones rápidas + Cambio rápido de restaurante */}
        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Acciones rápidas</CardTitle>
              <CardDescription>
                Atajos para configurar tu negocio y compartir tu carta
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="h-auto py-3.5 flex-col items-start gap-1.5"
                asChild
              >
                <Link href="/dashboard/qr">
                  <QrCode className="size-5 text-primary" />
                  <span className="font-semibold text-xs">Descargar QR</span>
                  <span className="text-[11px] text-muted-foreground font-normal">
                    PNG, SVG y tarjeta
                  </span>
                </Link>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-3.5 flex-col items-start gap-1.5"
                asChild
              >
                <Link href="/dashboard/configuracion">
                  <Settings className="size-5 text-primary" />
                  <span className="font-semibold text-xs">Configuración</span>
                  <span className="text-[11px] text-muted-foreground font-normal">
                    Marca, horarios y moneda
                  </span>
                </Link>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-3.5 flex-col items-start gap-1.5"
                asChild
              >
                <Link href="/dashboard/menu">
                  <UtensilsCrossed className="size-5 text-primary" />
                  <span className="font-semibold text-xs">Categorías y platillos</span>
                  <span className="text-[11px] text-muted-foreground font-normal">
                    CRUD completo en vivo
                  </span>
                </Link>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-3.5 flex-col items-start gap-1.5 text-left"
                onClick={() => setCreateOpen(true)}
              >
                <Plus className="size-5 text-primary" />
                <span className="font-semibold text-xs">Nuevo restaurante</span>
                <span className="text-[11px] text-muted-foreground font-normal">
                  Agrega otra sucursal
                </span>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Tus restaurantes</CardTitle>
              <CardDescription>
                Haz clic para cambiar rápidamente de restaurante
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {userRestaurants.map((rest) => {
                const isSelected = rest.id === activeRestaurant.id;
                return (
                  <button
                    key={rest.id}
                    type="button"
                    onClick={() => selectRestaurant(rest.id)}
                    className={`w-full flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/60"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="size-3 rounded-full shrink-0"
                        style={{ backgroundColor: rest.primary_color }}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{rest.name}</p>
                        <p className="text-[11px] text-muted-foreground font-mono truncate">
                          /menu/{rest.slug}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={isSelected ? "default" : "outline"}
                      className="text-[10px] shrink-0"
                    >
                      {isSelected ? "Activo" : "Seleccionar"}
                    </Badge>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Nota técnica de Supabase */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-emerald-950">
        <div className="flex items-start gap-3">
          <div className="size-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
            <Database className="size-4" />
          </div>
          <div className="space-y-0.5">
            <p className="text-sm font-semibold">
              Modo Demo activo — Scripts SQL de Supabase incluidos
            </p>
            <p className="text-xs text-emerald-900/80">
              Todos tus cambios se guardan automáticamente en tu navegador (
              <code className="font-mono">localStorage</code>). Cuando estés listo para
              producción, ejecuta{" "}
              <code className="font-mono">supabase/01_schema.sql</code> y{" "}
              <code className="font-mono">supabase/02_rls_policies.sql</code> en el SQL
              Editor de Supabase.
            </p>
          </div>
        </div>
      </div>

      <CreateRestaurantDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
